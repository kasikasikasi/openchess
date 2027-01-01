// The games: from the server when there is one, otherwise the ones in the app, and then the engine runs on the phone.
//   GET /api/partier  POST /api/kolla  GET /api/parti/<id>  POST /api/lagg {pgn}|{url} -> {id}   (server/worker.js)
import {S,spara,VAN} from './lager.js';import {WEBB} from './agare.js';import {slutlage} from './omvandla.js';
import {Chess} from './chess.js';
import * as E from './engine.js';
const LISTA='tankforst-partier'+(VAN&&':'+VAN),VARDEN='tankforst-varden'+(VAN&&':'+VAN),las=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}},lagg=(k,x)=>{try{localStorage.setItem(k,JSON.stringify(x))}catch{}};
let finns=null;
// null means there is no server here. Throws when there is one but it doesn't answer.
async function api(vag,{metod='GET',kropp,tid=15000}={}){if(WEBB)return(await import('./webb.js')).api(vag,{metod,kropp});if(finns===false)return null;let r;try{r=await fetch('/api/'+vag,{method:metod,signal:AbortSignal.timeout(tid),...(kropp?{headers:{'content-type':'application/json'},body:JSON.stringify(kropp)}:{})})}catch(e){if(finns)throw e;return null}
 const json=/json/.test(r.headers.get('content-type')||'');if(!json){if(finns==null)finns=false;return null}finns=true;const x=await r.json();if(!r.ok)throw Object.assign(new Error(x.fel||r.status),{status:r.status});return x}
export const server=()=>WEBB||finns===true;

/* ---------- the list ---------- */
let nu=las(LISTA);
export const senaste=()=>nu;
// Cards worked out by the phone stay until the server has its own.
const ta=r=>{if(!r?.partier)return null;const har=Object.fromEntries((nu?.partier||[]).filter(p=>p.kort).map(p=>[p.id,p.kort]));nu={...r,partier:r.partier.map(p=>p.kort||!har[p.id]?p:{...p,kort:har[p.id]}).sort((a,b)=>b.slutade-a.slutade)};lagg(LISTA,nu);return nu};
// strikt: the caller that shows whether the server can be reached gets to know when it can't.
export async function hamta(strikt){let r;try{r=await api('partier')}catch(e){if(strikt)throw e;if(nu)return nu}return ta(r)||{partier:egna(),kollad:null,tips:null,lokal:true}}
let kollade=0,kollas=null;
export async function kolla(){kollade=Date.now();return kollas??=(async()=>ta(await api('kolla',{metod:'POST',tid:90000}))||hamta())().finally(()=>{kollas=null})}
// The app is opened or brought to the front: ask for new games at once, so the review is already running when the player gets to the list.
export const kollaTyst=async()=>{if(document.hidden||finns===false||Date.now()-kollade<20e3)return null;try{return await kolla()}catch{return null}};
const sparaKort=(id,kort)=>{if(WEBB)import('./webb.js').then(m=>m.sparaKort(id,kort));const p=nu?.partier.find(p=>p.id==id);if(p&&!p.kort){p.kort=kort;lagg(LISTA,nu)}const g=S.games.find(g=>nyckel(g)==id);if(g&&!g.kort){g.kort=kort;spara()}};

/* ---------- games that only exist in the app ---------- */
const nyckel=g=>g.id||'e'+[...(g.h||[]).join('')+g.d].reduce((h,c)=>(h*31+c.charCodeAt())>>>0,7).toString(36);
const VANN={Vinst:g=>g.me||'w',Förlust:g=>g.me=='b'?'w':'b',Remi:()=>null};
const utanTal=n=>String(n||'').replace(/ \(\d+\)$/,'');
const egna=()=>S.games.filter(g=>g.h?.length>5).map(g=>{const me=g.me||'w',a={namn:S.cc||'You',rating:g.rating||null},b={namn:utanTal(g.opp||g.name)||'Opponent',rating:g.lvl||null};return{id:nyckel(g),slutade:g.t||Date.parse(g.d+'T12:00')||0,tc:g.tc||'',bas:g.bas||null,vit:me=='w'?a:b,svart:me=='w'?b:a,me,vann:VANN[g.res]?.(g),hur:g.hur||'',status:'klar',kort:g.kort||null}}).sort((a,b)=>b.slutade-a.slutade);
const koder={'1-0':'w','0-1':'b'};
// Games against bots are not in chess.com's public lists, so a link to one can never be fetched.
export async function laggTill(text){const t=text.trim();if(/chess\.com\/\S*computer/i.test(t)&&!/\d\.\s*\S/.test(t))throw new Error('Games against bots can\'t be fetched from a link. Paste the moves as text instead. Chess.com calls it PGN.');const lank=t.match(/chess\.com\/\S*?(?:live|daily|game)\/(?:[a-z]+\/)?([\w-]{6,})/i)?.[1];
 if(lank&&!/\d\.\s*\S/.test(t)){if((nu?.partier||[]).some(p=>p.id==lank))return lank;const r=await api('lagg',{metod:'POST',kropp:{url:t},tid:60000});if(r?.id)return r.id;throw new Error('That link won\'t open here. Paste the moves as text instead. Chess.com calls it PGN.')}
 if(/(lichess|playstrategy)\.org\/\w{8}/.test(t)&&!/\d\.\s*\S/.test(t)){const r=await api('lagg',{metod:'POST',kropp:{url:t},tid:60000});if(r?.id)return r.id}
 const c=new Chess;try{c.loadPgn(t)}catch{throw new Error('Couldn\'t read that. Paste the link to the game, or all the moves as text.')}const h=c.history({verbose:true});if(h.length<4)throw new Error('That game is too short to review.');
 try{const r=await api('lagg',{metod:'POST',kropp:{pgn:t},tid:60000});if(r?.id)return r.id}catch{}
 const H=c.getHeaders(),me=H.Black&&H.Black==S.cc?'b':'w',vann=koder[H.Result],g={t:Date.now(),name:me=='w'?H.Black:H.White,opp:(me=='w'?H.Black:H.White)||'Opponent',me,d:new Date().toISOString().slice(0,10),res:H.Result=='1/2-1/2'?'Remi':vann?vann==me?'Vinst':'Förlust':'',rating:+(me=='w'?H.WhiteElo:H.BlackElo)||null,lvl:+(me=='w'?H.BlackElo:H.WhiteElo)||null,bas:parseInt(H.TimeControl)||0,h:h.map(m=>m.lan),fen0:H.FEN||undefined};S.games.push(g);if(S.games.length>30)S.games.splice(0,S.games.length-30);spara();return nyckel(g)}

