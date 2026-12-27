// The coach plays out what happens, one move at a time, and says it in plain words. A line of moves as text tells you nothing.
// foljd(fen, rad, jag) works it out, visaFoljd(o, …) shows it on the board.
import {Chess} from './chess.js';
import {mv,sv} from './board.js';
import {varfor,prata,slag} from './varfor.js';
import {draget} from './ljud.js';
import {forbered} from './rost.js';

const V={p:1,n:3,b:3,r:5,q:9,k:99},BEST={p:'the pawn',n:'the knight',b:'the bishop',r:'the rook',q:'the queen',k:'the king'},EN={p:'a pawn',n:'a knight',b:'a bishop',r:'a rook',q:'a queen'},FLERA={p:'pawns',n:'knights',b:'bishops',r:'rooks',q:'queens'},TAL=['','one','two','three','four','five'];
const stor=t=>t[0].toUpperCase()+t.slice(1),och=a=>a.length<3?a.join(' and '):a.slice(0,-1).join(', ')+', and '+a.at(-1),NAMN={w:'White',b:'Black'};
const matt=(c,me)=>c.board().flat().reduce((s,p)=>s+(p&&p.type!='k'?(p.color==me?1:-1)*V[p.type]:0),0);
// What is aimed at and can really be won: unprotected, or worth more than the piece aiming at it.
function sikte(c,me){const an=me=='w'?'b':'w',ut={};for(const p of c.board().flat()){if(!p||p.color!=an||p.type=='k')continue;const A=c.attackers(p.square,me);if(!A.length)continue;const billig=A.sort((a,b)=>V[c.get(a).type]-V[c.get(b).type])[0];if(!c.attackers(p.square,an).length||V[c.get(billig).type]<V[p.type])ut[p.square]={t:p.type,a:billig,A}}return ut}
// Only as far as it takes to win what you win. The rest is engine small talk.
export function korta(fen,rad,me){const c=new Chess(fen),m0=matt(c,me),X=[];for(const[i,u]of rad.entries()){let m;try{m=c.move(mv(u))}catch{break}if(c.isCheckmate())return rad.slice(0,i+1);
  if(m.color==me)X.push({k:i+1,v:matt(c,me)-m0-Math.max(0,...c.board().flat().filter(p=>p&&p.color==me&&p.type!='k').map(p=>slag(c,p.square)))})}
 // The gain has to last to the end of the line. The first move where it does is the end of the story.
 const slut=X.at(-1)?.v||0;return slut>0?klart(fen,rad,X.find((x,n)=>x.v>=slut&&X.slice(n).every(y=>y.v>=slut)).k):[]}
// The trade is counted to the end: if the opponent takes back that has to show, or the gain sounds bigger than it is.
function klart(fen,rad,k){const c=new Chess(fen),ut=rad.slice(0,k);for(const u of ut)c.move(mv(u));let ruta=null;for(let i=0;i<4;i++){const S=c.board().flat().filter(p=>p&&p.color!=c.turn()&&p.type!='k'&&(!ruta||p.square==ruta)).map(p=>({s:p.square,v:slag(c,p.square)})).sort((a,b)=>b.v-a.v)[0];if(!S?.v)break;
  const M=c.moves({verbose:true}).filter(m=>m.to==S.s&&m.captured).sort((a,b)=>V[a.piece]-V[b.piece]),m=!ruta&&M.find(m=>m.lan==rad[k])||M[0];if(!m)break;c.move(m);ut.push(m.lan);ruta=S.s}return ut}
// What the trade came to, in pieces. Like for like cancels out.
export function byte(fen,rad,me){const c=new Chess(fen),n={};for(const u of rad){const m=c.move(mv(u)),s=m.color==me?1:-1;if(m.captured)n[m.captured]=(n[m.captured]||0)+s;if(m.promotion){n[m.promotion]=(n[m.promotion]||0)+s;n.p=(n.p||0)-s}}
 const ord=s=>och(['q','r','b','n','p'].filter(t=>(n[t]||0)*s>0).map(t=>{const k=Math.abs(n[t]);return k==1?EN[t]:`${TAL[k]||k} ${FLERA[t]}`}));return{fick:ord(1),gav:ord(-1),matt:c.isCheckmate(),v:Object.entries(n).reduce((s,[t,k])=>s+k*V[t],0)}}
