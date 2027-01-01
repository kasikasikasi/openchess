// The profile (#profil): the player's chess from all games on chess.com, Lichess or PlayStrategy. All stats are worked out here, on the phone, from historik.js.
import {ovningar,lyssna} from './ovning.js';
import {S,VAN} from './lager.js';import {AGARE,WEBB} from './agare.js';import {PLATS} from './kallor.js';
import {historik} from './historik.js';
import {topp,bubbla,esc} from './scen.js';
import {avatar} from './avatar.js';
import {byt} from './coach.js';
import {marke} from './marken.js';
import {ik} from './ikoner.js';
import {piece} from './board.js';
import {saga,tyst} from './rost.js';
import {spela as lat} from './ljud.js';

/* ---------- the link to the course ---------- */
// The lesson's id. Empty means no link. The mistakes have the same keys as in profil-fel.json, the openings the same names as in OPP.
const LEKTION={tvadrag:'gaffel',vinst:'schack-slag-hot',hangde:'losa-pjaser',byte:'rakna-byten',hot:'hans-hot',langre:'sakerhetskoll',matt:'svara-hot',missmatt:'matt-i-tva',kung:'kungens-bonder'};
// One lesson as White and one as Black for each family the course covers.
const OPPLEKTION={'Italian Game':{w:'italienska',b:'svart-italienskt'},'Ruy Lopez':{b:'svart-spanskt'},'Scotch Game':{b:'svart-skotskt'},'Three Knights Opening':{b:'svart-skotskt'},'Bishop\'s Opening':{b:'svart-tidigt'},'London System':{b:'mot-london'},'Queen\'s Gambit':{b:'mot-damgambit'},'Scandinavian Defense':{w:'mot-skandinaviskt'},'Caro-Kann Defense':{w:'mot-caro'},'Sicilian Defense':{w:'mot-sicilianskt'},'French Defense':{w:'mot-franskt'},'Philidor Defense':{w:'mot-philidor'},'Petrov\'s Defense':{w:'mot-petrov'}};
const FEL={tvadrag:'Walking into a fork or a two-mover',vinst:'Missing a chance to win a piece',hangde:'Hanging a piece',byte:'Bad trades',hot:'Not seeing the threat',langre:'Walking into a longer combination',matt:'Letting in mate',missmatt:'Missing mate',kung:'Opening up your own king'};

/* ---------- the openings in families ---------- */
// The first row that fits counts. The position is the one drawn on the small board.
const OPP=[
[/^(Giuoco|Italian|Evans)/,'Italian Game','r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R'],
[/^Ruy/,'Ruy Lopez','r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R'],
[/^Scandinavian/,'Scandinavian Defense','rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR'],
[/^Caro/,'Caro-Kann Defense','rnbqkbnr/pp1ppppp/2p5/8/4P3/8/PPPP1PPP/RNBQKBNR'],
[/^French/,'French Defense','rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR'],
[/Sicilian/,'Sicilian Defense','rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR'],
[/^Philidor/,'Philidor Defense','rnbqkbnr/ppp2ppp/3p4/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R'],
[/^Petrov/,'Petrov\'s Defense','rnbqkb1r/pppp1ppp/5n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R'],
[/^Pirc/,'Pirc Defense','rnbqkb1r/ppp1pppp/3p1n2/8/3PP3/8/PPP2PPP/RNBQKBNR'],
[/^Modern/,'Modern Defense','rnbqkbnr/pppppp1p/6p1/8/4P3/8/PPPP1PPP/RNBQKBNR'],
[/^Alekhine/,'Alekhine Defense','rnbqkb1r/pppppppp/5n2/8/4P3/8/PPPP1PPP/RNBQKBNR'],
[/^Nimzowitsch Defense/,'Nimzowitsch Defense','r1bqkbnr/pppppppp/2n5/8/4P3/8/PPPP1PPP/RNBQKBNR'],
[/^Owen/,'Owen Defense','rnbqkbnr/p1pppppp/1p6/8/4P3/8/PPPP1PPP/RNBQKBNR'],
[/^Scotch/,'Scotch Game','r1bqkbnr/pppp1ppp/2n5/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R'],
[/^Four Knights/,'Four Knights Game','r1bqkb1r/pppp1ppp/2n2n2/4p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R'],
[/^Three Knights/,'Three Knights Opening','r1bqkbnr/pppp1ppp/2n5/4p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R'],
[/^Vienna/,'Vienna Game','rnbqkbnr/pppp1ppp/8/4p3/4P3/2N5/PPPP1PPP/R1BQKBNR'],
[/^Bishops/,'Bishop\'s Opening','rnbqkbnr/pppp1ppp/8/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR'],
[/^Kings Gambit/,'King\'s Gambit','rnbqkbnr/pppp1ppp/8/4p3/4PP2/8/PPPP2PP/RNBQKBNR'],
[/^Center Game/,'Center Game','rnbqkbnr/pppp1ppp/8/4p3/3PP3/8/PPP2PPP/RNBQKBNR'],
[/^Danish/,'Danish Gambit','rnbqkbnr/pppp1ppp/8/8/3pP3/2P5/PP3PPP/RNBQKBNR'],
[/^Ponziani/,'Ponziani Opening','r1bqkbnr/pppp1ppp/2n5/4p3/4P3/2P2N2/PP1P1PPP/RNBQKB1R'],
[/^Kings Pawn/,'King\'s Pawn Game','rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR'],
[/^(Queens Pawn.*London|London)/,'London System','rnbqkbnr/ppp1pppp/8/3p4/3P1B2/8/PPP1PPPP/RN1QKBNR'],
[/^Queens Pawn/,'Queen\'s Pawn Game','rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR'],
[/^Queens Gambit/,'Queen\'s Gambit','rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR'],
[/^(Slav|Semi Slav)/,'Slav Defense','rnbqkbnr/pp2pppp/2p5/3p4/2PP4/8/PP2PPPP/RNBQKBNR'],
[/^Englund/,'Englund Gambit','rnbqkbnr/pppp1ppp/8/4p3/3P4/8/PPP1PPPP/RNBQKBNR'],
[/^Dutch/,'Dutch Defense','rnbqkbnr/ppppp1pp/8/5p2/3P4/8/PPP1PPPP/RNBQKBNR'],
[/^(Indian|Nimzo Indian|Old Indian|Kings Indian Def)/,'Indian Defense','rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR'],
[/^English/,'English Opening','rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR'],
[/^Reti/,'Réti Opening','rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R'],
[/^Nimzowitsch Larsen/,'Nimzo-Larsen Attack','rnbqkbnr/pppppppp/8/8/8/1P6/P1PPPPPP/RNBQKBNR'],
[/^Kings Indian Attack/,'King\'s Indian Attack','rnbqkbnr/ppp1pppp/8/3p4/8/5NP1/PPPPPP1P/RNBQKB1R'],
[/^Van t Kruijs/,'Van ’t Kruijs Opening','rnbqkbnr/pppppppp/8/8/8/4P3/PPPP1PPP/RNBQKBNR'],
[/^Van Geet/,'Van Geet Opening','rnbqkbnr/pppppppp/8/8/8/2N5/PPPPPPPP/R1BQKBNR'],
[/^Birds/,'Bird Opening','rnbqkbnr/pppppppp/8/8/5P2/8/PPPPP1PP/RNBQKBNR'],
[/^Kings Fianchetto/,'King\'s Fianchetto','rnbqkbnr/pppppppp/8/8/8/6P1/PPPPPP1P/RNBQKBNR'],
[/^Polish/,'Polish Opening','rnbqkbnr/pppppppp/8/8/1P6/8/P1PPPPPP/RNBQKBNR']];

