import {SQLiteBucket} from './sqlite-bucket.mjs';
if(!process.env.DATABASE_FILE||!process.argv[2])throw Error('Set DATABASE_FILE and supply a backup destination.');
const bucket=new SQLiteBucket(process.env.DATABASE_FILE);try{await bucket.backup(process.argv[2]);console.log('Consistent SQLite backup complete. Treat it as private data.');}finally{bucket.close();}
