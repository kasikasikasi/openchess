// The list of games under Review. Shows what is saved right away and fetches the new ones in the background.
import {S} from './lager.js';
import {WEBB} from './agare.js';
import {PLATS} from './kallor.js';
import {topp,esc} from './scen.js';
import {marke} from './marken.js';
import {ansikte} from './coach.js';
import {ik} from './ikoner.js';
import {hamta,kollaTyst,senaste,laggTill,parti,server,stilmall} from './partier.js';
import {bild} from './granskning.js';
const dag0=t=>{const d=new Date(t);return new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()};
const dagen=t=>{const n=Math.round((dag0(Date.now())-dag0(t))/864e5),d=new Date(t);return n<=0?'Today':n==1?'Yesterday':(s=>s[0].toUpperCase()+s.slice(1))(d.toLocaleDateString('en-US',{weekday:'long',day:'numeric',month:'long',...(d.getFullYear()!=new Date().getFullYear()?{year:'numeric'}:{})}))};
const VANN={'på tid':' on time',matt:' by checkmate',uppgivet:', your opponent resigned',lämnade:', your opponent left'},FORL={'på tid':' on time',matt:' by checkmate',uppgivet:', you resigned',lämnade:', you left'},REMI={patt:' by stalemate',överens:' by agreement',upprepning:' by repetition','för få pjäser':', too few pieces left','femtio drag':', fifty moves without a capture','på tid mot för få pjäser':' on time'};
// What the result was and how, from the player's side. Games the player wasn't in only get the numbers.
export const utfall=p=>p.vann===undefined?['','Game','']:p.vann==null?['remi','Draw',REMI[p.hur]||'']:!p.me?['',p.vann=='w'?'White won':'Black won','']:p.vann==p.me?['vann','Won',VANN[p.hur]||'']:['forl','Lost',FORL[p.hur]||''];
const tid=p=>{const[a,b]=String(p.bas||'').split('+'),d=String(p.bas||'').match(/^1\/(\d+)/);if(d)return`${Math.round(d[1]/86400)} day${Math.round(d[1]/86400)==1?'':'s'}`;if(!+a)return'';return`${a%60?a+' sec':a/60+(b?'':' min')}${b?'+'+b:''}`};

