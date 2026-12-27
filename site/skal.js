// The reasons: what the coach says about a move. Everything is computed in code from the position and the engine's lines, no language model.
// A sentence may only be said if what it claims is true on the board. Better a plain sentence than a pretty one that is wrong.
//
// lage(move) collects what the reasons need. bra(state) and fel(state, the reply, the best move) → [{k, v (weight), T:[variants], p:[arrows], r:[squares]}]
// valj(reasons, used, {max}) → {text, pilar, rutor, nycklar}   never the same sentence twice, at most two of the same wording per game
//
// Arrows are "e2f3" (brown, the idea) or "e2f3!" (red, the threat).

// ---------- a small fast board ----------
const S=Array.from({length:64},(_,i)=>'abcdefgh'[i&7]+((i>>3)+1));
export const V={p:1,n:3,b:3,r:5,q:9,k:0};
const ix=s=>s.charCodeAt(0)-97+8*(s.charCodeAt(1)-49),ann=c=>c=='w'?'b':'w',F=i=>i&7,R=i=>i>>3,inne=(x,y)=>x>=0&&x<8&&y>=0&&y<8;
const HOPP=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],DIR=[[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]];
const tab=L=>S.map((_,i)=>L.map(([a,b])=>[F(i)+a,R(i)+b]).filter(([x,y])=>inne(x,y)).map(([x,y])=>y*8+x)),NH=tab(HOPP),KH=tab(DIR);
const RAY=S.map((_,i)=>DIR.map(([a,b])=>{const u=[];for(let x=F(i)+a,y=R(i)+b;inne(x,y);x+=a,y+=b)u.push(y*8+x);return u}));
const RI={b:[0,1,2,3],r:[4,5,6,7],q:[0,1,2,3,4,5,6,7]},fram=c=>c=='w'?8:-8;
export function las(fen){const[b,tur,rok,ep]=fen.split(' '),T=Array(64).fill(null);let y=7,x=0;for(const c of b){if(c=='/'){y--;x=0}else if(c>'0'&&c<'9')x+=+c;else{const l=c.toLowerCase();T[y*8+x++]={t:l,c:c==l?'b':'w'}}}return{T,tur,rok,ep:ep=='-'?-1:ix(ep)}}
// The squares a piece sees, including its own pieces that it protects.
function ser(T,i){const p=T[i];if(p.t=='n')return NH[i];if(p.t=='k')return KH[i];if(p.t=='p'){const u=[],y=i+fram(p.c);if(y<0||y>63)return u;if(F(i)>0)u.push(y-1);if(F(i)<7)u.push(y+1);return u}const u=[];for(const d of RI[p.t])for(const q of RAY[i][d]){u.push(q);if(T[q])break}return u}
function angripare(T,s,c){const u=[];for(const i of NH[s])if(T[i]?.t=='n'&&T[i].c==c)u.push(i);for(const i of KH[s])if(T[i]?.t=='k'&&T[i].c==c)u.push(i);
 const y=s-fram(c);if(y>=0&&y<64)for(const d of[-1,1])if(F(s)+d>=0&&F(s)+d<8&&T[y+d]?.t=='p'&&T[y+d].c==c)u.push(y+d);
 for(let d=0;d<8;d++)for(const q of RAY[s][d]){const p=T[q];if(p){if(p.c==c&&(p.t=='q'||p.t==(d<4?'b':'r')))u.push(q);break}}return u}
const kung=(T,c)=>T.findIndex(p=>p&&p.t=='k'&&p.c==c),schack=(T,c)=>{const k=kung(T,c);return k>=0&&angripare(T,k,ann(c)).length>0};
function gor(T,f,t,pr,ep=-1){const N=T.slice(),p=N[f];N[f]=null;if(p.t=='p'&&t==ep)N[t-fram(p.c)]=null;if(p.t=='k'&&Math.abs(F(f)-F(t))==2){const h=t>f?t+1:t-2;N[(f+t)/2]=N[h];N[h]=null}N[t]=p.t=='p'&&(R(t)==0||R(t)==7)?{t:pr||'q',c:p.c}:p;return N}
function gar(T,i,ep=-1){const p=T[i];if(p.t!='p')return ser(T,i).filter(q=>T[q]?.c!=p.c);const d=fram(p.c),u=[];if(!T[i+d]){u.push(i+d);if(R(i)==(p.c=='w'?1:6)&&!T[i+2*d])u.push(i+2*d)}for(const q of ser(T,i))if(T[q]&&T[q].c!=p.c||q==ep)u.push(q);return u}
const lagligt=(T,f,t,ep)=>{const c=T[f].c;return!schack(gor(T,f,t,'q',ep),c)};
// All legal moves except castling: [from, to].
export function lagliga(T,c,ep=-1){const u=[];for(let i=0;i<64;i++)if(T[i]?.c==c)for(const t of gar(T,i,ep))if(lagligt(T,i,t,ep))u.push([i,t]);return u}
const harDrag=(T,c)=>{for(let i=0;i<64;i++)if(T[i]?.c==c)for(const t of gar(T,i))if(lagligt(T,i,t))return true;return false};
// Mate in one for c, as [from, to].
function mattEtt(T,c){if(schack(T,ann(c)))return null;for(let i=0;i<64;i++)if(T[i]?.c==c)for(const t of gar(T,i)){const N=gor(T,i,t,'q');if(schack(N,ann(c))&&!schack(N,c)&&!harDrag(N,ann(c)))return[i,t]}return null}
// What c gains by starting to take on square s when both sides capture wisely. Pinned pieces do not count.
export function slag(T,s,c){const v=T[s];if(!v||v.c==c||v.t=='k')return 0;for(const a of angripare(T,s,c).sort((a,b)=>(V[T[a].t]||99)-(V[T[b].t]||99))){const N=gor(T,a,s);if(schack(N,c))continue;const lyft=T[a].t=='p'&&(R(s)==0||R(s)==7)?8:0;return Math.max(0,V[v.t]+lyft-slag(N,s,ann(c)))}return 0}
// The pieces c can win now: {s, t, v (the gain), a (the piece that takes)}.
function hotade(T,c){const u=[];for(let i=0;i<64;i++){const p=T[i];if(!p||p.c==c||p.t=='k')continue;const v=slag(T,i,c);if(v>0){const a=angripare(T,i,c).sort((a,b)=>(V[T[a].t]||99)-(V[T[b].t]||99)).find(a=>lagligt(T,a,i));u.push({s:i,t:p.t,v,a})}}return u}
// The same, ignoring that c is in check: what was attacked is still attacked even if the check has to be met first.
const hotadeFri=(T,c)=>{const N=T.slice(),k=kung(N,c);if(k>=0)N[k]=null;return hotade(N,c)};
// What c gains in pawns by going on taking until the whole board is quiet.
function lugn(T,c,al=0,be=99,d=7){let b=0;if(!d||b>=be)return b;al=Math.max(al,b);const L=[];for(let i=0;i<64;i++)if(T[i]?.c==c)for(const q of ser(T,i))if(T[q]&&T[q].c!=c&&T[q].t!='k')L.push([i,q,V[T[q].t]*10-V[T[i].t]]);L.sort((x,y)=>y[2]-x[2]);
 for(const[f,t]of L){const N=gor(T,f,t,'q');if(schack(N,c))continue;const v=V[T[t].t]+(T[f].t=='p'&&(R(t)==0||R(t)==7)?8:0),x=v-lugn(N,ann(c),Math.max(0,v-be),v-al,d-1);if(x>b)b=x;if(b>al)al=b;if(al>=be)break}return b}
const mat=(T,c)=>{let s=0;for(const p of T)if(p)s+=p.c==c?V[p.t]:-V[p.t];return s};
const tung=T=>T.reduce((a,p)=>a+(p&&p.t!='p'?V[p.t]:0),0);
export const slutspel=T=>tung(T)<=26&&!T.some(p=>p?.t=='q')||tung(T)<=18;
const lista=(T,c,t)=>{const u=[];for(let i=0;i<64;i++)if(T[i]?.c==c&&(!t||T[i].t==t))u.push(i);return u};
const rad=(i,c)=>c=='w'?R(i)+1:8-R(i),avst=(a,b)=>Math.max(Math.abs(F(a)-F(b)),Math.abs(R(a)-R(b)));
const fri=(T,i,c)=>!lista(T,ann(c),'p').some(q=>Math.abs(F(q)-F(i))<=1&&(R(q)-R(i))*fram(c)>0);
const linje=(T,x,c)=>{const e=lista(T,c,'p').some(i=>F(i)==x),h=lista(T,ann(c),'p').some(i=>F(i)==x);return!e&&!h?'öppna':!e?'halvöppna':''};
// Squares a piece can go to without being taken there by a pawn.
const fria=(T,i)=>{const p=T[i];return gar(T,i).filter(q=>!angripare(T,q,ann(p.c)).some(a=>T[a].t=='p'))};
const mellan=(a,b)=>{const dx=Math.sign(F(b)-F(a)),dy=Math.sign(R(b)-R(a)),u=[];if(F(a)!=F(b)&&R(a)!=R(b)&&Math.abs(F(a)-F(b))!=Math.abs(R(a)-R(b)))return u;for(let x=F(a)+dx,y=R(a)+dy;inne(x,y)&&y*8+x!=b;x+=dx,y+=dy)u.push(y*8+x);return u};

