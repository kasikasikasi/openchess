// Runs the app on your own computer, with no cloud and no packages: node server/start.mjs
// The same code as on Cloudflare. Here it gets what it needs from Node: one SQLite file per user, a clock and the files in site/.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {registerHooks} from 'node:module';import {fileURLToPath,pathToFileURL} from 'node:url';
const varna=process.emitWarning;process.emitWarning=(m,...a)=>/SQLite|registerHooks/.test(String(m))||varna.call(process,m,...a);
const {DatabaseSync}=await import('node:sqlite');
const HAR=path.dirname(fileURLToPath(import.meta.url)),SITE=path.join(HAR,'../site'),env=globalThis.process.env;
// .env is read if it exists. What is already set in the environment wins.
try{process.loadEnvFile(path.join(HAR,'../.env'))}catch{}
const DATA=path.resolve(env.DATA||path.join(HAR,'../data')),PORT=+(env.PORT||4000),VARD=env.HOST||(env.PASSWORD?'0.0.0.0':'127.0.0.1');fs.mkdirSync(DATA,{recursive:true});

// Two things only exist at Cloudflare: the base class for a box (a Durable Object), and wasm as a module. The engine gets its own thread (motor-trad.mjs).
class DurableObject{constructor(ctx,env){this.ctx=ctx;this.env=env}}globalThis.__DurableObject=DurableObject;
registerHooks({resolve:(s,c,n)=>s=='cloudflare:workers'?{url:'mem:workers',shortCircuit:true}:n(s=='./motor.mjs'?'./motor-trad.mjs':s,c),load:(u,c,n)=>u=='mem:workers'?{format:'module',source:'export const DurableObject=globalThis.__DurableObject',shortCircuit:true}:u.endsWith('.wasm')?{format:'module',source:`import fs from 'node:fs';export default await WebAssembly.compile(fs.readFileSync(new URL(${JSON.stringify(u)})))`,shortCircuit:true}:n(u,c)});

// A box: one SQLite file, one clock, and one call at a time to the methods.
const LADOR=new Map;
function lada(Klass,E,namn){const fil=path.join(DATA,namn.replace(/[^a-z0-9_-]/gi,c=>'_'+c.charCodeAt(0).toString(16))+'.sqlite'),db=new DatabaseSync(fil);db.exec('PRAGMA journal_mode=WAL;PRAGMA synchronous=NORMAL;CREATE TABLE IF NOT EXISTS _klocka(id INTEGER PRIMARY KEY,t INTEGER)');
 const S=new Map,rad=(s,a)=>{let q=S.get(s);if(!q)S.set(s,q=db.prepare(s));const v=a.map(x=>x===undefined?null:x instanceof ArrayBuffer?new Uint8Array(x):typeof x=='boolean'?+x:x);return/^\s*(SELECT|PRAGMA)/i.test(s)?q.all(...v).map(r=>{for(const k in r)if(r[k] instanceof Uint8Array)r[k]=r[k].slice().buffer;return r}):(q.run(...v),[])};
 let T=null;const klocka={getAlarm:async()=>rad('SELECT t FROM _klocka WHERE id=1',[])[0]?.t??null,setAlarm:async t=>{t=+t;rad('INSERT OR REPLACE INTO _klocka VALUES(1,?)',[t]);stall(t)},deleteAlarm:async()=>{rad('DELETE FROM _klocka',[]);clearTimeout(T)}};
 const stall=t=>{clearTimeout(T);T=setTimeout(ring,Math.max(0,Math.min(t-Date.now(),2**31-1)))},ring=async()=>{const t=await klocka.getAlarm();if(t==null)return;if(t>Date.now()+5)return stall(t);rad('DELETE FROM _klocka',[]);try{await o.alarm()}catch(e){console.error('clock',namn,e.message);if(await klocka.getAlarm()==null)await klocka.setAlarm(Date.now()+5000)}};
 const o=new Klass({storage:{sql:{exec:(s,...a)=>({toArray:()=>rad(s,a)})},...klocka}},E);const kvar=rad('SELECT t FROM _klocka WHERE id=1',[])[0];if(kvar)stall(kvar.t);return o}
