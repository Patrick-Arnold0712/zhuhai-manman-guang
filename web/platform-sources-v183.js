(function(root){'use strict';
 const checkedOn='2026-11-28';
 const updates=[
  {id:'cake-xfxb-official',url:'https://meishi.meituan.com/meishi/deal/index.html?isItoH5=true&did=701903875',
   applicableUrl:'https://awp.meituan.com/dfe/food-brand-list-v2/web/index.html?dealId=701903875&poiId=179293239&source=deal&channel=#/',
   change:{name:'幸福西饼 · 珠海配送',address:'线上配送（珠海适用门店已核对；由平台按收货地址匹配）',
    priceText:'美团8英寸动物奶油芒果／榴芒千层¥149.9；核对账号补贴后显示¥106.9，优惠资格及含运总价以本人下单为准',
    summary:'现有芒果千层可比较；8英寸比两人小整只需求大',
    dishes:['8英寸芒果千层','8英寸榴芒双拼千层（二选一）'],
    desc:'美团适用列表已核对到珠海店和唐家湾店。款式为8英寸动物奶油千层二选一，只支持配送、不支持自提；不是已确认含运的两人小份报价。',
    terms:'11月28日核对美团：搜索价149.9元，详情页显示商家补贴43元后106.9元；不保证两个账号都享受此优惠。适用列表有珠海店（翠珠路13号G29）和唐家湾店（星辰路137号）。仅限配送、提前2小时预约，12月3日龙岗街5号是否可送、配送费和可选时段仍须在平台按地址核实。8英寸偏大，正常甜度未单独确认。款式写“无生日配件”，规则另写可咨询蜡烛刀叉，存在表述差异，生日配件需向商家确认。冷藏0—4°C。',
    tags:['芒果千层','动物奶油','8英寸偏大','配送费另核']},
   applicableStores:[{name:'幸福西饼生日蛋糕·下午茶（珠海店）',address:'前山翠珠工业园区翠珠路13号G29',hours:'08:00—20:00'},{name:'幸福西饼生日蛋糕·下午茶（唐家湾店）',address:'唐家湾镇星辰路137号商铺',hours:'08:00—20:00'}],
   offer:{id:'mt-xfxb-701903875',title:'8英寸动物奶油芒果／榴芒双拼千层二选一',amount:149.9,discountPrice:106.9,discountCondition:'含商家补贴43元，是否享受以各自账号结算为准',kind:'cake',serves:'8英寸整蛋糕',deliveryMode:'delivery_only',terms:'仅限配送，提前2小时预约；珠海店、唐家湾店在适用列表。8英寸偏大，送龙岗街5号的范围、时段和运费另核；生日配件表述不一致，需商家确认。'}},
  {id:'cake-welle-yangming',url:'https://meishi.meituan.com/meishi/deal/index.html?isItoH5=true&did=1613679071',
   applicableUrl:'https://awp.meituan.com/dfe/food-brand-list-v2/web/index.html?dealId=1613679071&poiId=1188418764&source=deal&channel=#/',
   change:{priceText:'美团5英寸动物奶油鲜芒蛋糕三选一¥169；仅限到店自提，不提供配送',
    summary:'小整只芒果蛋糕备选；不是千层，仅支持自提',hours:'美团扬名广场店10:00—22:00',
    dishes:['满满鲜芒5寸','鲜芒焙茶米乳5寸','斑斓厚芒百香果5寸（三选一）'],
    desc:'169元为5英寸动物奶油鲜芒蛋糕三选一，扬名广场店已在美团适用门店列表确认。它不是芒果千层，且平台规则明确不配送，需要比较顺路自提或另外安排取送。',
    terms:'11月28日美团核对169元、5英寸动物奶油蛋糕三选一，扬名广场店地址凤凰南路1066号二期负一层B1075，营业10:00—22:00。提前1天预订，购买后7天有效；仅限到店自提，不提供配送。不能写成送民宿169元。规则中另有通用“6英寸直径约15cm”说明，与5英寸商品标题不同，具体尺寸以购买款式及门店确认。正常甜度与生日配件另核。',
    tags:['芒果蛋糕','动物奶油','不是千层','仅到店自提']},
   applicableStores:[{name:'welle味蕾（扬名广场店）',address:'凤凰南路1066号扬名广场二期负一层B1075号商铺',hours:'10:00—22:00'}],
   offer:{id:'mt-welle-1613679071',title:'夏日鲜芒 · 5英寸动物奶油蛋糕三选一',amount:169,kind:'cake',serves:'5英寸整蛋糕',deliveryMode:'pickup_only',terms:'扬名广场店适用，需提前1天预订；仅限到店自提，不提供配送。三种鲜芒蛋糕可选，不是千层。购买后7天有效，12月3日具体库存及预约以门店为准。'}}
 ];
 const D=root.PlannerDomain,pools=[PLACES,BIRTHDAY_OPTIONS,CAKE_OPTIONS,...D.groups.filter(g=>!['train','food'].includes(g.kind)).map(g=>D.options(g.id))];
 for(const update of updates){
  const key='mt-v183-'+update.id;
  SOURCES[key]={title:'美团套餐及珠海适用门店 · '+checkedOn+'核对',url:update.url};
  SOURCES[key+'-stores']={title:'美团套餐适用门店列表（珠海分店已核对）',url:update.applicableUrl};
  const seen=new Set();
  for(const pool of pools)for(const p of pool){if(p.id!==update.id||seen.has(p))continue;seen.add(p);
   Object.assign(p,update.change);
   p.platformLinks={...p.platformLinks,meituan:{url:update.url,kind:'offer',checkedOn}};
   p.publicOffers=[{...update.offer,currency:'CNY',url:update.url,checkedOn,source:'美团搜索与团购详情页（登录后核对）',priceScope:'account_snapshot',deliveryIncluded:false,photo:null},...(p.publicOffers||[]).filter(x=>x.id!==update.offer.id)];
   p.source=[...new Set([...(Array.isArray(p.source)?p.source:[]),key,key+'-stores'])];
   p.meituanApplicableStores=update.applicableStores;
   p.merchantVerification='美团套餐及对应珠海适用分店已于2026.11.28核对；不是自动实时核价或已确认配送总价';
  }
 }
 root.PlannerMeituanSources183={checkedOn,updates};
})(globalThis);
