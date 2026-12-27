// The review of a game: the overview, the move-by-move walkthrough, Retry and the end card. Numbers and texts come from bygg(), the engine judges what the player tries.
import {Chess} from './chess.js';
import {S,spara} from './lager.js';
import {scen,topp,esc,knappIkon} from './scen.js';
import {piece,mv,sv,pname} from './brade.js';
import {marke,FARG} from './marken.js';
import {ansikte} from './coach.js';
import {ik,figur} from './ikoner.js';
import {saga,tyst,forbered} from './rost.js';
import {spela as lat,draget} from './ljud.js';
import {parti,harParti,stilmall} from './partier.js';
import * as E from './engine.js';
import {glidByt} from './glid.js';
import {AGARE,WEBB} from './agare.js';
const wait=ms=>new Promise(r=>setTimeout(r,ms)),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),stor=s=>s[0].toUpperCase()+s.slice(1);
export const ORDET={briljant:'Brilliant',stark:'Great',klurig:'Tricky',bast:'Best',utmarkt:'Excellent',bra:'Good',bok:'Book',tvingat:'Forced',slarvigt:'Inaccuracy',misstag:'Mistake',miss:'Miss',blunder:'Blunder'};
const AR={briljant:'is brilliant',stark:'is a great move',klurig:'is tricky',bast:'is best',utmarkt:'is excellent',bra:'is good',bok:'is book',tvingat:'is forced',slarvigt:'is an inaccuracy',misstag:'is a mistake',miss:'is a miss',blunder:'is a blunder'};
const RADER=['briljant','stark','klurig','bast','utmarkt','bra','bok','slarvigt','misstag','miss','blunder'],DOLDA=['utmarkt','bra','bok','slarvigt'];
const FEL=['slarvigt','misstag','miss','blunder'],SYNS=['briljant','stark','klurig','misstag','miss','blunder'],DELAR=[['oppning','Opening'],['taktik','Tactics'],['strategi','Strategy'],['slutspel','Endgame']];
const DEN={p:'the pawn',n:'the knight',b:'the bishop',r:'the rook',q:'the queen',k:'the king'},ORD=['Yep!','Exactly!','That\'s it!','Nice!'];
const tal=x=>x==null?null:(+x).toFixed(1),nr=(d)=>`${+d.fore.split(' ')[5]}${d.farg=='w'?'.':'…'}`;
// The number for the graph: how much of the area is white.
const vitt=v=>v.mate!=null?(v.mate>0||v.mate==0&&v.cp>0?100:0):clamp(50+53*(2/(1+Math.exp(-.0042*v.cp))-1),0,100);
// Every name gets its own piece as a picture. The player is always the king.
export const bild=(namn,farg,jag)=>`<span class="gr-bild ${farg=='w'?'v':'s'}${jag?' jag':''}">${piece(jag?'k':'pnbrq'[[...(namn||'x')].reduce((h,c)=>(h*31+c.charCodeAt())>>>0,7)%5],farg)}</span>`;
// Whole sentences, as many as fit on the end card.
const korta=t=>{let u='';for(const m of (t||'').split(/(?<=[.!?])\s+/)){if(u&&(u+' '+m).length>92)break;u+=(u?' ':'')+m}return u};
const linje=pv=>(pv||[]).slice(0,7);

