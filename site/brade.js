// The board in the new scene: the same as board.js, with drawn badges, a short word over the square and arrows that bend for the knight.
import {Board,piece,mv,sv,pname,stil} from './board.js';
import {marke,FARG} from './marken.js';
export {piece,mv,sv,pname,stil};
const PIL={'!':'#d64a3a','+':'#9dc449','*':'#4bc6f4','':'#f9b30e'};
export class Brade extends Board{
 // pilar: "e2e4" yellow is the idea, "e2e4!" red is the threat, "e2e4+" green is the better move, "e2e4*" blue is the chance you got. The old ones fade out.
 arrows(a){const h=a.map(m=>{const A=this.xy(m.slice(0,2)),B=this.xy(m.slice(2,4)),c=PIL[m[4]||'']||PIL[''],dx=B[0]-A[0],dy=B[1]-A[1],w=.23,h=.38,hw=.27;
   if(Math.abs(dx*dy)==2){const lodratt=Math.abs(dy)==2,kx=lodratt?A[0]:B[0],ky=lodratt?B[1]:A[1],sx=Math.sign(dx),sy=Math.sign(dy),x0=A[0]+.5+(lodratt?0:sx*.36),y0=A[1]+.5+(lodratt?sy*.36:0),x2=B[0]+.5-(lodratt?sx*.1:0),y2=B[1]+.5-(lodratt?0:sy*.1),ux=lodratt?sx:0,uy=lodratt?0:sy,hx=x2-ux*h,hy=y2-uy*h;
    return`<g opacity="${m[4]=='!'?.8:.68}"><path d="M${x0} ${y0}L${kx+.5} ${ky+.5}L${hx} ${hy}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="miter"/><path d="M${x2} ${y2}L${hx-uy*hw} ${hy+ux*hw}L${hx+uy*hw} ${hy-ux*hw}Z" fill="${c}"/></g>`}
   const L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,x1=A[0]+.5+ux*.34,y1=A[1]+.5+uy*.34,x2=B[0]+.5-ux*.06,y2=B[1]+.5-uy*.06,hx=x2-ux*h,hy=y2-uy*h;
   return`<g opacity="${m[4]=='!'?.8:.68}"><path d="M${x1} ${y1}L${hx} ${hy}" stroke="${c}" stroke-width="${w}"/><path d="M${x2} ${y2}L${hx-uy*hw} ${hy+ux*hw}L${hx+uy*hw} ${hy-ux*hw}Z" fill="${c}"/></g>`}).join('');if(h==this.arh)return;if(this.arh){const g=this.ar.cloneNode(true);g.classList.add('bort');this.ar.after(g);setTimeout(()=>g.remove(),83)}this.arh=h;this.ar.innerHTML=h}
 kill(q){q.e.classList.add('ut');setTimeout(()=>q.e.remove(),220)}
 paint(){super.paint();const b=this.badge,c=b&&b.k!='ratt'&&FARG[b.k];for(const s in this.sq)this.sq[s].style.boxShadow='';if(c)for(const s of[b.s,...(this.last||[])])if(this.sq[s])this.sq[s].style.boxShadow=`inset 0 0 0 99px ${c}${s==b.s?'94':'5c'}`;
  for(const s in this.farger||{})if(this.sq[s])this.sq[s].style.boxShadow=`inset 0 0 0 99px ${this.farger[s]}`}
 set(f,o={}){this.farger=o.farger||null;super.set(f,o)}
 marke(){const b=this.badge;if(!b||b.dold){this.mk0.innerHTML='';this.mkn='';return}const n=b.s+b.k+(b.ord||'')+(b.plus?'+':'')+this.flip;if(n==this.mkn)return;this.mkn=n;const[x,y]=this.horn(b.s),px=Math.min(x-1.2,96.6),py=Math.max(y+1.2,3.4);
  this.mk0.innerHTML=(b.plus?`<span class="plus" style="left:${x-12.5}%;top:${y}%">+1</span>`:'')+`<span class="hm${b.plus?' sen':''}" style="left:${px}%;top:${py}%">${marke(b.k,26)}</span>`+(b.ord?`<span class="ord${y<7?' ned':''}" style="--of:${FARG[b.k]};left:${Math.max(b.ord.length*1.15+3,Math.min(97-b.ord.length*1.15,x-6.25))}%;top:${y<7?y+13.3:y-1}%">${b.ord}</span>`:'')}
}
