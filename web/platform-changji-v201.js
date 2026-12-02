(function(root){'use strict';
 const checkedOn='2026-12-02',shop='https://www.dianping.com/shop/k5lHiTvOBN6r2GJ0';
 const row={amapId:'B0HAF9ZEET',name:'昌记潮汕鲜牛肉火锅（唐家店）',address:'唐绍仪故居东南，距唐中路与龙岗街交叉口约80米',shop,checkedOn};
 function apply(p){if(!p||(p.amapId||String(p.id||'').replace(/^amap:/,''))!==row.amapId)return p;
  p.platformLinks={...p.platformLinks,dianping:{url:shop,kind:'store',branchMatched:true,status:'verified',checkedOn,note:'已核对唐家店、唐绍仪故居东南及团购名称；不是平台搜索页。'}};
  p.shopAddress=row.address;p.shopCheckedOn=checkedOn;p.shopHours='11:00—14:00、16:30—22:30（12月2日点评店页参考）';p.hours=p.shopHours;
  p.reference=132;p.priceText='点评双人火锅套餐¥132，2—3人套餐¥216；你提供的美团截图分别为¥111和¥188。平台、账号与时点不同，支付页为准，不把低价牛腩面当双人餐。';
  p.dishes=['牛骨汤锅底','鲜牛肉／肥牛','吊龙','手打牛筋丸','潮汕粿条'];
  p.storeVisitNote='已核对唐家店本店页。截图里的“潮广和”为套餐文字；双人餐与2—3人餐分别比较。¥48抵¥50为指定商品代金券，不等于48元双人全餐。';
  const url='https://t.dianping.com/deal/696784891';p.publicOffers||=[];
  if(!p.publicOffers.some(o=>o.url===url))p.publicOffers.push({id:'dp-changji-voucher201',title:'本店50元代金券（指定商品可用）',url,source:'大众点评本店搜索结果',checkedOn,amount:48,priceScope:'public_snapshot',kind:'voucher',terms:'不是双人套餐。搜索结果说明除主食、小食、汤粉面、酒水、锅底、调料；叠加、可用日期和指定商品以本人券页为准。'});
  const source='dp-changji201';if(typeof SOURCES!=='undefined')SOURCES[source]={title:'点评｜昌记唐家店地址、营业与团购快照（12月2日）',url:shop};p.source=[...new Set([...(Array.isArray(p.source)?p.source:[]),source])];return p;
 }
 for(const p of [...PLACES,...BIRTHDAY_OPTIONS])apply(p);
 const prior=root.PlannerVenueEvidence;root.PlannerVenueEvidence={...prior,apply(p){prior?.apply(p);return apply(p);}};
 root.PlannerChangji201={row,apply};
})(globalThis);