const MIME={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json',csv:'text/csv; charset=utf-8',txt:'text/plain; charset=utf-8',wasm:'application/wasm',svg:'image/svg+xml',png:'image/png',woff2:'font/woff2',mp3:'audio/mpeg'};
const sajt={async fetch(r){const u=new URL(typeof r=='string'?r:r.url),f=path.join(SITE,decodeURIComponent(u.pathname));if(!f.startsWith(SITE+path.sep)||!fs.existsSync(f)||fs.statSync(f).isDirectory())return new Response('not found',{status:404});const s=fs.statSync(f),etag=`"${s.size.toString(36)}-${Math.round(s.mtimeMs).toString(36)}"`,h={'content-type':MIME[f.split('.').pop()]||'application/octet-stream',etag};
 return r.headers?.get?.('if-none-match')==etag?new Response(null,{status:304,headers:h}):new Response(fs.readFileSync(f),{headers:h})}};

// If you are logged in with ant auth login no key is needed, the package finds the login itself.
const claudeInloggad=()=>{if(env.ANTHROPIC_AUTH_TOKEN||env.ANTHROPIC_PROFILE)return'1';const d=env.ANTHROPIC_CONFIG_DIR||path.join(os.homedir(),'.config/anthropic');try{return fs.readdirSync(path.join(d,'credentials')).some(f=>f.endsWith('.json'))?'1':''}catch{return''}};
const {default:app,Hem}=await import('./worker.js'),E={...env,SAJT:sajt,LOKALT:env.PASSWORD?'':'1',CLAUDE_INLOGGAD:claudeInloggad()};
E.HEM={idFromName:n=>n,get:n=>{let o=LADOR.get(n);if(!o)LADOR.set(n,o=lada(Hem,E,n));return o}};
// Boxes with a clock running carry on where they were when the computer was turned off.
for(const f of fs.readdirSync(DATA).filter(f=>f.endsWith('.sqlite')))E.HEM.get(f.slice(0,-7).replace(/_([0-9a-f]{2})/g,(_,x)=>String.fromCharCode(parseInt(x,16))));
http.createServer(async(q,a)=>{try{const B=[];let n=0;for await(const b of q){n+=b.length;if(n>4e6)return a.writeHead(413).end();B.push(b)}const h=new Headers;for(const[k,v]of Object.entries(q.headers))if(!/^(connection|host|content-length|transfer-encoding|x-ver|cf-)/.test(k))h.set(k,[].concat(v).join(', '));h.set('cf-connecting-ip',q.socket.remoteAddress||'?');
 const https=q.headers['x-forwarded-proto']=='https',r=await app.fetch(new Request(`${https?'https':'http'}://${q.headers.host||'localhost'}${q.url}`,{method:q.method,headers:h,...(['GET','HEAD'].includes(q.method)?{}:{body:Buffer.concat(B)})}),E),H={};r.headers.forEach((v,k)=>{if(k!='set-cookie')H[k]=v});const K=r.headers.getSetCookie();if(K.length)H['set-cookie']=https?K:K.map(k=>k.replace('; Secure',''));if(!https)delete H['strict-transport-security'];a.writeHead(r.status,H);a.end(q.method=='HEAD'?undefined:Buffer.from(await r.arrayBuffer()))}catch(e){console.error(q.method,q.url,e.message);a.headersSent||a.writeHead(500);a.end()}}).listen(PORT,VARD,()=>console.log(`\n  Ready. Open http://localhost:${PORT}\n`)).on('error',e=>{console.error(e.code=='EADDRINUSE'?`Port ${PORT} is taken. Try PORT=4001 npm start`:e.message);process.exit(1)});
