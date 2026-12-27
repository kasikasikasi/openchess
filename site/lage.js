// "What would you do?": gets the positions, picks five and grades the answer. The engine's numbers are already in lagen.csv.
import {Chess} from './chess.js';import {sv,mv} from './board.js';import {varfor as skal,prata,brist,slag} from './varfor.js';
const varfor=(...a)=>prata(skal(...a));
let L=null;
export const lagen=()=>L??=fetch('lagen.csv').then(r=>{if(!r.ok)throw 0;return r.text()}).then(tolka).catch(e=>{L=null;throw e});
export const tolka=t=>t.trim().split('\n').slice(1).map(l=>{const[id,fen,sist,grupp,typ,svar,d]=l.split(',');return{id,fen,sist,grupp,typ,svar:+svar,get drag(){return d.split(' ').map(x=>{const[u,k,p]=x.split(':');return{u,k:+k,pv:p?p.split('-'):[]}})}}});
// k = cost in centipawns compared with the best move
export const BETYG=[{max:20,k:'bra',t:'!',namn:'Strong move'},{max:50,k:'bra',t:'✓',namn:'Good move'},{max:90,k:'mitt',t:'?!',namn:'Okay, but there\'s better'},{max:1e9,k:'dal',t:'?',namn:'That loses ground'}];
export const san=(fen,u)=>sv(new Chess(fen).move(mv(u)).san);
const V={p:1,n:3,b:3,r:5,q:9,k:0},NAMN={1:'a pawn',2:'two pawns',3:'a piece',4:'a piece and a pawn',5:'a rook',6:'two pieces',9:'the queen'};
// What a forcing line wins in material, or empty if it wins nothing.
export function ger(fen,rad){const c=new Chess(fen),me=c.turn(),m=()=>c.board().flat().reduce((a,p)=>a+(p?(p.color==me?1:-1)*V[p.type]:0),0),m0=m(),s=[];let sista;for(const u of rad){try{sista=c.move(mv(u))}catch{break}s.push(sv(sista.san))}if(c.isCheckmate())return`${s.join(' ')} is checkmate.`;const v=m()-m0-(sista?.captured&&sista.color==me?slag(c,sista.to):0);return v>0?`After ${s.join(' ')} you\'ve won ${NAMN[v]||'material'}.`:''}
export function svara(x,u){const D=x.drag,a=D.find(d=>d.u==u)||D.find(d=>d.u.slice(0,4)==u.slice(0,4)),b=D[0],o={sist:x.sist},vasst=x.grupp=='vasst',B=BETYG.find(b=>a.k<=b.max),i=[...D].sort((p,q)=>p.k-q.k).findIndex(d=>d.k==a.k)+1;
 const text=m=>{const r=m===b&&vasst?ger(x.fen,[m.u,...m.pv].slice(0,m.pv.length%2?-1:9)):'';return r||varfor(x.fen,m.u,o)||(m===b&&vasst?`It goes ${[m.u,...m.pv].slice(0,3).reduce(([c,t],u)=>[c,t+(t?' ':'')+sv(c.move(mv(u)).san)],[new Chess(x.fen),''])[1]}, and then you\'re clearly better.`:'')};
 const fel=a.k>50?brist(x.fen,a.u,a.pv):'';const lika=D.filter(d=>d!==a&&d.k<=20).slice(0,3);
 return{...B,kost:a.k,plats:i,antal:D.length,ok:a.k<=50,u:a.u,san:san(x.fen,a.u),bast:b.u,bastSan:san(x.fen,b.u),rad:[b.u,...b.pv],mitt:a.k<=50?text(a):fel||varfor(x.fen,a.u,o),dess:text(b),lika:lika.map(d=>san(x.fen,d.u)),vasst,D}}
// Five positions: one in four is sharp on average, the rest are quiet. What you miss comes back more often, what you have seen comes last.
export async function valj(n,{lage={},filter}={}){const sedd=new Set(lage.sedda||[]),alla=(await lagen()).filter(filter||(()=>true)),ut=[],andel=k=>{const[a,b]=lage.typ?.[k]||[0,0];return(b+1)/(a+2)};
 while(ut.length<n){const vasst=!filter&&Math.random()<.25;let a=alla.filter(x=>!ut.includes(x)&&(filter||(x.grupp=='vasst')==vasst));if(!a.length)break;const nya=a.filter(x=>!sedd.has(x.id));if(nya.length)a=nya;
  const w=a.map(x=>(1.3-andel(x.typ))*(lage.n>9&&lage.bra/lage.n<.5?.3+x.svar*2:1));let z=Math.random()*w.reduce((p,q)=>p+q,0),i=0;while(z>w[i]&&i<a.length-1)z-=w[i++];ut.push(a[i])}return ut}
