import {mapLocations} from '../server/map-locations.mjs';
import {mapConfig,proxyMap} from '../server/map-provider.mjs';
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import readline from 'node:readline';import {weather} from '../server/weather-provider.mjs';import {routeBatch,nearby} from '../server/travel-providers.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../web');
const input=readline.createInterface({input:process.stdin,crlfDelay:Infinity});const secretLine=await new Promise((resolve,reject)=>{input.once('line',resolve);input.once('close',()=>reject(Error('Configuration not received')));});input.close();
let env;try{const cfg=JSON.parse(secretLine);env={AMAP_WEBSERVICE_KEY:typeof cfg.amapKey==='string'?cfg.amapKey:'',AMAP_JS_KEY:cfg.amapJsKey||'',AMAP_SECURITY_JS_CODE:cfg.amapSecurityJsCode||''};}catch{throw Error('Preview configuration invalid');}
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp'};
let requests=[];
const photoHosts=new Set(['store.is.autonavi.com','aos-comment.amap.com','aos-cdn-image.amap.com','img.meituan.net','p0.meituan.net','p1.meituan.net','qcloud.dpfile.com']),photoCache=new Map();
const server=http.createServer(async(req,res)=>{
 const send=(status,type,body,cache='no-store')=>{res.writeHead(status,{'content-type':type,'cache-control':cache,'x-content-type-options':'nosniff','referrer-policy':'no-referrer'});res.end(body);};
 try{
  if(!['127.0.0.1:8771','localhost:8771'].includes(req.headers.host)||!req.url?.startsWith('/')||req.url.startsWith('//'))return send(400,'text/plain','Invalid request');
  const url=new URL(req.url,'http://127.0.0.1:8771');
  if(url.pathname==='/api/map-config')return send(200,'application/json; charset=utf-8',JSON.stringify(mapConfig(env)));
  if(url.pathname==='/api/poi-photo'){
   const target=new URL(url.searchParams.get('url')||'');if(!['http:','https:'].includes(target.protocol)||target.username||target.password||target.port||!photoHosts.has(target.hostname)||target.href.length>2400)return send(400,'text/plain','Unsupported public photo');target.protocol='https:';
   const cached=photoCache.get(target.href);if(cached)return send(200,cached.type,cached.bytes,'private, max-age=1800');
   const response=await fetch(target,{redirect:'error',signal:AbortSignal.timeout(10000)}),type=(response.headers.get('content-type')||'').split(';')[0];
   if(!response.ok||!['image/jpeg','image/png','image/webp'].includes(type)||Number(response.headers.get('content-length'))>4000000)return send(404,'text/plain','Photo unavailable');
   const reader=response.body.getReader(),parts=[];let size=0;while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>4000000){await reader.cancel();return send(413,'text/plain','Photo too large');}parts.push(Buffer.from(value));}const bytes=Buffer.concat(parts);while(photoCache.size>=30)photoCache.delete(photoCache.keys().next().value);photoCache.set(target.href,{type,bytes});return send(200,type,bytes,'private, max-age=1800');
  }
  if(url.pathname.startsWith('/_AMapService/')){const result=await proxyMap(new Request(url),env);return send(result.status,result.headers.get('content-type')||'text/plain',Buffer.from(await result.arrayBuffer()));}
  if(['/api/routes','/api/nearby','/api/map-locations'].includes(url.pathname)){
   if(req.method!=='POST'||req.headers.origin!=='http://'+req.headers.host||!String(req.headers['content-type']).startsWith('application/json'))return send(403,'application/json','{"error":"Only same-origin preview requests are allowed"}');
   const now=Date.now();requests=requests.filter(t=>now-t<60000);if(requests.length>=20)return send(429,'application/json','{"error":"查询较频繁，请稍后再试"}');requests.push(now);
   let body='';for await(const chunk of req){body+=chunk;if(body.length>32000)return send(413,'application/json','{"error":"Request too large"}');}
   const result=await (url.pathname==='/api/routes'?routeBatch:url.pathname==='/api/map-locations'?mapLocations:nearby)(env,JSON.parse(body));return send(200,'application/json; charset=utf-8',JSON.stringify(result));
  }
  if(url.pathname==='/api/weather'){
   if(req.method!=='GET')return send(405,'application/json','{"error":"Unsupported method"}');
   const result=await weather(env,{city:url.searchParams.get('city')});return send(200,'application/json; charset=utf-8',JSON.stringify(result));
  }
  if(!['GET','HEAD'].includes(req.method))return send(405,'text/plain','Unsupported method');
  const name=decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname),file=path.resolve(root,'.'+name),type=mime[path.extname(file).toLowerCase()];
  if(!file.startsWith(root+path.sep)||!type||!fs.existsSync(file)||!fs.statSync(file).isFile())return send(404,'text/plain','Not found');
  return send(200,type,req.method==='HEAD'?'':fs.readFileSync(file),type.startsWith('image/')?'private, max-age=86400':'no-store');
 }catch(e){send(e?.status>=400&&e?.status<=599?e.status:503,'application/json; charset=utf-8',JSON.stringify({error:[400,502,503].includes(e?.status)?e.message:'本次数据查询暂未成功，稍后重试；已有参考资料保留'}));}
});
server.listen(8771,'127.0.0.1',()=>console.log('Private local preview listening on 127.0.0.1:8771. Weather keys remain in the server process; no credentials are logged.'));
process.on('SIGINT',()=>server.close(()=>process.exit(0)));
