// The entrance: the tabs, the routes and the startup. Each view is its own module that is only loaded when needed.
import {S,spara,koppla,vidByte,skicka,attRepetera,KEY} from './lager.js';
import {AGARE,HEMMA,WEBB} from './agare.js';import {ik} from './ikoner.js';
import {stil} from './board.js';
import * as E from './engine.js';
import {glidByt} from './glid.js';
const nav=document.getElementById('nav');let app=document.getElementById('app'),slut=null,vy=0,nu='';
// Each view gets its own container, swapped in when the view writes for the first time. A slow view can then never overwrite the one you went on to.
const HTML=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
const behallare=id=>{const el=app.cloneNode(false);Object.defineProperty(el,'innerHTML',{configurable:true,get(){return HTML.get.call(this)},set(v){if(id==vy&&app!=el){app.replaceWith(el);app=el}HTML.set.call(this,v)}});return el};
const tema=()=>{document.documentElement.dataset.tema=S.tema=='ljus'?'ljus':'mork';document.querySelector('meta[name=theme-color]').content=S.tema=='ljus'?'#f6f2e8':'#211d19';stil.pj=S.pj};tema();
const FLIK=[['lar','Learn','lar'],['spela','Play','spela'],['granska','Review','granska']];
const VYER={
 lar:()=>import('./vag.js').then(m=>m.vagen),bibliotek:()=>import('./oppningar.js').then(m=>m.bibliotek),oppning:()=>import('./oppningar.js').then(m=>m.oppning),
 lektion:()=>import('./kurs.js').then(m=>m.lektion),prov:()=>import('./kurs.js').then(m=>m.prov),repetera:()=>import('./kurs.js').then(m=>m.repetera),stallningar:()=>import('./kurs.js').then(m=>m.stallningar),
 spela:()=>import('./spela.js').then(m=>m.spela),parti:()=>import('./spela.js').then(m=>m.parti),
 granska:()=>import('./granskalista.js').then(m=>m.lista),genomgang:()=>import('./granskning.js').then(m=>m.granskning),
 profil:()=>import('./profil.js').then(m=>m.profil),
 installningar:()=>import('./installningar.js').then(m=>m.installningar),niva:()=>import('./installningar.js').then(m=>m.nivatest)};
if(AGARE.egen)VYER.valkommen=()=>import('./egen.js').then(m=>m.valkommen);
const HEM={bibliotek:'lar',oppning:'lar',lektion:'lar',prov:'lar',repetera:'lar',stallningar:'lar',parti:'spela',genomgang:'granska',installningar:'',niva:'',profil:'',valkommen:''};
// The tabs switch at once, everything else slides.
const djup=n=>n=='oppning'?2:n in HEM?1:0;let forra=null;
function glid(till,gor){const fran=forra;forra=till;return fran==null||djup(fran)==djup(till)?gor():glidByt(djup(till)>djup(fran)?'in':'ut',gor)}
// If a new version goes live while the app is open, old and new files can mix. Then everything reloads once, by itself.
const omstart=()=>{try{const k='tankforst-om';if(!navigator.onLine||Date.now()-(+sessionStorage.getItem(k)||0)<20000)return false;sessionStorage.setItem(k,Date.now())}catch{return false}location.reload();return true};
async function vag(){const id=++vy,h=location.hash.slice(1)||'lar',k=h.indexOf('-'),a=k<0?h:h.slice(0,k),x=k<0?'':decodeURIComponent(h.slice(k+1)),namn=VYER[a]?a:a=='oppningar'?'bibliotek':'lar';nu=h;
 let m;try{m=await VYER[namn]()}catch(e){console.error(e);if(id!=vy||omstart())return;app.innerHTML='<div class="sida"><p>The page couldn\'t load. Check your connection and try again.</p><button class="gron">Reload</button></div>';app.querySelector('button').onclick=()=>location.reload();return}
 if(id!=vy)return;await glid(namn,async()=>{
 if(id!=vy)return;slut?.();slut=null;document.body.classList.remove('spelar','pa-vag');const flik=HEM[namn]??namn;nav.innerHTML=FLIK.map(([k,n,i])=>`<a href="#${k}" class="${k==flik?'pa':''}" ${k==flik?'aria-current="page"':''}>${ik(i,26)}${n}</a>`).join('');scrollTo(0,0);
 let s=null;try{s=await m(behallare(id),x)||null}catch(e){console.error(e);if(id==vy&&!omstart())app.innerHTML='<div class="sida"><p>Something went wrong here.</p><a class="gron" href="#lar">To the path</a></div>'}if(typeof s!='function')s=s?.slut||null;if(id==vy)slut=s;else s?.()})}
addEventListener('hashchange',vag);
vidByte(()=>{tema();if(!document.body.classList.contains('spelar'))vag()});
// The key from the home screen link should not stay in the address.
if(/[?&](n|in)\b/.test(location.search))history.replaceState(null,'',location.pathname+location.hash);
const boot=async()=>{const k=koppla();if(!localStorage.getItem(KEY))await Promise.race([k,new Promise(r=>setTimeout(r,1500))]);if(AGARE.egen&&!S.cc&&!location.hash)history.replaceState(null,'','#valkommen');vag();setTimeout(()=>E.init(),600);const nya=()=>document.hidden||import('./partier.js').then(m=>m.kollaTyst()).catch(()=>{});k.then(nya,()=>{});document.addEventListener('visibilitychange',nya)};
boot();
// A new version takes over when the app is opened or put away, never in the middle of a lesson.
if(!WEBB&&'serviceWorker'in navigator&&(HEMMA.test(location.hostname)||/[?&]sw\b/.test(location.search)))(async()=>{const W=navigator.serviceWorker;let hade=!!W.controller;const t0=Date.now();let bytt=false;
 // The first time, the cache takes over the page that is already open. After that, every change means a new version.
 W.addEventListener('controllerchange',()=>{if(hade&&!bytt){bytt=true;location.reload()}hade=true});
 const r=await W.register('sw.js',{updateViaCache:'none'}),byt=()=>{if(hade&&r.waiting&&!document.body.classList.contains('spelar'))r.waiting.postMessage('byt')};byt();r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state=='installed'&&(Date.now()-t0<9000||document.hidden))byt()})});
 document.addEventListener('visibilitychange',()=>document.hidden?byt():r.update().catch(()=>{}))})().catch(()=>{});
export {tema};
if(location.search.includes('dbg')){window.T={S:()=>S,E}}
