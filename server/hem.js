// The box: one Durable Object per user with the progress, the games from chess.com, the engine's answers and the bought sentences. Who may open it is decided in worker.js.
import {DurableObject} from 'cloudflare:workers';
import modul from './sf.wasm';
import {start,ga as motor} from './motor.mjs';
import {omvandla,urPgn,urManad,partiId,ga,slutlage} from './parti.js';
import {sammaNyckel,slump,losenhash,rattNamn} from './lagin.js';
import {DJUP,LINJER,DJUPARE,NODER,kort,tips,KORTVERSION} from './kort.js';
import {rad,FALT} from '../site/historik.js';
import {tolkaNamn} from '../site/bedom.js';
const UA={'user-agent':'schackapp/1.0'},VART=5*60e3,FORSTA=10,PER_VARV=6;
// chess.com has the games in two files, PGN and JSON. Both lag, sometimes by minutes and sometimes by an hour, and which one is first varies. That is why both are read every time.
// JAKT: when the app is open the server reads this often, and for this long after the app last asked.
const JAKT=30e3,JAKTTID=12*60e3;
export const json=(x,s=200)=>Response.json(x,{status:s,headers:{'cache-control':'no-store'}});
export class Hem extends DurableObject{
 constructor(c,e){super(c,e);const q=this.q=(s,...a)=>c.storage.sql.exec(s,...a).toArray();
  q('CREATE TABLE IF NOT EXISTS framsteg(id INTEGER PRIMARY KEY,json TEXT,t INTEGER)');q('CREATE TABLE IF NOT EXISTS kopior(dag TEXT PRIMARY KEY,json TEXT,t INTEGER)');
  q('CREATE TABLE IF NOT EXISTS partier(id TEXT PRIMARY KEY,slutade INTEGER,info TEXT,pgn TEXT,status TEXT,kort TEXT,kortv INTEGER,fel TEXT)');q('CREATE INDEX IF NOT EXISTS senast ON partier(slutade)');
  q('CREATE TABLE IF NOT EXISTS varden(id TEXT,i INTEGER,v TEXT,PRIMARY KEY(id,i)) WITHOUT ROWID');q('CREATE TABLE IF NOT EXISTS lagrat(k TEXT PRIMARY KEY,v TEXT)');q('CREATE TABLE IF NOT EXISTS gammalt(man TEXT PRIMARY KEY,json TEXT)');q('CREATE TABLE IF NOT EXISTS djup(id TEXT,i INTEGER,klar INTEGER DEFAULT 0,PRIMARY KEY(id,i)) WITHOUT ROWID');q('CREATE TABLE IF NOT EXISTS ljud(k TEXT PRIMARY KEY,b BLOB,t INTEGER)');
  // Without these every alarm reads the whole tables, and the free plan's five million rows read per day run out.
  q('CREATE INDEX IF NOT EXISTS djup_kvar ON djup(id,i) WHERE klar=0');q("CREATE INDEX IF NOT EXISTS partier_ko ON partier(slutade) WHERE status='ko'");q("CREATE INDEX IF NOT EXISTS partier_kort ON partier(kortv) WHERE status='klar'");this.kops=new Map}
 // CHESS_API and JAKT are only set in the tests.
 get api(){return`${this.env.CHESS_API||'https://api.chess.com/pub/player/'}${this.namn.toLowerCase()}/`}
 // A friend's box carries the friend's chess.com name. The owner's box has no name saved, it is in wrangler.jsonc.
 get namn(){return this.vems??=this.las('vem')||this.env.NAMN}
 get van(){return!!this.las('vem')}
 // The clock is started by the first call from the app, never by the object that only runs the engine (see djupare).
 igang(){return this.startad??=(async()=>{if(await this.ctx.storage.getAlarm()==null)await this.ctx.storage.setAlarm(Date.now()+1000)})()}
 las(k){const r=this.q('SELECT v FROM lagrat WHERE k=?',k)[0];return r?JSON.parse(r.v):null}
 satt(k,v){this.q('INSERT OR REPLACE INTO lagrat VALUES(?,?)',k,JSON.stringify(v))}
 /* the friends' accounts live in an object of their own: name, salt, hash and which password in order */
 signer(){let k=this.las('signer');if(!k)this.satt('signer',k=slump(32));return k}
 async konto(namn,losen){const id=namn.toLowerCase(),f=this.las('konto:'+id),salt=slump(16),k={namn,salt,hash:await losenhash(losen,salt),ver:(f?.ver||0)+1};this.satt('konto:'+id,k);await this.env.HEM.get(this.env.HEM.idFromName('van:'+id)).blir(namn,k.ver);return{namn,ver:k.ver}}
 // Ten wrong tries in 15 minutes from the same address, then that address has to wait. The account itself allows more, so nobody can lock someone else out.
 async loggaIn(namn,losen,ip){const id=String(namn).toLowerCase(),nu=Date.now(),K={['i:'+ip]:10,['n:'+id]:200},F=this.forsoken??=new Map;for(const k in K){const x=F.get(k);if(x&&nu-x.t<9e5&&x.n>=K[k])return{vanta:true}}
  const k=rattNamn(id)?this.las('konto:'+id):null,h=await losenhash(String(losen).slice(0,200),k?.salt||'finns-inte');if(k&&await sammaNyckel(h,k.hash)){F.delete('n:'+id);F.delete('i:'+ip);return{namn:k.namn,ver:k.ver}}
  if(F.size>5000)F.clear();for(const q in K){const x=F.get(q);F.set(q,x&&nu-x.t<9e5?{n:x.n+1,t:x.t}:{n:1,t:nu})}return{}}
 async blir(namn,ver){this.satt('vem',namn);this.satt('ver',ver);this.vems=null}
 // A friend's old games for the stats, one month at a time. The owner's are in historik.json.
 get hamtarGamla(){return this.van}
 async gamla(){if(!this.hamtarGamla)return false;let L=this.las('arkiv');if(!L){const r=await fetch(this.api+'games/archives',{headers:UA,signal:AbortSignal.timeout(20000)});if(r.status!=404&&!r.ok)throw new Error('chess.com answered '+r.status);L=r.ok?((await r.json()).archives||[]).map(u=>u.match(/(\d{4})\/(\d\d)$/)?.[0]).filter(Boolean):[];this.satt('arkiv',L)}
  const m=L.at(-1);if(!m)return false;const[ar,man]=m.split('/');let G;try{G=await this.manad(+ar,+man)}catch(e){const n=(this.las('arkivfel')||0)+1;this.satt('arkivfel',n);if(n<4)throw e;G=[]}
  const R=G.map(p=>{try{return rad(p,null)}catch{return null}}).filter(Boolean);if(R.length)this.q('INSERT OR REPLACE INTO gammalt VALUES(?,?)',m,JSON.stringify(R));this.satt('arkivfel',0);this.satt('arkiv',L.slice(0,-1));return L.length>1}
 /* the progress */
 framsteg(){const r=this.q('SELECT json,t FROM framsteg WHERE id=1')[0];return r||{json:null,t:0}}
 // The client sends along the time it last saw (sag). If someone else has saved since then it gets that state back, merges and sends again. The server sets the time.
 spara(json,t,sag){const f=this.framsteg();if(f.json&&(sag===undefined?t<f.t:sag!==f.t))return{sparat:false,json:f.json,t:f.t};const nu=Date.now(),dag=new Date(nu).toISOString().slice(0,10),ny=Math.max(nu,(f.t||0)+1);if(f.json&&!this.q('SELECT 1 FROM kopior WHERE dag=?',dag).length){this.q('INSERT INTO kopior VALUES(?,?,?)',dag,f.json,f.t);this.q('DELETE FROM kopior WHERE dag NOT IN (SELECT dag FROM kopior ORDER BY dag DESC LIMIT 40)')}this.q('INSERT OR REPLACE INTO framsteg VALUES(1,?,?)',json,ny);return{sparat:true,t:ny}}
 /* the games */
 async manad(ar,m){const u=`${this.api}games/${ar}/${String(m).padStart(2,'0')}`,r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(20000)});if(r.status==404)return[];if(!r.ok)throw new Error('chess.com answered '+r.status);return(await r.json()).games.map(g=>{try{return omvandla(g,this.namn)}catch(e){console.warn('game skipped',e.message);return null}}).filter(Boolean)}
 lagg(p,status='ko'){const{pgn,...info}=p;this.q('INSERT OR IGNORE INTO partier(id,slutade,info,pgn,status) VALUES(?,?,?,?,?)',p.id,p.slutade,JSON.stringify(info),pgn,status)}
 // The two files for the month. A file that hasn't changed since last time gives an empty answer, so asking often is fine. etag is saved only once the games are in.
 async farska(){const d=new Date,U=[];for(const k of d.getUTCDate()==1?[1,0]:[0]){const m=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()-k,1)),u=`games/${m.getUTCFullYear()}/${String(m.getUTCMonth()+1).padStart(2,'0')}`;U.push(u+'/pgn',u)}
  const E=this.las('etag')||{},ny={},R=await Promise.allSettled(U.map(async u=>{const r=await fetch(this.api+u,{headers:E[u]?{...UA,'if-none-match':E[u]}:UA,signal:AbortSignal.timeout(20000)});ny[u]=E[u];if(r.status==304||r.status==404)return[];if(!r.ok)throw new Error('chess.com answered '+r.status);
   const g=u.endsWith('/pgn')?urManad(await r.text(),this.namn):(await r.json()).games.slice(-40).map(g=>{try{return omvandla(g,this.namn)}catch{return null}}).filter(Boolean);ny[u]=r.headers.get('etag');return g}));
  if(R.every(r=>r.status=='rejected'))throw R[0].reason;const nya=this.ta(R.flatMap(r=>r.value||[]).sort((a,b)=>a.slutade-b.slutade));this.satt('etag',ny);return nya}
 ta(g){const fran=this.las('borjat')||0;let nya=0;this.rort=false;for(const p of g)if(p.slutade>=fran){const har=this.q('SELECT id,info FROM partier WHERE id=? OR id=? OR slutade=? LIMIT 1',p.id,p.uuid||p.id,p.slutade)[0];if(!har){this.lagg(p);nya++}else if(p.facit&&!JSON.parse(har.info).facit){const{pgn,...info}=p;this.q('UPDATE partier SET info=?,kortv=0 WHERE id=?',JSON.stringify({...info,id:har.id}),har.id);this.rort=true}}return nya}
 async kolla(farsk=false){if(this.kollar){await this.kollar.catch(()=>{});if(!farsk)return 0}return this.kollar=(async()=>{try{this.satt('forsok',Date.now());let nya=0;
   if(this.las('borjat'))nya=await this.farska();else{const d=new Date,ar=d.getUTCFullYear(),m=d.getUTCMonth()+1,fore=new Date(Date.UTC(ar,m-2,1));let g=await this.manad(ar,m);if(g.length<FORSTA)g=[...await this.manad(fore.getUTCFullYear(),fore.getUTCMonth()+1),...g];g=g.sort((a,b)=>a.slutade-b.slutade).slice(-FORSTA);if(g.length)this.satt('borjat',g[0].slutade);nya=this.ta(g)+(g.length?await this.farska().catch(()=>0):0)}
   this.satt('kollad',{t:Date.now(),fel:null});if(nya||this.rort)await this.vakna();return nya}
  catch(e){this.satt('kollad',{t:this.las('kollad')?.t||0,fel:e.message});throw e}finally{this.kollar=null}})()}
 async vakna(ms=50){const a=await this.ctx.storage.getAlarm();if(a==null||a>Date.now()+ms)await this.ctx.storage.setAlarm(Date.now()+ms)}
 get jakt(){return+this.env.JAKT||JAKT}
 get takt(){return this.las('jakt')>Date.now()?this.jakt:VART}
 async alarm(){let mer=false;try{if(Date.now()-(this.las('forsok')||0)>=this.takt*.95)await this.kolla().catch(e=>console.warn('check',e.message));mer=await this.rakna()||this.kvar();mer=await this.gamla().catch(e=>{console.warn('old games',e.message);return false})||mer}catch(e){console.error('alarm',e.stack||e.message)}
  // A friend who hasn't been in for three days gets a rest. The next visit starts the clock again.
  if(!mer&&this.van&&Date.now()-(this.las('inne')||0)>3*864e5){this.startad=null;return}
  await this.ctx.storage.setAlarm(mer?Date.now()+20:Math.max(Date.now()+500,(this.las('forsok')||0)+this.takt))}
 // A game added while the last position was being analyzed shouldn't wait for the next tick.
 kvar(){return this.q("SELECT 1 FROM partier WHERE status='ko' LIMIT 1").length>0||this.gamlaKort()||this.attDjupa()}
 // A few positions per round, so the server has time to answer in between. The latest game first.
 async rakna(){const p=this.q("SELECT id,pgn,info FROM partier WHERE status='ko' ORDER BY slutade DESC LIMIT 1")[0];if(!p)return await this.gorOmKort()||await this.djupare();
  try{const g=ga(p.pgn),n=this.q('SELECT COUNT(*) n FROM varden WHERE id=?',p.id)[0].n;await start(modul);let i=n;for(;i<g.fens.length&&i<n+PER_VARV;i++){const v=slutlage(g.fens[i])||await motor(g.fens[i],DJUP,LINJER);if(!v.length)throw new Error('the engine gave nothing for position '+i);this.q('INSERT OR REPLACE INTO varden VALUES(?,?,?)',p.id,i,JSON.stringify(v.map(x=>({cp:x.cp,mate:x.mate,pv:x.pv.slice(0,10)}))));await new Promise(r=>setTimeout(r,0))}
   if(i>=g.fens.length){this.q("UPDATE partier SET status='klar' WHERE id=?",p.id);this.djupid=null;await this.kortet(p.id)}}
  catch(e){console.error('game',p.id,e.stack);this.q("UPDATE partier SET status='fel',fel=? WHERE id=?",e.message,p.id)}
  return this.kvar()}
 // The opening names, from the same file the app reads. Without it everything else still comes out right.
 bok(){return this.namnen??=this.env.SAJT.fetch('https://schack/oppningsnamn.csv').then(r=>r.ok?r.text():Promise.reject(new Error('oppningsnamn '+r.status))).then(tolkaNamn).catch(e=>{console.warn(e.message);this.namnen=null;return null})}
 gamlaKort(){return this.q("SELECT 1 FROM partier WHERE status='klar' AND kortv<? LIMIT 1",KORTVERSION).length>0}
 // When the rules have changed the cards are redone, without the engine.
 async gorOmKort(){const p=this.q("SELECT id FROM partier WHERE status='klar' AND kortv<? ORDER BY slutade DESC LIMIT 1",KORTVERSION)[0];if(!p)return false;await this.kortet(p.id);return this.gamlaKort()||this.attDjupa()}
 async kortet(id){let k=null,fel=null;try{k=kort(this.parti(id),await this.bok())}catch(e){fel=e.message;console.error('card',id,e.stack)}for(const i of k?.djup||[])this.q('INSERT OR IGNORE INTO djup(id,i) VALUES(?,?)',id,i);if(k)delete k.djup;this.q('UPDATE partier SET kort=COALESCE(?,kort),kortv=?,fel=? WHERE id=?',k&&JSON.stringify(k),KORTVERSION,fel,id)}
 attDjupa(){return this.q('SELECT 1 FROM djup WHERE klar=0 LIMIT 1').length>0}
 // The deciding positions are analyzed deeper in an object of their own, so this one always has time to answer the app. The card is redone when the game is finished, and then new positions can be added.
 async djupare(){let x=this.djupid&&this.q('SELECT id,i FROM djup WHERE klar=0 AND id=? ORDER BY i LIMIT 1',this.djupid)[0];x||=this.q('SELECT d.id,d.i FROM djup d JOIN partier p ON p.id=d.id WHERE d.klar=0 ORDER BY p.slutade DESC,d.i LIMIT 1')[0];if(!x)return false;this.djupid=x.id;
  try{const p=this.q('SELECT pgn FROM partier WHERE id=?',x.id)[0],f=ga(p.pgn).fens[x.i],v=f&&!slutlage(f)?await this.env.HEM.get(this.env.HEM.idFromName('motor')).tank(f,DJUPARE,LINJER,NODER):null;if(v?.length)this.q('INSERT OR REPLACE INTO varden VALUES(?,?,?)',x.id,x.i,JSON.stringify(v))}catch(e){console.warn('deeper',x.id,x.i,e.message)}
  this.q('UPDATE djup SET klar=1 WHERE id=? AND i=?',x.id,x.i);if(!this.q('SELECT 1 FROM djup WHERE id=? AND klar=0 LIMIT 1',x.id).length)await this.kortet(x.id);return this.attDjupa()}
 async tank(fen,djup,linjer,noder){await start(modul);return(await motor(fen,djup,linjer,noder)).map(x=>({cp:x.cp,mate:x.mate,pv:x.pv.slice(0,10)}))}
 parti(id){const p=this.q('SELECT * FROM partier WHERE id=?',id)[0];if(!p)return null;const info=JSON.parse(p.info),g=ga(p.pgn);return{...info,pgn:p.pgn,status:p.status,fen0:g.fen0,drag:g.drag,klockor:g.klockor,varden:this.q('SELECT v FROM varden WHERE id=? ORDER BY i',id).map(r=>JSON.parse(r.v)),kort:p.kort&&JSON.parse(p.kort)}}
 lista(n=60){const P=this.q('SELECT id,info,status,kort FROM partier ORDER BY slutade DESC LIMIT ?',n).map(p=>({...JSON.parse(p.info),status:p.status,kort:p.kort&&JSON.parse(p.kort),...(p.status=='ko'?{raknat:this.q('SELECT COUNT(*) n FROM varden WHERE id=?',p.id)[0].n}:{})})),k=this.las('kollad');return{partier:P,kollad:k?.t||0,fel:k?.fel||null,snart:this.las('jakt')>Date.now()?(this.las('forsok')||0)+this.jakt:0,tips:tips(P)}}
 async hitta(url){const id=partiId(url);if(!id)throw new Error('That isn\'t a link to a game on chess.com.');if(this.q('SELECT 1 FROM partier WHERE id=?',id).length)return id;const d=new Date;for(let k=0;k<12;k++){const m=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()-k,1)),p=(await this.manad(m.getUTCFullYear(),m.getUTCMonth()+1)).find(p=>p.id==id||p.pgn.includes('/live/'+id));if(p){this.lagg(p);await this.vakna();return p.id}}throw new Error('That game isn\'t in your last twelve months. Paste the moves as text instead. Chess.com calls it PGN.')}
 /* the voice: bought sentences, at most 6,000 saved */
 ljud(k){const r=this.q('SELECT b FROM ljud WHERE k=?',k)[0];return r?.b||null}
 sparaLjud(k,b){this.q('INSERT OR REPLACE INTO ljud VALUES(?,?,?)',k,b,Date.now());this.q('DELETE FROM ljud WHERE k IN (SELECT k FROM ljud ORDER BY t DESC LIMIT -1 OFFSET 6000)')}
 // The same sentence is never bought twice, not even when two ask at once. If the purchase didn't go through, the quota is given back.
 ljudKvot(k,n,tak,van){if(van)tak/=2;if(Date.now()-(this.kops.get(k)||0)<22e3)return'vanta';const d=new Date().toISOString().slice(0,10),x=this.las('ljudkvot'),a=x?.d==d?x.n:0;if(a+n>tak)return'nog';this.kops.set(k,Date.now());this.satt('ljudkvot',{d,n:a+n});return'kop'}
 ljudKlart(k,n,b){this.kops.delete(k);if(b)return this.sparaLjud(k,b);const x=this.las('ljudkvot');if(x)this.satt('ljudkvot',{d:x.d,n:Math.max(0,x.n-n)})}
 async fetch(req){const u=new URL(req.url),v=u.pathname,m=req.method;try{const vem=this.las('vem')||'';if(vem){if(+req.headers.get('x-ver')!==this.las('ver'))return json({fel:'log in'},401);if(Date.now()-(this.las('inne')||0)>36e5){this.satt('inne',Date.now());this.startad=null}}await this.igang();
  if(v=='/api/framsteg'){if(m=='GET'){const f=this.framsteg();return json({vem,...(f.json&&+u.searchParams.get('sag')===f.t?{samma:true,t:f.t}:f)})}if(m=='PUT'){const x=await req.json();if(typeof x.json!='string'||x.json.length>15e5||!Number.isFinite(x.t))return json({fel:'format'},400);// The app was open when someone else logged in: nobody may save into another account.
   if(x.vem!==undefined&&x.vem!==vem)return json({fel:'wrong account'},409);const o=JSON.parse(x.json);if(o.v!==1)return json({fel:'format'},400);return json(this.spara(x.json,x.t,Number.isFinite(x.sag)?x.sag:undefined))}}
  if(v=='/api/partier'&&m=='GET')return json(this.lista(Math.min(200,+u.searchParams.get('n')||60)));
  // The profile: one short row per game the server knows about. The older ones are in historik.json.
  if(v=='/api/historik'&&m=='GET')return json({falt:FALT,kvar:(this.las('arkiv')||[]).length,rader:[...this.q('SELECT json FROM gammalt').flatMap(r=>JSON.parse(r.json)),...this.q('SELECT info,pgn,kort FROM partier ORDER BY slutade DESC LIMIT 5000').map(p=>rad({...JSON.parse(p.info),pgn:p.pgn},p.kort&&JSON.parse(p.kort))).filter(Boolean)]});
  if(v=='/api/kolla'&&m=='POST'){if(Date.now()-(this.las('knapp')||0)>8000){this.satt('knapp',Date.now());await this.kolla(true).catch(()=>{})}this.satt('jakt',Date.now()+JAKTTID);await this.vakna(Math.max(50,(this.las('forsok')||0)+this.jakt-Date.now()));return json(this.lista())}
  if(v=='/api/lagg'&&m=='POST'){const x=await req.json();try{let id;if(x.pgn){const p=urPgn(String(x.pgn).slice(0,60000),this.namn);id=p.id;this.lagg(p);await this.vakna()}else id=await this.hitta(x.url);return json({id})}catch(e){return json({fel:x.pgn?'Couldn\'t read that game.':e.message},400)}}
  const p=v.match(/^\/api\/parti\/([\w-]+)$/);if(p&&m=='GET'){const x=this.parti(p[1]);return x?json(x):json({fel:'not found'},404)}
  return json({fel:'not found'},404)}catch(e){console.error(v,e.stack||e.message);return json({fel:'something went wrong'},500)}}
}
