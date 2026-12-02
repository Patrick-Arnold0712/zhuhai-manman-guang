import {proxyMap} from './map-provider.mjs';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {isIP} from 'node:net';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {api,authenticated} from './pair-api.mjs';
import {SQLiteBucket} from './sqlite-bucket.mjs';

const ROOT=path.dirname(fileURLToPath(import.meta.url));
const PUBLIC=new Set(['/login.html','/login.js','/home.css','/pair.css']);
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png'};
const SECURITY={'cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'same-origin','x-frame-options':'DENY','permissions-policy':'camera=(), microphone=(), geolocation=(self)'};
function indexAssets(root){
 const result=new Map();
 function walk(dir){for(const item of fs.readdirSync(dir,{withFileTypes:true})){if(item.name.startsWith('.'))continue;const file=path.join(dir,item.name);if(item.isDirectory())walk(file);else if(item.isFile()&&MIME[path.extname(file)])result.set('/'+path.relative(root,file).replaceAll('\\','/'),file);}}
 walk(root);return result;
}
const text=(message,status)=>new Response(message,{status,headers:{'content-type':'text/plain; charset=utf-8'}});
export function createApplication({origin,webRoot=path.join(ROOT,'web'),database=path.join(ROOT,'data','pair.sqlite'),auth={},trustProxy=false}={}){
 const base=new URL(origin);
 if(base.pathname!=='/'||base.search||base.hash||base.username||base.password||!(base.protocol==='https:'||(base.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(base.hostname))))throw Error('APP_ORIGIN must be an HTTPS origin (HTTP only on localhost).');
 const bucket=new SQLiteBucket(database),env={...auth,BUCKET:bucket},assets=indexAssets(webRoot);
 const cleanup=setInterval(()=>bucket.pruneExpired(),3600000);cleanup.unref();
 async function handle(request){
  const url=new URL(request.url);
  if(url.pathname==='/healthz')return new Response(JSON.stringify({ok:true}),{headers:{'content-type':'application/json'}});
  if(url.pathname.startsWith('/_AMapService/')){
   const user=await authenticated(request,env);if(!user)return text('Sign in required',401);
   return proxyMap(request,env);
  }
  if(url.pathname.startsWith('/api/'))return api(request,env);
  if(!['GET','HEAD'].includes(request.method))return text('Method not allowed',405);
  let pathname=url.pathname==='/'?'/home.html':url.pathname;
  if(!pathname.includes('.')&&assets.has(pathname+'.html'))pathname+='.html';
  if(!PUBLIC.has(pathname)){
   const member=await authenticated(request,env);
   if(!member)return new Response(null,{status:302,headers:{location:'/login.html?next='+encodeURIComponent(url.pathname+url.search)}});
  }
  const filename=assets.get(pathname);if(!filename)return text('Not found',404);
  return new Response(request.method==='HEAD'?null:fs.readFileSync(filename),{headers:{'content-type':MIME[path.extname(filename)]}});
 }
 const server=http.createServer(async(req,res)=>{
  let response;
  try{
   // Use a fixed, configured origin rather than trusting forwarded host/scheme.
   if(req.url?.startsWith('//')||!req.url?.startsWith('/'))response=text('Bad request',400);
   else if(req.url!=='/healthz'&&req.headers.host!==base.host)response=text('Unexpected host',421);
   else{
    const chunks=[];let bytes=0;
    for await(const chunk of req.iterator({destroyOnReturn:false})){bytes+=chunk.length;if(bytes>30000){req.resume();res.setHeader('connection','close');response=text('提交内容过长。',413);break;}chunks.push(chunk);}
    if(!response){
     const headers=new Headers();
     for(const [name,value] of Object.entries(req.headers)){if(value!==undefined&&!['host','content-length','connection','cf-connecting-ip','x-real-ip','x-forwarded-for'].includes(name))headers.set(name,Array.isArray(value)?value.join(', '):value);}
     const forwarded=String(req.headers['x-real-ip']||'');
     headers.set('cf-connecting-ip',trustProxy&&isIP(forwarded)?forwarded:req.socket.remoteAddress||'unknown');
     const method=req.method||'GET',body=['GET','HEAD'].includes(method)?undefined:Buffer.concat(chunks);
     response=await handle(new Request(new URL(req.url,base),{method,headers,body}));
    }
   }
  }catch{response=text('服务暂时不可用，请稍后重试。',503);}
  try{
   for(const [key,value] of Object.entries(SECURITY))res.setHeader(key,value);
   for(const [key,value] of response.headers)res.setHeader(key,value);
   res.statusCode=response.status;res.end(req.method==='HEAD'?undefined:Buffer.from(await response.arrayBuffer()));
  }catch{res.destroy();}
 });
 server.requestTimeout=15000;server.headersTimeout=10000;server.maxConnections=100;
 return {server,bucket,close:async()=>{clearInterval(cleanup);await new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve()));bucket.close();}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 let auth={};const configFile=process.env.AUTH_CONFIG_FILE;
 if(configFile){try{auth=JSON.parse(fs.readFileSync(configFile,'utf8'));}catch{throw Error('无法读取双人账号配置文件。');}}
 else auth={AUTH_PEPPER:process.env.AUTH_PEPPER,PAIR_ACCOUNTS_JSON:process.env.PAIR_ACCOUNTS_JSON,AMAP_WEBSERVICE_KEY:process.env.AMAP_WEBSERVICE_KEY,DIDI_MCP_KEY:process.env.DIDI_MCP_KEY};
 auth={...auth,AMAP_WEBSERVICE_KEY:process.env.AMAP_WEBSERVICE_KEY||auth.AMAP_WEBSERVICE_KEY,DIDI_MCP_KEY:process.env.DIDI_MCP_KEY||auth.DIDI_MCP_KEY};
 const app=createApplication({origin:process.env.APP_ORIGIN,webRoot:process.env.WEB_ROOT,database:process.env.DATABASE_FILE,auth,trustProxy:process.env.TRUST_PROXY==='1'});
 const port=Number(process.env.PORT||8787),host=process.env.BIND_HOST||'127.0.0.1';
 app.server.listen(port,host,()=>console.log('Private pair server started. No credentials or request contents are logged.'));
 for(const signal of ['SIGINT','SIGTERM'])process.once(signal,async()=>{await app.close();process.exit(0);});
}
