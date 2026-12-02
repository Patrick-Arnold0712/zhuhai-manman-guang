package cn.manman.zhuhai;

import java.net.*;
import java.util.*;

/** Exact upstream allowlists. No arbitrary network relay is exposed to the map page. */
final class MapRequestPolicy {
 static final String LOCAL="appassets.androidplatform.net";
 static final String MAP_LOCAL="maps.appassets.androidplatform.net";
 private static final Set<String> MAP_PATHS=new HashSet<>(Arrays.asList(
  "/v3/assistant/coordinate/convert","/v3/place/text","/v3/place/around",
  "/v3/geocode/regeo","/v3/geocode/geo","/v3/direction/walking",
  "/v3/direction/driving","/v3/direction/transit/integrated","/v4/map/styles"));
 private static final Set<String> PHOTOS=new HashSet<>(Arrays.asList(
  "store.is.autonavi.com","aos-comment.amap.com","aos-cdn-image.amap.com",
  "images.meituan.net","p0.meituan.net","p1.meituan.net","qcloud.dpfile.com"));
 static boolean https(URI u){return u!=null&&"https".equals(u.getScheme())&&u.getHost()!=null&&u.getRawUserInfo()==null&&(u.getPort()==-1||u.getPort()==443)&&u.getRawFragment()==null;}
 static boolean sdkResource(URI u){if(!https(u))return false;String h=u.getHost().toLowerCase(Locale.ROOT);return h.equals("amap.com")||h.endsWith(".amap.com")||h.equals("autonavi.com")||h.endsWith(".autonavi.com");}
 static boolean sdkRequest(URI u,String method){return sdkResource(u)&&Arrays.asList("GET","POST","OPTIONS").contains(method);}
 static boolean photo(URI u){return https(u)&&PHOTOS.contains(u.getHost().toLowerCase(Locale.ROOT))&&u.toString().length()<=2400;}
 static String proxyTarget(String path,String raw,String key,String security)throws Exception{
  if(!path.startsWith("/_AMapService/"))throw new SecurityException();String sub=path.substring("/_AMapService".length());
  if(!MAP_PATHS.contains(sub)||raw==null||raw.length()>6000||!key.matches("[a-fA-F0-9]{32}")||!security.matches("[a-fA-F0-9]{32}"))throw new SecurityException();
  Map<String,String> q=new LinkedHashMap<>();for(String part:raw.split("&")){String[] kv=part.split("=",2);String name=URLDecoder.decode(kv[0],"UTF-8"),v=URLDecoder.decode(kv.length>1?kv[1]:"","UTF-8");if(q.containsKey(name))throw new SecurityException();q.put(name,v);}
  if(!key.equals(q.get("key")))throw new SecurityException();q.remove("jscode");q.remove("sig");q.put("jscode",security);
  StringBuilder url=new StringBuilder("https://"+(sub.equals("/v4/map/styles")?"webapi.amap.com":"restapi.amap.com")+sub+"?");
  for(Map.Entry<String,String> p:q.entrySet()){if(url.charAt(url.length()-1)!='?')url.append('&');url.append(URLEncoder.encode(p.getKey(),"UTF-8")).append('=').append(URLEncoder.encode(p.getValue(),"UTF-8"));}return url.toString();
 }
}
