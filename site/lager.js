// Everything that is saved. Same key and fields as from the start: add fields in blank(), never rename them.
// Always saved on the phone, and on the server too when there is one.
import {AGARE,HEMMA,WEBB} from './agare.js';
// Empty for the owner. The server writes a friend's name into the page head, and then everything is saved under that name.
export const VAN=globalThis.document?.querySelector?.('meta[name=vem]')?.content||'';
export const KEY='tankforst1'+(VAN?':'+VAN.toLowerCase():'');
const blank=()=>({v:1,t:0,rating:null,play:900,n:0,skill:{},done:{},exam:{},solved:0,seen:[],miss:[],games:[],hist:[],notes:[],errs:{},days:[],day:null,live:null,d3:{play:false,learn:false},coach:true,val:{},lage:{n:0,bra:0,typ:{},sedda:[]},pj:'rom',cc:VAN||AGARE.cc,kalla:'chess',
 // second round
 kurs:{},     // lesson id: {n: times, b: best number right, av: number of steps, t: day}
 rep:[],      // what comes back: {l: lesson id, i: the step's place, d: the day it is due, n: how many times it stuck}
 prov:{},     // section id: {b, av, t}
 oppn:{},     // opening id: the day it was played through without help
 pass:null,  // the day the daily session was last done
 rost:true,ljud:true,tema:'mork',sett:{}});
export let S=blank();
const las=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch{return null}};
S={...S,...(las()||{})};
const lyss=new Set;export const vidByte=f=>(lyss.add(f),()=>lyss.delete(f));
let ut=null,T,skriver=false,smutsig=false;
const lokalt=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
export function spara(){S.t=Date.now();lokalt();smutsig=true;clearTimeout(T);T=setTimeout(skicka,1500)}
export async function skicka(){if(!ut||skriver||!smutsig)return;skriver=true;smutsig=false;try{await ut()}catch(e){smutsig=true;console.warn('save',e)}skriver=false;clearTimeout(T);if(smutsig)T=setTimeout(skicka,8000)}
// Two devices: settings come from the one changed last, the level from the one with the most puzzles counted, and everything done on either of them is kept.
const bast=(a={},b={})=>{const r={...b,...a};for(const k in b)if(a[k]&&(b[k].b??0)>(a[k].b??0))r[k]={...a[k],b:b[k].b,av:b[k].av};return r};
const unika=(L,nyckel)=>[...new Map([...L].reverse().map(x=>[nyckel(x),x])).values()].reverse(),flest=(a,b)=>(b?.n||0)>(a?.n||0)?b:a;
export function ihop(a,b,forst=a.t>=b.t){const[n,g]=forst?[a,b]:[b,a],m=flest(n,g),o=m==n?g:n,datum=(x,y)=>x[0]<y[0]?-1:x[0]>y[0]?1:0,skill={...g.skill,...n.skill};for(const k in g.skill||{})skill[k]=flest(n.skill?.[k],g.skill[k]);
 return{...blank(),...n,done:{...g.done,...n.done},exam:{...g.exam,...n.exam},kurs:bast(n.kurs,g.kurs),prov:bast(n.prov,g.prov),oppn:{...g.oppn,...n.oppn},
  rating:m.rating??o.rating??null,n:m.n||0,skill,lage:flest(n.lage,g.lage)||blank().lage,errs:{...g.errs,...n.errs},solved:Math.max(n.solved||0,g.solved||0),pass:[n.pass,g.pass].filter(Boolean).sort().at(-1)||null,
  rep:unika([...n.rep||[],...g.rep||[]],x=>x.l+' '+x.i),days:[...new Set([...g.days||[],...n.days||[]])].sort(),hist:unika([...m.hist||[],...o.hist||[]],x=>x[0]).sort(datum),
  seen:[...new Set([...g.seen||[],...n.seen||[]])].slice(-900),games:unika([...n.games||[],...g.games||[]],x=>JSON.stringify([x.d,x.opp,x.h])).sort((x,y)=>x.d<y.d?-1:x.d>y.d?1:0).slice(-30)}}
