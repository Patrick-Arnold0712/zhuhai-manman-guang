(function(root){'use strict';
 const qa=new URLSearchParams(location.search).get('qa')||'',key='zh.venues.viewed.v1'+(root.ManmanWebStorageSuffix||'')+(/^[a-z0-9-]{1,24}$/.test(qa)?'.qa-'+qa:'');
 let records={me:Object.create(null),partner:Object.create(null)};
 try{const saved=JSON.parse(localStorage.getItem(key)||'null');for(const actor of ['me','partner'])for(const [id,time]of Object.entries(saved?.[actor]||{}))if(/^[a-zA-Z0-9:_-]{1,160}$/.test(id)&&Number.isFinite(time))records[actor][id]=time;}catch{}
 const actorId=a=>a==='partner'?'partner':'me';
 function has(id,actor){return Boolean(records[actorId(actor)][id]);}
 function badge(id,actor){return '<span class="viewed-state">'+(has(id,actor)?'✓ 已浏览详情':'未浏览')+'</span>';}
 function apply(actor){for(const node of document.querySelectorAll('[data-option-card],.compact-place[data-alternative-id]')){const id=node.dataset.optionCard||node.dataset.alternativeId,seen=has(id,actor);node.classList.toggle('is-viewed',seen);const label=node.querySelector('.viewed-state');if(label&&label.textContent!==(seen?'✓ 已浏览详情':'未浏览'))label.textContent=seen?'✓ 已浏览详情':'未浏览';}const rows=[...document.querySelectorAll('#optionRows [data-option-card]')],seen=rows.filter(node=>has(node.dataset.optionCard,actor)).length,summary=document.querySelector('#optionRows .all-options-summary'),count=document.getElementById('optionCount');if(summary)summary.textContent='全部展示 '+rows.length+' 家／项 · 已浏览 '+seen+' · 点开详情后标灰';if(count&&rows.length)count.textContent='全部'+rows.length+'个匹配备选 · 已浏览'+seen+'个';}
 function mark(id,actor){if(!/^[a-zA-Z0-9:_-]{1,160}$/.test(id||''))return false;const a=actorId(actor);records[a][id]=Date.now();try{localStorage.setItem(key,JSON.stringify(records));}catch{}apply(a);return true;}
 function label(index){let value=index+1,out='';while(value>0){value--;out=String.fromCharCode(65+value%26)+out;value=Math.floor(value/26);}return out;}
 root.PlannerViewed={has,mark,badge,apply,label};
})(globalThis);
