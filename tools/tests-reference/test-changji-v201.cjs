const fs=require('fs');let setup=fs.readFileSync(__dirname+'/test-trip-v193.cjs','utf8');setup=setup.slice(0,setup.indexOf('let old='));
setup+=String.raw`
vm.runInContext(fs.readFileSync(root+'platform-changji-v201.js','utf8'),ctx);
const p={id:'amap:B0HAF9ZEET',amapId:'B0HAF9ZEET',name:'昌记潮汕牛肉店(唐家店)',type:'food',liveNearby:true,cost:63,image:'keep-existing-photo.jpg'};
ctx.PlannerVenueEvidence.apply(p);ctx.PlannerVenueEvidence.apply(p);
assert.equal(p.image,'keep-existing-photo.jpg');assert.equal(p.id,'amap:B0HAF9ZEET');
assert.equal(P.merchantLink(p,'dianping').url,'https://www.dianping.com/shop/k5lHiTvOBN6r2GJ0');
assert(ctx.PlannerStoreEntries193.hasStore(p));assert(P.cardButtons(p).includes('本店主页'));
assert.equal(D.reference(p,M.fresh()),132);assert.match(p.priceText,/111.*188/);
assert.equal(p.publicOffers.length,1);assert.equal(p.publicOffers[0].amount,48);assert.match(p.publicOffers[0].terms,/不是双人套餐/);
let s=M.vote(M.fresh(),'me','preference:lunch3',JSON.stringify({categories:[],spice:'any',budget:20}));assert.equal(ctx.PlannerTaste.rank(s,'lunch3',[p]).length,0);
s=M.vote(s,'me','preference:lunch3',JSON.stringify({categories:[],spice:'any',budget:150}));assert.equal(ctx.PlannerTaste.rank(s,'lunch3',[p]).length,1);
console.log(JSON.stringify({pass:true,correctTangjiaBranch:true,realShopAndVoucher:true,screenshotPricesSeparate:true,voucherNotCountedAsPairMeal:true,existingPhotoAndSelectionPreserved:true}));
`;
eval(setup);
