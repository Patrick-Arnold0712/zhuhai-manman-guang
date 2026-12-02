(function(root){'use strict';
 const checkedOn='2026-11-29',D=root.PlannerDomain;
 const pools=[PLACES,BIRTHDAY_OPTIONS,CAKE_OPTIONS,...D.groups.filter(g=>!['train','food'].includes(g.kind)).map(g=>D.options(g.id))];
 function all(id,apply){const seen=new Set();for(const pool of pools)for(const p of pool)if(p.id===id&&!seen.has(p)){seen.add(p);apply(p);}}
 function photos(p,rows){p.photos=[...rows,...(p.photos||[])].filter((photo,index,list)=>list.findIndex(x=>x.src===photo.src)===index);}
 const wellePage='https://meishi.meituan.com/meishi/deal/index.html?isItoH5=true&did=1613679071';
 const wellePhotos=[
  {src:'images/platform-v183/welle-full-mango.webp',caption:'味蕾169元三选一中的“满满鲜芒5寸”商品图；不是千层蛋糕',sourceUrl:'https://p0.meituan.net/dealwatera/0badfed9f37104baeedb24ac836d709f109237.jpg@1254w_940h_1e_1c_90Q'},
  {src:'images/platform-v183/welle-tea-mango.webp',caption:'味蕾169元三选一中的“鲜芒焙茶米乳5寸”商品图',sourceUrl:'https://p0.meituan.net/dealwatera/c129a64503a0036c4e771662b9cc47ab118193.jpg@1254w_940h_1e_1c_90Q'},
  {src:'images/platform-v183/welle-pandan-mango.webp',caption:'味蕾169元三选一中的“斑斓厚芒百香果5寸”商品图',sourceUrl:'https://p0.meituan.net/dealwatera/2c5ae93d663d0b9786fc21e5971a647a135345.jpg@1254w_940h_1e_1c_90Q'}
 ].map(p=>({...p,sourcePage:wellePage,checked_on:checkedOn,status:'美团套餐配图，拍摄日期未核'}));
 all('cake-welle-yangming',p=>{photos(p,wellePhotos);p.image=wellePhotos[0].src;p.imageNote=wellePhotos[0].caption+' · '+checkedOn+'核对';for(const row of p.publicOffers||[])if(row.id==='mt-welle-1613679071'){row.photo=wellePhotos[0].src;row.checkedOn=checkedOn;}p.platformLinks.meituan.checkedOn=checkedOn;});
 const sweetPage='https://www.dianping.com/shop/H7CJjx4utC5R4PgZ';
 const sweetPhotos=[
  {src:'images/platform-v183/sweet-steak-166.webp',caption:'甜心唐家店166元牛扒优享套餐的点评配图；页面未注明人数',sourceUrl:'https://img.meituan.net/content/e87d83d3e3307a303a7c706083b1b315107092.jpg%40168w_168h_1e_1c_1l%7Cwatermark%3D0'},
  {src:'images/platform-v183/sweet-steak-218.webp',caption:'甜心唐家店218元2—3人超值牛扒套餐的点评配图',sourceUrl:'https://img.meituan.net/content/af2310eef9f8224531c2c06772addb8d143759.jpg%40168w_168h_1e_1c_1l%7Cwatermark%3D0'},
  {src:'images/platform-v183/sweet-main.webp',caption:'甜心唐家店点评页品牌宣传图；图片中的排名宣传未另行核实，不代表套餐包含全部菜品',sourceUrl:'https://img.meituan.net/content/3a4803ab559b14f60e3c81325390c141142718.jpg%40750w_1e_1l%7Cwatermark%3D0.webp'}
 ].map(p=>({...p,sourcePage:sweetPage,checked_on:checkedOn,status:'大众点评本店公开配图，拍摄日期未核'}));
 all('birthday-sweet',p=>{
  photos(p,sweetPhotos);p.address='珠海唐淇路3399号唐人商业中心街3栋201、202号商铺';
  p.priceText='点评牛扒优享套餐¥166（人数未标）；2—3人牛扒餐¥218，超200元预算¥18';
  p.hours='点评11月29日显示10:00起营业；打烊时间未明，旧记录10:30—22:00需复核';
  p.desc='可比较唐家店绿植与窗边座位。已查到218元2—3人牛扒套餐，比原餐费预算高18元；166元牛扒优享套餐未注明人数，不能直接当双人价。具体菜品、茶位、服务费、座位和生日布置仍需按套餐核对，海景座位未确认。';
  p.listedTotal=218;p.reference=null;p.dishes=['牛扒优享套餐（人数另核）','2—3人超值牛扒套餐'];
  p.otherOffer='50元代金券售价45元，限用4张、指定商品可用；不假定能与套餐叠加。';
  p.terms='11月29日点评唐家店页面：标题“168【尝鲜套餐】牛扒优享套餐”旁显示售价166元，未注明人数；另一档218元明确为2—3人超值牛扒套餐。两档套餐需分别核对菜品、茶位、服务费、生日布置和12月3日可用性；不能将166元认定为已确认的双人含附加费总价。生日布置出现在用户评价标签中，不代表本次订单免费提供。美团仍未找到可确认属于本店的入口，保留未核实状态。';
  p.platformLinks={...p.platformLinks,dianping:{url:sweetPage,kind:'store',checkedOn}};
  const shared={currency:'CNY',url:sweetPage,checkedOn,source:'大众点评公开门店页',priceScope:'public_snapshot',deliveryIncluded:false};
  p.publicOffers=[
   {...shared,id:'dp-sweet-166',title:'牛扒优享套餐（标题168，页面售价166）',amount:166,kind:'package',serves:'人数另核',photo:sweetPhotos[0].src,terms:'页面未注明人数，不能直接当成双人正餐总价；菜品、附加费、预约和使用日期另核。'},
   {...shared,id:'dp-sweet-218',title:'品质2—3人超值牛扒套餐',amount:218,kind:'two_people',serves:'2—3人',photo:sweetPhotos[1].src,terms:'比200元餐费预算高18元；茶位、服务费、生日布置和12月3日可用性另核。'}
  ];
  SOURCES['dp-v184-sweet']={title:'甜心唐家店 · 点评套餐与图片（2026.11.29核对）',url:sweetPage};p.source=[...new Set([...(p.source||[]),'dp-v184-sweet'])];
 });
 const woodStores=[
  {id:'wood-t',name:'黄大妈超级木桶饭（唐家湾店）',url:'https://meishi.meituan.com/i/poi/502578096?poiIdEncrypt=qB4r13787aa209b09cea66b025935f7a711afcbe64359ae9791ea0c22835ad7675928c3b46ad9ba0b5bc332c683f12fe306dfe07vxu5'},
  {id:'wood-n',name:'黄大妈超级木桶饭（南屏店）',url:'https://meishi.meituan.com/i/poi/1188518346?poiIdEncrypt=qB4r177970af0bb994e064a537935c716b0ee8e63d7690a06106e1ce2a76ee7e798f8d2f49edd8a2b8b73625236509e42666b45860vxu5'}
 ];
 for(const store of woodStores)all(store.id,p=>{
  p.platformLinks={...p.platformLinks,meituan:{url:store.url,kind:'store',checkedOn,status:'detail_unavailable',note:'已在美团搜索结果匹配本店名称与商圈；网页版门店详情当前加载失败，套餐价尚未取得。'}};
  const key='mt-v184-'+store.id;SOURCES[key]={title:store.name+' · 美团搜索结果中的本店入口；详情页暂无法加载',url:store.url};p.source=[...new Set([...(Array.isArray(p.source)?p.source:[]),key])];
 });
 root.PlannerPublicSources184={checkedOn,woodStores,newPhotos:[...wellePhotos,...sweetPhotos]};
})(globalThis);