export function granskning(el,id){let dod=false,o=null,egen=null,P=null,G=null,D=null,me='w';
 const levande=()=>!dod,av=()=>{dod=true;tangent&&removeEventListener('keydown',tangent);o?.slut();if(el.isConnected){tyst();document.body.classList.remove('spelar')}};let tangent=null;
 document.body.classList.add('spelar');
 (async()=>{await stilmall();if(AGARE.egen&&!WEBB)egen=await import('./egen.js').catch(()=>null);if(dod)return;
  if(!harParti(id)){el.innerHTML=`<div class="gr">${topp({titel:'Game Review',stang:'#granska'})}<div class="gr-vanta"><div class="huvud">${ansikte('tanker')}</div><i class="gr-last"></i><p hidden>I'm working through the game.</p></div></div>`}
  try{P=await parti(id,{levande,framsteg:v=>{const m=el.querySelector('.gr-last');if(m){m.classList.add('mats');m.nextSibling.hidden=false;m.style.setProperty('--v',(v*100).toFixed(1)+'%')}}})}catch(e){if(dod)return;console.warn('review',e);el.innerHTML=`<div class="gr">${topp({titel:'Game Review',stang:'#granska'})}<div class="gr-vanta"><div class="huvud">${ansikte('oj')}</div><p>${esc(e.message&&!/^\d|fetch|undefined|null/.test(e.message)?e.message:'Couldn\'t load the game right now.')}</p><a class="gra" href="#granska">Back to the list</a></div></div>`;return}
  if(dod||!P)return;G=P.g;D=G.drag;me=P.me;oversikt()})();

 const glida=(at,gor)=>dod?0:glidByt(at,gor);

 /* ================= the overview ================= */
 let utfalld=false;
 function oversikt(){if(tangent)removeEventListener('keydown',tangent);tangent=null;if(o){o.slut();o=null}document.body.classList.add('spelar');
  const par=f=>f('w')+f('b'),namn=f=>`<b class="gr-namn ${P.namn[f].length>12?'lang':''}">${esc(P.namn[f])}</b>`,ruta=(f,v)=>`<b class="gr-ruta ${f=='w'?'v':'s'}">${v??''}</b>`;
  const rad=k=>`<div class="gr-rad ${DOLDA.includes(k)?'dold':''}" style="--c:${FARG[k]}"><span>${ORDET[k]}</span><b>${G.antal.w[k]||0}</b>${marke(k,29)}<b>${G.antal.b[k]||0}</b></div>`;
  const punkter=(G.viktiga||D.filter(d=>SYNS.includes(d.kat)).map(d=>d.i)).map(i=>D[i]).filter(Boolean);
  el.innerHTML=`<div class="gr">${topp({titel:'Game Review',stang:'#granska'})}<div class="gr-rulla" tabindex="-1"><div class="gr-in">
<div class="prat gr-prat"><div class="huvud">${ansikte(D.some(d=>d.farg==me&&d.kat=='briljant')?'glad':'lugn')}</div><div class="bubbla"><p>${G.berattelse||''}</p></div></div>
<div class="gr-graf" role="img" aria-label="How the game went">${graf()}${punkter.map(d=>`<i style="left:${x(d.i)}%;top:${100-vitt(d.varde)}%;background:${FARG[d.kat]}"></i>`).join('')}</div>
<div class="gr-spelare"><span>Players</span>${par(f=>`<div>${namn(f)}${bild(P.namn[f],f,f==me)}</div>`)}</div>
<div class="gr-par"><span>Accuracy</span>${par(f=>ruta(f,tal(G.precision[f])))}</div><hr>
<div class="gr-tab ${utfalld?'ut':''}">${RADER.map(rad).join('')}</div><button class="gr-mer" aria-expanded="${utfalld}" aria-label="Show all grades">${ik('fram',19)}</button><hr>
${G.partirating?`<div class="gr-par"><span>Game rating</span>${par(f=>ruta(f,G.partirating[f]))}</div><hr>`:''}
<div class="gr-delar">${DELAR.filter(([k])=>G.delar?.[k]&&(G.delar[k].w||G.delar[k].b)).map(([k,n])=>`<div class="gr-del"><span>${n}</span>${par(f=>G.delar[k][f]?marke(G.delar[k][f],29):'<i></i>')}</div>`).join('')}</div>
${G.oppning?`<hr><p class="gr-opp">${marke('bok',25)}<span>${esc(G.oppning)}</span></p>`:''}</div></div>
<footer class="gr-bot"><button class="gron bred" id="starta">Start review</button></footer></div>`;
  el.querySelector('#starta').onclick=()=>glida('in',()=>genomgang(0));
  el.querySelector('.gr-mer').onclick=e=>{utfalld=!utfalld;el.querySelector('.gr-tab').classList.toggle('ut',utfalld);e.currentTarget.setAttribute('aria-expanded',utfalld)};
  const g=el.querySelector('.gr-graf');g.onclick=e=>{const r=g.getBoundingClientRect(),px=e.clientX-r.left,nara=punkter.map(d=>({d,a:Math.abs(x(d.i)/100*r.width-px)})).sort((a,b)=>a.a-b.a)[0];glida('in',()=>genomgang(nara&&nara.a<14?nara.d.i:clamp(Math.round(px/r.width*D.length)-1,0,D.length-1)))};
  if(!sagt){sagt=true;forbered(G.berattelse,D[0]?.text);saga(G.berattelse)}}
 let sagt=false;
 const x=i=>(i+1)/D.length*100;
 const graf=()=>{const v0=P.varden?.[0]?.[0]||{cp:20};let d=`M0 100V${(100-vitt(v0)).toFixed(1)}`;for(const q of D)d+=`L${x(q.i).toFixed(2)} ${(100-vitt(q.varde)).toFixed(1)}`;return`<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${d}V100Z"/></svg><u></u>`};

 /* ================= move by move ================= */
 function genomgang(start){el.innerHTML='';o=scen(el,{titel:'Game Review',bak:'#genomgang-'+id,hoger:(egen?knappIkon('fraga','fraga','Ask the coach'):'')+knappIkon('rost','ljud_pa','Voice')});const sc=el.querySelector('.scen');sc.classList.add('gr-scen');
  o.flip=me=='b';
  let i=-1,lage='drag',tur=0,talT=0;const fore=new Set(G.viktiga||D.filter(d=>SYNS.includes(d.kat)).map(d=>d.i));
  const rost=()=>{o.q('#rost').innerHTML=ik(S.rost?'ljud_pa':'ljud_av',24)};rost();o.q('#rost').onclick=()=>{S.rost=!S.rost;spara();rost();if(!S.rost)tyst()};
  o.q('.topp a').onclick=e=>{e.preventDefault();tyst();tur++;clearTimeout(talT);glida('ut',oversikt)};
  const sist=j=>j<0?null:[D[j].lan.slice(0,2),D[j].lan.slice(2,4)],vardeFore=j=>j?D[j-1].varde:{cp:P.varden?.[0]?.[0]?.cp??20,mate:null};
  // The voice waits until the player stops on a move, otherwise it talks over itself while browsing.
  // What the coach has to say besides the move itself (d.prat) comes after, like someone next to you who keeps talking.
  const trangt=b=>b.getBoundingClientRect().top<o.q('.topp').getBoundingClientRect().bottom+2;
  // The size is picked before the reading starts, so the text never shrinks or changes meanwhile. If the tip doesn't fit at all, it is left out.
  const lagom=b=>{for(const k of['','tat1','tat']){b.classList.remove('tat1','tat');if(k)b.classList.add(k);if(!trangt(b))return true}return false};
  const stycke=t=>{const p=document.createElement('p');p.className='mer';p.innerHTML=figur(esc(t));return p};
  let talN=0;const visaMer=t=>{const b=o.q('.bubbla');if(b&&!b.querySelector('.mer'))b.append(stycke(t))};
  const ryms=t=>{const b=o.q('.bubbla'),p=stycke(t);b.append(p);const ja=lagom(b);p.remove();if(!ja)b.classList.remove('tat1','tat');return ja};
  const prata=(t,mer)=>{clearTimeout(talT);tyst();const n=++talN,nar=()=>!dod&&n==talN;if(!S.rost){if(mer)talT=setTimeout(()=>nar()&&visaMer(mer),900);return}
   if(t||mer)talT=setTimeout(async()=>{if(!nar())return;forbered(mer,D[i+1]?.text);const t0=Date.now();if(t)await saga(t);if(!mer||!nar())return;await wait(Math.max(250,900-(Date.now()-t0)));if(!nar())return;visaMer(mer);await saga(mer);if(nar())forbered(D[i+1]?.prat)},260)};
  const coach=(x,saga,mer)=>{talN++;o.coach({...x,saga:false,tyst:false});if(saga===undefined)return;if(!mer||!ryms(mer)){mer=null;lagom(o.q('.bubbla'))}prata(saga,mer)};

  /* ---- the row of moves ---- */
  const under=o.under(`<div class="gr-dragrad"><button class="kn" id="forra" aria-label="Previous move">${ik('bakat',26)}</button><div class="gr-drag">${D.map((d,k)=>`${d.farg=='w'||!k?`<span>${nr(d)}</span>`:''}<button data-i="${k}" ${SYNS.includes(d.kat)?`class="m" style="--c:${FARG[d.kat]}"`:''}>${SYNS.includes(d.kat)?marke(d.kat,17):''}<b>${figur(esc(sv(d.san)),d.farg)}</b></button>`).join('')}</div><button class="kn" id="nasta" aria-label="Next move">${ik('fram',26)}</button></div><div class="gr-serie" hidden></div>`);
  const rulle=under.querySelector('.gr-drag'),valj=(j,mjukt)=>{rulle.querySelector('.pa')?.classList.remove('pa');const b=rulle.querySelector(`[data-i="${j}"]`);if(!b)return;b.classList.add('pa');if(spolar)return;const left=b.offsetLeft+b.offsetWidth/2-rulle.clientWidth/2;rulle.scrollTo({left,behavior:mjukt&&Math.abs(left-rulle.scrollLeft)<rulle.clientWidth?'smooth':'instant'})};
  rulle.onclick=e=>{const b=e.target.closest('[data-i]');if(b)ga(+b.dataset.i)};
  const viktig=r=>{for(let j=i+r;j>=0&&j<D.length;j+=r)if(fore.has(j))return j;return r>0?D.length-1:0};
  under.querySelector('#forra').onclick=()=>i>0&&ga(i-1);under.querySelector('#nasta').onclick=()=>i+1<D.length&&ga(i+1);
  // Dragging the list scrubs the game: the move in the middle shows right away. When the list stops it settles, and the coach talks.
  let spolar=false,spolat=false,finger=false,still=0;const knp=[...rulle.querySelectorAll('[data-i]')],stannat=()=>{clearTimeout(still);still=setTimeout(()=>{if(finger||dod)return;const s=spolat;spolar=spolat=false;if(s)ga(i)},130)};
  rulle.addEventListener('touchstart',()=>{finger=true},{passive:true});rulle.addEventListener('touchmove',()=>{spolar=true},{passive:true});for(const n of['touchend','touchcancel'])rulle.addEventListener(n,()=>{finger=false;if(spolar)stannat()},{passive:true});rulle.addEventListener('wheel',()=>{spolar=true;stannat()},{passive:true});
  rulle.addEventListener('scroll',()=>{if(!spolar||lage=='gor'||lage=='testa')return;const m=rulle.scrollLeft+rulle.clientWidth/2;let j=0,a=1e9;knp.forEach((b,k)=>{const d=Math.abs(b.offsetLeft+b.offsetWidth/2-m);if(d<a){a=d;j=k}});if(j!=i){spolat=true;ga(j,{spola:true})}stannat()},{passive:true});

  /* ---- one move ---- */
  const min=d=>{const jag=d.farg==me;return{briljant:'wow',stark:'stolt',klurig:jag?'stolt':'tanker',bast:jag?'glad':'lugn',utmarkt:jag?'glad':'lugn',slarvigt:jag?'tanker':'lugn',misstag:jag?'tanker':'oj',miss:jag?'tanker':'oj',blunder:jag?'aj':'oj'}[d.kat]||'lugn'};
  const tur_=fen=>fen.split(' ')[1],satt=(d,forbi)=>(har=vag(d.i+1),o.satt)(d.fen,{can:forbi?null:tur_(d.fen),last:sist(d.i),badge:{s:d.lan.slice(2,4),k:d.kat,dold:forbi},pilar:forbi?[]:d.pilar,rutor:forbi?[]:d.rutor});
  // Brilliant and great: the grade fades in at the center of the square, stays, then slides out to the corner.
  const blixt=d=>{const b=o.q('.board');b.querySelector('.gr-blixt')?.remove();if(!['briljant','stark'].includes(d.kat))return;const s=d.lan.slice(2,4),f='abcdefgh'.indexOf(s[0]),r=+s[1]-1,x=(o.flip?7-f:f)*12.5,y=(o.flip?r:7-r)*12.5,e=document.createElement('span');e.className='gr-blixt';e.style.cssText=`--c:${FARG[d.kat]};left:${x}%;top:${y}%;--dx:${(Math.min(x+11.3,96.6)-x-6.25)*8}%;--dy:${(Math.max(y+1.2,3.4)-y-6.25)*8}%`;e.innerHTML=`<i>${marke(d.kat,40)}</i><b class="${y<1?'ned ':''}${x<1?'v':x>87?'h':''}">${ORDET[d.kat]}</b>`;e.firstChild.onanimationend=()=>e.remove();b.append(e)};
  // forbi: the move is passed on the way to the next stop. spola: the finger is dragging the list.
  function ga(j,{tyst:utan=false,forbi=false,spola=false}={}){j=clamp(j,0,D.length-1);const forr=i,ny=j!=forr,d=D[j];i=j;o.vems=d.farg;lage='drag';tur++;o.onDrag=forbi||spola?null:provaHar;sc.classList.remove('gor');under.querySelector('.gr-serie').hidden=true;under.querySelector('.gr-dragrad').hidden=false;sc.classList.toggle('fram',forbi);
   // Long jumps: the position before the move is set up right away, then the move itself is made.
   if(ny&&Math.abs(j-forr)>1||forr<0){const bd=o.q('.board');bd.classList.add('stilla');o.satt(d.fore,{last:sist(j-1)});bd.offsetWidth;bd.classList.remove('stilla')}
   satt(d,forbi);if(forbi||spola)o.q('.gr-blixt')?.remove();else if(ny)blixt(d);if(ny&&!utan)draget({san:d.san,captured:/x/.test(d.san)},d.farg!=me);o.stapel(d.varde);
   coach({min:min(d),k:d.kat,rub:d.rubrik||`${sv(d.san)} ${AR[d.kat]}`,varde:d.varde,text:d.text},utan||forbi||spola?undefined:d.text,d.prat);if(utan||forbi||spola){clearTimeout(talT);tyst()}valj(j,forr>=0);if(!forbi)knappar()}
  // Next plays the game forward to the next place where the coach has something to say, one move at a time.
  const stopp=new Set([...fore,...D.filter(d=>d.prat).map(d=>d.i)]);
  // If the coach just stopped to point out a chance, the same chance is said briefly on the next move. Four ways: missed or still there, yours or your opponent's.
  {const stort=t=>t[0].toUpperCase()+t.slice(1),rutor=t=>String(t.match(/[a-h][1-8]/g)),BEST={bishop:'the bishop',knight:'the knight',rook:'the rook',queen:'the queen',king:'the king',pawn:'the pawn'},
   HALL=[[/^Now you can (.+?)\./,/^You could (?:have )?(.+?)\./,'was',['There went the chance.','It was there the whole time.','Same chance again.']],
    [/^Now your opponent can (.+?)\./,/^Your opponent could (?:have )?(.+?)\./,'was',['Your opponent didn\'t see it either.','Your opponent missed the chance.','You got away with it this time.']],
    [/^You could (?:have )?(.+?)\./,/^Now you can (.+?)\./,'is',['The chance is still there.','You get the chance one more time.','The same chance is back.']],
    [/^Your opponent could (?:have )?(.+?)\./,/^Now your opponent can (.+?)\./,'is',['The threat is still there.','Your opponent gets the chance again.','The same threat is back.']]],F=D.map(d=>d.text||'');
   for(let k=1;k<D.length;k++){if(!stopp.has(k-1))continue;for(const [fr,nu,ar,IN] of HALL){const a=F[k-1].match(fr),b=a&&F[k].match(nu);if(!b||!IN.length||rutor(a[1])!=rutor(b[1]))continue;
    const f=b[1].match(/^play(?:ed)? (.+?) to ([a-h][1-8])/),g=b[1].match(/^(?:taken|take) (.+?) with (?:the |your |their )?(knight|bishop|rook|queen|king|pawn)/),pj=g&&BEST[g[2]];
    if(f)D[k].text=`${IN.shift()} ${stort(f[1])} to ${f[2]} ${ar} the move.`;else if(pj)D[k].text=`${IN.shift()} ${stort(pj)} ${ar=='was'?'could have taken':'can take'} ${g[1]}.`;break}}}
  const nasta=async()=>{if(i+1>=D.length)return slutet();let mal=i+1;while(mal<D.length-1&&!stopp.has(mal))mal++;const paus=Math.min(160,2600/(mal-i));while(i<mal-1){ga(i+1,{forbi:true});const t=tur;await wait(paus);if(dod||t!=tur)return}ga(mal)},ater=()=>ga(i,{tyst:true});

  /* ---- the buttons ---- */
  const efterDraget=d=>linje(P.varden?.[d.i+1]?.[0]?.pv),harBast=d=>d.bast?.lan&&d.bast.lan!=d.lan&&!['bok','tvingat','briljant','stark','bast'].includes(d.kat);
  // The hint is about the player's own move when there was a better one, otherwise about the one to make next.
  const tipset=d=>d.farg==me?harBast(d)?d:null:D[d.i+1]?.bast?.lan?D[d.i+1]:null;
  function knappar(){const d=D[i],a=[];if(d.farg==me&&FEL.includes(d.kat))a.push({ikon:'omigen',namn:'Retry',gor:()=>gorOm(i)});
   const visas=lage=='visa'||lage=='visaBast';a.push({ikon:'visa',namn:visas?'Hide':'Show',pa:visas,av:!visas&&(lage=='bast'?linje(d.bast.pv).length<2:d.kat=='bok'||!efterDraget(d).length),gor:()=>lage=='visa'?ater():lage=='visaBast'?bast(true):visaRad(lage=='bast')},
    harBast(d)&&lage!='bast'&&lage!='visaBast'?{ikon:'bast',namn:'Best',gor:()=>bast()}:{ikon:'testa',namn:'Try',gor:()=>testaHar()});if(!a.some(k=>k.ikon=='omigen'))a.push({ikon:'tips',namn:'Hint',pa:lage=='tips',av:!tipset(d),gor:()=>lage=='tips'?ater():tips()});
   o.knappar(a,lage=='drag'?{namn:'Next',gor:nasta}:{namn:'Continue',gor:ater})}

  /* ---- the best move ---- */
  // The player's move is taken back, the opponent's move is replayed, and then the best one comes with its bubble.
  async function bast(direkt){const d=D[i],b=d.bast,t=++tur,lever=()=>!dod&&t==tur;lage='bast';const m=new Chess(d.fore).move(mv(b.lan)),L=[m.from,m.to],bd=o.q('.board');bd.querySelector('.gr-blixt')?.remove();valj(i-1,true);knappar();
   if(!direkt){prata('');o.satt(d.fore,{});await wait(290);if(!lever())return;
    if(i){bd.classList.add('stilla');o.satt(D[i-1].fore,{last:sist(i-2)});bd.offsetWidth;bd.classList.remove('stilla');o.satt(d.fore,{last:sist(i-1)});draget({san:D[i-1].san,captured:/x/.test(D[i-1].san)},D[i-1].farg!=me)}
    await wait(110)}
   // the meter and the bubble change together, and the move comes right after
   if(!lever())return;coach({min:'lugn',k:'bast',rub:`${sv(m.san)} is best`,varde:b.varde,text:b.text},direkt?undefined:b.text||'');o.stapel(b.varde);if(!direkt){await wait(370);if(!lever())return;draget(m)}
   har=vag(i,[b.lan]);o.satt(m.after,{can:tur_(m.after),last:L,badge:{s:m.to,k:'bast'},pilar:b.pilar||[]})}

  /* ---- play out how it would have gone ---- */
  // The bubble keeps its text and grows by a line where the moves light up one at a time.
  async function visaRad(franBast){const d=D[i],t=++tur;lage=franBast?'visaBast':'visa';talN++;clearTimeout(talT);const c=new Chess(franBast?d.fore:d.fen),L=[];let pv=linje(franBast?d.bast.pv:efterDraget(d));for(const u of pv)try{const m=c.move(mv(u));L.push(m)}catch{break}
   const rad=document.createElement('div'),b=o.q('.bubbla');rad.className='rad gr-linje';rad.innerHTML=L.map((m,k)=>`<span data-k="${k}">${m.color=='w'||!k?`${+m.before.split(' ')[5]}${m.color=='w'?'.':'…'} `:''}${figur(sv(m.san),m.color)}</span>`).join('');knappar();
   b.querySelector('.mer')?.remove();b.querySelector('.gr-linje')?.remove();b.append(rad);if(!lagom(b)){rad.classList.add('en');if(!lagom(b)){b.querySelector('p')?.remove();lagom(b)}}
   if(franBast){o.satt(d.bast.lan&&L[0].after,{last:[L[0].from,L[0].to]})}else o.satt(d.fen,{last:sist(i)});
   har=vag(franBast?i:i+1,L.map(m=>m.lan));for(const[k,m]of L.entries()){if(!(franBast&&!k)){await wait(k>(franBast?1:0)?820:200);if(dod||t!=tur)return;draget(m);o.satt(m.after,{can:k==L.length-1?tur_(m.after):null,last:[m.from,m.to]})}o.q('.gr-linje .pa')?.classList.remove('pa');const n=o.q(`.gr-linje [data-k="${k}"]`);n?.classList.add('pa');if(n&&rad.classList.contains('en'))rad.scrollTo({left:n.offsetLeft-rad.offsetLeft-(rad.clientWidth-n.offsetWidth)/2,behavior:'smooth'})}}

  /* ---- the hint ---- */
  function tips(){const d=tipset(D[i]);tur++;lage='tips';const u=d.bast.lan,s=u.slice(0,2),p=new Chess(d.fore).get(s),san=d.bast.san||'',mer=san.includes('#')?' It\'s mate in one.':san.includes('+')?' Start with the checks.':san.includes('x')?' There\'s something to take.':'';knappar();
   har=vag(d.i);o.satt(d.fore,{can:tur_(d.fore),last:sist(d.i-1),rutor:[s]});o.stapel(vardeFore(d.i));const text=`Look at ${DEN[p.type]} on ${s}.${mer}`;coach({min:'tanker',farg:me,rub:me=='w'?'White to move':'Black to move',text},text)}

  /* ================= try it yourself ================= */
  // The player moves whatever they like, anywhere in the game. The engine answers with its best move, and it goes on until they go back.
  const djupt=new Map,rakna=fen=>{if(!djupt.has(fen))djupt.set(fen,E.go(fen,{depth:14}).then(r=>r?.lines?.length?r.lines:(djupt.delete(fen),null)));return djupt.get(fen)};
  // The path to the position on the board: the first n moves of the game and what was played after them, with the engine's value before each move.
  const vag=(n,L=[])=>({n,drag:[...D.slice(0,n).map(d=>d.lan),...L],varden:[...(P.varden||[]).slice(0,n),...L.map((u,k)=>[{...(P.varden?.[n]?.[0]||{cp:0,mate:null}),pv:L.slice(k)}])]});
  let har=null;const slutPa=fen=>{const c=new Chess(fen);return c.isCheckmate()?'matt':c.isStalemate()?'patt':c.isDraw()?'remi':''};
  // The same review the game got, on a move the player tries: {e: the move with grade, text and arrows, svar: the best reply}.
  async function doma(v,fen,u){const m=new Chess(fen).move(mv(u)),n=v.drag.length,ren=n==v.n&&P.varden?.[n]?.[0],samma=ren&&D[n]?.lan==u,bast=ren?.pv?.[0]==u;
   // What the server already worked out in depth wins. Otherwise the phone looks equally deep before and after the move, so the difference can be trusted.
   const[A,B]=samma||bast?[P.varden[n],samma?P.varden[n+1]:[{...ren,pv:ren.pv.slice(1)}]]:await Promise.all([rakna(fen),rakna(m.after)]);if(!A?.[0]||!B?.[0])return null;
   const{bygg}=await import('./bedom.js'),pv=B[0].pv||[],svar=pv[0]?new Chess(m.after).move(mv(pv[0])):null,g=await bygg({fen0:D[0].fore,drag:[...v.drag,u,...pv.slice(0,1)],varden:[...v.varden,A,B,...(svar?[[{...B[0],pv:pv.slice(1)}]]:[])],rating:P.rating,me});
   return{e:g.drag[n],svar,varde:{cp:B[0].cp,mate:B[0].mate},vidare:{n:v.n,drag:[...v.drag,u,...pv.slice(0,1)],varden:[...v.varden,A,B]}}}
  const provaHar=u=>testa(o.sist[0],har,{u,last:o.sist[1].last}),testaHar=()=>{const d=D[i];if(d.farg!=me&&i&&slutPa(d.fen))testa(D[i-1].fore,vag(i-1),{last:sist(i-2)});else d.farg==me?testa(d.fore,vag(i),{last:sist(i-1)}):testa(d.fen,vag(i+1),{last:sist(i)})};
  // v: the path here. H: what has been played so far. u: the move just made (sagt: the coach has already talked about it). bak: where Back leads.
  async function testa(fen,v,{u=null,last=null,H=[],bak=ater,sagt=false}={}){lage='testa';let t=++tur;const han=tur_(fen),jag=han==me,lever=()=>!dod&&t==tur,rad=o.q('.gr-serie');prata('');sc.classList.add('gor');o.q('.gr-blixt')?.remove();o.q('.gr-dragrad').hidden=true;rad.hidden=false;H=[...H];
   const lista=()=>{const L=H.flatMap(h=>[[h.m,h.kat],[h.svar]]).filter(x=>x[0]);rad.innerHTML=`<div class="gr-drag gr-testat">${L.map(([m,kat],k)=>`${m.color=='w'||!k?`<span>${+m.before.split(' ')[5]}${m.color=='w'?'.':'…'}</span>`:''}<em class="${k==L.length-1?'pa ':''}${SYNS.includes(kat)?'m':''}" style="--c:${FARG[kat]||''}">${SYNS.includes(kat)?marke(kat,17):''}<b>${figur(esc(sv(m.san)),m.color)}</b></em>`).join('')}</div>`;rad.firstChild.scrollLeft=1e5};
   const kn=av=>o.knappar([{ikon:'omigen',namn:'Undo',av:!H.length,gor:angra},{ikon:'bast',namn:'Best',av:!!av,gor:visaBast}],{namn:'Back',gor:()=>{tur++;tyst();bak()}});
   const dags=(x={})=>{o.onDrag=drag;o.satt(fen,{can:han,last,...x});lista();kn()},fraga=text=>coach({min:'tanker',farg:han,rub:han=='w'?'White to move':'Black to move',text},text);
   // The number in the meter for the position on the board.
   const mata=async()=>{const t2=tur,A=v.n==v.drag.length&&P.varden?.[v.n]||await rakna(fen);if(!dod&&t2==tur&&A?.[0])o.stapel(A[0])};
   const angra=()=>{t=++tur;({fen,last,v}=H.pop());dags();fraga('Try something else.');mata()};
   const visaBast=async()=>{t=++tur;kn(true);const A=v.n==v.drag.length&&P.varden?.[v.n]||await rakna(fen),b=A?.[0]?.pv?.[0];const r=lever()&&b&&await doma(v,fen,b);if(!lever())return;kn();if(!r)return;o.satt(fen,{can:han,last,pilar:[b.slice(0,4)+'+']});coach({min:'lugn',k:'bast',rub:`${sv(r.e.san)} is best`,varde:A[0],text:r.e.text},r.e.text);o.stapel(A[0])};
   async function drag(u){t=++tur;o.onDrag=null;prata('');const m=new Chess(fen).move(mv(u)),L=[m.from,m.to];H.push({fen,last,v,m});draget(m);o.satt(m.after,{last:L});lista();kn(true);
    const klart=slutPa(m.after);if(klart){const matt=klart=='matt',k=matt?'bast':'slarvigt',text=matt?jag?'Mate. That would have won it.':'Mate. It could have ended like that.':klart=='patt'?'Stalemate. That makes it a draw.':'That makes it a draw.';o.stapel(matt?{cp:han=='w'?9999:-9999,mate:0}:{cp:0,mate:null});o.satt(m.after,{last:L,badge:{s:m.to,k}});if(matt)lat('ratt');return coach({min:matt?'stolt':'tanker',k,rub:`${sv(m.san)} ${matt?'is best':'is a draw'}`,text},text)}
    const r=await doma(v,fen,u);if(!lever())return;if(!r){H.pop();dags();return fraga('The engine didn\'t wake up. Move again.')}
    const e=r.e,svar=r.svar;H.at(-1).kat=e.kat;lista();o.stapel(r.varde);o.satt(m.after,{last:L,badge:{s:m.to,k:e.kat},pilar:e.pilar,rutor:e.rutor});coach({min:min({...e,farg:han}),k:e.kat,rub:e.rubrik,varde:r.varde,text:e.text},sagt?undefined:e.text);
    if(!svar)return dags();await wait(sagt?500:1300);sagt=false;if(!lever())return;draget(svar,true);H.at(-1).svar=svar;fen=svar.after;last=[svar.from,svar.to];v=r.vidare;
    if(slutPa(fen)){o.satt(fen,{last});lista();return kn(true)}dags();mata()}
   if(u)return drag(u);
   dags();mata();fraga('Play anything you like, and I\'ll answer with the best move.')}

  /* ================= Retry ================= */
  // klar(hittade) is called when the player moves on. serie: {n, av} when the mistakes are taken one after another.
  function gorOm(j,{serie,klar}={}){const d=D[j],c0=new Chess(d.fore);i=j;lage='gor';let t=++tur,forsok=0,steg=0,hittat=false;valj(j-1,true);sc.classList.add('gor');const under=o.q('.gr-serie');
   rakna(d.fore);const rub=me=='w'?'White to move':'Black to move',fraga=()=>{lage='gor';o.onDrag=dra;o.satt(d.fore,{can:me,last:sist(j-1),rutor:steg==1?[d.bast.lan.slice(0,2)]:[],pilar:steg>1?[d.bast.lan.slice(0,4)+'+']:[]});o.stapel(vardeFore(j));kn()},uppg=()=>{const text=`You played ${sv(d.san)} in the game. Find something better.`;coach({min:'tanker',farg:me,rub,text},text)};
   const vidare=()=>klar?klar(hittat):ater(),forbi=()=>klar?klar(hittat):j+1<D.length?ga(j+1):slutet(),kn=()=>o.knappar([{ikon:'visa',namn:'Show',av:true},{ikon:'bast',namn:'Best',gor:()=>visaBast()},{ikon:'tips',namn:'Hint',av:steg>1,gor:()=>{steg++;const u=d.bast.lan,p=c0.get(u.slice(0,2)),text=steg==1?`It's ${DEN[p.type]} on ${u.slice(0,2)} that should move.`:`${sv(d.bast.san)}. Play it, and you'll see why.`;fraga();coach({min:'tanker',farg:me,rub:'Hint',text},text)}}],{namn:'Next',gor:forbi});
   const visaBast=()=>{const m=new Chess(d.fore).move(mv(d.bast.lan));o.onDrag=null;t=++tur;draget(m);o.stapel(d.bast.varde);o.satt(m.after,{last:[m.from,m.to],badge:{s:m.to,k:'bast'},pilar:d.bast.pilar||[]});coach({min:'lugn',k:'bast',rub:`${sv(m.san)} is best`,varde:d.bast.varde,text:d.bast.text},d.bast.text||'');efter()};
   const efter=(igen,u=d.bast.lan)=>o.knappar([...(igen?[{ikon:'omigen',namn:'Again',gor:()=>{uppg();fraga()}},{ikon:'bast',namn:'Best',gor:visaBast}]:[]),{ikon:'testa',namn:'Play on',gor:()=>vidareFran(u)}],{namn:klar?'Next':'Continue',gor:vidare});
   // Solved: play on from the move just made.
   const vidareFran=u=>testa(d.fore,vag(j),{u,sagt:true,last:sist(j-1),bak:()=>{serieRad();vidare()}});
   const dra=async u=>{if(lage!='gor')return;const t2=++tur,m=new Chess(d.fore).move(mv(u)),L=[m.from,m.to],min=()=>!dod&&t2==tur;draget(m);o.satt(m.after,{last:L});
    const ratt=(k,ord,rub,text,v)=>{hittat=true;lat('ratt');o.satt(m.after,{last:L,badge:{s:m.to,k,ord},pilar:k=='bast'?d.bast.pilar||[]:[]});if(v)o.stapel(v);coach({min:k=='bast'?'stolt':'glad',k,rub,varde:v,text},text);efter(k!='bast',u)};
    if(u==d.bast.lan||u.slice(0,4)==d.bast.lan.slice(0,4)&&(u[4]||'q')==(d.bast.lan[4]||'q')||m.san.endsWith('#'))return ratt('bast',ORD[forsok%4],`${sv(m.san)} is best`,m.san.endsWith('#')?'That\'s mate.':d.bast.text,m.san.endsWith('#')?{cp:me=='w'?9999:-9999,mate:0}:d.bast.varde);
    // The grade comes from the same review the game got. Better than in the game counts too, even if there is something better still.
    const over=slutPa(m.after),r=over?null:await doma(vag(j),d.fore,u);if(!min())return;const e=r?.e,v=over?{cp:0,mate:null}:r?.varde,samma=u==d.lan,W=v=>E.win(v.cp,me);
    if(e&&!samma){if(e.kat=='bra')return ratt('bra','Good',`${sv(m.san)} works too`,e.text,v);if(!FEL.includes(e.kat))return ratt('bast',ORD[forsok%4],`${sv(m.san)} is just as good`,e.text,v);
     if(W(v)-W(d.varde)>=6&&e.kat!='blunder')return ratt('bra','',`${sv(m.san)} is better`,`Better than ${sv(d.san)}, but there's one that's better still.`,v)}
    forsok++;lat('fel');const text=samma?d.text:over?'That makes it a draw.':e?.text||'That loses too much.';o.satt(m.after,{last:L,badge:{s:m.to,k:samma?d.kat:'miss'},pilar:samma?d.pilar:e?.pilar||[]});if(v)o.stapel(v);coach({min:'aj',k:samma?d.kat:'miss',rub:samma?`You played ${sv(m.san)}`:`${sv(m.san)} doesn't hold`,varde:v,text},text);
    o.knappar([{ikon:'bast',namn:'Best',gor:visaBast},{ikon:klar?'fram':'stang',namn:klar?'Skip':'Cancel',gor:vidare}],{namn:'Try again',gor:()=>{tur++;uppg();fraga()}});
    // And then the reply is shown on the board.
    if(r?.svar){await wait(1100);if(!min())return;const x=r.svar;draget(x,true);o.satt(x.after,{can:me,last:[x.from,x.to],pilar:[]});
     // And you can go on from there: just move.
     o.onDrag=u2=>testa(x.after,r.vidare,{u:u2,last:[x.from,x.to],H:[{fen:d.fore,last:sist(j-1),v:vag(j),m,svar:x}],bak:()=>{serieRad();uppg();fraga()}})}};
   const serieRad=()=>{under.hidden=!serie;o.q('.gr-dragrad').hidden=!!serie;if(serie)under.innerHTML=`<div class="matare"><b>Mistake ${serie.n}/${serie.av}</b><i style="--v:${(serie.n-1)/serie.av*100}%"></i></div>`};
   serieRad();uppg();fraga()}

  /* ================= the end ================= */
  const mina=()=>D.filter(d=>d.farg==me&&FEL.includes(d.kat)&&d.bast?.lan&&d.bast.lan!=d.lan);
  const kort=(html)=>{sc.querySelector('.slutkort')?.remove();const k=document.createElement('div');k.className='slutkort gr-slut';k.innerHTML=`<div class="kort" role="dialog"><div class="gr-titt">${html[0]}</div>${html[1]}</div>`;sc.append(k);return k};
  function slutet(){prata('');lat('klar');const alla=mina(),dyra=[...alla].filter(d=>d.kat!='slarvigt'||alla.length<3).sort((a,b)=>b.tapp-a.tapp).slice(0,2).sort((a,b)=>a.i-b.i);
   const k=kort([ansikte(dyra.length?'lugn':'stolt'),dyra.length?`<h2>${dyra.length>1?'Two things to take with you':'One thing to take with you'}</h2><ul>${dyra.map(d=>`<li><button data-i="${d.i}">${mini(d)}<span><b>${marke(d.kat,21)}<span>${nr(d)}${d.farg=='w'?' ':''}${figur(esc(sv(d.san)))}</span></b><em>${korta(d.text)}</em></span></button></li>`).join('')}</ul><button class="gron bred" id="trana">Practice the mistakes</button><a class="kn2" href="#granska">Done</a>`:`<h2>No big mistakes</h2><p>You played a clean game. Play another one.</p><a class="gron bred" href="#granska">Done</a>`]);
   k.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{k.remove();ga(+b.dataset.i)});k.onclick=e=>{if(e.target==k){k.remove()}};const t=k.querySelector('#trana');if(t)t.onclick=()=>{k.remove();trana(alla.filter(d=>d.kat!='slarvigt').length?alla.filter(d=>d.kat!='slarvigt'):alla)}}
  function trana(L){let n=0,ratt=0;const slut=()=>{o.q('.gr-serie').hidden=true;o.q('.gr-dragrad').hidden=false;sc.classList.remove('gor')},nasta=()=>{if(n>=L.length){slut();ga(L.at(-1).i,{tyst:true});lat('klar');const k=kort([ansikte(ratt==L.length?'stolt':ratt?'glad':'lugn'),`<h2>${ratt==L.length?'Found them all':ratt?'Nice work':'Those were hard'}</h2><p class="res"><b>${ratt}</b> of ${L.length} found on your own</p><a class="gron bred" href="#granska">Done</a>${ratt<L.length?'<button class="kn2" id="igen">One more time</button>':''}`]);const b=k.querySelector('#igen');if(b)b.onclick=()=>{k.remove();trana(L)};return}
    const d=L[n++];gorOm(d.i,{serie:{n,av:L.length},klar:h=>{if(h)ratt++;nasta()}})};nasta()}
  const mini=d=>{const c=new Chess(d.fore),f=me=='b',xy=s=>{const a='abcdefgh'.indexOf(s[0]),b=+s[1]-1;return f?[7-a,b]:[a,7-b]},pil=(u,c)=>{const[a,b]=[xy(u.slice(0,2)),xy(u.slice(2,4))],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,x2=b[0]+.5,y2=b[1]+.5,hx=x2-ux*.62,hy=y2-uy*.62;return`<path d="M${a[0]+.5} ${a[1]+.5}L${hx} ${hy}" stroke="${c}" stroke-width=".3"/><path d="M${x2} ${y2}L${hx-uy*.42} ${hy+ux*.42}L${hx+uy*.42} ${hy-ux*.42}Z" fill="${c}"/>`};
   return`<span class="gr-mini">${c.board().flat().filter(Boolean).map(p=>{const[a,b]=xy(p.square);return`<i style="left:${a*12.5}%;top:${b*12.5}%">${piece(p.type,p.color)}</i>`}).join('')}<svg viewBox="0 0 8 8">${pil(d.lan,FARG[d.kat])}${pil(d.bast.lan,'#5f9d43')}</svg></span>`};

  /* ---- swipes and keys ---- */
  let ned=null;const bw=o.q('.bw'),fot=o.q('.botten');
  bw.addEventListener('pointerdown',e=>{ned=lage=='gor'||lage=='testa'?null:{x:e.clientX,y:e.clientY}});bw.addEventListener('pointerup',e=>{if(!ned)return;if(lage=='testa'||bw.querySelector('.prom')){ned=null;return}const dx=e.clientX-ned.x,dy=e.clientY-ned.y;ned=null;if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.4)dx<0?i+1<D.length?ga(i+1):slutet():i>0&&ga(i-1)});
  fot.addEventListener('contextmenu',e=>e.preventDefault());
  if(tangent)removeEventListener('keydown',tangent);tangent=e=>{if(e.metaKey||e.ctrlKey||e.altKey||sc.querySelector('.slutkort')||lage=='gor'||lage=='testa')return;const k=e.key;if(k=='ArrowRight')i+1<D.length?ga(i+1):slutet();else if(k=='ArrowLeft')i>0&&ga(i-1);else if(k=='ArrowDown')nasta();else if(k=='ArrowUp')ga(viktig(-1));else return;e.preventDefault()};addEventListener('keydown',tangent);
  // The self-hosted version: ask the coach about the move, with your own Claude.
  egen?.fraga({o,nu:()=>({P,D,i,me}),stanna:()=>{lage='fraga';tur++;prata('')},coach,ater});
  ga(start)}
 return{slut:av}}
