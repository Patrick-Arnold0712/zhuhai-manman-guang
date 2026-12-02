(function(root){'use strict';
 const M=root.PlannerModel,D=root.PlannerDomain,T=root.PlannerTimes,baseTimeline=D.timeline,baseCost=D.costPlan;
 let building=false;
 const clone=x=>JSON.parse(JSON.stringify(x));
 const hash=text=>{let h=2166136261;for(const c of String(text)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return (h>>>0).toString(36);};
 const blank=()=>({order:[],skipped:[],overrides:{},extras:[]});
 function plan(state,day=state.day,draft=state.draft){try{const p=JSON.parse(M.effective(state,'flow:'+day,draft)||'null');if(!p||!Array.isArray(p.order)||!Array.isArray(p.skipped)||!Array.isArray(p.extras)||typeof p.overrides!=='object')return blank();return p;}catch{return blank();}}
 const rowId=(r,day)=>r.timing?.key||(r.group?day+':'+r.group:day+':r-'+hash(r.title));
 function rawRows(state,day=state.day,draft=state.draft){
  const prior=building;building=true;let original;try{original=baseTimeline({...state,day,draft});}finally{building=prior;}
  const p=plan(state,day,draft),known=new Map();
  for(const r of original){const id=rowId(r,day),override=p.overrides[id];let value={...r,id,baseGroup:r.group||null};if(override)value={...value,...override,group:null,extraGroup:null,image:null,manualPlace:true};
   if(r.title==='海边转场去餐厅'||r.title==='到威尼斯人金光会展')continue;
   if(r.title==='男朋友预计到校'&&p.skipped.includes('5:firstTrain'))continue;if(r.title==='你预计到广财'&&(p.skipped.includes('5:firstTrain')||p.skipped.includes('5:secondTrain')))continue;
   if(id==='3:arrival'&&!override)value.title='抵达珠海北站，去民宿';if(id==='5:to-campus'&&!override)value.title='去中大珠海校区南门';if(id==='3:arrival'&&!override)value.note='北站出站先留15分钟；去民宿的等车、行车及费用见交通选项。';
   if(id==='5:to-campus'&&!override)value.note='前往大学路中大南门，入口验证另留余量；打车／公交在下方直接比较。';
   if(id==='5:to-station'&&!override)value.note='按所选车站与行李比较交通。进站另外预留45分钟，车次仍须12306核对。';
   if(id==='4:return'&&!override)value.note=M.effective(state,'macauEvening193',draft)==='zhuhai'?'这一段先到拱北吃晚饭；乘免费穿梭巴士，再步行通关，晚饭后另有打车回民宿的一段。':'下方按全程回民宿比较，包含接驳、通关、珠海段候车和行车。';
   known.set(id,value);
  }
  for(const extra of p.extras){if(!extra.id||!extra.title)continue;const key=extra.id,value=M.timeValue(state,key,extra.start,extra.start+extra.duration,draft);known.set(key,{...extra,id:key,group:null,baseGroup:null,custom:true,at:T.label(value),timing:{...value,key,title:extra.title},timeKind:'建议时间',note:extra.note||'自加项目，地点和消费以你们填写为准。'});}
  const knownIds=[...known.keys()],ordered=[...new Set(p.order)].filter(id=>known.has(id));for(let i=0;i<knownIds.length;i++){const id=knownIds[i];if(ordered.includes(id))continue;const next=knownIds.slice(i+1).find(x=>ordered.includes(x));if(next)ordered.splice(ordered.indexOf(next),0,id);else ordered.push(id);}
  return ordered.filter(id=>!p.skipped.includes(id)).map(id=>{const row=known.get(id),override=p.overrides[id];const shown=root.PlannerRecommendations?.decorate({...state,day,draft},row,draft)||row;return override?{...row,...override,group:null,extraGroup:null,image:null,manualPlace:true,cost:Number.isFinite(override.cost)?override.cost:null,timing:row.timing?{...row.timing,title:override.title}:undefined}:shown;});
 }
 function rows(state,day=state.day,draft=state.draft){const original=rawRows(state,day,draft);return root.PlannerSchedule?root.PlannerSchedule.rows(state,day,draft,original):original;}
 function save(original,actor,day,value){if(!['me','partner'].includes(actor)||!['3','4','5'].includes(day))throw Error('行程身份或日期无效');return M.vote(original,actor,'flow:'+day,JSON.stringify(value));}
 function edit(original,actor,day,operation){if(['skip','restore','override','reset-item'].includes(operation.type)&&/^[345]:/.test(operation.id||''))day=operation.id[0];const p=clone(plan(original,day,actor)),list=rows(original,day,actor),ids=list.map(r=>r.id);if(!p.order.length)p.order=ids;
  const id=operation.id;
  if(operation.type==='move'){const i=p.order.indexOf(id),j=i+operation.direction;if(i<0||j<0||j>=p.order.length)return original;[p.order[i],p.order[j]]=[p.order[j],p.order[i]];}
  else if(operation.type==='skip'){p.skippedNames||={};p.skippedNames[id]=list.find(r=>r.id===id)?.title||id;if(!p.skipped.includes(id))p.skipped.push(id);if(id==='5:campus'&&!p.skipped.includes('5:to-campus'))p.skipped.push('5:to-campus');}
  else if(operation.type==='restore'){p.skipped=p.skipped.filter(x=>x!==id&&(id!=='5:campus'||x!=='5:to-campus'));}
  else if(operation.type==='override'){const title=String(operation.title||'').trim(),place=String(operation.place||'').trim();if(!title)throw Error('请填写项目名称');p.overrides[id]={title:title.slice(0,100),place:place.slice(0,200),note:String(operation.note||'').slice(0,500),pointId:operation.pointId||null,cost:operation.cost===0?0:null};}
  else if(operation.type==='reset-item'){if(!p.overrides[id])return original;delete p.overrides[id];}
  else if(operation.type==='add'){if(operation.cost!==null&&operation.cost!==''&&(!Number.isFinite(Number(operation.cost))||Number(operation.cost)<0||Number(operation.cost)>9999))throw Error('消费请填0—9999元，或留空待核');const n=Number(operation.duration);if(!Number.isInteger(n)||n<5||n>480)throw Error('时长请填5—480分钟');const title=String(operation.title||'').trim();if(!title)throw Error('请写项目名称');const key=day+':extra-'+hash(Date.now()+'-'+Math.random());p.extras.push({id:key,title:title.slice(0,100),place:String(operation.place||'').slice(0,200),pointId:operation.pointId||null,note:String(operation.note||'').slice(0,500),start:Number(operation.start)||600,duration:n,cost:operation.cost===null||operation.cost===''?null:Number(operation.cost)});const index=p.order.indexOf(operation.after);p.order.splice(index<0?p.order.length:index+1,0,key);}
  else if(operation.type==='reset-day')return M.vote(original,actor,'flow:'+day,'');
  else throw Error('暂不支持这个操作');return save(original,actor,day,p);
 }
 function point(id,name,extra={}){return {id,name,...extra};}
 const fixed={hotel:point('hotel','漾阁民宿 · 龙岗街5号'),north:point('north','珠海北站'),campus:point('campus','中大珠海校区南门'),tangjiawan:point('tangjiawan','唐家湾站'),venetian:point('venetian','威尼斯人金光会展'),gz:point('gz','广州南站'),sanshui:point('sanshui','三水南站'),gdufe:point('gdufe','广财佛山校区'),sysu:point('sysu','中大广州南校区')};
 function placePoint(id){const p=PLACES.find(x=>x.id===id)||D.option('birthday',id)||D.option('beach',id);return p?point(p.routeId||p.id,p.name,{place:p,zone:p.zone}):null;}
 function destination(r,state,draft){
  if(r.optional&&!D.chosen(state,r.group,draft))return null;
  if(r.group==='macauEvening193')return null;
  if(r.id==='4:return'&&M.effective(state,'macauEvening193',draft)==='zhuhai')return point('gongbei','拱北口岸 · 珠海侧',{zone:'gongbei'});
  if(r.id==='4:backhotel193')return fixed.hotel;
  if(r.recommendationSuppressed)return point('pending:'+r.group,'地点待选',{unknown:true});
  if(r.manualPlace||r.custom)return fixed[r.pointId]||placePoint(r.pointId)||point('custom:'+r.id+':'+hash(r.place),r.place||r.title,{unknown:!r.place,manual:true});
  if(['3:arrival','3:checkin','3:rest','3:cake','4:nap','4:return','5:checkout'].includes(r.id))return fixed.hotel;
  if(r.id==='5:to-campus'||r.group==='campus')return fixed.campus;
  if(r.id==='5:to-station'){const first=D.chosen(state,'firstTrain',draft);return first?first.station==='唐家湾'?fixed.tangjiawan:fixed.north:point('station-pending','返程车站待选',{unknown:true});}
  if(r.group==='firstTrain')return fixed.gz;if(r.group==='secondTrain')return fixed.sanshui;if(r.group==='schoolMode'||r.title==='你预计到广财')return fixed.gdufe;if(r.title==='男朋友预计到校')return fixed.sysu;
  if(r.group==='macauTransport'||r.group==='macauAfter'||r.title==='AIE澳门馆看展')return fixed.venetian;
  if(r.group==='macauDinner'){const p=D.chosen(state,'macauDinner',draft);return p?.address?placePoint(p.id)||point(p.id,p.name,{place:p,zone:p.zone}):null;}if(r.group==='luggage'||r.group==='dec5morning')return null;
  if(r.group==='beach'){const p=D.beachPlan({...state,draft}).beach;return p?point(p.routeId||p.id,p.name,{place:p,zone:p.zone}):point('beach-pending','海边片区待选',{unknown:true});}
  if(r.group){const p=D.planned(state,r.group,draft);return p?placePoint(p.id)||point(p.routeId||p.id,p.name,{place:p,zone:p.zone}):point('pending:'+r.group,'地点待选',{unknown:true});}
  if(r.title==='唐家古镇短逛')return placePoint('town');
  if(r.morningPointId)return placePoint(r.morningPointId)||fixed.hotel;
  if(r.id.includes(':morning-')){if(/回房|民宿|行李|休息/.test(r.title))return fixed.hotel;if(/园林|共乐园/.test(r.title))return placePoint('garden');return placePoint('town');}
  return null;
 }
 const component=(name,min,max=min)=>({name,min,max});
 function mode(id,name,fare,parts,note='',extra={}){const valid=Array.isArray(parts)&&parts.length&&parts.every(p=>Number.isFinite(p.min)&&Number.isFinite(p.max));return {id,name,fare,parts:parts||[],total:valid?[parts.reduce((n,p)=>n+p.min,0),parts.reduce((n,p)=>n+p.max,0)]:null,note,people:2,currency:'CNY',...extra};}
 const missing=(id,name,note)=>mode(id,name,null,[],note,{needsCheck:true});
 const taxi=(fare,wait,ride,walk=[0,5],note='网约车／出租车规划估算，以上车报价为准。')=>mode('taxi','打车 · 少走路',fare,[component('等车',...wait),component('行车',...ride),component('步行／找入口',...walk)],note);
 const bus=(fare,wait,ride,walk,note,extra={})=>mode('bus','公交 · 少花钱',fare,[component('等车／换乘候车',...wait),component('乘车',...ride),component('到站及下车步行',...walk)],note,{reference:true,...extra});
 const walk=(minutes,note='规划步行时间，具体入口和道路当天核对。')=>mode('walk','步行 · 不用等车',[0,0],[component('步行',...minutes)],note,{reference:true});
 const notWalk=()=>missing('walk','步行','距离较远或步行路线未核，不作为省事推荐。');
 function optionsFor(from,to,state,key,draft){
  if(from.unknown||to.unknown)return [missing('taxi','打车','先选准确地点，再查报价和路程。'),missing('bus','公交','先选地点，再核站点、换乘和票价。'),missing('walk','步行','地点未定，不能计算步行路线。')];
  const pair=[from.id,to.id].sort().join('|'),local=from.id==='hotel'?to:to.id==='hotel'?from:null;
  if(pair==='gongbei|venetian')return [mode('bus','免费穿梭巴士＋步行过关',[0,0],[component('走到西翼大堂巴士站',10,20),component('候车',0,15),component('穿梭巴士到关闸',25,40),component('通关及设施内步行',30,60)],'威尼斯人西翼大堂往关闸，官方约5—10分钟一班；此为预留范围，拥挤时可能更久。',{reference:true})];
  if(pair==='gongbei|hotel'||key==='4:backhotel193'&&from.zone==='gongbei')return [taxi([56,56],[5,15],[45,60],[0,5],'拱北附近回龙岗街5号，参考¥56／整车，按去程同档估算；不同餐厅接车点和实时订单会影响价格。'),bus([2,2],[0,30],[60,90],[5,15],'K1往城轨珠海北站方向，在唐家附近下车；两人¥2参考，末班及上车站以当日导航为准。'),notWalk()];
  if(pair==='hotel|north')return [taxi([25,40],[5,15],[15,25],[5,10]),bus([2,2],[0,30],[20,40],[10,20],'K1，北站与唐家之间；两人每次上车合计2元。乘车20—40分为规划预留，不是实测或到站预报。'),notWalk()];
  if(pair==='campus|hotel')return [taxi([10,20],[5,10],[10,15],[5,5]),bus([2,2],[0,30],[10,20],[10,20],'唐家附近乘66路往中大南门；两人2元参考，具体上车站台与实时到站复核。66近期有临时调整。'),walk([45,65],'约3公里是机动车道路模型；步行45—65分仅作规划，入口与可走路线需导航核实。')];
  if(pair==='hotel|venetian'){
   const outbound=to.id==='venetian';const parts=outbound?[component('步行到公交站',5,15),component('等K1',0,30),component('K1行车',60,90),component('通关及设施内步行',30,60),component('找接驳站',10,15),component('等免费接驳',0,10),component('接驳行车',25,40),component('馆内找路',15,20)]:[component('走到接驳站',10,20),component('等接驳',0,10),component('接驳行车',25,40),component('通关及设施内步行',40,75),component('走到K1站',5,15),component('等K1',0,30),component('K1行车',60,90),component('步行回民宿',5,15)];
   const drive=outbound?[component('等珠海段车辆',5,15),component('珠海段行车',40,60),component('通关及步行',30,60),component('找接驳站',10,15),component('等免费接驳',0,10),component('接驳行车',25,40),component('馆内找路',15,20)]:[component('去接驳站、候车、行车及通关',75,145),component('等珠海段车辆',5,15),component('拱北回民宿行车',40,60),component('下车步行',0,5)];
   return [mode('bus','K1＋免费接驳',[2,2],parts,'两人单程K1合计2元；澳门接驳0元。通关排队可超出预留，K1中途站没有已核固定发车时刻。',{reference:true}),mode('taxi','珠海段打车＋免费接驳',[56,56],drive,outbound?'11月30日高德公开路线参考21.7公里、37分钟车程、约56元／整车；行程按40—60分钟车程留量。拱北下车步行过关，澳门段免费巴士；不是滴滴实时成交价。':'回拱北后再打车，56元仅按去程同档估算；实际以订单为准。'),notWalk()];
  }
  if(to.id==='north'||to.id==='tangjiawan'){
   const luggage=M.effective(state,'luggage',draft),via=from.id==='campus'&&luggage==='hotel';
   if(from.id==='campus')return [taxi(via?[35,60]:to.id==='north'?[30,45]:[20,30],via?[10,30]:[5,15],via?[25,40]:to.id==='north'?[15,30]:[15,25],via?[10,15]:[5,5],via?'包含回民宿取行李，两次叫车和取件，规划估算。':'校门直达车站的规划估算；另留45分钟进站量。'),bus([4,4],[0,60],[35,55],via?[25,45]:[15,25],'拟66回唐家，转K1往北站／转K3往唐家湾站；按两次各1元计算两人4元，不假定换乘优惠。站台与当日线路待复核。',{needsCheck:true}),notWalk()];
   if(from.id==='hotel')return [taxi(to.id==='north'?[25,40]:[20,30],[5,15],to.id==='north'?[15,25]:[10,20],[5,10]),bus([2,2],[0,30],to.id==='north'?[20,40]:[20,35],[10,20],to.id==='north'?'唐家附近K1往城轨珠海北站，两人2元参考。':'唐家附近K3往城轨唐家湾站，两人2元参考；当日上车点核对。'),notWalk()];
  }
  if(pair==='gdufe|sanshui')return [taxi([40,60],[5,15],[25,40],[20,30],'你一个人回校的规划估算，含出站与校内步行。'),bus(null,[0,40],[45,60],[20,30],'666公交票价和完整班次未核；21点末班不等于21点到校。'),notWalk()].map(x=>({...x,people:1}));
  if(pair==='gz|sysu')return [missing('taxi','打车','未取得广州南至具体校门的可信实时报价。'),mode('metro','地铁2号线换8号线',[5,5],[component('高铁出站',15,20),component('地铁候车、换乘及行车',40,50),component('到校门及校内步行',20,35)],'中大官方旧交通指引5元参考，当天购票复核。',{people:1,reference:true})];
  if(['xiangluwan','birthday-dongxie','birthday-lisa'].includes(from.id)&&['xiangluwan','birthday-dongxie','birthday-lisa'].includes(to.id))return [missing('taxi','打车','沙滩到城市阳台楼内主要靠步行，不推荐为此叫车。'),missing('bus','公交','同一片区，未整理有必要的公交方案。'),walk([10,20],'含沙滩到商场、找楼层，规划10—20分钟。')];
  if(from.id==='swimming'&&to.id==='birthday-capri')return [taxi([20,35],[5,15],[15,25]),missing('bus','公交','具体换乘和上车点待核，不能把打车时间当公交时间。'),notWalk()];
  if(from.id==='beach'&&['birthday-sweet','birthday-heart'].includes(to.id))return [taxi([15,25],[5,15],[10,15]),missing('bus','公交','此段未取得可信具体站点与班次。'),walk([20,35],'步行路线待导航核定，先留20—35分钟。')];
  const shortWalk={'birthday-sweet':[12,18],'birthday-heart':[8,12],tea:[10,15],mingda:[10,20],ly:[10,20],ginger:[10,20],yu:[10,20],heji:[15,25],zhanji:[12,18],garden:[20,30],town:[10,20]};
  if(local&&shortWalk[local.id])return [taxi([10,20],[5,15],[3,10]),missing('bus','公交','短距离公交站点和换乘未核；通常先比较步行。'),walk(shortWalk[local.id])];
  if(local&&['xiangluwan','birthday-dongxie','birthday-lisa'].includes(local.id))return [taxi([35,55],[5,15],[25,40],local.id==='xiangluwan'?[10,20]:[0,5]),missing('bus','公交','此段具体线路、换乘和总耗时待地图核对。'),notWalk()];
  if(local&&local.id==='birthday-capri')return [taxi([55,85],[5,15],[35,55]),missing('bus','公交','此段具体线路、换乘和总耗时待核。'),notWalk()];
  return [missing('taxi','打车','这两个地点间未有可信报价，可录入叫车页面信息。'),missing('bus','公交','线路、票价、站点和总耗时待核，可录入实查结果。'),missing('walk','步行','实际可步行路线和耗时待核，不拿其他路段代替。')];
 }
 function legs(state,day=state.day,draft=state.draft){const result=[];let previous=day==='3'?fixed.north:fixed.hotel;for(const r of rows(state,day,draft)){const dest=destination(r,state,draft);if(!dest)continue;const rail=['firstTrain','secondTrain'].includes(r.group),branch=r.title==='男朋友预计到校';let from=branch?fixed.gz:previous;if(!rail&&from.id!==dest.id){const key=r.id,signature=hash(from.id+'>'+dest.id+':'+(key==='5:to-station'?M.effective(state,'luggage',draft):'')),options=optionsFor(from,dest,state,key,draft).map(o=>key==='3:arrival'&&o.total?mode(o.id,o.name,o.fare,[component('北站出站',15,15),...o.parts],o.note,{people:o.people,currency:o.currency,reference:o.reference,needsCheck:o.needsCheck}):o);let saved;try{saved=JSON.parse(M.effective(state,'travel:'+key,draft)||'null');}catch{}const chosen=saved?.signature===signature?options.find(x=>x.id===saved.mode):key==='4:return'&&M.effective(state,'macauEvening193',draft)==='zhuhai'?options.find(x=>x.id==='bus'):(key==='4:depart'&&M.effective(state,'macauTransport',draft)==='gongbei-taxi-out'||key==='4:return'&&state.returnTaxi193||key==='4:backhotel193')?options.find(x=>x.id==='taxi'):null;const selected=chosen?withRecord(chosen,state,key,signature):null;result.push({key,signature,from,to:dest,row:r,options:options.map(x=>withRecord(x,state,key,signature)),selected,stale:Boolean(saved&&!chosen),containsTravel:['3:arrival','4:depart','4:return','4:backhotel193','5:to-campus','5:to-station','5:schoolMode'].includes(key)});}if(!branch)previous=dest;}return result;}
 function withRecord(option,state,key,signature){const record=state.quotes['travel:'+key+':'+signature+':'+option.id];return record?{...option,fare:[record.amount,record.amount],recorded:true,quoteNote:record.note}:option;}
 function findLeg(state,key,draft=state.draft){for(const day of ['3','4','5']){const leg=legs(state,day,draft).find(x=>x.key===key);if(leg)return leg;}return null;}
 function choose(original,actor,key,id){const leg=findLeg(original,key,actor),option=leg?.options.find(x=>x.id===id);if(!option)throw Error('交通路线已变化，请重新打开选项');let state=original;if(key==='4:depart')state=M.vote(state,actor,'macauTransport',id==='bus'?'all-bus':M.effective(state,'macauTransport',actor)==='gongbei-taxi-out'?'gongbei-taxi-out':'taxi-out-bus-back');if(key==='5:schoolMode'&&['taxi','bus'].includes(id))state=M.vote(state,actor,'schoolMode',id);return M.vote(state,actor,'travel:'+key,JSON.stringify({mode:id,signature:leg.signature}));}
 function recommend(leg,preference='easy'){const complete=leg.options.filter(o=>o.total&&o.fare&&!o.needsCheck);if(preference==='cheap')return complete.sort((a,b)=>a.fare[1]-b.fare[1]||a.total[1]-b.total[1])[0]||null;const short=complete.find(o=>o.id==='walk'&&o.total[1]<=20);return short||complete.find(o=>o.id==='taxi')||complete.find(o=>o.id==='bus')||complete[0]||null;}
 function reflow(original,actor,day,preserveManual=true){let state=original,cursor=null,changes=0;const initial=rows(state,day,actor);for(const row of initial){if(!row.timing)continue;const key=row.timing.key,custom=M.decodeTime(original.choices[actor]['time:'+key]?.option),leg=findLeg(state,key,actor),travel=leg?.selected?.total||null;let start=row.timing.start,end=row.timing.end;
   if(preserveManual&&custom&&!original.timeMeta?.[key]?.autogenerated){cursor=custom.end??custom.start;continue;}
   const duration=end===null?null:Math.max(1,end-start),gap=leg&&!leg.containsTravel&&travel?travel[1]:0;
   if(cursor!==null)start=Math.max(start,cursor+gap);let span=duration;
   if(leg?.containsTravel&&travel&&span!==null)span=Math.max(span,travel[1]);
   end=span===null?null:start+span;if(start!==row.timing.start||end!==row.timing.end){if(start>=2880||(end!==null&&end>=2880))continue;state=M.setTime(state,actor,key,M.hhmm(start),end===null?'':M.hhmm(end),end!==null&&end>=1440,row.title,start>=1440);state.timeMeta[key].autogenerated=true;const S=root.PlannerSchedule,id=S?.activity(row),placement=S?.placement(state,id,actor);if(placement&&(!['macau','campus'].includes(id)||['4:depart','5:to-campus'].includes(row.id)))state=S.set(state,actor,id,placement.day,M.hhmm(start),end===null?'':M.hhmm(end));changes++;}cursor=end??(start+(leg?.containsTravel&&travel?travel[1]:0));
  }return {state,changes};}
 function autoChoose(original,actor,day,preference){let state=original,count=0;for(const leg of legs(state,day,actor)){if(leg.selected)continue;const option=recommend(leg,preference);if(option){state=choose(state,actor,leg.key,option.id);count++;}}const result=reflow(state,actor,day,true);return {...result,count};}
 function activeGroups(state){const ids=new Set();for(const day of ['3','4','5'])for(const actor of ['me','partner'])for(const row of rows(state,day,actor)){if(row.group)ids.add(row.group);if(row.extraGroup)ids.add(row.extraGroup);}return D.groups.filter(g=>ids.has(g.id));}
 function stationTiming(state,station,draft=state.draft){if(building)return null;const leg=findLeg(state,'5:to-station',draft);if(!leg)return {unknown:true};const selected=leg.selected;if(!selected?.total||selected.needsCheck)return {unknown:true};return {low:selected.total[0],high:selected.total[1],unknown:false,fromHotel:leg.from.id==='hotel'};}
 function flowWarnings(state){const p=plan(state),out=[],active=rows(state);let previous=null;for(const row of active){if(row.timing&&previous!==null&&row.timing.start<previous)out.push('项目顺序与时钟时间不一致，请顺延时间或手动修改。');if(row.timing)previous=row.timing.start;}if(p.order.length||p.skipped.length||p.extras.length||Object.keys(p.overrides).length)out.push('当天项目已由你们调整。可点“一键顺延”整理建议时间；手动时间默认保留。');for(const leg of legs(state)){if(leg.stale)out.push(leg.from.name+' → '+leg.to.name+'路线已变，原交通暂选已失效。');if(leg.selected&&!leg.selected.total)out.push(leg.from.name+' → '+leg.to.name+'的交通耗时仍待核，不能保证后续衔接。');if(leg.selected?.needsCheck)out.push('所选公交换乘方案需复核当日站点与运行，时间为规划预留。');}return [...new Set(out)];}
 function costPlan(state,day=state.day,draft=state.draft){const base={rows:['3','4','5'].flatMap(source=>baseCost(state,source,draft).rows.map(r=>({...r,sourceDay:source})))},active=rows(state,day,draft),activeIds=new Set(active.map(r=>r.id)),drop=new Set(['珠海北站到民宿','民宿到海边','海边到生日餐','晚餐后回民宿','两人赴澳往返基础交通','民宿到校区南门','离校后去车站','三水南到广财','广州南到中大地铁']),links={'12.3午饭':'3:lunch3','生日餐':'3:birthday','蛋糕＋配送':'3:cake','12.4早餐':'4:breakfast4','12.4早午饭':'4:lunch4','12.5午饭':'5:lunch5','早餐':'5:morning-garden-1','晚饭／随身补给':'4:macauDinner','男朋友铁路':'5:firstTrain','展会入场费用':'4:expo','你的两段铁路':'5:secondTrain','男朋友铁路':'5:firstTrain'};
  const breakfast=active.find(r=>r.group==='breakfast5');if(breakfast)links['早餐']=breakfast.id;const entries=base.rows.filter(r=>!drop.has(r.label)&&(links[r.label]?activeIds.has(links[r.label])&&!active.find(x=>x.id===links[r.label])?.manualPlace:r.sourceDay===day)).map(r=>active.find(x=>x.id===links[r.label])?.recommendation?{...r,note:'按封面推荐预览，尚未选定；'+r.note}:r);
  for(const leg of legs(state,day,draft)){const o=leg.selected;entries.push({label:leg.from.name+' → '+leg.to.name,kind:o?.recorded?'recorded':o?.reference?'reference':'estimate',min:o?.fare?.[0]??null,max:o?.fare?.[1]??null,note:o?o.name+'；'+o.note:'交通方式尚未选；待核不计0元',scope:o?.people===1?(leg.to.id==='sysu'?'男朋友个人':'你个人'):'两人'});}
  for(const row of active.filter(r=>r.custom||r.manualPlace))entries.push({label:row.title,kind:Number.isFinite(row.cost)?'recorded':'unknown',min:Number.isFinite(row.cost)?row.cost:null,max:Number.isFinite(row.cost)?row.cost:null,note:'自加／替换项目：金额来自你们填写，未填不计0元',scope:'两人'});
  const totals={};for(const r of entries){if(r.min===null)continue;totals[r.scope]||={min:0,max:0};totals[r.scope].min+=r.min;totals[r.scope].max+=r.max;}return {rows:entries,totals,unknown:entries.filter(r=>r.min===null).length};}
 D.timeline=state=>rows(state);D.costPlan=costPlan;
 root.PlannerJourney={plan,rows,rawRows,edit,legs,findLeg,choose,recommend,reflow,autoChoose,activeGroups,stationTiming,flowWarnings,routeOptions:optionsFor,building:()=>building};
})(globalThis);
