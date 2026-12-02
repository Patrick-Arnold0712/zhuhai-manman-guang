(function(root){'use strict';
 const checkedOn='2026-11-30',sanHouLei='https://tw.trip.com/restaurant/china/macau/detail/estabelecimento-de-comidas-san-hou-lei-11759087/',gingerIntro='https://static.nfnews.com/content/202504/20/c11206249.html?enterColumnId=84';
 SOURCES['san-hou-lei-ctrip197']={title:'新好利咖啡饼店面食：携程店铺页、地址与营业时段',url:sanHouLei};
 SOURCES['ginger-local-intro197']={title:'珠海高新区：山房路188号展记猪脚姜介绍（2025年4月）',url:gingerIntro};
 function apply(p){if(!p)return p;
  if(p.id==='extra-san-hou-lei'){
   p.sourceIds=[...new Set([...(Array.isArray(p.sourceIds)?p.sourceIds:[]),'san-hou-lei-ctrip197'])];
   p.phone='+85328827313';p.shopHours='07:00—18:00（11月30日携程店页参考）';
   p.storeVisitNote='携程店页地址为地堡街13—14号，其他资料写生央街15A—B；请按店铺最新位置确认入口。店页营业参考至18:00，展后较晚吃饭不宜把这里当作稳妥晚餐。';
  }
  if(p.id==='ginger'){
   p.phone='19928044428';
   const entry={url:gingerIntro,label:'珠海高新区 · 展记本店介绍',kind:'reference',checkedOn};
   p.directStoreEntries=[...(p.directStoreEntries||[]).filter(x=>x.url!==entry.url),entry];
  }
  // The two Capri choices are meals at the same Water Bay Road branch. Share
  // its verified storefront, never the other meal's price or purchase coupon.
  if(p.id==='birthday-capri-198'){
   const home=BIRTHDAY_OPTIONS.find(x=>x.id==='birthday-capri'),link=home?.platformLinks?.dianping;
   if(link)p.platformLinks={...p.platformLinks,dianping:{...link,note:'同为水湾路28号万悦酒店2楼卡普里；这是本店主页，198元订座套餐入口另列。'}};
  }
  return p;
 }
 for(const p of [...PLACES,...BIRTHDAY_OPTIONS,...CAKE_OPTIONS])apply(p);
 const prior=root.PlannerVenueEvidence;root.PlannerVenueEvidence={...prior,apply(p){prior?.apply(p);return apply(p);}};
 root.PlannerLinkCompletion197={apply,checkedOn};
})(globalThis);
