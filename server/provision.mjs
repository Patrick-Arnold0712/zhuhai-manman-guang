import fs from 'node:fs';
import path from 'node:path';
import {randomBytes} from 'node:crypto';
import {digest,passwordHash} from './pair-api.mjs';
// Read the two member records from stdin; never put passwords in command lines.
let input='';for await(const chunk of process.stdin){input+=chunk;if(input.length>10000)throw Error('Input too long');}
const members=JSON.parse(input);
if(!Array.isArray(members)||members.length!==2||new Set(members.map(m=>m.id)).size!==2||!members.every(m=>['me','partner'].includes(m.id)&&/^1\d{10}$/.test(m.phone)&&typeof m.password==='string'&&m.password.length>=12&&m.password.length<=128)||new Set(members.map(m=>m.phone)).size!==2)throw Error('Exactly two distinct allowed phones and strong passwords are required.');
const pepper=randomBytes(48).toString('base64'),accounts=[];
for(const member of members){const salt=randomBytes(24).toString('base64');accounts.push({id:member.id,label:member.id==='me'?'我':'男朋友',phone_hash:await digest(member.phone),salt,password_hash:await passwordHash(member.password,salt,pepper)});}
const output=path.resolve(process.argv[2]||'secrets/accounts.json');fs.mkdirSync(path.dirname(output),{recursive:true,mode:0o700});
fs.writeFileSync(output,JSON.stringify({AUTH_PEPPER:pepper,PAIR_ACCOUNTS_JSON:JSON.stringify(accounts)},null,2),{flag:'wx',mode:0o600});
console.log('Created server-only hashed account configuration. No plaintext passwords saved.');
