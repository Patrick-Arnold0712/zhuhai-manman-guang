const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const code=fs.readFileSync(path.join(__dirname,'redesign-v15/phone-map-view.js'),'utf8');
async function scenario(enabled){
 const nodes={mapStatus:{textContent:''}},centers=[],markers=[],timers=[],images=[];let scriptLoaded=false;
 const document={getElementById:id=>nodes[id],querySelectorAll:()=>images,createElement:tag=>tag==='script'?{}:{style:{},set textContent(x){this.outerHTML='<span>'+String(x).replace(/</g,'&lt;')+'</span>';}},head:{append:s=>{scriptLoaded=true;queueMicrotask(()=>s.onload());}}};
 class Map{addControl(){}remove(){}add(){}setFitView(){}setZoomAndCenter(z,p){centers.push(p);}destroy(){}}
 const context=vm.createContext({document,fetch:async()=>({ok:true,json:async()=>({enabled,key:enabled?'test-key':null})}),location:{origin:'https://maps.appassets.androidplatform.net'},URLSearchParams,setTimeout:(fn,ms)=>{timers.push({fn,ms});return timers.length;},clearTimeout(){},queueMicrotask,AMap:{Map,Scale:class{},ToolBar:class{},Pixel:class{},Marker:class{constructor(p){markers.push(p);}}},addEventListener(){}});context.window=context;
 vm.runInContext(code,context);await new Promise(resolve=>setTimeout(resolve,15));
 if(!enabled){assert(!scriptLoaded);assert.match(nodes.mapStatus.textContent,/导入配套高德配置/);return;}
 assert(context.forbidenWebGL===true,'Enable the official raster compatibility setting before loading the SDK');
 context.renderPhoneMap({points:[{role:'person',status:'ok',name:'我的位置',lat:23.2,lon:112.9},{role:'destination',status:'ok',name:'<img onerror=bad>',lat:22.3,lon:113.5}]});
 assert.match(nodes.mapStatus.textContent,/本人位置已更新/);assert.match(nodes.mapStatus.textContent,/正在加载道路/);assert(!nodes.mapStatus.textContent.includes('底图已加载'),'A position marker alone is not proof of a loaded base map');
 assert(markers.at(-1).label.content.includes('&lt;img'));assert.equal(centers.length,1);const previous=markers.length;
 images.push({complete:true,naturalWidth:256,naturalHeight:256});timers.find(t=>t.ms===3000).fn();assert.equal(context.phoneMapDiagnostics().base,'ready');assert.match(nodes.mapStatus.textContent,/底图已加载/);assert.equal(markers.length,previous,'Tile health checks must not redraw location markers');
 context.renderPhoneMap({points:[{role:'person',status:'ok',name:'我的位置',lat:23.21,lon:112.91}]});assert.equal(centers.length,1);context.recenterPhoneMap();assert.equal(centers.length,2);
 const report=context.phoneMapDiagnostics();assert(!('lat' in report));assert(!('key' in report));
}
(async()=>{await scenario(false);await scenario(true);const native=fs.readFileSync(path.join(__dirname,'preview-app-v184/src/cn/manman/zhuhai/TripMapDialog.java'),'utf8');assert(native.includes('https://maps.appassets.androidplatform.net'));assert(!native.includes('addJavascriptInterface'));assert(native.includes('sdkRequest(parsed,request.getMethod())'));console.log('PASS: compatibility base layer, no false map-loaded status, private native-map origin, safe labels, low-refresh tile health checks and manual recenter.');})().catch(e=>{console.error(e);process.exitCode=1;});
