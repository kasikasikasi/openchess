// Works out in code why a move is good or bad. Every sentence has to be true on the board.
// skal(fen, move) gives the reasons for the move, most important first. brist(fen, move, reply) gives what went wrong.
import {Chess} from './chess.js';
const ANTAL=['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'],antal=n=>ANTAL[n]||n,rut=n=>`${antal(n)} ${n==1?'square':'squares'}`;
const F='abcdefgh',V={p:1,n:3,b:3,r:5,q:9,k:0};
const BEST={p:'the pawn',n:'the knight',b:'the bishop',r:'the rook',q:'the queen',k:'the king'},EN={p:'a pawn',n:'a knight',b:'a bishop',r:'a rook',q:'a queen'};
const HEM={w:{n:['b1','g1'],b:['c1','f1']},b:{n:['b8','g8'],b:['c8','f8']}};
export const TYP={utveckla:'getting your pieces out',torn:'rooks on open files',pjas:'improving a piece',bonde:'pawn moves',kung:'king safety',forsvar:'seeing what your opponent threatens',byte:'trading the right pieces',taktik:'spotting tactics'};
const stor=s=>s[0].toUpperCase()+s.slice(1),sv=s=>s,mv=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
const f=s=>F.indexOf(s[0]),r=s=>+s[1],ruta=(x,y)=>x>=0&&x<8&&y>=1&&y<=8?F[x]+y:null;
const rad=(s,c)=>c=='w'?r(s):9-r(s),framat=c=>c=='w'?1:-1;
const pjaser=c=>c.board().flat().filter(Boolean);
const karta=c=>Object.fromEntries(pjaser(c).map(p=>[p.square,p]));
const bonder=(K,c,x)=>Object.values(K).filter(p=>p.type=='p'&&p.color==c&&(x==null||f(p.square)==x));
const och=a=>a.length<3?a.join(' and '):a.slice(0,-1).join(', ')+', and '+a.at(-1);

// The same position with the other side to move. null if that can't be (a king is in check).
export function byt(fen){const p=fen.split(' ');p[1]=p[1]=='w'?'b':'w';p[3]='-';try{const c=new Chess(p.join(' '));return new Chess(fen).isCheck()?null:c}catch{return null}}
// What the side to move wins by starting to take on a square, when both sides take sensibly.
export function slag(c,s){const p=c.get(s);if(!p||p.color==c.turn())return 0;for(const a of c.attackers(s,c.turn()).sort((a,b)=>(V[c.get(a).type]||99)-(V[c.get(b).type]||99))){try{c.move({from:a,to:s,promotion:'q'})}catch{continue}const v=V[p.type]-slag(c,s);c.undo();return Math.max(0,v)}return 0}
// Pieces the side to move can win right now.
const hanger=c=>!c?[]:pjaser(c).filter(p=>p.color!=c.turn()&&p.type!='k'&&c.attackers(p.square,c.turn()).length).map(p=>({s:p.square,t:p.type,v:slag(c,p.square)})).filter(p=>p.v>0);

const RIKT={b:[[1,1],[1,-1],[-1,1],[-1,-1]],r:[[1,0],[-1,0],[0,1],[0,-1]]};RIKT.q=[...RIKT.b,...RIKT.r];
const HOPP=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
// How many squares a piece can go to without landing on its own piece or being taken by a pawn.
export function rutor(K,s){const p=K[s],ut=[],motbonde=q=>[-1,1].some(d=>{const b=K[ruta(f(q)+d,r(q)+framat(p.color))];return b?.type=='p'&&b.color!=p.color});const prova=q=>{if(!q)return false;const h=K[q];if(h?.color!=p.color&&!motbonde(q))ut.push(q);return!h};
 if(p.type=='n')for(const[a,b]of HOPP)prova(ruta(f(s)+a,r(s)+b));else for(const[a,b]of RIKT[p.type]||[])for(let i=1;prova(ruta(f(s)+a*i,r(s)+b*i));i++);return ut}
