import {mapLocations} from './map-locations.mjs';
import {mapConfig} from './map-provider.mjs';
import {weather} from './weather-provider.mjs';
import Model from './planner-model.cjs';
import {plannerPatch} from './planner-v2-api.mjs';
import {routeBatch,reverse,taxiEstimate} from './travel-providers.mjs';
// Private two-account application API. Accounts are provisioned as server secrets,
// never shipped in the Android package or the browser bundle. No registration.
const enc=new TextEncoder(),PREFIX='pair/v1/',COOKIE='__Host-pair_session';
const MAX_BODY=30000,ITERATIONS=100000,SESSION_MS=14*86400000;
const base64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
const random=()=>base64(crypto.getRandomValues(new Uint8Array(32))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
export const digest=async s=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
const json=(v,status=200,extra={})=>new Response(JSON.stringify(v),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'private, no-store','x-content-type-options':'nosniff',...extra}});
class ApiError extends Error{constructor(status,message){super(message);this.status=status;}}
const reject=(s,m)=>{throw new ApiError(s,m)};
const normalizePhone=x=>String(x??'').trim().replace(/[\s-]/g,'').replace(/^\+86/,'');
const safeEqual=(a,b)=>{if(typeof a!=='string'||typeof b!=='string')return false;let diff=a.length^b.length;for(let i=0;i<Math.max(a.length,b.length);i++)diff|=(a.charCodeAt(i)||0)^(b.charCodeAt(i)||0);return diff===0;};
export async function passwordHash(password,salt,pepper){
 const key=await crypto.subtle.importKey('raw',enc.encode(pepper),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const material=await crypto.subtle.sign('HMAC',key,enc.encode(password));
 const pb=await crypto.subtle.importKey('raw',material,'PBKDF2',false,['deriveBits']);
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:ITERATIONS,hash:'SHA-256'},pb,256));
}
function accounts(env){
 let list;try{list=JSON.parse(env.PAIR_ACCOUNTS_JSON||'null')}catch{list=null}
 if(!env.AUTH_PEPPER||env.AUTH_PEPPER.length<32||!Array.isArray(list)||list.length!==2||!env.BUCKET)reject(503,'双人账号尚未配置，暂时不能登录。');
 if(new Set(list.map(a=>a.id)).size!==2||new Set(list.map(a=>a.phone_hash)).size!==2||!list.every(a=>['me','partner'].includes(a.id)&&/^[a-f0-9]{64}$/.test(a.phone_hash)&&/^[a-f0-9]{64}$/.test(a.password_hash)&&typeof a.salt==='string'&&a.salt.length>=16))reject(503,'账号配置待修复。');
 return list;
}
async function read(bucket,key){const o=await bucket.get(PREFIX+key);return o?{value:await o.json(),etag:o.etag}:{value:null,etag:null};}
async function mutate(bucket,key,fn){
 for(let attempt=0;attempt<6;attempt++){
  const old=await read(bucket,key),value=fn(old.value);
  const headers=new Headers(old.etag?{'If-Match':'"'+old.etag+'"'}:{'If-None-Match':'*'});
  const saved=await bucket.put(PREFIX+key,JSON.stringify(value),{onlyIf:headers,httpMetadata:{contentType:'application/json'}});
  if(saved)return value;
 }
 reject(409,'双方正在同时修改，请刷新后重试。');
}
async function body(request){
 const reader=request.body?.getReader();if(!reader)reject(400,'缺少提交内容。');const chunks=[];let size=0;
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BODY){await reader.cancel();reject(413,'提交内容过长。');}chunks.push(value);}
 const joined=new Uint8Array(size);let at=0;for(const chunk of chunks){joined.set(chunk,at);at+=chunk.byteLength;}
 try{return JSON.parse(new TextDecoder().decode(joined))}catch{reject(400,'内容格式不正确。');}
}
function originCheck(request){if(request.method==='GET'||request.method==='HEAD')return;const origin=request.headers.get('origin');if(origin!==new URL(request.url).origin)reject(403,'请从应用内提交。');if(request.headers.get('content-type')?.split(';')[0]!=='application/json')reject(415,'仅接受JSON请求。');}
function cookie(token,maxAge){return COOKIE+'='+token+'; Path=/; Max-Age='+maxAge+'; Secure; HttpOnly; SameSite=Strict';}
function tokenFrom(request){return request.headers.get('cookie')?.split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='))?.slice(COOKIE.length+1)||'';}
export async function authenticated(request,env){
 const list=accounts(env),token=tokenFrom(request);if(!/^[A-Za-z0-9_-]{43}$/.test(token))return null;
 const key='sessions/'+await digest(token),{value}=await read(env.BUCKET,key);if(!value||value.expires_at<=Date.now())return null;
 const member=list.find(a=>a.id===value.member_id);if(!member||value.config_version!==await digest(member.password_hash+member.phone_hash+env.AUTH_PEPPER))return null;
 const credential=await read(env.BUCKET,'passwords/'+member.id);if((credential.value?.version||0)!==value.password_version)return null;
 return {...value,session_key:key,member};
}
async function consumeLimit(env,kind,identity,max){
 const key='limits/'+kind+'/'+await digest(identity),now=Date.now();
 const result=await mutate(env.BUCKET,key,old=>{if(!old||old.reset_at<=now)old={used:0,reset_at:now+15*60000};return {...old,used:old.used+1};});
 if(result.used>max)reject(429,'尝试次数过多，请15分钟后再试。');
}
const cleanText=(x,max=500)=>String(x??'').trim().slice(0,max);
const emptyState=()=>({revision:0,choices:{me:{},partner:{}},notes:[],feedback:[],history:[]});
function sharedMutation(state,session,input){
 const s=state||emptyState(),who=session.member_id,now=new Date().toISOString();
 if(input.type==='choice'){
  const group=cleanText(input.group,50),option=cleanText(input.option,160);
  if(!['birthday','cake','campus','luggage','macauAfter','dec5morning','firstTrain','secondTrain','schoolMode'].includes(group))reject(400,'选项分组不正确。');
  s.choices[who]||={};s.choices[who][group]={option,reason:cleanText(input.reason,500),updated_at:now};
 }else if(input.type==='note'){
  const text=cleanText(input.text,1500);if(!text)reject(400,'请填写内容。');
  s.notes.unshift({id:crypto.randomUUID(),author:who,text,created_at:now});s.notes=s.notes.slice(0,200);
 }else if(input.type==='feedback'){
  const place=cleanText(input.place,160),queue=Number(input.queue_minutes),crowd=input.crowd;
  if(!place||!['quiet','normal','busy'].includes(crowd)||!Number.isInteger(queue)||queue<0||queue>600)reject(400,'请填写地点、拥挤程度及0—600分钟排队时间。');
  const observed=new Date(input.observed_at).getTime();if(!Number.isFinite(observed)||observed>Date.now()+5*60000||observed<Date.now()-7*86400000)reject(400,'观察时间请填最近7天内的实际时间。');
  s.feedback.unshift({id:crypto.randomUUID(),author:who,place,crowd,queue_minutes:queue,note:cleanText(input.note),observed_at:new Date(observed).toISOString(),created_at:now});s.feedback=s.feedback.slice(0,300);
 }else if(input.type==='delete-note'||input.type==='delete-feedback'){
  const field=input.type==='delete-note'?'notes':'feedback',item=s[field].find(x=>x.id===input.id);
  if(!item)reject(404,'记录不存在。');if(item.author!==who)reject(403,'只能删除自己提交的记录。');s[field]=s[field].filter(x=>x.id!==input.id);
 }else reject(400,'暂不支持这类修改。');
 s.revision++;s.updated_at=now;s.history.unshift({actor:who,type:input.type,time:now});s.history=s.history.slice(0,200);return s;
}
export async function api(request,env){
 try{
  originCheck(request);const path=new URL(request.url).pathname;
  if(path==='/api/login'&&request.method==='POST'){
   const list=accounts(env),data=await body(request),phone=normalizePhone(data.phone),password=String(data.password||'');
   if(!/^1\d{10}$/.test(phone)||password.length<1||password.length>128)reject(401,'手机号或密码不正确。');
   await consumeLimit(env,'ip',request.headers.get('cf-connecting-ip')||'unknown',30);
   const ph=await digest(phone),member=list.find(a=>safeEqual(a.phone_hash,ph));
   await consumeLimit(env,'phone',member?member.id:'unknown',8);
   const overrides=member?(await read(env.BUCKET,'passwords/'+member.id)).value:null;
   const credential=overrides||member||{salt:'invalid-account-dummy-salt',password_hash:'0'.repeat(64)};
   const hash=await passwordHash(password,credential.salt,env.AUTH_PEPPER);
   if(!member||!safeEqual(hash,credential.password_hash))reject(401,'手机号或密码不正确。');
   const token=random(),now=Date.now(),session={member_id:member.id,csrf:random(),expires_at:now+SESSION_MS,created_at:now,password_version:overrides?.version||0,config_version:await digest(member.password_hash+member.phone_hash+env.AUTH_PEPPER)};
   await env.BUCKET.put(PREFIX+'sessions/'+await digest(token),JSON.stringify(session));
   return json({ok:true,member:{id:member.id,label:member.label},csrf:session.csrf},200,{'set-cookie':cookie(token,SESSION_MS/1000)});
  }
  const session=await authenticated(request,env);if(!session)reject(401,'请先登录你们的双人账号。');
  if(request.method!=='GET'&&!safeEqual(request.headers.get('x-csrf-token')||'',session.csrf))reject(403,'登录校验已变化，请刷新后重试。');
  if(path==='/api/me'&&request.method==='GET')return json({member:{id:session.member_id,label:session.member.label},csrf:session.csrf,members:accounts(env).map(a=>({id:a.id,label:a.label}))});
  if(path==='/api/map-locations'&&request.method==='POST'){await consumeLimit(env,'queries',session.member_id,180);return json(await mapLocations(env,await body(request)));}
  if(path==='/api/map-config'&&request.method==='GET')return json(mapConfig(env));
  if(path==='/api/services'&&request.method==='GET')return json({sync:true,amap:Boolean(env.AMAP_WEBSERVICE_KEY),didi:Boolean(env.DIDI_MCP_KEY),map:Boolean(env.AMAP_JS_KEY&&env.AMAP_SECURITY_JS_CODE)});
  if(path==='/api/planner'&&request.method==='GET'){const {value}=await read(env.BUCKET,'planner-v2');return json(Model.restore(value));}
  if(path==='/api/planner'&&request.method==='POST'){await consumeLimit(env,'planner',session.member_id,180);const input=await body(request);try{return json(await mutate(env.BUCKET,'planner-v2',old=>plannerPatch(old,session.member_id,input)));}catch(e){reject(e.status===409?409:400,e.status===409?e.message:'行程修改格式无效，请刷新核对');}}
  if(['/api/routes','/api/reverse','/api/taxi-estimate'].includes(path)&&request.method==='POST'){await consumeLimit(env,'queries',session.member_id,180);const input=await body(request);try{return json(await (path==='/api/routes'?routeBatch:path==='/api/reverse'?reverse:taxiEstimate)(env,input));}catch(e){reject([400,409,502,503].includes(e.status)?e.status:502,e.status?e.message:'数据查询暂不可用');}}
  if(path==='/api/weather'&&request.method==='POST'){await consumeLimit(env,'weather',session.member_id,120);const input=await body(request);try{return json(await weather(env,input));}catch(e){reject(e.status===400?400:503,e.status===400?e.message:'天气查询暂不可用');}}
  if(path==='/api/logout'&&request.method==='POST'){await env.BUCKET.delete(PREFIX+session.session_key);return json({ok:true},200,{'set-cookie':cookie('',0)});}
  if(path==='/api/shared'&&request.method==='GET'){const {value}=await read(env.BUCKET,'shared');return json(value||emptyState());}
  if(path==='/api/shared'&&request.method==='POST'){
   await consumeLimit(env,'writes',session.member_id,120);const data=await body(request);
   const state=await mutate(env.BUCKET,'shared',old=>sharedMutation(old,session,data));return json(state);
  }
  if(path==='/api/password'&&request.method==='POST'){
   await consumeLimit(env,'password',session.member_id,8);const data=await body(request),pw=String(data.new_password||'');
   if(pw.length<12||pw.length>128)reject(400,'新密码至少12位，最多128位。');
   const old=await read(env.BUCKET,'passwords/'+session.member_id),c=old.value||session.member;
   if(!safeEqual(await passwordHash(String(data.old_password||''),c.salt,env.AUTH_PEPPER),c.password_hash))reject(401,'当前密码不正确。');
   const salt=random(),hash=await passwordHash(pw,salt,env.AUTH_PEPPER);
   await mutate(env.BUCKET,'passwords/'+session.member_id,current=>{if((current?.version||0)!==session.password_version)reject(409,'密码已在另一处修改，请重新登录。');return {salt,password_hash:hash,version:(current?.version||0)+1};});
   return json({ok:true,relogin:true},200,{'set-cookie':cookie('',0)});
  }
  reject(404,'接口不存在。');
 }catch(e){return json({error:e instanceof ApiError?e.message:'服务暂时不可用，请稍后再试。'},e instanceof ApiError?e.status:503);}
}