function ta(o,forst){const fore=JSON.stringify(S);S=o.t?ihop(S,o,forst):S;lokalt();if(JSON.stringify(S)!=fore)lyss.forEach(f=>f(S))}
export const plats={server:false};
// The server's time for the state this phone last saw. Without it the phone has never fetched anything, and then the server's settings are the real ones.
const SEDD=KEY+'-sedd';let sedd=0;try{sedd=+localStorage.getItem(SEDD)||0}catch{}
const harSett=t=>{sedd=t;try{localStorage.setItem(SEDD,t)}catch{}},tar=x=>{ta(JSON.parse(x.json),sedd?undefined:false);harSett(x.t)};
async function tillServern(varv=0){const body=JSON.stringify({json:JSON.stringify(S),t:S.t,sag:sedd,vem:VAN}),r=await fetch('/api/framsteg',{method:'PUT',headers:{'content-type':'application/json'},body,keepalive:new Blob([body]).size<60000,signal:AbortSignal.timeout(20000)});if(!r.ok)throw new Error(r.status);const x=await r.json();if(x.sparat)return x.t&&harSett(x.t);
 // The other device got there first: merge and send again.
 if(!x.json||varv>3)throw new Error('not saved');tar(x);return tillServern(varv+1)}
const vanta=ms=>new Promise(r=>setTimeout(r,ms));
async function franServern(igen=true){const r=await fetch('/api/framsteg?sag='+sedd,{signal:AbortSignal.timeout(20000)});
 // Logged out but the app is still in memory: wait for the home screen login, otherwise go to the login, so nothing stops saving unnoticed.
 if(r.status==401&&HEMMA.test(location.hostname)){if(igen){await vanta(2500);return franServern(false)}if(!document.body?.classList.contains('spelar')&&Date.now()-(+sessionStorage.getItem('in')||0)>60e3){sessionStorage.setItem('in',Date.now());location.href='/?in'}return}
 if(!r.ok||!/json/.test(r.headers.get('content-type')))return;const x=await r.json(),forsta=!ut;
 // Someone else is logged in than the page was built for. Throw away the cached page and start over, don't touch anything saved.
 if(typeof x?.vem=='string'&&x.vem!=VAN){if(sessionStorage.getItem('bytt')!=x.vem){sessionStorage.setItem('bytt',x.vem);for(const k of await caches.keys())if(k!='schack-media')await caches.delete(k);location.reload()}return}plats.server=true;if(x?.json)tar(x);ut=tillServern;if(S.t&&(forsta||smutsig)){smutsig=true;skicka()}}
let kopplar=null,senast=0;
export const koppla=()=>WEBB?Promise.resolve():kopplar??=(async()=>{senast=Date.now();
 try{await franServern()}catch(e){console.warn('server',e)}})().finally(()=>{kopplar=null});
// The app comes to the front again, or the network is back: fetch what was done on another device.
const igen=()=>{if(!document.hidden&&(!ut||Date.now()-senast>20e3))koppla()};
addEventListener('online',igen);addEventListener('visibilitychange',igen);
addEventListener('pagehide',()=>skicka());addEventListener('visibilitychange',()=>document.hidden&&skicka());

/* ---------- the level ---------- */
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const idag=(n=0)=>{const d=new Date(Date.now()+n*864e5);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
export const niva=()=>S.rating??1000;
export function rakna(sc,ok,r){const upp=(cur,n)=>cur+Math.max(20,150/(1+n/3))*((ok?1:0)-1/(1+10**((r-cur)/400)));const s=S.skill[sc]??={r:niva(),n:0};s.r=Math.round(clamp(upp(s.r,s.n),400,2300));s.n++;S.rating=Math.round(clamp(upp(niva(),S.n),400,2300));S.n++;const d=idag(),h=S.hist.at(-1);if(h?.[0]==d)h[1]=S.rating;else S.hist.push([d,S.rating]);if(S.days.at(-1)!=d)S.days.push(d);spara()}

/* ---------- what comes back ---------- */
// Missed steps come back after one day, seven days and thirty days. A new miss starts over.
const AVSTAND=[1,7,30];
export function missade(l,i){const r=S.rep.find(x=>x.l==l&&x.i==i);if(r){r.n=0;r.d=idag(1)}else S.rep.push({l,i,d:idag(1),n:0});spara()}
export function satt(l,i){const r=S.rep.find(x=>x.l==l&&x.i==i);if(!r||r.d>idag())return;r.n++;if(r.n>=AVSTAND.length)S.rep.splice(S.rep.indexOf(r),1);else r.d=idag(AVSTAND[r.n]);spara()}
// Something that stuck right away in the lesson comes back once after a week. At most one step per lesson.
export function aterkom(l,i){if(!S.rep.some(x=>x.l==l))S.rep.push({l,i,d:idag(AVSTAND[1]),n:1})}
export const attRepetera=()=>S.rep.filter(r=>r.d<=idag()).sort((a,b)=>a.d<b.d?-1:1);