const MAX={n:8,b:11,r:12};
// The piece that does the least: few squares compared with what it could have.
export function samst(fen,farg){const c=new Chess(fen),K=karta(c),me=farg||c.turn();const a=Object.values(K).filter(p=>p.color==me&&MAX[p.type]).map(p=>({s:p.square,t:p.type,n:rutor(K,p.square).length})).map(p=>({...p,d:p.n/MAX[p.t]+(HEM[me][p.t]?.includes(p.s)?-.1:0)+(p.t=='r'?.12:0)}));return a.sort((x,y)=>x.d-y.d)[0]||null}
const utpost=(K,s,c)=>{const R=rad(s,c);if(R<4||R>6)return false;const stod=[-1,1].some(d=>{const b=K[ruta(f(s)+d,r(s)-framat(c))];return b?.type=='p'&&b.color==c});if(!stod)return false;return![-1,1].some(d=>bonder(K,c=='w'?'b':'w',f(s)+d).some(b=>(r(b.square)-r(s))*framat(c)>0))};
const fri=(K,s,c)=>![-1,0,1].some(d=>bonder(K,c=='w'?'b':'w',f(s)+d).some(b=>(r(b.square)-r(s))*framat(c)>0));
const slutspel=K=>Object.values(K).reduce((a,p)=>a+(p.type=='p'?0:V[p.type]),0)<=26&&!Object.values(K).some(p=>p.type=='q');
const linje=(K,x,c)=>!bonder(K,'w',x).length&&!bonder(K,'b',x).length?'open':!bonder(K,c,x).length?'half-open':'';

