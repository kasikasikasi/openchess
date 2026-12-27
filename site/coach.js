// The coach. The same head in every expression, only eyes, brows and mouth change. The box is 200 x 212 and the shoulders are cut straight at the bottom.
let nr=0;
const H={hud:'#dba37b',ljus:'#eebf98',sk:'#c4855c',dj:'#a5673f',har:'#5d3c27',harl:'#80553a',harm:'#40281a',vit:'#fcf8f1',mork:'#3a2216',mun:'#722b20',lapp:'#d8705f'};
const r=n=>Math.round(n*10)/10,HUD=` fill="${H.hud}"`;
// A brush stroke that tapers at both ends: center, length, angle, curve, thickness.
const drag=(x,y,l,v,b,t)=>`M${r(x-l/2*Math.cos(v))} ${r(y-l/2*Math.sin(v))}Q${r(x+b*Math.sin(v))} ${r(y-b*Math.cos(v))} ${r(x+l/2*Math.cos(v))} ${r(y+l/2*Math.sin(v))}Q${r(x+(b-2*t)*Math.sin(v))} ${r(y-(b-2*t)*Math.cos(v))} ${r(x-l/2*Math.cos(v))} ${r(y-l/2*Math.sin(v))}Z`;
const streck=(L,f,o=1)=>`<path d="${L.map(a=>drag(...a)).join('')}" fill="${f}" opacity="${o}"/>`;
const speglad=s=>`<g transform="translate(200 0) scale(-1 1)">${s}</g>`;

const kropp=`
<path d="M73 118v32c0 9-9 14-24 19l51 40 51-40c-15-5-24-10-24-19v-32Z"${HUD}/>
<path d="M73 130c8 14 46 17 54-2v18c-4 13-15 22-27 22s-24-9-27-20Z" fill="${H.dj}" opacity=".6"/>
<path d="M3 214C5 190 16 179 39 172c12-4 21-7 27-12 5 18 17 29 34 29s29-11 34-29c6 5 15 8 27 12 23 7 34 18 36 42Z" fill="#69753a"/>
<path d="M3 214C5 190 16 179 39 172l6-2c-12 9-19 23-20 44Z" fill="#7f8c4a"/><path d="M13 214c0-13 4-23 13-32-5 10-7 20-7 32Z" fill="#939f5c"/>
<path d="M71 154c4 20 15 31 29 31s25-11 29-31c3 1 5 3 7 5-3 24-17 38-36 38s-33-14-36-38c2-2 4-4 7-5Z" fill="#f3e8d2"/><path d="M129 154c3 1 5 3 7 5-3 24-17 38-36 38 16-5 26-20 29-43Z" fill="#dccbaa"/>
<path d="M43 175c12 14 35 26 57 25 21-1 35-15 39-37 1-3 4-4 7-2 5 4 9 9 15 11 23 7 34 18 36 42H33c0-15 2-28 10-39Z" fill="#b0512d"/>
<path d="M139 163c1-3 4-4 7-2 1 1 1 3 1 5-4 24-20 38-44 40-25 1-48-11-62-27l2-4c12 14 35 26 57 25 21-1 35-15 39-37Z" fill="#cb6c43"/>
<path d="M155 170c-1 19-9 33-22 44h12c10-12 15-25 15-42ZM41 182c6 13 16 24 28 32H57c-9-9-15-18-18-28ZM171 176c4 13 3 26-3 38h11c3-12 2-23-3-36ZM88 208c16 1 30-2 41-9-8 8-19 13-31 15H84Z" fill="#8c3c20" opacity=".9"/>
<circle cx="44" cy="177" r="9.5" fill="#845823"/><circle cx="43.5" cy="176" r="8.6" fill="#cb964b"/><circle cx="43.5" cy="176" r="4.8" fill="#8a5c25"/><circle cx="42.6" cy="175.2" r="3.8" fill="#efcb85"/>`;

