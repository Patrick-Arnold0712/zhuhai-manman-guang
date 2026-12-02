(function(root){'use strict';
 const photos={
  swimming:{src:'images/preview-place/love-post.jpg',caption:'爱情邮局附近海滨景观，公开资料图，非实时画面',sourcePage:'https://gs.ctrip.com/html5/you/sight/zhuhai27/134064424.html'},
  town:{src:'images/preview-place/town.jpg',caption:'唐家古镇街巷，公开资料图，拍摄日期未核',sourcePage:'https://you.ctrip.com/sight/zhuhai27/1511281.html'},
  beach:{src:'images/preview-place/tangjia-beach.jpg',caption:'唐家湾沙滩海景，公开资料图，非实时画面',sourcePage:'https://you.ctrip.com/sight/zhuhai27/5710592.html'}
 };
 for(const [id,photo]of Object.entries(photos)){
  const item=PLACES.find(p=>p.id===id)||root.PlannerDomain.options('beach').find(p=>p.id===id);if(!item)continue;
  const key='photo-preview-'+id;SOURCES[key]={title:'携程｜'+item.name+'照片来源',url:photo.sourcePage};
  item.image=photo.src;item.imageNote=photo.caption;item.photos=[{...photo,checked_on:'2026-11-25'}];item.source=[...new Set([...(item.source||[]),key])];
 }
 root.PlannerScenePhotos=photos;
})(globalThis);