export function skal(fen,u,{sist,sistslag}={}){
 const A=new Chess(fen),K=karta(A),B=new Chess(fen);let m;try{m=B.move(mv(u))}catch{return[]}
 const L=karta(B),me=m.color,han=me=='w'?'b':'w',ut=[],S=(k,vikt,t)=>ut.push({k,vikt,t}),t=L[m.to].type,namn=BEST[m.piece];
 const drag=+fen.split(' ')[5],slut=slutspel(L);
 if(B.isCheckmate())return[{k:'taktik',vikt:100,t:'That\'s checkmate.'}];
 const kast=/[kq]/.test(m.flags),fore=hanger(byt(fen)),nu=hanger(new Chess(B.fen())),kvar=nu.reduce((a,p)=>Math.max(a,p.v),0);
 // captures
 if(m.captured){const netto=V[m.captured]-slag(B,m.to),tillbaka=sistslag&&sist?.slice(2,4)==m.to;
  if(netto>0&&kvar<netto&&!tillbaka)S('taktik',90,netto>=V[m.captured]?`${stor(BEST[m.captured])} on ${m.to} is free.`:`You come out ahead in the trade on ${m.to}.`);
  else if(tillbaka)S('byte',62,`You take back on ${m.to}.`);
  else if(netto==0&&m.captured!='p'){const mat=pjaser(A).reduce((a,p)=>a+(p.color==me?1:-1)*V[p.type],0),n=rutor(K,m.to).length,egen=MAX[m.piece]?rutor(K,m.from).length:9;
   S('byte',44,mat>=2?'You\'re ahead, so every trade helps.':MAX[m.captured]&&n>=egen+2?`You get rid of ${EN[m.piece]} that hardly goes anywhere, for one that reaches ${n} squares.`:`You trade off ${BEST[m.captured]} on ${m.to}.`)}}
 if(m.promotion)S('taktik',88,'The pawn becomes a new piece.');
 // threats that get answered
 const lost=B.isCheck()?[]:fore.filter(p=>p.s!=m.from&&!nu.some(q=>q.s==p.s)&&L[p.s]),undan=fore.find(p=>p.s==m.from);
 if(undan&&undan.v>=1&&!nu.some(q=>q.s==m.to)&&!m.captured)S('forsvar',70+undan.v,`${stor(namn)} was under attack on ${m.from}. Now it\'s out of there.`);
 if(lost.length&&!m.captured&&!kast){const p=lost.sort((a,b)=>b.v-a.v)[0];S('forsvar',68+p.v,`Your opponent was about to take ${BEST[p.t]} on ${p.s}. Now it\'s protected.`)}
 if(kast){const tl=m.san.length>3?3:5,ln=linje(L,tl,me);S('kung',75,`The king gets to safety and the rook joins in${ln?`, right on the ${ln} ${F[tl]}-file`:''}.`);return ordna(ut)}
 // new threats
 const mitt=byt(B.fen()),gamla=new Set(hanger(new Chess(fen)).map(p=>p.s)),ny=B.isCheck()?[]:hanger(mitt).filter(p=>!gamla.has(p.s)&&p.s!=m.to),trygg=!nu.some(q=>q.s==m.to);
 if(trygg&&ny.length>1&&ny.filter(p=>p.v>=2).length>1)S('taktik',80,`Attacks two things at once: ${och(ny.slice(0,2).map(p=>`${BEST[p.t]} on ${p.s}`))}.`);
 else if(trygg&&ny.length&&!(m.piece=='p'&&ny.every(p=>p.t=='p'))){const p=ny.sort((a,b)=>b.v-a.v)[0],jagar=m.piece=='p'&&p.t!='p'&&B.attackers(p.s,me).includes(m.to);S(jagar?'bonde':'pjas',jagar?54:46+p.v,jagar?`Chases ${BEST[p.t]} on ${p.s} to win time.`:`Attacks ${BEST[p.t]} on ${p.s}.`)}
 // development
 const hem=HEM[me][m.piece]?.includes(m.from)&&rad(m.from,me)==1;
 const n0=MAX[m.piece]?rutor(K,m.from).length:0,n1=MAX[t]?rutor(L,m.to).length:0;
 if(hem&&!m.captured){const c=['d4','e4','d5','e5'].filter(q=>L[m.to]&&(t=='n'?HOPP.some(([a,b])=>ruta(f(m.to)+a,r(m.to)+b)==q):rutor(L,m.to).includes(q)));const kvarhemma=Object.values(L).filter(p=>p.color==me&&HEM[me][p.type]?.includes(p.square)).length;
  S('utveckla',58,c.length?`${stor(namn)} comes out and aims at ${och(c.slice(0,2))}.`:`${stor(namn)} comes out${n1>n0+1?` and reaches ${rut(n1)}`:''}.`);if(!kvarhemma)S('utveckla',40,'Now all your knights and bishops are out.')}
 // rooks
 if(m.piece=='r'&&!m.captured){const x=f(m.to),ln=linje(L,x,me),lf=linje(K,f(m.from),me),mot=Object.values(L).find(p=>p.color==han&&p.type=='q'&&f(p.square)==x),tung=Object.values(L).find(p=>p.color==me&&p.square!=m.to&&/[rq]/.test(p.type)&&f(p.square)==x&&rutor(L,m.to).length&&fritt(L,p.square,m.to));
  if(rad(m.to,me)==7&&ln)S('torn',60,'The rook gets in on the seventh rank, behind your opponent\'s pawns.');
  else if(ln&&!(lf=='open')&&f(m.from)!=x)S('torn',ln=='open'?58:55,`The rook takes the ${ln} ${F[x]}-file${mot?', right across from your opponent\'s queen':''}.`);
  else if(mot&&f(m.from)!=x)S('torn',50,`The rook lines up on the same file as your opponent\'s queen.`);
  if(tung&&ln&&f(m.from)!=x)S('torn',52,`You double up on the ${F[x]}-file.`)}
 // knights and bishops on good squares
 if(/[nb]/.test(m.piece)&&trygg){if(utpost(L,m.to,me)&&!utpost(K,m.from,me))S('pjas',59,`${stor(namn)} sits safe on ${m.to}. No pawn can chase it away.`)}
 if(MAX[m.piece]&&!hem&&!m.captured&&trygg&&n1>=n0+2){const s=samst(fen);S('pjas',s?.s==m.from?53:36,`${s?.s==m.from?'Your worst piece gets better. ':''}${stor(namn)} reaches ${rut(n1)} instead of ${n0?antal(n0):'none'}.`)}
 if(/[nb]/.test(m.piece)&&trygg&&/[de][45]/.test(m.to)&&!hem&&!m.captured)S('pjas',48,`${stor(namn)} sits right in the middle of the board.`);
 // pin: a piece in front of the king or queen
 if(RIKT[t]&&trygg)for(const[a,b]of RIKT[t]){let forst=null;for(let i=1,q;q=ruta(f(m.to)+a*i,r(m.to)+b*i);i++){const p=L[q];if(!p)continue;if(p.color==me)break;if(!forst){if(p.type=='p'||p.type=='k'||p.type==t)break;forst=p;continue}if(p.type=='k'||(p.type=='q'&&t!='q'))S('pjas',56,`Pins ${BEST[forst.type]} on ${forst.square}. ${p.type=='k'?'The king':'The queen'} is right behind it.`);break}}
 // nothing left between the rooks, so they protect each other
 const kontakt=X=>{const T=Object.values(X).filter(p=>p.color==me&&p.type=='r'&&rad(p.square,me)==1).map(p=>f(p.square)).sort();if(T.length!=2)return false;for(let x=T[0]+1;x<T[1];x++)if(X[F[x]+(me=='w'?1:8)])return false;return true};
 if(m.piece!='r'&&kontakt(L)&&!kontakt(K))S('torn',45,'Now there\'s nothing between your rooks, so they protect each other.');
 // pressure and protection
 if(!m.captured){const angr=(c,s,x)=>c.attackers(s,x).length,ej=byt(fen)||A;
  const press=Object.values(L).filter(p=>p.color==han&&p.type!='k'&&B.attackers(p.square,me).includes(m.to)&&!A.attackers(p.square,me).includes(m.from)&&!ny.some(q=>q.s==p.square)&&(p.type!='p'||/[cdef]/.test(p.square[0]))).sort((a,b)=>V[b.type]-V[a.type])[0];
  if(press&&trygg&&m.piece!='p'&&!ut.some(x=>/^Pins/.test(x.t)))S('pjas',38,`Aims at ${BEST[press.type]} on ${press.square}.`);
  const stod=Object.values(L).filter(p=>p.color==me&&p.square!=m.to&&p.type!='k'&&angr(B,p.square,han)&&angr(B,p.square,me)>angr(A,p.square,me)&&B.attackers(p.square,me).includes(m.to)).sort((a,b)=>V[b.type]-V[a.type])[0];
  if(stod&&!lost.length)S('forsvar',39,`Helps protect ${BEST[stod.type]} on ${stod.square}.`)}
 // a trade the opponent offered, and a way out for the bishop
 if(/[nbrq]/.test(m.piece)&&!m.captured&&trygg&&!undan&&A.attackers(m.from,han).some(q=>V[K[q].type]<=V[m.piece])&&!B.attackers(m.to,han).length)S('byte',35,`${stor(namn)} avoids the trade.`);
 if(m.piece=='p'&&!m.captured){const v=Object.values(K).find(p=>p.color==me&&p.type=='b'&&!rutor(K,p.square).includes(m.from)&&rutor(L,p.square).includes(m.from)&&rutor(L,p.square).filter(q=>rad(q,me)<=rad(p.square,me)).length<=3);if(v&&HEM[me].b.indexOf(v.square)<0)S('bonde',42,`Gives the bishop on ${v.square} a way back to ${m.from}.`)}
 // opens the way for others
 if(!m.captured){const v=Object.values(L).filter(p=>p.color==me&&p.square!=m.to&&MAX[p.type]&&K[p.square]?.type==p.type).map(p=>({p,o:rutor(K,p.square).length,n:rutor(L,p.square).length})).map(x=>({...x,d:x.n-x.o})).sort((a,b)=>b.d-a.d)[0];
  if(v&&v.d>=(m.piece=='p'?3:4)&&v.p.type!='r')S(m.piece=='p'?'bonde':'pjas',47,`Opens the way for ${BEST[v.p.type]} on ${v.p.square}, which now reaches ${rut(v.n)}.`)}
 // pawns
 if(m.piece=='p'){const R=rad(m.to,me),x=f(m.to),slar=[-1,1].map(d=>ruta(x+d,r(m.to)+framat(me))).filter(q=>L[q]?.color==han&&L[q].type=='p');
  if(slar.length&&!m.captured)S('bonde',x>1&&x<6?51:43,`Challenges the pawn on ${slar[0]}${/[de]/.test(slar[0][0])&&/[45]/.test(slar[0][1])?', right in the middle':/[cf]/.test(slar[0][0])?'':' and opens things up there'}.`);
  const d=ruta(3,me=='w'?4:5);if(!m.captured&&R==3&&/[ce]/.test(m.to[0])&&K[ruta(3,me=='w'?2:7)]?.type=='p'||(!m.captured&&R==3&&m.to[0]=='c'&&K[ruta(3,me=='w'?3:6)]?.type=='p'&&K[ruta(3,me=='w'?3:6)].color==me&&!L[d]))S('bonde',44,`Prepares the pawn push to ${d}.`);
  if(!m.captured&&m.from[0]=='a'&&R==3){const b4=ruta(1,me=='w'?4:5),vem=[...new Set(Object.values(K).filter(p=>p.color==han&&/[nb]/.test(p.type)&&rutor(K,p.square).includes(b4)).map(p=>BEST[p.type]))];if(vem.length)S('bonde',43,`Takes ${b4} away from your opponent\'s pieces, so ${och(vem)} can\'t get there.`)}
  if(!m.captured&&R>=4&&/[abgh]/.test(m.to[0]))S('bonde',20,`Grabs space on the ${x<4?'queenside':'kingside'}.`);
  if(!m.captured&&R==4&&(x==3||x==4))S('bonde',49,'Grabs space in the center.');
  if(!m.promotion&&fri(L,m.to,me)&&R>=(slut?4:5))S('bonde',slut?61:45,`The passed pawn moves up. ${8-R==1?'One step':stor(antal(8-R))+' steps'} to go.`);
  if(slut==false&&/[gh]/.test(m.from[0])&&R==3){const kung=Object.values(K).find(p=>p.type=='k'&&p.color==me);if(rad(kung.square,me)==1&&f(kung.square)>5){const g=ruta(6,me=='w'?4:5),kan=Object.values(K).some(p=>p.color==han&&/[nb]/.test(p.type)&&(rutor(K,p.square).includes(g)));if(m.from[0]=='h'&&kan)S('bonde',46,`Takes ${g} away from your opponent\'s pieces, so ${och([...new Set(Object.values(K).filter(p=>p.color==han&&/[nb]/.test(p.type)&&rutor(K,p.square).includes(g)).map(p=>BEST[p.type]))])} can\'t get there.`);S('kung',34,'The king gets some air, so you won\'t get mated on the back rank.')}}}
 // the king in an endgame
 if(m.piece=='k'&&slut){const mitten=s=>Math.max(Math.abs(f(s)-3.5),Math.abs(r(s)-4.5));if(mitten(m.to)<mitten(m.from))S('kung',57,'The king heads for the middle. In an endgame that\'s where it belongs.')}
 if(m.piece=='k'&&!slut&&rad(m.from,me)==1&&(f(m.from)>5||f(m.from)<2))S('kung',24,'The king steps off the file it was on.');
 if(/[rq]/.test(m.piece)&&!m.captured&&trygg){const st=Object.values(L).filter(p=>p.color==me&&p.type=='p'&&p.square!=m.to&&f(p.square)==f(m.to)&&rad(p.square,me)>rad(m.to,me)&&fritt(L,m.to,p.square))[0];if(st&&f(m.from)!=f(m.to))S('torn',33,`${stor(namn)} gets behind the pawn on ${st.square}.`)}
 if(B.isCheck())S('taktik',30,'It\'s check, so your opponent has to deal with that.');
 return ordna(ut)}
