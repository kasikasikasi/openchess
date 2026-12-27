// The mind of the game review: accuracy, grades, game rating, marks per phase, the story and what the coach says about every move.
// A pure module: touches neither window, document nor the network when imported. Runs in the browser, in Node and in a Worker.
//
// bygg({fen0, drag:[lan], varden:[[{cp,mate,pv:[lan]}, …]], rating:{w,b}, me:'w'|'b'|null, bok:Map|null, resultat:'1-0'|'0-1'|'1/2-1/2'|'*', slut, klockor:[seconds left after each move]|null})
//   varden[i] is the position before move i (one or two lines, cp and mate seen from White), varden[drag.length] is the final position.
//   me is the player's color: those moves are told to "you". slut is one of the SLUT words below, or empty if it isn't known.
// → {drag:[{i, san, lan, farg, fen, fore, kat, tapp, varde:{cp,mate}, text, rubrik, pilar, rutor, bast:{lan,san,pv,text,pilar,rutor,varde}, klocka, vikt, prat}],
//    precision:{w,b}, partirating:{w,b}, antal:{w:{},b:{}}, delar:{oppning,taktik,strategi,slutspel → {w,b}}, oppning, berattelse, viktiga:[i]}
//   fen is after the move, fore is before. tapp is expected points lost, 0 to 100. rubrik is the headline.
//   text is the coach's sentence about the move (at most 110 characters, never the same two in one game). prat is a tip or an observation on about every seventh move, otherwise null.
//   berattelse is one to four sentences: how the game went, the move to remember, the habit to take with you.
//   pilar: "e2f3" is the idea (brown), "e2f3!" is the threat (red). rutor: squares to mark. viktiga: the moves the coach stops at.
// The words come from skal.js (the reasons for each move) and prat.js (the tips).
// KAT = {key:{name, phrase}}, ORDNING = the keys in table order, ALLTID = the ones always shown in the table.
// PREC comes from fitting against accuracy figures in real games. GRANS and the game rating are set by hand.
import {Chess} from './chess.js';
import {las,lage,bra,fel,offret,reserv,slapper,valj,iOrd,slag,lagliga,slutspel,ENDA,HOLL,KNEPIG,V,BEST,RUTA,tal} from './skal.js';
import {prata,lardom,grund} from './prat.js';

export const KAT={briljant:{namn:'Brilliant',mening:'is brilliant'},stark:{namn:'Great',mening:'is a great move'},klurig:{namn:'Tricky',mening:'is tricky'},bast:{namn:'Best',mening:'is best'},utmarkt:{namn:'Excellent',mening:'is excellent'},bra:{namn:'Good',mening:'is good'},bok:{namn:'Book',mening:'is a book move'},tvingat:{namn:'Forced',mening:'is forced'},slarvigt:{namn:'Inaccuracy',mening:'is an inaccuracy'},misstag:{namn:'Mistake',mening:'is a mistake'},miss:{namn:'Miss',mening:'is a miss'},blunder:{namn:'Blunder',mening:'is a blunder'}};
export const ORDNING=Object.keys(KAT),ALLTID=['briljant','stark','klurig','bast','misstag','miss','blunder'],DALIGA=['slarvigt','misstag','miss','blunder'];
// How a game can end: mate, resigned, on time, abandoned, stalemate, repetition, too few pieces, agreed, fifty moves, on time against too few pieces. Stored and compared, never shown.
export const SLUT=['matt','uppgivet','på tid','lämnade','patt','upprepning','för få pjäser','överens','femtio drag','på tid mot för få pjäser'];

/* ---------- the opening book ---------- */
// A position as a short key, so that the opening is recognized even when the moves came in another order.
export const nyckel=fen=>{let h=5381n;for(const c of fen.split(' ').slice(0,3).join(' '))h=(h*33n+BigInt(c.charCodeAt()))&0xffffffffffn;return h.toString(36)};
export const tolkaNamn=t=>new Map(t.trim().split('\n').slice(1).map(l=>{const i=l.indexOf(',');return[l.slice(0,i),l.slice(i+1)]}));
let N=null;export const namn=()=>N??=fetch('oppningsnamn.csv').then(r=>r.text()).then(tolkaNamn).catch(()=>{N=null;return new Map}),bok=namn;

