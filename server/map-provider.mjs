const permitted=new Set(['/v3/assistant/coordinate/convert','/v3/place/text','/v3/place/around','/v3/geocode/regeo','/v3/geocode/geo','/v3/direction/walking','/v3/direction/driving','/v3/direction/transit/integrated','/v4/map/styles']);
export function mapConfig(env){const enabled=Boolean(env.AMAP_JS_KEY&&env.AMAP_SECURITY_JS_CODE);return {enabled,key:enabled?env.AMAP_JS_KEY:null,serviceHost:'/_AMapService',notice:enabled?'地图按需加载，地图安全密钥仅由服务器保管。':'尚未配置高德JS API Key及配套安全密钥。'};}
export async function proxyMap(request,env){
 const url=new URL(request.url),sub=url.pathname.slice('/_AMapService'.length);
 if(request.method!=='GET'||!permitted.has(sub)||url.search.length>6000)return new Response('Unsupported map request',{status:400});
 if(!env.AMAP_JS_KEY||!env.AMAP_SECURITY_JS_CODE)return new Response('Map is not configured',{status:503});
 if(url.searchParams.get('key')!==env.AMAP_JS_KEY)return new Response('Unknown map key',{status:403});
 const q=new URLSearchParams(url.searchParams);q.delete('jscode');q.delete('sig');q.set('jscode',env.AMAP_SECURITY_JS_CODE);
 const upstream='https://'+(sub==='/v4/map/styles'?'webapi.amap.com':'restapi.amap.com')+sub+'?'+q;
 try{const r=await (env.PROVIDER_FETCH||fetch)(upstream,{redirect:'error',signal:AbortSignal.timeout(12000)});if(!r.ok)return new Response('Map service unavailable',{status:502});const reader=r.body.getReader(),chunks=[];let size=0;for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>2000000){await reader.cancel();return new Response('Map response too large',{status:502});}chunks.push(value);}const all=new Uint8Array(size);let offset=0;for(const part of chunks){all.set(part,offset);offset+=part.length;}return new Response(all,{headers:{'content-type':r.headers.get('content-type')||'application/json','cache-control':'private, no-store','x-content-type-options':'nosniff'}});}catch{return new Response('Map service unavailable',{status:503});}
}
