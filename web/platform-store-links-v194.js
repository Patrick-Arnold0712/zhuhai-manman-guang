(function(root){'use strict';
 const checkedOn='2026-11-30',base='https://www.dianping.com/shop/';
 const rows=[
  {amapId:'B0JUXHX2G9',shop:'k3Nr6ZtvhP5e3JUM',name:'里茶café(唐家古镇店)',address:'唐家湾镇边山直街28号',hours:'09:00—17:00',price:'点评店页咖啡五选一单人餐¥19.9；两杯按¥39.8预算，非双人券，份数与核销规则看下单页',note:'店铺页面标示17:00结束营业，晚上不要按全天营业前往。'},
  {amapId:'B0MDS7HR99',shop:'H39x3NIaH6t68bFg',name:'MZ抹茶',address:'唐家湾镇大同路11号',note:'点评门牌为大同路11号，原地图为14号；店名与片区一致，出发前按店铺最新定位确认入口。'},
  {amapId:'B0FFH5FO29',shop:'l4fVJC2VlMssQoNl',name:'EVER Bake&Drinks(唐家店)',address:'白埔路25号',note:'点评店铺地址为白埔路25号，原地图资料为明园新村25号；营业时段未公开，请按店页位置确认入口。'},
  {amapId:'B0JKJ7JCLY',shop:'H8j3xw3aHG0Yd3je',name:'奈雪的茶(珠海格力海岸店)',address:'情侣北路3337号商铺',hours:'08:00—22:00',price:'点评店页柠檬茶大杯¥10.9／杯；六选二双杯¥32.99；50元指定商品代金券售价¥37.5，不能直接当整单七五折'},
  {amapId:'B0L1VSB1HW',shop:'H2ikVgK9JPoiUdco',name:'粤来越啡',address:'鸡山村凤鸣里35号',price:'点评店页冰美式单人餐¥12.8；另一饮品组合¥27，份数与具体选项以购买页为准'},
  {amapId:'B0LATM4I70',shop:'laSyfCN8UCgaP71D',name:'珠海市高新区芳芳家茶饮店',address:'金云路288号201房，后环邻里荟2楼香山悦书吧吧台'},
  {amapId:'B0M2Z61R2A',shop:'G9mXofL1zTkeiJ7T',name:'Cuining萃柠',address:'唐家湾镇共乐路88号',hours:'10:30—23:30',note:'高德以“Cuining萃柠”查询返回此门店ID，地图简称为“萃柠果茶咖啡店”；点评店页地址为共乐路88号。'},
  {ids:['extra-juewei'],shop:'k3DkOlwytRqV3ZrJ',name:'蕨味小吃店',address:'唐家湾镇山房路228号之一',hours:'10:00—20:00',price:'点评店页双人红糖米酒蕨粑／双人蕨根糍粑套餐各¥28.5；小吃套餐，不等于两人正餐',note:'点评同时显示营业时段和“商户营业状态不确定”，出发前先向门店确认。',operationWarning:true},
  {ids:['birthday-shanxia-tangjia'],shop:'G9NL3PbLN5bmWQy1',name:'山下悦食.融合植物料理(唐家古镇店)',address:'山房路15号102商铺',hours:'11:00—21:00',price:'点评店页双人正餐¥238（周一至周五可用）；2—3人庭院下午茶¥128，下午茶不能按生日正餐替代',note:'点评门牌为山房路15号102商铺，原资料17号；按最新门店定位确认入口。'},
  {ids:['birthday-maree-jida'],shop:'labKe79LXDigZJ3g',name:'MARÉE·玛囍法式料理',address:'吉大园林路106号第一层8-A号',hours:'11:30—22:00',price:'点评店页浪漫双人餐¥298；100元代金券售价¥92、限用3张，仍须看适用规则；正餐套餐超原两人¥200预算'},
  {ids:['cake-muxiaojie-tangjia'],amapId:'B0I0PA1Z3J',shop:'jnIykt5okrLadQ9H',name:'木小姐甜品(珠海唐家店)',address:'港湾大道唐人街5幢1楼113号',hours:'10:00—20:00',price:'点评店页芒果芋泥千层蛋糕碗1个¥35.9；水果裸蛋糕¥118。蛋糕碗不是小整只芒果千层，配送费和动物奶油需另向门店确认'},
  {ids:['bk'],shop:'GaUVDsdWlr7fpjd0',name:'汉堡王(十字门华发商都店)',address:'银湾路1663号十字门华发商都一期绸带C区1层C101',hours:'07:30—23:00',price:'点评店页三层牛肉芝士汉堡四件套¥31.9；冰淇淋华夫筒¥3.9，冰淇淋不计作正餐'},
  {ids:['breakfast'],shop:'l3n0LZm6DLdezGGz',name:'麦当劳(唐家宝龙城店)',address:'高新宝龙广场M1区1层019066号商铺',hours:'07:00—24:00',price:'点评店页麦满分早餐三件套¥15.9／套；脆汁鸡小食饮料三件套¥19.9／套，早餐时段和套餐人数看详情'},
  {ids:['extra-jinlai-gongbei'],amapId:'B0L6TSWA0X',shop:'H3mlL3u5imscgyhS',name:'金來麵館·傳統竹升面(拱北店)',address:'昌盛路72号天桥一楼B13、B15号铺',hours:'11:00—21:30',price:'点评店页新客单人餐¥33.8；另一单人餐¥43.8；两份超两人¥20—30目标，新客资格另核'}
 ];
 const extra={
  'yu':{url:'https://www.openrice.com/zh-cn/zhuhai/r-%E6%B8%94%E6%9D%91%E6%B8%94%E8%AE%B0%E5%A4%A7%E6%8E%92%E6%A1%A3-%E5%94%90%E5%AE%B6%E6%B9%BE-%E7%B2%A4%E8%8F%9C-%E5%B9%BF%E4%B8%9C-%E7%81%AB%E9%94%85-r8195636',label:'开饭喇 · 本店主页',kind:'store'},
  'cake-qicai-online':{url:'https://www.dangao.com/cake/731679.html',label:'七彩蛋糕 · 商品页',kind:'product'},
  'extra-venetian-mcd':{url:'https://hk.venetianmacao.com/restaurants/mcdonalds-mccafe.html',label:'威尼斯人 · 本店官方页',kind:'store'},
  'birthday-yile-citybalcony':{url:'https://www.wingontravel.com/discovery/restaurant-152003547',label:'永安旅游 · 本店资料页',kind:'store'},
  'cake-starq-zhuhai':{url:'https://poi.mapbar.com/zhuhai/MAPAQAHIQOHETPSNFWCNZWZ',label:'图吧 · 本店资料页',kind:'location'}
 };
 const deals={k3Nr6ZtvhP5e3JUM:'1320704621',H8j3xw3aHG0Yd3je:'861043318',H2ikVgK9JPoiUdco:'1499059245',k3DkOlwytRqV3ZrJ:'868450742',G9NL3PbLN5bmWQy1:'1483407496',labKe79LXDigZJ3g:'973537722',jnIykt5okrLadQ9H:'644430894',GaUVDsdWlr7fpjd0:'693722740',l3n0LZm6DLdezGGz:'949366744'};
 function apply(p){if(!p)return p;const r=rows.find(r=>r.amapId&&r.amapId===p.amapId||r.ids?.includes(p.id));
  if(r){p.platformLinks={...p.platformLinks,dianping:{url:base+r.shop,kind:'store',checkedOn,note:r.note||'店名、分店与地址已在店铺页面核对。'}};p.shopCheckedOn=checkedOn;p.shopAddress=r.address;p.shopHours=r.hours||null;if(r.hours)p.hours=r.hours+'（点评11月30日店页参考）';if(r.price)p.priceText=r.price+'（11月30日核价，支付页为准）';if(r.note)p.storeVisitNote=r.note;if(r.operationWarning)p.operationWarning=true;
   const deal=deals[r.shop],url=deal&&'https://t.dianping.com/deal/'+deal;if(url&&!p.publicOffers?.some(o=>o.url===url)){p.publicOffers||=[];p.publicOffers.push({id:'dp194-'+r.shop,title:'本店搜索结果所列套餐',url,source:'大众点评本店搜索结果',checkedOn,priceScope:'public_snapshot',terms:'已核对对应分店的套餐入口；本页店铺价格摘要可能包含其他套餐，不能直接当作这张券的价格。购买前以券页品名、份数、适用门店、日期、库存和支付金额为准。'});}
  }
  if(extra[p.id])p.directStoreEntries=[...(p.directStoreEntries||[]).filter(x=>x.url!==extra[p.id].url),{...extra[p.id],checkedOn}];
  if(p.id==='ginger')p.phone='19928044428';if(p.id==='cake-starq-zhuhai')p.phone='0756-8898962';if(p.amapId==='B0M1JMQI8E')p.phone='15791021361';return p;
 }
 const seen=new Set();for(const p of [...PLACES,...BIRTHDAY_OPTIONS,...CAKE_OPTIONS]){if(seen.has(p))continue;seen.add(p);apply(p);}
 const prior=root.PlannerVenueEvidence;root.PlannerVenueEvidence={...prior,apply(p){prior?.apply(p);return apply(p);}};
 root.PlannerStoreLinks194={rows,apply,checkedOn};
})(globalThis);
