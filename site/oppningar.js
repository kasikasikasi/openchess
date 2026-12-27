// The openings. #bibliotek: the course lessons and every opening that has a name. #oppning-<id>: look at one, play it yourself, get it checked off.
// The list comes from oppningar.json (skript/bygg-oppningar.mjs). What you have done is saved in S.oppn {id: day}.
import {Chess} from './chess.js';
import {S,spara,idag} from './lager.js';
import {kursen,klar} from './kurs.js';
import {ik,figur} from './ikoner.js';
import {marke} from './marken.js';
import {scen,topp,esc} from './scen.js';
import {mv,sv,pname} from './brade.js';
import {piece} from './board.js';
import {spela as lat,draget} from './ljud.js';
import {tyst} from './rost.js';
import {stilmall} from './vag.js';
import {historik} from './historik.js';

const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',DEL=[['w','As White'],['b','As Black']];
const GRUPP=[['e4e5','1.e4 e5'],['e4','1.e4, Black plays something else'],['d4','1.d4'],['ovr','Other first moves']];
// Which lesson teaches the opening, by the color you have.
const LEKTION={'italian-game':{w:'italienska',b:'svart-italienskt'},'ruy-lopez':{b:'svart-spanskt'},'scotch-game':{b:'svart-skotskt'},'three-knights-opening':{b:'svart-skotskt'},'bishops-opening':{b:'svart-tidigt'},'kings-pawn-game':{b:'svart-tidigt'},'london-system':{b:'mot-london'},'queens-gambit':{b:'mot-damgambit'},'queens-gambit-declined':{b:'mot-damgambit'},'scandinavian-defense':{w:'mot-skandinaviskt'},'caro-kann-defense':{w:'mot-caro'},'sicilian-defense':{w:'mot-sicilianskt'},'french-defense':{w:'mot-franskt'},'philidor-defense':{w:'mot-philidor'},'petrovs-defense':{w:'mot-petrov'}};
let F=null;const familjerna=()=>F??=fetch('oppningar.json').then(r=>r.ok?r.json():Promise.reject(new Error(r.status))).then(x=>x.fam).catch(e=>{F=null;throw e});
const dela=h=>h.match(/[a-h]\d[a-h]\d[NBRQ]?/g)?.map(u=>u.toLowerCase())||[];
const fenEfter=(drag,n=drag.length)=>{const c=new Chess();for(const u of drag.slice(0,n))c.move(mv(u));return c.fen()};
export const gjord=id=>!!S.oppn?.[id];