/* ---------- the numbers ---------- */
export const PREC={k:.00276,q:4.28,B:3.28,c:5},GRANS={utmarkt:.025,bra:.055,slarvigt:.1,misstag:.2,tung:.3};
// Expected points, 0 to 1, for the side that moves. With a higher rating the same advantage turns into a win more often.
const kurva=r=>Math.max(.0033,Math.min(.0048,.0028+(r||900)*1e-6));
const poang=(v,k)=>v.mate!=null?(v.mate>0?1:0):1/(1+Math.exp(-k*v.cp));
const sett=(v,farg)=>{if(!v)return null;const s=farg=='w'?1:-1;return{cp:s*v.cp||0,mate:v.mate==null?null:v.mate===0?(s*v.cp>0?.5:-.5):s*v.mate}}; // mate on the board counts as a half
// Accuracy from the losses: every move gives exp(-q·loss), book and forced moves don't count, five free moves in the pot soften short games.
export function precision(tapp){if(!tapp.length)return null;const{q,B,c}=PREC,s=tapp.reduce((a,t)=>a+Math.exp(-q*t),0);return Math.round(1000*Math.pow((s+c)/(tapp.length+c),B))/10}
// What the move lost. If it was the engine's own move it is zero, even if the next position came out a little different.
const tappat=(p,k)=>p.b?0:Math.max(0,Math.min(poang(p.fore,k)-poang(p.efter,k),p.andra?poang(p.fore,k)-poang(p.alt,k):1));

/* ---------- the grades ---------- */
const V0=t=>V[t]||0;
function marke(p,q){const{fore:f,efter:e}=p,e0=poang(f,p.k),e1=poang(e,p.k),a=p.alt?poang(p.alt,p.k):null,t=p.tapp;
 if(p.slut=='matt')return'bast';
 if(p.nl==1)return'tvingat';
 // A mate that was there and got lost, or moved much further away.
 if(f.mate>0){const kvar=e.mate>0;if(f.mate<=4&&!(kvar&&e.mate<f.mate+2)||!kvar&&e1<.9)return e1>=.3?'miss':'blunder';if(kvar)return p.b||e.mate<=f.mate?'bast':'utmarkt'}
 if(f.mate<0&&!p.b)return e.mate<0&&-e.mate<-f.mate-1?'bra':'utmarkt';
 if(p.bok)return'bok';
 // The other side gave something away and it wasn't punished.
 if(q&&['misstag','blunder','miss'].includes(q.kat)&&t>=GRANS.slarvigt-.001&&e1>=.35)return'miss';
 if(t<=GRANS.utmarkt){
  if(offrar(p)&&e1>=.45-(p.b?.02:0)&&(a==null||a<vunnet(p.rating))&&e0<.985)return'briljant';
  if(p.b&&a!=null&&!p.stod&&!p.tillbaka&&!p.gratis){const d=e0-a,flyr=p.c.mot0.some(x=>x.s==p.c.f&&x.v>=2);
   // Saving an attacked piece, or striking when it is already won, is only best.
   if(d>=.15&&e1>=.42&&e0<.86&&!flyr&&(a<.4&&e1>=.42||a<.65&&e1>=.72||d>=.3))return'stark';
   if(p.svarA!=null&&!p.fang&&!p.sch&&p.udda&&e1>.3&&e1<.8&&p.svarA<=-.2)return'klurig'}}
 return p.b||t<=.004?'bast':t<=GRANS.utmarkt?'utmarkt':t<=GRANS.bra?'bra':t<=GRANS.slarvigt?'slarvigt':t<=GRANS.misstag||t<=GRANS.tung&&!tappar(p)?'misstag':'blunder'}
// A blunder costs something: a piece or more within a few moves, or nearly the whole game. Otherwise it is a mistake.
const vikten=(c,f)=>c.board().flat().reduce((s,p)=>s+(p?(p.color==f?1:-1)*V0(p.type):0),0);
function tappar(p){const c=new Chess(p.fore0),a=vikten(c,p.farg);for(const u of[p.lan,...p.svar.slice(0,6)]){try{c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}catch{break}}return vikten(c,p.farg)-a<=-2}
// How won it may already be without the sacrifice. More generous for lower ratings.
const vunnet=r=>Math.max(.8,Math.min(.97,1.02-(r||900)*8e-5));
// A sacrifice: the other side can take the piece and get more than you got. A piece that was lost anyway doesn't count.
function offrar(p){const c=p.c;if(!/[nbrq]/.test(c.pj)||c.lan[4])return false;const kostar=slag(c.B,c.t,c.han)-V0(c.fang);return kostar>=2&&!c.mot0.some(x=>x.s==c.f&&x.v>=kostar)}

