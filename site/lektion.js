// The lesson player. Takes a lesson from site/kurs/ (docs/lessons.md) and runs it step by step: watch, recognize, do, watch out, for real, the rule.
import {Chess} from './chess.js';
import {S,spara,missade,satt,idag,rakna} from './lager.js';
import {scen,esc,topp} from './scen.js';
import {mv,sv,pname} from './brade.js';
import {marke} from './marken.js';
import {ansikte} from './coach.js';
import {ik,figur} from './ikoner.js';
import {saga,tyst,forbered} from './rost.js';
import {spela as lat,draget} from './ljud.js';
import {brist} from './varfor.js';import {peka} from './peka.js';
import * as E from './engine.js';
const FORT=/[?&]fort\b/.test(location.search)?.1:1,wait=ms=>new Promise(r=>setTimeout(r,ms*FORT)),lugn=matchMedia('(prefers-reduced-motion:reduce)');
const ORD=['Exactly!','Spot on!','Nice!','There we go!',"That's it!",'Good eye!'];let ordet=0;
const LUGNA=['Good choice','Calm and good','Smart'];
const taktTid=s=>1100+s.length*62;
export const uppgift=s=>!['visa','film'].includes(s.t);
// What is worth as much as the best move. Same measure as skript/kolla-kurs.mjs.
export const lika=(bast,annat,sida)=>{const s=sida=='w'?1:-1;if(bast.mate!=null&&bast.mate*s>0)return annat.mate!=null&&annat.mate*s>0;const d=E.win(bast.cp,sida)-E.win(annat.cp,sida);return d<4&&Math.abs(bast.cp-annat.cp)<110};
// Wins anyway: the game is still clearly won, but there was mate or something worth more. Then it is never said that the move does not hold.
export const vinner=(bast,annat,sida)=>E.win(annat.cp,sida)>=88&&(bast.mate!=null||Math.abs(bast.cp-annat.cp)<300);

