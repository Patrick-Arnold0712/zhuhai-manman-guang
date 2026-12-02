package cn.manman.zhuhai;
import java.net.URLEncoder;import java.util.*;

// Pure URI builders: no SDK, network access, GPS upload, arbitrary intents or credential handling.
public final class MapLinks {
 public static final class Link {public final String uri,pkg,label;Link(String u,String p,String l){uri=u;pkg=p;label=l;}}
 private static String e(String s){try{return URLEncoder.encode(s,"UTF-8").replace("+","%20");}catch(Exception ex){throw new IllegalArgumentException();}}
 public static List<Link> build(String name,String address,Double lat,Double lon,String crs,String mode,boolean allowReference){
  if(name==null||name.trim().isEmpty()||name.length()>200||address==null||address.length()>500)throw new IllegalArgumentException("Place name/address invalid");
  if(!Arrays.asList("walking","transit","driving").contains(mode))throw new IllegalArgumentException("Route mode invalid");
  if(!Arrays.asList("wgs84","gcj02","unknown").contains(crs))throw new IllegalArgumentException("Coordinate type invalid");
  boolean numeric=lat!=null&&lon!=null&&Double.isFinite(lat)&&Double.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180;
  boolean use=numeric&&!crs.equals("unknown")&&allowReference;
  String app=e("珠海慢慢逛"),query=name+" "+address,point=use?"name:"+name+"|latlng:"+lat+","+lon:query;
  List<Link> links=new ArrayList<>();
  if(use){int t=mode.equals("driving")?0:mode.equals("transit")?1:2;links.add(new Link("amapuri://route/plan/?sourceApplication="+app+"&dlat="+lat+"&dlon="+lon+"&dname="+e(name)+"&dev="+(crs.equals("wgs84")?1:0)+"&t="+t+"&m=0","com.autonavi.minimap","高德地图"));}
  else links.add(new Link("androidamap://poi?sourceApplication="+app+"&keywords="+e(query)+"&dev=0","com.autonavi.minimap","高德地点搜索"));
  links.add(new Link("baidumap://map/direction?destination="+e(point)+"&coord_type="+(crs.equals("gcj02")?"gcj02":"wgs84")+"&mode="+mode+"&src=andr.manman.zhuhai","com.baidu.BaiduMap","百度地图"));
  // geo: defaults to WGS84. Never pass GCJ02 coordinates as a WGS84 geo URI.
  links.add(new Link(use&&crs.equals("wgs84")?"geo:"+lat+","+lon+"?q="+e(lat+","+lon+"("+name+")"):"geo:0,0?q="+e(query),"","其他地图"));
  links.add(new Link("https://uri.amap.com/search?keyword="+e(query)+"&view=map&src=manman.zhuhai","","地图网页搜索"));
  return links;
 }
}