/* ---------- one game, ready to show ---------- */
const minne=new Map;let logik=null;
const hamtaLogik=()=>logik??=import('./bedom.js').catch(e=>{logik=null;throw e});
export const harParti=id=>minne.get(String(id));
// framsteg(share) is called while the engine runs on the phone. Returns {id, me, namn:{w,b}, rating, g: what bygg() gave, varden, slut}.
export async function parti(id,{framsteg,levande=()=>true}={}){id=String(id);if(minne.has(id))return minne.get(id);const hamtaEtt=async()=>{try{return await api('parti/'+id)}catch(e){if(e.status!=404)throw e;return null}};let p=await hamtaEtt();
 // Just played: the server is still analyzing. Wait for it, and take over if it has stopped.
 for(let n=-1,still=0;p?.status=='ko'&&p.varden.length<=p.drag.length&&still<8;){const k=p.varden.length;still=k>n?0:still+1;n=k;framsteg?.(k/(p.drag.length+1));await new Promise(r=>setTimeout(r,1500));if(!levande())return null;p=await hamtaEtt()||p}
 const M=await hamtaLogik();
 if(p){p.rating={w:p.vit?.rating,b:p.svart?.rating};p.resultat=p.vann===undefined?'*':p.vann=='w'?'1-0':p.vann=='b'?'0-1':'1/2-1/2';p.namn={w:p.vit?.namn||'White',b:p.svart?.namn||'Black'}}
 else{const g=S.games.find(g=>nyckel(g)==id)||S.games[/^g?\d{1,2}$/.test(id)?id.replace('g',''):-1];if(!g?.h)throw new Error('That game is gone.');const m=g.me||'w',h=m=='w'?'b':'w';id=nyckel(g);if(minne.has(id))return minne.get(id);p={me:m,drag:g.h,fen0:g.fen0,klockor:null,hur:g.hur||'',vann:VANN[g.res]?.(g),resultat:{[m]:m=='w'?'1-0':'0-1',[h]:h=='w'?'1-0':'0-1'}[VANN[g.res]?.(g)]||(g.res=='Remi'?'1/2-1/2':'*'),rating:{[m]:g.rating||null,[h]:g.lvl||null},namn:{[m]:S.cc||'You',[h]:utanTal(g.opp||g.name)||'Opponent'}}}
 const fen0=p.fen0||new Chess().fen(),me=p.me||'w';let varden=p.varden;if(!(varden?.length>p.drag.length))varden=await rakna(id,fen0,p.drag,varden||[],framsteg,levande);if(!varden)return null;
 const bok=M.bok?await M.bok():M.namn?await M.namn():null,g=await M.bygg({fen0,drag:p.drag,varden,rating:p.rating,me,bok,resultat:p.resultat,slut:p.hur,klockor:p.klockor,facit:p.facit}),ut={id,me,namn:p.namn,rating:p.rating,g,varden,url:p.url};
 minne.set(id,ut);if(minne.size>6)minne.delete(minne.keys().next().value);sparaKort(id,kortet(g));return ut}
export const kortet=g=>({precision:g.precision,antal:g.antal,partirating:g.partirating,oppning:g.oppning,berattelse:g.berattelse});
// What has been worked out is kept, also when the player leaves halfway. The next time it carries on from there.
async function rakna(id,fen0,drag,klara,framsteg,levande){const har=las(VARDEN)||{},hann=()=>{const h=las(VARDEN)||{};h[id]=ut;const k=Object.keys(h).filter(k=>k!=id);while(k.length>(WEBB?30:7))delete h[k.shift()];lagg(VARDEN,h)};if(har[id]?.length==drag.length+1)return har[id];if(har[id]?.length>klara.length)klara=har[id];const c=new Chess(fen0),F=[c.fen()];for(const u of drag){c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});F.push(c.fen())}
 const ut=[...klara];for(const[k,f]of F.entries()){if(k<klara.length)continue;framsteg?.(k/F.length);const s=slutlage(f);if(s){ut.push(s);continue}const r=await E.go(f,{depth:12,multi:2});if(!levande()){hann();return null}if(!r)throw new Error('The engine won\'t start here. Reload and try again.');ut.push(r.lines.filter(Boolean).map(l=>({cp:l.cp,mate:l.mate,pv:l.pv.slice(0,8)})))}
 hann();framsteg?.(1);return ut}

/* ---------- the look ---------- */
export const stilmall=()=>{let l=document.getElementById('gr-css');if(l)return l.klar;l=document.createElement('link');l.id='gr-css';l.rel='stylesheet';l.href='granskning.css';l.klar=new Promise(r=>{l.onload=l.onerror=r});document.head.append(l);return l.klar};