const ora=`<path d="M59 76c-9-6-15 0-14 10 1 11 7 20 15 19Z"${HUD}/><path d="M57 83c-5-4-8 0-7 6 1 7 4 10 7 10-2-5 1-10 0-16Z" fill="${H.sk}"/>`;
const huvud=id=>`${ora}${speglad(ora)}
<path id="a${id}" d="M56 70c0-28 18-42 44-42s44 14 44 42v26c0 28-20 48-44 48S56 124 56 96Z" fill="url(#h${id})"/>
<g clip-path="url(#c${id})"><path d="M144 50v70l-22 8c10-14 12-40 10-78Z" fill="${H.sk}" opacity=".3"/>
<path d="M54 40h92v20c-5 1-8-5-14-3-8 3-13-2-20 0-8 2-14 0-21 1-8 1-12-3-19-1-7 3-12 5-18 5Z" fill="${H.dj}" opacity=".5"/>
<ellipse cx="72" cy="102" rx="12" ry="7" fill="#e88a68" opacity=".26"/><ellipse cx="129" cy="102" rx="11" ry="7" fill="#e07f5c" opacity=".24"/></g>
<path d="M108 80c0 8 6 14 7 22 1 6-4 9-12 9 4-4 5-8 4-14-2-6-3-12 1-17Z" fill="${H.sk}" opacity=".6"/>
<path d="M97.5 80c0-3 5-3 5 0 0 7 5 13 5 19 0 7-14 7-14 0 0-6 4-12 4-19Z" fill="${H.ljus}" opacity=".7"/>
<path d="${drag(89.5,104,9,-1.2,4,1.2)}${drag(111,104,9,1.2,4,1.2)}${drag(100,109.5,18,0,-3.5,1.4)}" fill="${H.dj}"/>`;
const skagg=id=>`
<path d="M54 70c5 3 7 9 8 18 1 13 5 22 13 25 5 2 9-1 14-2h22c5 1 9 4 14 2 8-3 12-12 13-25 1-9 3-15 8-18 2 14 2 27 0 37-1 6-3 11-6 15-1 7-5 12-10 16-3 5-8 8-13 9-5 4-11 6-17 6s-12-2-17-6c-5-1-10-4-13-9-5-4-9-9-10-16-3-4-5-9-6-15-2-10-2-23 0-37Z" fill="url(#s${id})"/>
${streck([[61,103,20,1.35,-3,1.4],[69,122,17,1,-3,1.5],[80,136,16,.6,-3,1.5],[92,144,12,.2,-2,1.1]],H.harl,.85)}
${streck([[138,107,22,-1.3,3,1.8],[131,124,18,-1,3,2],[119,138,17,-.55,3,1.9],[104,147,14,-.05,-3,1.3]],H.harm,.75)}`;
const mustasch=`<path d="M100 109c-6-4-14-2-20 4-4 4-8 6-11 6 2 5 8 7 14 5 5-2 10-4 17-4s12 2 17 4c6 2 12 0 14-5-3 0-7-2-11-6-6-6-14-8-20-4Z" fill="#69452e"/>${streck([[87,113.5,17,-.4,3,1.4]],H.harl)}${streck([[114,115,16,.4,3,1.2],[100,113,8,1.57,0,1]],H.harm,.6)}`;
// The hair: curls in three layers, each one light at the top left. The fringe is comma-shaped tufts that part.
const LOCK=[[56,68,6],[143,68,6],[57,58,8],[142,58,8],[59,47,10],[140,47,10],[67,35,12],[133,36,12],[79,25,12],[93,19,12],[108,17,13],[122,24,12],[76,38,13],[93,32,13],[111,31,14],[126,39,12],[67,48,10],[84,44,12],[101,42,13],[118,46,11],[133,50,9]];
const test=(x,y,s,sp=1,v=0)=>`<path transform="translate(${x} ${y}) rotate(${v}) scale(${s*sp} ${s})" d="M-9-13C-12-3-10 4-5 9-4 3 1 0 9-2 11-7 10-11 8-15Z" fill="url(#LID)"/>`;
const har=id=>`<path d="M55 78c-3-12-3-26 2-37 6-14 24-22 44-22s37 8 42 21c5 11 5 26 2 38-5-2-5-10-7-19-9-10-69-10-77 0-2 9-2 17-6 19Z" fill="${H.har}"/>
<g fill="url(#k${id})">${LOCK.map(([x,y,R])=>`<circle cx="${x}" cy="${y}" r="${R}"/>`).join('')}</g>
${streck(LOCK.filter(a=>a[2]>9).map(([x,y,R])=>[x-R*.2,y-R*.25,R*1.15,-.7,R*.45,R*.13]),H.harl,.75)}
${[[64,54,.9,1,10],[135,55,.9,-1,-10],[75,51,1,1,5],[125,51.5,1,-1,-5],[113,49.5,1.05,-1,0],[90,49.5,1.1,1,0]].map(a=>test(...a)).join('').replace(/#LID/g,'#k'+id)}
${streck([[60,51,12,1.4,3,1.2],[71,48,14,1.25,3,1.3],[86,45.5,15,1.25,3,1.4]],H.harl,.8)}${streck([[139,52,13,-1.3,-3,1.2],[129,49.5,13,-1.2,-3,1.2],[117,46.5,14,-1.25,-3,1.3]],H.harm,.7)}`;
const blad=(x,y,v,s,f)=>`<path transform="translate(${x} ${y}) rotate(${v}) scale(${s})" d="M0 0C4-3.5 9-3.5 14 0 9 3.5 4 3.5 0 0Z" fill="${f}"/>`;
const krans=[[56,71,-125,.7],[55.5,64,-55,.75],[55.5,60,-118,.8],[57,53,-42,.8],[58,49,-100,.85],[61.5,43,-28,.8],[64.5,38.5,-78,.8]].map((a,i)=>blad(...a,i%2?'#76893f':'#94a758')).join('');

