(function(root){'use strict';
 // Ranking never substitutes an estimate for a road distance.
 function rank(items,distance){return items.map((place,index)=>({place,index,distance:distance(place)})).sort((a,b)=>{
  const av=Number.isFinite(a.distance),bv=Number.isFinite(b.distance);
  return av&&bv?a.distance-b.distance||a.index-b.index:av?-1:bv?1:a.index-b.index;
 }).map(x=>x.place);}
 function page(items,{recommendedId=null,limit=5,offset=0,distance=()=>null}={}){
  const sorted=rank(items,distance),recommended=items.find(p=>p.id===recommendedId)||null;
  const rest=sorted.filter(p=>p.id!==recommendedId),near=rest.filter(p=>Number.isFinite(distance(p))),unknown=rest.filter(p=>!Number.isFinite(distance(p)));
  return {recommended,near:near.slice(offset,offset+limit),unknown,remaining:Math.max(0,near.length-offset-limit),total:items.length};
 }
 root.PlannerNearby={rank,page};
})(globalThis);
