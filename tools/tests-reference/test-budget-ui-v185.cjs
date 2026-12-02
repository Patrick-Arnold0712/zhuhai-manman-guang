const fs=require('fs');
let setup=fs.readFileSync(__dirname+'/test-trip-v193.cjs','utf8');
setup=setup.slice(0,setup.indexOf('let old='));
setup+=String.raw`
let s=M.fresh();
const prefs={categories:[],spice:'any',budget:20};
const set=p=>{s=M.vote(s,s.actor,'preference:lunch3',JSON.stringify(p));};
const rank=rows=>Array.from(ctx.PlannerTaste.rank(s,'lunch3',rows),p=>p.id);
const pair={id:'verified-pair',type:'food',name:'双人简餐',reference:18};
const exact={id:'exact-pair',type:'food',name:'双人餐',listedTotal:20};
const costly={id:'over-budget',type:'food',name:'双人火锅',reference:111};
const missing={id:'no-price',type:'food',name:'未核价'};
const map={id:'map-expensive',type:'food',name:'地图火锅',cost:65,price:null,liveNearby:true,priceText:'人均65，两人130'};
const dish={id:'one-dish',type:'food',name:'1元加购',publicOffers:[{amount:1,kind:'dish'}]};
const rows=[costly,missing,map,pair,exact,dish];
set(prefs);assert.deepEqual(rank(rows),['verified-pair','exact-pair']);
const cheapMap={...map,id:'map-cheap',cost:8,priceText:'地图人均8；两人约16，非成交价'};
assert.equal(D.reference(cheapMap,s),16);assert(rank([...rows,cheapMap]).includes(cheapMap.id));
s.quotes[map.id]={amount:19};assert(rank(rows).includes(map.id));delete s.quotes[map.id];
set({...prefs,budget:9999});assert.equal(rank(rows).length,6);
set({...prefs,budget:9999,budgetCustom:true});assert.deepEqual(rank(rows),['over-budget','map-expensive','verified-pair','exact-pair']);
set({...prefs,categories:['oysters']});assert.equal(rank(rows).length,0);
set(prefs);let checked=0;
for(const g of ['lunch3','breakfast4','lunch4','breakfast5','lunch5','birthday','supper3','milktea3']){
 s=M.vote(s,s.actor,'preference:'+g,JSON.stringify(prefs));
 for(const p of ctx.PlannerTaste.rank(s,g,D.options(g,s))){assert(Number.isFinite(D.reference(p,s))&&D.reference(p,s)<=20);checked++;}
}
console.log(JSON.stringify({pass:true,hardPairBudget:true,unknownAndSingleDishesExcluded:true,unlimitedExplicit:true,allBudgetResultsChecked:checked}));
`;
eval(setup);
