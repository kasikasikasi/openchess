import {Chess} from './chess.js';
import {rita} from './pjaser.js';
// rom = Rome and Sparta, klassisk = ordinary pieces. Picked in Settings.
export const stil={pj:'rom'};
const base='<rect class="p" x="11.5" y="34" width="22" height="5.5" rx="2"/>';
const SH={
p:'<path class="p" d="M15.5 34C16.5 28.5 20 26 20 20.5h5C25 26 28.5 28.5 29.5 34Z"/><circle class="p" cx="22.500" cy="15" r="6"/>',
r:'<path class="p" d="M12.500 8h5v3.500h2.700V8h4.600v3.500h2.700V8h5v9l-3.500 3v14h-13V20l-3.500-3Z"/><path class="l" d="M16.500 20h12"/>',
b:'<path class="p" d="M17.500 34l1.800-7h6.400l1.800 7Z"/><path class="p" d="M22.500 8.500C31 15 32 22 27.500 27.500h-10C13 22 14 15 22.500 8.500Z"/><circle class="p" cx="22.500" cy="7" r="2.600"/><path class="l" d="M22.500 19.500l4-5.500"/>',
q:'<path class="p" d="M9 14l6.500 7.500L17 10.500l5.500 9.500L28 10.500l1.500 11L36 14l-4.500 20h-18Z"/><circle class="p" cx="8.800" cy="12.500" r="2.500"/><circle class="p" cx="17" cy="8.800" r="2.500"/><circle class="p" cx="28" cy="8.800" r="2.500"/><circle class="p" cx="36.200" cy="12.500" r="2.500"/><path class="l" d="M14 29.500h17"/>',
k:'<path class="p" d="M21 4h3v3h3v3h-3v5h-3v-5h-3V7h3Z"/><path class="p" d="M22.500 17c3.500-4.500 13-3.500 13 3.500 0 5.500-4 8-5 13.500h-16c-1-5.500-5-8-5-13.500 0-7 9.500-8 13-3.500Z"/><path class="l" d="M22.500 18v11.500M14.500 29.500h16"/>',
n:'<path class="p" d="M14.500 34c0-7.500 6-8.500 6.500-13-2.500 1.500-4.500 4.500-8 5-3 .3-4.500-2.800-3-5.200l5-7.300.8-6 4.700 3C29 10.500 34 19 32 34Z"/><circle class="l" cx="17.800" cy="15.500" r=".9"/><path class="l" d="M25.500 15c3 3.500 4 8 3.600 14.500"/>'};
export function piece(t,c){if(stil.pj=='rom')return rita(t,c);const w=c=='w';return`<svg viewBox="0 0 45 45" aria-hidden="true"><style></style><g stroke-linejoin="round" stroke-linecap="round">${(SH[t]+base).replaceAll('class="p"',`class="p" style="fill:${w?'#fff':'#1c1c1f'};stroke:${w?'#1c1c1f':'#1c1c1f'};stroke-width:1.7"`).replaceAll('class="l"',`class="l" style="fill:none;stroke:${w?'#1c1c1f':'#c3cad1'};stroke-width:1.5"`)}</g></svg>`.replace('<style></style>','')}
const NAME={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
export const pname=t=>NAME[t];
// How a move is written for the reader. A translation of the app can swap the piece letters here.
export const sv=s=>s;
const F='abcdefgh';
export class Board{
 constructor(el,onMove){this.el=el;this.onMove=onMove;this.flip=false;this.pcs=[];this.sel=null;this.can=null;this.c=new Chess();el.className='board';el.innerHTML='<div class="grid"></div><div class="ps"></div><svg class="arr" viewBox="0 0 8 8"></svg><div class="mk0"></div>';this.g=el.firstChild;this.ps=el.children[1];this.ar=el.children[2];this.mk0=el.lastChild;this.build();
  el.addEventListener('pointerdown',e=>this.down(e));el.addEventListener('pointermove',e=>this.move(e));el.addEventListener('pointerup',e=>this.up(e));el.addEventListener('pointercancel',()=>{this.dr=null;this.mal=null;this.sikta();this.place()});
  this.g.addEventListener('click',e=>{if(e.detail===0&&e.target.dataset.s)this.tap(e.target.dataset.s)})}
 build(){let h='';for(let r=0;r<8;r++)for(let f=0;f<8;f++){const ff=this.flip?7-f:f,rr=this.flip?r+1:8-r,s=F[ff]+rr;h+=`<button data-s="${s}" class="${(ff+rr)%2?'d':''}">${f==0?`<i>${rr}</i>`:''}${r==7?`<i class="f">${F[ff]}</i>`:''}</button>`}this.g.innerHTML=h;this.sq={};for(const b of this.g.children)this.sq[b.dataset.s]=b}
 xy(s){const f=F.indexOf(s[0]),r=+s[1]-1;return this.flip?[7-f,r]:[f,7-r]}
 set(fen,o={}){if(o.flip!==undefined&&!!o.flip!==this.flip){this.flip=!!o.flip;this.build();}
  this.c=new Chess(fen);this.can=o.can||null;this.onTap=o.onTap||null;this.sel=null;const want=[];for(const row of this.c.board())for(const p of row)if(p)want.push(p);
  const old=[...this.pcs],nw=[];const rest=[];for(const p of want){const i=old.findIndex(q=>q.s==p.square&&q.t==p.type&&q.c==p.color);if(i>=0)nw.push(old.splice(i,1)[0]);else rest.push(p)}
  for(const p of rest){let i=old.findIndex(q=>q.t==p.type&&q.c==p.color);if(i<0&&o.last)i=old.findIndex(q=>q.c==p.color&&q.t=='p'&&q.s==o.last[0]);let q;if(i>=0){q=old.splice(i,1)[0];if(q.t!=p.type){q.t=p.type;this.morph(q)}}else{q={t:p.type,c:p.color};this.mk(q)}q.s=p.square;nw.push(q)}
  for(const q of old)this.kill(q);this.pcs=nw;this.place();this.last=o.last||null;this.badge=o.badge||null;this.marks=o.marks||[];this.no=o.no||[];this.arrows(o.arrows||[]);this.paint()}
 mk(q){q.e=document.createElement('div');q.e.className='pc';q.e.innerHTML=piece(q.t,q.c);this.ps.append(q.e)}
 morph(q){q.e.innerHTML=piece(q.t,q.c)}
 kill(q){q.e.remove()}
 free(){}
 place(){for(const p of this.pcs){const[x,y]=this.xy(p.s);p.e.classList.remove('drag');p.e.style.transform=`translate(${x*100}%,${y*100}%)`}}
 arrows(a){this.ar.innerHTML=a.map(m=>{const[a,b]=[this.xy(m.slice(0,2)),this.xy(m.slice(2,4))],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,x1=a[0]+.5+ux*.3,y1=a[1]+.5+uy*.3,x2=b[0]+.5-ux*.12,y2=b[1]+.5-uy*.12,hx=x2-ux*.36,hy=y2-uy*.36,c=m[4]=='!'?'#c8442f':'#8a5a2b';return`<path d="M${x1} ${y1}L${hx} ${hy}" stroke="${c}" stroke-width=".17" opacity=".9"/><path d="M${x2} ${y2}L${hx-uy*.24} ${hy+ux*.24}L${hx+uy*.24} ${hy-ux*.24}Z" fill="${c}" opacity=".9"/>`}).join('')}
 paint(){const ck=this.c.isCheck()?this.c.findPiece({type:'k',color:this.c.turn()})[0]:null,mv=this.sel?this.c.moves({square:this.sel,verbose:true}):[];for(const s in this.sq){const b=this.sq[s],p=this.c.get(s);b.className=((F.indexOf(s[0])+ +s[1])%2?'d':'')+(this.last?.includes(s)?' last':'')+(this.marks.includes(s)?' mk':'')+(this.no.includes(s)?' no':'')+(s==ck?' ck':'')+(s==this.sel?' sel':'')+(this.badge?.s==s?' bg-'+this.badge.k:'');const m=mv.find(m=>m.to==s);if(m)b.className+=' to'+(p?' cap':'');b.setAttribute('aria-label',s+(p?' '+(p.color=='w'?'white ':'black ')+NAME[p.type]:''))}this.marke()}
 // the badge in the corner of the square you moved to: how good the move was
 horn(s){const[x,y]=this.xy(s);return[(x+1)*12.5,y*12.5]}
 marke(){const b=this.badge;if(!b)return this.mk0.innerHTML='';const[x,y]=this.horn(b.s),n=b.s+b.k+b.t;let e=this.mk0.firstChild;if(e?.dataset.n!=n){this.mk0.innerHTML=`<b class="mark ${b.k}">${b.t}</b>`;e=this.mk0.firstChild;e.dataset.n=n}e.style.left=Math.min(x,96.5)+'%';e.style.top=Math.max(y,3.5)+'%'}
 at(e){const r=this.el.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*8),y=Math.floor((e.clientY-r.top)/r.height*8);if(x<0||y<0||x>7||y>7)return null;return this.flip?F[7-x]+(y+1):F[x]+(8-y)}
 down(e){if(e.target.closest('.prom'))return;const s=this.at(e);if(!s)return;if(this.onTap)return this.onTap(s);if(!this.can)return;this.el.setPointerCapture?.(e.pointerId);const p=this.c.get(s);if(p&&p.color==this.can&&this.c.turn()==this.can){this.was=this.sel==s;this.sel=s;this.dr={p:this.pcs.find(q=>q.s==s),x:e.clientX,y:e.clientY,on:false};this.paint()}else if(this.sel){this.mal=this.sel;this.sikta(s)}}
 // the square the finger is heading for
 sikta(s){if(s==this.sikte)return;if(this.sikte)this.sq[this.sikte]?.classList.remove('sikt');this.sikte=s&&this.sq[s]?.classList.contains('to')?s:null;if(this.sikte)this.sq[s].classList.add('sikt')}
 move(e){if(this.mal)return this.sikta(this.at(e));const d=this.dr;if(!d)return;if(!d.on&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<6)return;d.on=true;this.drag(d,e)}
 drag(d,e){const r=this.el.getBoundingClientRect(),z=r.width/8;d.p.e.classList.add('drag');const f=e.pointerType=='touch';d.p.e.style.transform=`translate(${e.clientX-r.left-z/2}px,${e.clientY-r.top-z/2-(f?z*.95:0)}px) scale(${f?1.6:1.12})`;this.sikta(this.at(e))}
 up(e){if(this.mal){const a=this.mal,s=this.at(e);this.mal=null;this.sikta();if(s)this.tryMove(a,s);return}const d=this.dr;this.dr=null;this.sikta();if(!d)return;if(!d.on){if(this.was){this.sel=null;this.paint()}return}const s=this.at(e),q=d.p.e;
  // Dropped on a legal square the piece stays there. Otherwise it slides back home.
  if(this.sq[s]?.classList.contains('to')){q.style.transition='none';setTimeout(()=>q.style.transition='',60)}this.place();if(s&&s!=d.p.s)this.tryMove(d.p.s,s)}
 tap(s){if(this.onTap)return this.onTap(s);if(!this.can)return;const p=this.c.get(s);if(p&&p.color==this.can){this.sel=this.sel==s?null:s;this.paint()}else if(this.sel)this.tryMove(this.sel,s)}
 async tryMove(a,b){const ms=this.c.moves({square:a,verbose:true}).filter(m=>m.to==b);this.sel=null;this.paint();if(!ms.length||!this.can)return;let u=a+b;if(ms[0].promotion)u+=await this.ask(ms[0].color);if(!this.can)return;this.can=null;this.onMove?.(u)}
 ask(c){return new Promise(r=>{const d=document.createElement('div');d.className='prom';d.innerHTML=['q','r','b','n'].map(t=>`<button data-t="${t}" aria-label="${NAME[t]}">${piece(t,c)}</button>`).join('');d.onclick=e=>{const b=e.target.closest('button');if(b){d.remove();r(b.dataset.t)}};this.el.append(d)})}
}
export const mv=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
