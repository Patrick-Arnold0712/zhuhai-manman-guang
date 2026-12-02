/* Research snapshot: 2026-11-23. Null prices are intentional, never zero-price claims. */
const SOURCES={
 teaPhoto:{title:'携程｜唐家茶果店图集及坐标',url:'https://tw.trip.com/restaurant/china/zhuhai/detail/restaurant-36360030/'},
 tangjia:{title:'珠海高新区｜寻味唐家（2024-12-02）',url:'https://static.nfnews.com/content/202412/02/c10301967.html'},
 shortlist:{title:'高新区商务文旅局｜名小吃拟入选公示（2025）',url:'https://www.zhuhai-hitech.gov.cn/zhgxtzzx/gkmlpt/content/3/3840/post_3840279.html'},
 rice:{title:'OpenRice｜唐家湾门店与参考套餐',url:'https://www.openrice.com.cn/zh-cn/zhuhai/restaurants?districtId=18204'},
 ly:{title:'OpenRice｜荔银各分店资料',url:'https://www.openrice.com/zh-cn/zhuhai/restaurants?chainId=10055435'},
 cheap:{title:'2016年早餐报道｜仅作旧店线索',url:'https://www.sohu.com/a/110543306_409206'},
 wood:{title:'OpenRice｜黄大妈分店资料',url:'https://www.openrice.com/zh/zhuhai/restaurants?chainId=10055420'},
 oyster:{title:'携程｜新佳濠桂花路店',url:'https://tw.trip.com/restaurant/china/zhuhai/detail/xin-jia-hao-hengqin-oyster-hot-pot-guihua-road-branch-78881045/'},
 oyster2:{title:'OpenRice｜桂花南路门店（地址与携程有出入）',url:'https://www.openrice.com/zh-cn/zhuhai/r-%E6%96%B0%E4%BD%B3%E6%BF%A0%E7%94%9F%E8%9A%9D%E7%81%AB%E9%94%85%E6%B5%B7%E9%B2%9C%E5%88%BA%E8%BA%AB-%E6%8B%B1%E5%8C%97-%E7%B2%A4%E8%8F%9C-%E5%B9%BF%E4%B8%9C-%E7%81%AB%E9%94%85-r8208584'},
 heji:{title:'2025年自费探店｜单菜旧报价',url:'https://www.youtube.com/watch?v=hM9-EEKdfRA'},
 garden:{title:'高新区｜共乐园免费开放资料（2023）',url:'https://www.zhuhai-hitech.gov.cn/gxxw/mtkt/content/mpost_3611095.html'},
 garden2:{title:'携程｜共乐园地址、开放时间',url:'https://you.ctrip.com/sight/zhuhai27/140623.html'},
 campus:{title:'中山大学｜公众预约参观说明（2023）',url:'https://www.sysu.edu.cn/news/info/1881/1068431.htm'},
 beach:{title:'高新区｜沙滩位置与配套（2024）',url:'https://www.zhuhai-hitech.gov.cn/attachment/0/374/374873/3664518.pdf'},
 oldtown:{title:'珠海高新区｜古镇更新与文化场所（2025）',url:'https://static.nfnews.com/content/202501/09/c10419245.html?enterColumnId=87'},
 beishan:{title:'高德地图｜北山大院',url:'https://www.amap.com/place/B0FFK632FT'},
 expo:{title:'AIE官网｜2026展期与观众日',url:'https://www.aie-expo.com/'},
 expohours:{title:'AIE｜2026-11-19参观指引',url:'https://www.aie-expo.com/news/yi-zheng-tong-xing-shuang-cheng-kan-zhan-2-0-2-6-a-i-e-dian-zi-zhan-can-guan-zhi-yin-lai-le'},
 cec:{title:'会展中心｜官方交通资料',url:'https://www.zhuhaicec.com/list/23.html'},
 foodcec:{title:'携程｜会展周边餐饮',url:'https://gs.ctrip.com/html5/you/foods/poiAround/27/22509921-57188221-food.html'},
 cake:{title:'OpenRice｜采蝶轩金鼎店',url:'https://www.openrice.com.cn/zh/zhuhai/r-%E9%87%87%E8%9D%B6%E8%BB%92-%E5%94%90%E5%AE%B6%E7%81%A3-%E9%BA%B5%E5%8C%85-%E8%A5%BF%E9%A4%85-r8237765'},
 hotel:{title:'携程｜漾阁龙岗街5号',url:'https://hotels.ctrip.com/hotels/123697504.html'}
};
const ANCHORS=[
 {id:'hotel',name:'漾阁民宿',short:'民宿附近',address:'珠海市唐家湾镇龙岗街5号',zone:'tangjia',query:'珠海市唐家湾镇龙岗街5号',lat:22.3602077,lon:113.5909012,coordSource:'携程门牌BD09坐标转换为WGS84，约数',note:'酒店门牌已确认；你已确认店家同意12月3日12:00入住、12月5日14:00退房。'},
 {id:'cec',name:'珠海国际会展中心',short:'会展中心',address:'珠海市香洲区银湾路1663号',zone:'cec',lat:22.1768588,lon:113.5180917,coordSource:'OpenStreetMap／Nominatim，会展中心POI中心',note:'十字门片区。不是金湾机场旁的珠海国际航展中心。'},
 {id:'nanping',name:'南屏／北山',short:'南屏北山',address:'珠海市南屏镇北山村',zone:'nanping',query:'珠海 北山村',note:'谜后南屏店的精确门牌尚未查实；此按钮定位北山片区，不能当作谜后店址。'},
 {id:'campus',name:'中山大学珠海校区',short:'中大校区',address:'珠海市唐家湾大学路2号',zone:'tangjia',lat:22.3510080,lon:113.5864644,coordSource:'OpenStreetMap／Nominatim，校园POI中心，不是校门',note:'公众预约指定南门。此坐标是校园中心，导航请用“中山大学珠海校区南门”。'},
 {id:'north',name:'珠海北站',short:'珠海北站',address:'珠海北站',zone:'north',lat:22.4007689,lon:113.5475090,coordSource:'OpenStreetMap／Nominatim，车站POI',note:'返程终点是珠海北站，与珠海站、唐家湾站不同。'},
 {id:'jida',name:'爱情邮局／吉大',short:'吉大海边',address:'珠海市情侣中路爱情邮局',zone:'jida',query:'珠海 爱情邮局',note:'作为备选逛吃片区，第三张图仅提供美食线索。'}
];
const PLACES=[
 {id:'tea',lat:22.3620950,lon:113.5862995,coordNote:'携程GCJ02转WGS84，约数',name:'唐家茶果店',type:'food',zone:'tangjia',address:'唐家古镇山房路209号',dishes:['手工茶果','萝兜粽','叶仔'],image:'images/tea.jpg',imageNote:'该店菜角图｜携程餐饮页',source:['tangjia','shortlist','teaPhoto'],price:null,priceText:'现价待核',meal:'小吃／早餐补充',mild:2,tags:['本地特色','非遗小吃'],modes:['couple','family','friends'],phone:'13672662357',desc:'优先尝本地茶果；当天品种、单价与营业状态要再确认。小吃不能自动算作两人的完整正餐。',order:'先问粽子／咸茶果单价，按两人合计20元封顶点；若分量不够，不把它列成正餐。'},
 {id:'ly',name:'荔银肠粉·唐家古镇店',type:'food',zone:'tangjia',address:'山房路唐家古镇校产房03商铺',dishes:['荔湾艇仔粥','肠粉'],source:['ly'],price:null,priceText:'两人点单待核',meal:'早餐／简餐',mild:2,tags:['广式粥粉','待核价'],modes:['family','couple'],desc:'有该店地址资料。其他分店的19.8元券不能套用到本店。',order:'两份基础肠粉或粥粉，先看现行菜单能否每份≤10元；不加辣椒酱。'},
 {id:'xd',name:'新叠利面店·旧店线索',type:'food',zone:'tangjia',address:'旧资料：原唐家中学门口侧，具体门牌待核',dishes:['鲜虾云吞面','牛腩面'],source:['cheap'],price:null,priceText:'2016旧价不采用',meal:'早餐',mild:2,tags:['老店线索','位置待核'],modes:['family'],desc:'报道曾写早餐较早售完，但资料较旧，现址、营业与菜单均未查实，不能保证仍营业。',order:'只在顺路时核实，不为这条未核准线索专程打车。'},
 {id:'wood-t',name:'黄大妈木桶饭·唐家湾店',type:'food',zone:'tangjia',address:'唐家湾镇唐淇路正新鸡排对面',dishes:['木桶饭','现场选不辣菜'],source:['wood'],price:null,priceText:'现行单价待核',meal:'日常正餐候选',mild:1,tags:['快餐备选','需确认不辣'],modes:['friends','family'],desc:'门店资料可查；“40元以下”价格档并不等于每人10元。',order:'问有没有10元以内的非辣套餐。没有就换店，不默认炒菜可以完全去辣。'},
 {id:'mingda',name:'明达茶餐厅',type:'food',zone:'tangjia',address:'唐家古镇山房路96号1层',dishes:['牛腩面','粤式茶点'],source:['tangjia'],price:null,priceText:'现价待核',meal:'早餐／面食候选',mild:2,tags:['粤式口味','古镇顺路'],modes:['family','couple'],phone:'07563666083',desc:'古镇内可顺路比较菜单的一站；茶位、小食及饮品另计时容易超预算。',order:'只核对两份主食总价，不以茶点拼盘代替两人正餐。'},
 {id:'ginger',name:'展记猪脚姜',type:'food',zone:'tangjia',address:'唐家古镇山房路188号',dishes:['猪脚姜'],source:['tangjia'],price:null,priceText:'份量与现价待核',meal:'特色小吃',mild:1,tags:['姜醋味','姜味可能刺激'],modes:['couple','family'],phone:'19928044428',desc:'想尝广东姜醋风味可考虑；即使不放辣椒，姜味也可能辛。',order:'先确认你能接受姜味，再买小份；不列入必吃。'},
 {id:'yu',image:'images/yu.jpg',imageNote:'该店图片｜OpenRice；具体菜品以店内菜单为准',name:'渔村渔记大排档',type:'food',zone:'tangjia',address:'唐家古镇山房路39号铺',dishes:['草本生蚝走地鸡煲','干炒牛河'],source:['rice'],price:null,priceText:'生蚝3—4人餐参考¥298',meal:'生蚝晚餐候选',mild:2,tags:['生蚝','离民宿片区近'],modes:['friends','family','couple'],desc:'公开页面298元套餐超出你们晚餐预算。需要问150—200元能否单点小份；不能把148元鸡煲套餐当成含生蚝。',order:'询价：清汤小锅＋生蚝＋主食，两人总价含锅底、茶位、米饭≤200元；无合适点法就不选。'},
 {id:'heji',name:'和记菜馆',type:'food',zone:'tangjia',address:'唐家古街山房路龙庆山村34号',dishes:['柴火焖鸭','瓦缸烧鸡'],source:['heji'],price:null,priceText:'旧参考：半只鸭¥68',meal:'大餐替代，不含生蚝',mild:2,tags:['唐家农家菜','非生蚝主打'],modes:['family','friends'],desc:'2025年自费探店列半只焖鸭68、整只烧鸡88、米饭3元；仅供对比，现价和余量待核。',order:'预算可控的本地菜备选。若生蚝是必需，不把它替代成生蚝店。'},
 {id:'xjh',lat:22.2238367,lon:113.5443594,coordNote:'携程GCJ02转WGS84，约数',name:'新佳濠·桂花路店',type:'food',zone:'gongbei',address:'携程：桂花南路48号；另一平台：30号铺，门牌需核',dishes:['横琴生蚝','清远鸡','响铃卷'],image:'images/oyster.jpg',imageNote:'该店横琴生蚝图片｜携程餐饮页',source:['oyster','oyster2'],price:null,priceText:'两人总价待核',meal:'生蚝晚餐远程备选',mild:2,tags:['生蚝','跨区车费另算'],modes:['friends','couple'],desc:'来自你第三张图的品牌线索。平台门牌与价格档有出入；在拱北片区，周四若往返唐家需考虑车费。',order:'只在确认两人套餐≤200元且愿意跨区时考虑；清汤、不加辣，生蚝煮熟。'},
 {id:'wood-n',name:'黄大妈木桶饭·南屏',type:'food',zone:'nanping',address:'环屏路三街1号1楼A1商铺（美宜佳对面）',dishes:['木桶饭','询问非辣菜'],source:['wood'],price:null,priceText:'单价与两人总价待核',meal:'看展后简餐候选',mild:1,tags:['南屏快餐','待核价'],modes:['friends','family'],desc:'可在南屏购物时顺路比较，未查到能保证两人20元的现行组合。',order:'先问单份价格及辣度，再决定，不专程打车。'},
 {id:'bk',name:'汉堡王·十字门华发商都',type:'food',zone:'cec',address:'十字门华发商都，具体铺号以导航为准',dishes:['非辣汉堡（核对口味）'],source:['foodcec'],price:null,priceText:'平台人均参考¥29，超日常预算',meal:'会展附近应急',mild:1,tags:['应急','非本地特色'],modes:['friends'],desc:'仅作为会展附近应急选项；不把单个低价汉堡券当成两人完整正餐。',order:'预算20元内若无足量组合，明确显示无匹配。'},
 {id:'cake-j',name:'采蝶轩·金鼎店',type:'cake',zone:'north',address:'唐家湾金锋中路196号实记百货侧',dishes:['蛋糕','页面有榴莲千层，芒果款待确认'],source:['cake'],price:null,priceText:'一磅芒果款＋配送待报价',meal:'蛋糕询价候选',mild:2,tags:['需核实芒果千层','未确认送达'],modes:['couple','family','friends'],phone:'07563381080',desc:'可查到蛋糕门店，但未核实一磅芒果千层及到民宿配送。不可当成已经落实的订单。',order:'请报：一磅芒果千层，12月3日晚送龙岗街5号，含配送≤200元。问净重、奶油类型、到达时段及冷藏。'},
 {id:'town',name:'唐家古镇·山房路',type:'play',zone:'tangjia',address:'珠海市唐家湾镇山房路历史街区',dishes:['古巷散步','老建筑拍照'],source:['oldtown'],price:0,priceText:'街区散步无需门票',meal:'建议45—90分钟',mild:2,tags:['情侣散步','就近填空'],modes:['couple','family','friends'],desc:'11点抵达后先寄存、吃饭，入住前只安排短段古街。消费型店铺与独立场馆另计。'},
 {id:'garden',lat:22.3656070,lon:113.5853684,coordNote:'OpenStreetMap园区中心',image:'images/garden.jpg',imageNote:'共乐园景观图｜携程，图片非实时',name:'共乐园',type:'play',zone:'tangjia',address:'唐家湾镇山房路234号',dishes:['园林古树','安静散步'],source:['garden','garden2'],price:0,priceText:'免费开放；当日状态再核',meal:'建议60—90分钟',mild:2,tags:['家人休闲','古镇串联'],modes:['family','couple'],desc:'公开资料为免费园林，平台时间08:30—18:00。下午可与古镇二选一，不必塞满。'},
 {id:'beach',name:'唐家湾沙滩／情侣北路',type:'play',zone:'tangjia',address:'港湾大道交情侣北路，中山大学东侧',dishes:['海边散步','合照'],source:['beach'],price:0,priceText:'散步预算¥0；租借另付',meal:'建议45—60分钟',mild:2,tags:['情侣合照','天气适宜时'],modes:['couple','friends','family'],desc:'适合作为中大预约失败的备选。12月以看海散步为主，海风大或下雨改古镇。'},
 {id:'white',name:'白沙滩公园',type:'play',zone:'tangjia',address:'情侣北路白沙滩公园内',dishes:['看海','沙滩散步'],source:['beach'],price:0,priceText:'公共沙滩；租借另计',meal:'建议45—60分钟',mild:2,tags:['轻松看海','与唐家湾沙滩选一'],modes:['couple','friends'],desc:'不用把两个沙滩都打卡。按当天风力、地图车费和返程时间选一个。'},
 {id:'uni',name:'中山大学珠海校区',type:'play',zone:'tangjia',address:'大学路2号；公众预约从南门步行入校',dishes:['校园漫步','红砖建筑'],source:['campus'],price:0,priceText:'参观不收费；须预约成功',meal:'建议60—90分钟',mild:2,tags:['预约后启用','12月5日备选'],modes:['couple','family'],lat:22.351008,lon:113.5864644,coordNote:'OSM校园中心',desc:'官方2023年说明：周末、法定节假日可预约，提前7日；下午14:30—17:00。2026年12月5日名额、时段以中大逸码通行为准；不默认食堂对游客开放。'},
 {id:'beishan',name:'北山村／北山大院周边',type:'play',zone:'nanping',address:'南屏镇北山村，杨氏大宗祠周边',dishes:['古村外街','文艺小店'],source:['beishan'],price:0,priceText:'外街散步预算¥0；店内另计',meal:'建议45—60分钟',mild:2,tags:['朋友逛街','看展后可选'],modes:['friends','couple','family'],desc:'谜后店址核实后，若与此顺路再加入。购物、餐饮和场馆消费另计。'},
 {id:'cec-p',name:'十字门会展周边',type:'play',zone:'cec',address:'珠海国际会展中心银湾路1663号周边',dishes:['滨水散步','展后休息'],source:['cec'],price:0,priceText:'公共区域散步预算¥0',meal:'建议20—30分钟',mild:2,tags:['看展后放松','不增加跨区打车'],modes:['couple','friends'],lat:22.1768588,lon:113.5180917,coordNote:'OSM会展POI中心',desc:'只走开放公共区域；展馆活动区须凭相应证件。不要把会展周边等同于已获入场资格。'}
];
