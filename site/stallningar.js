// "What would you do?": five positions from real games. Sometimes there is something to win, mostly it is about improving things.
import {Chess} from './chess.js';import {S,spara,idag} from './lager.js';import {scen} from './scen.js';import {slutkort} from './lektion.js';import {mv} from './brade.js';import {spela as lat,draget} from './ljud.js';import {valj,svara} from './lage.js';import {hot} from './tanke.js';import {peka} from './peka.js';import {foljd,facit,korta,byte,visaFoljd} from './foljd.js';
const KAT=r=>r.kost<=5?'bast':r.kost<=20?'utmarkt':r.kost<=50?'bra':r.kost<=90?'slarvigt':r.kost<=250?'misstag':'blunder',wait=ms=>new Promise(r=>setTimeout(r,ms));
function notera(x,r){const L=S.lage,t=L.typ[x.typ]??=[0,0];L.n++;t[0]++;if(r.ok){L.bra++;t[1]++}L.sedda.push(x.id);if(L.sedda.length>600)L.sedda.splice(0,200);if(S.days.at(-1)!=idag())S.days.push(idag());spara()}
export async function visa(el){let q;try{q=await valj(5,{lage:S.lage})}catch{location.hash='lar';return}
 const o=scen(el,{titel:'What would you do?',stang:'#lar'});let i=0,dod=false,ratt=0;
 const nasta=()=>{if(++i<q.length)return fraga();slutkort(o,{rubrik:'Five positions done',ratt,av:q.length,igen:()=>{o.slut();visa(el)},ut:'#lar'})};
 function fraga(){const x=q[i],c=new Chess(x.fen),jag=c.turn(),sist=[x.sist.slice(0,2),x.sist.slice(2,4)];let r=null;o.vems=jag;o.flip=jag=='b';o.matare(`Position ${i+1}/${q.length}`,i/q.length);o.satt(x.fen,{can:jag,last:sist});o.coach({min:'tanker',farg:jag,rub:jag=='w'?'White to move':'Black to move',text:'What would you do?'});
  o.knappar([{ikon:'tips',namn:'Hint',gor:async()=>{const h=await hot(x.fen);if(dod||r)return;o.satt(x.fen,{can:jag,last:sist,pilar:h.a});o.coach({min:'tanker',rub:'Hint',text:h.t||"Nothing is threatening you. Who hasn't done anything yet?"})}},{ikon:'visa',namn:'Show',gor:()=>klar(null)}]);
  let varv=0;const ORD={bast:'is best',utmarkt:'is excellent',bra:'is good',slarvigt:'is an inaccuracy',misstag:'is a mistake',blunder:'is a blunder'};
  const stall=(u,k,text)=>{const y=new Chess(x.fen),m=y.move(mv(u));o.satt(y.fen(),{last:[m.from,m.to],badge:{s:m.to,k},...peka(text,y.fen(),jag,{sist:[m.from,m.to]})});return m};
  function klar(u){r=svara(x,u||x.drag.at(-1).u);if(!u)r={...r,ok:false,kost:999};notera(x,r);if(r.ok)ratt++;o.matare(`Position ${i+1}/${q.length}`,(i+1)/q.length);if(u)lat(r.ok?'ratt':'fel');knappar(u);spelaUpp(u)}
  // First your own move and what it leads to, then the best one. Everything plays by itself on the board.
  async function spelaUpp(u){const v=++varv,lever=()=>!dod&&v==varv&&q[i]===x,k=KAT(r),egen=u&&r.kost>5,vasst=x.grupp=='vasst',material=vasst?korta(x.fen,r.rad,jag):[],vinst=vasst&&!material.length?r.rad.slice(0,5):material;
   if(egen){const a=x.drag.find(d=>d.u==r.u),andra=jag=='w'?'b':'w';draget(stall(r.u,k,r.mitt));o.coach({min:r.ok?'lugn':'aj',k,rub:`${r.san} ${ORD[k]}`,text:r.mitt||(r.ok?'It holds the position.':"It doesn't make any piece better.")});
    if(r.ok)return;const y=new Chess(x.fen);y.move(mv(r.u));let svar=korta(y.fen(),a.pv,andra);
    // If the line promises more than the engine says the move costs, only the sentence is shown.
    if(svar.length&&byte(x.fen,[r.u,...svar],andra).v*100>a.k+200)svar=[];
    if(svar.length&&!await visaFoljd(o,{fen:x.fen,rad:[r.u,...svar],jag,lever,fran:1,slut:facit(x.fen,[r.u,...svar],andra,false),rub:`${r.san} ${ORD[k]}`,k,min:'aj'}))return;if(!svar.length)await wait(2600);if(!lever())return;o.satt(x.fen,{last:sist});await wait(650);if(!lever())return}
   const F=vinst.length?foljd(x.fen,vinst.slice(0,1),jag)[0]:null,text=F?F.text:r.dess||'It improves things the most.',m=stall(r.bast,'bast',text);draget(m);if(F?.pilar.length){const y=new Chess(x.fen);y.move(mv(r.bast));o.satt(y.fen(),{last:[m.from,m.to],badge:{s:m.to,k:'bast'},pilar:F.pilar})}
   o.coach({min:u&&!egen?'glad':'lugn',k:'bast',rub:`${r.bastSan} is best`,text});if(vinst.length>1)await visaFoljd(o,{fen:x.fen,rad:vinst,jag,lever,fran:1,slut:material.length?facit(x.fen,vinst,jag):"And now you're clearly better.",rub:`${r.bastSan} is best`,k:'bast',min:'glad'})}
  const knappar=u=>o.knappar([{ikon:'visa',namn:'Show again',gor:()=>spelaUpp(u)},...(u&&r.kost>5&&r.ok?[{ikon:'bast',namn:'Best',gor:()=>spelaUpp(null)}]:[]),{ikon:'omigen',namn:'Try again',gor:()=>{varv++;fraga()}}],{namn:'Next',ikon:'pil',gor:()=>{varv++;nasta()}});
  o.onDrag=u=>{if(!r&&!dod)klar(u)}}
 fraga();return()=>{dod=true;o.slut()}}
