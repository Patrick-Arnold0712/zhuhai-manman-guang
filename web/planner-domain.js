(function(root){'use strict';
 const M=root.PlannerModel;
 const clock=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5));
 const time=n=>n>=1440?'次日'+String(Math.floor(n/60)%24).padStart(2,'0')+':'+String(n%60).padStart(2,'0'):String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
 const names={me:'我',partner:'男朋友',agreed:'双方已定方案'};
 const beaches=[PLACES.find(p=>p.id==='beach'),PLACES.find(p=>p.id==='white'),{id:'xiangluwan',name:'香炉湾沙滩／城市阳台',type:'play',zone:'jida',address:'情侣中路，城市阳台临海片区',dishes:['海边步道','看海拍照'],price:0,priceText:'公共海边散步不计门票；其他消费另算',desc:'与东邪、丽莎的城市阳台店配对；海边到楼内餐厅预留10—20分钟。',source:[]},{id:'swimming',name:'海滨泳场／爱情邮局',type:'play',zone:'jida',address:'吉大情侣中路海滨泳场片区',dishes:['海边步道','灯塔外观'],price:0,priceText:'公共海边散步不计门票；其他消费另算',desc:'可与拱北卡普里衔接，但需要短途打车；不是餐厅旁步行即到。',source:[]}];
 const basic=(id,name,summary,priceText='费用待核',extra={})=>({id,name,summary,priceText,...extra});
 const presets={
  beachActivity:[basic('promenade','海边步道散步拍照','你的优先偏好；预留0—10分钟整理。','公共步道不计门票'),basic('sand','天气适合时玩沙','比步道方案提前20—30分钟结束，清理衣鞋后再吃饭。','清洗、租借费用待核')],
  macauTransport:TRIP_PLAN.dec4_transport_options.map(p=>basic(p.id,p.title,p.outbound+'；'+p.target_entry,p.priceText||(p.cost_cny_for_two_reference?'基础交通参考¥4／两人往返':'费用以交通方案说明为准'),{desc:p.condition,hours:p.hours||'11月1日生效的官方接驳表：关闸→威尼斯人09:00—22:30，威尼斯人→关闸09:30—22:00，约5—10分钟一班；现场调度优先。K1唐家中途站无已核固定发车时刻，拱北公开末班22:25只作复核线索，不压末班。',source:['k1','shuttle'],timetableImage:'images/venetian-schedule.jpg'})),
  macauAfter:TRIP_PLAN.dec4_evening_options.map(p=>basic(p.id,'附近逛'+p.walk_minutes+'分钟','18:00闭馆后短逛，'+p.start_return+'开始返程；含走路、候车、车程和通关75—145分钟，繁忙时更久。','购物餐饮另计',{desc:p.calculation})),
  macauDinner:TRIP_PLAN.dec4_meal_options.map(p=>basic(p.id,p.title,p.rule,p.budget_note)),
  dec5morning:TRIP_PLAN.dec5_morning_options.map(p=>basic(p.id,p.title,p.best_for,p.priceText||'不增加跨区车费；餐费另核',{steps:p.steps,desc:p.transport,routeId:p.routeId,address:p.address,hours:p.hours,source:p.source,image:p.image||(p.id==='garden'?'images/garden.jpg':null)})),
  campus:[basic('60','校园逛60分钟','14:30—15:30，之后按行李安排去车站。','参观不计门票，须预约批准'),basic('90','校园逛90分钟','14:30—16:00，能赶的返程车会减少。','参观不计门票，须预约批准')],
  luggage:[basic('direct','行李已处理好，离校直接去车站','需自己落实是否可携带或寄存；不假定校园、车站有寄存。','唐家湾估¥20—30／车；珠海北估¥30—45／车'),basic('hotel','先回民宿取行李，再去车站','预留交通和取件45—85分钟，再加45分钟进站提前量。','两次叫车合计估¥35—60')],
  schoolMode:[basic('taxi','三水南出站后打车到广财','出站到校预留50—85分钟，包括等车、车程和校内步行。','末段估¥40—60／人单独乘车'),basic('bus','三水南出站后乘666公交','出站到校预留65—130分钟；21:00末班信息尚未独立核实。','公交票价、当日班次待核')]
 };
 const groups=[
  {id:'macauEvening193',day:'4',title:'17:00后晚餐与返程',kind:'basic'},
  ...['3','4','5'].flatMap(day=>[{id:'milktea'+day,day,title:'12.'+day+'奶茶',kind:'food',occasion:'drink'},{id:'supper'+day,day,title:'12.'+day+'宵夜',kind:'food',occasion:'supper'}]),
  {id:'lunch3',day:'3',title:'12.3午饭',kind:'food'},
  {id:'beach',day:'3',title:'下午游玩地点',kind:'beach'},
  {id:'beachActivity',day:'3',title:'海边怎么玩',kind:'basic'},
  {id:'birthday',day:'3',title:'生日餐',kind:'birthday'},
  {id:'cake',day:'3',title:'芒果千层',kind:'cake'},
  {id:'breakfast4',day:'4',title:'12.4早餐',kind:'food'},
  {id:'lunch4',day:'4',title:'12.4早午饭',kind:'food'},
  {id:'macauTransport',day:'4',title:'赴澳交通',kind:'basic'},
  {id:'macauAfter',day:'4',title:'看展后逛多久',kind:'basic'},
  {id:'macauDinner',day:'4',title:'澳门日晚饭',kind:'basic'},
  {id:'dec5morning',day:'5',title:'12.5上午',kind:'basic'},
  {id:'lunch5',day:'5',title:'12.5午饭',kind:'food'},
  {id:'breakfast5',day:'5',title:'12.5早餐',kind:'food'},
  {id:'campus',day:'5',title:'校园时长',kind:'basic'},
  {id:'luggage',day:'5',title:'退房后行李',kind:'basic'},
  {id:'firstTrain',day:'5',title:'第一程高铁',kind:'train'},
  {id:'secondTrain',day:'5',title:'你到三水南的第二程',kind:'train'},
  {id:'schoolMode',day:'5',title:'三水南到广财',kind:'basic'}
 ];
 function options(group,state){
  if(group==='macauEvening193')return Object.entries(root.PlannerMacauEvening193?.plans||{}).map(([id,p])=>basic(id,p.title,p.summary,p.cost));
  if(group.startsWith('milktea'))return PLACES.filter(p=>p.type==='food'&&root.PlannerTripExtras?.isDrink(p));
  if(group.startsWith('supper'))return PLACES.filter(p=>p.type==='food'&&!p.birthday&&!root.PlannerTripExtras?.isDrink(p));
  if(group==='birthday')return [...BIRTHDAY_OPTIONS,...PLACES.filter(p=>p.type==='food'&&!BIRTHDAY_OPTIONS.some(b=>b.id===p.id))];if(group==='cake')return CAKE_OPTIONS;if(group==='beach')return [...beaches,...PLACES.filter(p=>p.extraPlay&&p.zone!=='macau')];
  if(group==='firstTrain'||group==='secondTrain')return RETURN_OPTIONS.filter(p=>(p.group==='sanshui')===(group==='secondTrain')).map(p=>({...p,name:p.train+' '+p.dep+'—'+p.arr,address:p.station+' → '+p.to,priceText:'二等座参考¥'+p.fare+'／人；候选未核实',summary:'2026.11.23第三方快照，须12306复核',reference:p.fare}));
  if(groups.find(g=>g.id===group)?.kind==='food')return PLACES.filter(p=>p.type==='food'&&!p.birthday&&!root.PlannerTripExtras?.isDrink(p)).sort((a,b)=>(a.id==='zhanji')-(b.id==='zhanji')||(b.zone==='tangjia')-(a.zone==='tangjia'));
  const result=[...(presets[group]||[]),...(root.PlannerRecommendations?.extraOptions(group)||[])];if(state&&['campus','macauAfter'].includes(group))for(const member of ['me','partner']){const id=state.choices[member][group]?.option,p=customDuration(group,id);if(p&&!result.some(x=>x.id===id))result.push(p);}return result;
 }
 function customDuration(group,id){const text=String(id||'');if((group==='campus'&&/^\d{1,4}$/.test(text))||(group==='macauAfter'&&/^\d{1,4}min$/.test(text))){const n=Number.parseInt(text,10);if(n>0&&n<=1440)return basic(text,(group==='campus'?'自定参观':'自定短逛')+n+'分钟','按你们修改的时段安排；地点开放和返程需再核对。','时间可在日程中继续修改');}return null;}
 const option=(group,id)=>options(group).find(p=>p.id===id)||customDuration(group,id);
 const chosen=(state,group,draft=state.draft)=>option(group,M.effective(state,group,draft));
 const planned=(state,group,draft=state.draft)=>chosen(state,group,draft)||root.PlannerRecommendations?.suggest(state,group,draft)||null;
 function reference(p,state){if(!p)return null;if(state.quotes[p.id])return state.quotes[p.id].amount;if(p.type==='play'&&p.price===0)return 0;if(Number.isFinite(p.reference))return p.reference;if(Number.isFinite(p.listedTotal))return p.listedTotal;if(p.id==='birthday-sweet')return 190;if(p.id==='cake-qicai-online')return 298;const average=Number(p.cost);if(p.type==='food'&&p.liveNearby&&Number.isFinite(average)&&average>0)return Math.round(average*200)/100;return null;}
 function priceText(p,state){if(!p)return '尚未选择';if(state.quotes[p.id])return '你们记录的'+(p.type==='cake'?'含运报价':'两人报价')+' ¥'+state.quotes[p.id].amount;return p.priceText||'价格待核';}
 function distance(p){const a=ANCHORS[0];if(![a.lat,a.lon,p.lat,p.lon].every(Number.isFinite))return null;const r=Math.PI/180,h=Math.sin((p.lat-a.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(p.lat*r)*Math.sin((p.lon-a.lon)*r/2)**2;return 12742*Math.atan2(Math.sqrt(h),Math.sqrt(1-h));}
 function scheduleTimes(state,draft=state.draft){
  const s={},get=(key,start,end=null)=>s[key]=M.timeValue(state,key,start,end,draft);
  get('3:arrival',660,715);get('3:checkin',Math.max(720,s['3:arrival'].end||720),Math.max(720,s['3:arrival'].end||720)+20);
  get('3:lunch3',s['3:checkin'].end,s['3:checkin'].end+60);get('3:rest',s['3:lunch3'].end,s['3:lunch3'].end+70);
  get('3:birthday',1110,1200);const dinner=planned(state,'birthday',draft),end=(dinner?.routeId||dinner?.id)==='birthday-capri'?1005:dinner?.zone==='jida'?1020:(root.PlannerRecommendations?1050:990),begin=s['3:rest'].end;
  get('3:beach',begin,Math.max(end,begin+60));const back=dinner?.zone==='tangjia'?20:(dinner?.routeId||dinner?.id)==='birthday-capri'?70:55;
  get('3:cake',s['3:birthday'].end+back,s['3:birthday'].end+back+40);
  get('4:breakfast4',530,570);get('4:oldtown',s['4:breakfast4'].end,s['4:breakfast4'].end+60);get('4:lunch4',s['4:oldtown'].end,s['4:oldtown'].end+45);
  const napStart=Math.max(690,s['4:lunch4'].end+15);get('4:nap',napStart,napStart+60);get('4:depart',s['4:nap'].end);
  const delta=s['4:depart'].start-750,taxi=['gongbei-taxi-out','taxi-out-bus-back','taxi-both-shuttle'].includes(M.effective(state,'macauTransport',draft)||root.PlannerRecommendations?.id(state,'macauTransport',draft));get('4:expo',(taxi?940:960)+delta,1020);
  const tea4=chosen(state,'milktea4',draft),teaSkipped=root.PlannerJourney?.plan(state,'4',draft).skipped.includes('4:milktea4');get('4:milktea4',s['4:expo'].end,s['4:expo'].end+20);const afterStart=s['4:expo'].end+(tea4&&!teaSkipped?20:0),afterMinutes=Number.parseInt(M.effective(state,'macauAfter',draft),10)||30;get('4:after',afterStart,afterStart+afterMinutes);
  get('4:return',s['4:after'].end+(M.effective(state,'macauDinner',draft)==='macau-light'?45:0));const dinner4=planned(state,'macauDinner',draft),mealStart=M.effective(state,'macauDinner',draft)==='macau-light'?s['4:after'].end:s['4:return'].start+(dinner4?.zone==='tangjia'||dinner4?.id==='tangjia-ly'?180:100);get('4:macauDinner',mealStart,mealStart+45);
  get('5:checkout',820,840);get('5:to-campus',s['5:checkout'].end,s['5:checkout'].end+30);
  const campusStart=Math.max(870,s['5:to-campus'].end),duration=Number(M.effective(state,'campus',draft)||root.PlannerRecommendations?.id(state,'campus',draft))||90;get('5:campus',campusStart,campusStart+duration);const placement=root.PlannerSchedule?.placement(state,'campus',draft),campusEnd=placement?(placement.day==='5'?s['5:campus'].end+placement.start-s['5:to-campus'].start:s['5:checkout'].end):s['5:campus'].end;get('5:to-station',campusEnd);
  const evening=M.effective(state,'macauEvening193',draft),teaDelta=tea4&&!teaSkipped?20:0;if(evening==='macau'){get('4:macauDinner',s['4:expo'].end+20+teaDelta,s['4:expo'].end+70+teaDelta);get('4:return',s['4:macauDinner'].end);}else if(evening==='zhuhai'){get('4:return',s['4:expo'].end+teaDelta,s['4:expo'].end+120+teaDelta);get('4:macauDinner',s['4:expo'].end+135+teaDelta,s['4:expo'].end+180+teaDelta);get('4:backhotel193',s['4:macauDinner'].end,s['4:macauDinner'].end+70);}
  get('3:milktea3',Math.max(1020,s['3:beach'].end+10),Math.max(1020,s['3:beach'].end+10)+20);get('3:supper3',Math.max(1320,s['3:cake'].end+15),Math.max(1320,s['3:cake'].end+15)+40);
  get('4:supper4',Math.max(1320,s['4:macauDinner'].end+30),Math.max(1320,s['4:macauDinner'].end+30)+40);get('5:milktea5',780,800);get('5:supper5',1260,1300);
  return s;
 }
 function beachPlan(state,draft=state.draft){
  const dinner=planned(state,'birthday',draft),manual=chosen(state,'beach',draft),activity=M.effective(state,'beachActivity',draft);
  const suggested=!dinner?null:dinner.zone==='tangjia'?'beach':(dinner.routeId||dinner.id)==='birthday-capri'?'swimming':'xiangluwan';
  const beach=manual||beaches.find(p=>p.id===suggested),mismatch=Boolean(manual&&suggested&&manual.id!==suggested);
  const name=beach?.name||'先选海边，或按生日餐厅推荐片区';
  const route=!dinner?'选餐厅后显示海边衔接和回房路程。':mismatch?'你选的海边与餐厅默认配对片区不同，跨区路线、费用和出发时间需另核。':dinner.beach;
  const ts=scheduleTimes(state,draft),meal=ts['3:birthday'],sea=ts['3:beach'];let window=time(sea.start)+'出门，海边和去程安排至'+time(sea.end)+'；生日餐拟'+time(meal.start)+'开始',back='回房时间待餐厅确定';
  if(dinner&&!mismatch){if(dinner.zone==='tangjia')back=time(meal.end)+'晚餐结束，步行先留10—20分钟；约'+time(meal.end+10)+'—'+time(meal.end+20)+'回民宿（估）';else if((dinner.routeId||dinner.id)==='birthday-capri')back=time(meal.end)+'后等车5—15＋行车35—55分钟，约'+time(meal.end+40)+'—'+time(meal.end+70)+'回民宿（估）';else back=time(meal.end)+'后等车5—15＋行车25—40分钟，约'+time(meal.end+30)+'—'+time(meal.end+55)+'回民宿（估）';}
  if(activity==='sand')window+='；玩沙需再提前20—30分钟整理衣鞋';
  return {beach,dinner,name,route,window,back,mismatch,suggested,automatic:!manual&&Boolean(suggested)};
 }
 function campusBounds(state,station,draft=state.draft){const ts=scheduleTimes(state,draft),campus=ts['5:campus'],rawEnd=campus.end??campus.start+(Number(M.effective(state,'campus',draft))||90),placement=root.PlannerSchedule?.placement(state,'campus',draft),end=placement?.day==='5'?rawEnd+placement.start-ts['5:to-campus'].start:rawEnd,duration=rawEnd-campus.start,luggage=M.effective(state,'luggage',draft),route=root.PlannerJourney?.stationTiming(state,station,draft),skip=root.PlannerJourney?.plan(state,'5',draft).skipped.includes('5:campus')||Boolean(placement&&placement.day!=='5'),leave=Math.max(skip?ts['5:checkout'].end:end,ts['5:to-station'].start),low=route&&!route.unknown?route.low:luggage==='hotel'?45:25,high=route&&!route.unknown?route.high:luggage==='direct'?(station==='唐家湾'?45:50):85;return {end,leave,earliest:leave+low+45,safe:leave+high+45,duration,luggage,low,high,unknown:route?.unknown};}
 function trainStatus(state,p,group,draft=state.draft){
  if(group==='firstTrain'){const b=campusBounds(state,p.station,draft),n=clock(p.dep);if(b.unknown)return {level:'warning',text:'去车站的交通尚未选定或耗时待核，暂不能保证衔接'};return n<b.earliest?{level:'bad',text:'按当前校园安排赶不上'}:n<b.safe?{level:'warning',text:'仅较顺畅时可赶，余量偏小'}:{level:'ok',text:'按规划有进站余量；车次待核'};}
  const first=chosen(state,'firstTrain',draft);if(!first)return {level:'warning',text:'先选第一程，才能核算换乘'};const gap=clock(p.dep)-clock(first.arr);return gap<30?{level:'bad',text:gap<0?'早于第一程到达，不能衔接':'换乘仅'+gap+'分钟，时间不足'}:gap<45?{level:'warning',text:'换乘'+gap+'分钟，偏紧，须核联程'}:{level:'ok',text:'换乘'+gap+'分钟；两段余票仍待核'};
 }
 function returnPlan(state,draft=state.draft){
  const first=chosen(state,'firstTrain',draft),second=chosen(state,'secondTrain',draft),mode=M.effective(state,'schoolMode',draft),bus=mode==='bus';
  const result={first,second,mode,warnings:[]};
  if(!first)return {...result,summary:'先选第一程，再比较三水南联程；云东海暂缺可靠时刻，保留独立核票入口。'};
  result.bound=campusBounds(state,first.station,draft);result.firstStatus=trainStatus(state,first,'firstTrain',draft);result.male=[clock(first.arr)+75,clock(first.arr)+105];
  if(result.firstStatus.level!=='ok')result.warnings.push(result.firstStatus.text);
  if(result.male[1]>1260)result.warnings.push('男朋友按上限估算晚于21:00到校');
  if(second){result.gap=clock(second.dep)-clock(first.arr);result.secondStatus=trainStatus(state,second,'secondTrain',draft);if(result.gap>=30)result.female=[clock(second.arr)+(bus?65:50),clock(second.arr)+(bus?130:85)];result.railFare=(first.fare||0)+(second.fare||0);if(result.secondStatus.level!=='ok')result.warnings.push(result.secondStatus.text);if(result.female&&result.female[1]>1260)result.warnings.push('你按末段上限估算不能21:00前到校');if(!mode)result.warnings.push('三水南末段尚未选，暂按打车情景计算');if(!bus&&result.railFare+60>150)result.warnings.push('铁路＋末段打车上限可能超过个人150元目标，珠海去站费用另计');}
  result.summary=first.station+' '+first.dep+' → 广州南 '+first.arr+(second?'；广州南 '+second.dep+' → 三水南 '+second.arr:'；第二程未选');return result;
 }
 function macauPlan(state,draft=state.draft){
  const transport=M.effective(state,'macauTransport',draft)||root.PlannerRecommendations?.id(state,'macauTransport',draft),after=M.effective(state,'macauAfter',draft)||root.PlannerRecommendations?.id(state,'macauAfter',draft),dinner=M.effective(state,'macauDinner',draft)||root.PlannerRecommendations?.id(state,'macauDinner',draft);
  const ts=scheduleTimes(state,draft),hasTime=after||ts['4:after'].custom||ts['4:return'].custom,start=hasTime?ts['4:return'].start:null,delta=ts['4:depart'].start-750;
  // Calculate the entire return leg, including walking, queues and customs.
  return {transport,after,dinner,start,gongbei:start===null?null:[start+75,start+145],entry:['gongbei-taxi-out','taxi-out-bus-back','taxi-both-shuttle'].includes(transport)?'约'+time(875+delta)+'—'+time(970+delta)+'（规划范围）':transport==='all-bus'?'约'+time(900+delta)+'—'+time(1030+delta)+'（规划范围）':'先选交通，目标'+time(ts['4:expo'].start)+'前后到馆',note:transport==='all-bus'?'K1中间站没有已核固定发车时刻；含候车0—30分钟。':['gongbei-taxi-out','taxi-out-bus-back','taxi-both-shuttle'].includes(transport)?'已定去程12:30打车到拱北，过关后换乘威尼斯人免费穿梭巴士，再步行到AIE。高德参考21.7公里、约56元／整车；候车、排队及步行另留余量。':'两人证件和12.4看展资格均待确认。'};
 }
 function costPlan(state,day=state.day,draft=state.draft){
  const rows=[],add=(label,kind,min=null,max=min,note='',scope='两人')=>rows.push({label,kind,min,max,note,scope});
  const meal=group=>{const p=chosen(state,group,draft),q=p&&state.quotes[p.id];add(groups.find(g=>g.id===group).title,q?'recorded':'unknown',q?.amount??null,q?.amount??null,p?priceText(p,state):'两人目标20元，少数30元；尚未选店');};
  if(day==='3'){
   add('珠海北站到民宿','estimate',25,40,'等车5—15＋行车15—25分钟；约9.9公里道路模型');meal('lunch3');const p=beachPlan(state,draft),d=p.dinner,cake=chosen(state,'cake',draft);
   add('民宿到海边',d&&['birthday-dongxie','birthday-lisa'].includes(d.id)&&!p.mismatch?'estimate':'unknown',d&&['birthday-dongxie','birthday-lisa'].includes(d.id)&&!p.mismatch?35:null,d&&['birthday-dongxie','birthday-lisa'].includes(d.id)&&!p.mismatch?55:null,'城市阳台方向可用原道路模型估价；其他海边精确路线未核');
   add('海边到生日餐',d&&!p.mismatch?'estimate':'unknown',d&&!p.mismatch?d.zone==='tangjia'?0:(d.routeId||d.id)==='birthday-capri'?20:0:null,d&&!p.mismatch?d.zone==='tangjia'?25:(d.routeId||d.id)==='birthday-capri'?35:0:null,'唐家0元仅在步行可行时；城市阳台步行，拱北需短途车');
   const total=reference(d,state);add('生日餐',d&&state.quotes[d.id]?'recorded':total===null?'unknown':'reference',total,total,d?priceText(d,state):'两人目标150—200元，尚未选店');
   add('晚餐后回民宿',d?'estimate':'unknown',d?d.zone==='tangjia'?0:(d.routeId||d.id)==='birthday-capri'?55:35:null,d?d.zone==='tangjia'?0:(d.routeId||d.id)==='birthday-capri'?85:55:null,p.back);
   const cq=cake&&state.quotes[cake.id];add('蛋糕＋配送',cq?'recorded':'unknown',cq?.amount??null,cq?.amount??null,cake?priceText(cake,state):'含运目标≤200元；商家未选');
  }else if(day==='4'){
   meal('breakfast4');meal('lunch4');const p=macauPlan(state,draft);
   if(p.transport==='gongbei-taxi-out'){add('已定去程：民宿打车到拱北','reference',56,56,'11月30日高德参考，整车两人合计；实际以叫车订单为准。澳门免费穿梭巴士0元。');add('返程珠海段','unknown',null,null,'回程公交两人2元，或打车参考56元／车；尚未共同选定，不当作已发生费用。');}else add('两人赴澳往返基础交通',p.transport==='all-bus'?'reference':'unknown',p.transport==='all-bus'?4:null,p.transport==='all-bus'?4:null,p.transport==='taxi-out-bus-back'?'去程参考56元＋返程K1两人2元，约58元；实际订单价会变':'4元仅在全程K1＋免费接驳，无额外打车时成立');
   add('晚饭／随身补给','unknown',null,null,p.dinner?option('macauDinner',p.dinner).priceText:'晚饭策略尚未选；澳门消费需另记币种');add('展会入场费用','unknown',null,null,'登记和专业观众资格未落实，不按免费计');
  }else{
   add('早餐','unknown',null,null,'两人目标20元，少数30元；按上午方案顺路选');meal('lunch5');add('民宿到校区南门','estimate',10,20,'约3公里；等车5—10＋行车10—15分钟');const p=returnPlan(state,draft),luggage=M.effective(state,'luggage',draft);
   add('离校后去车站',p.first&&luggage?'estimate':'unknown',p.first&&luggage?luggage==='hotel'?35:p.first.station==='唐家湾'?20:30:null,p.first&&luggage?luggage==='hotel'?60:p.first.station==='唐家湾'?30:45:null,luggage==='hotel'?'包含回民宿取行李的两次叫车':'先落实行李，再按所选车站比较');
   add('你的两段铁路',p.first&&p.second?'reference':'unknown',p.railFare??null,p.railFare??null,'第三方二等座参考票价，尚未12306复核','你个人');
   add('三水南到广财',p.mode==='taxi'?'estimate':'unknown',p.mode==='taxi'?40:null,p.mode==='taxi'?60:null,p.mode==='bus'?'666票价和当日班次待核':'出站、等车、校内步行已计入时间情景','你个人');
   add('男朋友铁路',p.first?'reference':'unknown',p.first?.fare??null,p.first?.fare??null,'同一第一程的每人二等座参考价','男朋友个人');add('广州南到中大地铁','reference',5,5,'学校旧交通指引，购票时复核','男朋友个人');
  }
  for(const group of ['milktea'+day,'supper'+day]){const p=chosen(state,group,draft),q=p&&state.quotes[p.id];add(groups.find(g=>g.id===group).title,q?'recorded':'unknown',q?.amount??null,q?.amount??null,group.startsWith('milktea')?'独立可选饮品；甜度冰量可分别填写，不喝可跳过。':'可选烧烤、生蚝、粥粉；不辣优先，不吃可跳过。12.5返校后按各自所在位置找店。');}
  const unknown=rows.filter(r=>r.min===null).length;const totals={};for(const r of rows){if(r.min===null)continue;totals[r.scope]||={min:0,max:0};totals[r.scope].min+=r.min;totals[r.scope].max+=r.max;}
  return {rows,unknown,totals};
 }
 function timeline(state){
  const day=state.day,rows=[],push=(at,title,place,note,group=null,extra={})=>rows.push({at,title,place,note,group,...extra});
  const select=(group,at,title,empty,note='')=>{const p=planned(state,group);push(at,title,p?.name||empty,p?priceText(p,state)+(p.address?' · '+p.address:''):note,group,{image:p?.image});};
  if(day==='3'){
   push('11:00—11:55','抵达珠海北站，打车到民宿','珠海北站 → 唐家湾龙岗街5号','出站找车留15分钟；等车5—15＋行车15—25分钟，估¥25—40／车。');
   push('12:00—12:20','办理入住','漾阁民宿（中大珠海店）','12:00入住已获店家同意。');select('lunch3','12:20—13:20','午饭','选择古镇附近午饭','两人目标20元，少数30元；现行菜单待核。');
   push('13:20—14:30','回房休息','漾阁民宿','这段休息时间已经确定。');const p=beachPlan(state);
   push('14:30起','海边玩一会',p.name,(p.automatic?'按餐厅推荐片区，尚未单独定案。':'')+p.window,'beach',{extraGroup:'beachActivity'});
   if(p.dinner){const ts=scheduleTimes(state);push(time(ts['3:beach'].end)+'—'+time(ts['3:birthday'].start),'整理衣鞋，前往生日餐厅',p.dinner.name,p.route);}
   select('birthday','18:30—20:00','生日餐','五家餐厅，选一家喜欢的','两人餐费目标150—200元；可勾两家比较。');
   const cake=planned(state,'cake');push('20:00后','回房吃芒果千层',cake?.name||'选择小整只芒果千层',p.back+'。民宿已同意代收冷藏，下午送达仍须商家确认。','cake',{image:cake?.image});
  }else if(day==='4'){
   select('breakfast4','08:50—09:30','附近早餐','选择古镇早餐','拟定时间；步行5—15分钟另计。');push('09:30—10:30','唐家古镇短逛','山房路历史街区','约1小时，不增加跨区景点。');select('lunch4','10:30—11:15','提前吃午饭','选择顺路简餐','11:15开始回房，预留10—15分钟步行。');push('11:30—12:30','午睡','漾阁民宿','睡好后再出门，已确定。');
   const p=macauPlan(state);select('macauTransport','12:30出门','打车到拱北，过关后去AIE','选择交通方案',p.note);push(p.entry,'到威尼斯人金光会展','拱北／关闸 → 威尼斯人',p.note+' 接驳找站10—15＋等车0—10＋行车25—40＋馆内步行15—20分钟。');push('到馆后—17:00','AIE澳门馆看展','澳门威尼斯人金光会展','以两人有效赴澳证件及12.4专业观众入场资格落实为前提；最后入场时间待核。');
   select('macauAfter','18:00后','顺路逛酒店及附近','选择逛30或60分钟','按体力和队列决定，返程会联动。');select('macauDinner',time(scheduleTimes(state)['4:macauDinner'].start)+'—'+time(scheduleTimes(state)['4:macauDinner'].end),'晚餐','三种策略保留，由你们选','澳门先吃会增加30—45分钟；回珠海吃也要核实营业。');
   push(p.start===null?'时间待选':time(p.start)+'起返程','威尼斯人回珠海',p.gongbei?'规划约'+time(p.gongbei[0])+'—'+time(p.gongbei[1])+'到拱北':'先选逛多久与晚饭策略','75—145分钟包括接驳站步行、候车、车程和通关；排队可更久。K1再留候车0—30＋行车60—90＋步行5—15分钟。');
  }else{
   select('dec5morning','上午—13:40','上午轻松安排','选择上午要去的地方','下午退房后去校园不变。');const morning=planned(state,'dec5morning');let lunchAdded=false;if(morning?.steps)for(const [at,text,morningPointId] of morning.steps){if(/午饭|午餐/.test(text)&&!text.startsWith('步行到')){select('lunch5',at,'午饭','选择顺路午饭','点单和用餐已计入所选上午方案。');lunchAdded=true;}else {const point=morningPointId&&[...ANCHORS,...PLACES].find(p=>p.id===morningPointId);push(at,text,point?.name||'民宿或唐家古镇附近',morning.desc||'按上午选项展开；费用与地点仍需现场核实。',null,{morningPointId:morningPointId||null});}}
   if(!lunchAdded)select('lunch5','中午','午饭','选择顺路午饭','具体时段随上午安排；13:40前整理好行李。');push('13:40—14:00','收拾行李，退房','漾阁民宿','14:00退房已获店家同意。');select('luggage','退房后','行李怎么处理','先落实行李再去校园','寄存或携带入校均未获确认，不假定有寄存点。');push('14:00—14:30','打车到中大南门','大学路，中大珠海校区南门','约3公里；等车5—10＋行车10—15＋入口验证约5分钟，估¥10—20／车。');
   const duration=M.effective(state,'campus')||root.PlannerRecommendations?.id(state,'campus')||'60／90';push('14:30起','中大珠海校区',duration==='60'?'逛60分钟，15:30离校':duration==='90'?'逛90分钟，16:00离校':'选择逛60或90分钟','下午入校须预约批准；由男朋友核实师生访客邀请。','campus');
   const p=returnPlan(state);if(p.first){const b=p.bound;push(time(b.end)+'起','离校去'+p.first.station+'站',b.luggage==='hotel'?'先回民宿取行李，再去站':b.luggage==='direct'?'行李已处理，校门直接去站':'行李尚未决定，按两种情景预留','等车、取件及路程合计预留'+b.low+'—'+b.high+'分钟；需在'+time(clock(p.first.dep)-45)+'前到站，再留45分钟进站量。');}select('firstTrain','离校后','第一程返程高铁','比较唐家湾／珠海北全部候选','含取行李、叫车与45分钟进站提前量。');select('secondTrain','广州南换乘','你：到三水南的第二程','选择能衔接的列车','云东海路线仍保留，尚缺可靠时刻。');select('schoolMode','到三水南后','你：回广财佛山校区','选择末段打车或公交','个人目标尽量≤150元、21点前到校。');
   if(p.first)push(time(p.male[0])+'—'+time(p.male[1]),'男朋友预计到校','广州南地铁2号线 → 昌岗8号线 → 中大站','含出站、候车、换乘及校内步行75—105分钟，估算。');
   if(p.female)push(time(p.female[0])+'—'+time(p.female[1]),'你预计到广财',p.gap<30?'当前列车不能构成稳妥联程':'三水南 → 广东财经大学佛山校区','此窗口以两段衔接成功为前提，不代表出票保证。');
  }
  if(day==='4'){const expoIndex=rows.findIndex(r=>r.title==='AIE澳门馆看展'),ts=scheduleTimes(state),p=chosen(state,'macauEvening193');rows.splice(expoIndex+1,0,{at:time(ts['4:expo'].end)+'后',title:'晚餐与返程路线',place:p?.name||'澳门吃／回珠海吃，两份方案',note:'澳门晚餐两人预算人民币60—100元；澳门免费穿梭巴士优先，回拱北后打车回民宿。',group:'macauEvening193'});if(M.effective(state,'macauEvening193')){const at=rows.findIndex(r=>r.group==='macauAfter');if(at>=0)rows.splice(at,1);}if(M.effective(state,'macauEvening193')==='zhuhai'){const at=rows.findIndex(r=>r.title==='威尼斯人回珠海'),returnRow=rows.splice(at,1)[0],dinnerAt=rows.findIndex(r=>r.group==='macauDinner');returnRow.title='威尼斯人出发，过关回拱北';returnRow.journeyKey='return';returnRow.note='步行到西翼大堂，乘免费穿梭巴士到关闸，再步行过关；找站、等车、车程和通关合计预留75—145分钟。';rows.splice(dinnerAt,0,returnRow);rows.push({at:time(ts['4:backhotel193'].start)+'—'+time(ts['4:backhotel193'].end),title:'晚饭后打车回民宿',place:'拱北口岸附近 → 龙岗街5号',note:'等车5—15分钟，行车约45—60分钟。参考¥56／整车，按去程同档估算；实际以上车报价为准。',journeyKey:'backhotel193'});}}
  const ts=scheduleTimes(state),makeOptional=(group,title,note)=>{const p=chosen(state,group),v=ts[day+':'+group];return {at:time(v.start)+'—'+time(v.end),title,place:p?.name||'点开自己选店，也可以跳过',note,group,image:p?.image,optional:true};};
  const tea=makeOptional('milktea'+day,'奶茶','单独选奶茶、果茶、鲜奶茶或纯茶；品牌、预算、甜度和冰量由各自选择。不喝可跳过。'),teaIndex=day==='3'?rows.findIndex(r=>r.group==='birthday'):day==='4'?rows.findIndex(r=>r.group==='macauEvening193'):rows.findIndex(r=>r.title==='收拾行李，退房');rows.splice(teaIndex<0?rows.length:teaIndex,0,tea);
  if(day==='4'&&!M.effective(state,'macauEvening193')&&ts['4:return'].start<ts['4:macauDinner'].start){const at=rows.findIndex(r=>r.title==='威尼斯人回珠海');if(at>=0){const row=rows.splice(at,1)[0];rows.splice(rows.findIndex(r=>r.group==='macauDinner'),0,row);}}
  rows.push(makeOptional('supper'+day,day==='5'?'返校后宵夜':'宵夜',day==='5'?'回到各自学校后再选附近门店；先把路线起点切到自己的学校或实时位置。可选烧烤、生蚝、粥粉，不辣优先，也可以不吃。':'可选烧烤、烤生蚝、粥粉或家常小炒。先看距离和营业时间，要求不放辣椒；可修改时间或跳过。'));
  return rows;
 }
 root.PlannerDomain={groups,names,options,option,chosen,planned,reference,priceText,distance,beachPlan,campusBounds,trainStatus,returnPlan,macauPlan,costPlan,timeline,time,clock,scheduleTimes};
})(globalThis);
