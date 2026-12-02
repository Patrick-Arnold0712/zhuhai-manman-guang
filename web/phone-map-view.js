(function(){'use strict';let map=null,latest=null,markers=[],first=true,recenter=false,hadPerson=false,baseState='loading',loadedTiles=0,tileTimer=null,started=Date.now();
 const status=text=>{document.getElementById('mapStatus').textContent=text;};
 const valid=p=>p&&p.status==='ok'&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&Math.abs(p.lat)<=90&&Math.abs(p.lon)<=180;
 function draw(){if(!map||!latest)return;const points=(latest.points||[]).filter(valid);for(const marker of markers)map.remove(marker);markers=[];
  for(const p of points){if(p.role==='origin'&&points.some(q=>q.role==='person'&&Math.abs(q.lon-p.lon)<.00001&&Math.abs(q.lat-p.lat)<.00001))continue;
   const label=document.createElement('span');label.className='trip-map-label';label.textContent=p.role==='person'?'📍 我的实时位置':p.role==='origin'?(p.name.includes('民宿')?'🏡 民宿出发参考':'路线起点'):'📍 '+p.name;
   const dot=document.createElement('span');Object.assign(dot.style,{display:'block',width:'22px',height:'22px',border:'3px solid white',borderRadius:'50%',background:p.role==='person'?'#2779da':'#255e42',boxShadow:'0 2px 6px #0005'});
   const marker=new AMap.Marker({position:[p.lon,p.lat],title:p.name,content:dot,label:{content:label.outerHTML,offset:new AMap.Pixel(0,-8),direction:'top'}});map.add(marker);markers.push(marker);
  }
  const person=points.find(p=>p.role==='person');
  if(person&&(!hadPerson||recenter)){map.setZoomAndCenter(16,[person.lon,person.lat]);recenter=false;first=false;}
  else if(first&&markers.length){map.setFitView(markers,false,[95,40,45,40],16);first=false;}
  hadPerson=!!person;
  drawStatus();
 }
 window.renderPhoneMap=value=>{if(value&&typeof value==='object'){latest=value;draw();}};
 window.recenterPhoneMap=()=>{recenter=true;draw();};
 window.phoneMapDiagnostics=()=>({renderer:'raster',base:baseState,loadedTiles,ready:!!map});
 function checkTiles(){if(!map)return;loadedTiles=[...document.querySelectorAll('#map img')].filter(img=>img.complete&&img.naturalWidth>=128&&img.naturalHeight>=128).length;baseState=loadedTiles>0?'ready':Date.now()-started>18000?'waiting':'loading';if(latest)drawStatus();tileTimer=setTimeout(checkTiles,3000);}
 function drawStatus(){if(!latest){status(baseState==='ready'?'底图已加载，等待手机位置…':baseState==='waiting'?'底图尚未加载，请在地图设置中重新加载或查看地图检查':'正在加载道路和建筑底图…');return;}const person=(latest.points||[]).some(p=>valid(p)&&p.role==='person'),misses=(latest.points||[]).filter(p=>p.status!=='ok').length;status((person?'本人位置已更新':'尚无有效本人位置；民宿仅作参考')+' · '+(baseState==='ready'?'底图已加载，可拖动缩放':baseState==='waiting'?'底图尚未加载，请在地图设置中重新加载或查看地图检查':'正在加载道路和建筑底图…')+(misses?' · '+misses+'个地点未能解析':''));}
 async function boot(){let timer;try{
  const response=await fetch('/api/map-config',{credentials:'omit'});if(!response.ok)throw Error('手机地图配置读取失败');const cfg=await response.json();if(!cfg.enabled||!cfg.key)throw Error('请点下方「地图设置」，导入配套高德配置，再重新加载。');
  window._AMapSecurityConfig={serviceHost:location.origin+'/_AMapService'};
  // Official JS API 2.0 compatibility mode avoids blank WebGL base layers on some WebViews.
  window.forbidenWebGL=true;
  await new Promise((resolve,reject)=>{timer=setTimeout(()=>reject(Error('地图连接超时，请检查网络后重新加载。')),20000);const script=document.createElement('script');script.src='https://webapi.amap.com/maps?'+new URLSearchParams({v:'2.0',key:cfg.key,plugin:'AMap.Scale,AMap.ToolBar'});script.onload=()=>{clearTimeout(timer);resolve();};script.onerror=()=>reject(Error('地图加载失败，请检查网络与高德地图Key设置。'));document.head.append(script);});
  if(!globalThis.AMap?.Map)throw Error('地图服务未返回有效地图，请重新加载。');
  map=new AMap.Map('map',{viewMode:'2D',pitch:0,rotation:0,features:['bg','road','building','point'],center:[113.576726,22.270715],zoom:12,resizeEnable:true,dragEnable:true,zoomEnable:true});map.addControl(new AMap.Scale());map.addControl(new AMap.ToolBar({position:{right:'10px',bottom:'25px'}}));status('正在加载道路和建筑底图…');started=Date.now();draw();checkTiles();
 }catch(e){clearTimeout(timer);status(e.message||'地图暂不可用，请在地图设置中重试。');}}
 window.addEventListener('pagehide',()=>{clearTimeout(tileTimer);if(map){map.destroy();map=null;}});boot();
})();
