package cn.manman.zhuhai;

import android.app.*;import android.os.*;import android.graphics.Color;import android.net.Uri;
import android.view.*;import android.webkit.*;import android.widget.*;
import org.json.*;import java.io.*;import java.net.URI;import java.util.*;import java.util.concurrent.*;

/** An isolated map view: remote map scripts never receive the travel app's Android bridge. */
final class TripMapDialog extends Dialog {
 private static final String ORIGIN="https://maps.appassets.androidplatform.net";
 private final Activity activity;private final File root;private final LocalMapData data;private final JSONObject selection;
 private final MapLoadCheck loadCheck=new MapLoadCheck();private final Runnable configure,locate;private final Handler handler=new Handler(Looper.getMainLooper());
 private final ExecutorService worker=Executors.newSingleThreadExecutor();private WebView map;private TextView position;
 private boolean closed=false,loaded=false,busy=false,active=true;private long generation=0,lastPush=0;private String lastFix="";
 TripMapDialog(Activity a,File files,LocalMapData client,JSONObject input,Runnable settings,Runnable locatePhone){
  super(a,android.R.style.Theme_Material_Light_NoActionBar);activity=a;root=files;data=client;selection=input;configure=settings;locate=locatePhone;
 }
 private int dp(int n){return Math.round(n*activity.getResources().getDisplayMetrics().density);}
 @Override protected void onCreate(Bundle saved){super.onCreate(saved);PhoneAppearance.apply(getWindow());
  LinearLayout box=new LinearLayout(activity);box.setOrientation(LinearLayout.VERTICAL);box.setBackgroundColor(Color.rgb(248,248,241));
  TextView title=new TextView(activity);title.setText("🗺 我们在哪里");title.setTextSize(22);title.setTextColor(Color.rgb(28,64,45));title.setPadding(dp(18),dp(14),dp(18),dp(8));box.addView(title);
  position=new TextView(activity);position.setTextSize(15);position.setTextColor(Color.rgb(34,49,39));position.setPadding(dp(18),0,dp(18),dp(10));box.addView(position);
  map=new WebView(activity);WebSettings s=map.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setUseWideViewPort(true);s.setLoadWithOverviewMode(false);s.setTextZoom(100);map.setLayerType(View.LAYER_TYPE_HARDWARE,null);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setGeolocationEnabled(false);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setJavaScriptCanOpenWindowsAutomatically(false);s.setSupportMultipleWindows(false);s.setCacheMode(WebSettings.LOAD_DEFAULT);
  map.setWebChromeClient(new WebChromeClient(){@Override public boolean onConsoleMessage(ConsoleMessage message){if(message.messageLevel()==ConsoleMessage.MessageLevel.ERROR)loadCheck.console(message.message());return true;}@Override public void onGeolocationPermissionsShowPrompt(String origin,GeolocationPermissions.Callback c){c.invoke(origin,false,false);}});
  map.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request){return true;}
   @Override public boolean shouldOverrideUrlLoading(WebView view,String url){return true;}
   @Override public void onPageFinished(WebView view,String url){if((ORIGIN+"/trip/phone-map-view.html").equals(url)){loaded=true;lastPush=0;refresh();}}
   @Override public void onReceivedError(WebView view,WebResourceRequest request,WebResourceError error){loadCheck.note("NETWORK_"+error.getErrorCode(),request.getUrl());}
   @Override public void onReceivedHttpError(WebView view,WebResourceRequest request,WebResourceResponse response){loadCheck.note("HTTP_"+response.getStatusCode(),request.getUrl());}
   @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request){
    try{if(closed)return denied();Uri uri=request.getUrl();URI parsed=new URI(uri.toString());
     if(MapRequestPolicy.https(parsed)&&MapRequestPolicy.MAP_LOCAL.equals(parsed.getHost())){
      if(!"GET".equals(request.getMethod()))return denied();String path=uri.getPath();if("/api/map-config".equals(path))return response(data.mapConfiguration().toString().getBytes("UTF-8"),"application/json");
      if(path!=null&&path.startsWith("/_AMapService/")){LocalMapData.Resource r=data.proxyMap(path,uri.getEncodedQuery());return response(r.bytes,r.mime);}
      if(!Arrays.asList("/trip/phone-map-view.html","/trip/phone-map-view.js","/trip/map-view.css").contains(path))return denied();
      File f=new File(root,path.substring(6));if(!f.isFile()||!f.getCanonicalPath().startsWith(root.getCanonicalPath()+File.separator))return denied();String mime=path.endsWith(".html")?"text/html":path.endsWith(".js")?"text/javascript":"text/css";
      return new WebResourceResponse(mime,"UTF-8",200,"OK",headers(),new FileInputStream(f));
     }
     if(MapRequestPolicy.sdkRequest(parsed,request.getMethod()))return null;loadCheck.note("BLOCKED_"+request.getMethod(),uri);return denied();
    }catch(Exception e){return denied();}
   }
  });
  box.addView(map,new LinearLayout.LayoutParams(-1,0,1));LinearLayout controls=new LinearLayout(activity);controls.setPadding(dp(8),dp(6),dp(8),dp(8));
  button(controls,"返回行程",this::dismiss);button(controls,"我的位置",()->{locate.run();lastPush=0;refresh();if(map!=null)map.evaluateJavascript("window.recenterPhoneMap&&window.recenterPhoneMap()",null);});
  button(controls,"地图设置",()->new AlertDialog.Builder(activity).setTitle("手机内置地图").setItems(new String[]{"重新加载地图","地图检查（不含坐标）","导入已有配置"},(dialog,which)->{if(which==0)reload();else if(which==1)checkMap();else configure.run();}).setNegativeButton("返回地图",null).show());

  box.addView(controls);setContentView(box);box.setOnApplyWindowInsetsListener((v,i)->{v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());return i.consumeSystemWindowInsets();});
  getWindow().setLayout(-1,-1);reload();handler.postDelayed(tick,3000);
 }
 private void checkMap(){if(map==null)return;map.evaluateJavascript("window.phoneMapDiagnostics?window.phoneMapDiagnostics():null",value->{String state="地图页面尚未就绪";try{JSONObject report=new JSONObject(value);String base=report.optString("base");state="显示方式：兼容2D底图\n底图状态："+("ready".equals(base)?"已有地图图片":"loading".equals(base)?"正在加载":"图片尚未加载")+"\n已加载图片："+Math.max(0,Math.min(1000,report.optInt("loadedTiles")));}catch(Exception ignored){}String info="珠海慢慢逛1.8.5 · 地图检查\n"+state+"\n硬件加速："+(map!=null&&map.isHardwareAccelerated()?"已启用":"未启用")+"\n"+loadCheck.report();new AlertDialog.Builder(activity).setTitle("地图检查").setMessage(info).setPositiveButton("复制结果",(d,w)->{android.content.ClipboardManager clipboard=(android.content.ClipboardManager)activity.getSystemService(android.content.Context.CLIPBOARD_SERVICE);clipboard.setPrimaryClip(android.content.ClipData.newPlainText("地图检查",info));Toast.makeText(activity,"已复制，不含坐标和密钥。",Toast.LENGTH_LONG).show();}).setNegativeButton("返回地图",null).show();});}
 private void button(LinearLayout box,String text,Runnable action){Button b=new Button(activity);b.setText(text);b.setTextSize(15);b.setMinHeight(dp(48));box.addView(b,new LinearLayout.LayoutParams(0,-2,1));b.setOnClickListener(v->action.run());}
 private final Runnable tick=new Runnable(){public void run(){if(closed)return;if(activity.hasWindowFocus()||isShowing())refresh();handler.postDelayed(this,3000);}};
 private void reload(){if(closed||map==null)return;loaded=false;generation++;lastFix="";lastPush=0;map.loadUrl(ORIGIN+"/trip/phone-map-view.html");}
 public void setActive(boolean value){active=value;if(map!=null){if(value){map.onResume();refresh();}else map.onPause();}}
 private void refresh(){
  if(closed||!active||!loaded||busy||map==null||!isShowing())return;
  try{JSONObject input=new JSONObject(selection.toString()),person=new JSONObject(TripLocationService.state());long now=System.currentTimeMillis();
   boolean valid=person.has("lat")&&person.has("lon")&&person.optDouble("accuracy",10000)<=200&&now-person.optLong("time")<=120000&&person.optLong("time")<=now+10000&&!person.optBoolean("stopped")&&!person.has("error");
   String text=valid?person.optString("address","已取得手机位置")+" · 误差约"+Math.round(person.optDouble("accuracy"))+"米":"暂未取得有效本人位置，民宿仅作出发参考";position.setText(text);
   if(valid){person.put("name","我的实时位置").put("coord_type","wgs84").put("coordinate_verified",true);input.put("person",person);if(input.optJSONObject("origin")!=null&&"live".equals(input.getJSONObject("origin").optString("id")))input.put("origin",person);}else{input.remove("person");if(input.optJSONObject("origin")!=null&&"live".equals(input.getJSONObject("origin").optString("id")))input.remove("origin");}
   String fix=valid?Math.round(person.optDouble("lat")*5000)+","+Math.round(person.optDouble("lon")*5000):"none";
   if(lastPush>0&&fix.equals(lastFix)&&now-lastPush<30000)return;lastFix=fix;lastPush=now;busy=true;final long request= generation;
   worker.execute(()->{try{input.put("points",data.mapPoints(input));final String payload=input.toString();handler.post(()->{if(!closed&&loaded&&map!=null&&request==generation)map.evaluateJavascript("window.renderPhoneMap&&window.renderPhoneMap("+payload+")",null);});}catch(Exception ignored){}finally{handler.post(()->busy=false);}});
  }catch(Exception ignored){}
 }
 private static Map<String,String> headers(){Map<String,String> h=new HashMap<>();h.put("Cache-Control","no-store");h.put("X-Content-Type-Options","nosniff");h.put("Referrer-Policy","no-referrer");return h;}
 private static WebResourceResponse response(byte[] b,String mime){return new WebResourceResponse(mime,"UTF-8",200,"OK",headers(),new ByteArrayInputStream(b));}
 private static WebResourceResponse denied(){return new WebResourceResponse("text/plain","UTF-8",404,"Unavailable",headers(),new ByteArrayInputStream(new byte[0]));}
 @Override public void dismiss(){if(closed)return;closed=true;generation++;handler.removeCallbacksAndMessages(null);worker.shutdownNow();if(map!=null){map.stopLoading();map.loadUrl("about:blank");map.destroy();map=null;}super.dismiss();}
}