export async function lista(el){let dod=false;await stilmall();const L=senaste();
 const rad=p=>{const me=p.me||'w',han=p[me=='w'?'svart':'vit'],mot=han.namn.replace(/ \(\d+\)$/,''),[k,ut,hur]=utfall(p),K=p.kort,a=K?.antal?.[me]||{},m=n=>a[n]?`<i>${marke(n,18)}${a[n]>1?a[n]:''}</i>`:'';
  const hoger=p.status=='klar'&&K?.precision?.[me]!=null?`<span class="gl-tal">${K.precision[me].toFixed(1)}</span>`:'';
  return`<li><a href="#genomgang-${encodeURIComponent(p.id)}" class="gl-rad ${k} ${p.status}" >${bild('',me,true)}<span class="gl-t"><b><span>${esc(mot)}</span>${han.rating?`<em>${han.rating}</em>`:''}</b><span class="gl-u"><strong>${ut}</strong>${hur}</span><span class="gl-m">${tid(p)?`<em>${tid(p)}</em>`:''}${p.status=='ko'?'<span class="gl-ko">Reviewing</span>':m('briljant')+m('stark')+m('blunder')}</span></span>${hoger}</a></li>`};
 // The watcher at the top: the server reads chess.com every 30 seconds while the page is open. The ring fills up until the next check and spins while it runs.
 let snart=0,kollar=false,nytt=0,brast=false;const VAR=WEBB?60e3:30e3,vakt=()=>`<div class="gl-vakt" role="status"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13"/><circle class="tid" cx="16" cy="16" r="13" pathLength="1"/><path d="M11 16.4l3.6 3.5 6.6-7.2"/></svg><span></span></div>`;
 function vakta(){const v=el.querySelector('.gl-vakt');if(!v)return;const n=Date.now(),laget=nytt>n?'nytt':kollar?'kollar':brast?'brast':'';v.dataset.lage=laget;const t=laget=='nytt'?'New game!':brast?navigator.onLine===false?'No connection. Trying again.':`${PLATS[S.kalla]} isn't answering. Trying again.`:`Checking ${PLATS[S.kalla]} every ${WEBB?'minute':'30 seconds'}`,s=v.querySelector('span');if(s.textContent!=t)s.textContent=t;
  if(snart&&v.dataset.snart!=snart){v.dataset.snart=snart;const r=v.querySelector('.tid');r.style.animation='none';r.getBoundingClientRect();r.style.animation='';r.style.animationDelay=`${Math.min(0,snart-n-VAR)}ms`}}
 function rita(D){if(dod)return;let forra='';const G=[];for(const p of D.partier){const d=dagen(p.slutade);if(d!=forra)G.push([d,[]]);forra=d;G.at(-1)[1].push(p)}const klara=D.partier.filter(p=>p.status=='klar').length,y=scrollY;
  el.innerHTML=`${topp({titel:'Review',jag:true,hoger:`<a class="kn" href="#installningar" aria-label="Settings">${ik('kugge',24)}</a>`})}<div class="sida gl">
${D.tips?.text&&klara>=5?`<div class="prat gr-prat gl-tips"><div class="huvud">${ansikte('tanker')}</div><div class="bubbla"><p>${esc(D.tips.text)}</p>${D.tips.lektion?`<a class="gl-lank" href="#lektion-${encodeURIComponent(D.tips.lektion)}">To the lesson ${ik('pil',18)}</a>`:''}</div></div>`:''}
${D.lokal?'':vakt()}
${G.map(([d,P])=>`<section><h2>${d}</h2><ul class="gl-lista">${P.map(rad).join('')}</ul></section>`).join('')||`<div class="gl-tom"><div class="huvud">${ansikte('lugn')}</div><p>Your games land here. Play one, and we'll go through it together.</p></div>`}
<div class="gl-nytt"><button class="gra" id="annat">${ik('plus',18)}Review another game</button></div></div>`;scrollTo(0,y);
  vakta();el.querySelector('#annat').onclick=annat}
 // Paste: a link or a whole game.
 function annat(){const d=document.createElement('div');d.className='slutkort gl-ark';d.innerHTML=`<form class="kort"><h2>Review a game</h2><textarea rows="5" aria-label="The link to the game, or all the moves as text" placeholder="Paste the link to the game, or all the moves as text" spellcheck="false" autocapitalize="off"></textarea><p class="gl-fel" role="alert" hidden></p><button class="gron bred">Review</button><button type="button" class="kn2">Cancel</button></form>`;document.body.append(d);const t=d.querySelector('textarea'),f=d.querySelector('.gl-fel');t.focus();const bort=()=>d.remove();stang=bort;d.onclick=e=>{if(e.target==d)bort()};d.querySelector('.kn2').onclick=bort;
  d.querySelector('form').onsubmit=async e=>{e.preventDefault();if(!t.value.trim())return t.focus();const b=d.querySelector('.gron');b.disabled=true;f.hidden=true;try{const id=await laggTill(t.value);bort();location.hash='genomgang-'+encodeURIComponent(id)}catch(x){b.disabled=false;f.textContent=/^\d|fetch|timeout|abort/i.test(x.message)?'That didn\'t work right now. Try again in a while.':x.message;f.hidden=false}}}
 let stang=null,T=0;
 // Games the server has analyzed but nobody has put into words yet: do it here, one at a time, so the list fills in.
 let fyller=false;async function fyll(D){if(fyller||!server())return;fyller=true;for(const p of D.partier.filter(p=>p.status=='klar'&&!p.kort).slice(0,8)){await new Promise(r=>setTimeout(r,60));if(dod)break;const li=()=>el.querySelector(`a[href="#genomgang-${encodeURIComponent(p.id)}"]`)?.closest('li');if(WEBB&&li())li().outerHTML=rad({...p,status:'ko'});try{await parti(p.id,{levande:()=>!dod})}catch{continue}if(dod)break;const ny=senaste()?.partier.find(x=>x.id==p.id);if(li()&&ny?.kort)li().outerHTML=rad(ny)}fyller=false}
 // If something is being analyzed it shows as soon as it's done. Otherwise we look again the next time the server has read chess.com.
 let bild0='',sedda=null,pingad=0;const visa=D=>{if(dod||!D)return;const n=Date.now(),nya=sedda?D.partier.filter(p=>!sedda.has(p.id)):[];sedda=new Set(D.partier.map(p=>p.id));kollar=false;brast=!!D.fel;snart=D.snart;if(nya.length){nytt=n+5000;setTimeout(vakta,5050)}
  const b=JSON.stringify([D.partier,D.tips,D.lokal],(k,v)=>k=='raknat'?undefined:v);if(b!=bild0){bild0=b;rita(D);fyll(D);for(const p of nya)el.querySelector(`a[href="#genomgang-${encodeURIComponent(p.id)}"]`)?.classList.add('ny')}else vakta();if(!D.lokal)sen(D)};
 const lyssna=()=>{pingad=Date.now();kollar=true;vakta();return kollaTyst().then(D=>D||hamta(true))},igen=()=>{if(!dod){kollar=false;brast=true;vakta();clearTimeout(T);T=setTimeout(titta,5000)}};
 const titta=()=>{if(dod||document.hidden)return;(!snart||Date.now()-pingad>8*60e3?lyssna():hamta(true)).then(visa).catch(igen)};
 const sen=D=>{clearTimeout(T);const n=Date.now(),kvar=D.snart-n;if(D.partier.some(p=>p.status=='ko'))T=setTimeout(titta,3000);else if(kvar>0)T=setTimeout(()=>{kollar=true;vakta();T=setTimeout(titta,2200)},kvar);else T=setTimeout(titta,D.snart?1500:21e3)};
 const fram=()=>{if(!document.hidden)lyssna().then(visa).catch(igen)};document.addEventListener('visibilitychange',fram);addEventListener('online',fram);
 if(L)rita(L);hamta().then(D=>{visa(D);if(!D.lokal)fram()},e=>{console.warn('games',e);if(!L)rita({partier:[],lokal:true})});
 return{slut:()=>{dod=true;clearTimeout(T);document.removeEventListener('visibilitychange',fram);removeEventListener('online',fram);stang?.()}}}
