(function(root){'use strict';
 const records=new Map(),hotelRecords=new Map(),L=root.PlannerLocation,hotelKey='zh.hotel.routes.v186',hotel=L.get('hotel');let mode='walking',saveTimer=null;
 const hotelOrigin=p=>p?.id==='hotel'&&L.valid(p)&&L.meters(p,hotel)<25;
 const point=p=>({id:p.id,lat:p.lat,lon:p.lon,coord_type:p.coord_type||'wgs84'});
 function keepHotel(r){if(!r||r.status!=='ok'||!['walking','driving','bicycling'].includes(r.mode)||!hotelOrigin(r.origin)||!L.valid(r.destination)||!Number.isFinite(r.meters)||r.meters<0||!Number.isFinite(r.time)||Date.now()-r.time>7*86400000||r.time>Date.now()+10000)return;const key=r.mode+':'+r.placeId,old=hotelRecords.get(key);if(!old||old.time<r.time)hotelRecords.set(key,{...r,origin:point(r.origin),destination:point(r.destination),reference_only:true});}
 for(const r of [...(root.PlannerRouteReferences?.records||[]),...(root.PlannerHotelRoutes?.records||[])])keepHotel(r);
 try{for(const r of JSON.parse(root.localStorage?.getItem(hotelKey)||'[]'))keepHotel(r);}catch{}
 function persistHotel(){try{root.localStorage?.setItem(hotelKey,JSON.stringify([...hotelRecords.values()].slice(-1200)));}catch{}saveTimer=null;}
 function setMode(value){if(!['walking','driving'].includes(value))throw Error('请选择步行或驾车');mode=value;}
 // Provider integrations must supply WGS84 origin/destination, route metres and observation time.
 // No key, routing estimate, straight-line distance or historical road model is accepted as live data.
 function receive(record,now=Date.now()){if(!record||!['walking','driving','bicycling'].includes(record.mode)||!L.valid(record.origin)||!L.valid(record.destination)||!Number.isFinite(record.meters)||record.meters<0||!Number.isFinite(record.time)||record.time>now+10000||now-record.time>120000||!record.provider||!record.placeId)return false;records.set(record.mode+':'+record.placeId,{...record,origin:{...record.origin},destination:{...record.destination}});if(hotelOrigin(record.origin)){keepHotel(record);if(saveTimer===null&&typeof setTimeout==='function')saveTimer=setTimeout(persistHotel,800);}return true;}
 function getMode(place,origin,requested,now=Date.now()){const p=L.get(place.id)||place;if(!L.valid(origin)||!L.valid(p))return null;const r=records.get(requested+':'+place.id);if(r&&now-r.time<=120000&&L.meters(origin,r.origin)<=25&&L.meters(p,r.destination)<=25)return {...r};return hotelOrigin(origin)?reference(place,requested,now):null;}
 function get(place,origin,now=Date.now()){return getMode(place,origin,mode,now);}
 function distance(place,origin,now=Date.now()){return get(place,origin,now)?.meters??null;}
 function reference(place,requested=mode,now=Date.now()){const p=L.get(place.id)||place;for(const id of [place.id,place.routeId]){const r=hotelRecords.get(requested+':'+id);if(r&&now-r.time<7*86400000&&L.valid(p)&&L.meters(p,r.destination)<=25&&(p.coord_type||'wgs84')===(r.destination.coord_type||'wgs84'))return {...r};}return null;}
 function text(place,origin,now=Date.now()){const from=origin||hotel,r=get(place,from,now),name=mode==='walking'?'步行':'驾车',format=r=>r.meters<1000?Math.round(r.meters)+'米':(r.meters/1000).toFixed(2)+'公里';if(r){const minutes=Number.isFinite(r.seconds)?' · 约'+Math.max(1,Math.ceil(r.seconds/60))+'分钟':'';return (from?.id==='hotel'?'民宿出发 · ':from?.id==='live'?'距你 · ':'距所选起点 · ')+name+format(r)+minutes+' · '+new Date(r.time).toLocaleDateString('zh-CN',{month:'numeric',day:'numeric',timeZone:'Asia/Shanghai'})+'查询';}if(from?.id!=='hotel')return (from?.id==='live'?'距你 · ':'距所选起点 · ')+name+'路程正在更新';return '民宿出发 · '+name+'路线查询中';}

 root.PlannerRoad={setMode,mode:()=>mode,receive,get,getMode,distance,text,reference,status:()=>root.PlannerCloud?.routeStatus()||'道路服务未接通'};
})(globalThis);
