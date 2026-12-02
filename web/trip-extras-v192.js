(function(root){'use strict';
 const official='https://www.venetianmacao.com/hotel/transportation.html';
 const conditions='赴澳证件、有效澳门签注和12月4日AIE澳门展区入场资格仍须落实；交通定案不代表已经获准入场。';
 const isDrink=p=>p.drinkOnly===true||/奶茶|茶饮|果茶|鲜奶茶|喜茶|茶百道|古茗|霸王茶姬|蜜雪冰城|沪上阿姨|益禾堂|奈雪的茶|一点点|CoCo都可|甜啦啦|柠季|茉莉奶白|茶理宜世/.test([p.name,p.category,...(p.dishes||[])].join(' '));
 const entries=[
  {id:'gongbei-taxi-out',title:'已定去程｜12:30打车去拱北，免费巴士到威尼斯人',outbound:'民宿提前准备叫车，12:30上车出发；拱北下车后步行通关；澳门关闸旅游巴士站乘威尼斯人免费穿梭巴士，西翼大堂下车后步行去AIE登记入口。',target_entry:'按15:40左右入馆预留，排队或路况变化会顺延。',priceText:'去程高德参考¥56／整车，两人合计；澳门接驳¥0，返程另选',condition:conditions+' 回程公交或打车仍可在“怎么去”里单独选择，不替你们定案。'},
  {id:'taxi-out-bus-back',title:'A．拱北：去程打车，回程K1',outbound:'民宿打车到拱北，澳门段免费穿梭巴士；回程K1往珠海北站方向，在唐家下车。',target_entry:'去程约2.5—3.5小时，含等车、通关及馆内步行。',priceText:'两人往返参考约¥58：打车56＋回程公交2，实际车价会变',condition:conditions},
  {id:'all-bus',title:'B．拱北：来回K1＋免费穿梭巴士',cost_cny_for_two_reference:4,outbound:'唐家站乘K1往拱北，过关后坐威尼斯人免费穿梭巴士；原路公交返回。',target_entry:'单程约3—4小时，12:30出门可能压缩观展时间。',priceText:'两人往返基础公交参考¥4，澳门接驳¥0',condition:conditions},
  {id:'taxi-both-shuttle',title:'C．拱北：珠海段来回打车，澳门段免费',outbound:'民宿与拱北之间来回打车，澳门关闸与威尼斯人之间来回坐免费穿梭巴士。',target_entry:'去程约2.5—3.5小时，实际按通关队列调整。',priceText:'两人往返参考约¥112，按去程56元翻倍估算',condition:conditions},
  {id:'hengqin-bus-shuttle',title:'D．横琴：公交换乘＋AIE免费接驳',outbound:'唐家K1到香洲总站附近，转K11往长隆方向，在横琴口岸东下车；过关后乘AIE免费接驳车。',target_entry:'单程约3—4.5小时；横琴过关后的车程约10—20分钟，候车另留。',priceText:'两人公交往返参考¥8；去程打车、回程公交的备用走法约¥114',condition:conditions,hours:'AIE展期接驳横琴澳门侧至会展C馆停车场约每30分钟一班；具体时刻按现场指引。返程K11在横琴口岸站往香洲方向，去回站点不同。'}
 ];
 TRIP_PLAN.dec4_transport_options=entries;
 SOURCES['gongbei-confirmed-route-192']={title:'威尼斯人官方免费穿梭巴士时刻及上落客点',url:official};
 root.PlannerTripExtras={isDrink,version:192,confirmedDeparture:'12:30',confirmedPort:'拱北口岸',sources:{hotel:'https://www.amap.com/place/B0K1DHCHNO',gongbei:'https://www.amap.com/place/B02F402F5M',shuttle:official,expo:'https://www.aie-expo.com/news/a-i-e-dian-zi-zhan-zhu-ao-shuang-cheng-guan-zhan-zhi-nan-ling-piao-jie-bo-ji-zhang-chou-da-jiang-yi-wen-su-tong'}};
})(globalThis);