/* ---------- the whole game ---------- */
// Every move with values, loss and grade, before anything is said.
export function rakna({fen0,drag,varden,rating={},me=null,bok=null}){
 const c=new Chess(fen0||undefined),start=c.fen(),P=[],ratt=start.startsWith('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq'),rockat={w:null,b:null},sedda=new Map([[nyckel(start),1]]);let iBok=ratt,oppning='';
 for(const[i,lan]of drag.entries()){const fore=c.fen(),farg=c.turn();let m;try{m=c.move({from:lan.slice(0,2),to:lan.slice(2,4),promotion:lan[4]})}catch{break}
  const fen=c.fen(),n=nyckel(fen),upp=(sedda.get(n)||0)+1;sedda.set(n,upp);
  const A=varden[i]||[],E=varden[i+1]||[],sist=c.isCheckmate()?'matt':c.isStalemate()?'patt':i==drag.length-1&&upp>=3||c.isInsufficientMaterial()?'remi':null;
  const L=A[0]||{cp:0,mate:null,pv:[]},Lb=A[1],ef=sist=='matt'?{cp:farg=='w'?1e4:-1e4,mate:0,pv:[]}:sist?{cp:0,mate:null,pv:[]}:E[0]||L;
  const r=rating?.[farg],k=kurva(r),p={i,m,lan,farg,fore0:fore,fen,slut:sist,remi:sist=='remi'?(upp>=3?'upprepning':'material'):null,fore:sett(L,farg),efter:sett(ef,farg),alt:sett(Lb,farg),varde:{cp:ef.cp,mate:ef.mate??null},L,b:L.pv?.[0]==lan,andra:Lb?.pv?.[0]==lan,svar:sist?[]:ef.pv||[],svarLinjer:sist?[]:E,rating:r,k};
  p.c=lage({fen:fore,lan,me,halv:i+1,forra:P[i-1]?{lan:P[i-1].lan,fang:P[i-1].m.captured||null}:null,fore:p.fore,efter:p.efter,svar:p.svar,rockat:{...rockat},slut:sist,remi:p.remi,upp});
  p.nl=p.c.nl;p.tapp=p.nl==1?0:tappat(p,k);p.ptapp=p.nl==1?null:tappat(p,PREC.k);
  p.sch=p.c.sch;p.stod=p.c.stod&&p.nl<=3;p.fang=p.c.fang;p.tillbaka=!!(p.fang&&P[i-1]?.m.captured&&P[i-1].m.to==m.to);p.gratis=!!(p.fang&&V0(p.fang)-slag(p.c.B,p.c.t,p.c.han)>=2);
  // An odd move: a bishop or knight back toward home, or a piece or pawn onto a square where it can be taken.
  if(p.b){const s0=p.svarLinjer[0],s1=p.svarLinjer[1],h=farg=='w'?'b':'w';if(s0&&s1){p.svarA=poang(sett(s1,h),k)-poang(sett(s0,h),k);const u=s0.pv?.[0]||'',tar=u&&p.c.B[(u.charCodeAt(2)-97)+8*(u.charCodeAt(3)-49)];p.udda=!tar&&(slag(p.c.B,p.c.t,p.c.han)>0||'nb'.includes(m.piece)&&(farg=='w'?m.to[1]<m.from[1]:m.to[1]>m.from[1]))}}
  // The book: known positions, and the first three moves each as long as they lose nothing.
  const kand=bok?.get(n);if(kand)oppning=p.namn=kand;iBok=iBok&&p.tapp<=GRANS.slarvigt&&(kand!=null||i<6&&p.tapp<=GRANS.bra);p.bok=iBok;
  if(m.flags.includes('k'))rockat[farg]='k';if(m.flags.includes('q'))rockat[farg]='q';
 // Without the engine's line before or after the move it can't be judged: then it is just good, and doesn't count toward accuracy.
  if(!A[0]||!sist&&!E[0]){p.tapp=0;p.ptapp=null;p.kat=p.slut=='matt'?'bast':p.nl==1?'tvingat':p.bok?'bok':'bra'}else p.kat=marke(p,P[i-1]);P.push(p)}
 return{P,oppning}}
