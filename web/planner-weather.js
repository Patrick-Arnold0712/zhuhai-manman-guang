(function(root){'use strict';
 let h,mounted=false,cityMode='auto',loaded=new Map(),busy=new Set(),errors=new Map(),generation=0;
 for(const [id,data] of Object.entries(root.PlannerWeatherSnapshot||{}))if(data?.city?.id===id&&Array.isArray(data.forecast))loaded.set(id,{...data,packaged_snapshot:true});
 const E=x=>h.E(x),city=()=>cityMode==='auto'?(h.state.day==='4'?'macau':'zhuhai'):cityMode;
 const icon=label=>/雷/.test(label)?'⛈️':/雪/.test(label)?'🌨️':/雨/.test(label)?'🌧️':/雾/.test(label)?'🌫️':/阴/.test(label)?'☁️':/云/.test(label)?'⛅':/晴/.test(label)?(new Date().getHours()>=18?'🌙':'☀️'):'🌤️';
 const n=x=>Number.isFinite(x)?Math.round(x*10)/10:'—';
 const dateText=t=>new Date(t).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
 function selected(data,day){const date='2026-12-0'+day;return data?.forecast?.find(x=>x.date===date)||null;}
 function mount(){if(mounted)return;mounted=true;try{const saved=localStorage.getItem('zh.weather.city');if(['auto','zhuhai','macau'].includes(saved))cityMode=saved;}catch{}
  const section=document.createElement('section');section.id='weatherHero';section.className='weather-hero';section.setAttribute('aria-label','目的地天气');document.getElementById('itineraryView').prepend(section);
  const dialog=document.createElement('dialog');dialog.id='weatherDialog';dialog.className='sheet';dialog.innerHTML='<div class="sheet-header"><button data-close="weatherDialog">返回</button><h2>目的地天气</h2></div><div id="weatherDetails" class="detail-content"></div>';document.body.append(dialog);
  document.addEventListener('click',event=>{const b=event.target.closest('button');if(!b)return;if(b.dataset.weatherRefresh!==undefined)load(true);else if(b.dataset.weatherDetails!==undefined)details();});
  document.addEventListener('change',event=>{if(event.target.id!=='weatherCity')return;cityMode=event.target.value;try{localStorage.setItem('zh.weather.city',cityMode);}catch{}draw();load();if(document.getElementById('weatherDialog').open)details();});
  document.addEventListener('visibilitychange',()=>{if(h&&!document.hidden)load();});setInterval(()=>{if(h&&!document.hidden)load();},600000);
 }
 async function load(force=false){const id=city(),old=loaded.get(id);if(busy.has(id)||!force&&old&&Date.now()-old.fetchedAt<600000)return;busy.add(id);errors.delete(id);draw();const request=++generation;
  try{let data;if(root.PlannerPhoneData?.available()){data=await root.PlannerPhoneData.call('/api/weather',{city:id});}
   else if(root.Android?.remoteRequest){if(!root.PlannerCloud?.weather)throw Error('天气服务尚未连接');data=await PlannerCloud.weather(id);}
   else if(['127.0.0.1','localhost'].includes(location.hostname)){const r=await fetch('/api/weather?city='+id,{headers:{accept:'application/json'},credentials:'omit',signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('天气暂未取得，稍后重试');data=await r.json();}
   else throw Error('请在联网预览或连接共享服务后查看天气');
   if(data?.city?.id!==id||!Number.isFinite(data.fetchedAt)||!Array.isArray(data.forecast))throw Error('天气返回格式待修复');loaded.set(id,data);
  }catch(e){errors.set(id,e.message||'天气暂不可用');}finally{busy.delete(id);if(h&&(id===city()||request===generation))draw();}
 }
 function draw(){if(!h)return;const id=city(),data=loaded.get(id),c=data?.current,day=selected(data,h.state.day),name=id==='macau'?'澳门':'珠海',waiting=busy.has(id),error=errors.get(id),issued=c?.issuedAt?dateText(c.issuedAt):null;
  const temp=c?n(c.temperature)+'°':'—°',label=c?.label||(waiting?'正在更新':'待更新'),hero=document.getElementById('weatherHero');hero.dataset.city=id;
  const age=data?.packaged_snapshot?'上次天气':error||c?.stale?'需更新':issued?issued+'更新':waiting?'更新中':'尚未连接';
  const markup='<button class="weather-mini" data-weather-details aria-label="查看'+E(name)+'天气详情"><span aria-hidden="true">'+icon(label)+'</span><span><strong>'+E(name+' '+temp)+'</strong><small>'+E(label+' · '+age)+'</small></span><span aria-hidden="true">⌄</span></button>';
  if(hero.innerHTML!==markup)hero.innerHTML=markup;
 }

 function details(){const id=city(),data=loaded.get(id),c=data?.current,forecast=selected(data,h.state.day),name=id==='macau'?'澳门':'珠海';
  document.getElementById('weatherDetails').innerHTML='<label>查看城市<select id="weatherCity"><option value="auto" '+(cityMode==='auto'?'selected':'')+'>随行程</option><option value="zhuhai" '+(cityMode==='zhuhai'?'selected':'')+'>珠海</option><option value="macau" '+(cityMode==='macau'?'selected':'')+'>澳门</option></select></label><h3>'+name+' · 天气与出行</h3>'+(c?'<p>'+E(c.label+' '+n(c.temperature)+'℃ · '+(c.kind==='model'?'天气模型当前值':'城市级实况'))+'</p><p>'+E(c.issuedAt?'数据时间：'+dateText(c.issuedAt):'数据时间未取得')+'</p><p>'+E(data.notice)+'</p>':'<p>暂时没有可展示的当前天气，未知数值不会用示例数字代替。</p>')+(data?'<p>最近查询：'+E(dateText(data.fetchedAt))+'</p>':'')+'<h3>12.'+h.state.day+'旅行天气</h3>'+(forecast?'<p>'+E(forecast.label+' · '+n(forecast.low)+'—'+n(forecast.high)+'℃')+'</p><p>'+E(forecast.rainChance===null?'此数据没有提供降雨概率':'全天最高降雨概率 '+n(forecast.rainChance)+'%')+'</p><p>远期仅作趋势参考，临近出发再核对。</p>':'<p>当前数据未覆盖所选日期；不以今天的天气代替。</p>')+'<h3>照片来源</h3><a href="https://you.ctrip.com/sight/zhuhai27/5710592.html" data-external>携程 · 唐家湾沙滩资料图（非实时现场）</a><h3>天气来源</h3>'+((data?.sources)||[]).map(s=>'<a href="'+E(s.url)+'" data-external>'+E(s.title)+'</a>').join('')+'<p>每10分钟尝试更新；页面打开或返回时会检查。网络异常保留上次数据及时间。真实天气还受具体地点、海风和短时降雨影响。</p><button data-weather-refresh>刷新天气</button>';h.show('weatherDialog');
 }
 root.PlannerWeather={refresh:async()=>{await load(true);return {data:loaded.get(city()),error:errors.get(city())||''};},status:()=>({data:loaded.get(city()),error:errors.get(city())||''}),render(hooks){h=hooks;mount();draw();load();},selected,icon};
})(globalThis);
