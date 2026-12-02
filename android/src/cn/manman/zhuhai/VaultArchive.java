package cn.manman.zhuhai;

import java.io.*;import java.nio.*;import java.util.*;import java.util.zip.*;
import javax.crypto.*;import javax.crypto.spec.*;import java.security.*;

/** Authenticated 64 KiB records keep startup memory independent of the photo archive size. */
final class VaultArchive {
 static final byte[] MAGIC={'M','M','V','2','\n'};static final int CHUNK=65536;
 static final long MAX_ARCHIVE=256L*1024*1024;
 private static byte[] read(DataInputStream in,int size)throws IOException{byte[] b=new byte[size];in.readFully(b);return b;}
 private static byte[] aad(long sequence,int size){return ByteBuffer.allocate(17).put(MAGIC).putLong(sequence).putInt(size).array();}
 static void decrypt(InputStream source,OutputStream target,byte[] key)throws Exception{
  DataInputStream input=new DataInputStream(new BufferedInputStream(source,8192));if(!Arrays.equals(MAGIC,read(input,5))||key.length!=32)throw new GeneralSecurityException("Invalid archive format");
  long sequence=0,total=0;
  for(;;){int size=input.readInt();if(size<0||size>CHUNK||total+size>MAX_ARCHIVE||sequence>4096)throw new GeneralSecurityException("Invalid archive record");byte[] nonce=read(input,12),ciphertext=read(input,size+16),plain=null;
   try{Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");cipher.init(Cipher.DECRYPT_MODE,new SecretKeySpec(key,"AES"),new GCMParameterSpec(128,nonce));cipher.updateAAD(aad(sequence,size));plain=cipher.doFinal(ciphertext);
    if(plain.length!=size)throw new GeneralSecurityException();if(size==0){if(input.read()!=-1)throw new GeneralSecurityException("Trailing archive data");return;}target.write(plain);total+=size;sequence++;
   }finally{Arrays.fill(ciphertext,(byte)0);if(plain!=null)Arrays.fill(plain,(byte)0);}
  }
 }
 static void extract(File archive,File root)throws Exception{
  if(!root.isDirectory()&&!root.mkdirs())throw new IOException("Cannot create content directory");String prefix=root.getCanonicalPath()+File.separator;long total=0;int count=0;
  try(ZipInputStream zip=new ZipInputStream(new BufferedInputStream(new FileInputStream(archive),8192))){ZipEntry entry;byte[] buffer=new byte[8192];
   while((entry=zip.getNextEntry())!=null){if(++count>10000)throw new IOException("Too many archive entries");File dest=new File(root,entry.getName());if(!dest.getCanonicalPath().startsWith(prefix))throw new GeneralSecurityException("Unsafe archive path");if(entry.isDirectory()){if(!dest.isDirectory()&&!dest.mkdirs())throw new IOException();continue;}
    File parent=dest.getParentFile();if(!parent.isDirectory()&&!parent.mkdirs())throw new IOException();long size=0;try(OutputStream out=new BufferedOutputStream(new FileOutputStream(dest),8192)){int n;while((n=zip.read(buffer))!=-1){size+=n;total+=n;if(size>32L*1024*1024||total>MAX_ARCHIVE)throw new IOException("Expanded archive limit");out.write(buffer,0,n);}}
   }
  }if(!new File(root,"index.html").isFile())throw new IOException("Travel homepage missing");
 }
 static void prepare(InputStream encrypted,byte[] key,File root,File cache)throws Exception{
  if(!cache.isDirectory()&&!cache.mkdirs())throw new IOException();File temporary=File.createTempFile("trip-verified-",".zip",cache);
  try{try(InputStream in=encrypted;FileOutputStream out=new FileOutputStream(temporary)){decrypt(in,out,key);out.getFD().sync();}extract(temporary,root);}finally{temporary.delete();}
 }
}