export function bygg(inn){
 const{me=null,resultat='*',slut='',klockor=null,rating={}}=inn,{P,oppning}=rakna(inn);
 const fam=svenskOppning(oppning).split(',')[0],forsta=P.find(p=>p.namn&&svenskOppning(p.namn).split(',')[0]==fam&&p.bok);if(forsta&&fam)forsta.heter=fam;
 texter(P,me);
 const vant=vandpunkt(P,resultat);prata(P,{me,klockor,vant});
 const av=f=>P.filter(p=>p.farg==f),prec=f=>precision(av(f).filter(p=>p.ptapp!=null&&p.kat!='bok').map(p=>p.ptapp))??(av(f).some(p=>p.kat=='bok'||p.kat=='tvingat')&&!av(f).some(p=>p.ptapp==null&&p.kat=='bra')?100:null),antal=f=>Object.fromEntries(ORDNING.map(k=>[k,av(f).filter(p=>p.kat==k).length]));
 // facit is chess.com's own accuracy, when the game has been reviewed there. Then that is what counts.
 const F=inn.facit,pr=F?.w!=null&&F?.b!=null?{w:F.w,b:F.b}:{w:prec('w'),b:prec('b')},ut={drag:P.map((p,i)=>({i,san:p.m.san,lan:p.lan,farg:p.farg,fen:p.fen,fore:p.fore0,kat:p.kat,tapp:Math.round(p.tapp*1000)/10,varde:p.varde,text:p.text,prat:p.prat||null,rubrik:`${svensk(p.m.san)} ${KAT[p.kat].mening}`,pilar:p.pilar,rutor:p.rutor,bast:p.bast,klocka:klockor?.[i]??null,vikt:vikt(p)})),
  precision:pr,partirating:{w:partirating(av('w'),pr.w,rating?.w),b:partirating(av('b'),pr.b,rating?.b)},antal:{w:antal('w'),b:antal('b')},delar:delar(P),oppning:svenskOppning(oppning),berattelse:(b=>[b,...mer(P,me,vant!=null&&b.includes(`on move ${Math.floor(vant/2)+1}`)?vant:null,vant)].filter(Boolean).join(' '))(berattelse(P,{me,resultat,slut})),viktiga:[]};
 // vanor: what the player's heavy mistakes came from, {key: count}. The tip in the list and the profile use them.
 ut.vanor={};if(me)for(const p of P)if(p.farg==me&&['misstag','miss','blunder'].includes(p.kat)){const k=grund(p.nycklar?.[0]);if(k)ut.vanor[k]=(ut.vanor[k]||0)+1}
 ut.viktiga=ut.drag.filter(d=>d.vikt>=.3&&(!me||d.farg==me||d.vikt>=.5)).sort((a,b)=>b.vikt-a.vikt).slice(0,12).map(d=>d.i).sort((a,b)=>a-b);
 return ut}
export const svensk=s=>s;
const vikt=p=>Math.round(100*Math.min(1,({briljant:.9,stark:.6,klurig:.5,misstag:.45,miss:.6,blunder:.7,slarvigt:.12}[p.kat]||0)+(DALIGA.includes(p.kat)?p.tapp*.6:0)))/100;

