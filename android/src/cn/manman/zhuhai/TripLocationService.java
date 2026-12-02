package cn.manman.zhuhai;
import android.app.*;import android.content.*;import android.content.pm.*;import android.location.*;import android.os.*;import org.json.*;import java.util.*;import java.util.concurrent.*;

public final class TripLocationService extends Service implements LocationListener {
 private static volatile TripLocationService active;private static volatile boolean foreground=true;
 public static volatile boolean running=false;private static volatile String latest="{\"stopped\":true}";
 private LocationManager manager;private String member="me";private static final int NOTICE=2315;
 private final HandlerThread positionThread=new HandlerThread("trip-position");private Handler positions;
 private final ExecutorService addresses=Executors.newSingleThreadExecutor();
 private Location last,addressFix;private String cachedAddress="";private long addressTime,lastLookup,requestGeneration;private boolean resolving,subscribed;
 public static void foreground(boolean value){boolean changed=foreground!=value;foreground=value;TripLocationService service=active;if(changed&&service!=null&&running&&service.positions!=null)service.positions.post(service::subscribe);}
 public static void lookupChanged(){TripLocationService service=active;if(service!=null&&running&&service.positions!=null)service.positions.post(()->{if(active!=service||!running)return;service.lastLookup=0;service.addressFix=null;service.cachedAddress="";if(!service.addressEnabled()){try{JSONObject p=new JSONObject(latest);for(String key:new String[]{"address","addressSource","addressError","addressTime"})p.remove(key);send(p);}catch(Exception ignored){}}else if(service.last!=null)service.lookup(service.last);});}
 public static String state(){return latest;}
 public static void reset(){running=false;latest="{\"stopped\":true}";MainActivity.deliverLocation(latest);}
 private static void send(JSONObject p){latest=p.toString();MainActivity.deliverLocation(latest);}
 public static void pending(String actor,String code,String message,boolean follow){try{JSONObject p=new JSONObject();p.put("pending",true);p.put("member",actor);p.put("code",code);p.put("message",message);p.put("running",running);p.put("follow",follow);send(p);}catch(Exception ignored){}}
 public static void failure(String actor,String code,String message){try{JSONObject p=new JSONObject();p.put("error",message);p.put("member",actor);p.put("code",code);p.put("running",running);send(p);}catch(Exception ignored){}}
 @Override public void onCreate(){super.onCreate();active=this;member=getSharedPreferences("location",0).getString("member","me");positionThread.start();positions=new Handler(positionThread.getLooper());manager=(LocationManager)getSystemService(LOCATION_SERVICE);}
 @Override public int onStartCommand(Intent intent,int flags,int id){
  if(intent!=null&&"STOP".equals(intent.getAction())){getSharedPreferences("location",0).edit().putBoolean("wanted",false).apply();stopSelf();return START_NOT_STICKY;}
  member=getSharedPreferences("location",0).getString("member","me");
  try{
   NotificationManager nm=(NotificationManager)getSystemService(NOTIFICATION_SERVICE);nm.createNotificationChannel(new NotificationChannel("trip-location","旅行持续定位",NotificationManager.IMPORTANCE_LOW));
   PendingIntent open=PendingIntent.getActivity(this,0,new Intent(this,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
   PendingIntent stop=PendingIntent.getService(this,1,new Intent(this,TripLocationService.class).setAction("STOP"),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
   Notification n=new Notification.Builder(this,"trip-location").setSmallIcon(android.R.drawable.ic_menu_mylocation).setContentTitle("旅行定位服务已开启").setContentText("位置留在本机；后台不刷新页面，通知栏可停止").setContentIntent(open).setOngoing(true).addAction(new Notification.Action.Builder(null,"停止定位",stop).build()).build();
   if(Build.VERSION.SDK_INT>=29)startForeground(NOTICE,n,ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION);else startForeground(NOTICE,n);
   running=true;positions.post(()->{
    if(active!=this||!running)return;
    if(!locationEnabled()){failure(member,"location_disabled","手机系统定位开关未开启，请在“定位检查”里打开系统设置。");stopSelf();return;}
    if(!subscribed)pending(member,"waiting_fix","已连接手机定位，正在获取本人位置…",false);
    int count=subscribe();if(count==0){failure(member,"no_provider","未能连接手机定位服务，请检查精确位置权限和系统定位开关。");stopSelf();return;}
    if(last!=null&&System.currentTimeMillis()-last.getTime()<120000)publish(last);
    final long generation=++requestGeneration;positions.postDelayed(()->{if(active==this&&running&&generation==requestGeneration&&(last==null||System.currentTimeMillis()-last.getTime()>120000))failure(member,"fix_timeout","暂未取得新位置。定位仍在等待；可到窗边重试，或打开顶部“定位检查”。");},45000);
   });
  }catch(SecurityException e){failure(member,"permission_denied","系统拒绝定位，请打开“定位检查”确认本应用的位置权限。");stopSelf();}
  catch(Exception e){failure(member,"service_start_failed","定位服务启动失败，请在顶部“定位检查”查看状态。");stopSelf();}
  return START_NOT_STICKY;
 }
 private boolean enabled(String provider){try{return manager.isProviderEnabled(provider);}catch(Exception e){return false;}}
 private boolean locationEnabled(){if(manager==null)return false;try{if(Build.VERSION.SDK_INT>=28)return manager.isLocationEnabled();return enabled(LocationManager.GPS_PROVIDER)||enabled(LocationManager.NETWORK_PROVIDER);}catch(Exception e){return false;}}
 private int subscribe(){
  if(manager==null||active!=this||!running)return 0;int count=0;try{manager.removeUpdates(this);}catch(Exception ignored){}
  List<String> available=manager.getAllProviders();ArrayList<String> selected=new ArrayList<>();
  if(available.contains(LocationManager.GPS_PROVIDER)&&enabled(LocationManager.GPS_PROVIDER))selected.add(LocationManager.GPS_PROVIDER);
  if(available.contains(LocationManager.NETWORK_PROVIDER)&&enabled(LocationManager.NETWORK_PROVIDER))selected.add(LocationManager.NETWORK_PROVIDER);
  else if(available.contains("fused")&&enabled("fused"))selected.add("fused");
  if(selected.isEmpty()&&available.contains(LocationManager.PASSIVE_PROVIDER)&&enabled(LocationManager.PASSIVE_PROVIDER))selected.add(LocationManager.PASSIVE_PROVIDER);
  for(String provider:selected)try{manager.requestLocationUpdates(provider,foreground?10000:30000,0,this,positionThread.getLooper());count++;Location old=manager.getLastKnownLocation(provider);if(old!=null)onLocationChanged(old);}catch(SecurityException ignored){}catch(IllegalArgumentException ignored){}
  subscribed=count>0;return count;
 }
 private boolean addressEnabled(){return getSharedPreferences("location",0).getBoolean("addressLookup",true);}
 private void lookup(Location fix){
  long now=System.currentTimeMillis();if(!addressEnabled()||resolving||fix.getAccuracy()>200||now-lastLookup<60000)return;
  if(addressFix!=null&&!cachedAddress.isEmpty()&&now-addressTime<600000&&addressFix.distanceTo(fix)<=50)return;
  lastLookup=now;if(!Geocoder.isPresent()){addressResult(new Location(fix),"","手机没有系统地址解析服务，GPS坐标仍然有效。");return;}
  resolving=true;final Location requested=new Location(fix);addresses.execute(()->{String text="",problem="";
   try{List<Address> list=new Geocoder(this,Locale.SIMPLIFIED_CHINESE).getFromLocation(requested.getLatitude(),requested.getLongitude(),1);if(list!=null&&!list.isEmpty())text=list.get(0).getAddressLine(0);if(text==null||text.isEmpty()){text="";problem="暂未返回街道名称，GPS仍会更新。";}}
   catch(Exception e){problem="街道名称暂未取得，GPS仍会更新。";}
   final String result=text,error=problem;if(positions!=null)positions.post(()->{resolving=false;addressResult(requested,result,error);});
  });
 }
 private void addressResult(Location requested,String address,String error){
  if(!running||active!=this||!addressEnabled()||last==null||System.currentTimeMillis()-requested.getTime()>120000||requested.distanceTo(last)>50)return;
  try{addressFix=new Location(requested);cachedAddress=address;addressTime=System.currentTimeMillis();JSONObject p=new JSONObject(latest);if(!p.has("lat"))return;p.put("address",address);p.put("addressTime",requested.getTime());p.put("addressSource","手机系统地址服务");p.put("addressError",error);send(p);}catch(Exception ignored){}
 }
 private void publish(Location location){try{JSONObject p=new JSONObject();p.put("lat",location.getLatitude());p.put("lon",location.getLongitude());p.put("accuracy",location.hasAccuracy()?location.getAccuracy():10000);p.put("time",location.getTime());p.put("provider",location.getProvider());p.put("mock",location.isFromMockProvider());p.put("member",member);p.put("running",true);p.put("code","fix_received");
  if(addressEnabled()&&addressFix!=null&&!cachedAddress.isEmpty()&&System.currentTimeMillis()-addressTime<600000&&addressFix.distanceTo(location)<=50){p.put("address",cachedAddress);p.put("addressSource","手机系统地址服务，附近缓存");p.put("addressTime",addressFix.getTime());}
  send(p);lookup(location);
 }catch(Exception ignored){}}
 @Override public void onLocationChanged(Location location){
  if(active!=this||!running)return;long now=System.currentTimeMillis();LocationQuality.Sample next=new LocationQuality.Sample(location.getLatitude(),location.getLongitude(),location.hasAccuracy()?location.getAccuracy():10000,location.getTime());LocationQuality.Sample previous=last==null?null:new LocationQuality.Sample(last.getLatitude(),last.getLongitude(),last.getAccuracy(),last.getTime());if(!LocationQuality.accept(now,previous,next))return;
  last=new Location(location);publish(location);
 }
 @Override public void onProviderDisabled(String provider){if(manager!=null&&!locationEnabled())failure(member,"location_disabled","手机定位已关闭，位置不会继续更新；请打开系统定位开关。");}
 @Override public void onProviderEnabled(String provider){if(manager!=null&&running){pending(member,"provider_ready","定位开关已恢复，正在取得手机位置…",false);subscribe();}}
 @Override public void onStatusChanged(String provider,int status,Bundle extras){}
 @Override public IBinder onBind(Intent intent){return null;}
 @Override public void onDestroy(){
  active=null;running=false;if(positions!=null){positions.removeCallbacksAndMessages(null);positions.post(()->{if(manager!=null)try{manager.removeUpdates(this);}catch(Exception ignored){}});}positionThread.quitSafely();addresses.shutdownNow();stopForeground(true);
  if(!getSharedPreferences("location",0).getBoolean("wanted",false))reset();
  else try{JSONObject p=new JSONObject(latest);if(p.has("error")){p.put("running",false);send(p);}else failure(member,"service_stopped","定位服务已中断，请回到软件点“跟随我”，或打开“定位检查”。");}catch(Exception ignored){failure(member,"service_stopped","定位服务已停止，请重新开启。");}
  super.onDestroy();
 }
}
