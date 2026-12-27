// The settings and the level test.
import {Chess} from './chess.js';import {S,spara,idag,rakna,VAN} from './lager.js';import {topp,esc,scen} from './scen.js';import {ik} from './ikoner.js';import {piece,stil} from './board.js';import {mv} from './brade.js';
import {ansikte} from './coach.js';import {saga,tyst} from './rost.js';import {spela as lat,draget} from './ljud.js';import {valj,svara} from './lage.js';import {stilmall} from './vag.js';import {tema} from './start.js';import {AGARE} from './agare.js';
const wait=ms=>new Promise(r=>setTimeout(r,ms)),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// Back to the page you came from. If the page was opened directly the link is used instead.
const tillbaka=a=>a&&(a.onclick=e=>{if(history.length>1){e.preventDefault();history.back()}});
/* ---------- the page ---------- */
const kungar=k=>{const f=stil.pj;stil.pj=k;const h=piece('k','w')+piece('k','b');stil.pj=f;return`<span class="par">${h}</span>`};
const val=(namn,falt,a)=>`<section><h2>${namn}</h2><div class="trio tva" data-falt="${falt}">${a.map(([k,n,b])=>`<button data-k="${k}">${b}<b>${n}</b></button>`).join('')}</div></section>`;
const minibrade=k=>`<span class="lapp" data-tema="${k}"><i></i><i></i><i></i></span>`;
export async function installningar(el){await stilmall();
 el.innerHTML=`<div class="inst">${topp({titel:'Settings',bak:'#lar'})}<div class="sida"><div class="reglage"><label class="reg"><b>Voice</b><input type="checkbox" data-falt="rost"></label><label class="reg"><b>Sound</b><input type="checkbox" data-falt="ljud"></label>${VAN?`<div class="reg"><b>${esc(VAN)}</b><a href="/logga-ut">Log out</a></div>`:`<label class="reg"><b>Name on chess.com</b><input class="namn" value="${esc(S.cc||'')}" maxlength="90" placeholder="Your name" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"></label>`}</div>
 ${val('Pieces','pj',[['rom','Rome and Sparta',kungar('rom')],['klassisk','Classic',kungar('klassisk')]])}
 ${val('Appearance','tema',[['mork','Dark',minibrade('mork')],['ljus','Light',minibrade('ljus')]])}</div></div>`;
 const q=s=>el.querySelector(s),marka=()=>el.querySelectorAll('.trio').forEach(t=>t.querySelectorAll('button').forEach(b=>{const p=b.dataset.k==(t.dataset.falt=='tema'?(S.tema=='ljus'?'ljus':'mork'):S.pj);b.classList.toggle('pa',p);b.setAttribute('aria-pressed',p)}));marka();
 tillbaka(q('.topp a'));
 el.querySelectorAll('[type=checkbox]').forEach(c=>{const f=c.dataset.falt;c.checked=S[f];c.onchange=()=>{S[f]=c.checked;spara();if(f=='ljud')lat('ratt');else if(S.rost)saga('This is how I sound.');else tyst()}});
 el.querySelectorAll('.trio button').forEach(b=>b.onclick=()=>{S[b.parentNode.dataset.falt]=b.dataset.k;spara();tema();marka();lat('tryck')});
 const egen=AGARE.egen?await import('./egen.js'):null;egen?.rader(q('.reglage'));
 const cc=q('.namn');if(cc)cc.onchange=()=>{S.cc=cc.value=cc.value.trim().replace(/[/?#]+$/,'').replace(/^.*\/|@/g,'').slice(0,30);spara();egen?.namn(S.cc)};if(cc)cc.onkeydown=e=>{if(e.key=='Enter')cc.blur()};
 return()=>{if(cc&&document.activeElement==cc)cc.onchange();tyst()}}

/* ---------- the level test ---------- */
// Same selection and math as before. The old level stays until all ten are done, so it is fine to leave halfway.
const ORDNING=['taktik','forsvar','lage','slutspel','matt','lage','forsvar','taktik','slutspel','lage'],SK={taktik:'tactics',matt:'spotting mate',forsvar:'defense',slutspel:'endgames'};
const sort=p=>p.th.includes('defensiveMove')?'forsvar':/pawnEndgame|rookEndgame|promotion|advancedPawn/.test(p.th)?'slutspel':/mate|Mate|kingsideAttack/.test(p.th)?'matt':'taktik';
let PZ=null;const pussel=()=>PZ??=fetch('puzzles.csv').then(r=>{if(!r.ok)throw new Error('puzzles '+r.status);return r.text()}).then(t=>t.trim().split('\n').slice(1).map(l=>{const[id,fen,m,r,th]=l.split(',');return{id,fen,m:m.split(' '),r:+r,th}})).catch(e=>{PZ=null;throw e});
async function plocka(k,mal,anvanda){const a=(await pussel()).filter(p=>sort(p)==k&&p.m.length<=4&&!anvanda.includes(p.id)),s=new Set(S.seen);let b=a.filter(p=>!s.has(p.id));if(b.length<3)b=a;b.sort((x,y)=>Math.abs(x.r-mal)-Math.abs(y.r-mal));return b[Math.floor(Math.random()*Math.min(12,b.length))]}
export async function nivatest(el){await stilmall();const o=scen(el,{titel:'Level test',stang:'#profil'});tillbaka(o.q('.topp a'));let k=0,ratt=0,lugna=0,dod=false,varv=0;const anvanda=[];
 // T is the test's own math. It is lifted into S while an answer is counted and out again right after.
 const FALT=['n','skill','rating','hist'],ta=()=>structuredClone(Object.fromEntries(FALT.map(f=>[f,S[f]])));let T={...ta(),n:0,skill:{},rating:1000};
 const svar=(p,ok)=>{const fore=ta();Object.assign(S,T);rakna(sort(p),ok,p.r);T=ta();Object.assign(S,fore);S.seen.push(p.id);if(S.seen.length>900)S.seen.splice(0,300);if(ok){S.solved++;ratt++}spara()};
 const klart=()=>{o.matare(`Position ${Math.min(k+1,10)} of 10`,k/10)},levande=id=>!dod&&id==varv;
 const start=(jag,fen)=>{o.flip=jag=='b';klart();o.coach({min:'tanker',farg:jag,rub:jag=='w'?"You're White":"You're Black",text:'What do you play?',saga:k?false:undefined})};
 const vetinte=f=>o.knappar([{ikon:'pil',namn:"Don't know",gor:f}]);
 async function utfall(c,m,ok,id){lat(ok?'ratt':'fel');o.satt(c.fen(),{last:[m.from,m.to],badge:{s:m.to,k:ok?'ratt':'miss'}});o.knappar([]);k++;o.matare(`Position ${k} of 10`,k/10);await wait(850);if(levande(id))nasta()}
 // A puzzle: the opponent moves first, then the whole line has to be right.
 async function problem(p){const id=++varv,c=new Chess(p.fen),jag=c.turn()=='w'?'b':'w';let i=0,min=false;anvanda.push(p.id);start(jag);o.satt(p.fen);const sist=()=>{const m=c.history({verbose:true}).at(-1);return m?[m.from,m.to]:null},mot=async ms=>{await wait(ms);if(!levande(id))return;draget(c.move(mv(p.m[i++])));o.satt(c.fen(),{can:jag,last:sist()});min=true};
  vetinte(()=>{if(!levande(id)||!min)return;min=false;svar(p,false);k++;nasta()});
  o.onDrag=u=>{if(!levande(id)||!min)return;min=false;const m=c.move(mv(u));draget(m);if(u!=p.m[i]&&!c.isCheckmate()){svar(p,false);return utfall(c,m,false,id)}i++;if(c.isCheckmate()||i>=p.m.length){svar(p,true);return utfall(c,m,true,id)}o.satt(c.fen(),{last:[m.from,m.to]});mot(450)};
  mot(600)}
 // A position where nothing is given. It is counted separately and does not touch the number.
 function lage(x){const id=++varv,c=new Chess(x.fen),jag=c.turn();let klar=false;start(jag);o.satt(x.fen,{can:jag,last:[x.sist.slice(0,2),x.sist.slice(2,4)]});
  const not=r=>{const L=S.lage??={n:0,bra:0,typ:{},sedda:[]},t=L.typ[x.typ]??=[0,0];L.n++;t[0]++;if(r.ok){L.bra++;t[1]++;lugna++}L.sedda.push(x.id);if(L.sedda.length>600)L.sedda.splice(0,200);spara()};
  vetinte(()=>{if(klar)return;klar=true;not({ok:false});k++;nasta()});o.onDrag=u=>{if(klar||!levande(id))return;klar=true;const r=svara(x,u),m=c.move(mv(u));not(r);draget(m);utfall(c,m,r.ok,id)}}
 let lq=[];
 async function nasta(){if(dod)return;if(k>=10)return slut();try{if(ORDNING[k]=='lage'&&lq.length)return lage(lq.shift());problem(await plocka(ORDNING[k]=='lage'?'taktik':ORDNING[k],T.rating,anvanda))}catch(e){console.warn('level test',e);o.coach({min:'aj',text:"Couldn't load the positions. Check your connection."});o.knappar([],{namn:'Try again',gor:nasta})}}
 function slut(){dod=true;o.matare('Position 10 of 10',1);Object.assign(S,T);S.play=clamp(Math.round((S.rating-150)/50)*50,500,1700);S.tested=idag();spara();lat('klar');
  const v=Object.keys(SK).filter(s=>S.skill[s]?.n>=2).sort((a,b)=>S.skill[a].r-S.skill[b].r),svag=v.length>2&&S.skill[v.at(-1)].r-S.skill[v[0]].r>=80?v[0]:null,rad=`${svag?`You have the most to gain in ${SK[svag]}. `:''}When we play I'll stay around ${S.play}.`,d=document.createElement('div');
  d.className='slutkort nivakort';d.innerHTML=`<div class="kort" role="dialog" aria-label="Your level"><div class="krans">${ansikte('stolt')}</div><h2>Your level</h2><p class="stor">${S.rating}</p><p class="regel">${rad}</p><button class="gron bred">Done</button></div>`;o.q('.scen').append(d);saga(`Your level is ${S.rating}. ${rad}`);const b=d.querySelector('button');b.onclick=()=>history.length>1?history.back():location.hash='lar';b.focus({preventScroll:true})}
 lq=await valj(3,{lage:S.lage}).catch(()=>[]);if(!dod)nasta();
 return{slut:()=>{dod=true;varv++;o.slut()}}}
