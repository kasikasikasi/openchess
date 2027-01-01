// Who gets in, and your settings. The games, the engine and the progress are handled by the box in hem.js.
// The environment: PASSWORD (required on the internet), CHESS_NAME, CHESS_SITE (chess, lichess or playstrategy), ANTHROPIC_API_KEY, CLAUDE_MODEL, ELEVENLABS_API_KEY, VOICE_ID. The name and the Claude key can also be typed into the app.
import {Hem as Grund,json} from './hem.js';
import {rost} from './rost.js';
import {kaka,sammaNyckel,hmac} from './lagin.js';
import {sida} from './sida.js';
import {kalla,rattNamn,kandPlats,PLATS} from '../site/kallor.js';
import {rad} from '../site/historik.js';
const GAMLA=300;
const LADA='agare',INNE='schack',AR=31536000;
export class Hem extends Grund{
 get namn(){return this.mitt??=this.las('namn')||this.env.CHESS_NAME||''}
 get hamtarGamla(){return!!this.namn}
 async kolla(farsk){return this.namn?super.kolla(farsk):0}
 // Where the player plays: chess.com, Lichess or PlayStrategy. Everything that is asked there goes through site/kallor.js.
 get plats(){return kandPlats(this.las('kalla')||this.env.CHESS_SITE)}
 kallan(k=this.plats,n=this.namn){return kalla(k,n,{bas:{chess:this.env.CHESS_API,lichess:this.env.LICHESS_API,playstrategy:this.env.PLAYSTRATEGY_API},h:{'user-agent':'schackapp/1.0'}})}
 async manad(ar,m){return this.kallan().manad(ar,m)}
 // Lichess and PlayStrategy sort by when a game began. The last two days are read each time, and the latest sixty now and then, for the long games by correspondence.
 async farska(){if(this.plats=='chess')return super.farska();const K=this.kallan(),nu=Date.now();if(!this.las('helt')){this.satt('helt',nu);return 0}const helt=nu-this.las('helt')>6*3600e3,G=helt?await K.senaste(60):await K.sedan((this.las('kollad')?.t||nu)-2*864e5);if(helt)this.satt('helt',nu);return this.ta(G)}
 // Old games for the statistics. chess.com by the month (hem.js), Lichess and PlayStrategy three hundred at a time from the newest and back. arkiv: what is left to read.
 async gamla(){if(!this.hamtarGamla)return false;if(this.plats=='chess'){if(!this.las('arkiv'))this.satt('arkiv',await this.kallan().manader());return super.gamla()}
  // Reading three hundred takes a while, so the reviews go first.
  const t=(this.las('arkiv')||[Date.now()])[0];if(!t||this.q("SELECT 1 FROM partier WHERE status='ko' LIMIT 1").length)return false;const{partier,fran}=await this.kallan().fore(t,GAMLA),R=partier.map(p=>{try{return rad(p,null)}catch{return null}}).filter(Boolean);if(R.length)this.q('INSERT OR REPLACE INTO gammalt VALUES(?,?)','L'+t,JSON.stringify(R));this.satt('arkiv',fran?[fran]:[]);return fran>0}
 get nyckel(){return this.las('claude')||this.env.ANTHROPIC_API_KEY||''}
 // Ten wrong tries in 15 minutes per address, then you have to wait.
 async slappIn(losen,ip){const F=this.fel??=new Map,x=F.get(ip),nu=Date.now(),farsk=x&&nu-x.t<9e5;if(farsk&&x.n>=10)return{vanta:true};if(await sammaNyckel(losen,this.env.PASSWORD)){F.delete(ip);return{ok:true}}if(F.size>5000)F.clear();F.set(ip,farsk?{n:x.n+1,t:x.t}:{n:1,t:nu});return{}}
 // A new name: the games that were fetched are replaced. Games you pasted in stay.
 async bytNamn(n,k){const x=await this.kallan(k,n).vem().catch(()=>{throw new Error(`${PLATS[k]} isn't answering. Try again in a bit.`)});if(!x)throw new Error(`There's nobody by that name on ${PLATS[k]}.`);n=x.namn;
  if(n.toLowerCase()!=this.namn.toLowerCase()||k!=this.plats){this.q("DELETE FROM partier WHERE json_extract(info,'$.url') IS NOT NULL");this.q('DELETE FROM varden WHERE id NOT IN (SELECT id FROM partier)');this.q('DELETE FROM djup WHERE id NOT IN (SELECT id FROM partier)');this.q('DELETE FROM gammalt');this.q("DELETE FROM lagrat WHERE k IN ('borjat','etag','arkiv','arkivfel','kollad','forsok','knapp','helt')")}
  this.satt('namn',n);this.satt('kalla',k);this.mitt=null;await this.vakna()}
 async fetch(req){const v=new URL(req.url).pathname,m=req.method;
  if(v=='/api/installning'){if(m=='PUT'){const x=await req.json().catch(()=>({}));
    if(x.claude!==undefined){const k=String(x.claude).trim();if(k&&!/^sk-ant-[\w-]{20,300}$/.test(k))return json({fel:'The key should start with sk-ant-.'},400);this.satt('claude',k)}
    if(x.namn!==undefined){const n=String(x.namn).trim(),k=kandPlats(x.kalla);if(!rattNamn(k,n))return json({fel:`That isn't a ${PLATS[k]} username.`},400);try{await this.bytNamn(n,k)}catch(e){return json({fel:e.message},400)}}}
   else if(m!='GET')return json({fel:'not found'},404);
   // The key never leaves the server again.
   return json({namn:this.namn,kalla:this.plats,claude:!!(this.nyckel||this.env.CLAUDE_INLOGGAD),losen:!!this.env.PASSWORD})}
  if(v=='/api/fraga'&&m=='POST'){if(!this.nyckel&&!this.env.CLAUDE_INLOGGAD)return json({fel:'Add your Claude key in Settings first.'},501);
   let F;try{F=await import('./fraga.js')}catch(e){console.error('fraga',e.message);return json({fel:'Run npm install, then I can answer.'},501)}
   const motor=this.env.HEM.get(this.env.HEM.idFromName('motor')),x=await req.json().catch(()=>({}));
   try{return json({svar:await F.fraga(x,{nyckel:this.nyckel,modell:this.env.CLAUDE_MODEL,bas:this.env.ANTHROPIC_BASE_URL,motor:fen=>motor.tank(fen,16,2,1e6)})})}catch(e){console.error('fraga',e.message);return json({fel:F.felet(e)},502)}}
  return super.fetch(req)}
}
const KRAV=[['content-security-policy',"default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; worker-src 'self' blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"],['x-content-type-options','nosniff'],['referrer-policy','no-referrer'],['strict-transport-security','max-age=31536000'],['x-robots-tag','noindex']];
const huvud=(r,extra={})=>{const n=new Response(r.body,r);for(const[k,v]of KRAV)n.headers.set(k,v);for(const k in extra)n.headers.set(k,extra[k]);return n};
const sidan=(x,s=200)=>huvud(new Response(sida(x),{status:s,headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store'}}),{'referrer-policy':'same-origin'});
const satt=k=>`${INNE}=${k}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${k?AR:0}`,vidare=(till,k)=>huvud(new Response(null,{status:303,headers:{location:till,'cache-control':'no-store','set-cookie':satt(k)}}));
const sammaSajt=(req,u)=>{const o=req.headers.get('origin');return!(o&&o!=u.origin||req.headers.get('sec-fetch-site')=='cross-site')};
export default{async fetch(req,env){const u=new URL(req.url),v=u.pathname,hem=env.HEM.get(env.HEM.idFromName(LADA));
 if(v.startsWith('/fonts/')&&req.method=='GET')return huvud(await env.SAJT.fetch(req),{'cache-control':'public, max-age=86400'});
 // On your own computer only its own address gets in, so that no other page can pretend to be it.
 if(env.LOKALT){if(!['localhost','127.0.0.1','[::1]'].includes(u.hostname))return new Response('Open http://localhost',{status:403})}
 else{if(!env.PASSWORD)return sidan({falt:false,text:'Set a password first: PASSWORD.'},503);const ratt=await hmac(await hem.signer(),'schack:'+env.PASSWORD);
  if(v=='/logga-in'&&req.method=='POST'){if(!sammaSajt(req,u))return json({fel:'wrong origin'},403);const f=await req.formData().catch(()=>null),r=await hem.slappIn(String(f?.get('losen')||'').slice(0,200),req.headers.get('cf-connecting-ip')||'?');return r.ok?vidare('/',ratt):sidan({fel:r.vanta?'Too many tries. Wait 15 minutes.':'Wrong password.'},r.vanta?429:401)}
  if(v=='/logga-ut')return vidare('/','');
  if(!await sammaNyckel(kaka(req,INNE),ratt))return v.startsWith('/api/')?json({fel:'log in'},401):sidan({},v=='/'||v=='/logga-in'?200:401)}
 if(v=='/logga-in')return Response.redirect(u.origin+'/',303);
 if(v.startsWith('/api/')){if(!['GET','HEAD'].includes(req.method)&&!sammaSajt(req,u))return json({fel:'wrong origin'},403);
  if(v=='/api/rost')return req.method=='POST'?rost(req,{...env,HEM:env.HEM,LADA,ROST:env.VOICE_ID}):json({fel:'not found'},404);
  return huvud(await hem.fetch(req))}
 if(!['GET','HEAD'].includes(req.method))return json({fel:'not found'},404);
 if(v=='/manifest.webmanifest')return huvud(Response.json({name:'Think First',short_name:'Think First',lang:'en',id:'/',start_url:'/',scope:'/',display:'standalone',orientation:'portrait',background_color:'#211d19',theme_color:'#211d19',icons:[{src:'/ikon-192.png',sizes:'192x192',type:'image/png'},{src:'/ikon-512.png',sizes:'512x512',type:'image/png'},{src:'/ikon-512m.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]},{headers:{'content-type':'application/manifest+json','cache-control':'no-store'}}));
 const r=await env.SAJT.fetch(new Request(new URL(v=='/'?'/index.html':v,u),req));return huvud(r,{'cache-control':/^\/engine\/.*\.(wasm|js)$/.test(v)&&r.ok?'private, max-age=31536000, immutable':'private, no-cache, no-transform'})}};