/** steg: [{l: lesson id or null, i: place, ...the step}]. klar({ratt, av, missade}) when everything is done. */
export function spelaSteg(el,{titel,ut,steg,ingang,regel,klar,knapp='Start',blind=false,igen=true}){
 // blind: in tests and repetition the theme is never told, and no hints are on the board from the start.
 if(blind)steg=steg.map(s=>s.t=='drag'?{...s,s:s.blind||'Play the best move.',pilar:undefined,rutor:undefined}:s.t=='finns'?{...s,s:s.blind}:s);

 const o=scen(el,{titel,bak:ut,hoger:`<button class="kn" id="rost" aria-label="Voice"></button>`}),n=steg.length;o.q('.scen').classList.add('lek');let i=-1,lage=0,fel=new Set,omtag=null,dod=false,slutar=false;
 const levande=x=>!dod&&x==lage;
 // The coach points at what he talks about. If the step has arrows or squares set by hand, those are used.
 const pek=(hand,text,fen,jag,val)=>hand&&(hand.pilar||hand.rutor)?{pilar:hand.pilar,rutor:hand.rutor}:peka(text,fen,jag,val);
 const rost=()=>{const b=o.q('#rost');b.innerHTML=ik(S.rost?'ljud_pa':'ljud_av',24)};rost();o.q('#rost').onclick=()=>{S.rost=!S.rost;spara();rost();if(!S.rost)tyst()};
 const ko=()=>omtag||steg.map((_,k)=>k),plats=()=>ko().indexOf(i);
 const matare=(namn,klart=0)=>{const k=ko(),p=k.indexOf(i);o.matare(omtag?`Once more ${p+1}/${k.length}`:`${namn} ${p+1}/${n}`,(p+klart)/k.length)};
 const nere=(s)=>s.ner||(s.fen.split(' ')[1]);
 const stallIn=s=>{o.flip=nere(s)=='b'};
 const nasta=()=>{const k=ko(),p=k.indexOf(i);if(p+1<k.length){i=k[p+1];kor();return}
  if(!omtag&&igen&&fel.size){omtag=[...fel];i=omtag[0];lage++;o.coach({min:'tanker',text:fel.size==1?"One of them didn't quite stick. Let's run it again.":`${['','','Two','Three','Four','Five','Six','Seven','Eight','Nine'][fel.size]||fel.size} didn't quite stick. Let's run them again.`});o.knappar([],{namn:'Continue',gor:kor});return}
  if(slutar)return;slutar=true;const av=steg.filter(uppgift).length;o.q('.matare i')?.style.setProperty('--v','100%');setTimeout(()=>dod||klar({ratt:av-fel.size,av,missade:[...fel]},o),150)};
 const sist=()=>{const k=ko();return k.indexOf(i)==k.length-1&&(omtag||!fel.size)},plus=()=>!omtag&&!fel.has(i);
 const gronNasta=namn=>o.knappar([],{namn:namn||(sist()?'Finish':'Next'),ikon:'pil',gor:nasta});
 function borja(){const s=steg[0];stallIn(s);o.satt(s.fen,{last:s.sist&&[s.sist.slice(0,2),s.sist.slice(2,4)]});o.coach({text:ingang});o.under('');o.knappar([],{namn:knapp,gor:()=>{i=0;kor()}});forbered(steg[0].s||steg[0].takt?.[0].s)}
 function kor(){const s=steg[i],id=++lage;tyst();stallIn(s);o.vems=s.fen.split(' ')[1];const nx=steg[ko()[plats()+1]];forbered(s.ok,s.varfor,nx?.s||nx?.takt?.[0].s);
  // A new position is swapped in at once. The pieces only slide when someone makes a move.
  const bd=o.q('.board');bd?.classList.add('stilla');({visa,film:visa,drag,tryck,val,finns,spela})[s.t](s,id);if(bd){bd.offsetWidth;bd.classList.remove('stilla')}}
 const ratt=()=>{if(omtag)return;const s=steg[i];if(!fel.has(i)&&s.l)satt(s.l,s.i);if(!fel.has(i)&&s.niva)rakna(s.amne||'taktik',true,s.niva)};
 const missa=()=>{if(omtag||fel.has(i))return;fel.add(i);const s=steg[i];if(s.l)missade(s.l,s.i);if(s.niva)rakna(s.amne||'taktik',false,s.niva)};

 /* ---- watch ---- */
 async function visa(s,id){const film=s.t=='film';const T=s.takt,namn=film?'Watch':'Challenge';matare(namn);let k=0,paus=false,vack=null;
  const lagen=[];{const c=new Chess(s.fen);let sist=s.sist?[s.sist.slice(0,2),s.sist.slice(2,4)]:null;for(const t of T){const fore=c.fen(),led=[];if(t.fen){c.load(t.fen);sist=null}for(const d of [].concat(t.drag||[],t.du||[],t.svar||[])){const m=c.move(mv(d));sist=[m.from,m.to];led.push({fen:c.fen(),m,sist,du:d==t.du})}lagen.push({fore:t.fen||fore,led,fen:c.fen(),sist})}}
  const rita=(t,L,fen=L.fen,sist=L.sist,med=true)=>o.satt(fen,{last:sist,...(med?pek(t,t.s,fen,nere(s),{sist}):{})});
  const knappar=()=>o.knappar([{ikon:'bakat',namn:'Back',av:k==0,gor:()=>{k--;takt()}},film?{ikon:paus?'visa':'tyst',namn:paus?'Play':'Pause',gor:()=>{paus=!paus;knappar();if(paus)tyst();else takt()}}:{ikon:'omigen',namn:'Again',gor:()=>takt()}].map(b=>b.ikon=='tyst'?{...b,ikon:'paus'}:b),{namn:film&&k<T.length-1?'Skip ahead':k<T.length-1?'Next':'Continue',ikon:'pil',gor:()=>{if(k<T.length-1){k++;takt()}else nasta()}});
  let varv=0;async function takt(){const v=++varv,t=T[k],L=lagen[k];matare(namn,(t.du?k:k+1)/T.length);knappar();const start=Date.now();o.onDrag=null;o.vems=L.led.find(x=>x.du)?.m.color;if(t.s)o.coach({min:t.min||(k%2?'tanker':'lugn'),text:t.s,...(t.du?{farg:L.led.find(x=>x.du).m.color,rub:'Your turn'}:{})});forbered(T[k+1]?.s,t.ok);if(t.du)return duGor(t,L,v);
   if(L.led.length){const forr=k?lagen[k-1]:null;rita(t,L,L.fore,t.fen?null:forr?.sist||null,false);await wait(t.vanta??420);for(const x of L.led){if(!levande(id)||v!=varv)return;o.satt(x.fen,{last:x.sist});draget(x.m);await wait(620)}if(!levande(id)||v!=varv)return}rita(t,L);
   if(!film)return;const klart=await Promise.race([o.tal||Promise.resolve(false),wait(20000)]);if(!levande(id)||v!=varv||paus)return;await wait(klart===true?500:Math.max(600,taktTid(t.s||'')-(Date.now()-start)));if(!levande(id)||v!=varv||paus)return;if(k<T.length-1){k++;takt()}}
  // The film stops: the learner makes the move, the coach says a sentence, and it rolls on.
  async function duGor(t,L,v){const m=L.led.findIndex(x=>x.du),fore=L.led.slice(0,m),mitt=L.led[m],efter=L.led.slice(m+1),lever=()=>levande(id)&&v==varv;let fen=L.fore,sist=k&&!t.fen?lagen[k-1].sist:null,miss=0;o.satt(fen,{last:sist});
   for(const x of fore){await wait(500);if(!lever())return;o.satt(x.fen,{last:x.sist});draget(x.m);fen=x.fen;sist=x.sist}
   const fraga=()=>{o.satt(fen,{can:mitt.m.color,last:sist,...(miss>1?{pilar:[mitt.m.from+mitt.m.to+'+']}:miss?{pilar:t.pilar,rutor:[mitt.m.from]}:pek(t,t.s,fen,mitt.m.color,{dolj:t.du}))});o.knappar([{ikon:'bakat',namn:'Back',av:k==0,gor:()=>{k--;takt()}},{ikon:'visa',namn:'Show',gor:()=>{miss=2;fraga()}}])};fraga();
   o.onDrag=async u=>{if(!lever())return;if(u.slice(0,4)!=mitt.m.from+mitt.m.to){const bra=t.nastan?.includes(u);miss++;lat(bra?'tryck':'fel');const c=new Chess(fen),x=c.move(mv(u));o.satt(c.fen(),{last:[x.from,x.to],badge:{s:x.to,k:bra?'bra':'miss'},...(t.fel?.[u]?peka(t.fel[u],c.fen(),mitt.m.color,{sist:[x.from,x.to]}):{})});o.coach({min:bra?'lugn':'aj',k:bra?'bra':'miss',rub:bra?`${sv(x.san)} works too`:`Not ${sv(x.san)} here`,text:t.fel?.[u]||t.tips||t.s});await wait(t.fel?.[u]?1700:900);if(lever())fraga();return}
    draget(mitt.m);lat('ratt');matare(namn,(k+1)/T.length);o.satt(mitt.fen,{last:mitt.sist,badge:{s:mitt.m.to,k:'ratt',plus:plus(),ord:ORD[ordet++%ORD.length]},...(t.ok||t.efterPilar?pek({pilar:t.efterPilar},t.ok,mitt.fen,mitt.m.color,{sist:mitt.sist}):{})});if(t.ok)o.coach({min:'glad',k:'ratt',rub:`${sv(mitt.m.san)} is right`,text:t.ok});
    const vidare=async()=>{for(const x of efter){await wait(1100);if(!lever())return;o.satt(x.fen,{last:x.sist});draget(x.m)}};
    o.knappar([{ikon:'bakat',namn:'Back',av:k==0,gor:()=>{k--;takt()}},{ikon:'omigen',namn:'Again',gor:()=>takt()}],{namn:k<T.length-1?'Next':'Continue',ikon:'pil',gor:()=>{if(k<T.length-1){k++;takt()}else nasta()}});
    if(film&&t.ok){await Promise.race([o.tal||0,wait(9000)])}if(!lever())return;await vidare();if(!film||!lever()||k>=T.length-1)return;await wait(t.ok?500:900);if(lever()&&!paus){k++;takt()}}}
  takt()}

 /* ---- find the move ---- */
 function drag(s,id,{efterFinns}={}){matare('Challenge');const c=new Chess(s.fen),jag=c.turn();let k=0,forsok=0,tips=0,last=s.sist?[s.sist.slice(0,2),s.sist.slice(2,4)]:null,visat=false;
  const fraga=()=>{const t=k?s['s'+(k/2+1)]:s.s;o.satt(c.fen(),{can:jag,last,...(forsok>1?{pilar:[s.rad[k].slice(0,4)+'+']}:forsok||blind?{}:pek(k?null:s,t,c.fen(),jag,{dolj:s.rad[k],sist:last}))});knappar()};
  const uppg=(x={})=>o.coach({min:x.min||'lugn',farg:jag,rub:jag=='w'?'White to move':'Black to move',text:k&&s['s'+(k/2+1)]||s.s,...x});
  const knappar=()=>o.knappar([{ikon:'tips',namn:'Hint',gor:()=>{tips++;missa();const u=s.rad[k];if(tips==1&&s.tips&&k==0){o.satt(c.fen(),{can:jag,last,...peka(s.tips,c.fen(),jag,{dolj:s.rad[k]})});o.coach({min:'tanker',rub:'Hint',text:s.tips})}else if(tips<=2){tips=Math.max(tips,2);o.coach({min:'tanker',rub:'Hint',text:`It's the ${pname(c.get(u.slice(0,2)).type)} on ${u.slice(0,2)} that moves.`});o.satt(c.fen(),{can:jag,last,rutor:[u.slice(0,2)]})}else visaDrag()}},{ikon:'visa',namn:'Show',gor:()=>{missa();visaDrag()}}]);
  const visaDrag=()=>{visat=true;const u=s.rad[k];o.satt(c.fen(),{can:jag,last,pilar:[u.slice(0,4)+'+']});o.coach({min:'lugn',rub:`${sv(new Chess(c.fen()).move(mv(u)).san)}`,text:"Play the move, and we'll do the why after."})};
  if(!efterFinns)uppg();else uppg({saga:s.s});fraga();if(!s.pilar)E.go(s.fen,{depth:12});
  o.onDrag=async u=>{if(!levande(id))return;const mitt=s.rad[k],ok=u==mitt||k==0&&s.aven?.includes(u)||u.slice(0,4)==mitt.slice(0,4)&&u[4]==(mitt[4]||undefined),fore=c.fen(),m=c.move(mv(u));last=[m.from,m.to];
   if(m.san.endsWith('#')||ok)return traff(m,u==mitt||m.san.endsWith('#')?null:u);
   o.satt(c.fen(),{last});draget(m);
   // Not in the answer key: if it is just as good in reality it is accepted.
   if(!s.fel?.[u]&&!E.isDead()){const[a,b]=await Promise.all([E.go(fore,{depth:12}),E.go(c.fen(),{depth:12})]);if(!levande(id))return;if(a?.lines[0]&&b?.lines[0]&&lika(a.lines[0],b.lines[0],jag)){if(blind){ratt();lat('ratt');o.satt(c.fen(),{last,badge:{s:m.to,k:'ratt',plus:plus(),ord:ORD[ordet++%ORD.length]}});o.coach({min:'glad',k:'ratt',rub:`${sv(m.san)} is just as good`,text:`${sv(new Chess(fore).move(mv(mitt)).san)} works too. ${s.ok}`});gronNasta();return}lat('ratt');o.satt(c.fen(),{last,badge:{s:m.to,k:'utmarkt',ord:'Works too'}});o.coach({min:'glad',k:'utmarkt',rub:`${sv(m.san)} works too`,text:s.bara||"That works. But I had another one in mind. Can you find it?"});o.knappar([],{namn:'Find the other one',gor:()=>{c.undo();last=null;fraga();uppg()}});return}
    if(!blind&&a?.lines[0]&&b?.lines[0]&&vinner(a.lines[0],b.lines[0],jag)){lat('ratt');o.satt(c.fen(),{last,badge:{s:m.to,k:'bra',ord:'Also wins'}});o.coach({min:'lugn',k:'bra',rub:`${sv(m.san)} wins too`,text:s.bara||(a.lines[0].mate!=null?"But there's mate here. Look for it!":'But you can get more than that. Keep looking.')});o.knappar([{ikon:'tips',namn:'Hint',gor:()=>{c.undo();last=null;fraga();uppg();o.q('.botten .val').click()}}],{namn:'Find the best one',gor:()=>{c.undo();last=null;fraga();uppg()}});return}}
   missa();forsok++;lat('fel');o.satt(c.fen(),{last,badge:{s:m.to,k:'miss'}});let t=s.fel?.[u],svar=null;
   const r=await E.go(c.fen(),{depth:12});if(!levande(id))return;svar=s.felSvar?.[u]?[s.felSvar[u]]:r?.lines[0]?.pv||[];if(!t)t=svar.length?brist(fore,u,svar.slice(0,5)):'Then you miss out on what you could have taken.';
   o.coach({min:'aj',k:'miss',rub:`${sv(m.san)} ${r?.lines[0]&&E.win(r.lines[0].cp,jag)>=88?"isn't best":"doesn't hold"}`,text:t});
   o.knappar([{ikon:'tips',namn:'Hint',gor:b=>{ater();o.q('.botten .val').click()}},{ikon:'visa',namn:'Show',gor:()=>{ater();visaDrag()}}],{namn:'Try again',gor:()=>ater(true)});
   if(svar.length){await wait(700);if(!levande(id)||c.fen()==fore)return;const d=new Chess(c.fen());let x;try{x=d.move(mv(svar[0]))}catch{return}if(!kvar)return;draget(x);o.satt(d.fen(),{last:[x.from,x.to],...peka(t,d.fen(),jag,{sist:[x.from,x.to]})})}
   };
  let kvar=true;const ater=(sag)=>{kvar=false;setTimeout(()=>kvar=true,900);const h=c.history({verbose:true});if(h.length&&h.at(-1).color==jag)c.undo();const l=c.history({verbose:true}).at(-1);last=l?[l.from,l.to]:s.sist?[s.sist.slice(0,2),s.sist.slice(2,4)]:null;if(sag)uppg();fraga()};
  async function traff(m,annat){draget(m);const slut=annat||k+1>=s.rad.length||c.isGameOver(),text=annat?(s.okAven?.[annat]||s.ok):slut?s.ok:s['ok'+(k/2+1)];
   if(slut){ratt();lat('ratt')}o.satt(c.fen(),{last:[m.from,m.to],badge:{s:m.to,k:'ratt',plus:plus(),ord:slut||text?ORD[ordet++%ORD.length]:''},...pek(slut?{pilar:s.efterPilar}:null,text,c.fen(),jag,{sist:[m.from,m.to]})});
   if(slut){o.coach({min:forsok||visat?'lugn':'glad',k:'ratt',rub:`${sv(m.san)} is right`,text});gronNasta();return}
   o.coach({min:'glad',k:'ratt',rub:`${sv(m.san)} is right`,text:text||"Keep going, there's more.",saga:text?undefined:false});o.knappar([]);await wait(text?Math.max(1100,Math.min(1800,500+text.length*14)):1100);if(!levande(id))return;
   const x=c.move(mv(s.rad[k+1]));k+=2;forsok=0;tips=0;last=[x.from,x.to];draget(x);o.satt(c.fen(),{can:jag,last});knappar();if(s['s'+(k/2+1)])uppg()}}

 /* ---- tap the squares ---- */
 function tryck(s,id){matare('Challenge');const kvar=new Set(s.rutor),har=new Set,c=new Chess(s.fen),last=s.sist?[s.sist.slice(0,2),s.sist.slice(2,4)]:null;let felr=null;const G='#6fae4c9e',R='#e2574c9e';
  const rita=(x={})=>o.satt(s.fen,{last,onTap:tap,farger:{...Object.fromEntries([...har].map(r=>[r,G])),...(felr?{[felr]:R}:{})},...(kvar.size?{pilar:s.pilar}:pek({pilar:s.efterPilar},s.ok,s.fen,s.fen.split(' ')[1])),...x});
  const knappar=()=>o.knappar([{ikon:'tips',namn:'Hint',gor:()=>{missa();if(s.tips&&!s._t){s._t=1;o.coach({min:'tanker',rub:'Hint',text:s.tips})}else tap([...kvar][0])}},{ikon:'visa',namn:'Show',gor:()=>{missa();[...kvar].forEach(r=>har.add(r));kvar.clear();klart()}}]);
  const klart=()=>{delete s._t;rita();ratt();lat('ratt');o.coach({min:'glad',k:'ratt',rub:s.rutor.length>1?'Found them all':'Right',text:s.ok});gronNasta()};
  function tap(r){if(!levande(id)||!kvar.size||har.has(r))return;if(kvar.has(r)){kvar.delete(r);har.add(r);felr=null;lat('tryck');if(!kvar.size)return klart();rita();raknare()}else{felr=r;lat('fel');missa();rita(s.fel?.[r]?peka(s.fel[r],s.fen,s.fen.split(' ')[1],{utom:[...kvar]}):{});const p=c.get(r);o.coach({min:'aj',k:'miss',rub:`Not ${r}`,text:s.fel?.[r]||(p?'Check one more time who protects it.':"That's not the square.")})}}
  const raknare=()=>s.rutor.length>1&&o.coach({min:'lugn',rub:`${har.size} of ${s.rutor.length}`,text:s.s,saga:false,tyst:false});
  o.coach({min:'tanker',rub:s.rutor.length>1?`Find ${s.rutor.length}`:'Tap the square',text:s.s});rita();knappar();o.onDrag=null}

 /* ---- pick an answer ---- */
 function val(s,id){matare('Challenge');const last=s.sist?[s.sist.slice(0,2),s.sist.slice(2,4)]:null,jag=s.fen.split(' ')[1],visaSt=(x={})=>o.satt(s.fen,{last,...pek(s,s.s,s.fen,jag,{fraga:true}),...x});visaSt();o.coach({min:'tanker',text:s.s});let klart=false;
  o.knappar([]);const f=o.q('.botten');const kl=s.val.length==2?'tva':s.val.length==4?'fyra':s.val.every(v=>v.length<11)?'tre':'tre tva-rader';f.innerHTML=`<div class="svar ${kl}">${s.val.map((v,k)=>`<button data-k="${k}">${figur(esc(v))}</button>`).join('')}</div>`;
  f.querySelectorAll('button').forEach(b=>b.onclick=async()=>{if(klart)return;const k=+b.dataset.k;if(k==s.r){klart=true;b.classList.add('ja');f.querySelectorAll('button').forEach(x=>x!=b&&x.classList.add('bort'));ratt();lat('ratt');o.coach({min:'glad',k:'ratt',rub:'Right',text:s.ok});if(s.efter){const c=new Chess(s.fen);let sist=last;for(const d of [].concat(s.efter.drag||[])){await wait(450);if(!levande(id))return;const m=c.move(mv(d));sist=[m.from,m.to];draget(m);o.satt(c.fen(),{last:sist})}o.satt(c.fen(),{last:sist,...pek(s.efter,s.ok,c.fen(),jag,{sist})})}else visaSt(peka(s.ok,s.fen,jag));await wait(500);if(levande(id))gronNasta()}else{missa();lat('fel');b.classList.add('nej');b.disabled=true;visaSt(s.fel?.[k]?peka(s.fel[k],s.fen,jag):{});o.coach({min:'aj',k:'miss',rub:'Not that one',text:s.fel?.[k]||'Look at the board one more time.'})}})}

 /* ---- is there something here? ---- */
 const fragan=s=>/\?\s*$/.test(s.s||'');
 function finns(s,id){matare('Challenge');const last=s.sist?[s.sist.slice(0,2),s.sist.slice(2,4)]:null,jag=s.fen.split(' ')[1];o.satt(s.fen,{last,...(blind?{}:peka(s.s,s.fen,jag,{fraga:true}))});o.coach({min:'tanker',farg:jag,rub:jag=='w'?'White to move':'Black to move',text:s.s||'Is there something to take here, or is it quiet?'});o.onDrag=null;
  // A question of its own gets yes and no. Without a question it is about whether there is something to win.
  o.knappar([]);const f=o.q('.botten'),[J,N]=fragan(s)?['Yes','No']:["There's something","It's quiet"];f.innerHTML=`<div class="svar tva"><button data-k="1">${J}</button><button data-k="0">${N}</button></div>`;
  f.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(!levande(id)||f.dataset.svarat==id)return;f.dataset.svarat=id;const ja=b.dataset.k=='1',rattsvar=ja==!!s.ja;
   if(s.ja){if(!rattsvar){missa();lat('fel');o.coach({min:'oj',k:'miss',rub:fragan(s)?'The answer is yes':"There's something",text:'Check every check and capture one more time, and find the move.'})}else lat('tryck');drag({...s,s:rattsvar?'Show it.':'Check every check and capture, and find the move.'},id,{efterFinns:true});return}
   if(rattsvar){lat('ratt');lugnt(s,id,true)}else motbevis(s,id)})}
 async function motbevis(s,id){missa();lat('fel');const c=new Chess(s.fen),m=c.move(mv(s.forsok));let m2=m;o.knappar([]);draget(m);o.satt(c.fen(),{last:[m.from,m.to],badge:{s:m.to,k:'miss'}});o.coach({min:'aj',k:'miss',rub:`${sv(m.san)} looks right`,text:s.varfor});for(const u of s.mot||[]){await wait(1000);if(!levande(id))return;const x=c.move(mv(u));m2=x;draget(x);o.satt(c.fen(),{last:[x.from,x.to]})}o.satt(c.fen(),{last:[m2.from,m2.to],...(s.mot?.length?{}:{badge:{s:m.to,k:'miss'}}),...peka(s.varfor,c.fen(),s.fen.split(' ')[1],{sist:[m2.from,m2.to]})});await wait(500);if(!levande(id))return;o.knappar([{ikon:'omigen',namn:'Again',gor:()=>motbevis(s,id)}],{namn:'Make a quiet move',gor:()=>lugnt(s,id,false)})}
 function lugnt(s,id,direkt){const last=s.sist?[s.sist.slice(0,2),s.sist.slice(2,4)]:null,jag=s.fen.split(' ')[1];o.satt(s.fen,{can:jag,last});o.coach({min:direkt?'glad':'lugn',k:direkt?'ratt':undefined,farg:jag,rub:direkt?fragan(s)?'Right, the answer is no':"Right, it's quiet":'A quiet move',text:direkt?`${fragan(s)?'':sv(new Chess(s.fen).move(mv(s.forsok)).san)+" doesn't work. "}${s.varfor} Make a quiet move instead.`:'Move something to a better square, without losing anything.'});
  o.knappar([{ikon:'visa',namn:'Show',gor:()=>o.satt(s.fen,{can:jag,last,pilar:[s.lugnt[0].slice(0,4)+'+']})}]);
  o.onDrag=async u=>{if(!levande(id))return;const c=new Chess(s.fen),m=c.move(mv(u));draget(m);o.satt(c.fen(),{last:[m.from,m.to]});let bra=s.lugnt.includes(u);if(!bra&&!E.isDead()){const[a,b]=await Promise.all([E.go(s.fen,{depth:12}),E.go(c.fen(),{depth:12})]);if(!levande(id))return;if(a?.lines[0]&&b?.lines[0])bra=E.win(a.lines[0].cp,jag)-E.win(b.lines[0].cp,jag)<6}
   if(bra){ratt();lat('ratt');o.satt(c.fen(),{last:[m.from,m.to],badge:{s:m.to,k:'ratt',plus:plus(),ord:LUGNA[ordet++%3]},...peka(s.ok,c.fen(),jag,{sist:[m.from,m.to]})});o.coach({min:'glad',k:'ratt',rub:`${sv(m.san)} is good`,text:s.ok});gronNasta()}
   else{lat('fel');const r=await E.go(c.fen(),{depth:12});if(!levande(id))return;o.satt(c.fen(),{last:[m.from,m.to],badge:{s:m.to,k:'slarvigt'}});o.coach({min:'aj',k:'slarvigt',rub:`${sv(m.san)} loses a little`,text:brist(s.fen,u,(r?.lines[0]?.pv||[]).slice(0,5))||"There's something better."});o.knappar([{ikon:'visa',namn:'Show',gor:()=>{lugnt(s,id,false);o.q('.botten .val').click()}}],{namn:'Try again',gor:()=>lugnt(s,id,false)})}}}

 /* ---- play on ---- */
 function spela(s,id){matare('Play');const c=new Chess(s.fen),jag=c.turn();if(window.T)T.fen=()=>c.fen();let n=0,last=null;const vit=jag=='w'?1:-1;let startV=null;E.go(s.fen,{depth:12}).then(r=>startV=r?.lines[0]?.cp*vit);
  const fraga=()=>{o.satt(c.fen(),{can:jag,last,...(n?{}:peka(s.s,s.fen,jag,{fraga:true}))})},kn=()=>o.knappar([{ikon:'omigen',namn:'Start over',gor:()=>spela(s,id)},{ikon:'tips',namn:'Hint',gor:async()=>{missa();const r=await E.go(c.fen(),{depth:13});if(levande(id)&&r?.lines[0])o.satt(c.fen(),{can:jag,last,pilar:[r.lines[0].pv[0].slice(0,4)+'+']})}}]);
  const vinst=(rub='Done')=>{ratt();lat('klar');o.coach({min:'stolt',k:'ratt',rub,text:s.ok});gronNasta()},tapp=t=>{missa();lat('fel');o.coach({min:'aj',k:'miss',rub:"That one's lost",text:t});o.knappar([],{namn:'Try again',gor:()=>spela(s,id)})};
  o.coach({min:'lugn',farg:jag,rub:jag=='w'?"You're White":"You're Black",text:s.s});fraga();kn();
  o.onDrag=async u=>{if(!levande(id))return;const m=c.move(mv(u));last=[m.from,m.to];draget(m);n++;o.satt(c.fen(),{last});if(c.isCheckmate())return vinst('Mate');if(c.isGameOver())return s.mal=='halla'?vinst('Draw'):tapp(c.isStalemate()?"Oops, stalemate. Your opponent has no move, so it's a draw. Leave the king a square, or give check.":"It's a draw.");
   if(s.mal=='forvandla'&&m.promotion){const r=await E.go(c.fen(),{depth:12});if(!levande(id))return;if(r?.lines[0]?.cp*vit>300)return vinst('New queen')}
   const r=await E.go(c.fen(),{depth:12,elo:s.niva&&s.niva<2000?Math.max(1320,s.niva):undefined});await wait(350);if(!levande(id)||!r)return;const v=r.lines[0]?.cp*vit;
   if(s.mal=='halla'?v<-450:v<Math.min(100,(startV??300)*.35))return tapp(s.tapp||'There went the lead. Check what your opponent can do, and start over.');
   const x=c.move(mv(r.best));last=[x.from,x.to];draget(x);if(c.isGameOver()){o.satt(c.fen(),{last});return s.mal=='halla'&&!c.isCheckmate()?vinst('Draw'):tapp('Ouch, you got mated.')}
   if(n>=(s.drag||12)&&s.mal!='matt'){o.satt(c.fen(),{last});return vinst(s.mal=='halla'?'You held':'You kept the advantage')}fraga()}}
 borja();return{slut:()=>{dod=true;lage++;o.slut()},o}}