const fritt=(K,a,b)=>{const lo=Math.min(r(a),r(b)),hi=Math.max(r(a),r(b));for(let y=lo+1;y<hi;y++)if(K[a[0]+y])return false;return true};
const ordna=a=>a.sort((x,y)=>y.vikt-x.vikt).filter((x,i,l)=>l.findIndex(y=>y.t==x.t)==i);

// What goes wrong after the move. svar is the opponent's best continuation as a list of moves.
// "Attacks the queen on d6." has no subject of its own, so those sentences are hung on the move before.
const VERB=/^(Attacks|Chases|Pins|Opens|Takes|Gives|Helps|Aims|Challenges|Prepares|Grabs) /,ihopa=(s,t)=>VERB.test(t)?`Your opponent plays ${s} and ${t[0].toLowerCase()+t.slice(1)}`:`Your opponent plays ${s}. ${t}`;
export function brist(fen,u,svar=[]){
 const A=new Chess(fen),K=karta(A),me=A.turn(),B=new Chess(fen);let m;try{m=B.move(mv(u))}catch{return''}
 const L=karta(B),ut=[];
 if(svar.length){const C=new Chess(B.fen()),mat=c=>pjaser(c).reduce((a,p)=>a+(p.color==me?1:-1)*V[p.type],0),m0=mat(A);let a;try{a=C.move(mv(svar[0]))}catch{}
  if(a){const s=sv(a.san);if(C.isCheckmate())return`Your opponent plays ${s} and it\'s checkmate.`;let n=1,forsta=a.captured?a:null;for(const x of svar.slice(1,5))try{const y=C.move(mv(x));n++;if(!forsta&&y.captured&&y.color!=me)forsta=y}catch{break}
   // count when the trade is over: the last move in the line must not be an open capture
   if(C.isCheckmate()&&C.turn()==me)return`Your opponent plays ${s}, and that leads to mate.`;
   const tapp=m0-mat(C),oppen=slag(new Chess(C.fen()),C.history({verbose:true}).at(-1)?.to);
   if(tapp>0&&forsta&&(C.turn()==me?tapp-oppen>0:true)&&!(forsta==a&&m.captured&&a.to==m.to&&V[m.captured]>=V[m.piece]))return forsta==a?`Your opponent plays ${s} and takes ${BEST[a.captured]}.`:`Your opponent plays ${s}. Then your opponent takes ${BEST[forsta.captured]} on ${forsta.to}.`;
   const g=skal(B.fen(),svar[0],{sist:u,sistslag:!!m.captured}).filter(x=>x.vikt>=43&&!/^You take back/.test(x.t))[0];if(g&&a.captured&&/ is free/.test(g.t))return`Your opponent plays ${s} and takes ${BEST[a.captured]}.`;if(g)ut.push({v:50,t:ihopa(s,vand(g.t))});else ut.push({v:10,t:skal(fen,u).length?`Your opponent plays ${s} and gets the better of it.`:`It doesn\'t do much, and your opponent plays ${s}.`})}}
 const instangd=Object.values(L).filter(p=>p.color==me&&p.square!=m.to&&/[nb]/.test(p.type)&&K[p.square]?.type==p.type).map(p=>({p,d:rutor(K,p.square).length-rutor(L,p.square).length,n:rutor(L,p.square).length})).sort((a,b)=>b.d-a.d)[0];
 if(instangd?.d>=3&&instangd.n<=3)ut.push({v:60,t:`That shuts in ${BEST[instangd.p.type]} on ${instangd.p.square}.`});
 const rok=c=>c.fen().split(' ')[2].match(me=='w'?/[KQ]/g:/[kq]/g)?.length||0;
 if(m.piece=='k'&&!/[kq]/.test(m.flags)&&rok(A))ut.push({v:64,t:'You can\'t castle anymore.'});
 const hemma=Object.values(L).filter(p=>p.color==me&&HEM[me][p.type]?.includes(p.square)).length,drag=+fen.split(' ')[5];
 if(drag<=12&&hemma>=2&&/[nbqr]/.test(m.piece)&&!m.captured&&!HEM[me][m.piece]?.includes(m.from))ut.push({v:55,t:`You\'re moving a piece that was already out, while ${antal(hemma)} are still at home.`});
 if(MAX[m.piece]&&!m.captured){const a=rutor(K,m.from).length,b=rutor(L,m.to).length;if(a-b>=2)ut.push({v:58,t:`${stor(BEST[m.piece])} only reaches ${rut(b)} instead of ${antal(a)}.`})}
 if(m.piece=='p'&&!m.captured&&!slutspel(L)){const k=Object.values(K).find(p=>p.type=='k'&&p.color==me).square;if(rad(k,me)==1&&(f(k)>4||f(k)<3)&&Math.abs(f(k)-f(m.from))<=1&&rad(m.to,me)>=4)ut.push({v:57,t:'You needed that pawn in front of your king.'})}
 return ut.sort((a,b)=>b.v-a.v).slice(0,2).map(x=>x.t).join(' ')}
