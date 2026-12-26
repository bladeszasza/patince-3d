// Egyszerű helyi kiszolgáló: node tools/serve.mjs  ->  http://localhost:5181
import http from 'node:http';import {readFile} from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json'};
http.createServer(async(q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p==='/')p='/index.html';
const f=path.join(root,p);if(!f.startsWith(root)){r.writeHead(403).end();return}
try{const b=await readFile(f);r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream','cache-control':'no-store'}).end(b)}catch{r.writeHead(404).end('404')}}).listen(5181,'127.0.0.1',()=>console.log('http://localhost:5181'));