/* ---------- the lesson is done ---------- */
const konfetti=()=>{if(lugn.matches)return'';const F=['#6fae4c','#d3a067','#e9d545','#c9563c','#f4eee0','#5a86b8'];return`<div class="konf" aria-hidden="true">${Array.from({length:44},(_,k)=>{const v=k%2?1:-1;return`<i style="--s:${v*(50+Math.random()*14)}px;--x:${(v*(6+Math.random()*78)).toFixed()}px;--y:${(-30-Math.random()*92).toFixed()}px;--r:${(Math.random()*900-450).toFixed()}deg;--d:${(.12+Math.random()*.22).toFixed(2)}s;background:${F[k%6]};${k%3?'':'border-radius:50%'}"></i>`}).join('')}</div>`};
// Back to the path: the square lights up there and the next lesson is right under the thumb.
export function slutkort(o,{rubrik,ratt,av,regel,ut,igen,kort=false}){lat('klar');const alla=ratt==av,d=document.createElement('div');d.className='slutkort klar';d.innerHTML=`<div class="kort" role="dialog" aria-label="${esc(rubrik)}"><a class="kn x" href="${ut}" aria-label="Close">${ik('stang',22)}</a>${konfetti()}<div class="krans">${ansikte(alla?'stolt':'glad')}</div><h2>${rubrik}</h2><p class="res">${kort?alla?'<b>All</b> right first try':`<b>${ratt}</b> right first try`:`<b>${ratt}</b> of ${av} first try`}</p>${regel?`<p class="regel">${regel}</p>`:''}<button class="gron bred" id="vidare">${igen?'Five more':'Finish'}</button>${igen?`<a class="kn2" href="${ut}">To the path</a>`:''}</div>`;o.el.querySelector('.scen').append(d);tyst();if(regel)o.tal=saga(regel);// The card fades out before the page slides away.
 const ga=()=>{d.classList.add('bort');setTimeout(()=>location.hash=ut,170)};d.querySelector('#vidare').onclick=igen||ga;d.querySelector('.x').onclick=e=>{e.preventDefault();ga()}}
