import {spawn} from 'node:child_process';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const child=spawn(process.execPath,[path.join(here,'serve-web.mjs')],{stdio:['pipe','inherit','inherit'],windowsHide:true});
child.stdin.end(JSON.stringify({amapKey:process.env.AMAP_WEBSERVICE_KEY||'',amapJsKey:process.env.AMAP_JS_KEY||'',amapSecurityJsCode:process.env.AMAP_SECURITY_JS_CODE||''})+'\n');
child.on('exit',code=>process.exit(code||0));process.on('SIGINT',()=>child.kill());