// Swaps you and your opponent, so that the same reasons work for the opponent's moves.
const DU={is:'are',was:'were',has:'have'};
export const vand=t=>t.replace(/\b(?:(your opponent's)|(your opponent)( [a-z]+)?|(you're)|(your)|(you)( (?:come|get|take|trade|double)\b)?)(?![\w'])/gi,(o,a,b,bv,c,d,e,ev)=>{const x=a?'your':b?'you'+(bv?' '+(DU[bv.slice(1)]||bv.slice(1)):''):c?'your opponent is':d?"your opponent's":'your opponent'+(ev?ev+'s':'');return /^[A-Z]/.test(o)?stor(x):x});
// At most two sentences about a good move.
export const varfor=(fen,u,o)=>skal(fen,u,o).filter((x,i)=>!i||x.vikt>=40).slice(0,2).map(x=>x.t).join(' ');
// The same reasons, the way you'd say them to someone across the table. The review has its own sentences in skal.js.
const SAGT=[[/^(The (?:bishop|knight)) comes out and reaches \S+ squares?\.$/,'$1 is out.'],[/^(The \S+) avoids the trade\.$/,"$1 doesn't want to trade."],[/^Attacks two (.+)$/,'It attacks two $1'],[/^Attacks (.+)\.$/,'Now it attacks $1.'],[/^Takes ([a-h]\d) away from your opponent's pieces, so (.+) can't get there\.$/,"Now $2 can't get to $1."],[/^Prepares the pawn push to (..)\.$/,'Next the pawn wants to go to $1.'],
 [/^Gives the bishop on (..) a way back to (..)\.$/,'Now the bishop on $1 can drop back to $2.'],[/^Opens the way for (.+) on (..), which now reaches .+\.$/,'Now the way is open for $1 on $2.'],[/^Helps protect (.+)\.$/,'It guards $1 too.'],[/^Challenges (.+?), right in the middle\.$/,'It goes at $1, right in the middle.'],[/^Challenges (the pawn on ..) and opens things up there\.$/,'It goes at $1.'],[/^Challenges (.+)\.$/,'It goes at $1.'],
 [/^Your worst piece gets better\.$/,'That was your worst piece.'],[/^(.+) reaches (\S+) (squares?) instead of \S+\.$/,'$1 reaches $2 $3 from there.'],[/^The passed pawn moves up\.$/,'The passed pawn is running.'],
 [/^(Chases|Pins|Aims|Takes|Gives|Opens|Grabs) (.+)$/,(_,v,r)=>`It ${v.toLowerCase()} ${r}`]];
export const prata=t=>t&&t.split(/(?<=[.!?]) /).map(m=>{for(const[a,b]of SAGT)if(a.test(m))return m.replace(a,b);return m}).join(' ');
