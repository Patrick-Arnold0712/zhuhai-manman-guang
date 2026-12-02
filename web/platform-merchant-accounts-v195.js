(function(root){'use strict';
 const checkedOn='2026-11-30';
 // Public merchant profiles checked in the platform UI. No login/access tokens.
 // Match a branch ID, never spread an account to other shops of the same brand.
 const rows=[
  {ids:['birthday-sweet'],platform:'douyin',url:'https://www.douyin.com/user/MS4wLjABAAAA_UZWLsY3utacKmmQdKeMZcnNXnOjplmhhCJ6ZZhKz9Q',name:'S1997甜心西餐(唐家店)官方号',evidence:'抖音商家认证；简介写明珠海高新区唐家湾镇唐人街3栋201，与此分店一致。',note:'唐家店商家主页；主页可看商家发布的菜品、布置和团购介绍，实际可买套餐以平台为准。'},
  {ids:['birthday-sweet'],platform:'xiaohongshu',url:'https://www.xiaohongshu.com/user/profile/6650413e000000000d0272c4',name:'S19987甜心西餐(唐家店)',evidence:'账号名明确唐家店、地区珠海；自发甜心餐品和免费浪漫布置介绍。平台名称中的S19987按原页保留。',note:'唐家店商家内容主页；可看餐品与布置介绍，不是套餐支付页。'},
  {amapId:'B0JUXHX2G9',platform:'xiaohongshu',url:'https://www.xiaohongshu.com/user/profile/66207a6a0000000003031819',name:'里茶café（唐家古镇店）',evidence:'简介地址珠海高新区唐家古镇边山直街28号，与门店一致。',note:'唐家古镇店商家主页，可看院子、茶咖与店内动态。'},
  {amapId:'B0MDS7HR99',platform:'xiaohongshu',url:'https://www.xiaohongshu.com/user/profile/5ea11b65000000000100b99c',name:'MZ抹茶🍵',evidence:'同名店主账号，自发“开一家小店”“唐家也有抹茶冰淇淋”“在唐家古镇卖四果甜汤”等经营内容，地区与店铺一致。',note:'MZ抹茶商家内容主页；门牌与营业信息仍以对应点评店页和商家最新答复为准。'},
  {amapId:'B0M1JMQI8E',platform:'xiaohongshu',url:'https://www.xiaohongshu.com/user/profile/6a747a440000000013021800',name:'山奈茶咖-Max',evidence:'店主试营业笔记写明珠海高新区情侣北路金银湾公园格力海岸公园10号店，与高德地点一致。',note:'本店商家主页；可看开店动态与环境。不是团购购买页。'},
  {amapId:'B0MRXON1GB',platform:'douyin',url:'https://www.douyin.com/user/MS4wLjABAAAAn7knfuI-yj5qtQ19aJJx0TrVmTwkVBr224yiMYlkkoIhTAbvx4R9FtKzDqlKciDa',name:'大杨•鲜货烧烤【唐家湾旗舰店】',evidence:'账号名为唐家湾旗舰店，简介地址珠海高新区唐家湾古镇时光广场门口，与此门店位置匹配；排除了十字门与吉大分店账号。',note:'唐家湾旗舰店商家主页；同品牌其他分店不共用本入口。'},
  {ids:['cake-muxiaojie-tangjia'],amapId:'B0I0PA1Z3J',platform:'douyin',url:'https://www.douyin.com/user/MS4wLjABAAAAbOfgJbWqc96PdryhnjqTKXokqT16hH6VjkLOovTI2jI',name:'木小姐烘焙',evidence:'简介“珠海唐家湾木小姐烘培工作室”；店主发布木小姐甜品、珠海唐家芒果芋泥千层与蛋糕制作内容。',note:'唐家湾木小姐商家内容主页；可看千层制作，规格、动物奶油和配送需在对应店铺确认。'},
  {ids:['birthday-so-bistro'],amapId:'B0M1KSR0G2',platform:'xiaohongshu',url:'https://www.xiaohongshu.com/user/profile/6a47c643000000000f03bc01',name:'So.Bistro',evidence:'简介地址“珠海·高新区·唐人街104号”，发布唐家湾新店与自营餐品，与唐人街5栋104对应。',note:'唐家SO餐厅商家主页；可看环境、餐品与新店动态，购买请用已核对的美团套餐页。'}
 ];
 function apply(p){if(!p)return p;if(p.amapId==='B0MRXON1GB')p.oysterCooking='hotpot';for(const row of rows){if(!(row.amapId&&p.amapId===row.amapId||row.ids?.includes(p.id)))continue;p.platformLinks={...p.platformLinks,[row.platform]:{url:row.url,kind:'merchant_account',status:'verified',branchMatched:true,checkedOn,note:row.note,accountName:row.name,evidence:row.evidence}};}return p;}
 const prior=root.PlannerVenueEvidence;
 // Keep a verified late-night venue available even before live nearby results.
 if(!PLACES.some(p=>p.amapId==='B0MRXON1GB')){
  const p={id:'amap:B0MRXON1GB',amapId:'B0MRXON1GB',name:'东北油边王·大杨鲜货烧烤(唐家店)',type:'food',zone:'tangjia',address:'珠海市香洲区唐家山房路10号（唐家古镇时光广场）',lat:22.357375,lon:113.595725,coord_type:'gcj02',coordinate_verified:true,coordSource:'高德精确分店及道路规划记录，2026.11.29',tags:['烧烤','生蚝','鸡煲','宵夜'],modes:['couple','friends','family'],source:['dp-dayang-195','mt-dayang-195']};
  prior?.apply(p);apply(p);PLACES.push(p);
  SOURCES['dp-dayang-195']={title:'大杨鲜货烧烤唐家店：分店、菜品与团购',url:'https://www.dianping.com/shop/G2QhTPs03SCHqaj3'};
  SOURCES['mt-dayang-195']={title:'美团128元生蚝鸡双人餐：已核对唐家店适用',url:'https://meishi.meituan.com/meishi/deal/index.html?isItoH5=true&did=1655556857'};
 }
 const seen=new Set();for(const p of [...PLACES,...BIRTHDAY_OPTIONS,...CAKE_OPTIONS]){if(!seen.has(p)){seen.add(p);apply(p);}}
 root.PlannerVenueEvidence={...prior,apply(p){prior?.apply(p);return apply(p);}};
 root.PlannerMerchantAccounts195={rows,apply,checkedOn};
})(globalThis);
