(function(root){'use strict';
 const M=root.PlannerModel,D=root.PlannerDomain,J=root.PlannerJourney,T=root.PlannerTimes;
 const bundles={macau:['4:depart','4:expo','4:after','4:macauDinner','4:return'],campus:['5:to-campus','5:campus']};
 const locked=new Set(['3:arrival','3:checkin','5:checkout','5:to-station']),occurrences=new WeakMap();
 function activity(row){return row.manualPlace?row.id:Object.keys(bundles).find(k=>bundles[k].includes(row.id))||row.id;}
 function allowed(row){return Boolean(row.timing)&&!locked.has(row.id)&&!['firstTrain','secondTrain','schoolMode','luggage'].includes(row.group);}
 function placement(state,id,draft=state.draft){try{const p=JSON.parse(M.effective(state,'placement:'+id,draft)||'null');return p&&['3','4','5','unplanned'].includes(p.day)?p:null;}catch{return null;}}
 function sourceRows(state,day,draft){return J.rawRows(state,day,draft);}
 function rows(state,day,draft,current){const result=[];
  for(const source of ['3','4','5'])for(const raw of source===day?current:sourceRows(state,source,draft)){
   const id=activity(raw),p=placement(state,id,draft),target=p?.day||source;if(target!==day)continue;
   if(raw.title==='整理衣鞋，前往生日餐厅'&&['3:beach','3:birthday'].some(key=>placement(state,key,draft)&&placement(state,key,draft).day!=='3'))continue;
   let row={...raw,sourceDay:source,scheduledDay:day,scheduleActivity:id};
   if(p&&row.timing){const list=sourceRows(state,source,draft),anchor=list.find(r=>r.id===(bundles[id]?.[0]||id))||list.find(r=>activity(r)===id&&r.timing),delta=p.start-(anchor?.timing?.start||0);
    // Single activities keep their own editable duration; bundles preserve relative timings.
    row.timing={...row.timing,start:row.timing.start+delta,end:row.timing.end===null?null:row.timing.end+delta};
    if(!bundles[id])row.timing={...row.timing,start:p.start,end:p.end};
    row.at=T.label(row.timing);row.placement=p;
    if(row.group==='campus')row.place='参观'+(row.timing.end-row.timing.start)+'分钟，'+D.time(row.timing.end)+'离校';
    if(row.id==='4:depart')row.note='12.'+day+' '+D.time(row.timing.start)+'出发；按所选珠海段交通、过关、免费穿梭巴士和馆内步行分段预留，展开去程路线查看。车费参考与实际订单价分开。';
   }
   if(row.recommendation&&row.group){const recommended=D.option(row.group,row.recommendedId);if(recommended&&used(state,row.group,recommended))row={...row,recommendation:false,recommendationSuppressed:true,recommendedId:null,image:null,place:'从本批备选中再选一处',note:'同一地点已在前面共同安排，本段不重复推荐；可在筛选里重新显示已安排地点。'};}
   result.push(row);
  }
  // Only moved schedules need chronological sorting; existing custom order remains intact otherwise.
  return result.some(r=>r.placement)?result.sort((a,b)=>(a.timing?.start??parseAt(a.at))-(b.timing?.start??parseAt(b.at))):result;
 }
 const parseAt=text=>{const m=String(text).match(/\d\d:\d\d/);return m?M.minute(m[0]):2000;};
 function find(state,id,draft=state.actor){for(const day of ['3','4','5']){const row=sourceRows(state,day,draft).find(r=>activity(r)===id);if(row)return row;}return null;}
 function set(original,actor,id,day,start,end){const row=find(original,id,actor);if(!row||!allowed(row))throw Error('这项是固定入住、退房或列车信息，请修改对应安排。');if(!['3','4','5','unplanned'].includes(day))throw Error('请选择日期');
  const a=M.minute(start),b=end?M.minute(end):null;if(day!=='unplanned'&&(a===null||(!bundles[id]&&(b===null||b<=a))))throw Error('请填写有效的开始和结束时间。');
  const list=bundles[id]?sourceRows(original,row.id[0],actor).filter(r=>bundles[id].includes(r.id)&&r.timing).sort((a,b)=>bundles[id].indexOf(a.id)-bundles[id].indexOf(b.id)):[],anchor=list[0]?.timing.start,times=list.map(r=>({id:r.id,start:r.timing.start-anchor,end:r.timing.end===null?null:r.timing.end-anchor}));
  const next=M.vote(original,actor,'placement:'+id,JSON.stringify({day,start:a??0,end:b,...(times.length?{times}: {})}));return next;
 }
 function dayForGroup(state,group,draft=state.draft){for(const source of ['3','4','5']){const row=sourceRows(state,source,draft).find(r=>r.group===group||r.extraGroup===group);if(row)return placement(state,activity(row),draft)?.day||source;}return D.groups.find(g=>g.id===group)?.day;}
 function unplanned(state,draft=state.actor){return ['3','4','5'].flatMap(day=>sourceRows(state,day,draft)).filter((r,i,all)=>allowed(r)&&placement(state,activity(r),draft)?.day==='unplanned'&&all.findIndex(x=>activity(x)===activity(r))===i);}
 function occurrence(state,group,draft=state.draft){let cache=occurrences.get(state);if(!cache){cache=new Map();occurrences.set(state,cache);}const key=state.revision+':'+draft+':'+group;if(cache.has(key))return cache.get(key);let result=null;for(const day of ['3','4','5']){const list=sourceRows(state,day,draft),row=list.find(r=>r.group===group||r.extraGroup===group);if(!row)continue;const id=activity(row),p=placement(state,id,draft);if(p?.day==='unplanned')break;const anchor=list.find(r=>r.id===(bundles[id]?.[0]||id));result={id,day:p?.day||day,minute:(Number(p?.day||day)-3)*1440+(p?p.start+(row.timing?.start??0)-(anchor?.timing?.start??0):row.timing?.start??parseAt(row.at))};break;}cache.set(key,result);return result;}
 function used(state,group,place){const target=occurrence(state,group),same=p=>(p?.routeId||p?.id)===(place.routeId||place.id);if(!target)return false;return D.groups.some(g=>{if(g.id===group||M.agreement(state,g.id).status!=='agreed')return false;const earlier=occurrence(state,g.id);if(!earlier||earlier.minute>=target.minute)return false;const moved=['me','partner'].some(actor=>state.choices[actor]['placement:'+earlier.id]?.option);return (!moved||M.agreement(state,'placement:'+earlier.id).status==='agreed')&&same(D.option(g.id,M.agreement(state,g.id).option));});}
 function label(raw){try{const p=JSON.parse(raw),last=p.times?.find(t=>t.id==='4:return')||p.times?.find(t=>t.id==='5:campus');return p.day==='unplanned'?'暂不安排':'12.'+p.day+' '+D.time(p.start)+(p.end===null?'出发':'—'+D.time(p.end))+(last?'；'+(last.id==='4:return'?'返程':'参观结束')+D.time(p.start+(last.end??last.start)):'');}catch{return '保留初始建议';}}
 function adopt(original,actor,id){const other=actor==='me'?'partner':'me',p=placement(original,id,other);if(!p)throw Error('对方尚未修改日期时段');let next=original;
  if(bundles[id]){for(const group of id==='macau'?['macauAfter']:['campus'])next=M.vote(next,actor,group,M.effective(original,group,other)||'');for(const key of bundles[id]){const time=M.decodeTime(original.choices[other]['time:'+key]?.option);if(time)next=M.setTime(next,actor,key,M.hhmm(time.start),time.end===null?'':M.hhmm(time.end),time.end!==null&&time.end>=1440,original.timeMeta?.[key]?.title||key,time.start>=1440);else next=M.clearTime(next,actor,key);}}
  return set(next,actor,id,p.day,M.hhmm(p.start),p.end===null?'':M.hhmm(p.end));
 }
 function macau(original,actor,departure,expoEnd,napAction,day='4',morningAction='keep'){let next=original;const a=M.minute(departure),end=M.minute(expoEnd);if(a===null||end===null||end>1080)throw Error('请选有效出发时间，看展结束不晚于18:00。');const begin=Math.max(600,a+210);if(begin>=end)throw Error('预计路程后已没有看展时间，请提前出发或推迟看展结束。');
  for(const id of bundles.macau)next=J.edit(next,actor,'4',{type:'restore',id});
  next=J.edit(next,actor,'4',{type:'reset-item',id:'4:expo'});
  next=M.setTime(next,actor,'4:depart',departure,'',false,'赴澳门出发');next=M.setTime(next,actor,'4:expo',M.hhmm(begin),expoEnd,false,'AIE澳门馆看展');
  const duration=Number.parseInt(M.effective(next,'macauAfter',actor)||'30',10)||30;
  next=M.setTime(next,actor,'4:after',expoEnd,M.hhmm(end+duration),end+duration>=1440,'威尼斯人附近短逛');next=M.setTime(next,actor,'4:return',M.hhmm(end+duration),'',false,'澳门返程');
  next=set(next,actor,'macau',day,departure,'');
  if(napAction==='unplanned')next=set(next,actor,'4:nap','unplanned','11:30','12:30');else if(placement(next,'4:nap',actor)?.day==='unplanned')next=M.vote(next,actor,'placement:4:nap','');
  for(const key of ['4:breakfast4','4:oldtown','4:lunch4']){if(morningAction==='unplanned')next=set(next,actor,key,'unplanned','08:00','09:00');else if(placement(next,key,actor)?.day==='unplanned')next=M.vote(next,actor,'placement:'+key,'');}
  // Explicit choice only: keep the conflicting nap visible unless the user chose to unplan it.
  return next;
 }
 root.PlannerSchedule={activity,allowed,placement,rows,set,find,dayForGroup,unplanned,used,occurrence,label,macau,adopt};
})(globalThis);
