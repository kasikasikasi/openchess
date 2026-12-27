// The coach's small talk: a tip, a habit or something visible in the game, on every fifth to eighth move. All of it is worked out from the moves, the clock and the position.
// prata(P, {me, klockor, vant}) sets p.prat on the moves in P (the list from rakna in bedom.js, after the texts are chosen). lardom(P, me) → the habit to take away, or ''.
import {V,mat,hotade,lista,rad,fri,linje,tal,stor,kung,angripare,fram,slutspel,RUTA,BEST} from './skal.js';

// What the opening is about. Said once, when it gets its name.
// If the text already gives the answer, the coach doesn't ask for it.
const sagtRedan=/[Nn]ow [^.]*\bcan('t)? |[Nn]ow (you|your opponent|White|Black) (has|have) |[Yy]ou (can|get) |You have mate|[Bb]est (reply|answer)|[Dd]o you see |threatened|attacked|under attack|can take|is .*gone/;
const IDE={"Italian Game":"Pieces out fast, castle, then c3 and d4.","Ruy Lopez":"White castles early and plays d4 later.","Sicilian Defense":"Black wants to trade the c-pawn for White's d-pawn.","French Defense":"Black's bishop on c8 often gets shut in here.","Caro-Kann Defense":"The bishop on c8 can still get out.","Scandinavian Defense":"If the queen takes on d5, White chases it with the knight.","Queen's Gambit":"White offers the c-pawn to get rid of d5.","Queen's Gambit Declined":"Now the fight is over d5.","Queen's Gambit Accepted":"White usually wins back the pawn on c4.","Scotch Game":"White opens the center right away.","Petrov's Defense":"Black answers the threat with one of its own.","Philidor Defense":"It holds, but it gets cramped for Black.","King's Indian Defense":"Black hits the center later, with e5 or c5.","London System":"The bishop gets out before e3 shuts it in.","Slav Defense":"The bishop on c8 doesn't get shut in.","Vienna Game":"Now the f-pawn can move up later.","Four Knights Game":"Knights are out. Next up: bishops and castling.","Pirc Defense":"Black waits and hits the center later.","Dutch Defense":"The pawn on f5 guards e4, but the king is more open.","King's Gambit":"White gives the f-pawn for the center.","Hungarian Opening":"White pushes at the center from the side."};
// The habit after a mistake, by what the mistake was. Several wordings each, so that they vary.
const VANA={hanger:["What can your opponent take now?","Who guards that square?","Is something of yours already under attack?"],faller:["What does your opponent play against this?","Check what your opponent wants first."],slappermatt:["Look at your opponent's checks before you move.","Can your opponent give check next move?"],missmatt:["Try every check first when the king is open.","Look for mate first, pieces after."],missat:["Checks, captures, threats. Every time.","What did your opponent leave unguarded?"],patt:["Does your opponent have a move left?"],svar_gaffel:["Can one piece hit two of yours?","Watch out for knight jumps."],svar_dubbelhot:["Two unguarded pieces is one too many."],svar_bindning:["Careful with the piece in front of your king or queen."],svar_jagar:["Can a pawn chase it away?"],svar_hot:["Check what your opponent can attack next too."],samma:["Get everyone out first."],tidigdam:["Knights and bishops before the queen."],tapprockad:["Castle early."],svar_fri:["Can the king catch the pawn?"],battre:["Which of your pieces is mostly asleep?","Can your worst piece get a better square?"],inget:["Nothing going on? Move your worst piece."]};
export const grund=k=>k?.startsWith('svar_')?(VANA[k]?k:/genomstick|avdrag|matthot/.test(k)?'faller':'svar_hot'):k;

// What the game teaches: the cause of the move that decided it, not the mistake made most often. The key is the mistake's plus the finer cause (under in skal.js).
const LARDOM={"hanger.dit":"see who can take on that square first","hanger.kvar":"if something of yours is under attack, fix that first","hanger.vakt":"check what a piece guards before it moves","hanger.linje":"see what opens up behind the piece",hanger:"check what your opponent can take after the move","missat.schack":"can you take the piece that gives check?","missat.nyss":"can you take the piece that just moved?","missat.linje":"see which lines open up when a pawn moves","missat.slag":"go through every capture before you move","missat.gaffel":"look for moves that threaten two things",missat:"checks, captures and threats, in that order","slappermatt.sista":"give your king a way out on the back rank",slappermatt:"check your opponent's checks before every move",missmatt:"count the checks when the king is open",patt:"make sure your opponent has a move left","svar_gaffel.n":"watch out for knight jumps",svar_gaffel:"watch out for squares where two of yours can be hit",svar_dubbelhot:"don't leave two pieces unguarded",svar_bindning:"keep the line in front of your king and queen clear",svar_genomstick:"don't leave anything valuable behind your king",svar_avdrag:"see what stands behind the piece that can move",svar_matthot:"check the threat before you take a pawn",svar_instangd:"give the piece a way back",svar_jagar:"can a pawn chase the piece?",svar_hot:"check what your opponent can attack next",svar_fri:"count the passed pawn's steps",svar_evig:"shut out the checks when you're ahead",faller:"think one reply further",battre:"move the piece on the worst square",tapprockad:"castle before the center opens up",samma:"get everyone out before you move the same piece again",tidigdam:"knights and bishops before the queen",inget:"ask what the move does"};
// When the opponent made the mistake that decided it, and the player punished it.
const VANN={hanger:"keep looking for unguarded pieces",svar_gaffel:"keep looking for forks",svar_bindning:"keep looking for pins",slappermatt:"keep counting the checks",faller:"keep counting one move further",svar_dubbelhot:"keep looking for double threats",svar_avdrag:"keep looking for discovered attacks"};
export function lardom(P,me,avg=null){if(!me)return'';const tunga=['misstag','miss','blunder'],mina=P.filter(p=>p.farg==me&&tunga.includes(p.kat)),A=avg!=null?P[avg]:null,bra_=['bast','utmarkt','stark','briljant','bra'],rad_=t=>`Takeaway: ${t}${/\?$/.test(t)?'':'.'}`;
 if(A&&A.farg!=me&&P[avg+1]&&bra_.includes(P[avg+1].kat)&&VANN[A.nycklar?.[0]])return rad_(VANN[A.nycklar[0]]);
 const p=A?.farg==me&&tunga.includes(A.kat)?A:mina.slice().sort((a,b)=>b.tapp-a.tapp)[0];
 if(p){const k=p.nycklar?.[0]||'inget',fore=P[p.i-1];let u=p.under;if(k=='missat'&&u=='slag')u=p.c.stod&&p.tar&&angripare(p.c.T,kung(p.c.T,me),p.c.han).includes(p.tar.s)?'schack':fore?.under=='linje'?'linje':p.tar&&fore?.c.t==p.tar.s?'nyss':'slag';
  return rad_(LARDOM[k+'.'+u]||LARDOM[k]||LARDOM[grund(k)]||LARDOM.inget)}
 return P.some(p=>p.ptapp==null&&p.kat=='bra')?'':P.length>=30?'No big mistakes from you.':''}

// At most 20 words on one move, the text and the small talk together.
const ORD=t=>(t||'').split(/\s+/).filter(Boolean).length;
export function prata(P,{me=null,klockor=null,vant=null}={}){if(P.length<4)return;const sagt=new Set,frö=[...P.at(-1).fen].reduce((a,x)=>(a*31+x.charCodeAt())%9973,7),vrid=a=>a.map((_,i)=>a[(i+frö)%a.length]),har=k=>sagt.has(k),D=f=>f==me,sek=n=>n<60?Math.round(n)==1?'one second':`${tal(Math.round(n))} seconds`:Math.round(n/60)==1?'a minute':`${tal(Math.round(n/60))} minutes`;
 // The clock: without an increment, the difference between two moves is what the move cost. If the clock ever goes up there is an increment, and then nothing is said about thinking time.
 const tid=i=>klockor&&i>1&&klockor[i-2]!=null&&klockor[i]!=null?klockor[i-2]-klockor[i]:null,jamn=klockor&&!P.some((p,i)=>tid(i)<0);
 // Which piece has moved how many times while the game is in the opening.
 const id=new Map,flytt=new Map;let sist=-5,rad_=0,sparat=0;
 for(const[i,p]of P.entries()){const c=p.c,{T,B,f,t,pj,jag,han,M,O}=c,du=D(jag),K=[],L=(v,k,...s)=>{const x=vrid(s.flat()).find(x=>x&&ORD(p.text)+ORD(x)<=20&&!har(x));if(x&&!har('k:'+k))K.push({v,k,s:x})},lika=k=>K.push(k),nr=c.dragnr;
  const namn=id.get(f)||jag+f;id.delete(f);id.set(t,namn);const ng=(flytt.get(namn)||0)+1;flytt.set(namn,ng);
  const fel=['misstag','miss','blunder'].includes(p.kat),bra_=['bast','utmarkt','briljant','stark','bok'].includes(p.kat);if(du)rad_=bra_?rad_+1:0;
  if(p.heter&&IDE[p.heter])L(95,'ide',IDE[p.heter]);
  // the time
  const s=jamn?tid(i):null;
  if(s!=null&&du&&fel&&s<=5&&klockor[i]>30)L(92,'fort',`You spent ${sek(Math.max(1,s))} on that. You had time.`);
  if(s!=null&&du&&s>=40&&p.kat=='bast'&&!har('k:lang'))L(80,'lang',`You thought for ${sek(s)}, and it was worth it.`);
  if(klockor?.[i]!=null&&i>1){const a=klockor[i],b=klockor[i-1];if(a<=30&&a>0&&du)L(78,'ont',`${stor(sek(a))} left. Play easy moves now.`);
   if(b!=null&&du&&a>=60&&a-b>=60&&b<a/2)L(62,'forsprang',`You have twice as much time left. Use it.`);
   if(b!=null&&du&&b>=60&&b-a>=60&&a<b/2)L(62,'efter',`Your opponent has twice as much time left.`)}
  // the game turned here
  if(vant===i&&i>8)L(88,'vant',`This is where the game turned.`);
  // the habit behind the mistake
  if(du&&fel&&p.nycklar?.[0])L(86,'v:'+grund(p.nycklar[0]),VANA[grund(p.nycklar[0])]||[]);
  if(me&&!du&&['misstag','blunder'].includes(p.kat)&&!p.slut&&!sagtRedan.test(p.text||''))L(70,'chans'+(i>40?2:1),i>40?['Another gap. Do you see it?']:['You have a chance here. Do you see it?','What did your opponent forget?']);
  // the opening
  const lattaHemma=(X,s)=>lista(X,s).filter(q=>/[nb]/.test(X[q].t)&&rad(q,s)==1&&(X[q].t=='n'?[1,6]:[2,5]).includes(q&7)).length;
  if(nr<=12&&ng==3&&/[nbq]/.test(pj)&&!c.fang)L(76,'tredje'+jag,`Third time that ${{n:'knight',b:'bishop',q:'queen'}[pj]} moves.`);
  if(nr>=8&&nr<=12&&du){const a=4-lattaHemma(B,jag),b=4-lattaHemma(B,han),A=lista(B,jag,'n').length+lista(B,jag,'b').length,A2=lista(B,han,'n').length+lista(B,han,'b').length;if(A==4&&A2==4&&a-b>=2)L(64,'ute',`You have more pieces out. Get going now.`);if(A==4&&A2==4&&b-a>=2)L(66,'inne',`Your opponent has more pieces out. Get yours out first.`)}
  const km=kung(B,jag),kh=kung(B,han),rok=c.A.rok,kanJag=(jag=='w'?/[KQ]/:/[kq]/).test(rok)&&pj!='k',kanHan=(han=='w'?/[KQ]/:/[kq]/).test(rok);
  if(du&&nr>=10&&nr<=20&&kanJag&&(km&7)==4&&!c.slutsp)L(68,'mitten',`Your king is still in the middle. Castle soon.`);
  if(du&&nr>=10&&nr<=22&&(kh&7)==4&&rad(kh,han)==1&&!c.slutsp&&linje(B,4,jag)=='öppna')L(67,'mittenhan',`Your opponent's king is in the middle. Rooks to the e-file!`);
  if(nr==10&&!P.slice(0,i+1).some(x=>['misstag','miss','blunder'].includes(x.kat)))L(58,'lugnt','Ten moves without a big mistake. Nice.');
  // the state of the board
  const m=me?mat(B,me):0,mf=me?mat(T,me):0,ld=lista(B,'w','q').length+lista(B,'b','q').length,lf=lista(T,'w','q').length+lista(T,'b','q').length;
  if(lf==1&&ld==0&&P[i-1]&&lista(P[i-1].c.T,'w','q').length+lista(P[i-1].c.T,'b','q').length==2&&!slutspel(B))L(63,'damer',['No queens left. So the king can come out.']);
  if(slutspel(B)&&!slutspel(T)&&i>20)L(77,'slut',['Endgame. Bring up the king.','Endgame. Which pawn can break free?']);
  if(du&&m>=3&&!c.slutsp&&!hotade(B,han).length)L(60,'leder',['You\'re ahead. Trade pieces, keep the pawns.','You\'re ahead. Keep it simple.']);
  if(du&&m<=-3&&!c.slutsp)L(59,'under',['You\'re behind. Don\'t trade.','You\'re behind. Threaten something every move.']);
  if(me&&c.slutsp&&du&&m>=4&&lista(B,han).length<=3)L(61,'mattnu','Box in the king, and watch out for stalemate.');
  if(du){const oppen=[0,1,2,3,4,5,6,7].filter(x=>linje(B,x,jag)=='öppna'),torn=[...lista(B,'w','r'),...lista(B,'b','r')],tom=oppen.filter(x=>!torn.some(q=>(q&7)==x));if(tom.length&&lista(B,jag,'r').length&&nr>=10&&!c.slutsp)L(48,'linje',`The ${'abcdefgh'[tom[0]]}-file is open. Take it with a rook.`);
   const fb=lista(B,jag,'p').find(q=>fri(B,q,jag)&&rad(q,jag)>=5);if(fb!=null&&pj!='p')L(c.slutsp?57:47,'fri',`You have a passed pawn on ${RUTA[fb]}.${lista(B,jag,'r').length?' Put a rook behind it.':''}`);
   const hf=lista(B,han,'p').find(q=>fri(B,q,han)&&rad(q,han)>=5);if(hf!=null)L(c.slutsp?56:46,'frihan',`Keep an eye on the passed pawn on ${RUTA[hf]}.`);
   const mur=[-1,0,1].map(d=>km+fram(jag)+d).filter(q=>q>=0&&q<64&&Math.abs((q&7)-(km&7))<=1);if(!c.slutsp&&nr>=12&&rad(km,jag)==1&&(km&7)!=4&&mur.every(q=>B[q]?.c==jag&&B[q].t=='p')&&(lista(B,han,'r').length)&&oppen.length)L(50,'lucka','Your king is boxed in. Give it a way out.');
   if(lista(B,jag,'b').length==2&&lista(B,han,'b').length<2&&nr>=10&&lista(B,'w','p').length+lista(B,'b','p').length<=13)L(45,'par','You still have both bishops. So you want it open.');
   if(rad_>=6)L(52+Math.min(6,rad_-6),'rad',`${stor(tal(rad_))} good moves in a row. Keep it up.`);
   if(!c.slutsp&&nr>=7)L(30,'trangst',['What did your opponent want with that move?','Found a good move? Look for a better one.','What\'s the worst thing your opponent could do now?']);
   if(c.slutsp)L(31,'kung',['In an endgame the king goes out to fight.'])
   if(i<12)L(40,'start',nr<=3?['Take the center, pieces out, castle.','Knights and bishops first, then castle.']:[])}
  else if(me&&!fel&&!c.slut&&nr>=6&&!sagtRedan.test(p.text||''))L(29,'tur'+(i>50?2:1),i>50?['Which checks do you have here?','Pick a move yourself here.']:/threat|attack|chas|pressure|can take|check/i.test(p.text||'')?['What would you have played here?']:['What would you have played here?','What does your opponent want with this?']);
  // How often: preferably five to eight moves apart, an important tip may come after three.
  const matt=p.efter?.mate!=null,x=K.filter(x=>!matt||x.v>=69).sort((a,b)=>b.v-a.v)[0],gap=i-sist;if(x&&(gap>=8||gap>=5&&x.v>=45||gap>=3&&x.v>=76)){p.prat=x.s;sagt.add(x.s);sagt.add('k:'+x.k);sist=i}}}
