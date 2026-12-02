(function(root){'use strict';
 const pools=[PLACES,ANCHORS,BIRTHDAY_OPTIONS,CAKE_OPTIONS,...root.PlannerDomain.groups.map(g=>root.PlannerDomain.options(g.id))];
 for(const pool of pools)for(const p of pool){
  if(!Array.isArray(p.photos))continue;
  p.photos=p.photos.map(photo=>{let caption=String(photo.caption||'').trim();if(caption.length<12)caption=p.name+' · '+(caption||'公开地点资料配图')+'；拍摄日期未核，以当日现场为准';return {...photo,caption};});
  const cover=p.photos.find(x=>x.src===p.image);if(cover)p.imageNote=cover.caption+'；'+(cover.checked_on||'来源核对日期未记录');
 }
 // Enrichment is also used for station/campus entries constructed by the location catalog.
 for(const patch of Object.values(root.PlannerPlaceEnrichment||{}))if(patch.photos){patch.photos=patch.photos.map(photo=>({...photo,caption:photo.caption.length<12?photo.caption+'；历史资料图片，以到场实景为准':photo.caption}));}
})(globalThis);
