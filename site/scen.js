// The scene shared by the lesson, the review, the repetition and the game: the coach with the bubble, the board, what is under it, the buttons.
import {S,spara,VAN} from './lager.js';
import {Brade} from './brade.js';
import {ansikte,byt as bytMin} from './coach.js';
import {marke} from './marken.js';
import {ik,figur} from './ikoner.js';
import {avatar} from './avatar.js';
import {saga,tyst} from './rost.js';
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
export const siffra=v=>v.mate!=null?(v.mate==0?v.cp<0?'0-1':'1-0':'M'+Math.abs(v.mate)):(v.cp>0?'+':v.cp<0?'−':'')+(Math.abs(v.cp)/100).toFixed(2);
export const topp=({titel,bak,stang,hoger='',jag=false})=>`<header class="topp"><span>${jag?`<a class="kn jag" href="#profil" aria-label="Your profile">${VAN?`<i class="bokstav">${VAN[0].toUpperCase()}</i>`:avatar(34)}</a>`:bak||stang?`<a class="kn" href="${bak||stang}" aria-label="${stang?'Close':'Back'}">${ik(stang?'stang':'bak',24)}</a>`:''}</span><h1>${titel}</h1><span>${hoger}</span></header>`;
export const knappIkon=(id,ikon,namn)=>`<button class="kn" id="${id}" aria-label="${namn}">${ik(ikon,24)}</button>`;
// The bubble. min: the coach's face. k: the badge. farg: 'w' or 'b' shows whose move it is. varde: {cp,mate} becomes the number on the right.
export const bubbla=({min='lugn',k,rub,vems,varde,text='',farg,extra=''})=>`<div class="huvud">${ansikte(min)}</div><div class="bubbla">${rub?`<div class="rub">${k?marke(k,23):farg?`<span class="farg ${farg=='b'?'svart':''}"></span>`:''}<b>${figur(rub,vems)}</b>${varde?`<span class="siffra ${(varde.mate||varde.cp)<0?'svart':''}">${siffra(varde)}</span>`:''}</div>`:''}${text?`<p${text.length>84?' class="lang"':''}>${figur(text)}</p>`:''}${extra}</div>`;
export function scen(el,{titel,bak,stang,hoger=''}={}){
 el.innerHTML=`<div class="scen">${topp({titel,bak,stang,hoger})}<div class="stapel"></div><div class="prat" aria-live="polite"></div><div class="bw"><div class="bd"></div></div><div class="under"></div><footer class="botten"></footer></div>`;if(el.isConnected)document.body.classList.add('spelar');
 const q=s=>el.querySelector(s),o={el,q,onDrag:null,flip:false,sist:null,dod:false};let id=0;
 o.b=new Brade(q('.bd'),u=>o.onDrag?.(u));
 // satt(fen,{can,last,pilar,rutor,no,badge,onTap,farger})
 o.satt=(fen,x={})=>{o.sist=[fen,{flip:o.flip,...x,arrows:x.pilar||[],marks:x.rutor||[]}];o.b?.set(...o.sist)};
 o.coach=(x)=>{const p=q('.prat'),b=p.querySelector('.bubbla'),ny=document.createElement('div');ny.innerHTML=bubbla({vems:o.vems,...x});const h=p.querySelector('.huvud');if(b&&h){if(h.dataset.min!=(x.min||'lugn'))bytMin(h,x.min||'lugn');h.dataset.min=x.min||'lugn';b.replaceWith(ny.lastChild)}else{p.replaceChildren(...ny.childNodes);p.querySelector('.huvud').dataset.min=x.min||'lugn'}if(x.saga!==false&&(x.saga||x.text))o.tal=saga(x.saga||x.text);else if(x.saga===false&&x.tyst!==false)tyst();return q('.bubbla')};
 o.under=h=>{q('.under').innerHTML=h;return q('.under')};
 o.matare=(namn,v)=>{const u=q('.under .matare');if(u){u.firstChild.textContent=namn;u.lastChild.style.setProperty('--v',v*100+'%')}else o.under(`<div class="matare"><b>${namn}</b><i style="--v:${v*100}%"></i></div>`)};
 // knappar([{id,ikon,namn,av,pa,gor}], {namn,gor,ikon,av})
 let kn0='';o.knappar=(a=[],g=null)=>{const f=q('.botten'),h=a.map((k,i)=>`<button class="val ${k.pa?'pa':''}" data-i="${i}" ${k.av?'disabled':''}>${ik(k.ikon,24)}${k.namn}</button>`).join('')+(g?`<button class="gron" ${g.av?'disabled':''}>${g.ikon?ik(g.ikon,22):''}${g.namn}</button>`:'');if(h!=kn0||f.innerHTML==''){kn0=h;f.innerHTML=h}f.querySelectorAll('.val').forEach(b=>b.onclick=()=>a[b.dataset.i].gor(b));if(g)f.querySelector('.gron').onclick=g.gor;return f};
 o.stapel=v=>{const p=v.mate!=null?(v.mate>0||v.mate===0&&v.cp>0?100:0):Math.max(10,Math.min(90,50+v.cp/8)),s=q('.stapel');if(!s.firstChild)s.innerHTML='<div class="vaag"><b></b></div>';const e=s.firstChild;e.className='vaag'+(p<12?' sv':'');e.style.setProperty('--v',Math.max(3,Math.min(97,p))+'%');e.firstChild.textContent=siffra(v)};
 o.slut=()=>{o.dod=true;id++;if(el.isConnected){tyst();document.body.classList.remove('spelar')}};return o}