/* ---------- how often you meet it yourself ---------- */
// chess.com writes the names without apostrophes and hyphens. The longest beginning that fits is used.
const rena=s=>s.normalize('NFD').replace(/[\u0300-\u036f'’]/g,'').replace(/-/g,' ').toLowerCase().trim();
const EGNA={'giuoco piano':'italian-game','evans gambit':'italian-game','kings pawn':'kings-pawn-game','queens pawn opening accelerated london':'london-system','queens pawn opening zukertort chigorin':'queens-pawn-game','queens pawn':'queens-pawn-game','reti':'reti-opening','birds':'bird-opening','kings fianchetto':'hungarian-opening','nimzowitsch larsen':'nimzo-larsen-attack','polish':'polish-opening','van t kruijs':'vant-kruijs-opening','pircs':'pirc-defense','owens':'owen-defense','kings gambit':'kings-gambit','vienna':'vienna-game','queens gambit':'queens-gambit','dutch':'dutch-defense','slav':'slav-defense','grob':'grob-opening','ware':'ware-opening','anderssens':'anderssens-opening','mieses':'mieses-opening','saragossa':'saragossa-opening','old benoni':'benoni-defense','benoni':'benoni-defense','danish':'danish-gambit','englund':'englund-gambit','budapest':'indian-defense','st george':'st-george-defense','barnes':'barnes-opening','goldsmith':'goldsmith-defense','center':'center-game','trompowsky':'trompowsky-attack','ponziani':'ponziani-opening','elephant':'elephant-gambit','latvian':'latvian-gambit','amar':'amar-opening','clemenz':'clemenz-opening','colle':'colle-system','torre':'torre-attack','catalan':'catalan-opening','grunfeld':'grunfeld-defense','tarrasch':'tarrasch-defense','benko':'benko-gambit','veresov':'richter-veresov-attack','blackmar diemer':'blackmar-diemer-gambit'};
let egna=null;const mina=fam=>egna??=historik().then(R=>{const N=[...fam.map(f=>[rena(f.e),f.id]),...Object.entries(EGNA)].sort((a,b)=>b[0].length-a[0].length),m={};for(const r of R){const o=rena(r.o||'');if(!o)continue;const id=N.find(([n])=>o.startsWith(n))?.[1];if(!id)continue;const x=m[id]??={n:0,p:0,w:0,b:0};x.n++;x.p+=r.r;x[r.f]++}return m}).catch(()=>({}));
// An opening is done when it has been played without help, or when the lesson about it is done.
const klarOpp=f=>gjord(f.id)||Object.values(LEKTION[f.id]||{}).some(l=>klar(l));

/* ---------- the list ---------- */
const mini=(fen,vand)=>`<span class="mini" data-f="${esc(fen)}" data-v="${vand?'b':'w'}"></span>`,bock=px=>`<i class="gjord">${marke('ratt',px)}</i>`;
const rita=m=>{const v=m.dataset.v=='b';let h='';m.dataset.f.split(' ')[0].split('/').forEach((rad,r)=>{let f=0;for(const c of rad){if(+c){f+=+c;continue}const x=v?7-f:f,y=v?7-r:r;h+=`<i style="left:${x*12.5}%;top:${y*12.5}%">${piece(c.toLowerCase(),c<'a'?'w':'b')}</i>`;f++}});m.innerHTML=h};
let minne={flik:null,sok:'',top:0};
export async function bibliotek(el){const[kurs]=await Promise.all([kursen(),stilmall()]),O=kurs.filter(a=>a.oppningar).flatMap(a=>a.lektioner.map(l=>({...l,a}))),fen=l=>l.brade||l.steg?.[0]?.fen||START,farg=l=>l.farg||l.som||(l.steg?.[0]?.ner||fen(l).split(' ')[1]);let dod=false;
 minne.flik??='kurs';el.innerHTML=`<div class="bibl">${topp({titel:'Openings',bak:'#lar'})}<div class="sida"><div class="flikar2" role="tablist">${[['kurs','Your course'],['alla','All openings']].map(([k,n])=>`<button role="tab" data-k="${k}">${n}</button>`).join('')}</div><div class="plats"></div></div></div>`;
 const q=s=>el.querySelector(s),io=new IntersectionObserver(E=>E.forEach(e=>{if(e.isIntersecting){rita(e.target);io.unobserve(e.target)}}),{rootMargin:'400px'}),bilda=()=>el.querySelectorAll('.mini:empty').forEach(m=>io.observe(m));
 const matare=(n,av)=>`<div class="hurlangt"><b>${n} of ${av} done</b><i style="--v:${n/av*100}%"></i></div>`;
 const kursvy=()=>{const nasta=O.find(l=>!klar(l.id));q('.plats').innerHTML=matare(O.filter(l=>klar(l.id)).length,O.length)+DEL.map(([k,n])=>{const L=O.filter(l=>farg(l)==k);return L.length?`<section><h2>${n}</h2><div class="opp">${L.map(l=>{const a=klar(l.id);return`<a href="#lektion-${l.id}" class="${a?'klar':l==nasta?'nasta':''}" aria-label="${esc(l.namn)}${a?', done':''}"><span class="ram">${mini(fen(l),k=='b')}${a?bock(44):''}</span><b>${esc(l.namn)}</b></a>`}).join('')}</div></section>`:''}).join('');bilda()};
 async function allavy(){const P=q('.plats');let fam;try{fam=await familjerna()}catch{P.innerHTML="<p>Couldn't load the list. Check your connection and try again.</p>";return}const M=await mina(fam);if(dod||minne.flik!='alla')return;
  const vand=f=>f.v=='b',sida=f=>f.v=='b'?'Black':'White',ordna=L=>[...L].sort((a,b)=>(M[b.id]?.n||0)-(M[a.id]?.n||0)||b.l.length-a.l.length||a.n.localeCompare(b.n,'en'));
  const rad=f=>{const m=M[f.id],a=klarOpp(f);return`<a href="#oppning-${f.id}" class="${a?'klar':''}" data-id="${f.id}" aria-label="${esc(f.n)}${a?', done':''}">${mini(fenEfter(dela(f.h),f.b),vand(f))}<span class="t"><b>${esc(f.n)}</b><span>${m?`${m.n} ${m.n==1?'game':'games'}, ${Math.round(m.p/m.n*100)}%`:sida(f)}</span></span>${a?bock(34):ik('fram',22)}</a>`};
  P.innerHTML=matare(fam.filter(klarOpp).length,fam.length)+`<label class="sok">${ik('granska',22)}<input type="search" placeholder="Search" aria-label="Search openings" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" value="${esc(minne.sok)}"></label>${GRUPP.map(([g,n])=>`<section><h2>${n}</h2><div class="rader">${ordna(fam.filter(f=>f.g==g)).map(rad).join('')}</div></section>`).join('')}<p class="tomt" hidden>No opening by that name.</p>`;bilda();
  const s=q('.sok input'),hitta=()=>{minne.sok=s.value;const x=s.value.trim().toLowerCase();let n=0;el.querySelectorAll('.rader a').forEach(a=>{const f=fam.find(f=>f.id==a.dataset.id),ja=!x||(f.n+' '+f.e).toLowerCase().includes(x)||x.length>2&&f.l.some(l=>l[0].toLowerCase().includes(x));a.hidden=!ja;n+=ja});el.querySelectorAll('.bibl section').forEach(d=>d.hidden=!d.querySelector('a:not([hidden])'));q('.tomt').hidden=n>0;bilda()};s.oninput=hitta;if(minne.sok)hitta()}
 const visa=async k=>{minne.flik=k;el.querySelectorAll('.flikar2 button').forEach(b=>b.setAttribute('aria-selected',b.dataset.k==k));await(k=='kurs'?kursvy():allavy())};
 el.querySelectorAll('.flikar2 button').forEach(b=>b.onclick=()=>{if(minne.flik==b.dataset.k)return;lat('tryck');minne.top=0;scrollTo(0,0);visa(b.dataset.k)});
 await visa(minne.flik);if(minne.top)requestAnimationFrame(()=>scrollTo(0,minne.top));const rulla=()=>{if(!dod&&el.isConnected)minne.top=scrollY};addEventListener('scroll',rulla,{passive:true});
 return()=>{dod=true;removeEventListener('scroll',rulla);io.disconnect()}}

/* ---------- one opening ---------- */
const SLUT=['There, that one sticks.','Nice. You know that one now.','Done. One more in the backpack.','There we go! Like an old legionary.'];
export async function oppning(el,id){await stilmall();let fam;try{fam=await familjerna()}catch{location.hash='bibliotek';return}const f=fam.find(x=>x.id==id);if(!f){location.hash='bibliotek';return}
 const M=(await mina(fam))[id],o=scen(el,{titel:esc(f.n),bak:'#bibliotek'});o.q('.scen').classList.add('oppn');let dod=false,varv=0,rad={n:'',drag:dela(f.h)},i=0,san=[];
 // The side you usually have against it. Otherwise the one that owns the opening.
 let jag=M&&M.w!=M.b?M.w>M.b?'w':'b':f.v;const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const lek=()=>LEKTION[id]?.[jag]||Object.values(LEKTION[id]||{})[0];
 const ny=()=>{const c=new Chess();san=rad.drag.map(u=>c.move(mv(u)))},sist=k=>k?[san[k-1].from,san[k-1].to]:null,fen=k=>k?san[k-1].after:START;
 const lista=(kan=true)=>{const synliga=kan?san:san.slice(0,i),u=o.under(`<div class="oppdrag"><button class="kn" data-d="-1" aria-label="Previous move">${ik('bakat',26)}</button><div class="drag">${synliga.map((m,k)=>`${k%2?'':`<span>${k/2+1}.</span>`}<button data-i="${k+1}" class="${k+1==i?'pa':''}" ${kan?'':'disabled'}>${figur(sv(m.san),m.color)}</button>`).join('')}</div><button class="kn" data-d="1" aria-label="Next move">${ik('fram',26)}</button></div>`);
  u.querySelectorAll('[data-d]').forEach(b=>{b.disabled=!kan||(b.dataset.d<0?i<1:i>=san.length);b.onclick=()=>ga(i+ +b.dataset.d,true)});u.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>ga(+b.dataset.i,true));const p=u.querySelector('.pa'),r=u.querySelector('.drag');if(p)r.scrollLeft=p.offsetLeft+p.offsetWidth/2-r.clientWidth/2;else r.scrollLeft=0};
 const ga=(k,later)=>{if(k<0||k>san.length)return;const fram=k==i+1;i=k;o.onDrag=null;o.satt(fen(i),{last:sist(i)});if(later&&k)draget(san[k-1]);lista()};
 const knappar=()=>o.knappar([...(f.l.length?[{ikon:'lista',namn:'Variations',gor:varianter}]:[]),{ikon:'uppdatera',namn:'Switch sides',gor:()=>{jag=jag=='w'?'b':'w';o.flip=jag=='b';lat('tryck');ga(i);knappar()}},...(lek()?[{ikon:'lar',namn:'Lesson',gor:()=>location.hash='lektion-'+lek()}]:[])],{namn:'Practice',gor:()=>ova(gjord(id)&&!rad.n?2:1)});
 function titta(tala=true){varv++;o.flip=jag=='b';ny();i=rad.n?san.length:Math.min(f.b,san.length);ga(i);const del=M?`<p class="egna">${M.n} ${M.n==1?'game':'games'}, ${Math.round(M.p/M.n*100)}% of the points</p>`:'';o.coach({min:'lugn',k:!rad.n&&klarOpp(f)?'ratt':undefined,rub:rad.n?esc(rad.n):klarOpp(f)?'Done':undefined,text:rad.n?undefined:f.i,extra:rad.n?'':del,saga:tala?undefined:false});knappar()}
 // First with arrows, then without. Only then is it done.
 async function ova(steg){const v=++varv,c=new Chess(),lever=()=>!dod&&v==varv;tyst();i=0;o.flip=jag=='b';let miss=0,last=null;o.coach({min:'lugn',farg:jag,rub:jag=='w'?"You're White":"You're Black",text:steg==1?'Follow along first. Move where the arrow points.':'And now without arrows. Do you remember?'});
  const rita=()=>{o.satt(c.fen(),{can:c.turn()==jag?jag:undefined,last,pilar:c.turn()==jag&&(steg==1||miss>1)?[rad.drag[i].slice(0,4)]:[],rutor:miss==1&&steg==2?[rad.drag[i].slice(0,2)]:[]});lista(false)};
  o.knappar([{ikon:'stang',namn:'Stop',gor:()=>titta(false)},{ikon:'visa',namn:'Show',gor:()=>{miss=2;rita()}}]);
  const gor=async u=>{const m=c.move(mv(u));last=[m.from,m.to];i++;miss=0;draget(m,m.color!=jag);rita()};
  const vidare=async()=>{while(lever()&&i<rad.drag.length&&c.turn()!=jag){await wait(i?520:650);if(!lever())return;await gor(rad.drag[i])}if(!lever())return;if(i>=rad.drag.length)return klart();rita()};
  const klart=async()=>{o.onDrag=null;if(steg==1){await wait(500);if(lever())ova(2);return}
   if(!rad.n){(S.oppn??={})[id]=idag();spara()}lat('klar');o.satt(c.fen(),{last,badge:{s:last[1],k:'ratt',ord:'Done'}});const L=lek(),nasta=fam.filter(x=>!klarOpp(x)),N=nasta.find(x=>x.g==f.g)||nasta[0];
   o.coach({min:'stolt',k:'ratt',rub:rad.n?esc(rad.n):`${esc(f.n)}, done`,text:SLUT[Object.keys(S.oppn||{}).length%SLUT.length]});lista();
   o.knappar([{ikon:'omigen',namn:'Again',gor:()=>ova(2)},...(f.l.length?[{ikon:'lista',namn:'Variations',gor:varianter}]:[])],L&&!klar(L)?{namn:'The lesson',gor:()=>location.hash='lektion-'+L}:N?{namn:'Next',ikon:'pil',gor:()=>location.hash='oppning-'+N.id}:{namn:'All',gor:()=>location.hash='bibliotek'})};
  o.onDrag=async u=>{if(!lever()||c.turn()!=jag)return;const ska=rad.drag[i];if(u.slice(0,4)==ska.slice(0,4)){await gor(ska);return vidare()}
   miss++;lat('fel');const x=new Chess(c.fen()),m=x.move(mv(u)),p=pname(c.get(ska.slice(0,2)).type),B={pawn:'The pawn',knight:'The knight',bishop:'The bishop',rook:'The rook',queen:'The queen',king:'The king'};o.satt(x.fen(),{last:[m.from,m.to],badge:{s:m.to,k:'miss'}});const rock=/^O-O/.test(c.move(mv(ska)).san);c.undo();o.coach({min:'aj',k:'miss',rub:`Not ${sv(m.san)} here`,text:rock?'The king needs to get safe now.':miss>1?`${B[p]} goes to ${ska.slice(2,4)}.`:`${B[p]} on ${ska.slice(0,2)} is up.`});await wait(800);if(lever())rita()};
  rita();vidare()}
 function varianter(){const d=document.createElement('div');d.className='ark-bak';d.innerHTML=`<div class="arket" role="dialog" aria-label="Variations"><header><b>${f.l.length} ${f.l.length==1?'variation':'variations'}</b><button class="kn" aria-label="Close">${ik('stang',22)}</button></header>${f.l.length>12?`<label class="sok">${ik('granska',22)}<input type="search" placeholder="Search" aria-label="Search variations" autocomplete="off" autocapitalize="off" spellcheck="false"></label>`:''}<div class="val-l"><button data-i="-1">Main line</button>${f.l.map((l,k)=>`<button data-i="${k}">${esc(l[0])}</button>`).join('')}</div></div>`;o.q('.scen').append(d);const stang=()=>d.remove();d.onclick=e=>{if(e.target==d)stang()};d.querySelector('header .kn').onclick=stang;
  d.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const l=f.l[b.dataset.i];rad=l?{n:l[0],drag:dela(l[1])}:{n:'',drag:dela(f.h)};stang();lat('tryck');titta(false)});const s=d.querySelector('input');if(s)s.oninput=()=>{const x=s.value.trim().toLowerCase();d.querySelectorAll('[data-i]').forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(x))}}
 titta();const tangent=e=>{if(o.onDrag)return;if(e.key=='ArrowLeft')ga(i-1,true);if(e.key=='ArrowRight')ga(i+1,true)};addEventListener('keydown',tangent);
 return{slut:()=>{dod=true;varv++;removeEventListener('keydown',tangent);o.slut()}}}
