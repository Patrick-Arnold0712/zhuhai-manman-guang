(function(root){'use strict';
 const checkedOn='2026-12-01',base='https://www.dianping.com/shop/';
 // These are the actual map results opened by the user. IDs are matched to
 // addresses on the visible shop pages, never derived from another platform.
 const rows=[
  {amapId:'B0KKBMH7WV',name:'鱼和友三文鱼海鲜刺身(唐家湾店)',shop:'kaQgOEg9dHfjJBhz',address:'唐家湾镇龙岗街5号',hours:'店页显示营业至次日01:00；开始时间另核',price:'点评店页人均参考¥61，两人约¥122，非完整套餐。另有¥68鱼腩150克＋甜虾10只的配送／自提组合，及¥121.6三文鱼350克单品；主食、运费另计',dishes:['法罗三文鱼刺身','鱼腩150克＋甜虾10只','生腌三文鱼','海鲜自选拼盘'],note:'已核对唐家湾店与龙岗街5号，不套用金鼎店。团购中的1元甜虾是加购单品、单点不送；350克三文鱼也不是两人吃饱全餐。配送及生腌做法按本店页面确认。'},
  {amapId:'B0FFLLDL9G',name:'尊尼比萨(唐家店)',shop:'H3NMKmtgZAMgSs5V',address:'唐家湾镇杨寮新村5号',hours:'店页显示10:30开始营业，结束时间未列',price:'点评比萨九选一¥42（周一至周五、周日可用）；3—4人套餐¥98；人均参考¥37，不能把单个比萨当双人完整正餐',dishes:['新奥尔良鸡肉比萨','榴莲比萨','鳗鱼蒲烧比萨','鸡翅'],note:'点评显示“商户营业状态不确定”，请先联系本店再出发；¥42券标周六不可用，12月5日不要按该券安排。',operationWarning:true},
  {amapId:'B0FFHJCFPR',name:'光记海鲜·生鲜水产(唐家综合市场店)',shop:'G8ZfLSIqVN8OpPcp',address:'唐家综合市场一楼（大参林药店对面）',hours:'店页显示08:00开始营业',note:'点评将本店列为生鲜水产，不能据此假设可直接堂食或代加工。买海鲜、加工收费和是否能坐下吃饭先向本店确认。',retailOnly:true},
  {amapId:'B0FFGWYZ96',name:'良记生活馆(预定海鲜)',shop:'G4plhM97WWcMd4na',address:'唐家三庙南门南180米',hours:'店页显示07:00开始营业；地图原记录11:00—21:00，营业时段有差异',price:'点评店页人均参考¥62，两人约¥124，按点单另计；未当作已确认的双人团购价',dishes:['墨鱼饼','虾饺','脆皮虾饼','及第粥','茄子煲'],note:'已对照店名与唐家三庙南门位置。海鲜需预订，食材、做法、营业时段和附加费先向本店确认。'},
  {amapId:'B0FFHO1NN4',name:'旧唐家市场海鲜',shop:'l3BNvPHb6LCarYfp',address:'山房路与龙岗街交叉口南120米',price:'点评店页人均参考¥91，两人约¥182，非团购成交价；按当日菜品与点单核价',note:'已核对同名店与山房路、龙岗街路口位置；店页未给营业时间，出发前先确认。'},
  {amapId:'B0LR5DALLM',name:'蔡晓雄海鲜鱼档',shop:'kauBV76PDRmY1log',address:'山房路与龙岗街交叉口东南120米',note:'点评显示“商户营业状态不确定”；鱼档的售卖、加工、堂食及营业时间需先确认，不把鱼档自动当成可直接吃饭的餐厅。',operationWarning:true,retailOnly:true}
 ];
 const aliases=[{amapId:'B0L34ZFNVL',canonicalId:'birthday-shanxia-tangjia',address:'唐家湾镇山房路15号102商铺',reason:'地图与已核对的点评均为山房路15号102，唐家古镇分店一致。'}];
 function apply(p){if(!p)return p;const amapId=p.amapId||(/^amap:/.test(p.id||'')?p.id.slice(5):'');
  const alias=aliases.find(r=>r.amapId===amapId),known=alias&&BIRTHDAY_OPTIONS.find(x=>x.id===alias.canonicalId);
  if(known){for(const key of ['platformLinks','publicOffers','purchaseAdvice','preferredPublicOfferId','shopHours','priceText','dishes','terms','hours','desc'])if(known[key]!==undefined)p[key]=structuredClone(known[key]);p.shopAddress=alias.address;p.storeVisitNote=alias.reason+' '+(known.storeVisitNote||'');p.canonicalVenueId=known.id;p.sourceIds=[...new Set([...(Array.isArray(p.sourceIds)?p.sourceIds:[]),...(Array.isArray(known.sourceIds)?known.sourceIds:[]),...(Array.isArray(known.source)?known.source:[])])];}
  const row=rows.find(r=>r.amapId===amapId);if(!row)return p;const sourceId='dp-nearby198-'+row.amapId,url=base+row.shop;
  p.platformLinks={...p.platformLinks,dianping:{url,kind:'store',status:'verified',branchMatched:true,checkedOn,note:'已打开本店页面核对店名、分店和地址。'}};
  p.address=row.address;p.shopAddress=row.address;p.shopCheckedOn=checkedOn;if(row.hours){p.shopHours=row.hours+'（12月1日点评店页参考）';p.hours=p.shopHours;}if(row.price)p.priceText=row.price+'（12月1日核价）';if(row.dishes)p.dishes=[...row.dishes];p.storeVisitNote=row.note||'';p.operationWarning=Boolean(row.operationWarning);p.retailOnly=Boolean(row.retailOnly);p.desc='已于12月1日核对本店页面与地址；价格按各自标注口径记录，使用日期、份量和实际接待以本店当日确认为准。'+(row.note||'');
  p.source=[...new Set([...(Array.isArray(p.source)?p.source:typeof p.source==='string'?[p.source]:[]),sourceId])];SOURCES[sourceId]={title:row.name+'：本店地址、菜品与营业资料',url};
  if(row.amapId==='B0KKBMH7WV'){
   const offer={id:'dp198-fish-salmon350',title:'三文鱼鱼肉350克净肉过秤（单品，非全餐）',amount:121.6,kind:'dish',serves:'350克单品，平台标题标3—4人',currency:'CNY',url:'https://t.dianping.com/deal/972050237',checkedOn,priceScope:'public_snapshot',source:'点评唐家湾店搜索结果关联团购，已展开团购详情',applicableBranch:'唐家湾店搜索结果关联券',branchSelectionNote:'完整适用门店列表在网页未显示；购买前选回龙岗街5号唐家湾店确认适用。',terms:'三文鱼肉350克、打包盒1份、保温袋1份；未含米饭、饮料等，不当作两人完整生日餐。购后30天有效，周末与法定节假日通用，营业时间内可用，无需预约，高峰可能等位，堂食及餐前外带均可。券页另有珠海旗舰店暂停接待通知，不能据此认定所有分店均停业；购买前核对唐家湾店当日接待与可核销状态。'};
   p.publicOffers=[offer,...(p.publicOffers||[]).filter(x=>x.id!==offer.id)];
  }
  return p;
 }
 for(const p of [...PLACES,...BIRTHDAY_OPTIONS,...CAKE_OPTIONS])apply(p);
 const prior=root.PlannerVenueEvidence;root.PlannerVenueEvidence={...prior,apply(p){prior?.apply(p);return apply(p);}};
 root.PlannerNearbyLinks198={rows,aliases,apply,checkedOn};
})(globalThis);
