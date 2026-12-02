package cn.manman.zhuhai;
import java.net.URI;

final class PlatformLinks {
 static String packageName(String id){if("meituan".equals(id))return "com.sankuai.meituan";if("dianping".equals(id))return "com.dianping.v1";throw new IllegalArgumentException("Unknown platform");}
 static String home(String id){packageName(id);return "meituan".equals(id)?"https://www.meituan.com/":"https://www.dianping.com/";}
 private static boolean domain(String host,String allowed){return host.equals(allowed)||host.endsWith("."+allowed);}
 static boolean valid(String id,String value){try{packageName(id);URI uri=new URI(value);String host=uri.getHost();if(!"https".equalsIgnoreCase(uri.getScheme())||host==null||uri.getUserInfo()!=null||uri.getPort()!=-1||value.length()>8192)return false;host=host.toLowerCase(java.util.Locale.ROOT);return "meituan".equals(id)?domain(host,"meituan.com")||domain(host,"meituan.net"):domain(host,"dianping.com")||domain(host,"dpurl.cn");}catch(Exception e){return false;}}
}
