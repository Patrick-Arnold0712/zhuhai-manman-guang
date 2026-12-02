(function(){'use strict';
 const checked='2026-11-25';
 const sources={
  'museum-official':{title:'珠海博物馆官网 · 地址与正常开放时间',url:'https://www.zhmuseum.org.cn/home/index'},
  'museum-notice-2026':{title:'珠海博物馆2026公告 · 个人参观说明（出行前复核）',url:'https://www.zhmuseum.org.cn/home/xinxixinwenInfo?id=996'},
  'huitong-official':{title:'珠海高新区 · 会同古村',url:'https://www.zhuhai-hitech.gov.cn/tjwz/gkmlpt/content/3/3731/post_3731471.html'},
  'tangjia-museums-official':{title:'珠海高新区 · 唐家湾乡思馆与文化场所',url:'https://www.zhuhai-hitech.gov.cn/gxxw/mtkt/content/mpost_3720457.html'},
  'qiao-guide-official':{title:'珠海高新区官方文旅折页 · 淇澳白石街等',url:'https://www.zhuhai-hitech.gov.cn/attachment/0/405/405095/3799768.pdf'}
 };Object.assign(SOURCES,sources);
 const poi=[
  {id:'morning-museum',name:'珠海博物馆',type:'play',zone:'xiangzhou',address:'珠海市香洲区海虹路88号',source:['museum-official','museum-notice-2026'],price:0,priceText:'常设免费参观；特展另核',hours:'周二至周日09:00—17:00，16:30停止入场；临时安排以馆方公告为准',desc:'12月5日是周六。2026近期公告列个人无需预约，旧官网仍有公众号预约入口，出发前以当天官方要求核对；室内看历史与民俗展，适合雨天。'},
  {id:'morning-beishan',name:'北山大院／北山村街区',type:'play',zone:'nanping',address:'南屏镇北山村，杨氏大宗祠斜对面',source:['beishan'],price:0,priceText:'公共街区散步不计门票；院内活动、店铺和餐饮另计',hours:'街区与各商铺开放时间不同；上午部分店可能未开',desc:'属于南屏跨区方案，不是唐家民宿步行附近。看岭南古建、外街和小店；不把晚上音乐活动作为上午可用项目。'},
  {id:'morning-huitong',name:'会同古村',type:'play',zone:'tangjia',address:'珠海市唐家湾镇会同村',source:['huitong-official'],price:0,priceText:'公共村巷散步不计门票；馆舍及消费另核',hours:'村巷与书店、村史馆各自开放；不保证上午全部可入',desc:'三街八巷、岭南古屋、村史馆与阅潮书店；适合想换一座古村的人。'},
  {id:'morning-qiao',name:'淇澳白石街',type:'play',zone:'tangjia',address:'珠海市唐家湾镇淇澳岛白石街',source:['qiao-guide-official'],price:0,priceText:'公共街道散步不计门票；交通和消费另计',hours:'白石街为街区；故居、馆舍和店铺单独核开放',desc:'岛上古街短逛，上午不串红树林和整岛骑行，给回民宿取行李留时间。'},
  {id:'morning-local-museums',name:'唐家湾乡思馆＋古镇文化场所',type:'play',zone:'tangjia',address:'唐家古镇山房路片区，具体开放入口以现场为准',source:['tangjia-museums-official'],price:null,priceText:'公共街巷不计门票；室内场馆当天规则另核',hours:'未取得各馆统一开馆时刻；未开馆可改逛老街',desc:'唐家湾记忆、古建筑与名人文化方向，步行和短途为主。不要把多个馆都假定同时开放。'}
 ];for(const p of poi)if(!PLACES.some(x=>x.id===p.id))PLACES.push({...p,checked_on:checked,extraPlay:true});
 const add=(id,title,point,steps,transport,extra={})=>({id,title,pointId:point,best_for:extra.best_for||title,steps,transport,priceText:extra.priceText||'参观与交通分开；下列车费为两人乘同一辆车的单程规划估算',source:PLACES.find(p=>p.id===point)?.source||[],address:PLACES.find(p=>p.id===point)?.address||'',hours:PLACES.find(p=>p.id===point)?.hours||'',routeId:point,...extra});
 const extras=[
  add('museum','珠海博物馆 · 室内看展','morning-museum',[
   ['08:30—09:00','民宿附近早餐','hotel'],['09:00—09:55','前往珠海博物馆：含叫车、行车与入口安检','morning-museum'],['09:55—11:25','珠海博物馆参观约90分钟','morning-museum'],['11:25—12:20','返回唐家湾：预留等车和路上缓冲','hotel'],['12:20—13:10','民宿附近午餐','hotel'],['13:10—13:40','回房整理行李、休息','hotel']
  ],'单程打车规划：等车5—15＋行车25—40＋入口5—10分钟；单程费用估¥30—50／车，往返估¥60—100。上述为规划范围，非滴滴实时报价。公交若单程预留60—100分钟，需更早出发或缩短参观；班次需地图核对。',{best_for:'怕晒、下雨、想看城市历史；需跨区往返',priceText:'常设参观免费；往返打车规划估¥60—100／车，餐费另计'}),
  add('beishan','北山大院＋北山村 · 古建小店','morning-beishan',[
   ['08:00—08:30','民宿附近早餐','hotel'],['08:30—09:45','去北山村：等车、跨区行车与找入口','morning-beishan'],['09:45—11:15','北山大院周边与村巷短逛约90分钟','morning-beishan'],['11:15—12:30','返回唐家民宿：含候车及堵车缓冲','hotel'],['12:30—13:15','民宿附近午餐','hotel'],['13:15—13:40','回房整理行李','hotel']
  ],'高德公开地址参考驾车约25.76公里、纯行车约32分钟（11.25查询，非本人定位）；实际另留等车5—15、进出村5—10、拥堵10—25分钟。单程费用规划估¥60—90／车；往返估¥120—180。公交往返耗时较长，不作为14:00退房前的轻松方案。',{best_for:'你点名想去的文艺古村；跨区、交通费较高、需早一点出门',priceText:'外街散步不计门票；往返打车规划估¥120—180，店内消费另计'}),
  add('huitong','会同古村 · 书店与古巷','morning-huitong',[
   ['08:30—09:10','民宿附近早餐','hotel'],['09:10—10:00','去会同古村：候车、行车和走到村口','morning-huitong'],['10:00—11:20','会同古村慢逛约80分钟','morning-huitong'],['11:20—12:10','返回唐家古镇','hotel'],['12:10—13:00','民宿附近午餐','hotel'],['13:00—13:40','回房休息、整理行李','hotel']
  ],'高德地址参考驾车约11.94公里、纯行车约22分钟（11.25查询）；单程另预留等车5—15、村口步行5—10、缓冲5—10分钟。单程车费规划估¥30—50；往返估¥60—100。',{best_for:'想换个古村，拍古屋、逛书店；馆舍不开放时保留外街路线'}),
  add('qiao','淇澳白石街 · 小岛古街','morning-qiao',[
   ['08:00—08:40','民宿附近早餐','hotel'],['08:40—09:40','前往淇澳白石街：含候车、进岛和找路','morning-qiao'],['09:40—11:00','白石街短逛约80分钟','morning-qiao'],['11:00—12:10','返回民宿片区，保留桥上及叫车缓冲','hotel'],['12:10—13:00','民宿附近午餐','hotel'],['13:00—13:40','回房整理行李','hotel']
  ],'单程打车规划：候车5—15、行车25—40、找入口5—10分钟；单程费用估¥35—60。公交可更省钱但候车与进岛交通不确定，需早出发；不承诺具体发车时间。',{best_for:'想看岛上古街，能早起；大风、下雨或回程叫车困难时换近处'}),
  add('local-museums','唐家湾乡思馆＋古镇文化线','morning-local-museums',[
   ['09:00—09:40','民宿附近早餐','hotel'],['09:40—10:00','步行至古镇文化场所片区','morning-local-museums'],['10:00—11:30','乡思馆或开放文化场所＋古巷','morning-local-museums'],['11:30—12:20','附近午餐','hotel'],['12:20—12:40','步行回民宿','hotel'],['12:40—13:40','回房休息、整理行李','hotel']
  ],'以古镇片区步行为主，单段规划10—25分钟；无需专门跨区打车。各场馆不保证同时开放，关门时换老街或附近书店。',{best_for:'想看人文，又不想折腾长途；较省交通费'}),
  add('tangjia-beach','唐家湾沙滩 · 轻松看海','beach',[
   ['09:00—09:40','民宿附近早餐','hotel'],['09:40—10:15','去唐家湾海边：步行或短途车','beach'],['10:15—11:20','海边步道散步约65分钟','beach'],['11:20—12:00','返回民宿片区','hotel'],['12:00—12:50','民宿附近午餐','hotel'],['12:50—13:40','回房整理行李、休息','hotel']
  ],'短途方案规划：等车5—10＋行车5—10＋步行5—10分钟；车费估¥10—20／车单程。若步行，按实际入口查路线后预留25—40分钟；海风大、下雨改室内。',{best_for:'前一天还没看够海，想走得轻松；按天气选',image:'images/preview-place/tangjia-beach.jpg',priceText:'公共步道免费；短途打车往返规划估¥20—40／车'}),
  add('white-beach','白沙滩方向 · 海边拍照','white',[
   ['08:45—09:25','民宿附近早餐','hotel'],['09:25—10:10','前往白沙滩方向：含候车与入口步行','white'],['10:10—11:20','海边散步拍照约70分钟','white'],['11:20—12:10','返回民宿附近','hotel'],['12:10—13:00','附近午餐','hotel'],['13:00—13:40','回房整理行李','hotel']
  ],'具体开放入口可能变化；按短途打车单程等车5—15、行车10—20、找入口5—10分钟规划，费用估¥15—30／车。避开未开放区域和礁石。',{best_for:'想换海边取景；入口、风浪和当天开放需核对'})
 ];for(const p of extras)if(!TRIP_PLAN.dec5_morning_options.some(x=>x.id===p.id))TRIP_PLAN.dec5_morning_options.push(p);
})();
