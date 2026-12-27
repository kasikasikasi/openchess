// The app as a plain web page, with no server. The browser reads the games itself, the engine runs here, and everything stays in this browser.
// It answers the same questions as server/hem.js and server/worker.js, so the rest of the app doesn't notice. Used when the page has <meta name="webb"> (skript/bygg-ut.mjs webb).
import {S} from './lager.js';
import {kalla,urLank,rattNamn,PLATS} from './kallor.js';
import {urPgn,ga} from './omvandla.js';
import {rad} from './historik.js';
const NYCKEL='tankforst-webb',FORSTA=10,FLEST=40,VAR=60e3;
let W=(()=>{try{return JSON.parse(localStorage.getItem(NYCKEL))}catch{return null}})()||{partier:[]};
const spara=()=>{W.partier=W.partier.sort((a,b)=>b.slutade-a.slutade).slice(0,FLEST);for(;;)try{localStorage.setItem(NYCKEL,JSON.stringify(W));return}catch{if(!W.partier.length)return;W.partier.length=Math.floor(W.partier.length/2)}};
const har=id=>W.partier.some(p=>p.id==id),min=()=>kalla(S.kalla,S.cc),lagg=p=>{if(typeof p=='string')return p;if(!har(p.id)){W.partier.push(p);spara()}return p.id};
const lista=()=>({partier:W.partier.map(({pgn,...p})=>({...p,status:'klar'})),kollad:W.kollad||0,fel:W.fel||null,snart:(W.forsok||0)+VAR,tips:null,lokal:!S.cc});
export const sparaKort=(id,kort)=>{const p=W.partier.find(p=>p.id==id);if(p&&!p.kort){p.kort=kort;spara()}};
let kollas=null;
const kolla=()=>kollas??=(async()=>{const vem=S.kalla+':'+S.cc;try{W.forsok=Date.now();const G=await min().senaste(FORSTA);if(vem!=S.kalla+':'+S.cc)return;const fran=W.borjat??=G[0]?.slutade||0;for(const p of G)if(p.slutade>=fran)lagg(p);W.kollad=Date.now();W.fel=null}catch(e){W.fel=e.message;console.warn('games',e.message)}finally{kollas=null}spara()})();
const fel=(m,s)=>{throw Object.assign(new Error(m),{status:s})};
export async function api(vag,{metod='GET',kropp}={}){
 if(vag=='partier'){if(S.cc&&Date.now()>=(W.forsok||0)+VAR)await kolla();return lista()}
 if(vag=='kolla'){if(S.cc&&Date.now()-(W.forsok||0)>8000)await kolla();return lista()}
 if(vag=='lagg')return{id:lagg(kropp.pgn?{...urPgn(kropp.pgn,S.cc||''),...(kropp.me?{me:kropp.me}:{})}:await urLank(kropp.url,{namn:S.cc,k:S.kalla,finns:har}))};
 if(vag.startsWith('parti/')){const p=W.partier.find(p=>p.id==vag.slice(6));if(!p)fel('That game is gone.',404);const{fen0,drag,klockor}=ga(p.pgn);return{...p,status:'klar',fen0,drag,klockor,varden:[]}}
 if(vag=='installning'){if(metod=='PUT'){const k=kropp.kalla=='lichess'?'lichess':'chess';if(!rattNamn(k,kropp.namn))fel(`That isn't a ${PLATS[k]} username.`);const x=await kalla(k,kropp.namn).vem().catch(()=>fel(`${PLATS[k]} isn't answering. Try again in a bit.`));if(!x)fel(`There's nobody by that name on ${PLATS[k]}.`);
   if(k!=S.kalla||x.namn.toLowerCase()!=S.cc.toLowerCase()||!W.kollad){W={partier:W.partier.filter(p=>!p.url)};H=null;try{localStorage.removeItem(NYCKEL+'-hist')}catch{}}S.cc=x.namn;S.kalla=k;spara()}return{namn:S.cc,kalla:S.kalla,claude:false,losen:false}}
 fel('not found',404)}
// The statistics: up to a year back, or five hundred games. What has been read is kept for the day.
let H=null;const ATT=500,NYSS=3600e3;
export async function historik(){if(!S.cc)return{rader:[]};if(H)return H;const K=NYCKEL+'-hist';let g=null;try{g=JSON.parse(localStorage.getItem(K))}catch{}
 if(!(g&&Date.now()-g.t<NYSS)){try{const k=min();let G=[];if(S.kalla=='lichess')G=await k.senaste(150);else{const M=await k.manader();for(let i=0;i<12&&M.length&&G.length<ATT;i++)G=[...await k.manad(...M.pop().split('/').map(Number)),...G]}g={t:Date.now(),rader:G.map(p=>{try{return rad(p,null)}catch{return null}}).filter(Boolean)};try{localStorage.setItem(K,JSON.stringify(g))}catch{}}catch(e){if(!g)throw e}}
 return H=g}
// For those with no account: Morphy at the opera in Paris, 1858.
export const exempel=async()=>(await api('lagg',{kropp:{me:'w',pgn:'[Event "Paris"]\n[Date "1858.11.02"]\n[White "Paul Morphy"]\n[Black "Duke of Brunswick"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0'}})).id;