// ---------- the language ----------
const NAMN={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'},BEST={p:'the pawn',n:'the knight',b:'the bishop',r:'the rook',q:'the queen',k:'the king'},EN={p:'a pawn',n:'a knight',b:'a bishop',r:'a rook',q:'a queen'},FLER={p:'pawns',n:'knights',b:'bishops',r:'rooks',q:'queens'},PAR={p:'The pawns',n:'The knights',b:'The bishops',r:'The rooks',q:'The queens'};
const TAL=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'],tal=n=>TAL[n]??String(n);
const stor=s=>s[0].toUpperCase()+s.slice(1);
const och=a=>a.length<3?a.join(' and '):a.slice(0,-1).join(', ')+', and '+a.at(-1);
// The difference in material the way a player says it: "an extra pawn", "a knight for a pawn", "a rook and a pawn for a bishop". "Pawns" only when it is pawns.
export function skillnad(T,c){const n=t=>T.reduce((s,p)=>s+(p?.t==t?p.c==c?1:-1:0),0),D={q:n('q'),r:n('r'),b:n('b'),n:n('n'),p:n('p')};
 if(D.b*D.n<0){const x=Math.min(Math.abs(D.b),Math.abs(D.n));D.b-=Math.sign(D.b)*x;D.n-=Math.sign(D.n)*x} // bishop against knight is even
 const ord=(t,k)=>k==1?EN[t]:`${tal(k)} ${FLER[t]}`,sida=s=>'qrbnp'.split('').filter(t=>D[t]*s>0).map(t=>ord(t,Math.abs(D[t]))),a=sida(1),b=sida(-1),t=!a.length?'':b.length?`${och(a)} for ${och(b)}`:och(a).replace(/^\S+/,x=>x=='a'?'an extra':x+' extra');
 return t&&a.length+b.length<=3?t:mat(T,c)>=5?'a lot more material':'more material'}
const BYTA={p:'pawns',n:'knights',b:'bishops',r:'rooks',q:'queens'};
// The one who moves (M) and the other one (O). The player is "you", the other is "your opponent". If neither is the player they are called White and Black. v gives the verb after s: you take, Black takes.
function roll(farg,me){const du=farg==me,s=du?'you':me?'your opponent':farg=='w'?'White':'Black',ag=me?"your opponent's":farg=='w'?"White's":"Black's";
 return{du,s,ag,S:stor(s),o:du?'you':s,ar:du?"You're":stor(s)+' is',v:x=>du?x:{have:'has',are:'is'}[x]||x+(/(sh|o)$/.test(x)?'es':'s'),
  en:t=>du?stor(BEST[t]):stor(ag)+' '+NAMN[t],                  // as subject: The bishop, Your opponent's bishop
  sin:t=>BEST[t],                                              // after M as subject: the bishop
  mal:t=>du?'your '+NAMN[t]:me?BEST[t]:ag+' '+NAMN[t]}} // as target for the other side: your bishop, the bishop
const pa=(P,T,i,typ)=>`${typ==T[i].t&&!P.du?P.ag+' '+NAMN[typ]:P.mal(T[i].t)} on ${S[i]}`;
// The move in words: "the bishop to g4", "castling kingside", "the knight takes on d5".
export function iOrd(T,u,ep=-1){const f=ix(u),t=ix(u.slice(2)),p=T[f];if(!p)return'';
 if(p.t=='k'&&Math.abs(F(f)-F(t))==2)return t>f?'castling kingside':'castling queenside';
 if(T[t]||p.t=='p'&&t==ep)return`${BEST[p.t]} takes on ${S[t]}${u[4]&&u[4]!='q'?' and becomes a '+NAMN[u[4]]:''}`;
 return`${BEST[p.t]} to ${S[t]}${u[4]&&u[4]!='q'?' as a '+NAMN[u[4]]:''}`}

// The same move after "can" and after "is": "take on d5 with the knight", "to take on d5 with the knight", "the bishop to g4".
const ant=n=>n==1?'one':n?tal(n):'none',rut=n=>n==1?'one square':tal(n)+' squares';
const delat=o=>o.match(/^(the \S+) takes on (\S+)(.*)$/);
const gora=o=>{const m=delat(o);return m?`take on ${m[2]} with ${m[1]}${m[3].replace('becomes','make')}`:/^castling/.test(o)?`castle ${o.split(' ')[1]}`:`play ${o}`};
const att=o=>delat(o)||/^castling/.test(o)?'to '+gora(o):o,efterDrag=o=>delat(o)?`When ${o}`:`After ${o}`;

// ---------- what the move does ----------
// Collects everything the reasons need. in: {fen, lan, me, halv, forra:{lan,fang}|null, fore:{cp,mate}, efter:{cp,mate} (both seen from the side that moves), svar:[lan], rockat:{w,b}, nl, slut:'matt'|'patt'|null}
const syskon=(t,typ)=>t==typ&&/[nbr]/.test(t)?(t=='r'?'the other rook':'the other '+NAMN[t]):BEST[t];
export function lage(c){const A=las(c.fen),T=A.T,f=ix(c.lan),t=ix(c.lan.slice(2)),jag=A.tur,han=ann(jag),pj=T[f].t,ep=pj=='p'&&t==A.ep,fr=ep?t-fram(jag):t,B=gor(T,f,t,c.lan[4],A.ep),sch=schack(B,han),typ=B[t].t;
 return{...c,A,T,B,f,t,jag,han,pj,typ,ep,fr,fang:T[fr]&&(ep||T[t])?T[fr].t:null,sch,stod:schack(T,jag),M:roll(jag,c.me),O:roll(han,c.me),slutsp:slutspel(B),dragnr:Math.ceil(c.halv/2),
  rockad:pj=='k'&&Math.abs(F(f)-F(t))==2?(t>f?'k':'q'):null,nl:c.nl??lagliga(T,jag,A.ep).length,to:S[t],kh:kung(B,han),km:kung(B,jag),
  ser0:ser(T,f),ser1:ser(B,t),n0:/[nbrq]/.test(pj)?fria(T,f).length:0,n1:/[nbrq]/.test(typ)?fria(B,t).length:0,
  trygg:slag(B,t,han)<=0,hem:hemma(T,f,jag),fore0:hotade(T,jag).concat(schack(T,jag)?hotadeFri(T,jag):[]),mot0:hotade(T,han)}}
const MITT=[27,28,35,36],hemma=(T,i,c)=>rad(i,c)==1&&(T[i]?.t=='n'&&[1,6].includes(F(i))||T[i]?.t=='b'&&[2,5].includes(F(i)));

// Each reason: k key, v weight, T whole sentences, p arrows, r squares, kan "attack the rook on a8" (for "Now you can …"), o "attacks the rook on a8" (for "… and attacks the rook on a8" or "It attacks …"), u finer cause for the habit, K short openings that only go together with something more.
export function bra(c){if(c.braSkal)return c.braSkal;const ut=[],L=(k,v,T,p=[],r=[],kan,o,K)=>ut.push({k,v,T:[].concat(T),p,r,kan,o,K});
 const{B,T,f,t,pj,M,O,to,kh,han,jag}=c,E=M.en(pj);
 if(c.slut=='matt'){const g=angripare(B,kh,jag).includes(t);L('matt',100,[g?`Checkmate! ${E} on ${to} gives check and the king has nowhere to go.`:`Checkmate! The king on ${S[kh]} has no square left.`,`Mate. The king on ${S[kh]} can't get away.`],[],[S[kh]]);return c.braSkal=ut}
 if(c.slut=='remi')L('remi',101,[c.remi=='upprepning'?`Same position for the third time, so it's a draw.`:`Nobody has enough left to mate now. It's a draw.`]);
 else if(c.evig?.av==jag){const[a,b]=c.evig.rutor;if(c.evig.forst)L('evig',99,[`From here ${BEST[pj]} gives check on ${a} and ${b} over and over until it's a draw.`]);else L('evig',89,[`Check again. ${E} goes back and forth between ${a} and ${b}, and the king gets no rest.`,`Check number ${tal(c.evig.nr)} in a row. It'll be a draw soon.`,`${E} keeps giving check. That saves the draw.`])}
 else if(c.upp==2&&c.halv>8)L('igen',90,[`Same position for the second time. Once more and it's a draw.`]);
 schackSvar(c,L,E);mattVag(c,L,E);
 if(c.lan[4]){const ny=NAMN[c.lan[4]],med=c.fang?`, taking ${O.mal(c.fang)} on the way,`:'';L('promo',89,[`The pawn makes it to ${to}${med} and becomes a ${ny}.`,`The pawn made it${med} and now it's a ${ny}.`])}
 else if(c.fang)slagskal(c,L,E);
 if(c.rockad){rockadskal(c,L);return c.braSkal=ut}
 hotskal(c,L,E,ut);if(!c.stod)forsvarskal(c,L,E);
 if(!c.fang)utveckling(c,L,E);
 if(pj=='p')bondskal(c,L,E);else if(pj=='r')tornskal(c,L,E);else if(pj=='k')kungskal(c,L);
 if(/[nb]/.test(pj)&&!c.hem&&c.trygg)lattskal(c,L,E);
 if(!c.fang&&pj!='k')skyddskal(c,L,E);
 if(c.sch&&!c.slut)gerSchack(c,L,E);
 return c.braSkal=ut}

// The only move, and how a check is met. When the king is in check that is all that matters.
function schackSvar({T,B,f,t,fr,pj,fang,jag,han,stod,sch,nl,enda,M,O,to},L,E){const g=stod?angripare(T,kung(T,jag),han):[];
 if(nl==1)return L('tvingat',97,!stod?['There was no other legal move.','The only legal move on the whole board.']:pj=='k'?fang?[`The king has to take ${BEST[fang]} on ${to}. It was the only legal move.`]:[`The king was in check and ${to} was the only square to go to.`,`There was only one way out of check: the king to ${to}.`,`The only legal move. Every other square around the king was closed.`]:fang?[`The only way to meet the check was to take ${BEST[fang]} on ${to}.`]:[`The only way to meet the check was ${BEST[pj]} in between on ${to}.`,`The only legal move: ${BEST[pj]} in between on ${to}.`]);
 if(!stod)return;
 const fran=pa(O,T,g[0]),kd=pj=='k'?lagliga(T,jag).filter(([a])=>a==f).length:0;
 if(g.length==1&&fr==g[0])L('schackur',84,[`${M.S} ${M.v('take')} ${BEST[fang]} that gave check.`,`The check is gone once ${BEST[fang]} on ${to} is taken.`]);
 else if(pj=='k'&&!fang)L('schackur',86,enda&&kd>1?[`The king steps out of check, and ${to} was the only square that held.`,`Out of check. Of ${tal(kd)} squares, ${to} was the only good one.`]:[`The king steps out of the check from ${fran}.`,...(kd==2?[`Out of check. There were two squares, and ${M.s} ${M.v('choose')} ${to}.`]:[]),`The king steps out of the way of ${fran}.`,`Out of check. The king is on ${to} instead.`,`The king runs to ${to}, away from ${fran}.`,`The king goes to ${to} to meet the check.`],[],[],null,null,[`The king steps out of check.`,`The king gets out of check.`]);
 else if(g.length==1&&mellan(g[0],kung(T,jag)).includes(t))L('schackur',84,[`${E} gets in between and stops the check from ${fran}.`,`${E} on ${to} shields the king from the check.`],[],[],null,null,[`${E} stops the check.`]);
 // threats that were there before the check and are still there
 if(pj=='k'&&!sch){const x=hotade(B,jag).filter(x=>x.v>=3&&x.a!=t&&T[x.s]===B[x.s]).sort((a,b)=>b.v-a.v)[0];if(x)L('kvar',64,[`${stor(BEST[B[x.a].t])} on ${S[x.a]} still attacks ${pa(O,B,x.s)}.`],[S[x.a]+S[x.s]],[S[x.s]])}}

function mattVag({efter,fore,svar,sch,kh,M,O},L){const n=efter?.mate;if(n<0){const m=-n;L('mattmot',82,m==1?[`The next move is mate, and there's no stopping it.`]:[`${O.S} ${O.v('have')} mate in ${tal(m)} now.`,`Mate comes in ${tal(m)} moves, whatever ${M.s} ${M.v('play')}.`]);return}
 if(!(n>0))return;const ny=!(fore?.mate>0),p=svar?.[1]?[svar[1].slice(0,4)]:[];
 if(n==1)L('mattom',98,[`Now it's mate next move, whatever ${O.s} ${O.v('do')}.`,`${M.S} ${M.v('mate')} next move, and there's no stopping it.`],p);
 else L('mattom',ny?98:n<=3?95:59,[sch?`Check, and it's mate within ${tal(n)} moves.`:`Now it's mate within ${tal(n)} moves, whatever ${O.s} ${O.v('answer')}.`,`There's a forced mate in ${tal(n)} from here.`,`The king on ${S[kh]} won't get away. Mate within ${tal(n)} moves.`,`Mate is on its way, ${tal(n)} moves at most.`],p)}

const ETT={p:'a pawn',n:'a whole piece',b:'a whole piece',r:'a whole rook',q:'a whole queen'};
// What a trade on a square gives, in words: "A queen for a knight."
const mot=(a,b)=>`${stor(EN[a])} for ${EN[b]}.`;
function slagskal(c,L,E){const{A,T,B,t,fr,pj,fang,jag,han,forra,M,O,to,sch}=c,M0=mat(T,jag),M1=mat(B,jag),netto=M1-lugn(B,han)-M0,v=slag(B,t,han),vard=V[fang]-v,mal=pa(O,T,fr),n0=c.fore0;
 const lagt=x=>slag(B,t,han)>0?[x+'.']:M1==0?[`${x}. Now it's even again.`,x+'.']:M1>0?[`${x} and ${M.v('have')} ${skillnad(B,jag)}.`,x+'.']:[`${x} but ${M.v('are')} still behind.`,x+'.'],minst=()=>BEST[B[ater.slice().sort((a,b)=>(V[B[a].t]||99)-(V[B[b].t]||99))[0]].t];
 const ater=angripare(B,t,han).filter(a=>lagligt(B,a,t));
 // Did the captured piece protect something that can be taken now? Only if it still works after the piece that took has been taken back.
 const blev=hotade(B,jag).filter(x=>x.s!=t&&x.v>=2&&ser(T,fr).includes(x.s)&&!n0.some(y=>y.s==x.s)&&ater.every(a=>hotade(gor(B,a,t),jag).some(y=>y.s==x.s&&y.v>=2))).sort((a,b)=>b.v-a.v)[0];
 const byter=pj==fang&&pj!='p'?[`${PAR[pj]} are traded on ${to}.`,`${PAR[pj]} come off on ${to}.`]:null;
 if(forra?.fang&&forra.lan.slice(2,4)==to){L('tillbaka',netto>V[forra.fang]?80:77,[...lagt(`${M.S} ${M.v('take')} back on ${to}`),`${E} takes ${BEST[fang]} back.`,`${M.S} ${M.v('recapture')} on ${to} with ${M.sin(pj)}.`]);return}
 if(vard>=1&&netto>=1){
  if(!angripare(B,t,han).length)L('gratis',90+vard,[`${M.S} ${M.v('take')} ${mal} for free. Nothing guarded it.`,`${stor(mal)} stood unprotected, and ${M.s} ${M.v('take')} it.`,`${E} picks up ${mal}, which had no protection.`,`${stor(mal)} had no protection. Free ${NAMN[fang]}.`]);
  else if(v)L('vinner',86+vard,V[fang]>V[pj]?[`${M.S} ${M.v('take')} ${mal}. ${mot(fang,pj)}`,`${M.S} ${M.v('take')} ${mal}. It was protected, but the trade is good for ${M.o} anyway.`]:[`${M.S} ${M.v('take')} ${mal} and ${M.v('come')} out ahead.`]);
  else L('vinner',86+vard,[`${M.S} ${M.v('take')} ${mal}. It was protected, but not enough.`,`${M.S} ${M.v('take')} ${mal}, and ${O.s} ${O.v('gain')} nothing by taking back.`,`${stor(mal)} falls. If ${O.s} ${O.v('take')} back on ${to}, it only gets worse.`])}
 else if(netto>=0&&vard>=0&&V[fang]==V[pj]){const bb=ater.filter(a=>B[a].t=='p'),kan=(han=='w'?/[KQ]/:/[kq]/).test(A.rok);
  if(pj=='q'&&kan&&sch&&ater.length&&ater.every(a=>B[a].t=='k')&&lagliga(B,han).every(([,b])=>b==t))L('rockadbort',88,[`The queens are traded. ${O.S} ${O.v('have')} to take with the king and can't castle.`,`The queens are traded. ${O.S} ${O.v('have')} to take with the king.`],[],[S[c.kh]]);
  if(bb.length&&bb.length==ater.length&&lista(B,han,'p').some(q=>F(q)==F(t)&&!bb.includes(q)))L('dubbel',79,[`${M.S} ${M.v('trade')} on ${to}. If the pawn takes back, ${O.s} ${O.v('get')} two pawns on the ${to[0]}-file.`,`The trade on ${to} gives ${O.o} doubled pawns on the ${to[0]}-file if the pawn takes back.`],[],[to],`give ${O.o} doubled pawns on the ${to[0]}-file`);
  if(M0>=2&&(c.efter?.cp??0)>=100&&ater.length)L('bytled',78,byter?[`${byter[0]} ${M.ar} ahead, so that suits ${M.o} fine.`]:[`${M.S} ${M.v('trade')} on ${to}. Good for the side that's ahead.`,`The trade on ${to} suits ${M.o}. ${M.ar} ahead.`]);
  L('byte',76,byter||(pj=='p'?[`The pawns are traded on ${to}.`,`${M.S} ${M.v('trade')} pawn for pawn on ${to}.`,`The pawn takes on ${to} and opens the ${S[c.f][0]}-file.`].slice(0,linje(B,F(c.f),jag)?3:2):[`${M.S} ${M.v('trade')} ${BEST[pj]} for ${mal}.`,`${E} is traded for ${BEST[fang]} on ${to}.`,`Even trade on ${to}, ${NAMN[pj]} for ${NAMN[fang]}.`]))}
 if(blev)L('forsvarare',netto>=1?92:81,[`${stor(BEST[fang])} on ${to} guarded ${pa(O,B,blev.s)}. Now that can be taken too.`,`${M.S} ${M.v('take')} ${BEST[fang]} that guarded ${pa(O,B,blev.s)}.`],[S[blev.a]+S[blev.s]],[S[blev.s]]);
 if(ater.length&&v>V[fang])L('slag',74,[`${M.S} ${M.v('take')} ${mal}, but ${O.s} can take ${M.mal(c.typ)} with ${minst()}.`]);
 L('slag',70,ater.length?[`${M.S} ${M.v('take')} ${mal}, and ${O.s} can take back.`,`${E} takes ${BEST[fang]} on ${to}. ${O.S} can take back.`]:[`${M.S} ${M.v('take')} ${mal}.`,`${E} takes ${BEST[fang]} on ${to}.`,`${stor(BEST[fang])} on ${to} disappears from the board.`])}

function rockadskal({B,t,rockad,jag,han,rockat,M,O,to},L){const h=rockat?.[han],kort=rockad=='k',tr=kort?t-1:t+1,mur=[-1,0,1].filter(d=>B[t+fram(jag)+d]?.t=='p'&&B[t+fram(jag)+d].c==jag).length;
 const vanl=[`${M.S} ${M.v('castle')} ${kort?'kingside':'queenside'}. Now the king is out of the center and the rook is in the game.`,mur>=2?`${kort?'Kingside':'Queenside'} castling. The king has its pawns in front, and the rook is in the game.`:`${kort?'Kingside':'Queenside'} castling. The king is out of the center and the rook is in the game.`];
 L('rockad',79,h?h==rockad?[`${M.S} ${M.v('castle')} the same way as ${O.s}. The king is out of the center and the rook is in the game.`]:[`${M.S} ${M.v('castle')} ${kort?'kingside':'queenside'}, the other way from ${O.o}. Now both sides can storm with the pawns.`]:linje(B,F(tr),jag)=='öppna'?[`${kort?'Kingside':'Queenside'} castling, and the rook lands right on the open ${S[tr][0]}-file.`]:vanl,[],[to])}

// New threats: fork, discovered attack, pin, skewer, mate threat, plain threats.
const bunden=(T,i)=>{const p=T[i],k=kung(T,p.c);if(k<0)return false;const N=T.slice();N[i]=null;return angripare(N,k,ann(p.c)).some(a=>mellan(a,k).includes(i)&&T[a])};
function hotskal(c,L,E,ut){const{T,B,f,t,pj,typ,jag,han,fang,M,O,to,sch,kh,trygg,slutsp,stod,ser1}=c,P=x=>S[x[0]]+S[x[1]],pt=(i,x=typ)=>pa(O,B,i,x);
 const H=hotade(B,jag).filter(x=>x.s!=t&&!c.fore0.some(y=>y.s==x.s&&y.v>=x.v)),egna=H.filter(x=>ser1.includes(x.s)&&slagMed(B,t,x.s)).sort((a,b)=>b.v-a.v),andra=H.filter(x=>!ser1.includes(x.s)).sort((a,b)=>b.v-a.v);
 c.nyaHot=H;const kr=sch&&ser1.includes(kh),mh0=!sch?mattEtt(B,jag):null,mh=mh0&&!(slag(B,mh0[0],han)>0)?mh0:null,mf=mh&&!stod&&mattEtt(T,jag),lagst=slutsp?1:2,g=egna.filter(x=>x.v>=lagst),matt=mh&&!mf,vf=fang?V[fang]:0,tar=fang?`${E} takes on ${to}`:`${E} on ${to}`;
 // Two threats at once are the main point, also when the move takes something. Only a bigger capture goes first.
 const gv=x=>x>vf?96:84;
 if(trygg){
  if(kr&&g.length&&g[0].v>=2)L('gaffel',gv(g[0].v),[fang?`Fork! ${tar} and attacks both the king and ${pt(g[0].s)}.`:`Fork! ${tar} attacks both the king and ${pt(g[0].s)}.`,`${E} ${fang?`takes on ${to}, gives`:'gives'} check and attacks ${pt(g[0].s)} at the same time.`],[to+S[kh],to+S[g[0].s]],[S[kh],S[g[0].s]],`attack both the king and ${pt(g[0].s)}`,`attacks both the king and ${pt(g[0].s)}`);
  else if(kr&&egna[0])L('schackhot',58,[`Check, and ${BEST[typ]} attacks ${pt(egna[0].s)} at the same time.`],[to+S[egna[0].s]],[S[egna[0].s]],`give check and attack ${pt(egna[0].s)}`,`also attacks ${pt(egna[0].s)}`);
  else if(matt&&mh[0]==t&&g.length&&g[0].s==mh[1])L('matthot',89,[`${E} threatens to take ${pt(g[0].s)} with mate.`],[P(mh)],[S[mh[1]]],`threaten to take ${pt(g[0].s)} with mate`,`threatens to take ${pt(g[0].s)} with mate`);
  else if(matt&&mh[0]==t&&g.length)L('gaffel',gv(9),[`${fang?tar+' and':E} threatens both mate on ${S[mh[1]]} and ${pt(g[0].s)}.`,`Double threat with ${BEST[pj]}: mate on ${S[mh[1]]} and ${pt(g[0].s)}.`].slice(0,fang?1:2),[P(mh),to+S[g[0].s]],[S[mh[1]],S[g[0].s]],`threaten both mate on ${S[mh[1]]} and ${pt(g[0].s)}`,`threatens both mate on ${S[mh[1]]} and ${pt(g[0].s)}`);
  else if(g.length>1)L('gaffel',gv(g[1].v),[`Fork! ${fang?tar+' and':tar} attacks both ${pt(g[0].s)} and ${pt(g[1].s)}.`,...(fang?[]:[`${E} attacks two at once: ${pt(g[0].s)} and ${pt(g[1].s)}.`])],g.slice(0,2).map(x=>to+S[x.s]),g.slice(0,2).map(x=>S[x.s]),`attack both ${pt(g[0].s)} and ${pt(g[1].s)}`,`attacks both ${pt(g[0].s)} and ${pt(g[1].s)}`);
  else if(g.length&&andra[0]?.v>=2)L('dubbelhot',83,[`Two threats at once: ${pt(g[0].s)} and ${pt(andra[0].s)}.`],[to+S[g[0].s],S[andra[0].a]+S[andra[0].s]],[S[g[0].s],S[andra[0].s]],`attack both ${pt(g[0].s)} and ${pt(andra[0].s)}`);
  else if(g.length&&egna.length>1&&!sch)L('dubbelhot',68,[`${E} attacks both ${pt(egna[0].s)} and ${pt(egna[1].s)}.`],egna.slice(0,2).map(x=>to+S[x.s]),egna.slice(0,2).map(x=>S[x.s]),`attack both ${pt(egna[0].s)} and ${pt(egna[1].s)}`,`attacks both ${pt(egna[0].s)} and ${pt(egna[1].s)}`)}
 if(matt&&!ut.some(x=>x.k=='matthot'||x.k=='gaffel'&&/mate/.test(x.T[0]))){const med=BEST[B[mh[0]].t],sl=B[mh[1]],q=S[mh[1]];L('matthot',85,sl?[`Threatens mate next move, when ${med} takes on ${q}.`,`${stor(med)} threatens to take on ${q} with mate.`]:[`Threatens mate next move, ${med} to ${q}.`,`${M.S} ${M.v('threaten')} mate with ${med} to ${q}.`,`The next move could be mate: ${med} to ${q}.`],[P(mh)],[S[mh[1]]],`threaten mate on ${S[mh[1]]}`)}
 // the line opens when the piece moves
 const bakom=sch?angripare(B,kh,jag).find(a=>a!=t&&mellan(a,kh).includes(f)):null;
 if(bakom!=null)L('avdrag',kr?88:85,[kr?`Double check from ${BEST[typ]} and ${BEST[B[bakom].t]}. Now the king has to move.`:`${E} moves out of the way and ${BEST[B[bakom].t]} on ${S[bakom]} gives check.`,...(kr?[]:[`The line opens, and ${BEST[B[bakom].t]} on ${S[bakom]} gives check.`])],[S[bakom]+S[kh]],[S[kh]],`open the line for a check from ${BEST[B[bakom].t]} on ${S[bakom]}`);
 else{const a=andra.find(x=>x.v>=2&&/[brq]/.test(B[x.a].t)&&mellan(x.a,x.s).includes(f));if(a)L('avdrag',76,[`When ${BEST[pj]} moves, ${BEST[B[a.a].t]} on ${S[a.a]} attacks ${pt(a.s,B[a.a].t)}.`,`The line opens, so ${BEST[B[a.a].t]} on ${S[a.a]} attacks ${pt(a.s,B[a.a].t)}.`],[S[a.a]+S[a.s]],[S[a.s]],`open the line so ${BEST[B[a.a].t]} on ${S[a.a]} attacks ${pt(a.s,B[a.a].t)}`)}
 if(RI[typ]&&trygg)for(const d of RI[typ]){const st=RAY[t][d].filter(q=>B[q]).slice(0,2),[x,q]=st;if(q==null||B[x].c==jag||B[q].c==jag)continue;const a=B[x].t,p=B[q].t;
  if(RI[pj]?.includes(d)&&(RAY[t][d].includes(f)||RAY[f][d].includes(t))){if(!fang&&/[qk]/.test(p)&&a!='p'&&(p=='k'||typ!='q')&&V[a]<=V[p]+9)L('bindkvar',55,[`${stor(pt(x))} is still pinned.`],[to+S[q]],[S[x],S[q]],null,`keeps the pin on ${pt(x)}`);continue} // was already on the line
  if(p=='k'&&a!='p')L('bindning',67,[`${E} pins ${pt(x)}. The king is behind it.`,`${stor(pt(x))} is pinned to the king.`],[to+S[q]],[S[x],S[q]],`pin ${pt(x)} to the king`,`pins ${pt(x)} to the king`);
  else if(p=='q'&&/[nbr]/.test(a)&&typ!='q')L('bindning',66,[`${E} pins ${pt(x)}. If it moves, the queen can be taken.`,`The queen is behind ${pt(x)}, so ${BEST[a]} is stuck.`],[to+S[q]],[S[x],S[q]],`pin ${pt(x)} to the queen`,`pins ${pt(x)} to the queen`);
  else if((a=='k'||a=='q'&&typ!='q')&&/[nbrq]/.test(p)){const N=B.slice();N[x]=null;if(slag(N,q,jag)>=2)L('genomstick',a=='k'?93:81,[`${a=='k'?'Check, and behind the king':'Behind '+pt(x)} is ${pt(q)}. If ${a=='k'?'the king':'the queen'} moves, ${BEST[p]} can be taken.`],[to+S[q]],[S[x],S[q]],a=='k'?`give check, with ${pt(q)} behind the king`:`attack ${pt(x)}, with ${pt(q)} behind it`)}}
 // a piece that no longer has any safe square
 if(trygg&&!sch){const tr=(X,i)=>gar(X,i).filter(q=>slag(gor(X,i,q),q,jag)<(X[q]?V[X[q].t]+1:1)),i=lista(B,han).find(i=>/[nbrq]/.test(B[i].t)&&T[i]===B[i]&&rad(i,han)>2&&!tr(B,i).length&&tr(T,i).length);if(i!=null){const stangd=tr(T,i).filter(q=>angripare(B,q,jag).includes(t)),b=B[i].t;
  L('instangd',80,[...(stangd.length==1?[`${E} covers ${S[stangd[0]]}. Now ${pt(i)} can't get out.`]:[]),`${stor(pt(i))} is trapped now. It has no safe square to go to.`,`The move closes every way out for ${pt(i)}.`],[],[S[i],...stangd.slice(0,1).map(q=>S[q])],`trap ${pt(i)}`)}}
 // a plain threat
 const x=H.sort((a,b)=>b.v-a.v)[0];if(!trygg||!x||sch||ut.some(x=>/gaffel|dubbelhot|matthot|avdrag/.test(x.k)))return;
 const mal=pt(x.s),an=B[x.a].t,egen=slagMed(B,t,x.s)&&ser1.includes(x.s),bonde=pj=='p'&&egen&&x.t!='p',fast=x.t!='p'&&bunden(B,x.s);
 if(bonde)L('jagar',72,fast?[`The pawn attacks ${mal}, which is pinned and can't move.`]:[`The pawn chases ${mal}.`,`The pawn on ${to} attacks ${mal}, which has to leave or get help.`,`${stor(mal)} gets chased by the pawn on ${to}.`],[to+S[x.s]],[S[x.s]],`chase ${mal}`,`chases ${mal}`);
 else L('hot',x.t=='p'?(slutsp?56:49):63+Math.min(6,x.v),egen?(fast?[`${E} attacks ${mal}, which is pinned to the king.`,`${stor(mal)} is pinned to the king, and now it's under attack.`]:[`${E} attacks ${mal}.`,...(pj=='k'?[]:[`${E} on ${to} is aiming at ${mal}.`]),`Now ${mal} is under attack.`]):[`Now ${BEST[an]} on ${S[x.a]} attacks ${mal}.`,`Now ${BEST[an]} on ${S[x.a]} can get at ${mal}.`],[S[egen?t:x.a]+S[x.s]],[S[x.s]],`attack ${mal}${fast?', which is pinned to the king':''}`,egen?`attacks ${mal}`:null)}

// What the other side threatened, and whether the move solves it.
function forsvarskal({T,B,f,t,fr,pj,fang,jag,han,M,O,to,sch,trygg,mot0},L,E){const N=hotade(B,han),mx=mattEtt(T,han);
 if(mx&&!sch&&!(fang&&fr==mx[0])&&!mattEtt(B,han)){const med=BEST[T[mx[0]].t];L('stopparmatt',88,[`${O.S} threatened mate with ${med} to ${S[mx[1]]}. Not anymore.`,`The mate threat on ${S[mx[1]]} is stopped.`],[],[S[mx[1]]])}
 const u=mot0.find(x=>x.s==f);
 if(u&&!fang&&trygg&&pj!='k'){const h=pa(O,T,u.a);L('undan',pj=='p'?60:73+Math.min(5,u.v),[`${E} was attacked by ${h}, so it goes to ${to}.`,`${M.S} ${M.v('move')} ${M.sin(pj)} away from ${h}.`,`${E} steps away from ${h}.`,`${stor(h)} wanted to take ${BEST[pj]}. On ${to} it's safe.`],[],[],null,null,[`${E} steps aside.`,`${E} gets away.`])}
 const r=mot0.filter(x=>x.s!=f&&B[x.s]?.c==jag&&!N.some(y=>y.s==x.s)).sort((a,b)=>b.v-a.v)[0];if(!r||sch||fang)return;
 const h=pa(O,T,r.a),mn=`${M.sin(r.t)} on ${S[r.s]}`;
 if(angripare(B,r.s,jag).includes(t))L('skydd',74+Math.min(6,r.v),[`${E} protects ${syskon(r.t,pj)} on ${S[r.s]}, which ${h} threatened to take.`,`${stor(BEST[r.t])} on ${S[r.s]} was attacked by ${h}. Now it has protection.`,`${M.S} ${M.v('protect')} ${mn}.`],[to+S[r.s]],[S[r.s]],`protect ${BEST[r.t]} on ${S[r.s]}`);
 else if(mellan(r.a,r.s).includes(t))L('skydd',73+Math.min(6,r.v),[`${E} gets in the way, so ${h} can't reach ${BEST[r.t]} on ${S[r.s]}.`],[],[S[r.s]]);
 else L('skydd',62,[`${stor(BEST[r.t])} on ${S[r.s]} was under attack. Now it can't be taken for free.`],[],[S[r.s]])}

function utveckling(c,L,E){const{A,T,B,f,t,pj,typ,jag,han,O,M,to,hem,ser1,n1,dragnr,stod,trygg,nyaHot}=c,ho=trygg&&nyaHot?.find(x=>ser1.includes(x.s)&&slagMed(B,t,x.s)),hm=ho&&pa(O,B,ho.s,typ),diag=pj=='b'&&rad(t,jag)==2&&(F(t)==1||F(t)==6),horn={9:63,14:56,49:7,54:0}[t];
 if(diag){const hela=mellan(t,horn).every(q=>!B[q]),bort=[...mellan(t,horn),horn].filter(q=>ser1.includes(q)).at(-1);L('fianchetto',61,[...(hm?[`${E} goes out on the long diagonal and attacks ${hm}.`]:[]),`${E} takes the long diagonal and aims at ${S[horn]}.`,hela?`From ${to} the bishop sees down the whole long diagonal, all the way to ${S[horn]}.`:`The long diagonal is where the bishop belongs. From ${to} it reaches ${S[bort]}.`],[to+S[bort]],ho?[S[ho.s]]:[])}
 else if(hem){const cc=ser1.filter(q=>MITT.includes(q)),tva=och(cc.slice(0,2).map(q=>S[q])),svag=pj=='b'&&[jag=='w'?53:13].find(q=>{const a=angripare(B,q,han);return ser1.includes(q)&&B[q]?.t=='p'&&a.length==1&&B[a[0]].t=='k'});
  if(svag)L('utveckla',60,[`${E} aims at ${S[svag]}. Only the king protects that pawn.`],[to+S[svag]],[S[svag]]);
  const sk=/[nb]/.test(pj)&&ser1.find(x=>B[x]?.c==han&&/[nb]/.test(B[x].t)&&angripare(B,x,han).length&&ser(B,x).some(y=>B[y]?.c==han&&B[y].t!='k'&&angripare(B,y,jag).length&&angripare(B,y,han).length==1)),sy=sk!=null&&ser(B,sk).find(y=>B[y]?.c==han&&B[y].t!='k'&&angripare(B,y,jag).length&&angripare(B,y,han).length==1);
  if(trygg&&sy!=null&&sk!=null)L('skyddaren',60,[`${E} puts pressure on ${pa(O,B,sk)}, the only piece guarding ${pa(O,B,sy)}.`],[to+S[sk]],[S[sk],S[sy]]);
  if(hm)L('utveckla',ho.v>=2?64:59,[`${E} comes out and attacks ${hm}.`,`One more out, and it attacks ${hm} right away.`],[to+S[ho.s]],[S[ho.s]]);
  L('utveckla',58,cc.length?[`${E} comes out. From there it sees ${tva}.`,`One more in the game. From ${to}, ${BEST[pj]} reaches ${tva}.`,`${E} is out, aiming at ${S[cc[0]]}.`,`${E} is out, with an eye on ${tva}.`]:[`${E} comes out and joins in.`,`${E} comes out to ${to}.`],cc.slice(0,1).map(q=>to+S[q]));
  if(!lista(B,jag).some(i=>hemma(B,i,jag))&&lista(B,jag).filter(i=>/[nb]/.test(B[i].t)).length>=3)L('allaute',44,[`Now all the knights and bishops are out.`])}
 // castling becomes possible
 const kan=X=>{const k=jag=='w'?4:60;return X[k]?.t!='k'||schack(X,jag)?[]:['k','q'].filter(s=>A.rok.includes(jag=='w'?s.toUpperCase():s)&&X[s=='k'?k+3:k-4]?.t=='r'&&(s=='k'?[1,2]:[-1,-2,-3]).every(d=>!X[k+d])&&(s=='k'?[1,2]:[-1,-2]).every(d=>!angripare(X,k+d,han).length))};
 if(pj!='k'&&dragnr<=16&&!stod){const fore=kan(T),s=kan(B).find(s=>!fore.includes(s)),k=jag=='w'?4:60;if(s)L('forrockad',pj=='q'?60:57,[`Now ${M.s} can castle ${s=='k'?'kingside':'queenside'} next move.`,`${E} is out of the way, so ${M.s} can castle ${s=='k'?'kingside':'queenside'} later.`],[S[k]+S[s=='k'?k+2:k-2]])}
 if(pj=='q'&&rad(f,jag)==1&&dragnr<=15)L('dam',45,[`The queen comes out to ${to} and gives the rooks room behind it.`,`The queen leaves the back rank for ${to}.`]);
 if(/[nbq]/.test(pj)){const kt=X=>{const r=lista(X,jag,'r').filter(i=>rad(i,jag)==1);return r.length==2&&mellan(r[0],r[1]).every(q=>!X[q])};if(kt(B)&&!kt(T))L('kontakt',47,[`Now nothing stands between the rooks, so they protect each other.`,`The rooks on the back rank are connected now.`])}}

function bondskal(c,L,E){const{T,B,f,t,fang,jag,han,M,O,to,ser1,slutsp,kh,km}=c,x=F(t),rd=rad(t,jag);
 if(!fang){const slar=ser1.filter(q=>B[q]?.c==han&&B[q].t=='p'),cc=ser1.filter(q=>MITT.includes(q)&&!B[q]);
  const lb=lista(B,jag).filter(i=>i!=t&&/[bq]/.test(B[i].t)&&ser(B,i).includes(f)&&fria(B,i).length>fria(T,i).length);
  if((x==3||x==4)&&rd==4)L('mitten',57,[lb.length?`The pawn goes forward in the center, so ${och(lb.map(i=>BEST[B[i].t]))} can come out.`:`The pawn goes forward and takes space in the center.`,`${E} on ${to} keeps an eye on ${och(ser1.map(q=>S[q]))}.`,`${M.S} ${M.v('take')} space in the center with the pawn.`],ser1.slice(0,1).map(q=>to+S[q]));
  if(slar.length&&!angripare(T,slar[0],jag).some(a=>T[a].t=='p'))L('utmanar',58,[`The pawn challenges ${pa(O,B,slar[0])}.`,`${E} on ${to} wants to trade with the pawn on ${S[slar[0]]}.`,`The pawn steps up to ${pa(O,B,slar[0])}. Now they can take each other.`],[to+S[slar[0]]],[S[slar[0]]]);
  if((x==2||x==5)&&rd==4&&cc.length)L('sidan',54,[`The pawn leans on ${S[cc[0]]} from the side.`,`The pawn on ${to} keeps an eye on ${S[cc[0]]} in the center.`],[to+S[cc[0]]]);
  const lop=rd==3&&(x==1||x==6)?(jag=='w'?{1:[2,9],6:[5,14]}:{1:[58,49],6:[61,54]})[x]:null;
  if(lop&&B[lop[0]]?.t=='b'&&B[lop[0]].c==jag&&!B[lop[1]])L('forfian',59,[`Makes room for the bishop on ${S[lop[1]]}, where it gets the long diagonal.`,`Prepares the bishop to ${S[lop[1]]}, out on the long diagonal.`],[S[lop[0]]+S[lop[1]]]);
  for(const[q,h]of jag=='w'?[[27,11],[28,12]]:[[35,51],[36,52]])if(ser1.includes(q)&&!B[q]&&B[h]?.t=='p'&&B[h].c==jag&&!B[h+fram(jag)]){L('stodjer',55,[`Supports ${S[q]}, so the ${S[q][0]}-pawn can go there next.`,`${M.S} ${M.v('get')} ready to push the pawn to ${S[q]}.`],[S[h]+S[q]]);break}
  const sp=ser1.filter(q=>B[q]?.c==jag&&(angripare(B,q,han).length||MITT.includes(q)))[0];if(sp!=null&&rd<=4)L('bondskydd',50,[`The pawn protects ${BEST[B[sp].t]} on ${S[sp]}.`,`${stor(BEST[B[sp].t])} on ${S[sp]} gets support from the pawn.`,`The pawn on ${to} holds ${BEST[B[sp].t]} on ${S[sp]} in place.`],[to+S[sp]],[S[sp]]);
  const spar=rd==3&&ser1.filter(q=>!B[q]).map(q=>({q,v:lista(T,han).find(i=>/[nb]/.test(T[i].t)&&gar(T,i).includes(q)&&slag(gor(T,i,q),q,jag)<=0)})).find(z=>z.v!=null);
  if(spar)L('spar',52,[`Now ${pa(O,B,spar.v)} can't go to ${S[spar.q]} without being taken.`,`The pawn keeps ${pa(O,B,spar.v)} away from ${S[spar.q]}.`],[],[S[spar.q]]);
  const ol=lb.find(i=>B[i].t=='b'&&fria(B,i).length-fria(T,i).length>=2);if(ol!=null&&!((x==3||x==4)&&rd==4))L('oppnar',51,[`The pawn opens the way for the bishop on ${S[ol]}.`,`The bishop on ${S[ol]} can come out now.`].slice(0,hemma(B,ol,jag)?2:1),[S[ol]+S[f]],[],null,`opens the way for the bishop on ${S[ol]}`);
  if(rd==3&&cc.length)L('koll',36,[`${E} on ${to} keeps an eye on ${S[cc[0]]}.`],[to+S[cc[0]]]);
  if(!slutsp&&Math.abs(t-f)==8&&rad(km,jag)==1&&avst(km,f)==1&&!angripare(B,f,han).length&&F(km)!=4&&F(km)!=3)L('luft',37,[`The pawn gives the king an escape square on ${S[f]}.`,`The king gets some air on ${S[f]}, so there's no back rank mate.`]);
  if(rd>=4&&(x<2||x>5)&&!slutsp){const mot=Math.abs(F(kh)-x)<=2&&rad(kh,han)<=2&&F(kh)!=4;L('kant',mot?48:30,mot?[`The pawn heads for the king on ${S[kh]} to open lines there.`]:[`The pawn takes space on the ${x<4?'queenside':'kingside'}.`,`Forward on the ${to[0]}-file. The pawn takes more space.`])}}
 if(c.lan[4])return;
 if(fri(B,t,jag)&&(rd>=5||slutsp)&&(!fang||!fri(T,f,jag))){const kv=8-rd,ny=!fri(T,f,jag),fritt=!B[t+fram(jag)];
  L('fribonde',ny?64:rd==7?78:rd==6?63:58,ny?[`The pawn on ${to} is a passed pawn now. No pawn can stop it.`]:[kv==1?`The passed pawn is one step from becoming a queen.`:`The passed pawn moves up. ${stor(tal(kv))} steps left to a queen.`,kv==1&&fritt?`The pawn on ${to} threatens to become a queen next move.`:`No pawn stands in the way of the pawn on ${to}, ${kv==1?'one step':tal(kv)+' steps'} left.`,`Forward with the passed pawn on the ${to[0]}-file.`],kv<=3?[to+to[0]+(jag=='w'?8:1)]:[])}
 else if(slutsp&&!fang)L('bondfram',31,[`The pawn takes one more step and reaches ${to}.`,`The pawn on the ${to[0]}-file moves up.`,`${M.S} ${M.v('push')} the pawn to ${to}.`])}

function tornskal({T,B,f,t,fang,jag,han,M,O,to,ser1,slutsp,kh,sch},L,E){if(fang)return;const x=F(t),ln=linje(B,x,jag),bytt=x!=F(f),fore=i=>(R(i)-R(t))*fram(jag)>0,ren=i=>mellan(t,i).every(q=>!B[q]);
 const min=lista(B,jag,'p').find(i=>F(i)==x&&fri(B,i,jag)&&fore(i)&&ren(i)),hans=lista(B,han,'p').find(i=>F(i)==x&&fri(B,i,han)&&fore(i)==false&&ren(i)),par=lista(B,jag).find(i=>i!=t&&/[rq]/.test(B[i].t)&&F(i)==x&&ren(i));
 const mur=d=>KH[kh].filter(d).length>1&&KH[kh].filter(d).every(q=>ser1.includes(q)||B[q]?.c==han),vagg=!angripare(B,t,han).length;
 if(rad(t,jag)==7&&rad(f,jag)!=7){if(lista(B,han,'p').some(i=>rad(i,jag)==7&&ser1.includes(i)))L('sjunde',62,[`The rook gets in on the ${jag=='w'?'seventh':'second'} rank, where the pawns are.`,`The rook on ${to} gets at the pawns from the side.`]);
  if(rad(kh,jag)==8&&vagg&&mur(q=>rad(q,jag)==7))L('sjunde',60,[`The rook on ${to} shuts the king in on the back rank.`,`The king on ${S[kh]} can't get past the rook on ${to}.`],[],[S[kh]])}
 const sida=rad(t,jag)==7&&lista(B,jag,'r').find(i=>i!=t&&R(i)==R(t)&&mellan(i,t).every(q=>!B[q]));if(sida!=null&&sida!==false)L('dubblar',64,[`Both rooks are on the ${jag=='w'?'seventh':'second'} rank now. That's where they hurt the most.`],[]);
 if(bytt&&ln&&linje(T,F(f),jag)!='öppna'){const bort=ser1.filter(q=>F(q)==x&&fore(q)).at(-1);L('tornlinje',ln=='öppna'?59:54,[`${E} takes the ${ln=='öppna'?'open':'half-open'} ${to[0]}-file.`,ln=='öppna'?`No pawns on the ${to[0]}-file, so the rook does good work there.`:`${E} goes to the ${to[0]}-file, where its own pawn is gone.`],bort!=null?[to+S[bort]]:[])}
 if(min!=null&&bytt)L('bakom',60,[`The rook gets behind the passed pawn on ${S[min]} and protects it all the way.`,`Behind the passed pawn on ${S[min]} is where the rook does the most good.`],[to+S[min]]);
 if(hans!=null&&bytt)L('bakom',59,[`The rook aims at the passed pawn on ${S[hans]} from behind.`,`From ${to} the rook keeps an eye on the passed pawn on ${S[hans]}.`],[to+S[hans]]);
 if(par!=null&&bytt)L('dubblar',55,[B[par].t=='r'?`Both rooks are on the ${to[0]}-file now.`:`The queen and the rook are on the same file now.`,`Double pressure on the ${to[0]}-file, ${B[par].t=='r'?'two rooks':'queen and rook'} together.`]);
 if(slutsp&&!sch&&vagg){if(bytt&&Math.abs(F(kh)-x)==1&&mur(q=>F(q)==x))L('skar',51,[`The rook on the ${to[0]}-file cuts off the king on ${S[kh]}.`,`The king on ${S[kh]} can't cross the ${to[0]}-file now.`],[],[S[kh]]);
  else if(R(t)!=R(f)&&Math.abs(R(kh)-R(t))==1&&mur(q=>R(q)==R(t)))L('skar',51,[`The rook on ${to} cuts off the king on ${S[kh]}. It can't get past that rank.`],[],[S[kh]])}}

function lattskal({B,t,f,pj,fang,jag,han,M,to,n0,n1},L,E){const stod=angripare(B,t,jag).some(a=>B[a].t=='p'),jaga=lista(B,han,'p').some(q=>Math.abs(F(q)-F(t))==1&&(R(q)-R(t))*fram(jag)>0),rd=rad(t,jag);
 if(stod&&!jaga&&rd>=4&&rd<=6)L('utpost',60,[`${E} sits safely on ${to}. No pawn can chase it away.`,`${E} stands firm on ${to}, with a pawn behind it.`],[],[to]);
 else if(MITT.includes(t)&&!fang)L('mittpjas',52,[`${E} lands in the middle of the board.`,`From the middle of the board, ${BEST[pj]} reaches in every direction.`])}

// A better square, pressure, protection and opened lines.
function skyddskal(c,L,E){const{T,B,f,t,pj,typ,jag,han,M,O,to,ser0,ser1,n0,n1,trygg,hem}=c;
 if(/[nbrq]/.test(pj)&&pj==typ&&!hem&&trygg&&n1>=n0+3&&!c.fang&&!c.sch&&!c.stod)L('battre',20,[`${E} reaches more squares from ${to} than from ${S[f]}.`,`${E} has more room on ${to} than on ${S[f]}.`]);
 const pr=ser1.filter(q=>B[q]?.c==han&&B[q].t!='k'&&!ser0.includes(q)&&slag(B,q,jag)<=0).sort((a,b)=>V[B[b].t]-V[B[a].t])[0];
 const bj=trygg?angripare(B,t,han).find(a=>V[B[a].t]==V[typ]&&B[a].t!='k'&&lagligt(B,a,t)):null;if(bj!=null&&/[nbr]/.test(typ))L('bjuder',41,[`${E} offers a trade with ${pa(O,B,bj)}.`],[],[to]);
 if(pr!=null&&trygg)L('press',40+(B[pr].t=='p'?0:3),[`${E} aims at ${pa(O,B,pr)}.`,`${E} is looking at ${pa(O,B,pr)}, which is protected for now.`,`From ${to}, ${BEST[pj]} puts pressure on ${pa(O,B,pr)}.`],[to+S[pr]],[S[pr]],null,`aims at ${pa(O,B,pr)}`);
 const sk=ser1.filter(q=>B[q]?.c==jag&&B[q].t!='k'&&angripare(B,q,han).length&&!ser0.includes(q)).sort((a,b)=>V[B[b].t]-V[B[a].t])[0];
 if(sk!=null&&pj!='p')L('merskydd',!c.sch&&angripare(B,sk,han).length>=angripare(T,sk,jag).length?43:34,[`${E} helps protect ${syskon(B[sk].t,pj)} on ${S[sk]}.`,`${stor(BEST[B[sk].t])} on ${S[sk]} gets one more defender.`,`${E} backs up ${syskon(B[sk].t,pj)} on ${S[sk]}.`],[to+S[sk]],[S[sk]],null,`helps protect ${syskon(B[sk].t,pj)} on ${S[sk]}`);
 const op=pj!='p'&&lista(B,jag).filter(i=>i!=t&&/[brq]/.test(B[i].t)&&ser(B,i).includes(f)&&fria(B,i).length-fria(T,i).length>=(B[i].t=='r'?4:2)).sort((a,b)=>V[B[b].t]-V[B[a].t])[0];
 if(op)L('oppnar',45,[`${E} clears the way for ${BEST[B[op].t]} on ${S[op]}.`,`Now ${BEST[B[op].t]} on ${S[op]} has more squares to go to.`],[S[op]+S[f]])}

function kungskal({T,B,f,t,fang,jag,han,M,O,to,ser1,slutsp,kh,stod},L){if(fang)return;const mitt=i=>Math.max(Math.abs(F(i)-3.5),Math.abs(R(i)-3.5)),hb=lista(B,han,'p'),eb=lista(B,jag,'p'),nara=hb.slice().sort((a,b)=>avst(t,a)-avst(t,b))[0],nar=nara!=null&&avst(t,nara)<avst(f,nara)&&avst(t,nara)<=3?nara:null,egen=eb.filter(i=>fri(B,i,jag)).sort((a,b)=>rad(b,jag)-rad(a,jag))[0],farl=hb.filter(i=>fri(B,i,han)).sort((a,b)=>rad(b,han)-rad(a,han))[0],din=O.du?'your passed pawn':'the passed pawn';
 if(!slutsp){if(stod)return;const ln=lista(B,han).find(i=>RI[B[i].t]?.some(d=>RAY[i][d].includes(f))&&!RI[B[i].t].some(d=>RAY[i][d].includes(t)));
  const bu=lista(T,jag).find(i=>i!=f&&T[i].t!='k'&&B[i]===T[i]&&bunden(T,i)&&!bunden(B,i));if(bu!=null)L('kungfri',71,[`The king steps out of the pin, so ${BEST[B[bu].t]} on ${S[bu]} can move again.`],[],[S[bu]]);
  if(ln!=null)L('kungundan',50,[`The king leaves the line where ${pa(O,B,ln)} is aiming.`,`The king steps away from ${pa(O,B,ln)}.`],[],[S[ln]]);
  L('kungflytt',23,[`The king goes to ${to}.`,`${M.S} ${M.v('move')} the king to ${to}.`]);return}
 if(stod)return;
 if(B.every(p=>!p||/[pk]/.test(p.t))&&(F(t)==F(kh)&&Math.abs(R(t)-R(kh))==2||R(t)==R(kh)&&Math.abs(F(t)-F(kh))==2))L('opposition',66,[`The kings stand face to face. ${O.du?'Your king':'The king on '+S[kh]} can't get past.`],[],[S[kh],to]);
 if(farl!=null&&F(farl)==F(t)&&(R(t)-R(farl))*fram(han)>0&&F(f)!=F(t))L('kungstopp',62,[`The king gets in front of ${din} on ${S[farl]}.`,`The king is in the way of ${din} on ${S[farl]} now.`],[],[S[farl]]);
 else if(farl!=null&&avst(t,farl)<avst(f,farl))L('kungjakt',57,[`The king goes after ${din} on ${S[farl]}.`,`The king is on its way to ${din} on ${S[farl]} to stop it.`],[],[S[farl]]);
 if(egen!=null&&avst(t,egen)<avst(f,egen))L('kungfoljer',56,[`The king comes forward to help the passed pawn on ${S[egen]}.`,`The king gets closer to ${M.du?'your':'its'} passed pawn on ${S[egen]}.`],[],[S[egen]]);
 const hj=lista(B,jag).find(i=>B[i].t!='k'&&avst(t,i)==1&&avst(f,i)>1&&angripare(B,i,han).length);if(hj!=null)L('kungskydd',55,[`The king protects ${BEST[B[hj].t]} on ${S[hj]}.`,`The king steps up and covers ${BEST[B[hj].t]} on ${S[hj]}.`],[],[S[hj]]);
 if(nar!=null&&nar!=farl){const a=avst(t,nar);L('kungnar',53,[`The king heads for ${pa(O,B,nar)}.`,a>1?`The king is ${tal(a)} steps from ${pa(O,B,nar)}.`:`The king is right next to ${pa(O,B,nar)}.`],[],[S[nar]])}
 if(mitt(t)<mitt(f))L('kungmitt',52,[`The king heads for the center. In an endgame it has to join in.`,`The king steps closer to the center.`]);
 L('kungflytt',22,[`The king goes to ${to}.`,`The king changes squares, from ${S[f]} to ${to}.`,`${M.S} ${M.v('move')} the king to ${to}.`])}

function gerSchack({B,t,typ,jag,han,O,kh},L,E){const sv=lagliga(B,han),bara=sv.every(([a])=>B[a].t=='k'),n=sv.length,med=angripare(B,kh,jag);
 L('schack',n==1?56:48,n==1?[bara?`Check, and the king has only one square to go to.`:`Check, and ${O.s} ${O.v('have')} only one legal answer.`,`The check on ${S[kh]} has only one answer.`]:[bara?`Check. The king has to move and has ${tal(n)} squares to choose from.`:`Check with ${BEST[B[med[0]].t]}. ${O.S} ${O.v('have')} to answer the check right away.`,med.includes(t)?`${E} gives check from ${S[t]}.`:`Check to the king on ${S[kh]}.`,`Check to the king on ${S[kh]}, and ${O.s} ${O.v('have')} no time for anything else.`],[],[S[kh]])}
// Does the piece on a win something by taking on s?
const slagMed=(T,a,s)=>T[s]&&lagligt(T,a,s)&&V[T[s].t]-slag(gor(T,a,s),s,T[s].c)>0;

// ---------- what went wrong ----------
// c = lage() for the move, s = lage() for the opponent's best reply, b = lage() for the move that was best. s and b may be null.
// The reason for the better move, in the same breath: "The bishop chases the queen on d6." becomes "Then it chases the queen on d6."
// "Better to play the pawn to d4." and "Better to trade on e2 with the bishop."
const hellre=o=>'Better '+(/^to /.test(o)?o:'to play '+o);
const medSchack=(o,b)=>b.sch&&b.slut!='matt'?(/^to /.test(o)?o+', with check':o+' with check'):o;
function daT(q,b,M){const o=iOrd(b.T,b.lan,b.A.ep),E=M.en(b.pj),S_=S[b.t],bas=medSchack(att(o),b)+'.';
 if(q.k=='tillbaka')return[`to take back on ${S_} with ${BEST[b.pj]}.`];if(/^(byte|bytled|dubbel|rockadbort)$/.test(q.k))return[`to trade on ${S_} with ${BEST[b.pj]}.`];if(/^(slag|schack|igen|remi|schackur|inget)$/.test(q.k))return[bas];
 if(b.rockad)return[`${bas} Then the king is out of the center and the rook is in the game.`,`${bas} Then the king would have been safer.`];
 if(q.o)return[`${bas} Then it ${q.o}.`];
 return q.T.slice(0,3).map(x=>{let m;if(m=x.match(/^(.*) was attacked by (.*), so it goes to \S+$/))return`${bas} It was attacked by ${m[2]}.`;const e=[E,stor(BEST[b.pj])].find(e=>x.startsWith(e+' '));if(e){m=x.slice(e.length+1).match(/^(\S+) (.*)$/s);return m&&/^(was|stood|had|made|on|from)$/.test(m[1])?null:m&&`${bas} Then it${m[1]=='is'?"'s":' '+m[1]} ${m[2]}`}
  if(/^The kings stand/.test(x))return`${bas} Then the kings stand face to face, and the other one has to give way.`;if(/^Now /.test(x))return`${bas} Then ${x.slice(4)}`;if(/^(Makes room|Supports|Stops|Prepares)/.test(x))return`${bas} It ${x[0].toLowerCase()+x.slice(1)}`;if(/^(Threatens|Fork|Check|The (check|line))\b/.test(x))return null;return`${bas} ${x}`}).filter(Boolean)}
// Does the move that was played do the same thing? Then it is no reason for the other one.
function samma(q,c,b){const{B,T,han,jag}=c,mina=bra(c),r=q.r||[];
 if(c.rockad&&b.pj=='r')return true;
 if(q.k=='undan')return B[b.f]!==T[b.f]||!hotade(B,han).some(y=>y.s==b.f);
 if(q.k=='skydd')return r.every(x=>B[ix(x)]!==T[ix(x)]||!hotade(B,han).some(y=>y.s==ix(x)));
 if(q.k=='stopparmatt')return!mattEtt(B,han);
 if(/^(hot|jagar|press|schackhot)$/.test(q.k)){const H=hotade(B,jag);return r.length>0&&r.every(x=>H.some(y=>y.s==ix(x))||ser(B,c.t).includes(ix(x))&&q.k=='press')}
 if(/^(rockad|forrockad|kontakt|allaute|luft|kungfri)$/.test(q.k))return mina.some(x=>x.k==q.k)||q.k=='forrockad'&&!!c.rockad;
 return r.length>0&&mina.some(x=>x.k==q.k&&x.r.some(y=>r.includes(y)))}
export function fel(c,s,b){const ut=[],L=(k,v,T,p=[],r=[],u)=>ut.push({k,v,T:[].concat(T),p,r,u}),{T,B,f,t,pj,fang,jag,han,M,O,to,fore,efter,dragnr,mot0,ser0,slutsp}=c;
 const E=M.en(pj),R=c.svar?.[0],rod=R?[R.slice(0,4)+(O.du?'*':'!')]:[],svarOrd=s&&iOrd(B,R,s.A.ep),bastOrd=b&&iOrd(T,b.lan,c.A.ep),gron=b?[b.lan.slice(0,4)+'+']:[],fm=fore?.mate,em=efter?.mate,kanR=c.A.rok.match(jag=='w'?/[KQ]/:/[kq]/),egetSlag=fang?V[fang]-slag(B,t,han):0;
 // draw by mistake
 if(c.slut=='patt')L('patt',140,[`Stalemate. ${O.S} ${O.v('have')} no legal move, so it's a draw.`]);
 else if(c.slut=='remi')L('remi',135,[c.remi=='upprepning'?`Same position for the third time, so it's a draw.`:`Nobody has enough left to mate now. It's a draw.`]);
 // missed mate
 if(fm>0&&!(em>0&&em<fm+2)&&b)L('missmatt',fm<=3?130:89,fm==1?[delat(bastOrd)?`${M.S} missed mate in one: ${bastOrd}.`:`${M.S} could ${gora(bastOrd)}, and that was mate.`,`There was mate on the spot. ${M.S} could ${gora(bastOrd)}.`]:[`${M.S} could ${gora(bastOrd)}, and it was mate in ${tal(fm)}.`,`${M.S} had a forced mate in ${tal(fm)}. The first move was ${att(bastOrd)}.`,`Mate in ${tal(fm)} was there, and the first move was ${att(bastOrd)}.`],gron,[S[b.t]]);
 // lets in mate
 if(em<0&&s){const n=-em,ny=!(fm<0),sista=/[rq]/.test(s.pj)&&rad(s.t,han)==8&&rad(c.km,jag)==1;L('slappermatt',ny?120:60,n==1?[delat(svarOrd)?`Now ${O.s} can mate: ${svarOrd}.`:`Now ${O.s} can ${gora(svarOrd)}, and that's mate.`,`This lets in mate in one: ${svarOrd}.`]:ny?[`Now ${O.s} ${O.v('have')} a forced mate in ${tal(n)}. The first move is ${att(svarOrd)}.`,`${O.S} can ${gora(svarOrd)}, and after that there's no stopping mate.`]:[`Mate comes sooner now, within ${tal(n)} moves.`],rod,[S[c.km]],sista?'sista':'')}
 if(s){
  // material that is lost right away
  const m0=mat(T,jag),forlust=m0-(mat(s.B,jag)+lugn(s.B,jag)),x=s.fr,tagen=s.fang,med=BEST[s.pj],mots=hotade(B,han).concat(c.sch?hotadeFri(B,han):[]);
  if(tagen&&forlust>=1&&!(fang&&x==t&&V[fang]>=V[tagen])&&(slag(B,x,han)>=1||c.svar[1]?.slice(2,4)!=S[x])){const v=90+Math.min(9,forlust),bt=BEST[tagen],r=[S[x]],hotad=mot0.find(y=>y.s==x),skydd=angripare(B,x,jag).length,din=pa(M,B,x),netto=slag(B,x,han);
   if(x==t){if(fang)L('hanger',v,[`${M.S} ${M.v('take')} ${pa(O,T,c.fr)}, but ${O.s} can take ${M.mal(tagen)} with ${med}.`,`${mot(tagen,fang)} ${O.S} can take ${M.mal(tagen)} on ${to} with ${med}.`],rod,r,'dit');
    else if(!skydd)L('hanger',v,[`Nothing protects ${bt} on ${to}. ${O.S} can take it with ${med}.`,`On ${to}, ${O.s} can take ${M.mal(tagen)} for free with ${med}.`,`${stor(bt)} goes to a square where ${O.s} can take it.`],rod,r,'dit');
    else if(V[s.pj]<V[tagen]&&s.pj!='k')L('hanger',v,[`Now ${O.s} can take ${din} with ${med}. ${mot(tagen,s.pj)}`,`${stor(bt)} on ${to} is protected, but ${med} is worth less and can take it.`],rod,r,'dit');
    else if(netto>=1)L('hanger',v,[`Now ${O.s} can take ${din} with ${med} and win ${netto<2?'a pawn':netto<3?'two pawns':ETT[tagen]} on the trade.`,`The protection of ${bt} on ${to} isn't enough. ${O.S} can take it with ${med}.`],rod,r,'dit')}
   else if(hotad)L('hanger',v,[`${stor(bt)} on ${S[x]} was already under attack. ${O.S} can take it with ${med}.`,`The threat to ${bt} on ${S[x]} is still there. ${O.S} can take it with ${med}.`,`${stor(bt)} on ${S[x]} had to move or get protection. Now ${med} can take it.`],rod,r,'kvar');
   else if(ser0.includes(x)&&!c.ser1.includes(x))L('hanger',v,[`${stor(BEST[pj])} on ${S[f]} guarded ${S[x]}. Now ${O.s} can take ${bt} there with ${s.pj==tagen?(O.du?'your':'their')+' own':med}.`,`Without ${BEST[pj]} on ${S[f]}, ${bt} on ${S[x]} has no protection. ${O.S} can take it.`],rod,r,'vakt');
   else if(mellan(s.f,x).includes(f))L('hanger',v,[`When ${BEST[pj]} moved, the line to ${din} opened. Now ${med} can take it.`],rod,r,'linje');
   else L('hanger',v,[`Now ${O.s} can take ${din} with ${med}.`,`${stor(din)} can be taken with ${med} now.`],rod,r,'nu')}
  // a line that opened toward something other than what the opponent takes first
  const op=mots.find(y=>y.s!=t&&y.s!=x&&/[brq]/.test(B[y.a]?.t)&&mellan(y.a,y.s).includes(f)&&angripare(B,y.s,han).includes(y.a));
  if(op)L('hanger',op.v>=2?86+Math.min(3,op.v/2):64,[`When ${BEST[pj]} left ${S[f]}, the line opened: ${BEST[B[op.a].t]} on ${S[op.a]} attacks ${pa(M,B,op.s)}.`],[S[op.a]+S[op.s]+'!'],[S[op.s]],'linje');
  // something that was already attacked and that the move does not solve
  const kv=mot0.filter(y=>y.v>=2&&y.s!=f&&y.s!=x&&B[y.s]===T[y.s]).map(y=>mots.find(z=>z.s==y.s&&z.v>=2)).find(Boolean);
  if(kv)L('hanger',87,[...(fang&&fang==pj&&PAR[pj]&&angripare(B,t,han).length?[`${PAR[pj]} are traded, but ${BEST[kv.t]} on ${S[kv.s]} is still attacked by ${pa(O,B,kv.a)}.`]:[]),`${stor(BEST[kv.t])} on ${S[kv.s]} is still attacked by ${pa(O,B,kv.a)}.`],[S[kv.a]+S[kv.s]+'!'],[S[kv.s]],'kvar');
  // tactics in the reply. Two threats at once weigh as much as what is lost.
  const VIKT={instangd:84,gaffel:90,dubbelhot:87,matthot:86,avdrag:86,genomstick:91,bindning:70,jagar:66,hot:64,dubbel:63},vinst=s.fang?Math.max(0,V[s.fang]-slag(s.B,s.t,jag)):0;
  for(const q of bra(s))if(q.kan&&VIKT[q.k]){const vv=q.r.map(r=>V[s.B[ix(r)]?.t]||0).filter(Boolean),g=q.k=='gaffel'&&vv.length?Math.min(9,Math.min(...vv)+vinst)+.5:q.k=='dubbelhot'&&vv.length&&Math.min(...vv)<2?-14:0;
   L('svar_'+q.k,VIKT[q.k]+g+(q.k=='hot'&&vv[0]<2?-10:0)+(/\bpinned\b/.test(q.kan)?9:0),[`Now ${O.s} can ${gora(svarOrd)} and ${q.kan}.`,O.du&&!delat(svarOrd)?`Do you see ${svarOrd}? Then you can ${q.kan}.`:`${O.S} can ${gora(svarOrd)} and ${q.kan}.`,`The best answer is ${att(svarOrd)}, to ${q.kan}.`],[...rod],[S[s.t],...q.r],svarOrd.startsWith('the knight')?'n':'')}
  if(s.lan[4])L('svar_promo',95,[`Now ${O.s} can get a new queen on ${s.to}.`],rod,[s.to]);
  // a passed pawn that cannot be stopped
  if(s.pj=='p'&&rad(s.t,han)>=5&&fri(s.B,s.t,han)&&efter?.cp<=-250&&!s.fang)L('svar_fri',79,[`Now ${M.du?"your opponent's passed pawn":'the passed pawn'} goes to ${S[s.t]}, and it'll be hard to stop.`,`The passed pawn gets to go to ${S[s.t]}, ${rad(s.t,han)==7?'one step':tal(8-rad(s.t,han))+' steps'} from becoming a queen.`],rod,[S[s.t]]);
  // to the end of the line: which piece falls, does the king have to take the queen, and is it a real loss
  let N=B,vem=han,ep=s.A.ep,faller=null,kungTar=null,fore_=null;const rad_=c.svar.slice(0,8);for(const[j,u]of rad_.entries()){const a=ix(u),z=ix(u.slice(2));if(N[a]?.c!=vem)break;if(vem==han&&N[z]&&j&&!faller&&B.includes(N[z])){const w=rad_[j+1],ater=w&&w.slice(2,4)==S[z]?V[N[a].t]:0,nyss=fore_?.z==z&&fore_.d?V[fore_.d]:0,net=V[N[z].t]-ater-nyss;if(net>=1&&!(s.sch&&B.indexOf(N[z])!=z&&lagliga(s.B,jag).length>1))faller={s:B.indexOf(N[z]),t:N[z].t,net,av:N[a].t}}
   if(vem==jag&&j<6&&N[a].t=='k'&&fore_?.d=='q'&&fore_.z==z&&!kungTar)kungTar=z;fore_={z,d:N[z]?.t};N=gor(N,a,z,u[4],ep);ep=N[z].t=='p'&&Math.abs(a-z)==16?(a+z)/2:-1;vem=ann(vem)}
  const slut=m0-(mat(N,jag)+(vem==jag?lugn(N,jag):-lugn(N,han)));
  const svarS=svarOrd+(s.sch&&!delat(svarOrd)?' with check':'');if(faller&&slut>=1&&faller.net>=V[faller.t]-1&&slut>=V[faller.t]-1&&!ut.some(y=>y.k=='hanger'))L('faller',84,[`${efterDrag(svarS)}, ${pa(M,B,faller.s)} is gone.`,`${O.S} can ${gora(svarS)} and then take ${pa(M,B,faller.s)}.`],rod,[S[s.t],S[faller.s]]);
  else if(faller&&slut>=2&&faller.net==V[faller.t]-V[faller.av]&&!ut.some(y=>y.k=='hanger'))L('faller',84,[`${O.S} can ${gora(svarS)} and then take ${pa(M,B,faller.s)}. ${mot(faller.t,faller.av)}`],rod,[S[s.t],S[faller.s]]);
  if(faller&&s.fang&&s.pj!='p'&&slut>=1&&slut<5&&angripare(s.B,s.t,jag).length&&!ut.some(y=>y.k=='hanger'||y.k=='faller'))L('faller',73,[`${O.S} can take on ${s.to} with ${BEST[s.pj]}${s.sch?' with check':''} and then take ${pa(M,B,faller.s)}. That wins ${slut<2?'a pawn':slut<3?'two pawns':'material'}.`],rod,[s.to,S[faller.s]]);
  if(kungTar!=null&&kanR&&pj!='k'&&slut<1)L('tapprockad',S[kungTar]==s.to?80:62,[`Now the queens can be traded on ${S[kungTar]}. The king has to take, and then ${M.s} can't castle anymore.`],rod,[S[kungTar]]);
  // check over and over, when the side that was behind gets a draw. If the game ended that way it is certain, otherwise from the engine's line.
  if(c.evig?.av==han&&c.evig.fore)L('svar_evig',98,[`Now ${O.s} can check over and over with ${BEST[s.pj]}, on ${c.evig.rutor.join(' and ')}. That's enough for a draw.`],rod,[S[c.km]]);
  else   if(fore?.cp>=150&&Math.abs(efter?.cp??999)<=70&&em==null){let N2=B,ok=0;for(const[j,u]of c.svar.slice(0,5).entries()){if(!N2[ix(u)])break;N2=gor(N2,ix(u),ix(u.slice(2)),u[4]);if(j%2==0){if(!schack(N2,jag)){ok=-9;break}ok++}}if(ok>=2)L('svar_evig',97,[`Now ${O.s} can check over and over and get a draw. The first move is ${att(svarOrd)}.`],rod,[S[c.km]])}}
 // what there was to do instead
 if(b){const bb=bra(b),kn=b.fang&&V[b.fang]-slag(b.B,b.t,han)>=1&&bb.find(q=>q.k=='gratis'||q.k=='vinner'||q.k=='tillbaka'),vinner=kn?V[b.fang]-slag(b.B,b.t,han):0,tk=bb.find(q=>q.kan&&(/gaffel|matthot|avdrag|genomstick/.test(q.k)||q.k=='dubbelhot'&&q.v>80)&&!samma(q,c,b)),fs=bb.find(q=>q.k=='forsvarare'),p=c.kat=='miss'?12:0,x=b.fr,mindre=vinner<=egetSlag?-30:0;
  if(kn)L('missat',90+p+Math.min(9,vinner)+mindre,[`${M.S} could have taken ${pa(O,T,x)} with ${M.sin(b.pj)}.`,`${stor(pa(O,T,x))} could be taken with ${BEST[b.pj]}.`,`There was a chance to take ${pa(O,T,x)} with ${BEST[b.pj]}.`],gron,[S[x]],'slag');
  if(tk)L('missat',(kn?91+Math.min(9,vinner)+mindre:88)+p,[`${M.S} could ${gora(bastOrd)} and ${tk.kan}.`,`${hellre(att(bastOrd))}, to ${tk.kan}.`],gron,tk.r,tk.k=='gaffel'?'gaffel':'taktik');
  else if(fs&&!kn)L('missat',79+p,[`${M.S} could have taken ${pa(O,T,x)}, and then another piece would have had no protection.`],gron,fs.r,'slag');
  const rb=bb.filter(q=>q.v>=(p?40:45)&&!/^(schackur|tvingat|mattom|mattmot|matt|schack|inget|kvar|igen|remi)$/.test(q.k)&&!samma(q,c,b)).sort((a,z)=>z.v-a.v)[0];
  if(rb&&!kn&&!tk)L(/hot|jagar|bindning|instangd|avdrag/.test(rb.k)?'missat':'battre',30+(p?56:0)+(rb.v>=62?12:0),[...(rb.kan?[`${M.S} could ${gora(bastOrd)} and ${rb.kan}.`]:[]),...daT(rb,b,M).map(hellre)],gron,rb.r);
  else if(!kn&&!tk)L('inget',16,[`${hellre(medSchack(att(bastOrd),b))}.`],gron,[S[b.t]])}
 // the state after a mistake that does not lose anything right away
 const kvar=lista(B,jag).filter(i=>hemma(B,i,jag)).length;
 if(pj=='k'&&!c.rockad&&kanR&&dragnr<=16&&!c.stod)L('tapprockad',76,[`The king has moved, so castling is gone now.`,`No more castling once the king has moved.`]);
 if(pj=='q'&&dragnr<=6&&rad(t,jag)>2&&!fang)L('tidigdam',57,[`The queen is out early, and that makes it easy to chase.`]);
 else if(/[nbq]/.test(pj)&&dragnr<=10&&kvar>=2&&!c.hem&&!fang&&rad(f,jag)>1&&!c.stod&&!mot0.some(y=>y.s==f))L('samma',56,[`Same piece again, and ${tal(kvar)} knights and bishops are still at home.`,`${stor(tal(kvar))} pieces are still waiting at home. ${E} was already out.`]);
 const inst=lista(B,jag).filter(i=>i!=t&&/[nb]/.test(B[i].t)&&T[i]===B[i]).map(i=>({i,n:fria(B,i).length,d:fria(T,i).length-fria(B,i).length})).filter(z=>z.d>=2&&z.n<=2).sort((a,z)=>z.d-a.d)[0];
 if(inst)L('stanger',60,[`The move shuts in ${M.du?BEST[B[inst.i].t]:'its own '+NAMN[B[inst.i].t]} on ${S[inst.i]}.`,`${stor(BEST[B[inst.i].t])} on ${S[inst.i]} has hardly any squares left.`],[],[S[inst.i]]);
 if(/[nbrq]/.test(pj)&&!fang&&!c.sch&&c.n0-c.n1>=3)L('samre',18,[`${stor(BEST[pj])} was better off on ${S[f]} than on ${to}.`]);
 const kk=kung(T,jag);if(pj=='p'&&!slutsp&&!fang&&rad(kk,jag)==1&&(F(kk)>5||F(kk)<3)&&Math.abs(F(kk)-F(f))<=1&&rad(f,jag)==2&&T.some(p=>p?.t=='q'&&p.c==han))L('kungsbonde',55,[`The pawn on ${S[f]} protected the king. Now it's more open there.`],[],[S[f]]);
 // none of that: a trade that helps the other side, or the best reply with its reason
 if(s&&fang&&s.fr==t&&Math.abs(V[fang]-V[pj])<1&&R.slice(2,4)==to)L('inget',41,[`The trade on ${to} helps ${O.o} more than ${M.o}.`,`${E} is traded off on ${to}, and that suits ${O.o} best.`],rod,[to]);
 if(s?.fang&&s.fang==s.pj&&angripare(s.B,s.t,jag).length&&!fang)L('inget',31,[`Now ${O.s} can trade ${BYTA[s.pj]} on ${s.to}, and ${O.du?'that suits you fine':`that trade isn't good for ${M.o}`}.`],rod,[s.to]);
 if(svarOrd){const q=bra(s).filter(q=>q.v>=40&&!/^(schackur|tvingat|mattom|mattmot|matt|schack|igen|remi|kvar|tillbaka|byte|bytled|slag|gratis|vinner|undan|battre)$/.test(q.k)).sort((a,z)=>z.v-a.v)[0],vems=O.du?'Your best answer is':`${stor(O.ag)} best answer is`;
  L('inget',q?28:s.fang||s.sch?17:14,[...(q?daT(q,s,O):[]),`${medSchack(att(svarOrd),s)}.`].map(x=>`${vems} ${x}`),rod,[S[s.t]])}
 L('inget',8,[`There was a better move here.`,`This move doesn't do much.`]);
 return ut}

// ---------- extra reasons for special grades ----------
// A sacrifice: what happens if the other side takes? fortsatt = the line after the sacrifice is taken, if there is one.
export function offret(c,fortsatt){const{B,t,pj,M,O,to,han,jag}=c,a=angripare(B,t,han).sort((x,y)=>(V[B[x].t]||99)-(V[B[y].t]||99)).find(a=>lagligt(B,a,t)),u=[];if(a==null)return u;
 const u0=fortsatt?.[0],tar=u0?ix(u0):a,N=B[tar]?gor(B,tar,t):null,g=fortsatt?.[1],vem=BEST[B[tar]?.t];
 if(N&&g&&vem){const x=ix(g),y=ix(g.slice(2)),N2=N[x]?.c==jag?gor(N,x,y,g[4]):null,sc=N2&&schack(N2,han);
  if(N2&&N[y]&&y!=t)u.push({k:'briljant',v:120,T:[`${M.S} ${M.v('sacrifice')} ${M.sin(pj)} on ${to}. If ${vem} takes it, ${M.s} can take ${pa(O,N,y)}${sc?' with check':''}.`,`Brave sacrifice on ${to}. If ${vem} takes, ${pa(O,N,y)} falls.`],p:[g.slice(0,4)],r:[S[y]]});
  else if(N2)u.push({k:'briljant',v:119,T:[`${M.S} ${M.v('sacrifice')} ${M.sin(pj)} on ${to}. If ${vem} takes it, the answer is ${att(iOrd(N,g))}${sc?', with check':''}.`,`A sacrifice that holds. If ${vem} takes on ${to}, the answer is ${att(iOrd(N,g))}.`],p:[g.slice(0,4)],r:[to]})}
 u.push({k:'briljant',v:118,T:[`${M.S} ${M.v('sacrifice')} ${M.sin(pj)} on ${to}, and it holds even if ${O.s} ${O.v('take')} it.`,`${stor(BEST[pj])} can be taken on ${to}. ${M.ar} fine anyway.`],p:[],r:[to]});return u}
export const ENDA=['Every other move was clearly worse.','The only really good move here.','The second best move was much worse.','There was one good move here, and this was it.'],HOLL=['The only move that held.','Only this move was enough.'],KNEPIG=["Unusual move, and there's only one good answer.",'Hard to meet. Only one answer holds.'];

// The last thing to say when nothing else works: always true, always about this move.
export function reserv(c){const{B,T,han,jag,M,O,pj,to,f,fang,efter,fore,fr}=c,u=[],E=M.en(pj),h=!hotade(B,han).length,d=mat(B,jag),L=(v,T)=>u.push({k:'reserv',v,T,p:[],r:[]}),tar=fang?`${M.S} ${M.v('take')} ${pa(O,T,fr)}`:null;
 if(h&&!c.sch&&!tar)L(9,[`Nothing is unprotected now.`,`Everything ${M.du?'of yours ':''}is protected.`,`${E} on ${to} can't be taken, and nothing else hangs.`]);
 if(d>=3&&!(efter?.cp<0)&&!tar)L(8,[`${M.S} ${M.v('have')} ${skillnad(B,jag)} and ${M.v('hold')} on to it.`,`The lead is still there.`]);
 if(d<=-3&&!tar)L(7,[`${M.ar} way behind and ${M.v('have')} to hope for a mistake.`]);
 if(efter&&Math.abs(efter.cp)<=60&&!tar)L(8,[`It's still even.`,`It's even after this move too.`]);
 L(3,tar?[`${tar}.`,`${E} takes on ${to}.`]:[`${E} goes from ${S[f]} to ${to}.`,`${E} is on ${to} now.`,`${M.S} ${M.v('move')} ${M.sin(pj)} to ${to}.`,`${E} leaves ${S[f]}.`]);return u}
// What a move lets go of even though it did not get a bad grade: the opponent's best reply takes something that was not already on its way off. c = the move, s = the reply.
export function slapper(c,s){if(!s?.fang||c.slut||c.efter?.mate!=null)return[];const{B,t,pj,han,fang,M,O,stod,mot0}=c,x=s.fr,v=slag(B,x,han),med=BEST[s.pj],mal=pa(M,B,x),under=c.fore?.cp<=-450,var_=mot0.some(y=>y.s==x&&y.v>=v),p=[s.lan.slice(0,4)+'!'],r=[S[x]],men=`${O.s} can take ${mal} with ${med}`;
 if(x!=t&&var_&&v>=3&&!stod&&c.kat=='bra')return[{k:'slapper',v:72,T:[`${stor(BEST[B[x].t])} on ${S[x]} is still attacked by ${pa(O,B,s.f)}.`],p,r,men:`${BEST[B[x].t]} on ${S[x]} is still under attack`}];
 if(v<1||x==t&&(fang||v<2&&pj!='p')||v<2&&c.kat!='bra'||x!=t&&var_&&!(stod&&v>=3))return[];
 if(x==t&&v>=2)return[{k:'slapper',v:under?89:71,T:under?[`${O.S} can take ${mal} with ${med}, but the position was already lost.`]:[`${O.S} can take ${mal} with ${med}, but ${M.s} ${M.v('get')} something back for it.`],p,r,men}];
 return[{k:'slapper',v:v>=2?72:62,T:x!=t&&c.ser0.includes(x)&&!c.ser1.includes(x)?[`${stor(BEST[pj])} lets go of ${S[x]}, so ${O.s} can take ${BEST[B[x].t]} there with ${med}.`]:[`Now ${O.s} can take ${mal} with ${med}.`],p,r,men}]}

export {mat,hotade,lista,rad,fri,linje,tal,stor,schack,kung,angripare,fram,S as RUTA,BEST,NAMN,roll};

// Picks the sentence. anv counts how many times each wording has been said in the game (squares are ignored).
export const norm=t=>t.replace(/[a-h][1-8]/g,'#').replace(/\b[a-h]-/g,'#-');
const SAK={forfian:'dia',fianchetto:'dia',oppnar:'dia',skydd:'sk',merskydd:'sk',bondskydd:'sk',mittpjas:'ruta',utveckla:'ruta',hot:'hot',press:'hot',jagar:'hot',schackhot:'hot',kvar:'hot',gaffel:'hot',dubbelhot:'hot',skyddaren:'ruta'};
// Reasons that may come as a second sentence, and what is so important that nothing else should be said.
const LOS=new Set(['hot','jagar','kvar','schackhot','bindning','fianchetto','forrockad','allaute','kontakt','press','merskydd','utpost','oppnar','matthot','avdrag','luft','fribonde','dubblar','kungmitt','skar','sjunde','gaffel','dubbelhot','skydd','slapper','genomstick','instangd','bindkvar','koll']);
const ENSAM=new Set(['evig','tvingat','matt','mattom','mattmot','patt','remi','igen','slappermatt','missmatt','rockadbort','slapper','matthot']),SLAG=new Set(['slag','gratis','vinner','tillbaka','byte','rockadbort','dubbel','bytled','forsvarare','briljant','gaffel','promo','matt','mattom','tvingat','remi','schackur','igen']);
// A whole sentence never comes twice in the same game: if the second sentence has been said it is dropped, if it is the first one something else is picked.
export const delaMen=t=>t.split(/(?<=[.!?]) (?=[A-Z])/);
// The same, but an exclamation ("Fork!", "Check!") belongs with the sentence after it.
const hela=t=>delaMen(t).reduce((u,m)=>(u.length&&/^\S+!$/.test(u.at(-1))?u[u.length-1]+=' '+m:u.push(m),u),[]);
const borjan=m=>m.match(/^(The \S+|Your opponent|\S+)/)?.[0];
// c = the state when the text is about a good move: then a capture and a check have to be mentioned, and a second sentence may be added.
export function valj(skal,anv,{max=110,forst='',ensam=false,c=null,tva=c?80:110}={}){const antal=t=>anv.get(norm(t))||0,sagd=m=>m.length>9&&anv.has('='+m),minns=t=>{anv.set(norm(t),antal(t)+1);for(const m of delaMen(t))anv.set('='+m,1)};
 let S_=skal.slice().sort((a,b)=>b.v-a.v);if(c?.fang){const s=S_.filter(s=>SLAG.has(s.k)||s.k=='reserv');if(s.length)S_=s.concat(S_.filter(x=>!s.includes(x)))}
 const alla=skal.slice().sort((a,b)=>b.v-a.v),kort=t=>{const d=delaMen(t);if(sagd(d[0]))return null;return d.filter((m,i)=>!i||!sagd(m)).join(' ')},
  // the check is always mentioned
  full=t=>(forst+(c?.sch&&!c.slut&&!/check|attacks both the king/i.test(t)?'Check! ':'')+t).trim(),ryms=t=>{const f=full(t);return f.length<=(hela(f).length>1?tva:max)};
 const av=s=>s.T.map(t=>t&&kort(t)).filter(t=>t&&t.length>9).flatMap(t=>ryms(t)?[t]:ryms(hela(t)[0])?[hela(t)[0]]:[]).map(t=>({t,n:antal(t)+(s.T.includes(t)?0:.5)})).sort((a,b)=>a.n-b.n);
 // The most important thing must not be cut because of what comes before it.
 const topp=forst&&S_.find(s=>s.T.some(t=>kort(t)==t&&antal(t)<2));if(topp?.v>=84&&!topp.T.some(t=>kort(t)==t&&ryms(t)))forst='';
 let val=null,bast=99;for(const s of S_){const T=av(s);if(!T[0])continue;if(T[0].n<(s.k=='schackur'?5:2)){val={s,T};break}if(T[0].n<bast){bast=T[0].n;val={s,T}}}
 if(!val){const s=S_.find(s=>s.T[0]);if(!s)return{text:forst.trim(),pilar:[],rutor:[],nycklar:[]};val={s,T:[{t:s.T[0],n:0}]}}
 const v={text:'',pilar:[...val.s.p],rutor:[...val.s.r],nycklar:[val.s.k],under:val.s.u||''};let egen=val.T[0].t,b=null;
 // A second sentence if there is something more worth saying. Not when the move was forced, mate is coming, or the king has just been saved from a check and it is only about a pawn.
 if(c&&!ensam&&!ENSAM.has(val.s.k)&&c.nl>1&&c.efter?.mate==null&&!(c.fore?.mate<0)){const sak=k=>SAK[k]||k,min=c.stod?63:42,E=[c.M.en(c.pj),stor(BEST[c.pj])],K=(val.s.K||[]).map(t=>({t})),lika=c.stod?K.concat(val.T.filter(x=>x.n<2)):val.T.filter(x=>x.n<2).concat(K),ruta=t=>t.match(/[a-h][1-8]/g)||[];
  const par=(t,s)=>{const d=delaMen(t),sist=d.at(-1),jag=E.some(e=>sist.startsWith(e+' ')),u=[];
   if(s.men&&d.length==1&&!/, | but /.test(t))u.push(`${t.slice(0,-1)}, but ${s.men}.`);
   if(s.o){if(jag&&d.length==1&&!/ and |, |: /.test(t))u.push(t.slice(0,-1)+' and '+s.o+'.');if(jag)u.push(`${t} It ${s.o}.`);else if(borjan(sist)!=E[1]&&!d.some(m=>m.startsWith(E[1])))u.push(`${t} ${E[1]} ${s.o}.`)}
   else for(const x of s.T)if(!d.some(m=>borjan(m)==borjan(x))&&!/^(Threatens|Fork|Check|The king)\b/.test(x)||s.k=='kungmitt'&&!d.some(m=>/^The king\b/.test(m)))u.push(t+' '+x);
   return u.find(x=>ryms(x)&&!delaMen(x).some(sagd)&&new Set(ruta(x)).size==ruta(x).length)};
  for(const s of alla){if(s===val.s||!LOS.has(s.k)||s.v<min||sak(s.k)==sak(val.s.k)||s.r.some(x=>val.s.r.includes(x)))continue;if(!s.T.some(t=>antal(t)<2))continue;for(const x of lika){const t=par(x.t,s);if(t){egen=t;b=s;minns(s.T[0]);break}}if(b)break}}
 v.text=full(egen);minns(egen);if(b){v.nycklar.push(b.k);if(!v.pilar.length)v.pilar=[...b.p];for(const r of b.r)if(!v.rutor.includes(r))v.rutor.push(r)}
 v.pilar=v.pilar.filter(p=>p.slice(0,2)!=p.slice(2,4)).slice(0,2);return v}
