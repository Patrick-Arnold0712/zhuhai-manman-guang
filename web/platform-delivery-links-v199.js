(function(root){'use strict';
 const checkedOn='2026-12-01';
 // Retain public merchant IDs only. The original navigation URLs also carried
 // browser location parameters; those must never become shared shop links.
 const rows=[
  {ids:['amap:B0MRXON1GB'],amapId:'B0MRXON1GB',name:'东北油边王·大杨鲜货烧烤（唐家店）',address:'珠海高新区唐家湾镇山房路10号1栋101',poi:'ZMW-hYb_aIrYSD-fn00Z5gI',hours:'美团外卖配送时段00:00—02:30、17:10—23:59（非堂食时段承诺）',menu:'美团外卖菜单：炭烧生蚝¥16／只，秘制五花肉¥11、羊肉串¥11、爆汁大油边¥17，蛋炒河粉¥27。起送¥50；配送、包装费和优惠按所选地址及各自账号结算，不能按堂食团购价比较。'},
  {ids:['yu'],amapId:'B0FFLES38G',dianping:'H9Q1SEPWFWRzxxVE',aliases:['渔记大排档（山房路店）','渔记海鲜大排档（山房路店）','渔村渔记大排档'],street:'山房路39号',name:'渔记大排档（山房路店）',address:'珠海市高新区唐家湾镇山房路39号二楼',poi:'y5jaJobMV3cRertrgRxo8AI',hours:'美团外卖配送时段00:00—01:40、16:55—23:59（非堂食时段承诺）',menu:'美团外卖菜单：炒牛河／扬州炒饭标2人份，各¥43；核对账号可见炒饭或炒米粉配可乐组合¥41.5，优惠资格和份量按本人账号确认。白饭¥5、桂山蚬约500克¥48。起送¥45，配送、包装费另按结账页核算。点评同店另有¥198的3—4人餐、¥298的5—6人餐及¥95抵¥100券，人数、渠道与菜品不同，不能直接比总金额。'},
  {ids:['tea:B0JD2RMM3D'],amapId:'B0JD2RMM3D',name:'蜜雪冰城•现磨咖啡（唐家店）',address:'广东省珠海市香洲区唐家湾镇唐淇路3035号-2福乐购百货一层112铺柜台',poi:'kuXvnAt0X9Yfk4e3RCJyHQI',hours:'美团外卖配送时段08:30—21:30',priceText:'美团外卖核价：冰鲜柠檬水¥5.2／杯，二杯¥10.4未含包装配送；起送¥17，不能按二杯金额直接保证配送，支持自取，结账页为准（12月1日账号所见）',menu:'本次账号搜索结果：冰鲜柠檬水¥5.2、棒打鲜橙¥7.8、芋圆葡萄¥10.2。店内现磨经典美式菜单¥6.2、加浓美式¥7.6。起送¥17，包装／配送和满减资格按结账页核算；外卖价不能直接当到店价。'},
  {ids:['tea:B0L3NCDG1Q'],amapId:'B0L3NCDG1Q',name:'1点点（珠海唐家福乐购店）',address:'珠海市高新区唐家湾镇杨辽新村50号1号铺',poi:'6x4eKj0oxtH6aP1Cjd03rwI',hours:'美团外卖配送时段10:00—23:00',priceText:'美团外卖核价：波霸奶茶／薄荷奶绿¥16起／杯，二杯按¥32未含包装配送；外卖起送¥18，杯型、加料和各自优惠另核（12月1日账号所见）',menu:'本次账号搜索结果：波霸奶茶¥16、薄荷奶绿¥16、苹果茉莉绿¥15、冰淇淋红茶¥20。起送¥18，支持自取；价格随规格及各自账号结账条件变化，不与单杯团购混作同款比价。'},
  {ids:['tea:B0FFJ05184'],amapId:'B0FFJ05184',name:'COMEBUY甘杯（唐家店）',address:'珠海市高新区唐家湾镇山房路48号103室',poi:'pSIhgW-34pen-PtZTOPu-wI',hours:'美团外卖配送时段10:00—23:20',priceText:'美团外卖核价：双Q奶茶¥15起／杯，二杯¥30未含包装配送；起送¥20，支持自取，规格与优惠按各自结账页（12月1日账号所见）',note:'当前美团外卖门牌为山房路48号103室，原地图记录46号；同为唐家店，出发前按当前店页定位确认入口，不把旧门牌当作已更新地址。',menu:'本次账号搜索结果：双Q奶茶¥15；菜单玫瑰／芒果糯米酸奶昔约500毫升，显示¥18。外卖起送¥20，包装、配送、杯型和加料另核；这是外卖菜单，非团购券。'}
 ];
 function url(row){return 'https://h5.waimai.meituan.com/waimai/mindex/menu?mtShopId=-100&poi_id_str='+encodeURIComponent(row.poi);}
 const normalize=v=>String(v||'').normalize('NFKC').replace(/[^\p{L}\p{N}]/gu,'').toLowerCase();
 function apply(p){if(!p)return p;const row=rows.find(r=>r.ids.includes(p.id)||r.amapId&&r.amapId===p.amapId||r.street&&String(p.address||'').includes(r.street)&&r.aliases?.some(name=>normalize(name)===normalize(p.name)));if(!row)return p;const href=url(row),source='mt-delivery199-'+row.poi;
  const link={url:href,label:'美团外卖 · 本店点餐',kind:'store',checkedOn,note:'已打开菜单及商家地址核对，非平台搜索页。'};
  p.directStoreEntries=[...(p.directStoreEntries||[]).filter(x=>x.url!==href),link];
  if(!p.platformLinks?.meituan)p.platformLinks={...p.platformLinks,meituan:{...link,status:'verified',branchMatched:true}};
  if(row.dianping&&!p.platformLinks?.dianping)p.platformLinks={...p.platformLinks,dianping:{url:'https://www.dianping.com/shop/'+row.dianping,kind:'store',status:'verified',branchMatched:true,checkedOn,note:'点评与美团商家页均为山房路39号二楼。'}};
  if(!String(p.menuReference||'').includes(row.menu))p.menuReference=[p.menuReference,row.menu].filter(Boolean).join('；');
  if(row.priceText)p.priceText=row.priceText;
  if(row.note&&!String(p.storeVisitNote||'').includes(row.note))p.storeVisitNote=[p.storeVisitNote,row.note].filter(Boolean).join(' ');
  p.deliveryStoreHours=row.hours;p.deliveryStoreAddress=row.address;
  p.source=[...new Set([...(Array.isArray(p.source)?p.source:typeof p.source==='string'?[p.source]:[]),source])];SOURCES[source]={title:row.name+'：美团外卖本店菜单、地址（12月1日核对）',url:href};return p;
 }
 for(const p of [...PLACES,...BIRTHDAY_OPTIONS,...CAKE_OPTIONS])apply(p);
 const prior=root.PlannerVenueEvidence;root.PlannerVenueEvidence={...prior,apply(p){prior?.apply(p);return apply(p);}};
 root.PlannerDeliveryLinks199={rows,url,apply,checkedOn};
})(globalThis);
