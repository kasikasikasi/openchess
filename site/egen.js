// What only exists when you host the app yourself: the first page, the keys in Settings and Ask the coach.
//   GET /api/installning -> {namn, claude, losen}   PUT {namn} | {claude}   POST /api/fraga {…} -> {svar}
import {S,spara} from './lager.js';
import {esc} from './scen.js';
import {ansikte} from './coach.js';
import {ik} from './ikoner.js';
import {peka} from './peka.js';
{const l=document.createElement('link');l.rel='stylesheet';l.href='egen.css';document.head.append(l)}
async function api(vag,metod='GET',kropp){const r=await fetch('/api/'+vag,{method:metod,signal:AbortSignal.timeout(120000),...(kropp?{headers:{'content-type':'application/json'},body:JSON.stringify(kropp)}:{})}),x=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(x.fel||'The server isn\'t answering.'),{status:r.status});return x}
const rent=t=>t.trim().replace(/[/?#]+$/,'').replace(/^.*\/|@/g,'').slice(0,30);
let laget=null;const lage=()=>laget??=api('installning').catch(e=>{laget=null;throw e});
// The name can be changed in Settings. The server starts over with the new games.
export const namn=async n=>{laget=null;await api('installning','PUT',{namn:n}).catch(e=>console.warn('name',e.message))};

/* ---------- the first page ---------- */
export async function valkommen(el){document.body.classList.add('spelar');const x=await lage().catch(()=>({}));
 el.innerHTML=`<div class="valk"><form><div class="huvud">${ansikte('glad')}</div><h1>Think First</h1><p>Learn chess from your own games.</p>
<label>Your chess.com username<input name="namn" value="${esc(x.namn||'')}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="90" required></label>
${x.claude?'':`<label>Claude API key<input name="claude" type="password" autocomplete="off" placeholder="Optional, to ask the coach"></label>`}<p class="fel" role="alert" hidden></p><button class="gron">Get started</button><button type="button" class="hopp">Just the course</button></form></div>`;
 const f=el.querySelector('form'),fel=f.querySelector('.fel'),kn=f.querySelector('.gron'),vidare=till=>{document.body.classList.remove('spelar');spara();location.hash=till};
 f.querySelector('.hopp').onclick=()=>vidare('lar');
 f.onsubmit=async e=>{e.preventDefault();const n=rent(f.namn.value);if(!n)return;fel.hidden=true;kn.disabled=true;try{const s=await api('installning','PUT',{namn:n,...(f.claude?.value.trim()?{claude:f.claude.value.trim()}:{})});laget=null;S.cc=s.namn||n;vidare('granska')}catch(e){fel.textContent=e.message;fel.hidden=false}kn.disabled=false};
 return()=>document.body.classList.remove('spelar')}

/* ---------- the settings ---------- */
export async function rader(el){const x=await lage().catch(()=>null);if(!x)return;const d=document.createElement('label');d.className='reg';d.innerHTML=`<b>Claude</b><input class="namn" type="password" autocomplete="off" placeholder="${x.claude?'Connected':'Your key'}" enterkeyhint="done">`;el.append(d);
 const i=d.querySelector('input');i.onkeydown=e=>{if(e.key=='Enter')i.blur()};i.onchange=async()=>{const v=i.value.trim();if(!v)return;try{await api('installning','PUT',{claude:v});i.placeholder='Connected'}catch(e){i.placeholder=e.message}i.value='';laget=null};
 if(x.losen){const u=document.createElement('div');u.className='reg';u.innerHTML='<b>Logged in</b><a href="/logga-ut">Log out</a>';el.append(u)}}

/* ---------- ask the coach ---------- */
// o is the scene. nu() gives the game and the move. The answer comes in the coach's bubble, with arrows to what it talks about.
export function fraga({o,nu,stanna,coach,ater}){const kn=o.q('#fraga');if(!kn)return;let samtal=[],om=-1;
 const stang=()=>{kn.classList.remove('pa');ater()};
 kn.onclick=async()=>{if(kn.classList.contains('pa'))return stang();const{i}=nu();if(i!=om){samtal=[];om=i}stanna();kn.classList.add('pa');const x=await lage().catch(()=>({}));if(!kn.classList.contains('pa'))return;
  if(!x.claude){coach({min:'tanker',text:'Add your Claude key in Settings, and I\'ll answer anything about the move.'});o.knappar([],{namn:'Settings',gor:()=>location.hash='installningar'});return}
  rad()};
 function rad(){const f=o.q('.botten');f.innerHTML=`<form class="fragarad"><input placeholder="${samtal.length?'Ask more':'Ask about the move'}" maxlength="300" enterkeyhint="send" autocomplete="off" aria-label="Your question"><button class="gron" aria-label="Ask">${ik('pil',24)}</button></form>`;const i=f.querySelector('input');i.focus({preventScroll:true});f.querySelector('form').onsubmit=e=>{e.preventDefault();const t=i.value.trim();if(t){i.blur();skicka(t)}}}
 async function skicka(t){const{P,D,i,me}=nu(),d=D[i],b=o.q('.botten'),v=q=>(q||[]).slice(0,3).map(({cp,mate,pv})=>({cp,mate,pv:(pv||[]).slice(0,8)}));b.querySelectorAll('input,button').forEach(x=>x.disabled=true);coach({min:'tanker',rub:esc(t),text:'Let me look.'});
  const kvar=()=>!o.dod&&kn.classList.contains('pa')&&nu().i==i;
  try{const{svar}=await api('fraga','POST',{fraga:t,samtal,fore:d.fore,fen:d.fen,san:d.san,farg:d.farg,me,marke:d.kat,text:[d.text,d.prat].filter(Boolean).join(' '),bast:d.bast?.san||null,bastText:d.bast?.text||null,innan:v(P.varden?.[i]),efter:v(P.varden?.[i+1]),drag:D.slice(Math.max(0,i-12),i+1).map(x=>x.san),nr:+d.fore.split(' ')[5]});
   if(!kvar())return;samtal.push({f:t,s:svar});coach({min:'lugn',rub:esc(t),text:esc(svar)},svar);const p=peka(svar,d.fen,me);o.satt(d.fen,{last:[d.lan.slice(0,2),d.lan.slice(2,4)],pilar:p.pilar,rutor:p.rutor})}
  catch(e){if(!kvar())return;coach({min:'oj',rub:esc(t),text:esc(e.name=='TimeoutError'?'That took too long. Try again.':e.message)})}
  rad();o.q('.botten input').blur()}
 // Changing moves or pressing another button ends the question.
 new MutationObserver(()=>{if(kn.classList.contains('pa')&&!o.q('.botten .fragarad')&&!o.q('.botten .gron')?.textContent.includes('Settings'))kn.classList.remove('pa')}).observe(o.q('.botten'),{childList:true})}
