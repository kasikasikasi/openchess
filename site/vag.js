// The path (#lar). The openings page is in oppningar.js. The course is a chessboard standing up: one lesson per square, from the bottom up.
import {S,attRepetera} from './lager.js';
import {kursen,nasta,klar,provKlar,passKlart,harPass} from './kurs.js';
import {ik} from './ikoner.js';
import {marke} from './marken.js';
import {staty} from './statyer.js';
import {topp,bubbla,esc} from './scen.js';
import {piece} from './board.js';
import {spela as lat} from './ljud.js';
import {saga} from './rost.js';

/* ---------- the look ---------- */
let css=null;export const stilmall=()=>css??=new Promise(r=>{const l=document.createElement('link');l.rel='stylesheet';l.href='vag.css';l.onload=l.onerror=()=>r();document.head.append(l)});
export const kugge=`<a class="kn" href="#installningar" aria-label="Settings">${ik('kugge',24)}</a>`;
const r1=n=>Math.round(n*10)/10,lugn=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- the shape of the square ---------- */
// Everything is computed in a grid where the board's squares are 180 wide and 145 high. K is how much the board leans back.
const K=.805,DJUP=6,TAL=['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'];
const tal=n=>TAL[n]||String(n);
// A square standing on its corner with rounded corners, flattened by K. b = half the width, r = corner radius, h = how far the side reaches down.
const romb=(b,r,h=0)=>{const A=b+r*.4142,q=r*.7071,p=(x,y,n=0)=>`${r1(x)} ${r1(y*K+n)}`,e=`${r} ${r1(r*K)} 0 0 1 `;
 return`M${p(-q,-A+q)}A${e}${p(q,-A+q)}L${p(A-q,-q)}A${e}${r1(b)} 0${h?`V${h}`:''}A${e}${p(A-q,q,h)}L${p(q,A-q,h)}A${e}${p(-q,A-q,h)}L${p(-A+q,q,h)}A${e}${r1(-b)} ${h}${h?'V0':''}A${e}${p(-A+q,-q)}Z`};