/* ---------- the sentences ---------- */
// Perpetual check: the game ended by repetition, and from some move on the same side gave check every time. {av: the color, i: the first check, rutor}
function evigSchack(P){const n=P.length-1,s=P[n];if(s?.remi!='upprepning'||!s.sch)return null;let i=n;while(i>1&&P[i-2].sch&&P[i-2].c.pj==s.c.pj)i-=2;const rutor=[...new Set(P.filter((p,j)=>j>=i&&(j-i)%2==0).map(p=>p.m.to))];return n-i>=4&&rutor.length==2?{av:s.farg,i,rutor}:null}
function texter(P,me){const anv=new Map,anvB=new Map,ev=evigSchack(P);
 for(const[i,p]of P.entries()){const c=p.c,bl=p.L.pv?.[0];c.kat=p.kat;if(ev&&i>=ev.i-1)c.evig={av:ev.av,rutor:ev.rutor,forst:i==ev.i,nr:(i-ev.i>>1)+1,fore:i==ev.i-1};let b=null,s=null;
  // the only square that held, when the king was in check
  c.enda=!!(p.b&&p.alt&&p.nl>1&&poang(p.fore,p.k)-poang(p.alt,p.k)>=.16);
  if(bl&&!p.b){try{b=lage({fen:p.fore0,lan:bl,me,halv:i+1,forra:c.forra,fore:p.fore,efter:p.fore,svar:p.L.pv.slice(1),rockat:c.rockat,nl:p.nl});b.kat='bast'}catch{b=null}}
  if(p.svar[0]&&!p.slut){const han=p.farg=='w'?'b':'w',sv=sett(p.varde,han);try{s=lage({fen:p.fen,lan:p.svar[0],me,halv:i+2,forra:{lan:p.lan,fang:p.m.captured||null},fore:sv,efter:sv,svar:p.svar.slice(1),rockat:c.rockat})}catch{s=null}}
  let v;
  if(DALIGA.includes(p.kat))v=valj(fel(c,s,b),anv);
  else{const skal=[...bra(c),...reserv(c),...(p.kat=='bok'||p.kat=='tvingat'||p.kat=='briljant'?[]:slapper(c,s))];let forst='';
   if(p.kat=='briljant'){const med=P[i+1],rader=[...p.svarLinjer.map(l=>l.pv)].filter(l=>l?.[0]?.slice(2,4)==p.m.to),tog=med&&med.m.to==p.m.to&&P[i+2]?[med.lan,...(P[i+2].L.pv||[])]:null;skal.push(...offret(c,rader.find(l=>l[1])||tog))}
   if(p.kat=='stark'||p.kat=='klurig'){const holl=p.alt&&poang(p.alt,p.k)<.4&&poang(p.efter,p.k)>=.42,f=(p.kat=='klurig'?KNEPIG:holl?[...HOLL,...ENDA]:ENDA).find(x=>!anv.has('='+x));if(f&&!p.slut){anv.set('='+f,1);forst=f+' '}}
   v=valj(skal,anv,{forst,ensam:!!p.heter,c});if(p.heter){const t=` This opening is the ${p.heter}.`;if(v.text.length+t.length<=110)v.text+=t}}
  p.text=v.text;p.pilar=v.pilar;p.rutor=v.rutor;p.nycklar=v.nycklar;p.under=v.under;p.tar=b?.fang?{t:b.fang,s:b.fr}:null;p.mister=s?.fang?{t:s.fang,s:s.fr}:null;p.gaffel=b?RUTA[b.t]:null;
  // The best move, which the coach shows when you press Best.
  if(p.b||!b)p.bast={lan:p.lan,san:p.m.san,pv:p.L.pv||[],text:p.text,pilar:p.pilar,rutor:p.rutor,varde:{cp:p.L.cp,mate:p.L.mate??null}};
  else{const w=valj([...bra(b),...reserv(b)],anvB,{c:b});let san='';try{san=new Chess(p.fore0).move({from:bl.slice(0,2),to:bl.slice(2,4),promotion:bl[4]}).san}catch{}p.bast={lan:bl,san,pv:p.L.pv,text:w.text,pilar:w.pilar,rutor:w.rutor,varde:{cp:p.L.cp,mate:p.L.mate??null}}}}}

/* ---------- game rating and phases ---------- */
// How strongly the player played this very game. The moves while the game hung in the balance say the most, because in a decided position almost everything is "right".
const medel=(a,f)=>a.reduce((s,x)=>s+f(x),0)/a.length;
export function partirating(p,prec,rating){if(!p.length||prec==null)return null;const r=rating||900,vag=p.filter(x=>x.ptapp!=null&&x.kat!='bok'),kamp=vag.filter(x=>{const e=poang(x.fore,PREC.k);return e>.15&&e<.85}),n=t=>p.filter(x=>x.kat==t).length;
 // The average for a player rated 860 is 72 in accuracy, and 66 while the game hangs in the balance.
 const lut=(r-860)*.016,k=kamp.length>2?precision(kamp.map(x=>x.ptapp)):prec-6,grepp=medel(p,x=>poang(x.efter,PREC.k))-.5;
 const u=r+16*(k-66-lut)+6*(prec-72-lut)+1200*grepp-2600*Math.min(0,grepp)**2+60*Math.min(3,n('briljant'))+25*Math.min(3,n('stark'))-25*(n('blunder')-1.2)-15*(n('misstag')-1.4)-40*(n('miss')-.8);
 return Math.max(100,Math.min(2800,Math.round(u/50)*50))}
const DELG=[[88,'bast'],[78,'utmarkt'],[66,'bra'],[56,'slarvigt'],[45,'misstag'],[-1,'blunder']];
function delar(P){let slutFran=P.findIndex(p=>slutspel(p.c.T)&&p.i>=16);if(slutFran<0)slutFran=1e9;const oppTill=Math.min(20,slutFran);
 const taktisk=p=>p.fang||p.sch||p.c.stod||(p.L.pv?.[0]&&tarDrag(p))||p.alt&&poang(p.fore,p.k)-poang(p.alt,p.k)>=.1;
 const V_={oppning:p=>p.i<oppTill,taktik:p=>p.i>=6&&p.i<slutFran&&taktisk(p),strategi:p=>p.i>=6&&p.i<slutFran&&!taktisk(p),slutspel:p=>p.i>=slutFran},min={oppning:3,taktik:3,strategi:3,slutspel:4};
 return Object.fromEntries(Object.entries(V_).map(([k,f])=>[k,Object.fromEntries(['w','b'].map(s=>{const a=P.filter(p=>p.farg==s&&f(p)),r=a.filter(p=>p.ptapp!=null);if(a.length<min[k]||!r.length)return[s,null];const x=precision(r.map(p=>p.kat=='bok'?0:p.ptapp));return[s,DELG.find(([g])=>x>=g)[1]]}))]))}
