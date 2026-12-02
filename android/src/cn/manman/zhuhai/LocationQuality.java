package cn.manman.zhuhai;

final class LocationQuality {
 static final class Sample {final double lat,lon;final float accuracy;final long time;Sample(double lat,double lon,float accuracy,long time){this.lat=lat;this.lon=lon;this.accuracy=accuracy;this.time=time;}}
 static boolean accept(long now,Sample previous,Sample next){
  if(next==null||!Double.isFinite(next.lat)||!Double.isFinite(next.lon)||Math.abs(next.lat)>90||Math.abs(next.lon)>180||!Float.isFinite(next.accuracy)||next.accuracy<0||now-next.time>120000||next.time>now+10000)return false;
  if(previous==null)return true;if(next.time<previous.time)return false;
  if(next.time==previous.time&&next.accuracy>=previous.accuracy)return false;
  // Do not replace a fresh accurate GPS fix with a coarse network fix.
  if(now-previous.time<30000&&next.accuracy>Math.max(35,previous.accuracy*2))return false;
  return true;
 }
}