export function foljd(fen,rad,jag){const c=new Chess(fen),ut=[];let forra=null,given=false,schackar=0;for(const u of rad){const fore=c.fen(),i=c.isCheck(),S0=sikte(c,c.turn());let m;try{m=c.move(mv(u))}catch{break}const du=m.color==jag,P=BEST[m.piece],an=NAMN[m.color],pilar=[],pil=(a,b)=>pilar.push(a+b+(du?'':'!'));let t='';
  const S=sikte(c,m.color),nya=Object.entries(S).filter(([s])=>!S0[s]).sort((a,b)=>V[b[1].t]-V[a[1].t]).slice(0,2),
   hot=()=>{if(!nya.length)return'';nya.forEach(([s,x])=>pil(x.a,s));const lista=och(nya.map(([s,x])=>`${BEST[x.t]} on ${s}`)),d=nya.find(([,x])=>x.a!=m.to);return d&&nya.length==1?`${stor(P)} steps out of the way, and now ${BEST[c.get(d[1].a).type]} aims at ${lista}.`:nya.length==1&&nya[0][1].t==m.piece?`${stor(P)} aims at ${lista}.`:`Now ${P} attacks ${lista}.`};
  if(c.isCheckmate())t=m.captured?`${stor(P)} takes on ${m.to}, and that\'s checkmate.`:`${stor(P)} to ${m.to}. Checkmate.`;
  else if(m.captured){const till=forra?.captured&&forra.to==m.to,mal=`${BEST[m.captured]} on ${m.to}`;t=du?till?`You take back on ${m.to}.`:`${stor(P)} takes ${mal}.`:till?`${an} takes back.`:`${an} takes ${mal} with ${P}.`;if(du&&!till&&V[m.captured]>1&&!given&&!c.attackers(m.to,c.turn()).length)t+=' Free.';if(c.isCheck())t+=' And that\'s check.';if(!du)given=true}
  else if(m.promotion)t=`The pawn makes it, and becomes ${EN[m.promotion]}.`;
  else if(/^O-O/.test(m.san))t=du?'You castle.':`${an} castles.`;
  else if(i)t=m.piece=='k'?du?'You step away with the king.':schackar++?'The king has to run again.':`${an}\'s king has to move.`:du?`You put ${P} in between.`:`${an} puts ${P} in between.`;
  else if(c.isCheck()){const h=nya.length?hot():'',L=och(nya.map(([s,x])=>`${BEST[x.t]} on ${s}`));t=h?`Check, and ${L} ${nya.length>1?'are':'is'} under attack too.`:`${stor(P)} to ${m.to} with check.`}
  else if(du)t=hot()||!ut.length&&prata(varfor(fore,u,{}).split(/(?<=\.) /)[0])||`${stor(P)} goes to ${m.to}.`;
  else{const flyr=forra&&sikte(new Chess(fore),jag)[m.from];const h=flyr?'':hot();t=flyr?`${stor(P)} runs to ${m.to}.`:h||`${an} plays ${sv(m.san)}.`}
  ut.push({u,m,fen:c.fen(),san:sv(m.san),text:t,pilar,du});forra=m}return ut}
// One sentence about what it came to. me: the side that gains from the line. du: whether that is you.
export function facit(fen,rad,me,du=true){const b=byte(fen,rad,me);if(b.matt)return du?'Checkmate. The game is yours.':'And that\'s checkmate.';if(!b.fick||b.v<=0)return'';return du?b.gav?`So you got ${b.fick} for ${b.gav}.`:`So you won ${b.fick}.`:b.gav?`So you gave up ${b.fick} for ${b.gav}.`:`So you gave away ${b.fick}.`}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// Waits until the coach has finished talking, or for as long as it takes to read.
const last=async(o,t)=>{const s=Date.now(),las=900+t.length*34,klart=await Promise.race([o.tal||Promise.resolve(false),wait(9000)]);await wait(klart===true?350:Math.max(0,las-(Date.now()-s)))};
// Plays out the moves from fen. lever() says whether you are still there. fran: skip the first ones, they are already on the board.
export async function visaFoljd(o,{fen,rad,jag,lever,slut='',fran=0,rub,k,min='lugn'}){const F=foljd(fen,rad,jag);forbered(...F.slice(fran).map(x=>x.text),slut);
 if(o.tal||fran)await last(o,fran?F[fran-1]?.text||'':'');
 for(const x of F.slice(fran)){if(!lever())return false;draget(x.m,!x.du);o.satt(x.fen,{last:[x.m.from,x.m.to],pilar:x.pilar});o.coach({min:x.du?'lugn':'tanker',farg:x.m.color,vems:x.m.color,rub:x.san,text:x.text});await last(o,x.text)}
 if(!lever())return false;if(slut){o.coach({min,k,rub,text:slut});await last(o,slut)}return lever()}