const tarDrag=p=>{const u=p.L.pv[0];return!!p.c.T[(u.charCodeAt(2)-97)+8*(u.charCodeAt(3)-49)]};

/* ---------- the story ---------- */
const och=a=>a.length<3?a.join(' and '):a.slice(0,-1).join(', ')+', and '+a.at(-1);
const hurSlutade=s=>{s=String(s||'').toLowerCase();return/tid/.test(s)&&/pjäs|material/.test(s)?'tidremi':/patt/.test(s)?'patt':/matt/.test(s)?'matt':/tid/.test(s)?'tid':/upprep/.test(s)?'upprepning':/pjäs|material/.test(s)?'material':/överens/.test(s)?'overens':/femtio|50/.test(s)?'femtio':/uppg|gav upp|gett upp/.test(s)?'uppgivet':/lämn|överg/.test(s)?'lamnade':''};
// The move that decided it: the last mistake that handed the game to the winner. In a draw, the costliest mistake in a game where someone was winning.
function vandpunkt(P,resultat){const vinst=resultat=='1-0'?'w':resultat=='0-1'?'b':null,n=P.length;if(!n)return null;
 if(!vinst){const f=P.filter(p=>p.tapp>=.25&&DALIGA.includes(p.kat)).sort((a,b)=>b.tapp-a.tapp)[0];return f?.i??null}
 const E=P.map(p=>poang(sett(p.varde,vinst),.0036));let i=n-1;while(i>0&&E[i-1]>=.68)i--;return DALIGA.includes(P[i].kat)&&P[i].farg!=vinst?i:null}
// "the bishop to g4" in the past tense after the one who moved: "played the bishop to g4", "took on e4 with the knight", "castled kingside".
const dat=o=>{const m=o.match(/^(the \S+) takes on (\S+)(.*)$/);return m?`took on ${m[2]} with ${m[1]}`:/^castling/.test(o)?`castled ${o.split(' ')[1]}`:`played ${o}`};
// Sentences two and three: the move to remember and what it cost, and what to take with you from the move that decided it.
function mer(P,me,vant,avg){if(!me)return[];const u=[],tog=p=>iOrd(p.c.T,p.lan,p.c.A.ep).replace(/^(the \S+) takes on (\S+)/,'taking on $2 with $1'),mina=P.filter(p=>p.farg==me),nr=p=>Math.floor(p.i/2)+1,fint=mina.find(p=>p.kat=='briljant'),dyr=mina.filter(p=>['misstag','miss','blunder'].includes(p.kat)&&p.tapp>=.12&&p.i!==vant).sort((a,b)=>b.tapp-a.tapp)[0],stark=mina.find(p=>p.kat=='stark');
 const kost=p=>{const k=p.nycklar?.[0];return p.slut=='patt'?'':k=='missat'&&p.under=='slag'&&p.tar&&p.tar.t!='p'?` instead of taking ${BEST[p.tar.t]} on ${RUTA[p.tar.s]}`:k=='missmatt'?`, when there was mate in ${tal(p.fore.mate)}`:k=='hanger'&&p.mister&&p.mister.t!='p'?`, which cost ${BEST[p.mister.t]}`:k=='slappermatt'?', which let the mate in':k=='svar_gaffel'?', right into a fork':k=='missat'&&p.under=='gaffel'&&p.gaffel?` instead of the fork on ${p.gaffel}`:''};
 if(fint)u.push(`Your finest moment was the sacrifice on move ${nr(fint)}, ${tog(fint)}.`);
 else if(dyr)u.push(`${vant!=null?'The costliest one besides that':'The costliest one'} was move ${nr(dyr)}, ${tog(dyr)}${kost(dyr)}.`);
 else if(stark)u.push(`The best one was move ${nr(stark)}, ${tog(stark)}. Nothing else there was really good.`);
 u.push(lardom(P,me,avg));return u}
