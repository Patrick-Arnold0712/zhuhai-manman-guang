package cn.manman.zhuhai;
import java.math.BigDecimal;import java.util.*;import java.util.regex.*;

/** Adapted from the user-authorized EasySpend StatementImporter notification contract.
 * Keep uncertain receipts out of automatic posted totals; never treat chat text as a payment. */
public final class PaymentParser {
 public static final class Receipt { public long minor;public String merchant,channel,direction,currency="CNY",reason="";public boolean clear; }
 private static final Pattern AMOUNT=Pattern.compile("(?:[¥￥]\\s*((?:[0-9]{1,3}(?:,[0-9]{3})+|[0-9]+)(?:\\.[0-9]{1,2})?)(?![0-9.,])|(?<![0-9.,])((?:[0-9]{1,3}(?:,[0-9]{3})+|[0-9]+)(?:\\.[0-9]{1,2})?)\\s*元)");
 private static final Pattern MERCHANT=Pattern.compile("(?:收款方|商户名称|消费商户|交易对方|收款商户|商户)[：: ]+([^\\n，,。；;¥￥]{1,60})");
 private static final Pattern TO=Pattern.compile("(?:已向|向|在)\\s*([^\\s，,。：:()（）¥￥]{2,36}?)(?=\\s*(?:支付|付款|消费|扣款|扣费|人民币|￥|¥|[0-9]+(?:\\.[0-9]{1,2})?元))");
 private static boolean has(String s,String... words){for(String w:words)if(s.contains(w))return true;return false;}
 public static Receipt parse(String pkg,String title,String body){
  if(!("com.tencent.mm".equals(pkg)||"com.eg.android.AlipayGphone".equals(pkg))||body==null||title==null||body.length()>8000||title.length()>200)return null;
  String text=(title+"\n"+body).trim();
  if(has(text,"语音通话","视频通话","邀请你加入","撤回了一条消息","验证码","登录验证","支付失败","付款失败","交易关闭","支付取消","等待付款","待付款","请付款","支付提醒","优惠券","免费提现额度","免费提现次数","待支付","红包待领取"))return null;
  // WeChat ordinary conversations must not become ledger entries, even if they mention money.
  boolean trusted=has(title,"微信支付","收款助手","支付宝","支付成功","扣款通知","扣费通知","退款通知","服务通知");
  if(!trusted)return null;
  if(!has(text,"支付成功","付款成功","已向","成功支付","扣款成功","扣费成功","自动扣款","退款成功","退款到账","收款到账","收款成功","已到账","收款金额","支付金额","付款金额","消费金额","转账成功","提现成功"))return null;
  Matcher m=AMOUNT.matcher(text);Set<Long> values=new LinkedHashSet<>();while(m.find())try{String value=(m.group(1)!=null?m.group(1):m.group(2)).replace(",","");long n=new BigDecimal(value).movePointRight(2).longValueExact();if(n>0&&n<=999999999)values.add(n);}catch(Exception ignored){}
  if(values.isEmpty())return null;Receipt r=new Receipt();r.minor=values.iterator().next();r.channel=pkg.equals("com.tencent.mm")?"wechat":"alipay";
  r.direction=has(text,"退款成功","退款到账")?"refund":has(text,"提现成功","转账成功")?"transfer":has(text,"收款到账","收款成功","已到账","收款金额")&&!has(text,"已向","付款成功","支付成功")?"income":"expense";
  Matcher merchant=MERCHANT.matcher(body),to=TO.matcher(body);r.merchant=merchant.find()?merchant.group(1).trim():to.find()?to.group(1).trim():r.channel.equals("wechat")?"微信支付":"支付宝";
  r.clear=values.size()==1&&!has(text,"余额","账户余额","含优惠","原价","交易摘要","条新消息","笔交易")&&!has(title,"服务通知");
  if(!r.clear)r.reason=values.size()>1?"通知含多个金额，请核对实际支付金额。":"通知字段不完整，请核对。";
  if(has(text,"港币","HKD","HK$","澳门元","MOP")){r.clear=false;r.reason="通知含外币，请核对币种与支付金额。";r.currency=has(text,"港币","HKD","HK$")?"HKD":"MOP";}
  return r;
 }
 private PaymentParser(){}
}
