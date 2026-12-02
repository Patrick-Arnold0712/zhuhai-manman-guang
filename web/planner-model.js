(function(root){'use strict';
 const MEMBERS=['me','partner'];
 const DEPENDENTS={birthday:['beach','time:3:beach','time:3:cake'],campus:['firstTrain','secondTrain'],luggage:['firstTrain','secondTrain'],firstTrain:['secondTrain'],schoolMode:['secondTrain'],macauTransport:['macauAfter','macauDinner'],macauAfter:['macauDinner'],
  'time:3:birthday':['birthday','time:3:cake'],
  'time:4:nap':['time:4:depart','macauTransport'],
  'time:4:depart':['macauTransport','time:4:expo'],
  'time:4:expo':['time:4:after'],
  'time:4:after':['macauAfter','time:4:return'],
  'time:4:return':['macauDinner'],
  'time:5:checkout':['time:5:to-campus','firstTrain','secondTrain'],
  'time:5:to-campus':['time:5:campus','firstTrain','secondTrain'],
  'time:5:campus':['campus','firstTrain','secondTrain'],
  'time:5:to-station':['firstTrain','secondTrain']};
 function fresh(){return {version:2,revision:0,day:'3',actor:'me',draft:'me',view:'itinerary',choices:{me:{},partner:{}},generations:{},confirmations:{},quotes:{},conditions:{},timeMeta:{},notes:[],feedback:[],checkins:[],expenses:[],finance:root.PlannerFinance?.fresh()||{version:1,transactions:[],budgets:[]}};}
 function copy(state){return JSON.parse(JSON.stringify(state));}
 function invalidate(state,group,visited=new Set()){
  if(visited.has(group))return;visited.add(group);state.generations[group]=(state.generations[group]||0)+1;delete state.confirmations[group];
  for(const child of DEPENDENTS[group]||[])invalidate(state,child,visited);
  const dayByGroup={lunch3:'3',beach:'3',birthday:'3',lunch4:'4',breakfast4:'4',dec5morning:'5',lunch5:'5',luggage:'5',firstTrain:'5'};if(dayByGroup[group])for(const key of Object.keys(state.generations))if(key.startsWith('travel:'+dayByGroup[group]+':'))invalidate(state,key,visited);
  if(['campus','macauAfter'].includes(group)&&state.generations['placement:'+(group==='campus'?'campus':'macau')])invalidate(state,'placement:'+(group==='campus'?'campus':'macau'),visited);
  if(group.startsWith('time:')){const key=group.slice(5),id=['4:depart','4:expo','4:after','4:return'].includes(key)?'macau':['5:to-campus','5:campus'].includes(key)?'campus':key;if(state.generations['placement:'+id])invalidate(state,'placement:'+id,visited);}
  if(group.startsWith('placement:')){for(const key of Object.keys(state.generations))if(key!==group&&!key.startsWith('placement:')&&(key.startsWith('travel:')||key.startsWith('time:')||['birthday','beach','cake','campus','firstTrain','secondTrain','macauTransport','macauAfter','macauDinner'].includes(key)))invalidate(state,key,visited);}
  if(group.startsWith('flow:')){const day=group.slice(5);for(const key of Object.keys(state.generations))if(key.startsWith('travel:'+day+':'))invalidate(state,key,visited);if(day==='5'){invalidate(state,'firstTrain',visited);invalidate(state,'secondTrain',visited);}}
  if(group==='travel:5:to-station'){invalidate(state,'firstTrain',visited);invalidate(state,'secondTrain',visited);}
 }
 function vote(original,actor,group,option){
  if(!MEMBERS.includes(actor)||typeof group!=='string'||typeof option!=='string')throw Error('选项无效');
  if((original.choices[actor][group]?.option||'')===option)return original;
  const state=copy(original);state.choices[actor][group]={option,updated_at:new Date().toISOString()};invalidate(state,group);
  const timeKey=group==='campus'?'5:campus':group==='macauAfter'?'4:after':null;
  if(timeKey){const prior=decodeTime(state.choices[actor]['time:'+timeKey]?.option),duration=Number.parseInt(option,10);if(prior&&Number.isInteger(duration)&&duration>0&&duration<=1440){const end=prior.start+duration;if(end>=2880)throw Error('该时长超出次日，请缩短或拆成两段');state.choices[actor]['time:'+timeKey]={option:encodeTime(hhmm(prior.start),hhmm(end),end>=1440,prior.start>=1440),updated_at:new Date().toISOString()};invalidate(state,'time:'+timeKey);}}
  state.revision++;return state;
 }
 function agreement(state,group){
  const me=state.choices.me[group]?.option||'',partner=state.choices.partner[group]?.option||'',generation=state.generations[group]||0,c=state.confirmations[group]||{};
  const both=Boolean(me&&partner),same=both&&me===partner;
  return {me,partner,generation,same,confirmed:{me:same&&c.me===generation,partner:same&&c.partner===generation},status:!both?'missing':!same?'conflict':c.me===generation&&c.partner===generation?'agreed':'confirm',option:same?me:null};
 }
 function confirm(original,actor,group,expectedGeneration){
  if(!MEMBERS.includes(actor))throw Error('身份无效');const a=agreement(original,group);
  if(!a.same)throw Error('请先各自选择同一个选项');if(a.generation!==expectedGeneration)throw Error('选项已改变，请重新核对');
  if(a.confirmed[actor])return original;const state=copy(original);state.confirmations[group]||={};state.confirmations[group][actor]=a.generation;state.revision++;return state;
 }
 function effective(state,group,draft=state.draft){if(draft==='agreed'){const a=agreement(state,group);return a.status==='agreed'?a.option:null;}return state.choices[draft]?.[group]?.option||null;}
 const minute=text=>/^([01]\d|2[0-3]):[0-5]\d$/.test(String(text))?Number(text.slice(0,2))*60+Number(text.slice(3)):null;
 const hhmm=value=>String(Math.floor(value/60)%24).padStart(2,'0')+':'+String(value%60).padStart(2,'0');
 function encodeTime(start,end='',nextDay=false,startNextDay=false){const raw=minute(start),b=end?minute(end):null;if(raw===null||(end&&b===null)||(!end&&nextDay))throw Error('请填写有效的时间');const a=raw+(startNextDay?1440:0),last=b===null?null:b+(nextDay?1440:0);if(last!==null&&(last<=a||last-a>1440))throw Error('结束须晚于开始，单段不超过24小时；跨午夜请勾选次日。');return start+'|'+end+'|'+(startNextDay?1:0)+'|'+(nextDay?1:0);}
 function decodeTime(value){try{if(typeof value!=='string')return null;let p=value.split('|');if(p.length===3)p=[p[0],p[1],'0',p[2]];if(p.length!==4||![p[2],p[3]].every(x=>['0','1'].includes(x)))return null;encodeTime(p[0],p[1],p[3]==='1',p[2]==='1');return {start:minute(p[0])+(p[2]==='1'?1440:0),end:p[1]?minute(p[1])+(p[3]==='1'?1440:0):null};}catch{return null;}}
 function timeValue(state,key,start,end=null,draft=state.draft){const value=decodeTime(effective(state,'time:'+key,draft));return {...(value||{start,end}),custom:Boolean(value),recommendedStart:start,recommendedEnd:end};}
 function setTime(original,actor,key,start,end,nextDay,title,startNextDay=false){
  if(!/^[345]:[a-z][a-z0-9-]{0,70}$/.test(key))throw Error('时间项目无效');const encoded=encodeTime(start,end,nextDay,startNextDay),parsed=decodeTime(encoded);
  const point=['4:depart','4:return','5:to-station'].includes(key);if(point&&end)throw Error('这一项是出发时间点，不需要结束时间');if(!point&&!end)throw Error('这一段请同时填写开始和结束时间');
  let state=original;
  if(key==='5:campus'&&parsed.end!==null)state=vote(state,actor,'campus',String(parsed.end-parsed.start));
  if(key==='4:after'&&parsed.end!==null)state=vote(state,actor,'macauAfter',(parsed.end-parsed.start)+'min');
  state=vote(state,actor,'time:'+key,encoded);if(state===original)return state;
  state.timeMeta||={};state.timeMeta[key]={day:key[0],title:String(title||key).slice(0,100)};return state;
 }
 function clearTime(original,actor,key){if(!MEMBERS.includes(actor))throw Error('身份无效');const group='time:'+key;if(!original.choices[actor][group]?.option)return original;const state=copy(original);delete state.choices[actor][group];invalidate(state,group);state.revision++;return state;}
 function quote(original,actor,place,amount,note){
  if(!MEMBERS.includes(actor)||!Number.isFinite(amount)||amount<=0||amount>9999)throw Error('请输入有效金额');
  const state=copy(original);state.quotes[place]={amount,note:String(note||'').slice(0,300),author:actor,updated_at:new Date().toISOString()};
  const changed=new Set();for(const member of MEMBERS)for(const [group,selection] of Object.entries(state.choices[member]))if(selection.option===place)changed.add(group);
  for(const group of changed)invalidate(state,group);state.revision++;return state;
 }
 function migrateTrip192(s){if(s.tripContentVersion>=192)return s;s.tripContentVersion=192;const selections=[['macauTransport','gongbei-taxi-out'],['time:4:depart','12:30||0|0']];s.priorRoute192={};for(const [group,value] of selections){s.priorRoute192[group]={};const generation=(s.generations[group]||0)+1;s.generations[group]=generation;for(const actor of MEMBERS){s.priorRoute192[group][actor]=s.choices[actor][group]||null;s.choices[actor][group]={option:value,updated_at:'2026-11-30T03:00:00.000Z',source:'用户已明确两人决定'};}s.confirmations[group]={me:generation,partner:generation};}s.timeMeta['4:depart']={day:'4',title:'12:30打车出发去拱北'};s.revision++;return s;}
 function migrateEvening193(s){if(s.eveningContentVersion>=193)return s;s.eveningContentVersion=193;for(const actor of MEMBERS){const old=decodeTime(s.choices[actor]['time:4:expo']?.option),start=old&&old.start<1020?old.start:940;s.choices[actor]['time:4:expo']={option:encodeTime(hhmm(start),'17:00'),updated_at:new Date().toISOString(),source:'用户确定17:00结束；开始时间仍可改'};}delete s.confirmations['time:4:expo'];s.timeMeta['4:expo']={day:'4',title:'AIE看展，17:00结束'};s.returnTaxi193=true;s.revision++;return s;}
 function restore(raw){
  const s=fresh();if(!raw||raw.version!==2)return migrateEvening193(migrateTrip192(s));
  if(['3','4','5'].includes(raw.day))s.day=raw.day;if(MEMBERS.includes(raw.actor))s.actor=raw.actor;if([...MEMBERS,'agreed'].includes(raw.draft))s.draft=raw.draft;if(['itinerary','finance','pending','together'].includes(raw.view))s.view=raw.view;
  for(const key of ['choices','generations','confirmations','quotes','conditions','timeMeta'])if(raw[key]&&typeof raw[key]==='object'&&!Array.isArray(raw[key]))s[key]=raw[key];
  for(const member of MEMBERS)if(!s.choices[member]||typeof s.choices[member]!=='object')s.choices[member]={};
  if(Array.isArray(raw.feedback))s.feedback=raw.feedback.slice(0,100);if(Array.isArray(raw.notes))s.notes=raw.notes.slice(0,100);if(Array.isArray(raw.checkins))s.checkins=raw.checkins.filter(x=>x&&MEMBERS.includes(x.author)&&typeof x.key==='string'&&x.key.length<=600&&typeof x.id==='string'&&Number.isFinite(Date.parse(x.completed_at))).slice(-200);if(Array.isArray(raw.expenses))s.expenses=raw.expenses.filter(x=>x&&MEMBERS.includes(x.author)&&typeof x.id==='string'&&['3','4','5'].includes(x.day)&&Number.isInteger(x.minor)&&x.minor>0&&x.minor<=9999999&&['CNY','MOP','HKD'].includes(x.currency)&&Number.isFinite(Date.parse(x.paid_at))).slice(-400);s.finance=root.PlannerFinance?.restore(raw.finance)||{version:1,transactions:[],budgets:[]};s.revision=Number.isFinite(raw.revision)?raw.revision:0;s.eveningContentVersion=Number(raw.eveningContentVersion)||0;s.returnTaxi193=Boolean(raw.returnTaxi193);s.tripContentVersion=Number(raw.tripContentVersion)||0;if(raw.priorRoute192)s.priorRoute192=raw.priorRoute192;return migrateEvening193(migrateTrip192(s));
 }
 root.PlannerModel={fresh,vote,agreement,confirm,effective,quote,restore,minute,hhmm,encodeTime,decodeTime,timeValue,setTime,clearTime};
 if(typeof module!=='undefined')module.exports=root.PlannerModel;
})(globalThis);
