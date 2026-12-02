(function(root){'use strict';
 const M=root.PlannerModel,J=root.PlannerJourney,L=root.PlannerLocation;
 const clone=x=>JSON.parse(JSON.stringify(x));
 function point(state,row,day,actor,legs){
  if(row.recommendationSuppressed)return null;
  const leg=legs.find(x=>x.key===row.id),known=leg?.to;
  if(row.manualPlace||row.custom)return L.get(row.pointId)||known||null;
  if(row.group&&!['campus','firstTrain','secondTrain','schoolMode','luggage','macauAfter','macauTransport'].includes(row.group)){const chosen=root.PlannerDomain.planned(state,row.group,actor);if(chosen)return L.get(chosen.id)||chosen;}
  if(known)return L.get(known.id)||known.place||known;
  const fixed={'3:checkin':'hotel','3:rest':'hotel','3:cake':'hotel','4:nap':'hotel','4:return':'hotel','5:checkout':'hotel','4:expo':'venetian','4:after':'venetian','5:campus':'campus'};
  return L.get(fixed[row.id])||null;
 }
 function entry(state,row,day,actor,legs){
  const to=point(state,row,day,actor,legs),match=String(row.at).match(/\d\d:\d\d/g)||[],timing=row.timing||{start:match.length?M.minute(match[0]):null,end:match.length>1?M.minute(match[1]):null};
  const start=Number.isFinite(timing.start)?Date.UTC(2026,11,Number(day))-8*3600000+timing.start*60000:null;
  const end=start===null?null:Date.UTC(2026,11,Number(day))-8*3600000+(Number.isFinite(timing.end)?timing.end:timing.start+1)*60000;
  const placeName=to?.name||row.place||row.title,placeId=to?.id||null;
  return {row,day,actor,to,key:JSON.stringify([row.id,placeId,placeId?null:placeName]),start,end,title:row.title,placeName,placeId};
 }
 let entriesCache=new WeakMap();
 function invalidate(){entriesCache=new WeakMap();}
 function entries(state,actor=state.actor,onlyDay=null){let cache=entriesCache.get(state);if(!cache){cache=new Map();entriesCache.set(state,cache);}const key=[state.revision,actor,onlyDay||'all'].join(':');if(cache.has(key))return cache.get(key);const value=(onlyDay?[String(onlyDay)]:['3','4','5']).flatMap(day=>{const legs=J.legs(state,day,actor);return J.rows(state,day,actor).map(row=>entry(state,row,day,actor,legs));});cache.set(key,value);return value;}

 function record(state,actor,key){return (state.checkins||[]).find(x=>x.author===actor&&x.key===key)||null;}
 function toggle(state,actor,item,now=Date.now()){
  if(!['me','partner'].includes(actor)||!item?.row||!Number.isFinite(now))throw Error('打卡项目无效');
  const next=clone(state);next.checkins||=[];const old=record(next,actor,item.key);
  next.checkins=next.checkins.filter(x=>x.author!==actor||x.key!==item.key);
  if(!old){if(next.checkins.filter(x=>x.author===actor).length>=100)throw Error('本机每人最多保留100个打卡记录，请先整理旧记录。');next.checkins.push({id:root.crypto?.randomUUID?.()||'c-'+now+'-'+Math.random().toString(36).slice(2),author:actor,key:item.key,row_id:item.row.id,place_id:item.placeId||'',title:String(item.title).slice(0,100),place_name:String(item.placeName).slice(0,200),planned_day:item.day,completed_at:new Date(now).toISOString()});}
  next.revision++;return next;
 }
 function focus(state,now=Date.now(),actor=state.actor){
  const list=entries(state,actor).filter(x=>x.start!==null&&(!x.row.optional||root.PlannerDomain.chosen(state,x.row.group,actor))).sort((a,b)=>a.start-b.start||a.end-b.end),remaining=list.filter(x=>!record(state,actor,x.key));
  const active=remaining.filter(x=>x.start<=now&&now<x.end),next=remaining.find(x=>x.start>now),selected=active[active.length-1]||next||null;
  const missed=remaining.filter(x=>x.end<=now),tripEnd=Math.max(...list.map(x=>x.end));
  return {item:selected,kind:active.length?'current':next?(now<list[0]?.start?'before':'next'):now>=tripEnd?'ended':'complete',overlap:active.length>1,missed:missed.length,next:active.length?remaining.find(x=>x.start>now):null};
 }
 function navigation(p,useReference=false){
  if(!p||(!p.name&&!p.poi_name))throw Error('先选一个具体地点');
  const lat=p.lat,lon=p.lng??p.lon,numeric=Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180;
  const note=String(p.coordNote||p.coordSource||''),typed=p.coord_type||(/WGS84/i.test(note)?'wgs84':/GCJ/i.test(note)?'gcj02':'unknown');
  const crs=['wgs84','gcj02'].includes(typed)?typed:'unknown';
  const reliable=p.coordinate_verified===true;
  return {poi_name:String(p.poi_name||p.name).slice(0,200),address:String(p.address||'').slice(0,500),lat:numeric?lat:null,lng:numeric?lon:null,coord_type:crs,coordinate_verified:reliable,use_reference:Boolean(useReference||reliable)&&numeric&&crs!=='unknown',coord_note:note.slice(0,300)};
 }
 root.PlannerProgress={invalidate,entries,record,toggle,focus,navigation};
})(globalThis);