/* ---------- small things ---------- */
let css=null;const stilmall=()=>css??=new Promise(r=>{const l=document.createElement('link');l.rel='stylesheet';l.href='profil.css';l.onload=l.onerror=()=>r();document.head.append(l)});
const NB='\u00a0',tusen=n=>String(n).replace(/\B(?=(\d{3})+$)/g,','),pro=x=>Math.round(x*100)+'%',komma=n=>n.toFixed(1);
const MAN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],LANG=['January','February','March','April','May','June','July','August','September','October','November','December'],VD=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],VDL=['Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays','Sundays'];
const tim=h=>`${h%12||12} ${h%24<12?'AM':'PM'}`,datum=x=>`${MAN[x.man-1]} ${x.dag}, ${x.ar}`,min=s=>`${Math.floor(s/60)}:${String(Math.round(s%60)).padStart(2,'0')}`;
const summa=(a,f)=>a.reduce((s,x)=>s+f(x),0),snitt=(a,f)=>summa(a,f)/(a.length||1),poang=a=>snitt(a,x=>x.r);
const grupp=(a,f)=>{const m=new Map;for(const x of a){const k=f(x);if(k!=null)(m.get(k)||m.set(k,[]).get(k)).push(x)}return m};
// How certain a difference between two piles is. Above 2 it is hardly chance.
const z=(a,b)=>a.length&&b.length?(poang(a)-poang(b))/Math.sqrt(.24*(1/a.length+1/b.length)):0;
const familj=o=>{const i=OPP.findIndex(x=>x[0].test(o));return i<0?null:i};
const forsta=i=>{const r=OPP[i][2].split('/')[4];let k=0,s='';for(const c of r){if(+c)k+=+c;else{if(c=='P')s+='abcdefgh'[k];k++}}return s.includes('e')?'e4':s.includes('d')?'d4':''};
const mini=(fen,svart)=>{let h='';fen.split('/').forEach((rad,r)=>{let f=0;for(const c of rad){if(+c){f+=+c;continue}h+=`<i style="left:${(svart?7-f:f)*12.5}%;top:${(svart?7-r:r)*12.5}%">${piece(c.toLowerCase(),c<'a'?'w':'b')}</i>`;f++}});return`<span class="mini">${h}</span>`};

/* ---------- the data ---------- */
let lager=null,FELDATA=null;
const svensk=new Intl.DateTimeFormat('en-GB',{year:'numeric',month:'numeric',day:'numeric',hour:'numeric',hourCycle:'h23',weekday:'short'});
async function hamta(){const[R,F]=await Promise.all([historik(),FELDATA||fetch('profil-fel.json').then(r=>r.ok?r.json():null).catch(()=>null)]);FELDATA=F;
 for(const x of R){const p=Object.fromEntries(svensk.formatToParts(new Date(x.t*1000)).map(a=>[a.type,a.value]));x.ar=+p.year;x.man=+p.month;x.dag=+p.day;x.h=+p.hour;x.vd=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(p.weekday);x.fam=familj(x.o)}
 return lager=R}

