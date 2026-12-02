package cn.manman.zhuhai;
import java.util.*;import android.net.Uri;
/** Bounded local diagnostics; deliberately excludes URL queries, coordinates and console text. */
final class MapLoadCheck {
 private final ArrayDeque<String> rows=new ArrayDeque<>();
 synchronized void note(String code,Uri uri){String host=uri==null?"local":uri.getHost();if(host==null)host="local";if(host.length()>90)host=host.substring(0,90);if(rows.size()>=10)rows.removeFirst();rows.addLast(code+" · "+host);}
 synchronized void console(String message){String code=message!=null&&message.toLowerCase(Locale.ROOT).contains("webgl")?"WEBGL":message!=null&&message.contains("Content Security Policy")?"CONTENT_POLICY":"SCRIPT_ERROR";note(code,null);}
 synchronized String report(){StringBuilder s=new StringBuilder("地图连接记录（不含坐标或密钥）");if(rows.isEmpty())s.append("\n暂无连接错误记录");for(String row:rows)s.append('\n').append(row);return s.toString();}
}
