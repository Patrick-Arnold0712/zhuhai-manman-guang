package cn.manman.zhuhai;
import android.content.*;import android.security.keystore.*;import android.util.Base64;import java.security.*;import java.util.*;import javax.crypto.*;import javax.crypto.spec.GCMParameterSpec;import org.json.*;

// Credentials stay in private app storage, encrypted by this device's non-exportable Keystore key.
// The password is never stored. AAD prevents substituting an online token for a local unlock record.
public final class RememberedLogin {
 private static final String ALIAS="manman.remembered.v1",PREFS="remembered-login";
 private static SecretKey key(boolean create)throws Exception{
  KeyStore store=KeyStore.getInstance("AndroidKeyStore");store.load(null);
  if(store.containsAlias(ALIAS))return (SecretKey)store.getKey(ALIAS,null);
  if(!create)throw new GeneralSecurityException("No remembered key");
  KeyGenerator g=KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES,"AndroidKeyStore");
  g.init(new KeyGenParameterSpec.Builder(ALIAS,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT).setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).setKeySize(256).build());return g.generateKey();
 }
 public static synchronized void save(Context context,String slot,JSONObject record)throws Exception{
  if(!Arrays.asList("local","remote").contains(slot))throw new GeneralSecurityException();
  byte[] plain=record.toString().getBytes("UTF-8");
  try{Cipher c=Cipher.getInstance("AES/GCM/NoPadding");c.init(Cipher.ENCRYPT_MODE,key(true));c.updateAAD((context.getPackageName()+":"+slot).getBytes("UTF-8"));byte[] encrypted=c.doFinal(plain),iv=c.getIV();if(iv.length!=12)throw new GeneralSecurityException();byte[] out=new byte[iv.length+encrypted.length];System.arraycopy(iv,0,out,0,iv.length);System.arraycopy(encrypted,0,out,iv.length,encrypted.length);if(!context.getSharedPreferences(PREFS,0).edit().putString(slot,Base64.encodeToString(out,Base64.NO_WRAP)).commit())throw new java.io.IOException("Remembered login not saved");}finally{Arrays.fill(plain,(byte)0);}
 }
 public static synchronized JSONObject load(Context context,String slot)throws Exception{
  String saved=context.getSharedPreferences(PREFS,0).getString(slot,"");if(saved.isEmpty())return null;if(saved.length()>32768)throw new GeneralSecurityException();byte[] data=Base64.decode(saved,Base64.NO_WRAP);if(data.length<28)throw new GeneralSecurityException();Cipher c=Cipher.getInstance("AES/GCM/NoPadding");c.init(Cipher.DECRYPT_MODE,key(false),new GCMParameterSpec(128,data,0,12));c.updateAAD((context.getPackageName()+":"+slot).getBytes("UTF-8"));byte[] plain=c.doFinal(data,12,data.length-12);try{return new JSONObject(new String(plain,"UTF-8"));}finally{Arrays.fill(plain,(byte)0);}
 }
 public static boolean exists(Context c,String slot){return c.getSharedPreferences(PREFS,0).contains(slot);}
 public static void remove(Context c,String slot){c.getSharedPreferences(PREFS,0).edit().remove(slot).commit();}
 public static synchronized void clear(Context c){c.getSharedPreferences(PREFS,0).edit().clear().commit();try{KeyStore ks=KeyStore.getInstance("AndroidKeyStore");ks.load(null);if(ks.containsAlias(ALIAS))ks.deleteEntry(ALIAS);}catch(Exception ignored){}}
}
