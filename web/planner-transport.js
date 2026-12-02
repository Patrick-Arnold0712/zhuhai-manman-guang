(function(root){'use strict';
 const E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const km=r=>(r.meters/1000).toFixed(r.meters<1000?2:1)+' km';
 const time=r=>Number.isFinite(r?.seconds)?'预计'+Math.max(1,Math.ceil(r.seconds/60))+'分钟':'用时未取得';
 function record(p,origin,mode){const from=origin||root.PlannerLocation.get('hotel');return root.PlannerRoad.getMode(p,from,mode);}
 function html(p,origin){if(p.type==='cake'&&!root.PlannerLocation.valid(root.PlannerLocation.get(p.id)||p))return '<section class="restaurant-transport"><b>🎂 线上蛋糕 · 送到民宿</b><p>收货地点：龙岗街5号</p><small>先核对配送范围、送达时段与运费；本项按配送比较。</small></section>';const walk=record(p,origin,'walking'),bike=record(p,origin,'bicycling'),drive=record(p,origin,'driving'),fare=Number.isFinite(drive?.taxiCost)&&drive.taxiCost>0?' · 高德估费¥'+drive.taxiCost.toFixed(0):' · 车费需在平台询价';
  const from=!origin||origin.id==='hotel'?'从民宿出发 · 龙岗街5号':origin.id==='live'?'距你此刻':'从'+origin.name,distance=walk?' · '+km(walk)+'（步行道路）':drive?' · '+km(drive)+'（驾车道路）':'',pending=p.zone==='macau'?'跨境需经口岸换乘，点详情查看分段方案':'正在查询此起点路线',date=[walk,bike,drive].find(r=>r?.reference_only)?.time;
  return '<section class="restaurant-transport" data-option-route="'+E(p.id)+'"><b>'+E('📍 '+from+distance)+'</b><p>'+E('🚶 步行：'+(walk?time(walk)+' · '+km(walk):pending))+'</p><p>'+E('🚲 骑行：'+(bike?time(bike)+' · '+km(bike):pending))+'</p><p>'+E('🚕 打车：'+(drive?time(drive)+'车程 · '+km(drive)+fare:pending))+'</p>'+(date?'<small>'+E(new Date(date).toLocaleDateString('zh-CN',{month:'numeric',day:'numeric',timeZone:'Asia/Shanghai'})+'查询的民宿路线；定位后自动更换起点。')+'</small>':'')+'<small>候车另预留5—15分钟（行程估计）；实际车费以叫车平台为准。</small><div class="transport-card-actions"><button data-card-map="'+E(p.id)+'">🗺️ 内置地图</button><button data-location-route="'+E(p.id)+'">看交通与查车费</button></div></section>';
 }
 function update(origin){for(const node of document.querySelectorAll('[data-option-route]')){const p=root.PlannerLocation.get(node.dataset.optionRoute);if(!p)continue;const next=html(p,origin);if(node.outerHTML!==next)node.outerHTML=next;}}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-card-map]');if(!b)return;const p=root.PlannerLocation.get(b.dataset.cardMap);if(p)root.PlannerMap.open({placeName:p.name,to:p});});
 root.PlannerTransport={html,update};
})(globalThis);
