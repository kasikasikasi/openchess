// The practice part of the profile page: the level, the line, the days in a row and the lessons.
import {S,idag,niva} from './lager.js';
// The days have been saved both as 2026-12-6 and 2026-12-06.
const dag=s=>{const[a,m,d]=s.split('-').map(Number);return new Date(a,m-1,d,12)},nr=s=>Math.round(dag(s)/864e5);
const MAN=['January','February','March','April','May','June','July','August','September','October','November','December'],datum=s=>nr(s)==nr(idag())?'Today':`${MAN[dag(s).getMonth()]} ${dag(s).getDate()}`;
function rad(){const D=new Set(S.days.map(nr));let i=nr(idag()),n=0;if(!D.has(i))i--;while(D.has(i--))n++;return n}

const H=112;
const kurva=h=>{const v=h.map(x=>x[1]),d=h.map(x=>nr(x[0])),lo=Math.min(...v),hi=Math.max(...v,lo+40),x=i=>(d[i]-d[0])/(d.at(-1)-d[0]||1)*100,y=i=>10+(1-(v[i]-lo)/(hi-lo))*(H-20);return h.map((_,i)=>[x(i),y(i)])};
const linje=h=>{const P=kurva(h);return`<div class="kurva" role="img" aria-label="Level from ${h[0][1]} to ${h.at(-1)[1]}"><svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="M${P.map(p=>p.map(n=>n.toFixed(1)).join(' ')).join('L')}" vector-effect="non-scaling-stroke"/></svg><i class="nu"></i><div class="ax"><span>${datum(h[0][0])}</span><span>${datum(h.at(-1)[0])}</span></div></div>`};
// Drag a finger along the line: the number and the day follow.
function foljKurva(el,h){const k=el.querySelector('.kurva');if(!k)return;const P=kurva(h),nu=k.querySelector('.nu'),tal=el.querySelector('.tal'),nar=el.querySelector('.nar'),visa=i=>{nu.style.cssText=`left:${P[i][0]}%;top:${P[i][1]}px`;tal.textContent=h[i][1];nar.textContent=i<h.length-1?datum(h[i][0]):'is your level'};visa(h.length-1);
 k.onpointermove=k.onpointerdown=e=>{const r=k.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100;let b=0;P.forEach((p,i)=>{if(Math.abs(p[0]-x)<Math.abs(P[b][0]-x))b=i});visa(b)};k.onpointerleave=k.onpointercancel=k.onpointerup=()=>visa(h.length-1)}
export const ovningar=()=>{const h=S.hist.slice(-120),n=Object.keys(S.kurs).length,r=rad();return`<div class="yt gatt">${S.n?`<p class="niva"><b class="tal">${niva()}</b><span class="nar">is your level</span></p>${h.length>1?linje(h):''}`:''}${n||r?`<p class="siffror">${r?`<span><b>${r}</b> ${r==1?'day':'days'} in a row</span>`:''}<span><b>${n}</b> ${n==1?'lesson':'lessons'}</span></p>`:''}<a class="gra" href="#niva">${S.n?'Take the level test again':'Take the level test'}</a></div>`};
export const lyssna=el=>foljKurva(el,S.hist.slice(-120));
