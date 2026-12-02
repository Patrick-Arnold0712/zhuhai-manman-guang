(function(root){'use strict';
 const failed=new Set();let timer=null;
 function candidates(p){const rows=(p.photos||[]).filter(x=>x&&typeof x.src==='string'&&!/标志|品牌标识|logo|代金券宣传/i.test(x.caption||''));const score=x=>/实拍/.test(x.caption||'')&&!/非.{0,8}实拍|不是.{0,8}实拍|宣传/.test(x.caption||'')?3:/菜品|餐点|环境|门面|店景/.test(x.caption||'')?2:1;rows.sort((a,b)=>score(b)-score(a));const image=p.image&&!/标志|品牌标识|logo|代金券宣传/i.test(p.imageNote||'')?p.image:null;return [...new Set([...rows.filter(x=>score(x)===3).map(x=>x.src),...(image?[image]:[]),...rows.map(x=>x.src)])];}
 function cover(p){return candidates(p).find(src=>!failed.has(src))||null;}
 function caption(p){const src=cover(p);return (p.photos||[]).find(x=>x.src===src)?.caption||p.imageNote||'';}
 document.addEventListener('error',event=>{const img=event.target;if(img?.tagName!=='IMG'||!img.matches('[data-place-photo]'))return;const src=img.getAttribute('data-photo-source')||img.getAttribute('src');if(!src||failed.has(src))return;failed.add(src);const p=root.PlannerLocation?.get(img.getAttribute('data-place-photo')),next=p&&cover(p);if(next){img.setAttribute('data-photo-source',next);img.setAttribute('src',root.PlannerAssets?.[next]||next);if(img.classList.contains('venue-cover')&&img.nextElementSibling?.matches('p.muted'))img.nextElementSibling.textContent=caption(p);}else img.hidden=true;if(timer!==null)clearTimeout(timer);timer=setTimeout(()=>{timer=null;document.dispatchEvent(new CustomEvent('planner-media-change'));},250);},true);
 root.PlannerMedia={cover,caption,hasPhoto:p=>Boolean(cover(p))};
})(globalThis);
