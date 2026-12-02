import Ledger from './ledger-model.cjs';
import Model from './planner-model.cjs';
const groups=new Set(['lunch3','beach','beachActivity','birthday','cake','breakfast4','lunch4','macauTransport','macauAfter','macauDinner','dec5morning','lunch5','breakfast5','campus','luggage','firstTrain','secondTrain','schoolMode']);
const preferenceGroups=new Set(['lunch3','birthday','breakfast4','lunch4','breakfast5','lunch5','macauDinner']);
const validGroup=g=>groups.has(g)||/^(time|travel|placement):[a-z0-9:-]{1,90}$/.test(g)||/^flow:[345]$/.test(g)||(g.startsWith('preference:')&&preferenceGroups.has(g.slice(11)));
export function plannerPatch(old,actor,input){
 const state=Model.restore(old);if(input.base_revision!==state.revision)throw Object.assign(Error('另一台手机已有新修改，请先拉取再核对。'),{status:409});
 if(!Array.isArray(input.changes)||input.changes.length>120||!Array.isArray(input.confirmations||[])||(input.confirmations||[]).length>120)throw Error('修改数量无效');
 let next=state;for(const change of input.changes){const {group,option}=change;if(typeof group!=='string'||!validGroup(group)||typeof option!=='string'||option.length>12000)throw Error('修改内容无效');
  if(group.startsWith('time:')&&option&&!Model.decodeTime(option))throw Error('时段格式无效');
  if(group.startsWith('preference:')&&option){const p=JSON.parse(option),allowed=new Set(['seafood','riceRoll','home','rice','noodles','western','local','spicy']);if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).some(k=>!['categories','spice','budget'].includes(k))||!Array.isArray(p.categories)||p.categories.length>8||new Set(p.categories).size!==p.categories.length||p.categories.some(k=>!allowed.has(k))||!['none','mild','any'].includes(p.spice)||![20,30,200,9999].includes(p.budget))throw Error('口味条件无效');}
  if((group.startsWith('placement:')||group.startsWith('flow:')||group.startsWith('travel:'))&&option){const value=JSON.parse(option);if(!value||typeof value!=='object'||Array.isArray(value))throw Error('项目格式无效');}
  next=Model.vote(next,actor,group,option);
  if(group.startsWith('time:')){const key=group.slice(5);next.timeMeta[key]={day:key[0],title:String(input.timeMeta?.[key]?.title||key).slice(0,100)};}
 }
 for(const c of input.confirmations||[]){if(!validGroup(c.group)||!Number.isInteger(c.generation))throw Error('确认内容无效');next=Model.confirm(next,actor,c.group,c.generation);}
 if(input.notes!==undefined||input.feedback!==undefined){for(const field of ['notes','feedback']){if(input[field]===undefined)continue;if(!Array.isArray(input[field])||input[field].length>100)throw Error('记录数量无效');const list=input[field].map(item=>{if(item.author!==actor||typeof item.id!=='string'||item.id.length>100)throw Error('只能修改本人提交的记录');if(field==='notes'){if(typeof item.text!=='string'||!item.text.trim()||item.text.length>1500)throw Error('备注格式无效');return {id:item.id,author:actor,text:item.text,created_at:item.created_at,...(typeof item.row_id==='string'&&item.row_id.length<=100?{row_id:item.row_id,place_id:String(item.place_id||'').slice(0,200),planned_day:String(item.planned_day||'').slice(0,1)}:{})};}const observed=new Date(item.observed_at).getTime();if(typeof item.place!=='string'||item.place.length>160||!['quiet','normal','busy'].includes(item.crowd)||!Number.isInteger(item.queue_minutes)||item.queue_minutes<0||item.queue_minutes>600||!Number.isFinite(observed)||observed>Date.now()+300000||observed<Date.now()-7*86400000)throw Error('现场记录格式无效');return {id:item.id,author:actor,place:item.place,crowd:item.crowd,queue_minutes:item.queue_minutes,observed_at:item.observed_at,note:String(item.note||'').slice(0,500)};});next=structuredClone(next);next[field]=next[field].filter(item=>item.author!==actor).concat(list);next.revision++;}}
 if(input.checkins!==undefined){
  if(!Array.isArray(input.checkins)||input.checkins.length>100)throw Error('打卡数量无效');const ids=new Set(),keys=new Set();
  const own=input.checkins.map(c=>{
   const limits={id:100,key:600,row_id:100,place_id:200,title:100,place_name:200};if(!c||c.author!==actor)throw Error('只能修改本人打卡');for(const [k,max]of Object.entries(limits))if(typeof c[k]!=='string'||c[k].length>max)throw Error('打卡格式无效');
   if(!c.id||!c.key||!c.row_id||ids.has(c.id)||keys.has(c.key)||!['3','4','5'].includes(c.planned_day)||!Number.isFinite(Date.parse(c.completed_at))||Date.parse(c.completed_at)>Date.now()+300000)throw Error('打卡格式无效');ids.add(c.id);keys.add(c.key);
   return {id:c.id,key:c.key,row_id:c.row_id,place_id:c.place_id,title:c.title,place_name:c.place_name,author:actor,planned_day:c.planned_day,completed_at:new Date(c.completed_at).toISOString()};
  });next=structuredClone(next);next.checkins=next.checkins.filter(c=>c.author!==actor).concat(own);next.revision++;
 }
 if(input.expenses!==undefined){
  if(!Array.isArray(input.expenses)||input.expenses.length>200)throw Error('实际花费数量无效');
  const ids=new Set(),otherIds=new Set(next.expenses.filter(x=>x.author!==actor).map(x=>x.id));
  const own=input.expenses.map(row=>{const r=Ledger.validate(row,actor);if(ids.has(r.id)||otherIds.has(r.id))throw Error('花费记录重复或属于对方');ids.add(r.id);return r;});
  next=structuredClone(next);next.expenses=next.expenses.filter(x=>x.author!==actor).concat(own);next.revision++;
 }
 for(const [key,q]of Object.entries(input.quotes||{})){if(typeof key!=='string'||key.length>200||!Number.isFinite(q.amount)||q.amount<=0||q.amount>9999)throw Error('报价格式无效');next=Model.quote(next,actor,key,q.amount,String(q.note||'').slice(0,300));}
 if(input.conditions){const allowed=new Set(['permits','expo','campus','rail','cake']);next=structuredClone(next);for(const [key,value]of Object.entries(input.conditions)){if(!allowed.has(key)||typeof value!=='boolean')throw Error('条件格式无效');next.conditions[key]=value;}next.revision++;}
 return next;
}
export function plannerDiff(base,next,actor){const changes=[],confirmations=[];for(const group of new Set([...Object.keys(base.choices[actor]||{}),...Object.keys(next.choices[actor]||{})])){const option=next.choices[actor][group]?.option||'';if(option!==(base.choices[actor][group]?.option||''))changes.push({group,option});}for(const [group,c]of Object.entries(next.confirmations||{}))if(c[actor]!==undefined&&c[actor]!==base.confirmations?.[group]?.[actor])confirmations.push({group,generation:c[actor]});return {base_revision:base.revision,changes,confirmations,timeMeta:next.timeMeta};}
