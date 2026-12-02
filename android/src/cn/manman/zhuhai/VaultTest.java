package cn.manman.zhuhai;
import java.nio.file.*;import java.util.*;import java.io.*;import java.security.*;
public class VaultTest {
 public static void main(String[] args)throws Exception{
  // Inputs are sent through stdin by the test runner, not command-line passwords.
  BufferedReader r=new BufferedReader(new InputStreamReader(System.in,"UTF-8"));
  String password=r.readLine(),salt=r.readLine(),wrap=r.readLine(),expected=r.readLine();byte[] key=Vault.decrypt(Vault.key(password.toCharArray(),Base64.getDecoder().decode(salt)),Base64.getDecoder().decode(wrap));byte[] plain=Vault.decrypt(key,Files.readAllBytes(Paths.get(args[0])));StringBuilder hash=new StringBuilder();for(byte b:MessageDigest.getInstance("SHA-256").digest(plain))hash.append(String.format("%02x",b&255));if(!hash.toString().equals(expected))throw new Exception("Payload mismatch");
  boolean failed=false;try{Vault.decrypt(Vault.key("incorrect-password".toCharArray(),Base64.getDecoder().decode(salt)),Base64.getDecoder().decode(wrap));}catch(GeneralSecurityException e){failed=true;}if(!failed)throw new Exception("Wrong password accepted");System.out.println("PASS: native Java decrypts exact trip archive; incorrect password rejected");
 }
}
