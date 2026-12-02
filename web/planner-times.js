(function(root){'use strict';
 const M=root.PlannerModel,D=root.PlannerDomain,originalTimeline=D.timeline;
 const label=value=>D.time(value.start)+(value.end===null?'':'—'+D.time(value.end));
 const titleKeys={'抵达珠海北站，打车到民宿':'arrival','办理入住':'checkin','回房休息':'rest','唐家古镇短逛':'oldtown','午睡':'nap','AIE澳门馆看展':'expo','威尼斯人回珠海':'return','收拾行李，退房':'checkout','打车到中大南门':'to-campus'};
 const groupKeys={macauTransport:'depart',macauAfter:'after'};
 const readonlyGroups=new Set(['macauEvening193','dec5morning','luggage','firstTrain','secondTrain','schoolMode']);
 const factualRow=r=>r.title==='到威尼斯人金光会展'||r.title.includes('预计到')||r.title==='海边转场去餐厅';
 function parse(text){const found=String(text).match(/\d\d:\d\d/g)||[];if(!found.length)return null;const a=M.minute(found[0]),b=found.length>1?M.minute(found[1]):null;return {start:a,end:b};}
 D.timeline=function(state){
  const day=state.day,ts=D.scheduleTimes(state),rows=originalTimeline(state);
  return rows.map((r,index)=>{
   const row={...r};let name=r.journeyKey||(r.group?(groupKeys[r.group]||r.group):titleKeys[r.title]);
   if(r.title.startsWith('离校去'))name='to-station';
   if(factualRow(r)||readonlyGroups.has(r.group)){
    row.timeKind=['firstTrain','secondTrain'].includes(r.group)?'列车候选时刻':factualRow(r)?'按路程推算':'待选方案';
    if(['firstTrain','secondTrain'].includes(r.group)){const train=D.chosen(state,r.group);if(train)row.at=train.dep+'—'+train.arr;}
    if(r.title==='到威尼斯人金光会展'){row.at=M.effective(state,'macauTransport')?r.at.replace('约','').replace('（规划范围）',''):'到馆待算';row.note+=' 到馆范围：'+r.at+'。';}
    return row;
   }
   if(!name&&day==='5'&&parse(r.at))name='morning-'+(M.effective(state,'dec5morning')||'none')+'-'+index;
   if(!name){row.timeKind='建议时间';return row;}
   const key=day+':'+name;let value=ts[key];
   if(!value){const fallback=parse(r.at)||(r.group==='lunch5'?{start:720,end:780}:null);if(!fallback){row.timeKind='建议时间';return row;}value=M.timeValue(state,key,fallback.start,fallback.end);}
   row.timing={...value,key,title:r.title};row.at=value.end!==null&&value.end<=value.start?'时段不可行':label(value);row.timeKind=value.custom?'我方提议时间':'建议时间';
   if(r.group==='campus'){const end=value.end??value.start+(Number(M.effective(state,'campus'))||90);row.place='参观'+(end-value.start)+'分钟，'+D.time(end)+'离校';}
   if(r.title==='回房休息')row.note='休息时段由你们决定，修改后重新检查海边和晚餐衔接。';
   if(r.title==='午睡')row.note='午睡时段由你们决定，未单独修改的建议出发时间会随后重算。';
   if(r.title==='唐家古镇短逛')row.note='古镇附近轻松走走，建议时长可修改，不额外安排跨区景点。';
   if(r.group==='macauDinner')row.note+=' 此为含通关与候车范围后的暂排用餐时间；现场排队更久时请顺延。';
   if(r.group==='lunch4')row.note=row.note.replace('11:15开始回房，预留10—15分钟步行。','')+' 午饭后另留10—15分钟回房。';
   return row;
  });
 };
 function entries(state,day){return Object.entries(state.timeMeta||{}).filter(([key,meta])=>(!day||meta.day===day)&&['me','partner'].some(member=>state.choices[member]['time:'+key]?.option)).map(([key,meta])=>({key,...meta,day:root.PlannerSchedule?.placement(state,root.PlannerSchedule.activity({id:key}),state.draft)?.day||meta.day,group:'time:'+key}));}
 function find(state,key,member=state.actor){for(const draft of [member,member==='me'?'partner':'me']){for(const day of ['3','4','5']){const row=D.timeline({...state,day,draft}).find(r=>r.timing?.key===key);if(row)return row;}}return null;}
 function formatOption(option){const value=M.decodeTime(option);return value?label(value):'尚未选择时间';}
 function warnings(state,day=state.day,draft=state.draft){
  const view={...state,day,draft},rows=D.timeline(view),out=[],ts=D.scheduleTimes(view),timed=rows.filter(r=>r.timing&&(!r.optional||D.chosen(view,r.group,draft))),push=message=>{if(!out.includes(message))out.push(message);};
  for(let i=0;i<timed.length;i++)for(let j=i+1;j<timed.length;j++){const a=timed[i],b=timed[j];if(a.timing.end!==null&&b.timing.end!==null&&a.timing.start<b.timing.end&&a.timing.end>b.timing.start)push('时间重叠：'+a.title+'（'+a.at+'）与'+b.title+'（'+b.at+'），请选择保留或修改。');}
  const offset=(Number(day)-3)*1440;for(const other of ['3','4','5'].filter(x=>x!==day)){const others=D.timeline({...state,day:other,draft}).filter(r=>r.timing&&(!r.optional||D.chosen(state,r.group,draft))),shift=(Number(other)-3)*1440;for(const current of timed)for(const row of others){const a=current.timing,b=row.timing;if(a.end!==null&&b.end!==null&&a.start+offset<b.end+shift&&a.end+offset>b.start+shift)push('跨日重叠：12.'+day+'的'+current.title+'与12.'+other+'的'+row.title+'时间相交。');}}
  if(day==='3'){
   if(ts['3:checkin'].start<720)push('计划入住早于店家已同意的12:00，需要另向店家确认。');
   const dinner=ts['3:birthday'],sea=ts['3:beach'],cake=ts['3:cake'],venue=D.chosen(view,'birthday');
   if(venue){const minimum=(venue.routeId||venue.id)==='birthday-capri'?20:venue.zone==='tangjia'?20:10;if(sea.end!==null&&dinner.start-sea.end<minimum)push('海边到生日餐转场余量不足：先至少比较'+minimum+'分钟，再核实际路线和等车。');const back=venue.zone==='tangjia'?10:(venue.routeId||venue.id)==='birthday-capri'?40:30;if(dinner.end!==null&&cake.start<dinner.end+back)push('吃蛋糕的时间早于晚餐结束加回民宿路程，请顺延或调整晚餐。');}
   if((ts['3:arrival'].end??0)-ts['3:arrival'].start<35)push('北站出站、叫车及去民宿的总时间少于35分钟规划下限，可能偏紧。');
  }
  if(day==='4'&&rows.some(r=>r.title==='AIE澳门馆看展'&&!r.manualPlace)){
   if(rows.some(r=>(r.id||r.timing?.key)==='4:nap')&&ts['4:depart'].start<(ts['4:nap'].end??ts['4:nap'].start))push('赴澳出发早于午睡结束，请调整其中一段。');
   if(ts['4:expo'].start<600||(ts['4:expo'].end??0)>1080)push('看展时段超出资料所列10:00—18:00；改计划不能改变展馆开放时间。');
   const transit=M.effective(view,'macauTransport'),delta=ts['4:depart'].start-750,earliest=(['gongbei-taxi-out','taxi-out-bus-back','taxi-both-shuttle'].includes(transit)?875:900)+delta;
   if(transit&&ts['4:expo'].start<earliest)push('看展开始早于所选交通方案的最早规划到馆时间，不能按此保证入场。');
   if(ts['4:expo'].start>=(ts['4:expo'].end??1080))push('按当前出发时间已没有有效看展时段，请提前出发或重新规划。');
   if(rows.some(r=>r.group==='macauAfter')&&ts['4:return'].start<(ts['4:after'].end??ts['4:after'].start))push('返程开始早于短逛结束，请调整时段。');
  }
  if(day==='5'){
   if((ts['5:checkout'].end??0)>840)push('计划退房晚于店家已同意的14:00，需要另获店家许可。');
   if((ts['5:to-campus'].end??0)-ts['5:to-campus'].start<25)push('去中大南门少于25分钟，叫车、行车和入口验证余量偏少。');
   if(rows.some(r=>r.group==='campus'&&!r.manualPlace)&&(ts['5:campus'].end??0)>1020)push('参观超过旧公众下午17:00时段，须由男朋友核对实际邀请／预约许可。');
   if(rows.some(r=>r.group==='campus'&&!r.manualPlace)&&ts['5:to-station'].start<(ts['5:campus'].end??0))push('去车站的出发时间早于校园参观结束，请缩短参观或推迟出发。');
  }return out;
 }
 root.PlannerTimes={label,entries,find,formatOption,warnings};
})(globalThis);
