(function(root){'use strict';
 const providers={meituan:{name:'美团',home:'https://www.meituan.com/',domains:['meituan.com','meituan.net']},dianping:{name:'大众点评',home:'https://www.dianping.com/',domains:['dianping.com','dpurl.cn']},douyin:{name:'抖音',home:'https://www.douyin.com/',domains:['douyin.com','iesdouyin.com']},xiaohongshu:{name:'小红书',home:'https://www.xiaohongshu.com/',domains:['xiaohongshu.com','xhslink.com']},taobao:{name:'淘宝',home:'https://www.taobao.com/',domains:['taobao.com','tb.cn','tmall.com']},openrice:{name:'OpenRice 开饭喇',home:'https://www.openrice.com.cn/',domains:['openrice.com','openrice.com.cn']}};
 function parse(text){
  for(const match of String(text||'').slice(0,12000).matchAll(/https?:\/\/[^\s<>"'`]+/gi))try{
   const raw=match[0].replace(/[，。；、）)」』】》”’]+$/g,''),u=new URL(raw);if(u.username||u.password||u.port)continue;
   const host=u.hostname.toLowerCase(),entry=Object.entries(providers).find(([,p])=>p.domains.some(domain=>host===domain||host.endsWith('.'+domain)));if(!entry)continue;
   u.protocol='https:';return {url:u.href,platform:entry[1].name,platformId:entry[0]};
  }catch{}return null;
 }
 function platform(id){return providers[id]||null;}
 function deliveryPage(value){const p=parse(value);if(p?.platformId!=='meituan')return null;const u=new URL(p.url);if(u.hostname!=='h5.waimai.meituan.com'||u.pathname!=='/waimai/mindex/menu')return null;const shop=u.searchParams.get('mtShopId'),poi=u.searchParams.get('poi_id_str');if(!(/^[1-9]\d{2,20}$/.test(shop||'')||shop==='-100'&&/^[a-zA-Z0-9_-]{12,120}$/.test(poi||'')))return null;const clean=new URL(u.origin+u.pathname);clean.searchParams.set('mtShopId',shop);if(poi&&/^[a-zA-Z0-9_-]{12,120}$/.test(poi))clean.searchParams.set('poi_id_str',poi);return {...p,url:clean.href};}
 function directLink(value,id){
  const parsed=parse(value);if(!parsed||parsed.platformId!==id)return null;
  const u=new URL(parsed.url),path=u.pathname.replace(/\/+$/,'');
  // A platform homepage, login or search page is not a link to this merchant.
  if(!path||/\/(?:search|login|passport|discover|explore\/feed)(?:\/|$)/i.test(path))return null;
  if(id==='meituan'&&deliveryPage(value))return deliveryPage(value);
  const exact={meituan:/\/(?:poi|shop|deal)\/(?:[a-zA-Z0-9_-]+|index\.html)(?:\/|$)/,dianping:/\/(?:shop|shopshare|deal)\/[a-zA-Z0-9_-]+(?:\/|$)/,douyin:/\/(?:video|note|poi)\/[a-zA-Z0-9_-]+(?:\/|$)/,xiaohongshu:/\/(?:explore|discovery\/item)\/[a-zA-Z0-9_-]+(?:\/|$)/,taobao:/\/(?:item|detail)\.htm$/,openrice:/\/(?:r-[^/]+-r\d+|offer\/[^/]+-o\d+)(?:\/|$)/};
  const shortHost={meituan:/^(?:m|l)\.meituan\.com$/,dianping:/^(?:www\.)?dpurl\.cn$/,douyin:/^v\.douyin\.com$/,xiaohongshu:/^(?:www\.)?xhslink\.com$/,taobao:/^(?:e|m)\.tb\.cn$/};
  if(!exact[id]?.test(path)&&!shortHost[id]?.test(u.hostname))return null;
  if(id==='taobao'&&/\/(?:item|detail)\.htm$/.test(path)&&!/^\d+$/.test(u.searchParams.get('id')||''))return null;
  if(id==='meituan'&&/\/deal\/index\.html$/.test(path)&&!/^\d+$/.test(u.searchParams.get('did')||u.searchParams.get('dealId')||''))return null;
  return parsed;
 }
 function sourceUrls(p){
  const all=typeof SOURCES!=='undefined'?SOURCES:{},urls=new Set();
  function add(value){if(!value)return;if(Array.isArray(value)){if(value.length>8&&value.every(x=>typeof x==='string'&&x.length===1)&&/^https?:/.test(value.join('')))add(value.join(''));else{let fragment='';for(const x of value){if(typeof x==='string'&&x.length===1)fragment+=x;else{if(fragment){add(fragment);fragment='';}add(x);}}if(fragment)add(fragment);}return;}if(typeof value!=='string')return;const resolved=all[value]?.url||value;try{const u=new URL(resolved);if(u.protocol==='https:'&&!u.username&&!u.password&&!u.port)urls.add(u.href);}catch{}}
  add(p.source);add(p.sourceIds);add(p.sourcePage);add(p.offer);
  for(const photo of p.photos||[])add(photo.sourcePage);
  for(const offer of p.publicOffers||[])if(!['detail_unavailable','unverified','wrong_branch','broken'].includes(offer.status))add(offer.url);
  return [...urls];
 }
 const sourcesFor=sourceUrls;
 function linkKey(value){try{const u=new URL(value),path=decodeURIComponent(u.pathname);if(/(^|\.)meituan\.com$/.test(u.hostname)){const id=path.match(/\/deal\/(\d+)(?:\.html)?\/?$/)?.[1]||u.searchParams.get('did')||u.searchParams.get('dealId');if(id)return 'meituan:deal:'+id;}if(/(^|\.)openrice\.com(?:\.cn)?$/.test(u.hostname)){const id=path.match(/-(r\d+|o\d+)(?:\/|$)/)?.[1];if(id)return 'openrice:'+id;}if(/(^|\.)dianping\.com$/.test(u.hostname)){const id=path.match(/\/(shop|shopshare|deal)\/([a-zA-Z0-9_-]+)/);if(id)return 'dianping:'+id[1].replace('shopshare','shop')+':'+id[2];}u.hash='';return u.href;}catch{return String(value);}}
 // A social profile is a merchant entrance only after the exact business/branch
 // has been checked. Ordinary author profiles and source links stay excluded.
 function merchantAccountLink(value,id){const parsed=parse(value);if(!parsed||parsed.platformId!==id)return null;const u=new URL(parsed.url),pattern=id==='douyin'?/^\/user\/[a-zA-Z0-9_-]+\/?$/:id==='xiaohongshu'?/^\/user\/profile\/[a-f0-9]{24}\/?$/:null;if(!pattern?.test(u.pathname))return null;u.search='';u.hash='';return {...parsed,url:u.href};}
 function purchasePage(value){
  const p=parse(value);if(!p||!directLink(value,p.platformId))return null;const u=new URL(p.url);
  if(p.platformId==='meituan'&&(/\/deal\/\d+(?:\.html)?\/?$/.test(u.pathname)||/\/deal\/index\.html$/.test(u.pathname)&&/^\d+$/.test(u.searchParams.get('did')||u.searchParams.get('dealId')||'')))return p;
  if(p.platformId==='dianping'&&/\/deal\/[a-zA-Z0-9_-]+\/?$/.test(u.pathname))return p;
  if(p.platformId==='taobao'&&/\/(?:item|detail)\.htm$/.test(u.pathname))return p;
  return null;
 }
 function purchaseEntries(p,records=[]){const result=[],seen=new Set();for(const row of [...records,...(p.publicOffers||[]),{url:p.offer},...Object.values(p.platformLinks||{}).map(r=>typeof r==='string'?{url:r}:r)]){if(!row||['detail_unavailable','unverified','wrong_branch','broken'].includes(row.status))continue;const link=purchasePage(row.url),key=link&&linkKey(link.url);if(!link||seen.has(key))continue;seen.add(key);result.push({...row,...link});}return result;}
 function bookingEntries(p){const seen=new Set();return (p.publicOffers||[]).filter(row=>{if(['detail_unavailable','unverified','wrong_branch','broken'].includes(row.status)||!directLink(row.url,'openrice'))return false;const u=new URL(row.url),key=linkKey(row.url);if(!/\/offer\/[^/]+-o\d+\/?$/.test(u.pathname)||seen.has(key))return false;seen.add(key);return true;});}
 function bookingButtons(p){const rows=bookingEntries(p),safe=h?.E||(v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])));if(!rows.length)return '';return '<section class="booking-links" aria-label="本店订座优惠"><b>订座优惠</b><div class="platform-actions">'+rows.map(r=>'<a href="'+safe(r.url)+'" data-external target="_blank" rel="noopener noreferrer">开饭喇 · '+safe(r.kind==='discount'?'全单'+Math.round(r.discountRate*1000)/100+'折':Number.isFinite(r.amount)?'¥'+r.amount+'／'+(r.serves||'套餐'):r.title)+' · 查看订座条件</a>').join('')+'</div><small>订座优惠与预付团购不同；可用日期、时段及结账方式以页面为准。</small></section>';}
 function hasPurchase(p){return purchaseEntries(p).length>0;}
 function purchaseButtons(p,records=[]){const entries=purchaseEntries(p,records),safe=h?.E||(value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])));if(!entries.length)return '';return '<section class="purchase-links" aria-label="具体套餐购买页"><b>套餐购买页</b><div class="platform-actions">'+entries.map(row=>(row.title?'<small class="purchase-deal-name">'+safe(row.title)+'</small>':'')+'<a href="'+safe(row.url)+'" target="_blank" rel="noopener noreferrer" data-external>'+safe(row.platform+' · '+(Number.isFinite(row.amount)&&row.amount>0?'¥'+row.amount+'／'+(row.serves||'份')+' · ':'')+'打开购买页')+'</a>'+(row.applicableBranch?'<small class="purchase-branch-note">适用本店：'+safe(row.applicableBranch)+'。'+safe(row.branchSelectionNote||'')+'</small>':'')).join('')+'</div><small>价格为核价记录；可用日期、库存和最终支付金额以平台为准。</small></section>';}
 function merchantLink(p,id,records=[]){
  const saved=records.find(r=>directLink(r.url,id));if(saved)return {url:directLink(saved.url,id).url,kind:saved.kind==='reference'||id==='xiaohongshu'?'reference':'offer',saved:true};
  const record=p.platformLinks?.[id],input=typeof record==='string'?record:record?.url,checked=input&&directLink(input,id);
  if(['detail_unavailable','unverified','wrong_branch','broken'].includes(record?.status))return null;
  if(record?.kind==='merchant_account'){const account=record.status==='verified'&&record.branchMatched===true&&merchantAccountLink(input,id);return account?{url:account.url,kind:'merchant_account',checkedOn:record.checkedOn,status:record.status,note:record.note}:null;}
  if(checked?.platformId===id)return {url:checked.url,kind:record?.kind||'store',checkedOn:record?.checkedOn,status:record?.status,note:record?.note};
  for(const value of [p.offer,...sourcesFor(p)]){const found=directLink(value,id);if(found)return {url:found.url,kind:id==='xiaohongshu'||id==='douyin'&&/\/(?:video|note)\//.test(found.url)?'reference':/\/deal\//.test(found.url)?'offer':'store'};}
  return null;
 }
 function otherStores(p){const result=[],seen=new Set();for(const value of [p.sourcePage,...sourcesFor(p)])try{const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.port||seen.has(u.href))continue;let label='';
   if(/(^|\.)openrice\.com(?:\.cn)?$/.test(u.hostname)&&/\/r-[^/]+-r\d+/.test(u.pathname))label='开饭喇 · 这家店';
   else if(/(^|\.)(?:ctrip|trip)\.com$/.test(u.hostname)&&/(?:\/restaurant\/.+\/detail\/|\/food\/.+\/\d+-dianping\.html|\/foods\/fooddetail\/)/.test(u.pathname))label='携程 · 这家店';
   if(label&&!result.some(x=>x.label===label)){seen.add(u.href);result.push({url:u.href,label});}
  }catch{}if(p.amapId&&/^[a-zA-Z0-9]+$/.test(p.amapId))result.push({url:'https://www.amap.com/place/'+p.amapId,label:'高德 · 这家店的位置'});else if(p.name&&p.address)result.push({url:'https://uri.amap.com/search?keyword='+encodeURIComponent(p.name+' '+p.address)+'&city='+encodeURIComponent(/澳门|威尼斯人/.test(p.address)?'澳门':'珠海')+'&view=map',label:'高德 · 按店名和地址查找'});return result;}
 let h,mounted=false;
 function status(){try{return JSON.parse(root.Android?.platformStatus?.()||'{}');}catch{return {};}}
 function refresh(){const box=document.getElementById('platformEntries');if(!box||!h)return;const available=status();box.innerHTML=['meituan','dianping'].map(id=>'<article class="platform-entry"><div><b>'+providers[id].name+'</b><small>'+h.E(available[id]?.installed?'已安装 · 沿用平台内的登录':'可打开平台官网')+'</small></div><button data-platform-open="'+id+'">打开</button></article>').join('');}
 function open(id,place,link){const p=platform(id);if(!p)return;const checked=link&&parse(link);if(link&&(!checked||checked.platformId!==id)){h.toast('请先核对这个平台的商家分享链接。');return;}if(place&&!checked){h.toast('这家店的平台直达链接尚未核实。');return;}const query=place?[place.name,place.address].filter(Boolean).join(' ').slice(0,300):'';
  if(root.Android?.openPlatform){Android.openPlatform(JSON.stringify({platform:id,url:checked?.url||'',query}));return;}
  // Opening the platform must not depend on clipboard access or an optional hook.
  root.open(checked?.url||p.home,'_blank','noopener,noreferrer');copyName(query);
 }
 function copyName(query){if(!query)return;try{const operation=h.copy?h.copy(query):root.navigator?.clipboard?.writeText(query);if(operation?.catch)operation.catch(()=>{});}catch{}}
 function buttons(p,records=[],options={}){
  const entries=['meituan','dianping','douyin','xiaohongshu','taobao'].map(id=>({id,link:merchantLink(p,id,records)})).filter(x=>x.link&&(!options.excludePurchase||!purchasePage(x.link.url)));
  const known=entries.map(({id,link})=>{const attributes=' data-platform-open="'+id+'" data-platform-place="'+h.E(p.id)+'" data-platform-url="'+h.E(link.url)+'"',label=providers[id].name+' · '+(purchasePage(link.url)?'套餐购买页':link.kind==='merchant_account'?'商家主页':link.kind==='reference'?'看探店／实拍':'进这家店（店铺页）');if(!root.Android?.openPlatform)return '<a'+attributes+' href="'+h.E(link.url)+'" target="_blank" rel="noopener noreferrer">'+h.E(label)+'</a>';return '<button'+attributes+'>'+h.E(label)+'</button>';}).join('');
  const others=otherStores(p).map(x=>'<a href="'+h.E(x.url)+'" data-external target="_blank" rel="noopener noreferrer">'+h.E(x.label)+'</a>').join('');
  if(!known&&!others)return '';
  const notes=options.hideNotes?'':entries.filter(x=>x.link.note).map(({id,link})=>'<p class="public-quote-scope">'+h.E(providers[id].name+'：'+link.note)+'</p>').join('');
  return '<div class="merchant-links" aria-label="本店与套餐直达链接">'+(known?'<div class="platform-actions">'+known+'</div>':'')+notes+(others?(options.flatOthers?'<div class="platform-actions merchant-map-actions">'+others+'</div>':'<details class="merchant-source-links"><summary>门店资料与地图</summary><div class="platform-actions">'+others+'</div></details>'):'')+'</div>';
 }
 function cardButtons(p){return purchaseButtons(p)+buttons(p,[],{excludePurchase:true,hideNotes:true,flatOthers:true});}

 function mount(){if(mounted)return;mounted=true;const box=document.createElement('details');box.className='facts platform-settings';box.id='platformSettings';box.innerHTML='<summary>🛍️ 美团 / 大众点评</summary><div id="platformEntries"></div><button data-platform-import>＋ 导入分享链接或套餐截图</button><p class="muted">在平台里找到套餐后，可点“分享”发送给珠海慢慢逛，或复制链接回来保存。账号登录、会员券和付款仍由对应平台处理。</p><details><summary>连接状态</summary><p>可打开平台和导入链接；尚未获得读取账号、订单、会员券及自动核价的官方授权。</p></details>';document.getElementById('togetherView').append(box);
  document.addEventListener('click',event=>{const b=event.target.closest('[data-platform-open],button');if(!b||!h)return;if(b.dataset.platformOpen){const p=b.dataset.platformPlace?root.PlannerLocation.get(b.dataset.platformPlace):null;if(b.tagName==='A'&&!root.Android?.openPlatform){copyName(p?[p.name,p.address].filter(Boolean).join(' '):'');return;}open(b.dataset.platformOpen,p,b.dataset.platformUrl);}else if(b.dataset.platformImport!==undefined)root.PlannerOffers?.openImport();});
  root.onPlatformShare=text=>{if(!h)return;root.PlannerOffers?.openImport(null,String(text||'').slice(0,12000));};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
 }
 const api={parse,directLink,deliveryPage,sourceUrls,linkKey,purchasePage,purchaseEntries,bookingEntries,bookingButtons,hasPurchase,purchaseButtons,cardButtons,platform,providers,merchantLink,otherStores,buttons,open,render(hooks){h=hooks;mount();refresh();}};root.PlannerPlatforms=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