// One sentence about how the game went, from the curve. Seen from the player, otherwise from the winner (White in a draw).
export function berattelse(P,{me=null,resultat='*',slut=''}){const vinst=resultat=='1-0'?'w':resultat=='0-1'?'b':null,jag=me||vinst||'w',J=me?'You':jag=='w'?'White':'Black',j=me?'you':J,W=me?'were':'was',ar=me?"you're":J+' is',x=me?'your opponent':jag=='w'?'Black':'White',X=x[0].toUpperCase()+x.slice(1),xs=x+"'s";
 const n=P.length,drag=Math.ceil(n/2),moves=drag==1?'one move':drag+' moves';if(!n)return'No moves were played.';
 const E=P.map(p=>{const v=sett(p.varde,jag),e=poang(v,.0036);return p.slut=='patt'||p.slut=='remi'?.5:e}),sist=P.at(-1),innan=n>1?E[n-2]:.5,mx=Math.max(...E.slice(0,-1),.5),mn=Math.min(...E.slice(0,-1),.5),nr=i=>Math.floor(i/2)+1;
 let hur=sist.slut=='matt'?'matt':sist.slut=='patt'?'patt':hurSlutade(slut);const vann=vinst==jag,remi=resultat=='1/2-1/2',e=remi&&sist.slut?innan:E[n-1];
 // The last move that shifted the game to the side that won, and who made it.
 const mot=vann?E:E.map(v=>1-v);let av=n-1;while(av>0&&mot[av-1]>=.68)av--;const A=P[av],fel=A&&DALIGA.includes(A.kat)&&A.farg!=(vann?jag:jag=='w'?'b':'w'),ord=A?dat(iOrd(A.c.T,A.lan,A.c.A.ep)):'';
 let byten=0,sida=0;for(const v of E){const s=v>=.7?1:v<=.3?-1:0;if(s&&s!=sida){if(sida)byten++;sida=s}}
 const jamnt=mx<.68&&mn>.32,matt=hur=='matt',ganger=byten==2?'twice':byten==3?'three times':'several times';
 // How things stood before the move that decided it, and the chances the other side gave away that were never taken: up at least 30 percent on the opponent's move, gone again on the next.
 const fore_=E.slice(0,av),lugnt=fore_.every(v=>v>.24&&v<.78),chans=P.flatMap((p,i)=>p.farg!=jag&&i>5&&E[i]>=.5&&E[i]-E[i-1]>=.3&&E[i+1]!=null&&E[i+1]<=.32?[i]:[]),holl=E.some((v,i)=>v>=.7&&E[i+1]>=.7&&E[i+2]>=.7),under=E.filter(v=>v<.32).length/n>.4&&!holl&&chans.length>0,ch=`${chans.length==1?'a chance':tal(chans.length)+' chances'} to turn it around`,chNr=`on move${chans.length>1?'s':''} ${och(chans.map(i=>nr(i+1)))}`,tills=lugnt?'Even until':'It was decided when';
 if(resultat=='*')return e>.7?`The game isn't over yet, but ${ar} better.`:e<.3?`The game isn't over yet, but ${ar} worse.`:"The game isn't over yet, and it's even.";
 if(remi){
  if(hur=='patt')return innan>.82?'A winning position that turned into stalemate.':innan<.18?`${J} ${W} losing but saved a draw with stalemate.`:'It ended in stalemate, in a position where both sides had chances.';
  const ev=evigSchack(P);if(ev&&ev.i>8){const f=E.slice(Math.max(0,ev.i-12),ev.i-1);if(ev.av==jag&&Math.min(...f)<.3)return`${J} ${W} behind but saved a draw with perpetual check from move ${nr(ev.i)}.`;if(ev.av!=jag&&Math.max(...f)>.7)return`${J} ${W} better, but ${x} saved a draw with perpetual check from move ${nr(ev.i)}.`;return`A draw by perpetual check from move ${nr(ev.i)}.`}
  if(hur=='upprepning')return e>.75?`${J} ${W} better, but the same position came up three times and it was a draw.`:e<.25?`${J} ${W} worse and saved a draw by repeating the position.`:'Even at the end, and the same position came up three times. A draw.';
  if(hur=='tidremi')return e>.75?`${J} ${W} winning, but time ran out and it was a draw.`:'Time ran out, but there were too few pieces left for mate. A draw.';
  if(hur=='material')return mx>.85?`${J} had a winning position, but in the end there were too few pieces left for mate.`:mn<.15?`${J} ${W} losing but traded down until nobody could give mate.`:'The pieces came off until nobody could give mate.';
  if(hur=='femtio')return'Fifty moves without a capture or a pawn move, and that makes it a draw.';
  if(hur=='overens')return e>.75?`${me?'You both':'They'} agreed to a draw, even though ${j} ${W} better.`:e<.25?`A draw by agreement, in a position where ${j} ${W} worse.`:'An even finish, and both sides settled for a draw.';
  return mx>.85&&mn<.15?'Both sides were winning at some point, but it ended in a draw.':mx>.85?`${J} ${W} winning but it ended in a draw.`:mn<.15?`${J} ${W} losing but saved a draw.`:jamnt?'Even all the way, and a draw in the end.':'A game that ended in a draw.'}
 if(vann){
  if(hur=='lamnade')return drag<=10?`${X} left the game after ${moves}.`:e<.35?`${J} ${W} worse, but ${x} left the game.`:fel&&av>=6?`${tills} ${x} ${ord} on move ${nr(av)}. In the end ${x} left the game.`:`${X} left the game, and ${j} got the win.`;
  if(hur=='tid')return e>.8?`${J} ${W} winning when ${xs} time ran out.`:e<.3?`${J} ${W} worse, but ${xs} time ran out first.`:`It was still even when ${xs} time ran out.`;
  if(hur=='uppgivet'&&e<.3)return`${X} resigned, even though ${j} ${W} worse.`;
  if(hur=='uppgivet'&&e<.65)return`${X} resigned in a position that was still fairly even.`;
  const s=matt?' and gave mate':hur=='uppgivet'?`, and ${x} resigned`:' and won';
  if(matt&&drag<=12)return`A quick win. ${J} gave mate on move ${drag}.`;
  if(mn<.18)return`${J} ${W} losing but turned it around${s}.`;
  if(byten>=2)return`The lead changed hands ${ganger}, but ${j} had it last${s}.`;
  if(fel&&av>=6)return`${tills} ${x} ${ord} on move ${nr(av)}. ${matt?`Then ${j} gave mate`:hur=='uppgivet'?`Then ${x} resigned`:`After that ${j} kept the lead`}.`;
  return av<20?`${J} took the lead early, never let it go${s[0]==','?s:','+s}.`:`${J} took the lead on move ${nr(av)}${s}.`}
 if(hur=='lamnade')return e>.65?`${J} ${W} better but left the game.`:`${J} left the game after ${moves}.`;
 if(hur=='tid')return e>.8?`${J} ${W} winning, but time ran out.`:e<.25&&under?`${J} ${W} behind when time ran out, but had ${ch}, ${chNr}.`:e<.25&&fel&&av>=6&&E[av-1]>=.7?(E[av-3]>=.7?`${J} ${W} winning until ${j} ${ord} on move ${nr(av)}, and then time ran out.`:`${J} had a chance on move ${nr(av)}, but ${W} behind when time ran out.`):e<.25?`${J} ${W} already behind when time ran out.`:mx>.88?`${J} had the win for a while, then it evened out and time ran out.`:'It was still even when time ran out.';
 if(hur=='uppgivet'&&e>.4)return`${J} resigned, but the position wasn't lost.`;
 const s=matt?' and got mated':hur=='uppgivet'?' and resigned':' and lost';
 if(matt&&drag<=12)return`A short game. ${J} got mated on move ${drag}.`;
 if(under)return`${J} ${W} behind most of the time, but got ${ch} ${chNr}.`;
 if(mx>.88)return`${J} had a winning position but let it slip${s}.`;
 if(byten>=2)return`The lead changed hands ${ganger}, but ${x} had it last.`;
 if(fel&&av>=6)return`${tills} ${j} ${ord} on move ${nr(av)}. After that ${matt?'it ended in mate':hur=='uppgivet'?`${j} resigned`:`${x} kept the lead`}.`;
 return av<20?`${X} took the lead early, and ${j} never caught up.`:`${X} took the lead on move ${nr(av)}, and that was enough.`}

/* ---------- the name of the opening ---------- */
// "Italian Game: Giuoco Pianissimo, Normal" becomes "Italian Game, Giuoco Pianissimo". A translation of the app can look up its own names here.
export function svenskOppning(n){if(!n)return'';const[fam,rest]=n.split(':').map(x=>x.trim()),v=(rest||'').split(',')[0].trim();return v?`${fam.split(',')[0]}, ${v}`:fam.split(',')[0]}

// The positions where the grade depends on how deep the engine sees: everything with a heavy grade, and what lies close to a border. The server works out just those deeper.
export function avgorande(g){const V=new Set;for(const d of g.drag){if(['bok','tvingat'].includes(d.kat))continue;const nara=d.tapp>.8&&[2,5,10,20].some(x=>Math.abs(d.tapp-x)<(x<5?1:x<10?2:4));if(nara||['misstag','miss','blunder','briljant','stark','klurig','slarvigt'].includes(d.kat)){V.add(d.i);V.add(d.i+1)}}return[...V].sort((a,b)=>a-b)}
