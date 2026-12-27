// What the coach works out during a game: what is threatened, what is forcing, why a move didn't hold, and how strong the engine may play.
import {Chess} from './chess.js';import {mv,sv,pname} from './brade.js';import * as E from './engine.js';
const V={p:1,n:3,b:3,r:5,q:9,k:0},clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),rnd=a=>a[Math.random()*a.length|0];
export const din=t=>'your '+pname(t);
const mat=(c,s)=>c.board().flat().reduce((a,p)=>a+(p?(p.color==s?1:-1)*V[p.type]:0),0);
// What happens if the side to move passes? {t: text or '', a: arrows}
export async function hot(fen){const c=new Chess(fen);if(c.isCheck())return{t:'You\'re in check. Fix that first.',a:[]};const p=fen.split(' ');p[1]=p[1]=='w'?'b':'w';p[3]='-';let x;try{x=new Chess(p.join(' '))}catch{return{t:'',a:[]}}
 const s=c.turn()=='w'?1:-1,[r,nu]=[await E.go(p.join(' '),{depth:11}),await E.go(fen,{depth:11})];if(!r?.lines[0]||!nu?.lines[0])return{t:'',a:[]};const l=r.lines[0],m=x.move(mv(l.pv[0])),pil=[l.pv[0].slice(0,4)+'!'];
 if(l.mate!=null&&l.mate*s<0)return{t:Math.abs(l.mate)==1?`Your opponent threatens mate with ${sv(m.san)}.`:`${sv(m.san)} leads to mate unless you do something.`,a:pil,mal:m};
 if((nu.lines[0].cp-l.cp)*s>130)return{t:m.captured?`Your opponent's ${{p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'}[m.piece]} on ${m.from} can take ${din(m.captured)} on ${m.to}.`:`Watch out for ${sv(m.san)}.`,a:pil,mal:m};return{t:'',a:[]}}
export function tvingande(fen){const m=new Chess(fen).moves({verbose:true}),ch=m.filter(x=>/[+#]/.test(x.san)),cp=m.filter(x=>x.captured&&!ch.includes(x));return{schack:ch,slag:cp,a:[...ch,...cp].slice(0,8).map(x=>x.from+x.to)}}
// Why the move didn't hold, from the opponent's best reply.
export function motsvar(fen,u,pv){const c=new Chess(fen),me=c.turn(),m0=mat(c,me);c.move(mv(u));if(!pv?.length)return'';const x=new Chess(c.fen()),a=x.move(mv(pv[0]));for(const v of pv.slice(1,4))try{x.move(mv(v))}catch{break}return a.captured&&mat(x,me)<m0-.5?`Then comes ${sv(a.san)}, and you lose ${din(a.captured)}.`:`Then comes ${sv(a.san)}, and the game turns.`}
// The move for an opponent at level L: below 1450 it is picked among the moves the engine sees, with a fair share of mistakes.
export async function motdrag(fen,L){const c=new Chess(fen),s=c.turn(),leg=c.moves({verbose:true});if(leg.length==1)return leg[0].lan;if(L>=1450){const r=await E.go(fen,{ms:350,elo:clamp(L-100,1320,3000)});if(r)return r.best}
 const r=await E.go(fen,{depth:L<700?3:L<950?5:L<1200?7:9,multi:12});if(!r?.lines.length)return rnd(leg).lan;const v=l=>s=='w'?l.cp:-l.cp,b=v(r.lines[0]),slarv=Math.random()<clamp((1500-L)/5200,.01,.2),T=clamp((1700-L)/7,25,190);
 const o=r.lines.map(l=>({u:l.pv[0],loss:Math.min(900,b-v(l))})),bad=o.filter(x=>x.loss>90&&x.loss<450),set=slarv&&bad.length?bad:o.filter(x=>x.loss<=T*1.3),w=set.map(x=>Math.exp(-x.loss/T));let z=Math.random()*w.reduce((a,b)=>a+b,0),k=0;while(z>w[k]&&k<w.length-1)z-=w[k++];return set[k].u}
// What kind of mistake it was. The same keys S.errs has always had.
export function sort(f,m,a,b,ply){const s=f.split(' ')[1]=='w'?1:-1;if(b.mate!=null&&b.mate*s>0)return'matt';if(a.mate!=null&&a.mate*s<0)return'hot';if(ply<17&&!/x/.test(m.san)&&b.cp*s<120&&a.cp*s>-200)return'oppning';if(new Chess(f).board().flat().filter(Boolean).length<13)return'slut';if(b.cp*s>180&&a.cp*s>-120)return'chans';const x=new Chess(m.after);let r;try{r=x.move(mv(a.pv[0]))}catch{}return r?.captured?(r.to==m.to?'hang':'hot'):'hot'}
// The reasons in varfor.js say "you" about the player who moves. When the coach moves that becomes "I" (or "me"), and your opponent becomes "you".
const JAG={"you're":"I'm","you've":"I've","you'll":"I'll","you'd":"I'd",'you are':'I am','you were':'I was',your:'my',yours:'mine',yourself:'myself',"your opponent's":'your'},DU={is:'are',was:'were',has:'have',does:'do',goes:'go',"isn't":"aren't","wasn't":"weren't","hasn't":"haven't","doesn't":"don't"};
const OBJ=/\b(to|for|from|of|on|with|at|against|by|near|behind|gives?|lets?|leaves?|costs?|wins?|buys?|gets?|makes?|helps?|stops?|saves?|keeps?|forces?|threatens?|attacks?) $/i;
export const jagform=t=>t.replace(/\b(your opponent's|your opponent|you're|you've|you'll|you'd|you are|you were|yourself|yours|your|you)\b( (?:also |now |still |just |then |already |only |never |always )?[a-z']+)?/gi,(hel,o,n='',i)=>{const l=o.toLowerCase(),v=n.split(' ').at(-1),mal=OBJ.test(t.slice(0,i))||!n&&!/^[ ,]/.test(t.slice(i+hel.length));let x=JAG[l];
 if(l=='you')x=mal?'me':'I';if(l=='your opponent'){x='you';if(!mal&&v)n=n.slice(0,-v.length)+(DU[v]||(/(ss|sh|ch|x|zz)es$/.test(v)?v.slice(0,-2):/[^s]s$/.test(v)&&!/^(as|this|always|his|its|plus)$/.test(v)?v.slice(0,-1):v))}
 return(o[0]==l[0]?x:x[0].toUpperCase()+x.slice(1))+n});