/* ---------- the selection ---------- */
// The mistakes are counted on games from all time, so they only show when All is selected.
const felen=()=>val.tid=='allt'?FELDATA?.[val.tc]:null;
const TEMPO=[['blitz','Blitz'],['rapid','Rapid'],['bullet','Bullet']],TID=[['90','90 days',90],['365','1 year',365],['allt','All',0]];
const val={tc:null,tid:'allt',opp:'w'};
const gransen=()=>{const d=TID.find(t=>t[0]==val.tid)[2];return d?Date.now()/1000-d*86400:0};
const urval=tc=>lager.filter(x=>x.tc==tc&&x.t>=gransen());
// The change is counted from the number the player had when the period began. If the period begins with the very first game it is counted from the tenth: the numbers before that are chess.com's guess.
const rating=tc=>{const A=lager.filter(x=>x.tc==tc&&x.min);if(!A.length)return null;const g=gransen(),i=A.findIndex(x=>x.t>=g),n=A.at(-1).min;return{nu:n,bast:Math.max(...A.map(x=>x.min)),diff:i<0?null:n-(A[i-1]||A[Math.min(9,A.length-1)]).min,sist:A.at(-1)}};

/* ---------- the graph ---------- */
// Thins out to real games that keep the peaks (largest triangle three buckets).
const glesa=(P,n)=>{if(P.length<=n)return P;const u=[P[0]],k=(P.length-2)/(n-2);let a=0;for(let i=0;i<n-2;i++){const s=Math.floor((i+1)*k)+1,e=Math.min(Math.floor((i+2)*k)+1,P.length);let mx=0,my=0;for(let j=s;j<e;j++){mx+=P[j].i;my+=P[j].v}mx/=e-s;my/=e-s;let b=-1,B=0;for(let j=Math.floor(i*k)+1;j<s;j++){const y=Math.abs((P[a].i-mx)*(P[j].v-P[a].v)-(P[a].i-P[j].i)*(my-P[a].v));if(y>b){b=y;B=j}}u.push(P[B]);a=B}u.push(P.at(-1));const t=P.reduce((x,y)=>y.v>x.v?y:x);if(!u.includes(t))u.push(t);return u.sort((x,y)=>x.i-y.i)};
// A smooth line that never goes above or below the points.
const mjuk=P=>{const n=P.length;if(n<2)return'';const d=[],m=[];for(let i=0;i<n-1;i++)d.push((P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]||1));for(let i=0;i<n;i++)m.push(i==0?d[0]:i==n-1?d[n-2]:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));let s=`M${P[0].map(r1)}`;for(let i=0;i<n-1;i++){const h=(P[i+1][0]-P[i][0])/3;s+=`C${r1(P[i][0]+h)} ${r1(P[i][1]+m[i]*h)} ${r1(P[i+1][0]-h)} ${r1(P[i+1][1]-m[i+1]*h)} ${P[i+1].map(r1)}`}return s};
const r1=n=>Math.round(n*10)/10;
// For the first games chess.com sets a provisional rating that jumps by hundreds. They count in everything else but are not drawn.
function graf(el,A){const R=A.filter(x=>x.min),forst=lager.filter(x=>x.min&&x.tc==R[0]?.tc).slice(0,12),B=(R.length>60?R.filter(x=>!forst.includes(x)):R).map((x,i)=>({i,v:x.min,x}));if(B.length<2){el.remove();return()=>{}}
 const H=214,TOPP=62,NED=34,HOGER=17;let W=0,P=[],xy=[],nu=0;
 const rita=()=>{const w=el.clientWidth;if(!w||w==W)return;W=w;P=glesa(B,Math.max(24,Math.round(W/8.5)));const lo=Math.min(...P.map(p=>p.v)),hi=Math.max(...P.map(p=>p.v)),sp=Math.max(hi-lo,30),X=i=>i/(B.length-1)*(W-HOGER),Y=v=>TOPP+(1-(v-lo)/sp)*(H-TOPP-NED-12);xy=P.map(p=>[X(p.i),Y(p.v)]);
  const steg=[10,20,25,50,100,200,250,500].find(s=>Math.floor(hi/s)-Math.ceil(lo/s)+1<=3)||500,L=[];for(let v=Math.ceil(lo/steg)*steg;v<=hi;v+=steg)L.push(v);
  // The years where they begin, or three dates when the period is short. The end is already in the number above.
  let T=[];const langt=B.at(-1).x.t-B[0].x.t>420*86400;if(langt){for(let k=1;k<B.length;k++)if(B[k].x.ar!=B[k-1].x.ar)T.push([X(k),B[k].x.ar]);T.unshift([0,B[0].x.ar])}else T=[0,.3,.6].map(f=>{const b=B[Math.round(f*(B.length-1))];return[X(b.i),`${MAN[b.x.man-1]} ${b.x.dag}`]});
  T=T.filter((t,i)=>!i||t[0]<W-64).reduceRight((a,t)=>(!a.length||a[0][0]-t[0]>=52)&&a[0]?.[1]!=t[1]?[t,...a]:a,[]);
  const linje=mjuk(xy)+`H${W}`;el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><path class="yta" d="${linje}V${H}H0Z"/>${L.map(v=>`<path class="rut" d="M0 ${r1(Y(v))}H${W}"/>`).join('')}<path class="linje" d="${linje}"/><path class="lod"/><circle class="glod" r="14"/><circle class="prick" r="5"/></svg>${L.map(v=>`<span class="y" style="top:${r1(Y(v))}px">${v}</span>`).join('')}${T.map(([x,t])=>`<span class="x" style="left:${r1(Math.max(12,Math.min(W-12,x)))}px" data-k="${x<24?'v':''}">${t}</span>`).join('')}<div class="las"><b></b><span></span></div>`;visa(P.length-1)};
 const visa=i=>{nu=i;const[x,y]=xy[i],p=P[i],l=el.querySelector('.las');el.querySelector('.lod').setAttribute('d',`M${r1(x)} 46V${H}`);for(const c of el.querySelectorAll('circle')){c.setAttribute('cx',r1(x));c.setAttribute('cy',r1(y))}l.firstChild.textContent=p.v;l.lastChild.textContent=datum(p.x);const b=l.offsetWidth/2;l.style.transform=`translateX(${r1(Math.max(10,Math.min(W-10-2*b,x-b)))}px)`;el.setAttribute('aria-valuenow',p.v);el.setAttribute('aria-valuetext',`${p.v}, ${datum(p.x)}`)};
 const narmast=e=>{const x=e.clientX-el.getBoundingClientRect().left;let b=0;xy.forEach((p,i)=>{if(Math.abs(p[0]-x)<Math.abs(xy[b][0]-x))b=i});if(b!=nu)visa(b)};
 let rad=null;el.addEventListener('pointerdown',e=>{rad=null;el.classList.add('drar');narmast(e)});el.addEventListener('pointermove',narmast);const slapp=()=>{el.classList.remove('drar');visa(P.length-1)};for(const h of['pointerup','pointercancel','pointerleave'])el.addEventListener(h,e=>{if(h!='pointerup'||e.pointerType!='mouse')slapp()});
 el.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d)return;e.preventDefault();visa(Math.max(0,Math.min(P.length-1,nu+d)))});el.addEventListener('blur',()=>visa(P.length-1));
 el.tabIndex=0;el.setAttribute('role','slider');el.setAttribute('aria-label','Rating');el.setAttribute('aria-valuemin',Math.min(...B.map(b=>b.v)));el.setAttribute('aria-valuemax',Math.max(...B.map(b=>b.v)));
 rita();const ro=new ResizeObserver(rita);ro.observe(el);return()=>ro.disconnect()}

/* ---------- the parts ---------- */
const TI={blitz:'<path d="M13.800 1.500L4.500 13.600c-.4.500-.1 1.200.6 1.200h5L8.600 22c-.2.900.9 1.400 1.500.7l9.400-12.200c.4-.5 0-1.200-.6-1.200h-5.200L15.300 2.200c.2-.9-.9-1.400-1.500-.7Z"/>',
rapid:'<path d="M9.300 1h5.400a.9.900 0 0 1 .9.900v1a.9.900 0 0 1-.9.900h-1.300v1.500a8.700 8.700 0 1 1-2.800 0V3.800H9.300a.9.900 0 0 1-.9-.9v-1a.9.900 0 0 1 .9-.9ZM12 7.700a6.200 6.200 0 1 0 0 12.400 6.200 6.200 0 0 0 0-12.400Zm0 1.600c.7 0 1.200.5 1.200 1.200v3.400a1.200 1.200 0 0 1-2.400 0v-3.400c0-.7.5-1.200 1.200-1.200ZM18.600 4.900l1.700 1.600" fill-rule="evenodd"/>',
bullet:'<path d="M22.300 1.700C17.500 1.500 13.400 3 10.700 6L8.300 9.300l6.400 6.400 3.300-2.400c3-2.700 4.500-6.800 4.300-11.600ZM7.300 11.200l1.700 1.700-6.300 6.200c-.8.800-2-.4-1.200-1.200ZM11.100 15l1.700 1.700-5.700 5.700c-.8.800-2-.4-1.200-1.200ZM9.600 13.600l.9.900L4 21c-.6.600-1.500-.3-.9-.9Z"/>'};
const tikon=k=>`<svg class="ti ${k}" viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true">${TI[k]}</svg>`;
const stapelikon='<svg class="ik" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><rect x="2" y="12" width="5.600" height="10" rx="1.200" fill="#d3a067"/><rect x="9.200" y="7" width="5.600" height="15" rx="1.200" fill="#74ad53"/><rect x="16.400" y="2" width="5.600" height="20" rx="1.200" fill="#c9594b"/></svg>';
const pil=d=>`<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="${d>0?'M6 11V1.800M2 5.500L6 1.500l4 4':'M6 1v9.200M2 6.500l4 4 4-4'}" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const kort=()=>TEMPO.map(([k,n])=>{const r=rating(k);if(!r)return'';return`<button class="tk" data-tc="${k}" aria-pressed="${k==val.tc}">${tikon(k)}<b>${r.nu}</b><span>${n}</span><em class="${r.diff>0?'upp':r.diff<0?'ner':''}">${r.diff?pil(r.diff)+Math.abs(r.diff):NB}</em><small>Best ${r.bast}</small></button>`}).join('');
const DELAR=[[1,'v','win'],[.5,'r','draw'],[0,'f','loss']];
const stapel=(A,namn)=>`<div class="tre" role="img" aria-label="${namn}: ${DELAR.map(([r,,n])=>`${n} ${pro(A.filter(x=>x.r==r).length/A.length)}`).join(', ')}">${DELAR.map(([r,k])=>{const d=A.filter(x=>x.r==r).length/A.length;return d?`<i class="${k}" style="flex-grow:${r1(d*1000)}">${d>=.15?pro(d):''}</i>`:''}).join('')}</div>`;
const resultat=A=>{const n=r=>A.filter(x=>x.r==r).length,fa=f=>A.filter(x=>x.f==f),t=[[n(1),'wins','win'],[n(.5),'draws','draw'],[n(0),'losses','loss']];return`<div class="yt res"><div class="tal">${t.map(([a,m,e])=>`<p><b>${tusen(a)}</b>${a==1?e:m}</p>`).join('')}</div>${stapel(A,'All')}${[['w','White'],['b','Black']].map(([f,namn])=>fa(f).length?`<div class="fa"><span class="kung ${f}">${piece('k',f)}</span>${stapel(fa(f),namn)}</div>`:'').join('')}</div>`};

const familjer=(A,f)=>[...grupp(A.filter(x=>x.f==f),x=>x.fam)].map(([i,a])=>({i,a,p:poang(a)})).sort((a,b)=>b.a.length-a.a.length);
const minst=A=>Math.max(10,Math.round(A.length*.018));
// The most common ones, and always the best and the worst, so that the label Best is true.
const oppningar=A=>{const F=familjer(A,val.opp).filter(x=>x.a.length>=minst(A)),R=[...F].sort((a,b)=>b.p-a.p),L=[...new Set([R[0],R.at(-1),...F])].slice(0,6).sort((a,b)=>b.p-a.p),svart=val.opp=='b';if(F.length<2)return'';const vald=f=>f==val.opp;
 return`<div class="yt opps"><div class="fval" role="group" aria-label="Color">${[['w','White'],['b','Black']].map(([f,n])=>`<button data-f="${f}" aria-pressed="${vald(f)}"><span class="kung ${f}">${piece('k',f)}</span>${n}</button>`).join('')}</div><ol>${L.map((x,i)=>{const n=OPP[x.i][1],id=OPPLEKTION[n]?.[val.opp],m=i==0?'<u class="bast">Best</u>':i==L.length-1?'<u class="samst">Worst</u>':'',inn=`${mini(OPP[x.i][2],svart)}<div><b>${n}</b><p>${x.a.length} games${m}</p><s><i class="${x.p>=.5?'v':'f'}" style="width:${r1(x.p*100)}%"></i></s></div><strong>${pro(x.p)}</strong>`;return`<li>${id?`<a href="#lektion-${esc(id)}">${inn}</a>`:`<div class="rad">${inn}</div>`}</li>`}).join('')}</ol></div>`};

const MKN=[['briljant','Brilliant'],['stark','Great'],['misstag','Mistake'],['miss','Miss'],['blunder','Blunder']];
const precision=A=>{const P=A.filter(x=>x.p!=null&&x.q!=null);if(P.length<20)return'';const K=A.filter(x=>x.k),vi=P.filter(x=>x.r==1),fo=P.filter(x=>x.r==0);
 return`<div class="yt prec"><div class="tal"><p><b>${komma(snitt(P,x=>x.p))}</b>you</p><p><b>${komma(snitt(P,x=>x.q))}</b>opponents</p></div>${vi.length>4&&fo.length>4?`<div class="par"><p>When you win<b>${komma(snitt(vi,x=>x.p))}</b></p><p>When you lose<b>${komma(snitt(fo,x=>x.p))}</b></p></div>`:''}${K.length>=20?`<ul class="mkn">${MKN.map(([k,n])=>`<li>${marke(k,30)}<b>${tusen(summa(K,x=>x.k[k]||0))}</b>${n}</li>`).join('')}</ul>`:''}</div>`};

// The day in six parts, or the days of the week: whichever shows the clearest difference. If nothing is clear, nothing shows.
const nar=A=>{const F=[['dygn',x=>x.h>>2,6],['dag',x=>x.vd,7]].map(([typ,f,n])=>{const g=grupp(A,f),L=Array.from({length:n},(_,i)=>{const a=g.get(i)||[];return{i,a,p:poang(a),z:a.length>=40?z(a,A.filter(x=>f(x)!=i)):0}});return{typ,L,m:Math.max(...L.map(x=>Math.abs(x.z)))}}).sort((a,b)=>b.m-a.m)[0];return F.m>=2.4?F:null};
const narruta=N=>{const L=N.L.map(x=>({...x,ok:x.a.length>=40})),ok=L.filter(x=>x.ok),hi=ok.reduce((a,b)=>b.p>a.p?b:a),lo=ok.reduce((a,b)=>b.p<a.p?b:a),upp=Math.max(0,...ok.map(x=>x.p-.5)),ner=Math.max(0,...ok.map(x=>.5-x.p)),px=Math.min(900,96/(upp+ner||1)),noll=Math.round(upp*px)+30;
 return`<div class="yt narr ${N.typ}"><div class="kol" style="--noll:${noll}px;height:${noll+Math.round(ner*px)+30}px" role="img" aria-label="${ok.map(x=>`${N.typ=='dag'?VD[x.i]:`${tim(x.i*4)} to ${tim(x.i*4+4)}`}: ${pro(x.p)}`).join(', ')}">${L.map(x=>{const d=x.p-.5,k=x==hi?'v':x==lo?'f':'';return`<span>${x.ok?`<i class="${d>=0?'over':'under'} ${k}" style="height:${r1(Math.max(3,Math.abs(d)*px))}px">${k?`<b>${pro(x.p)}</b>`:''}</i>`:''}</span>`}).join('')}</div><div class="axel">${N.typ=='dag'?VD.map(d=>`<span>${d}</span>`).join(''):[0,4,8,12,16,20,24].map(t=>`<span>${t%12||12}${t%24<12?'a':'p'}</span>`).join('')}</div></div>`};

const SLUT=[['matt','Mate'],['uppgivet','Resigned'],['på tid','On time'],['lämnade','Left']];
const slutar=A=>{const V=A.filter(x=>x.r==1),F=A.filter(x=>x.r==0);if(V.length<5||F.length<5)return'';const d=(B,h)=>B.filter(x=>x.hur==h).length/B.length,L=SLUT.map(([h,n])=>[n,d(V,h),d(F,h)]).filter(x=>x[1]||x[2]),max=Math.max(...L.flatMap(x=>[x[1],x[2]]));
 return`<div class="yt slut"><div class="hu"><b>Wins</b><b>Losses</b></div>${L.map(([n,v,f])=>`<div class="sr"><b>${pro(v)}</b><s class="v">${v?`<i style="width:${r1(v/max*100)}%"></i>`:''}</s><span>${n}</span><s class="f">${f?`<i style="width:${r1(f/max*100)}%"></i>`:''}</s><b>${pro(f)}</b></div>`).join('')}</div>`};

const tappar=()=>{const D=felen();if(!D||D.partier<20)return'';const L=Object.entries(D.typ).filter(([k])=>FEL[k]).sort((a,b)=>b[1]-a[1]).slice(0,5),max=L[0][1];return`<h2>What costs you the most<span>${D.partier} games</span></h2><div class="yt"><ol class="fel">${L.map(([k,n])=>{const i=`<b>${FEL[k]}</b><strong>${n}</strong><s><i style="width:${r1(n/max*100)}%"></i></s>`;return`<li>${LEKTION[k]?`<a href="#lektion-${esc(LEKTION[k])}">${i}</a>`:`<div class="rad">${i}</div>`}</li>`}).join('')}</ol></div>`};

const topparna=A=>{const nyast=lager.at(-1).ar,dat=x=>x.ar==nyast?`${MAN[x.man-1]} ${x.dag}`:datum(x),vem=x=>`<small><q>${esc(x.namn)}</q>,${NB}${dat(x)}</small>`,u=[],lank=x=>({lichess:'https://lichess.org/',playstrategy:'https://playstrategy.org/'}[S.kalla]||'https://www.chess.com/game/live/')+encodeURIComponent(x.id),rad=(i,n,v,s,x)=>u.push(`<li><${x?`a href="${lank(x)}" target="_blank" rel="noopener"`:'div class="rad"'}>${ik(i,30)}<span><b>${n}</b>${s}</span><strong>${v}</strong>${x?ik('fram',16):''}</${x?'a':'div'}></li>`);
 const V=A.filter(x=>x.r==1&&x.hur!='lämnade'&&x.mot),b=V.length&&V.reduce((a,x)=>x.mot>=a.mot?x:a);if(b)rad('prov','Best win',b.mot,vem(b),b);
 let n=0,m=0,s=null,start=null,ms=null;for(const x of A){if(x.r==1){if(!n++)start=x;if(n>m){m=n;s=x;ms=start}}else n=0}if(m>1)rad('svard','Longest streak',`${m} wins`,ms.dag==s.dag&&ms.man==s.man&&ms.ar==s.ar?dat(s):`${MAN[ms.man-1]} ${ms.dag}${ms.ar==s.ar?'':', '+ms.ar} to ${ms.man==s.man&&ms.ar==s.ar?dat(s).slice(4):dat(s)}`);
 const l=A.reduce((a,x)=>x.n>=a.n?x:a);rad('tempo','Longest game',`${l.n} move${l.n==1?'':'s'}`,vem(l),l);
 const M=A.filter(x=>x.r==1&&x.hur=='matt'&&x.n);if(M.length){const k=M.reduce((a,x)=>x.n<=a.n?x:a);rad('matt','Fastest mate',`${k.n} move${k.n==1?'':'s'}`,vem(k),k)}
 const D=[...grupp(A,x=>x.ar*1e4+x.man*100+x.dag).values()].reduce((a,x)=>x.length>=a.length?x:a);if(D.length>1)rad('repetition','Most in one day',`${D.length} games`,dat(D[0]));
 return`<ul class="hojd">${u.join('')}</ul>`};

/* ---------- what the coach says ---------- */
// Each rule gives a strength and a sentence that is true in the numbers. The strongest three are said, the rest are kept quiet.
function coachen(A){const u=[],sag=(s,min,text)=>{if(s>=2)u.push({s,min,text})},vit=A.filter(x=>x.f=='w'),sva=A.filter(x=>x.f=='b');
 if(vit.length>=25&&sva.length>=25){const q=z(vit,sva);if(q>0){const g=grupp(sva,x=>x.fam==null?null:forsta(x.fam)||null),e=g.get('e4')||[],d=g.get('d4')||[],mot=e.length>=25&&d.length>=25&&Math.abs(poang(e)-poang(d))>.03?poang(e)<poang(d)?'e4':'d4':'';sag(q,'tanker',`You score ${pro(poang(vit))} as White but only ${pro(poang(sva))} as Black. ${mot?`Start with Black against ${mot}.`:'Put most of your time into Black.'}`)}else sag(-q,'tanker',`You score ${pro(poang(sva))} as Black but only ${pro(poang(vit))} as White. Put most of your time into White.`)}
 for(const[f,del,o]of[['w',vit,'White'],['b',sva,'Black']])for(const x of familjer(A,f)){if(x.a.length<Math.max(20,minst(A)))continue;const q=z(x.a,del.filter(y=>y.fam!=x.i)),n=OPP[x.i][1];sag(q>0?q-.4:-q+.2,q>0?'glad':'tanker',q>0?`Your best opening as ${o}? ${n}. You score ${pro(x.p)} there.`:`Your weakest opening as ${o}? ${n}. You only score ${pro(x.p)} there. Practice that one first.`);u.at(-1)&&(u.at(-1).typ??='opp')}
 const bas=[...grupp(A.filter(x=>/^\d+$/.test(x.bas)&&+x.bas>=180),x=>x.bas)].sort((a,b)=>b[1].length-a[1].length)[0];
 if(bas){const m=bas[1].filter(x=>x.r==0&&x.hur=='matt'&&x.kvar!=null);if(m.length>=15){const k=snitt(m,x=>x.kvar),d=k/bas[0];sag(d>=.4?d*6.5:0,'tanker',`When you get mated, you have ${min(k)} of ${bas[0]/60} minutes left on average. Use that time when your king is in danger.`)}}
 const F=felen();if(F&&F.battre>=20){const t=1-F.vann/F.battre;sag(t>=.25?t*10:0,'aj',`You were clearly better in ${F.battre} games I've reviewed but only won ${F.vann}. Trade pieces when you're ahead.`)}
 const N=nar(A);if(N){const x=N.L.filter(x=>x.a.length>=40).reduce((a,b)=>Math.abs(b.z)>Math.abs(a.z)?b:a);const r=N.L.filter(y=>y!=x).flatMap(y=>y.a),t=N.typ=='dag'?`On ${VDL[x.i]}`:`Between ${tim(x.i*4)} and ${tim(x.i*4+4)}`;sag(Math.abs(x.z)-.3,x.z>0?'glad':'tanker',`${t} you score ${pro(x.p)}, otherwise ${pro(poang(r))}. ${x.z>0?'Play the games that matter then.':'Do puzzles then instead.'}`)}
 {let st=0,fore=null;const T=[],O=[];for(const x of A){const nara=fore&&x.t-fore.t<3600;if(!nara)st=0;(st<=-2?T:O).push(x);st=x.r==1?Math.max(1,st+1):x.r==0?Math.min(-1,st-1):0;fore=x}if(T.length>=25){const q=z(T,O);if(q<0)sag(-q,'aj',`After two losses in a row you only score ${pro(poang(T))}. Take a break then.`)}}
 {const l=A.filter(x=>x.n>=45),k=A.filter(x=>x.n<45);if(l.length>=25){const q=z(l,k);sag(Math.abs(q),q>0?'glad':'tanker',q>0?`In games over 45 moves you score ${pro(poang(l))}. Hold your position together, you're strong when it gets long.`:`In games over 45 moves you only score ${pro(poang(l))}. There's a lot to win there with endgames.`)}}
 {const f=A.filter(x=>x.r==0),l=f.filter(x=>x.hur=='lämnade').length/(f.length||1);if(f.length>=30)sag(l>=.2?l*12:0,'oj',`${l>=.45?'Almost half of your losses':l>=.29?'One in three losses':l>=.22?'One in four losses':'One in five losses'} ${l>=.45?'are games':'is a game'} you walked out on. Keep playing, your opponent makes mistakes too.`)}
 {const f=A.filter(x=>x.r==0),t=f.filter(x=>x.hur=='på tid').length/(f.length||1);if(f.length>=30)sag(t>=.3?t*7:0,'aj',`${pro(t)} of your losses are on time. Play a longer time control now and then.`)}
 // At most one sentence about a single opening, so the coach doesn't go on about the same thing.
 u.sort((a,b)=>b.s-a.s);let o=0;return u.filter(x=>x.typ!='opp'||!o++).slice(0,3)}

/* ---------- the page ---------- */
export async function profil(el){let dod=false,stang=[],antal=0;
 const namn=esc(S.cc||VAN||AGARE.cc),huvud=R=>`<div class="vem">${VAN?`<i class="bokstav">${namn[0].toUpperCase()}</i>`:avatar(84)}<div><h2>${namn}</h2>${R&&!WEBB?`<p>Playing since ${R[0].ar}</p>`:WEBB?`<p>${PLATS[S.kalla]}</p>`:'<p>&nbsp;</p>'}</div>${R?`<p class="antal"><b>${tusen(R.length)}</b>${R.length==1?'game':'games'}</p>`:''}</div>`;
 const ram=R=>`<div class="pro">${topp({titel:`${stapelikon}Stats`,bak:'#lar'})}<div class="hu0">${huvud(R)}<div class="tid" role="tablist">${TID.map(([k,n])=>`<button role="tab" data-tid="${k}" aria-selected="${k==val.tid}">${n}</button>`).join('')}<i></i></div></div><div class="inn"></div></div>`;
 await stilmall();if(!lager){el.innerHTML=ram(null);await hamta().catch(e=>console.warn('profile',e))}else hamta().then(R=>{if(!dod&&R.length!=antal)allt()}).catch(()=>{});if(dod)return;
 const q=s=>el.querySelector(s);
 const bak=()=>{const a=q('.topp a');if(a)a.onclick=e=>{if(history.length>1){e.preventDefault();history.back()}}};
 if(lager&&!lager.length&&!lager.brast){el.innerHTML=ram(null);bak();q('.tid').remove();q('.inn').innerHTML=`<section class="tomt"><div class="prat fri">${bubbla({min:'lugn',text:'Your stats land here. Play a few games, and I\'ll run the numbers.'})}</div></section>`;lager=null;return}
 if(!lager?.length){lager=null;el.innerHTML=ram(null);bak();q('.tid').remove();q('.inn').innerHTML='<div class="tomt"><p>Couldn\'t load the games.</p><button class="gron">Try again</button></div>';q('.gron').onclick=()=>location.reload();return}
 val.tc??=TEMPO.map(([k])=>[k,lager.filter(x=>x.tc==k).length]).sort((a,b)=>b[1]-a[1])[0][0];
 const stada=()=>{stang.forEach(f=>f());stang=[]};
 const flytta=()=>{const b=q('.tid [aria-selected=true]'),i=q('.tid i');i.style.width=b.offsetWidth+'px';i.style.transform=`translateX(${b.offsetLeft}px)`};
 function oppna(A){const o=q('.d-opp .plats');if(!o)return;o.innerHTML=oppningar(A);o.querySelectorAll('.fval button').forEach(b=>b.onclick=()=>{val.opp=b.dataset.f;lat('tryck');oppna(A)})}
 function visa(){stada();tyst();const A=urval(val.tc),I=q('.inn'),namnet=TEMPO.find(t=>t[0]==val.tc)[1].toLowerCase();
  const k=`<section class="d-kort">${kort()}</section>`;
  if(A.length<2){const s=lager.filter(x=>x.tc==val.tc).at(-1);const topp=TEMPO.every(([t])=>(rating(t)?.nu||0)<=rating(val.tc).nu);I.innerHTML=k+`<section class="tomt"><div class="prat fri">${bubbla({min:'tanker',text:`You haven't played ${namnet} since ${LANG[s.man-1]} ${s.ar}${topp?', and it\'s your best time control':''}.`})}</div><button class="gra">Show all</button></section>`;q('.tomt button').onclick=()=>{val.tid='allt';lat('tryck');marka();visa()};lyss();return}
  const C=A.length>=20?coachen(A):[],N=nar(A),P=precision(A),O=oppningar(A)||(()=>{const f=val.opp;val.opp=f=='w'?'b':'w';const r=oppningar(A);if(!r)val.opp=f;return r})(),Sl=slutar(A),T=tappar(),del=(k,n,h,x='')=>h?`<section class="d-${k}">${n?`<h2>${n}</h2>`:''}${h}</section>`:'';
  I.innerHTML=k+`<div class="kolumn">${`<section class="d-graf"><div class="graf"></div></section>`}${C.length?`<section class="d-coach"><div class="prat fri">${bubbla({min:C[0].min,text:' ',extra:`<div class="ord">${C.map((c,i)=>`<p class="${i?'':'pa'}">${c.text}</p>`).join('')}</div>${C.length>1?`<button class="blad" aria-label="Next">${C.map((_,i)=>`<i class="${i?'':'pa'}"></i>`).join('')}${ik('fram',18)}</button>`:''}`})}</div></section>`:''}${del('res','Results',resultat(A))}${del('prec','Accuracy',P)}${del('nar','When you play best',N&&narruta(N))}${del('slut','How your games end',Sl)}</div><div class="kolumn">${del('opp','Openings',O&&'<div class="plats"></div>')}${T?`<section class="d-fel">${T}</section>`:''}${del('hojd','Highlights',topparna(A))}${del('ova','Your practice',ovningar())}</div>`;lyssna(q('.d-ova'));
  oppna(A);stang.push(graf(q('.graf'),A));
  if(C.length>1){let i=0;const b=q('.d-coach .bubbla'),nasta=()=>{i=(i+1)%C.length;b.querySelectorAll('.ord p').forEach((p,j)=>p.classList.toggle('pa',j==i));b.querySelectorAll('.blad i').forEach((p,j)=>p.classList.toggle('pa',j==i));byt(q('.d-coach .huvud'),C[i].min);lat('tryck');saga(C[i].text)};b.onclick=nasta}
  lyss()}
 const marka=()=>{el.querySelectorAll('.tid button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tid==val.tid));flytta()};
 function lyss(){el.querySelectorAll('.tk').forEach(b=>b.onclick=()=>{if(val.tc==b.dataset.tc)return;val.tc=b.dataset.tc;lat('tryck');visa();q(`.tk[data-tc=${val.tc}]`).focus({preventScroll:true})})}
 function allt(){antal=lager.length;el.innerHTML=ram(lager);bak();el.querySelectorAll('.tid button').forEach(b=>b.onclick=()=>{if(val.tid==b.dataset.tid)return;val.tid=b.dataset.tid;lat('tryck');marka();visa()});visa();flytta();ro.disconnect();ro.observe(q('.tid'))}
 const ro=new ResizeObserver(()=>!dod&&flytta());allt();document.fonts?.ready.then(()=>!dod&&flytta());
 return()=>{dod=true;stada();ro.disconnect();tyst()}}
