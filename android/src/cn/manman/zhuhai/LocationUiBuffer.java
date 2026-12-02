package cn.manman.zhuhai;

/** Retains only the newest update while the activity is hidden or the page is loading. */
final class LocationUiBuffer {
 private final long interval;private String pending,lastSent;private long sentAt=Long.MIN_VALUE;
 LocationUiBuffer(long interval){this.interval=interval;}
 synchronized void offer(String value){if(value!=null)pending=value.equals(lastSent)?null:value;}
 synchronized long delay(long now){return sentAt==Long.MIN_VALUE?0:Math.max(0,interval-(now-sentAt));}
 synchronized String take(long now,boolean visible,boolean ready){if(!visible||!ready||pending==null||delay(now)>0)return null;String value=pending;pending=null;if(value.equals(lastSent))return null;lastSent=value;sentAt=now;return value;}
 synchronized boolean hasPending(){return pending!=null;}
}
