(function(root){'use strict';
 if(typeof root.structuredClone!=='function')root.structuredClone=value=>JSON.parse(JSON.stringify(value));
 let nativeSize=null,frame=0;const watched=new WeakMap();
 function resetX(){const scrolling=document.scrollingElement||document.documentElement;if(scrolling.scrollLeft)scrolling.scrollLeft=0;if(root.scrollX)root.scrollTo(0,root.scrollY||0);}
 function measure(){frame=0;const visual=root.visualViewport,doc=document.documentElement;const width=Math.max(200,Math.round(nativeSize?.width||visual?.width||doc.clientWidth||root.innerWidth));const height=Math.max(120,Math.round(nativeSize?.height||visual?.height||root.innerHeight||doc.clientHeight));doc.style.setProperty('--trip-view-width',width+'px');doc.style.setProperty('--trip-view-height',height+'px');document.body?.classList.toggle('trip-keyboard-open',Boolean(nativeSize?.keyboard));if(root.Android)document.body?.classList.add('trip-native');resetX();}
 function schedule(){if(!frame)frame=root.requestAnimationFrame(measure);}
 root.onNativeViewport=value=>{if(value&&Number.isFinite(value.width)&&Number.isFinite(value.height)&&value.width>=200&&value.width<=3000&&value.height>=120&&value.height<=5000){nativeSize=value;schedule();}};
 function modalClass(){const open=Boolean(document.querySelector('dialog[open]'));document.body.classList.toggle('trip-sheet-open',open);document.documentElement.classList.toggle('trip-sheet-open',open);}
 function prepare(dialog){if(!dialog||!dialog.classList.contains('sheet'))return;let observer=watched.get(dialog);if(observer)observer.disconnect();
  let scroll=[...dialog.children].find(e=>e.classList.contains('sheet-scroll'));
  if(!scroll){scroll=document.createElement('div');scroll.className='sheet-scroll';scroll.tabIndex=0;scroll.setAttribute('aria-label','可上下滚动的内容');dialog.append(scroll);}
  for(const node of [...dialog.childNodes]){if(node===scroll||node.nodeType===1&&(node.classList.contains('sheet-header')||node.classList.contains('sheet-footer')))continue;scroll.append(node);}
  for(const footer of [...dialog.children].filter(e=>e.classList.contains('sheet-footer')))dialog.append(footer);
  dialog.classList.add('sheet-managed');
  if(typeof dialog.close!=='function')dialog.close=()=>{dialog.removeAttribute('open');dialog.dispatchEvent(new Event('close'));};
  if(!observer){observer=new MutationObserver(()=>{prepare(dialog);modalClass();});watched.set(dialog,observer);dialog.addEventListener('close',()=>{modalClass();resetX();schedule();});}
  observer.observe(dialog,{childList:true,attributes:true,attributeFilter:['open']});
 }
 function open(dialog){prepare(dialog);if(dialog.hasAttribute('open'))return;const scroll=dialog.querySelector('.sheet-scroll');if(scroll)scroll.scrollTop=0;resetX();if(typeof dialog.showModal==='function'){try{dialog.showModal();}catch{dialog.setAttribute('open','');}}else dialog.setAttribute('open','');modalClass();schedule();}
 function top(dialog){const scroll=dialog?.querySelector('.sheet-scroll');if(scroll)scroll.scrollTop=0;else if(dialog)dialog.scrollTop=0;}
 function boot(){for(const dialog of document.querySelectorAll('dialog.sheet'))prepare(dialog);new MutationObserver(records=>{for(const record of records)for(const node of record.addedNodes){if(node.nodeType!==1)continue;if(node.matches('dialog.sheet'))prepare(node);for(const dialog of node.querySelectorAll('dialog.sheet'))prepare(dialog);}}).observe(document.body,{childList:true});modalClass();measure();}
 root.PlannerSheets={prepare,open,scrollToTop:top,report:()=>({width:document.documentElement.clientWidth,height:Math.round(nativeSize?.height||root.visualViewport?.height||root.innerHeight),open:[...document.querySelectorAll('dialog[open]')].map(d=>({id:d.id,width:Math.round(d.getBoundingClientRect().width),height:Math.round(d.getBoundingClientRect().height),scrollable:!!d.querySelector('.sheet-scroll')}))})};
 root.addEventListener('resize',schedule);root.visualViewport?.addEventListener('resize',schedule);document.addEventListener('focusout',schedule);document.addEventListener('close',()=>{modalClass();schedule();},true);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})(globalThis);
