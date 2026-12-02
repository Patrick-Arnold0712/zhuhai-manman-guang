import {DatabaseSync,backup} from 'node:sqlite';
import {mkdirSync} from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';

// R2-compatible subset used by the existing API. Conditional writes stay atomic
// in SQLite, including when the two members submit choices concurrently.
export class SQLiteBucket {
 constructor(filename){
  mkdirSync(path.dirname(filename),{recursive:true,mode:0o700});
  this.db=new DatabaseSync(filename);
  this.db.exec(`PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA busy_timeout=5000;
   CREATE TABLE IF NOT EXISTS objects (key TEXT PRIMARY KEY, body TEXT NOT NULL, etag TEXT NOT NULL, updated_at INTEGER NOT NULL);`);
  this.select=this.db.prepare('SELECT body,etag FROM objects WHERE key=?');
  this.insert=this.db.prepare('INSERT INTO objects VALUES (?,?,?,?) ON CONFLICT(key) DO NOTHING');
  this.update=this.db.prepare('UPDATE objects SET body=?,etag=?,updated_at=? WHERE key=? AND etag=?');
  this.upsert=this.db.prepare('INSERT INTO objects VALUES (?,?,?,?) ON CONFLICT(key) DO UPDATE SET body=excluded.body,etag=excluded.etag,updated_at=excluded.updated_at');
  this.remove=this.db.prepare('DELETE FROM objects WHERE key=?');
 }
 async get(key){const row=this.select.get(key);return row?{etag:row.etag,json:async()=>JSON.parse(row.body)}:null;}
 async put(key,body,options={}){
  const etag=randomUUID(),headers=options.onlyIf,now=Date.now();let result;
  if(headers?.get('if-none-match')==='*')result=this.insert.run(key,String(body),etag,now);
  else if(headers?.get('if-match'))result=this.update.run(String(body),etag,now,key,headers.get('if-match').replace(/^"|"$/g,''));
  else result=this.upsert.run(key,String(body),etag,now);
  return result.changes?{etag}:null;
 }
 async delete(key){this.remove.run(key);}
 pruneExpired(now=Date.now()){
  for(const row of this.db.prepare("SELECT key,body FROM objects WHERE key LIKE 'pair/v1/sessions/%' OR key LIKE 'pair/v1/limits/%'").iterate()){
   try{const value=JSON.parse(row.body);if((value.expires_at??value.reset_at??Infinity)<=now)this.remove.run(row.key);}catch{/* Leave unexpected records for inspection instead of deleting user data. */}
  }
 }
 async backup(filename){mkdirSync(path.dirname(filename),{recursive:true,mode:0o700});return backup(this.db,filename);}
 close(){this.db.close();}
}