const rund=(b,h=0)=>`M${-b} 0A${b} ${r1(b*K)} 0 0 1 ${b} 0${h?`V${h}`:''}A${b} ${r1(b*K)} 0 0 1 ${-b} ${h}Z`;
const VB='viewBox="-66 -54 132 120"',FORM={lektion:[romb(65,23),romb(65,23,DJUP)],prov:[rund(50),rund(50,DJUP)]};
const HIT=[romb(74,10,DJUP),rund(54,DJUP)];
// The statue becomes one image per kind instead of thirty svgs: the phone draws it once and then only moves the image.
const BILD={};const statybild=t=>BILD[t]??='data:image/svg+xml,'+encodeURIComponent(staty(t).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="200" height="380" ').replace('</defs>','<radialGradient id="fot"><stop offset=".45" stop-opacity=".42"/><stop offset="1" stop-opacity="0"/></radialGradient></defs><ellipse cx="50" cy="180" rx="44" ry="10" fill="url(#fot)"/>'));
const RAD=['p','q','n','k','p','b','r','q','p','k','n','r','b'];

/* ---------- where everything is ---------- */
// Row 0 is the bottom of the section. Every other row has squares left and right, every other one square in the middle. par says which comes first:
// the sections of a part lie close together, and the name at the bottom left says which one you are in. Between the parts there is space and a heading.
function lagg(kurs){let hoger=0,s=0,par=0;return kurs.map((a,i)=>{const saker=[...a.lektioner.map(l=>({typ:'lektion',id:l.id,l,a})),...(a.prov?[{typ:'prov',id:a.id,a}]:[])],rutor=[],stat=[],sid=r=>(r+par)%2==0,min=par,ny=i==0||kurs[i-1].sektion!=a.sektion,sist=i==kurs.length-1,byte=!sist&&kurs[i+1].sektion!=a.sektion;
 saker.forEach((x,r)=>{if(!sid(r))rutor.push({...x,r,x:0});else{rutor.push({...x,r,x:hoger?1:-1});stat.push({r,x:hoger?-1:1,t:RAD[s++%RAD.length]});hoger^=1}});if(ny&&i)rutor[0].hopp=true;
 let n=saker.length;if(sist){if(!sid(n))n++;stat.push({r:n,x:-1,t:'q'},{r:n,x:1,t:'k'});n++}else if(byte){n+=sid(n)?2:3}
 const p={a,i,rutor,stat,par:min,rader:n,byte};par=byte?0:(par+n)%2;return p})}

const gjord=x=>x.typ=='prov'?provKlar(x.id):klar(x.id);
const resultat=x=>x.typ=='prov'?S.prov[x.id]:S.kurs[x.id];
const perfekt=x=>{const r=resultat(x);return!!r&&r.av>0&&r.b>=r.av};
const nyckel=x=>x.typ+'-'+x.id;
const namn=x=>x.typ=='prov'?'Test':x.l.namn;

let minne=null; // {top, klara:Set, nasta} from when the path was left, so it can show what has happened since

export async function vagen(el){
 const[kurs,N,,pass]=await Promise.all([kursen(),nasta(),stilmall(),harPass()]),rep=attRepetera().length,plan=lagg(kurs),repa=pass&&!passKlart()&&(rep>2||!N),nid=N&&N.typ+'-'+N.id;
 const alla=plan.flatMap(p=>p.rutor.map(x=>({...x,p}))),hitta=k=>alla.find(x=>nyckel(x)==k);
 const klara=new Set(alla.filter(gjord).map(nyckel)),nya=minne?[...klara].filter(k=>!minne.klara.has(k)):[];
 const ruta=(x,p)=>{const k=nyckel(x),ny=nya.includes(k),[f,kant]=FORM[x.typ];return`<button class="ruta ${x.typ} ${klara.has(k)&&!ny?'gjord':''} ${k==(minne&&nya.length?minne.nasta:nid)?'nasta':''} ${x.hopp?'hopp':''}" data-k="${k}" style="--x:${x.x};--y:${p.rader-x.r-.5}" aria-label="${esc(namn(x))}${klara.has(k)?', done':''}"><svg class="kant" ${VB}><path class="traff" d="${HIT[x.typ=='prov'?1:0]}"/><path class="djup" d="${kant}"/></svg><span class="lock"><svg ${VB}><path class="dim" d="${f}"/><path class="full" d="${f}"/><path class="ljus" d="${f}"/></svg>${ny?`<svg class="blixt" ${VB}><path d="${f}"/></svg>`:''}${ik(x.typ=='prov'?'prov':x.l.ikon,x.typ=='prov'?62:48)}${perfekt(x)?`<i class="alltratt">${marke('bast',24)}</i>`:''}</span></button>`};
 // The board behind. On a computer it goes on to the sides and fades out.
 const falt=p=>{const rader=k=>{let d='';for(let r=p.par;r<p.rader;r+=2)for(const x of[-k,k])d+=`M${x*90} ${r1((p.rader-r-1.5)*72.5)}l90 72.5-90 72.5-90-72.5Z`;return d};return`<svg class="falt" viewBox="-180 0 360 ${p.rader*72.5}"><path d="${rader(1)}"/>${[3,5,7].map((k,i)=>`<path class="bred" opacity="${[.6,.32,.12][i]}" d="${rader(k)}"/>`).join('')}</svg>`};
 el.innerHTML=`<div class="vag"><div class="rull"><div class="bana">${[...plan].reverse().map(p=>`<section class="avsnitt" data-i="${p.i}" aria-label="${esc(p.a.namn)}" style="--farg:${p.a.farg};--rader:${p.rader}"><div class="yta">${falt(p)}${p.stat.map(s=>`<img class="staty" alt="" draggable="false" src="${statybild(s.t)}" style="--x:${s.x};--y:${p.rader-s.r-.5}">`).join('')}${p.rutor.map(x=>ruta(x,p)).join('')}${p.byte?`<b class="skarv"><small>Next part</small>${esc(plan[p.i+1].a.sektion)}</b>`:''}</div></section>`).join('')}<div class="skylt" hidden><b>Next</b></div></div></div>
 <div class="ovan">${topp({titel:`${ik('lar',24)}Learn`,hoger:kugge,jag:true})}<div class="prat"></div></div>
 <div class="nedan"><i class="ton"></i><i class="ton"></i><div class="rad"><h2></h2><button class="hit" aria-label="To the next lesson" tabindex="-1">${ik('upp',26)}</button></div><div class="knappar"><button class="gra lista-k" aria-label="More" aria-expanded="false">${ik('lista',28)}</button><a class="gron"></a></div></div></div>`;
 if(el.isConnected)document.body.classList.add('pa-vag');
 const q=s=>el.querySelector(s),rull=q('.rull'),bana=q('.bana'),skylt=q('.skylt'),hit=q('.hit'),prat=q('.prat');
 // the coach and the green button
 const sager=repa?rep>2?`${tal(rep)} positions you missed are ready for another go.`:'Five mixed ones today, so it sticks.':!N?"You've walked the whole path! Now we do real positions.":N.typ=='prov'?N.a.prov.in||`Time for the test. Everything from ${N.a.namn}, all mixed up.`:N.l.in;
 // Just finished a lesson: first what you can do now, then what is waiting.
 const nyss=nya.map(k=>hitta(k)?.l?.kan).filter(Boolean).at(-1),prata=()=>{prat.innerHTML=bubbla({min:!N&&!repa?'stolt':'lugn',text:esc(sager)})};if(nyss){prat.innerHTML=bubbla({min:'glad',text:esc(nyss)});prat.classList.add('nyss');saga(nyss);setTimeout(()=>{if(!dod){prat.classList.remove('nyss');prata()}},5200)}else prata();
 const G=q('.gron');G.href=repa?'#repetera':N?N.href:'#stallningar';G.textContent=repa?"Today's practice":!N?'What would you do?':N.typ=='prov'?'Take the test':'Next lesson';

 /* ---- sizes ---- */
 let u,s,hojd,fonster,luft=0,topar=[];
 const mat=()=>{const b=rull.clientWidth;u=Math.min((b-30)/4,b>=900?100:96);s=u*K;q('.vag').style.setProperty('--u',u+'px');hojd=rull.clientHeight;const o=q('.ovan').offsetHeight,n=q('.nedan').offsetHeight;q('.vag').style.setProperty('--ovan',o+'px');q('.vag').style.setProperty('--nedan',n+'px');fonster=[o,hojd-n];
  topar=[];let y=0;for(const p of[...plan].reverse()){topar.push({p,y});y+=p.rader*s}
  // A short course sits at the bottom instead of hanging from the ceiling.
  luft=Math.max(0,Math.floor(hojd-o-n-52-s*.6-y));q('.vag').style.setProperty('--luft',luft+'px')};
 const yta=()=>fonster[0]+s*.6+luft; // same as .bana has at the top in vag.css
 const mitt=k=>{const x=hitta(k);if(!x)return null;const t=topar.find(t=>t.p==x.p);return{x:x.x*u,y:t.y+yta()+(x.p.rader-x.r-.5)*s,r:x}};
 const plats=k=>{const m=mitt(k);return m?m.y-(fonster[1]-Math.max(74,(fonster[1]-fonster[0])*.345)):0};
 const satt=k=>{const m=mitt(k);skylt.hidden=!m;if(!m)return;skylt.style.transform=`translate(${m.x}px,${m.y-(m.r.typ=='prov'?50:62)*K*u/90}px)`};
 const till=(y,mjukt=!lugn())=>rull.scrollTo({top:y,behavior:mjukt?'smooth':'instant'});

 /* ---- what follows along when scrolling ---- */
 let nu=-1,vilken=0,vantar=0,dolj='';const H=q('.nedan h2'),T=el.querySelectorAll('.ton');let mal=null;
 const folj=()=>{vantar=0;const y=rull.scrollTop,linje=y+fonster[0]+(fonster[1]-fonster[0])*.62,t=topar.findLast(t=>t.y+yta()<=linje)||topar[0];
  H.classList.toggle('tyst',t.p.byte&&linje<t.y+yta()+s*1.9);
  if(t.p.i!=nu){nu=t.p.i;const n=T[vilken^=1];n.style.setProperty('--farg',t.p.a.farg);n.classList.add('pa');T[vilken^1].classList.remove('pa');H.textContent=t.p.a.namn;if(H.animate&&!lugn())H.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:180,easing:'ease-out'})}
  const d=mal==null?'':mal-y<fonster[0]+20?'upp':mal-y>fonster[1]-20?'ner':'';if(d!=dolj){dolj=d;hit.classList.toggle('pa',!!d);hit.tabIndex=d?0:-1;if(d)hit.classList.toggle('ner',d=='ner')}};
 const rullar=()=>{vantar||=requestAnimationFrame(folj)};rull.addEventListener('scroll',rullar,{passive:true});rull.addEventListener('touchstart',()=>{},{passive:true});
 hit.onclick=()=>{lat('tryck');till(plats(nid))};

 /* ---- start in the right place ---- */
 mat();mal=nid?mitt(nid)?.y:null;const forst=minne&&nya.length?minne.nasta:nid;satt(forst);
 till(minne&&(minne.annan||nya.length)?minne.top:nid?plats(nid):0,false);folj();
 let dod=false;const vanta=ms=>new Promise(r=>setTimeout(r,ms));
 // Back from a finished lesson: the square fills, then the sign moves on.
 if(nya.length)(async()=>{await vanta(380);skylt.classList.add('borta');for(const k of nya){if(dod)return;const b=q(`[data-k="${k}"]`);b?.classList.add('gjord','fylls');b?.classList.remove('nasta');lat('ratt');await vanta(260)}await vanta(240);if(dod)return;if(!nid){skylt.hidden=true;return}satt(nid);skylt.classList.remove('borta');q(`[data-k="${nid}"]`)?.classList.add('nasta');if(minne?.nasta!=nid)till(plats(nid))})();

 /* ---- tap a square ---- */
 let ruta0=null;const stang=()=>{ruta0?.classList.remove('vald');ruta0=null;q('.info')?.remove()};
 const ga=(x,annan)=>{spara0(annan);location.hash=x.typ+'-'+x.id};
 const spara0=annan=>{minne={top:rull.scrollTop,klara,nasta:nid,annan}};
 rull.addEventListener('click',e=>{const b=e.target.closest('.ruta');if(!b){if(!e.target.closest('.info'))stang();return}lat('tryck');const k=b.dataset.k,x=hitta(k);if(k==nid)return ga(x,false);if(ruta0==b)return stang();stang();ruta0=b;b.classList.add('vald');
  const m=mitt(k),r=resultat(x),d=document.createElement('div'),upp=m.y-rull.scrollTop>fonster[0]+230,brett=Math.min(rull.clientWidth-24,268),vx=Math.max(-rull.clientWidth/2+12,Math.min(rull.clientWidth/2-12-brett,m.x-brett/2));d.className='info '+(upp?'over':'under');d.style.cssText=`--farg:${x.a.farg};width:${brett}px;left:calc(50% + ${vx}px);--pil:${m.x-vx}px;top:${m.y+(upp?-54:62)*u/90}px`;
  d.innerHTML=`<b>${x.typ=='prov'?`Test: ${esc(x.a.namn)}`:esc(x.l.namn)}</b>${r?.av?`<span>${r.b} of ${r.av}</span>`:''}<button>Start</button>`;d.querySelector('button').onclick=()=>ga(x,true);bana.append(d);
  const R=d.getBoundingClientRect();if(R.bottom>fonster[1]+8)rull.scrollBy({top:R.bottom-fonster[1]+16,behavior:lugn()?'instant':'smooth'});else if(R.top<fonster[0])rull.scrollBy({top:R.top-fonster[0]-12,behavior:lugn()?'instant':'smooth'})});

 /* ---- the drawer ---- */
 const L=q('.lista-k');let lada=null;
 const oppen=pa=>{L.setAttribute('aria-expanded',pa);L.innerHTML=ik(pa?'stang':'lista',28);L.setAttribute('aria-label',pa?'Close':'More')};
 const stangLada=()=>{if(!lada)return;const l=lada;lada=null;oppen(false);l.classList.add('ut');setTimeout(()=>l.remove(),lugn()?0:200)};
 const prick=f=>`<i class="prick" style="--farg:${f}"><svg viewBox="-66 -54 132 120"><path d="${FORM.lektion[1]}" class="djup"/><path d="${FORM.lektion[0]}" class="full"/></svg></i>`;
 const visaLada=()=>{stang();oppen(true);lada=document.createElement('div');lada.className='lada';
  const rad=(href,ikon,t,h='')=>`<li><a href="${href}">${ik(ikon,28)}<span class="t">${t}</span>${h}</a></li>`;
  lada.innerHTML=`<div class="bak"></div><div class="ark" role="dialog" aria-label="More"><ul class="lista">${repa&&N?rad(N.href,N.typ=='prov'?'prov':N.l.ikon,N.typ=='prov'?'Take the test':'Next lesson'):''}${pass&&!repa?rad('#repetera','repetition',"Today's practice",passKlart()?marke('ratt',24):''):''}${rad('#stallningar','oga','What would you do?')}${plan.some(p=>p.a.oppningar)?rad('#bibliotek','karta','Openings'):''}<li><button class="avs">${ik('lista',28)}<span class="t">All sections</span></button></li></ul></div>`;
  q('.vag').append(lada);lada.querySelector('.bak').onclick=stangLada;
  lada.querySelector('.avs').onclick=()=>{const a=lada.querySelector('.ark');a.innerHTML=`<ul class="lista avsnitten">${plan.map(p=>`${p.a.sektion&&p.a.sektion!=plan[p.i-1]?.a.sektion?`<li class="sek">${esc(p.a.sektion)}</li>`:''}<li><button data-i="${p.i}">${prick(p.a.farg)}<span class="t">${esc(p.a.namn)}</span><span class="r">${p.rutor.filter(gjord).length} of ${p.rutor.length}</span></button></li>`).join('')}</ul>`;a.querySelectorAll('button').forEach(b=>b.onclick=()=>{const p=plan[b.dataset.i];stangLada();till(plats(nyckel(p.rutor.find(x=>!gjord(x))||p.rutor[0])))})}};
 L.onclick=()=>{lat('tryck');lada?stangLada():visaLada()};
 const tangent=e=>{if(e.key=='Escape'){stang();stangLada()}};addEventListener('keydown',tangent);
 // The screen turns, the address bar folds in, the font lands: recompute and keep what was visible.
 let rort=false;for(const h of['touchmove','wheel','keydown'])rull.addEventListener(h,()=>rort=true,{passive:true,once:true});
 const matt=()=>[rull,q('.ovan'),q('.nedan')].map(e=>e.clientWidth+'x'+e.clientHeight).join(),start=()=>till(minne&&(minne.annan||nya.length)?minne.top:nid?plats(nid):0,false);
 const andrad=()=>{const y=mal!=null?mal-rull.scrollTop:null;mat();mal=nid?mitt(nid)?.y:null;satt(q('.ruta.nasta')?.dataset.k||nid);stang();if(!rort)start();else if(y!=null&&y>fonster[0]&&y<fonster[1])till(mal-y,false);folj()};
 let mattet=matt();const ro=new ResizeObserver(()=>{if(!q('.ovan'))return;const b=matt();if(b!=mattet){mattet=b;andrad()}});[rull,q('.ovan'),q('.nedan')].forEach(e=>ro.observe(e));
 G.addEventListener('click',()=>spara0(false));
 return()=>{dod=true;if(!minne||minne.klara!=klara)minne={top:rull.scrollTop,klara,nasta:nid,annan:true};cancelAnimationFrame(vantar);ro.disconnect();removeEventListener('keydown',tangent);if(el.isConnected)document.body.classList.remove('pa-vag')}}
