package cn.manman.zhuhai;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.regex.*;
import java.util.zip.*;

/** Reads encrypted transport formats only. It never writes archive entries to disk. */
final class MapConfigImport {
 static final int MAX_BYTES=16384;
 private static final byte[] MAGIC={'M','M','A','P','1'};
 static byte[] read(InputStream input)throws IOException {
  if(input==null)throw new IOException("Empty input");
  ByteArrayOutputStream out=new ByteArrayOutputStream();byte[] buffer=new byte[1024];int n;
  while((n=input.read(buffer))!=-1){if(out.size()+n>MAX_BYTES)throw new IOException("Oversized configuration");out.write(buffer,0,n);}
  return out.toByteArray();
 }
 private static boolean raw(byte[] value){if(value.length<33)return false;for(int i=0;i<MAGIC.length;i++)if(value[i]!=MAGIC[i])return false;return true;}
 static byte[] decode(byte[] input)throws IOException {
  if(input==null||input.length>MAX_BYTES)throw new IOException("Invalid configuration");
  if(input.length>3&&input[0]=='P'&&input[1]=='K')return zip(input);
  Matcher m=Pattern.compile("(?m)^MMAP1:([A-Za-z0-9+/]{32,12000}={0,2})[\\t ]*\\r?$").matcher(new String(input,StandardCharsets.UTF_8).replace("\uFEFF",""));
  if(!m.find()){if(raw(input))return input.clone();throw new IOException("No encrypted code");}String code=m.group(1);if(m.find())throw new IOException("Multiple codes");
  try{byte[] value=Base64.getDecoder().decode(code);if(!raw(value))throw new IOException("Invalid encrypted header");return value;}catch(IllegalArgumentException e){throw new IOException("Invalid encrypted code");}
 }
 private static byte[] zip(byte[] input)throws IOException {
  byte[] result=null;int count=0,total=0;
  try(ZipInputStream zip=new ZipInputStream(new ByteArrayInputStream(input))){ZipEntry entry;
   while((entry=zip.getNextEntry())!=null){if(++count>4)throw new IOException("Too many entries");if(entry.isDirectory())continue;byte[] value=read(zip);total+=value.length;if(total>MAX_BYTES)throw new IOException("Oversized archive");
    if(entry.getName().equals("amap.mmconfig")){if(result!=null||!raw(value))throw new IOException("Invalid encrypted entry");result=value;}else Arrays.fill(value,(byte)0);
   }
  }if(result==null)throw new IOException("Encrypted configuration missing");return result;
 }
}
