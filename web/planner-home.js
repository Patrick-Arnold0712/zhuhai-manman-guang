(function(root){'use strict';
 let h,mounted=false,last='',focusItem=null;
 const P=root.PlannerProgress,D=root.PlannerDomain,E=x=>h.E(x);
 const text=(id,value)=>{const n=document.getElementById(id);if(n&&n.textContent!==value)n.textContent=value;};
 const meal=r=>r.group?.startsWith('milktea')?'奶茶':r.group?.startsWith('supper')?'宵夜':r.group==='cake'?'芒果千层':r.group==='birthday'?'生日晚餐':r.group==='macauDinner'?'晚餐':r.group?.startsWith('breakfast')?'早餐':r.group?.startsWith('lunch')?'午餐':r.title;
 function mount(){if(mounted)return;mounted=true;document.body.classList.add('focused-home');
  const top=document.createElement('div');top.className='home-topbar';top.innerHTML='<div id="homeWeatherSlot"></div><button class="home-refresh" data-home-refresh>↻ 更新</button>';
  const position=document.createElement('div');position.className='home-position-bar';position.innerHTML='<button data-location-open class="home-position-select"><span>📍 选择定位 <i>⌄</i></span><strong id="homeTopPerson">等待手机定位</strong><small id="homeTopOrigin"></small></button><button data-location-start class="home-position-retry" aria-label="刷新本人实时定位">◎</button>';
  document.querySelector('.app-header').prepend(top);document.querySelector('.app-header').prepend(position);document.getElementById('homeWeatherSlot').append(document.getElementById('weatherHero'));
  const hero=document.createElement('section');hero.id='homeNow';hero.className='home-now';hero.setAttribute('aria-label','现在与下一站');
  document.getElementById('itineraryView').prepend(hero);
  const loc=document.getElementById('locationPanel'),details=document.createElement('details');details.id='homeLocationDisclosure';details.className='home-location-disclosure';
  details.innerHTML='<summary><span aria-hidden="true">📍</span><span id="homeLocationSummary">等待手机定位</span><span class="home-disclosure-arrow">⌄</span></summary>';
  document.getElementById('togetherView').append(details);details.append(loc);
  const shortcuts=document.createElement('div');shortcuts.className='home-shortcuts';shortcuts.innerHTML='<button data-home-map>🗺️ 内置地图</button><button data-home-journal>📷 拍照手账</button><button data-outdoor-records>📍 打卡记录</button>';hero.after(shortcuts);
  document.addEventListener('planner-location-display',locationSummary);
  document.addEventListener('planner-road-change',()=>{if(root.PlannerLocationUI.isVisible())draw();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw();});
  document.addEventListener('click',async event=>{const b=event.target.closest('button');if(!b||!h)return;const d=b.dataset;
   if(d.homeOpen!==undefined&&focusItem)root.PlannerCompact.openByRow(focusItem.row.id);
   else if(d.homeMap!==undefined)root.PlannerMap?.open(focusItem);
   else if(d.homeJournal!==undefined)root.PlannerJournal?.open(focusItem);
   else if(d.homeRefresh!==undefined){b.disabled=true;try{await root.PlannerWeather.refresh();root.PlannerCloud?.queryVisible(true);h.toast('已尝试更新天气和可用路程；套餐核价时间在详情里。');}finally{b.disabled=false;}}
  });setInterval(()=>{if(h&&root.PlannerLocationUI.isVisible())draw();},30000);
 }
 function locationSummary(){const person=root.PlannerLocationUI.person(),origin=root.PlannerLocationUI.current(),name=document.getElementById('homeLocationName')?.textContent||'等待手机定位';text('homeLocationSummary',name);text('homeTopPerson',person?'本人位置 · '+person.name:origin?'路线起点 · '+origin.name:'路线起点 · 漾阁民宿（龙岗街5号）');text('homeTopOrigin',origin?.id!=='live'&&origin?'路线起点：'+origin.name+'（手选）':origin?'路线起点随本人位置':'默认民宿出发 · 点此可改为本人定位');}
 function draw(){if(!h)return;locationSummary();const f=P.focus(h.state),item=f.item;focusItem=item;
  const now=new Date().toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
  if(!item){const html='<div class="home-now-top"><span>我们的旅行</span><time>'+E(now)+'</time></div><h2>'+E(f.kind==='ended'?'这趟旅行已结束':'计划里的项目已完成')+'</h2><p>时间表、照片和打卡都还在，可以继续补记。</p><button data-outdoor-records>回看打卡记录</button>';if(last!==html){document.getElementById('homeNow').innerHTML=html;last=html;}return;}
  const r=item.row,isMeal=root.PlannerTaste?.eligible(r.group)||r.group==='cake',unselected=isMeal&&!D.chosen(h.state,r.group,h.state.actor),place=!unselected?item.to:null;
  const title=unselected?meal(r):item.title,name=unselected?'口味、地点由我们选':item.placeName;
  const image=(!unselected&&(r.image||place?.image))||null,src=image&&(root.PlannerAssets?.[image]||image);
  const price=place&&r.group?D.priceText(D.planned(h.state,r.group,h.state.actor)||place,h.state):'',road=place?.id==='hotel'&&!root.PlannerLocationUI.person()?(r.id==='3:arrival'?'珠海北站 → 民宿；交通见本段安排':'本段在民宿内完成'):place?root.PlannerRoad?.text(place,root.PlannerLocationUI.current()):'';
  const leg=root.PlannerJourney.legs(h.state,item.day,h.state.actor).find(x=>x.key===r.id),mode=leg?.selected;
  const transit=mode?[mode.name,mode.total?'含等待约'+mode.total.join('—')+'分钟':null,mode.fare?'约¥'+mode.fare.join('—'):null].filter(Boolean).join(' · '):'';
  const following=P.entries(h.state,h.state.actor).filter(x=>x.start!==null&&x.start>item.start&&!P.record(h.state,h.state.actor,x.key)).sort((a,b)=>a.start-b.start)[0];
  const status=f.kind==='current'?'现在的安排':f.kind==='before'?'行程未开始 · 下一站':'接下来去哪',next=f.next||following,done=P.record(h.state,h.state.actor,item.key);
  const html='<div class="home-now-top"><span><i></i>'+E(status)+'</span><time>'+E(now)+'</time></div><div class="home-now-body"><div><p class="home-now-time">12.'+E(item.day)+' <span>·</span> '+E(r.at)+'</p><h2>'+E(title)+'</h2><p class="home-now-place">'+E(name)+'</p></div>'+(src?'<img src="'+E(src)+'" alt="'+E(name)+'资料图">':'<span class="home-now-symbol" aria-hidden="true">'+(isMeal?r.group==='cake'?'🎂':'🍽️':/站|车/.test(title)?'🚉':/房|入住/.test(title)?'🏡':'🧭')+'</span>')+'</div>'+
   (price||road||transit?'<div class="home-now-facts">'+(price?'<span>'+E(price)+'</span>':'')+(transit?'<span>'+E(transit)+'（计划参考）</span>':road&&!/尚未取得|待查/.test(road)?'<span>'+E(road)+'</span>':'')+'</div>':'')+
   '<div class="home-now-actions"><button data-home-open>'+E(unselected?'选口味与地点':'查看安排 / 修改')+' <span>↗</span></button><button data-home-map aria-label="在内置地图查看这一站">🗺️ 地图</button></div>'+
   (next?'<p class="home-after">再下一项 <b>'+E(next.row.at+' '+next.title)+'</b></p>':'')+
   (f.overlap?'<p class="home-now-warning">有时间重叠，点开安排检查一下。</p>':'')+
   '<p class="home-plan-label">按我的计划 · '+(done?'已打卡':'时间可以修改')+'</p>';
  if(html!==last){document.getElementById('homeNow').innerHTML=html;last=html;}
 }
 root.PlannerHome={render(hooks){h=hooks;mount();draw();},refresh:draw,current:()=>focusItem};
})(globalThis);
