const CITIES={zhuhai:{id:'zhuhai',name:'珠海',adcode:'440400',lat:22.27,lon:113.57},macau:{id:'macau',name:'澳门',adcode:'820000',lat:22.19,lon:113.54}};
const caches=new WeakMap();
const text=x=>String(x??'').slice(0,120),num=x=>x!==''&&x!==null&&x!==undefined&&Number.isFinite(Number(x))?Number(x):null;
const iso=t=>Number.isFinite(t)?new Date(t).toISOString():null;
const parseTime=s=>Date.parse(String(s).replace(' ','T')+(String(s).match(/[zZ]|[+-]\d\d:\d\d$/)?'':'+08:00'));
async function json(env,url){const response=await (env.PROVIDER_FETCH||fetch)(url,{signal:AbortSignal.timeout(10000),redirect:'error'});if(!response.ok)throw Error('provider unavailable');const raw=await response.text();if(raw.length>500000)throw Error('provider response too large');return JSON.parse(raw);}
function description(code){if(code===0)return '晴';if(code===1)return '大部晴朗';if(code===2)return '多云';if(code===3)return '阴';if([45,48].includes(code))return '有雾';if([51,53,55,56,57].includes(code))return '毛毛雨';if([61,63,65,66,67].includes(code))return '有雨';if([71,73,75,77,85,86].includes(code))return '有雪';if([80,81,82].includes(code))return '阵雨';if([95,96,99].includes(code))return '雷雨';return '天气待更新';}
function recent(time,now){return Number.isFinite(time)&&time<=now+300000&&now-time<=3*3600000;}
export function normalizeAmap(city,data,now=Date.now()){
 const live=data?.lives?.[0],issued=live?parseTime(live.reporttime):NaN;
 if(data?.status!=='1'||!live||num(live.temperature)===null)return null;
 return {temperature:num(live.temperature),humidity:num(live.humidity),label:text(live.weather)||'天气待更新',wind:text(live.winddirection)+'风 '+text(live.windpower)+'级',issuedAt:iso(issued),stale:!recent(issued,now),kind:'observed',source:'高德天气实况',sourceUrl:'https://lbs.amap.com/api/webservice/guide/api/weatherinfo'};
}
export function normalizeModel(data,now=Date.now()){
 const c=data?.current,issued=c?parseTime(c.time):NaN,d=data?.daily;
 const current=c&&num(c.temperature_2m)!==null?{temperature:num(c.temperature_2m),humidity:num(c.relative_humidity_2m),label:description(c.weather_code),wind:num(c.wind_speed_10m)===null?'风速待更新':num(c.wind_speed_10m)+' km/h',issuedAt:iso(issued),stale:!recent(issued,now),kind:'model',source:'Open-Meteo 当前模型',sourceUrl:'https://open-meteo.com/'}:null;
 const forecast=Array.isArray(d?.time)?d.time.slice(0,16).map((date,i)=>({date:text(date),low:num(d.temperature_2m_min?.[i]),high:num(d.temperature_2m_max?.[i]),label:description(d.weather_code?.[i]),rainChance:num(d.precipitation_probability_max?.[i]),windMax:num(d.wind_speed_10m_max?.[i]),source:'Open-Meteo 趋势预报',sourceUrl:'https://open-meteo.com/'})).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&x.low!==null&&x.high!==null):[];
 return {current,forecast};
}
export async function weather(env,input,now=Date.now()){
 const city=CITIES[input?.city];if(!city)throw Object.assign(Error('请选择珠海或澳门'),{status:400});
 let cache=caches.get(env);if(!cache){cache=new Map();caches.set(env,cache);}const saved=cache.get(city.id);if(saved&&now-saved.fetchedAt<300000)return {...saved,cached:true};
 const [amap,model]=await Promise.allSettled([
  env.AMAP_WEBSERVICE_KEY?json(env,'https://restapi.amap.com/v3/weather/weatherInfo?'+new URLSearchParams({key:env.AMAP_WEBSERVICE_KEY,city:city.adcode,extensions:'base',output:'JSON'})):Promise.resolve(null),
  json(env,'https://api.open-meteo.com/v1/forecast?'+new URLSearchParams({latitude:city.lat,longitude:city.lon,current:'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m',daily:'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max',forecast_days:16,timezone:'Asia/Shanghai',wind_speed_unit:'kmh'}))
 ]);
 const a=amap.status==='fulfilled'?normalizeAmap(city,amap.value,now):null,m=model.status==='fulfilled'?normalizeModel(model.value,now):{current:null,forecast:[]};
 const current=a&&!a.stale?a:m.current&&!m.current.stale?m.current:a||m.current;
 const result={city:{id:city.id,name:city.name},current,forecast:m.forecast,fetchedAt:now,cached:false,notice:current?(current.stale?'资料时间较早，不能当作当前天气':current.kind==='model'?'当前值来自天气模型，非现场气象站实测':'城市级实况，局部天气可能不同'):'暂未取得天气，稍后可重试',forecastNotice:'远期预报仅供趋势参考；临近出发再次更新。',sources:[{title:'高德天气查询',url:'https://lbs.amap.com/api/webservice/guide/api/weatherinfo'},{title:'Open-Meteo · 数据及模型说明',url:'https://open-meteo.com/en/docs'}]};
 cache.set(city.id,result);return result;
}
