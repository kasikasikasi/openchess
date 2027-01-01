// Where the games come from: chess.com, Lichess and PlayStrategy. All let any page read their public games, so the same code runs on the server and in the browser.
import {omvandla,urLichess,urPlaystrategy,partiId,lichessId,playstrategyId} from './omvandla.js';
export const PLATS={chess:'chess.com',lichess:'Lichess',playstrategy:'PlayStrategy'};
export const kandPlats=k=>Object.hasOwn(PLATS,k)?k:'chess';
// PlayStrategy is built on Lichess's code, so both are read the same way.
const BAS={lichess:'https://lichess.org/',playstrategy:'https://playstrategy.org/'},LAS={lichess:urLichess,playstrategy:urPlaystrategy};
export const rattNamn=(k,n)=>(k=='chess'?/^[\w-]{3,25}$/:/^[\w-]{2,30}$/).test(n);
// A pasted address becomes a name, and says which place it is.
export const rent=t=>{const s=t.trim().replace(/[?#].*$/,'').replace(/\/+$/,'');return{namn:s.replace(/^.*\/|@/g,'').slice(0,30),kalla:/lichess\.org/i.test(s)?'lichess':/playstrategy\.org/i.test(s)?'playstrategy':/chess\.com/i.test(s)?'chess':null}};
// Lichess wants one request at a time, and a full minute's rest after a 429. Every request there goes through its queue, and PlayStrategy has one of its own.
const KO={lichess:{ko:Promise.resolve(),vila:0},playstrategy:{ko:Promise.resolve(),vila:0}};
const iTur=(q,f)=>{const p=q.ko.then(f);q.ko=p.catch(()=>{});return p};
const lugn=k=>{throw Object.assign(new Error(`${PLATS[k]} wants us to slow down. Trying again in a minute.`),{vila:true})};
const fraga=(u,h,k='chess')=>{const q=KO[k],g=async()=>{if(q&&Date.now()<q.vila)lugn(k);const r=await fetch(u,{headers:h,signal:AbortSignal.timeout(q?60000:20000)});if(r.status==404)return null;if(q&&r.status==429){q.vila=Date.now()+61e3;lugn(k)}if(!r.ok)throw new Error(`${PLATS[k]} answered ${r.status}`);return r.text()};return q?iTur(q,g):g()};
// bas: other addresses, only set in the tests. h: extra headers from the server.
export function kalla(k,namn,{bas={},h={}}={}){const s=kandPlats(k),li=s!='chess',plats=PLATS[s],n=namn.toLowerCase(),CH=(bas.chess||'https://api.chess.com/pub/player/')+n,L=bas[s]||BAS[s];
 const las=(u,o)=>fraga(u,{...h,...o},s),json=async u=>JSON.parse(await las(u)||'null');
 const lista=G=>G.map(g=>{try{return li?LAS[s](g,n):omvandla(g,n)}catch(e){console.warn('game skipped',e.message);return null}}).filter(Boolean).sort((a,b)=>a.slutade-b.slutade);
 const rader=async q=>(await las(`${L}api/games/user/${n}?pgnInJson=true&clocks=true&evals=false&opening=true&perfType=ultraBullet,bullet,blitz,rapid,classical,correspondence&${q}`,{accept:'application/x-ndjson'})||'').split('\n').filter(Boolean).map(r=>JSON.parse(r)),strom=async q=>lista(await rader(q));
 // {namn, sedan}: how the name is written (chess.com answers in lower case, then what was typed counts) and when the account was made. null when there is nobody by that name.
 const vem=async()=>{const x=await json(li?`${L}api/user/${n}`:CH);return!x||x.disabled||x.closed?null:{namn:x.username&&x.username!=x.username.toLowerCase()?x.username:namn,sedan:(li?x.createdAt:x.joined*1000)||0}};
 // chess.com hands out games by the month.
 const manad=async(ar,m)=>lista((await json(`${CH}/games/${ar}/${String(m).padStart(2,'0')}`))?.games||[]);
 // Every month there may be games in, as '2026/12', the oldest first.
 const manader=async()=>((await json(CH+'/games/archives'))?.archives||[]).map(u=>u.match(/(\d{4})\/(\d\d)$/)?.[0]).filter(Boolean);
 // The latest games, however long ago they were played.
 const senaste=async antal=>{if(li)return strom('max='+antal);const M=await manader();let G=[];for(let k=0;k<6&&M.length&&G.length<antal;k++)G=[...await manad(...M.pop().split('/').map(Number)),...G];return G.slice(-antal)};
 // Lichess hands them out from when they began, forwards or backwards. fran: where the next, older batch begins. 0 when there is nothing older.
 const sedan=async t=>strom('max=200&since='+t),fore=async(t,antal)=>{const R=await rader(`max=${antal}&until=${t-1}`);return{partier:lista(R),fran:R.length?Math.min(...R.map(g=>g.createdAt)):0}};
 return{plats,vem,manad,manader,senaste,sedan,fore}}
// One game from its link. Lichess and PlayStrategy hand out any game. Chess.com only has lists per player, so there it has to be one of the player's own.
export async function urLank(url,{namn='',k,finns=()=>false,bas={},h={}}={}){const l=lichessId(url),s=l?'lichess':'playstrategy',g=l||playstrategyId(url);if(g){if(finns(g))return g;const t=await fraga(`${bas[s]||BAS[s]}game/export/${g}?pgnInJson=true&clocks=true&evals=false&opening=true`,{...h,accept:'application/json'},s),p=t&&LAS[s](JSON.parse(t),k==s?namn:'');if(!p)throw new Error('That game can\'t be reviewed. It has to be normal chess, and finished.');return p}
 const id=partiId(url);if(!id)throw new Error('That isn\'t a link to a game on chess.com, Lichess or PlayStrategy.');if(finns(id))return id;const fel='That game isn\'t in your last twelve months. Paste the moves as text instead. Chess.com calls it PGN.';if(!namn||kandPlats(k)!='chess')throw new Error('Paste the moves as text instead. Chess.com calls it PGN.');
 const K=kalla('chess',namn,{bas,h}),M=await K.manader();for(let i=0;i<12&&M.length;i++){const p=(await K.manad(...M.pop().split('/').map(Number))).find(p=>p.id==id||p.pgn.includes('/live/'+id));if(p)return p}throw new Error(fel)}