// The eye: o is how far it opens upward, n downward, dx and dy where it looks.
const oga=(s,id,{o=7.6,n=4.6,dx=0,dy=0,i=6.5,v=1})=>{const x=100+s*21,y=86,a=x-11.5,b=x+11.5,ya=y+(s<0?-.3:1),yb=y+(s<0?1:-.3),h=r(y-o*1.32),upp=`M${a} ${ya}C${x-7.5} ${h} ${x+7.5} ${h} ${b} ${yb}`,k=`o${id}${s<0?'v':'h'}`;
 return`<path d="${upp}C${x+9} ${r(h-7)} ${x-9} ${r(h-7)} ${a} ${ya}Z" fill="${H.sk}" opacity=".75"/><path d="M${x-9} ${r(y+n)}Q${x} ${r(y+n+5)} ${x+9} ${r(y+n)}Q${x} ${r(y+n+2.5)} ${x-9} ${r(y+n)}Z" fill="${H.sk}" opacity=".8"/>
<clipPath id="${k}"><path d="${upp}C${x+7} ${r(y+n*1.3)} ${x-7} ${r(y+n*1.3)} ${a} ${ya}Z"/></clipPath><g clip-path="url(#${k})"><path d="M${a-1} ${y-20}h25v36h-25Z" fill="${H.vit}"/><circle cx="${x+dx}" cy="${r(y-1.2+dy)}" r="${i}" fill="#4d3218"/><circle cx="${x+dx}" cy="${r(y+.4+dy)}" r="${r(i*.7)}" fill="#8b6433"/><circle cx="${x+dx}" cy="${r(y-1.2+dy)}" r="${r(i*.5)}" fill="#1c110a"/><path d="${upp}l0 2.6C${x+7.5} ${h+3.6} ${x-7.5} ${h+3.6} ${a} ${ya+2.6}Z" fill="#6b4a35" opacity=".3"/><circle cx="${r(x+dx-2.2)}" cy="${r(y-3.6+dy)}" r="${r(2*v)}" fill="#fff"/><circle cx="${r(x+dx+2.3)}" cy="${r(y+1.4+dy)}" r="${r(.9*v)}" fill="#fff" opacity=".7"/></g>
<path d="${upp}l${s>0?1.5:0}-1.2C${x+8} ${r(h-3)} ${x-8} ${r(h-3)} ${a-(s<0?1.5:0)} ${r(ya-1.2)}Z" fill="${H.mork}"/>`};
const blink=s=>{const x=100+s*21;return`<path d="M${x-12.5} 86c2-14 23-14 25 0-3 7-22 7-25 0Z"${HUD}/><path d="${drag(x,88.5,25,0,-5,1.5)}" fill="${H.mork}"/>`};
// The brow: its height at the nose, the middle and the temple.
const bryn=(s,a,m,t)=>{const x=p=>r(100+s*p);return`<path d="M${x(10.5)} ${a+1}C${x(12)} ${a-3} ${x(26)} ${m-4.5} ${x(36.5)} ${t}C${x(28)} ${m+.6} ${x(18)} ${r((a+m)/2+2.8)} ${x(12)} ${a+3}C${x(10.5)} ${a+3.5} ${x(10)} ${a+2.5} ${x(10.5)} ${a+1}Z" fill="${H.harm}" stroke="${H.harm}" stroke-width="1.6" stroke-linejoin="round"/>`};
const lapp=(d,o=1)=>`<path d="${d}" fill="${H.lapp}" opacity="${o}"/>`,glugg=d=>`<path d="${d}" fill="${H.mun}"/>`,tand=d=>`<path d="${d}" fill="#fffdf8"/>`;
const M={
lugn:{e:{},b:[70,66,72],m:`<path d="M84.5 121C92 128 108 128 115.5 121 113.5 129 109 133.5 100 133.5S86.5 129 84.5 121Z" fill="#cf9069"/><path d="${drag(100,119.7,37,0,-12.5,2)}" fill="#4a1a11"/><path d="${drag(100,128.8,15,0,-3.5,1.4)}" fill="#a9603f"/>`},
glad:{e:{o:7.2,n:3.4},b:[69,64.5,71],m:glugg('M82 119c11 5 25 5 36 0 0 11-7 18-18 18s-18-7-18-18Z')+tand('M84 120.5c10 4 22 4 32 0-1 3-2 5-3 6.5-8 2.5-18 2.5-26 0-1-1.5-2-3.5-3-6.5Z')},
stolt:{e:{o:6.6,n:2.4},b:[67,62,69],m:glugg('M79 117c13 5 29 5 42 0 1 14-8 23-21 23s-22-9-21-23Z')+tand('M81 118.5c12 4.5 26 4.5 38 0-.5 4-1.5 6-2.5 8-9 2.5-24 2.5-33 0-1-2-2-4-2.5-8Z')+lapp('M88 135c7-5 17-5 24 0-6 6-18 6-24 0Z')},
tanker:{e:{dx:4.3,dy:-2.3},b:[72,70,75],b2:[66,58,66],m:`<path d="M88.5 123.5C98 128 109 125 116.5 118 116 126 112 132.5 103 133 95 133.5 90 129.5 88.5 123.5Z" fill="#cf9069"/><path d="${drag(102.5,119.8,34,-.2,-10,2)}" fill="#4a1a11"/><path d="${drag(103.5,128.3,13,-.17,-3.2,1.4)}" fill="#a9603f"/>`},
aj:{e:{o:5,n:3,dy:.8},b:[65,67,77],m:glugg('M81 122c12-4 26-4 38 0 2 7 0 12-3 13-10 2-22 2-32 0-3-1-5-6-3-13Z')+tand('M83 123c11-3 23-3 34 0 1 5 0 9-2 10-10 1.5-20 1.5-30 0-2-1-3-5-2-10Z')+'<path d="M83 128c11 1 23 1 34 0M91.5 122v11.5M100 121.5V134M108.5 122v11.5" stroke="#c7a795" stroke-width="1.2" fill="none"/>'},
oj:{e:{o:10,n:5.5,i:5.9},b:[64,58.5,68],m:`<ellipse cx="100" cy="128.5" rx="12" ry="11" fill="#bd6f54"/><ellipse cx="100" cy="128.5" rx="9" ry="8.2" fill="${H.mun}"/>`+lapp('M94 133c4-3 8-3 12 0-3 4-9 4-12 0Z')},
wow:{e:{o:11,n:6,i:7,v:1.3},b:[62,55.5,66],m:glugg('M80 117c12 5 28 5 40 0 2 17-7 28-20 28s-22-11-20-28Z')+tand('M82 118.5c11 4.5 25 4.5 36 0-.3 3-.8 5-1.6 7-9 2.5-24 2.5-33 0-.8-2-1.2-4-1.4-7Z')+lapp('M87 138c7-7 19-7 26 0-6 8-20 8-26 0Z')}};
const min=(k,id)=>{const m=M[k]||M.lugn;return oga(-1,id,m.e)+oga(1,id,m.e)+`<g class="tf-blink">${blink(-1)+blink(1)}</g>`+bryn(-1,...m.b)+bryn(1,...(m.b2||m.b))+m.m};
export const stil='<style>.tf-blink{opacity:0;animation:tf-blink 5.2s linear infinite}@keyframes tf-blink{0%,95.9%{opacity:0}96%,98.4%{opacity:1}98.5%,100%{opacity:0}}.tf-huvud,.tf-huvud .tf-min{transform-box:view-box;transform-origin:100px 150px;animation:tf-vrid 7.4s ease-in-out infinite}.tf-huvud .tf-min{animation-name:tf-min}@keyframes tf-vrid{0%,14%,44%,58%,96%,100%{transform:none}20%,38%{transform:translateX(1.4px) rotate(2.2deg)}66%,88%{transform:translateX(-1.2px) rotate(-1.9deg)}}@keyframes tf-min{0%,14%,44%,58%,96%,100%{transform:none}20%,38%{transform:translateX(3.2px)}66%,88%{transform:translateX(-2.8px)}}@media(prefers-reduced-motion:reduce){.tf-blink,.tf-huvud,.tf-min{animation:none}}</style>';
const ton=(id,a,b,x2=1,y2=.5)=>`<linearGradient id="${id}" x2="${x2}" y2="${y2}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
export const MINER=Object.keys(M);
export function ansikte(k='lugn',px,{krans:kr=true}={}){const id=++nr;
 return`<svg viewBox="0 0 200 212"${px?` width="${px}" height="${r(px*1.06)}"`:''} aria-hidden="true" data-coach="${id}">${stil}<defs>${ton('h'+id,'#e8b58e','#d49b72',1,.3)}${ton('s'+id,'#65422c','#4b2f1f')}${ton('k'+id,'#73492f','#472c1c',.8,1)}<clipPath id="c${id}"><use href="#a${id}"/></clipPath></defs>${kropp}<g class="tf-huvud">${huvud(id)}${skagg(id)}${har(id)}${kr?krans+speglad(krans):''}<g class="tf-min">${mustasch}<g class="tf-ans">${min(k,id)}</g></g></g></svg>`}
// Changes the expression in place, so that the blink and the head stay as they are.
export function byt(rot,k){const s=rot?.closest?.('[data-coach]')||rot?.querySelector?.('[data-coach]');if(s)s.querySelector('.tf-ans').innerHTML=min(k,s.dataset.coach)}
