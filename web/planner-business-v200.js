(function(root){'use strict';
 const E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const normalize=v=>String(v||'').normalize('NFKC').replace(/[^\p{L}\p{N}]/gu,'');
 function apply(p){if(!p)return p;
  const name=normalize(p.name),exactMarketShop=name==='湛江烧烤生蚝唐家店'&&/唐中路|唐家综合市场|唐淇路1931号/.test(p.address||'');
  if(p.amapId==='B0IAVBB0PB'||p.id==='amap:B0IAVBB0PB'||exactMarketShop){p.businessClosed=true;p.businessState='closed';p.businessStatus='已停业 · 不可按此安排到店';p.businessEvidence='12月1日收到的本人手机店铺截图明确显示“商户已停业”。截图门牌唐中路唐家综合市场；地图旧记录唐淇路1931号。';p.businessCheckedOn='2026-12-01';p.priceText='已停业，历史价格和团购不作为可用报价';p.publicOffers=[];p.listedTotal=null;p.reference=null;}
  if(p.id==='birthday-konoba-gongbei')p.businessState='changed';
  return p;
 }
 function info(p){if(!p)return null;apply(p);if(p.businessState==='changed')return {state:'changed',label:'原店名／经营内容已变化',text:p.businessStatus||'原方案不可直接使用，请改选其他店',blocked:true};
  if(p.businessClosed||p.businessState==='closed')return {state:'closed',label:'已停业',text:p.businessStatus||'已停业，不可安排前往',blocked:true};
  if(p.operationWarning)return {state:'uncertain',label:'先确认门店信息',text:p.storeVisitNote||'平台营业或门牌资料有差异，请联系本店确认',blocked:false};
  if(p.observedRest200)return {state:'hours',label:'按营业时间到店',text:'核对时显示休息中；'+(p.hours||'正常营业时段以门店为准')+'。休息中不等于停业。',blocked:false};return null;
 }
 const blocked=p=>Boolean(info(p)?.blocked);
 function html(p){const x=info(p);if(!x)return '';return '<aside class="business-notice business-'+x.state+'" role="note"><strong>'+E(x.label)+'</strong><span>'+E(x.text)+'</span>'+(p.businessEvidence?'<small>'+E(p.businessEvidence)+'</small>':'')+'</aside>';}
 function warnings(state,day=state.day){const D=root.PlannerDomain,M=root.PlannerModel,out=[];for(const g of D.groups.filter(g=>g.day===day||root.PlannerSchedule?.dayForGroup(state,g.id,state.actor)===day)){for(const actor of ['me','partner']){const id=M.effective(state,g.id,actor),p=id&&D.option(g.id,id);if(blocked(p))out.push(D.names[actor]+'已选的“'+p.name+'”'+(info(p).state==='closed'?'已停业':'原方案已变化')+'，请重新选择；原选择记录仍保留。');}}return [...new Set(out)];}
 const beforeEvidence=root.PlannerVenueEvidence;root.PlannerVenueEvidence={...beforeEvidence,apply(p){beforeEvidence?.apply(p);return apply(p);}};
 for(const p of [...PLACES,...BIRTHDAY_OPTIONS,...CAKE_OPTIONS])apply(p);
 if(!PLACES.some(p=>p.amapId==='B0IAVBB0PB'))PLACES.push(apply({id:'amap:B0IAVBB0PB',amapId:'B0IAVBB0PB',name:'湛江烧烤生蚝（唐家店）',address:'唐家湾镇唐中路唐家综合市场；地图旧址唐淇路1931号',type:'food',zone:'tangjia',category:'生蚝／烧烤',lat:22.359081,lon:113.598041,coord_type:'gcj02',coordinate_verified:true,source:[],image:root.PlannerScreenshotRestaurants200?.closedPhoto||null}));
 const D=root.PlannerDomain,R=root.PlannerRecommendations,priorId=R.id,priorSuggest=R.suggest;
 R.id=function(state,group,draft=state.draft){const id=priorId(state,group,draft);return blocked(id&&D.option(group,id))?null:id;};
 R.suggest=function(state,group,draft=state.draft){const p=priorSuggest(state,group,draft);return blocked(p)?null:p;};
 const priorSlots=R.slotOptions,priorApplySlot=R.applySlot;R.slotOptions=function(...args){return priorSlots(...args).filter(p=>!blocked(p));};R.applySlot=function(state,actor,day,key,id){const view={...state,day,draft:actor},row=root.PlannerJourney.rows(view).find(r=>r.id===key),p=row&&priorSlots(view,row).find(p=>p.id===id);if(blocked(p))throw Error('这家店已停业或原方案已变化，请改选其他店');return priorApplySlot(state,actor,day,key,id);};
 const reference=D.reference;D.reference=function(p,state){return blocked(p)?null:reference(p,state);};
 const T=root.PlannerTimes,priorWarnings=T.warnings;T.warnings=function(state,day=state.day,...rest){return [...priorWarnings(state,day,...rest),...warnings(state,day)];};
 const P=root.PlannerPlatforms,buttons=P.cardButtons,purchase=P.purchaseButtons;P.purchaseButtons=function(p,...args){return blocked(p)?'':purchase(p,...args);};P.cardButtons=function(p){if(!blocked(p))return html(p)+buttons(p);const links=root.PlannerStoreEntries193.directEntries(p).filter(x=>x.kind==='store'&&!P.deliveryPage(x.url)&&!P.purchasePage(x.url));return html(p)+(links.length?'<div class="platform-actions">'+links.map(x=>'<a href="'+E(x.url)+'" target="_blank" rel="noopener noreferrer" data-external>查看原店页营业状态</a>').join('')+'</div>':'');};
 root.PlannerBusiness200={apply,info,blocked,html,warnings};
})(globalThis);
