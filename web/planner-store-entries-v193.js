(function(root){'use strict';const P=root.PlannerPlatforms,E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const labels={meituan:'美团',dianping:'大众点评',douyin:'抖音',xiaohongshu:'小红书',ctrip:'携程',taobao:'淘宝'};
 function ctrip(p){return P.sourceUrls(p).find(v=>{try{const u=new URL(v);return /(^|\.)(ctrip|trip)\.com$/.test(u.hostname)&&/\/restaurant\/.*\/detail\/|\/food.*\/\d+-dianping\.html|\/foods\/fooddetail\//.test(u.pathname);}catch{return false;}})||null;}
 function search(id,p){const name=[p.name,p.zone==='macau'?'澳门':'珠海',p.address].filter(Boolean).join(' ').slice(0,220),q=encodeURIComponent(name);return id==='dianping'&&p.zone!=='macau'?'https://www.dianping.com/search/keyword/206/0_'+q:id==='douyin'?'https://www.douyin.com/search/'+q:id==='xiaohongshu'?'https://www.xiaohongshu.com/search_result?keyword='+q:id==='ctrip'?'https://you.ctrip.com/searchsite/?query='+q:id==='taobao'?'https://s.taobao.com/search?q='+q:'https://www.bing.com/search?q='+encodeURIComponent('site:'+(id==='dianping'?'dianping.com':'meituan.com')+' '+name);}
 function entries(p){return Object.entries(labels).map(([id,label])=>{const link=id==='ctrip'?{url:ctrip(p),kind:'store'}:P.merchantLink(p,id),known=link?.url;return {id,label,url:known||search(id,p),direct:Boolean(known),kind:link?.kind,reference:link?.kind==='reference',purchase:Boolean(known&&P.purchasePage(known))};});}
 function safe(url){try{const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port;}catch{return false;}}
 function directEntries(p){const seen=new Set(),all=entries(p).filter(x=>x.direct).map(x=>({url:x.url,label:P.deliveryPage(x.url)?'美团外卖 · 本店点餐':x.label+' · '+(x.purchase?'套餐购买':x.kind==='merchant_account'?'商家主页':x.reference?'探店实拍':'本店主页'),kind:x.reference?'reference':x.purchase?'product':x.kind==='merchant_account'?'merchant_account':'store'}));
  for(const row of P.otherStores(p))if(!/高德/.test(row.label))all.push({url:row.url,label:row.label.replace('这家店','本店主页'),kind:'store'});
  for(const row of p.directStoreEntries||[])if(safe(row.url))all.push(row);
  if(p.officialUrl&&safe(p.officialUrl))all.push({url:p.officialUrl,label:'本店官方主页',kind:'store'});
  return all.filter(x=>{const key=P.linkKey(x.url);return safe(x.url)&&!seen.has(key)&&seen.add(key);});
 }
 const hasStore=p=>directEntries(p).some(x=>['store','product','merchant_account'].includes(x.kind));
 P.cardButtons=function(p){const direct=directEntries(p).filter(x=>!P.purchasePage(x.url)),stores=direct.filter(x=>!['reference','location'].includes(x.kind)),references=direct.filter(x=>['reference','location'].includes(x.kind)),a=(x,cls)=>'<a class="'+cls+'" href="'+E(x.url)+'" data-external target="_blank" rel="noopener noreferrer">'+E(x.label)+'</a>',maps=P.otherStores(p).filter(x=>/高德/.test(x.label));
  return P.purchaseButtons(p)+P.bookingButtons(p)+(stores.length?'<div class="direct-store-links" aria-label="已核实的本店直达入口"><b>打开这家店</b><div class="platform-actions">'+stores.map(x=>a(x,'verified-store-entry')).join('')+'</div></div>':'')+(references.length?'<div class="merchant-reference-links"><b>本店介绍与实拍资料</b><div class="platform-actions">'+references.map(x=>a(x,'reference-store-entry')).join('')+'</div></div>':'')+(maps.length?'<div class="merchant-links"><div class="platform-actions merchant-map-actions">'+maps.map(x=>a(x,'')).join('')+'</div></div>':'');
 };
 root.PlannerStoreEntries193={entries,search,directEntries,hasStore};
})(globalThis);
