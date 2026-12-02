package cn.manman.zhuhai;
import android.content.*;import android.os.*;

/** Local-only crash facts: excludes exception messages, credentials and coordinates. */
final class StartupDiagnostics {
 static void stage(Context c,String value){try{c.getSharedPreferences("startup-check",0).edit().putString("stage",value).commit();}catch(Throwable ignored){}}
 static void failure(Context c,Throwable e){try{StringBuilder text=new StringBuilder(e.getClass().getSimpleName());int n=0;for(StackTraceElement f:e.getStackTrace()){if(!f.getClassName().startsWith("cn.manman.zhuhai."))continue;text.append('\n').append(f.getClassName()).append('#').append(f.getMethodName()).append(':').append(f.getLineNumber());if(++n>=8)break;}c.getSharedPreferences("startup-check",0).edit().putString("failure",text.toString()).putLong("time",System.currentTimeMillis()).commit();}catch(Throwable ignored){}}
 static void install(Context c){final Context app=c.getApplicationContext();final Thread.UncaughtExceptionHandler previous=Thread.getDefaultUncaughtExceptionHandler();Thread.setDefaultUncaughtExceptionHandler((thread,e)->{failure(app,e);if(previous!=null)previous.uncaughtException(thread,e);});}
 static String report(Context c){android.content.SharedPreferences p=c.getSharedPreferences("startup-check",0);return "珠海慢慢逛 1.8.5 · 启动检查\nAndroid "+Build.VERSION.RELEASE+"\n手机："+Build.MANUFACTURER+" "+Build.MODEL+"\n应用最大内存："+(Runtime.getRuntime().maxMemory()/1048576)+"MB\n启动阶段："+p.getString("stage","尚未打开行程")+"\n最近问题："+p.getString("failure","没有记录")+"\n本检查不含密码、账号、密钥、坐标，不自动上传。";}
}
