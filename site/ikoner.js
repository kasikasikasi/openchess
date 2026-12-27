// The icons. Filled, rounded and in one color with currentColor. Navigation is drawn at 24, the lesson icons at 48.
let nr=0;
const s=(d,w=2.6)=>`<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,p=(d,x='')=>`<path d="${d}" ${x}/>`,c=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`,g=(t,i)=>`<g transform="${t}">${i}</g>`;
// What sits in front cuts a clean edge out of what sits behind.
const bakom=(bak,fram,kant=3,ruta=48,form=fram)=>{const id='ik'+ ++nr;return`<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${ruta}" height="${ruta}"><path fill="#fff" d="M0 0h${ruta}v${ruta}H0Z"/><g style="color:#000" fill="#000" stroke="#000" stroke-width="${kant*2}" stroke-linejoin="round">${form}</g></mask><g mask="url(#${id})">${bak}</g>${fram}`};
const hal=(form,ut,ruta=24)=>{const id='ik'+ ++nr;return`<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${ruta}" height="${ruta}"><path fill="#fff" d="M0 0h${ruta}v${ruta}H0Z"/><g style="color:#000" fill="#000">${ut}</g></mask><g mask="url(#${id})">${form}</g>`};
const stjarna=(x,y,R,k=.5)=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?R*k:R;d+=(i?'L':'M')+(x+q*Math.cos(a)).toFixed(2)+' '+(y+q*Math.sin(a)).toFixed(2)}return`<path d="${d}Z" stroke="currentColor" stroke-width="${R*.22}" stroke-linejoin="round"/>`};
const varv=(n,f)=>Array.from({length:n},(_,i)=>f(i*360/n)).join('');

// The pieces as silhouettes. The origin is the middle of the base, up is negative y. About 30 high.
const fot=b=>`<rect x="${-b}" y="-5" width="${2*b}" height="5" rx="1.6"/>`,liv='<path d="M-6.8-6.4C-3.6-9.5-3.2-12-3.1-15h6.2C3.2-12 3.6-9.5 6.8-6.4Z"/>';
const PJ={
p:fot(9)+liv+'<rect x="-5.3" y="-17.3" width="10.6" height="2.8" rx="1.4"/>'+c(0,-21.5,5.2),
r:fot(9.5)+p('M-6.7-6.4l1-10h11.4l1 10ZM-8.8-27.5a.9.9 0 0 1 .9-.9h2.7a.9.9 0 0 1 .9.9v1.9h2.4v-1.9a.9.9 0 0 1 .9-.9h2a.9.9 0 0 1 .9.9v1.9h2.4v-1.9a.9.9 0 0 1 .9-.9h2.7a.9.9 0 0 1 .9.9v6.4l-2.3 2.9h-13l-2.3-2.9Z'),
n:fot(9.5)+p('M8-6.4H-6.7C-6.8-11.5-1.8-13-1.2-17-3-15.5-4.7-14.4-7-14-9.4-13.6-11-15.6-9.9-17.6L-6.3-23C-5.9-25.3-4.5-27-2.8-27.8L-2.3-31 1.3-28.2C8.2-26.5 9.9-17.5 8-6.4Z'),
b:fot(9)+liv+'<rect x="-5.3" y="-17.3" width="10.6" height="2.8" rx="1.4"/>'+p('M-4.3-18.5C-7.2-22.5-4.5-26.5 0-30.5 1.3-29.3 2.5-28.1 3.5-26.9L-.6-22.6 1-21 4.9-25C6.3-22.6 6-20.3 4.3-18.5Z'),
q:fot(9.5)+p('M-7-6.4L-10.8-21.5l5.2 5.3L-6.5-26l4.4 8.5L0-28l2.1 10.5L6.5-26l-.9 9.8 5.2-5.3L7-6.4Z','stroke="currentColor" stroke-width=".8" stroke-linejoin="round"')+c(-11.3,-23,1.7)+c(-6.7,-27.6,1.7)+c(0,-29.7,1.7)+c(6.7,-27.6,1.7)+c(11.3,-23,1.7),
k:fot(9.5)+p('M-6.8-6.4C-4-9.5-3.5-12-3.4-14.6h6.8C3.5-12 4-9.5 6.8-6.4Z')+'<rect x="-6" y="-16.9" width="12" height="2.8" rx="1.4"/>'+p('M-4.3-18.2L-7.7-25.2C-8.1-26-7.7-26.6-7-26.9-2.7-28.2 2.7-28.2 7-26.9 7.7-26.6 8.1-26 7.7-25.2L4.3-18.2ZM-1.5-36h3v2.8h2.9v2.9h-2.9v2.6h-3v-2.6h-2.9v-2.9h2.9Z','stroke="currentColor" stroke-width=".5" stroke-linejoin="round"')};
const pj=(t,x,y,k=1,v=0)=>g(`translate(${x} ${y}) rotate(${v}) scale(${k})`,PJ[t]);
const pil=(x1,y1,x2,y2,w=4,h=7)=>{const a=Math.atan2(y2-y1,x2-x1),q=o=>`${(x2+h*Math.cos(a+o)).toFixed(1)} ${(y2+h*Math.sin(a+o)).toFixed(1)}`;return s(`M${x1} ${y1}L${x2} ${y2}M${q(2.45)}L${x2} ${y2}L${q(-2.45)}`,w)};
const svagt=i=>`<g opacity=".45">${i}</g>`;
const SKOLD='M0-13C4-11 8-10 11-10V0C11 7 6 12 0 15-6 12-11 7-11 0V-10C-8-10-4-11 0-13Z';
const klinga=(x,y,v,k=1)=>g(`translate(${x} ${y}) rotate(${v}) scale(${k})`,p('M0-22L3.6-17V5h-7.2V-17Z','stroke="currentColor" stroke-width="1" stroke-linejoin="round"')+'<rect x="-8" y="6.5" width="16" height="4.2" rx="2.1"/><rect x="-2" y="11.5" width="4" height="7" rx="1"/>'+c(0,20.5,3.3));
const bladrad=(n,R,a0,a1,l)=>Array.from({length:n},(_,i)=>{const a=(a0+(a1-a0)*i/(n-1))*Math.PI/180,x=24+R*Math.cos(a),y=24+R*Math.sin(a),v=a*180/Math.PI+90;return[0,1].map(o=>g(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(v+(o?-38:32)).toFixed(0)})`,p(`M0 0C${l*.3}-${l*.32} ${l*.75}-${l*.3} ${l} 0 ${l*.75} ${l*.3} ${l*.3} ${l*.32} 0 0Z`))).join('')}).join('');
const lager=bladrad(6,17,97,238,10);
const klocka=(x,y,R)=>hal(c(x,y,R),s(`M${x} ${y-R*.5}V${y}L${x+R*.36} ${y+R*.26}`,R*.24),48);

const N={ // 24
lar:()=>p('M11 6.3C8.8 4.7 5.9 4.2 3 4.5a1.1 1.1 0 0 0-1 1.1v11.8c0 .7.5 1.1 1.2 1.1 2.8-.1 5.5.3 7.8 1.9ZM13 6.3c2.2-1.6 5.1-2.1 8-1.8a1.1 1.1 0 0 1 1 1.1v11.8c0 .7-.5 1.1-1.2 1.1-2.8-.1-5.5.3-7.8 1.9Z'),
spela:()=>{const e=v=>g(`translate(12 12) rotate(${v}) scale(.52)`,p('M0-22L3.4-17.5V5h-6.8v-22.5Z','stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"')+'<rect x="-7.5" y="6.5" width="15" height="4.4" rx="2.2"/><rect x="-2.1" y="11" width="4.2" height="7" rx="1"/>'+c(0,19.5,3.3));return bakom(e(45),e(-45),1.3,24)},
granska:()=>hal(c(10.5,10.5,8.2),stjarna(10.5,10.7,4.3))+s('M17.5 17.5l3.5 3.5',3.6),
kugge:()=>hal(c(12,12,7.4)+varv(8,v=>`<rect x="10" y="1.6" width="4" height="6" rx="1.3" transform="rotate(${v} 12 12)"/>`),c(12,12,3.2)),
bak:()=>s('M20 12H4.5M11 5.5L4.5 12l6.5 6.5',3),pil:()=>s('M4 12h15.5M13 5.5l6.5 6.5-6.5 6.5',3),stang:()=>s('M5.5 5.5l13 13M18.5 5.5l-13 13',3),
fram:()=>s('M9 4.5l7.5 7.5L9 19.5',3.2),bakat:()=>s('M15 4.5L7.5 12l7.5 7.5',3.2),
ner:()=>s('M12 4v15.5M5.5 13l6.5 6.5 6.5-6.5',3),upp:()=>s('M12 20V4.5M5.5 11L12 4.5l6.5 6.5',3),
lista:()=>[5.5,12,18.5].map(y=>c(4.5,y,1.9)+s(`M10 ${y}h10`,2.8)).join(''),
visa:()=>bakom(g('translate(8 21) scale(.68)',PJ.p),g('translate(-1 4.5)',p('M14.5 11.5c-.5-1.5.6-2.7 2-2.3l.5.2V4.2c0-1 .7-1.7 1.5-1.7s1.5.7 1.5 1.7v5.2l2 .6c1 .3 1.5 1.1 1.4 2.1l-.5 4.9c-.1 1.2-1 2-2.2 2h-2.3c-.8 0-1.5-.4-1.9-1.1Z')),1.2,24),
bast:()=>hal(c(12,12,10.2),stjarna(12,12.3,5.5)),
testa:()=>s('M12 21.300v-6.500c0-3.800-5.600-3.300-5.600-7.600V5M12 14.800c0-3.800 5.600-3.300 5.600-7.600V5',2.7)+s('M3.100 7.100l3.300-3.600 3.300 3.600M14.300 7.100l3.300-3.600 3.300 3.600',2.6),
omigen:()=>s('M5.2 7.5A8.3 8.3 0 1 1 3.8 13M4.5 3.2v5h5',2.9),
fraga:()=>p('M12 2.6C6.500 2.600 2.200 6.100 2.200 10.600c0 2.500 1.400 4.700 3.500 6.200-.1 1.500-.8 2.900-1.900 4 2.300-.1 4.400-.9 6-2.300.7.1 1.400.2 2.200.2 5.500 0 9.800-3.600 9.800-8.100S17.500 2.600 12 2.600Zm0 13.300a1.350 1.350 0 1 1 0-2.700 1.350 1.350 0 0 1 0 2.700Zm1.250-4.200h-2.300c-.1-1.900 2.200-2.100 2.200-3.500 0-.6-.5-1-1.200-1-.8 0-1.300.5-1.500 1.300l-2.200-.6c.4-1.800 1.800-2.900 3.800-2.900 2.100 0 3.600 1.200 3.600 3 0 2-2.300 2.300-2.400 3.700Z','fill-rule="evenodd"'),
tips:()=>p('M12 1.8a7.2 7.2 0 0 0-4.3 13c.8.6 1.2 1.3 1.3 2.2h6c.1-.9.5-1.6 1.3-2.2a7.2 7.2 0 0 0-4.3-13Z')+'<rect x="9" y="18.2" width="6" height="1.9" rx=".95"/><rect x="10" y="21" width="4" height="1.7" rx=".85"/>',
ljud_pa:()=>p('M3.5 8.5h3.3l4.6-4c.6-.5 1.4-.1 1.4.7v13.6c0 .8-.8 1.2-1.4.7l-4.6-4H3.5c-.8 0-1.5-.6-1.5-1.4V9.9c0-.8.7-1.4 1.5-1.4Z')+s('M16 9c1.6 1.7 1.6 4.3 0 6M18.8 6c3.3 3.3 3.3 8.7 0 12',2.3),
ljud_av:()=>p('M3.5 8.5h3.3l4.6-4c.6-.5 1.4-.1 1.4.7v13.6c0 .8-.8 1.2-1.4.7l-4.6-4H3.5c-.8 0-1.5-.6-1.5-1.4V9.9c0-.8.7-1.4 1.5-1.4Z')+s('M16.5 9.5l5 5M21.5 9.5l-5 5',2.3),
vand:()=>s('M7.5 20V4.5M3 9l4.5-4.5L12 9M16.5 4v15.5M12 15l4.5 4.5L21 15',2.7),
las:()=>s('M7.7 10.5V7.3a4.3 4.3 0 0 1 8.6 0v3.2',2.6)+hal('<rect x="4.2" y="10" width="15.6" height="11.5" rx="2.8"/>',c(12,14.8,1.6)+s('M12 15v2.8',1.7)),
klar:()=>s('M4.5 12.8l5 5L19.5 7',3.4),plus:()=>s('M12 4.5v15M4.5 12h15',3.3),
uppdatera:()=>s('M19.8 10.5A8 8 0 0 0 5.6 7.2L3.8 9M3.8 4.5V9h4.5M4.2 13.5a8 8 0 0 0 14.2 3.3l1.8-1.8M20.2 19.5V15h-4.5',2.6),
dela:()=>s('M7 12l10-5.8M7 12l10 5.8',2.2)+c(6,12,3.3)+c(17.8,5.7,3.3)+c(17.8,18.3,3.3),
klocka:()=>hal(c(12,12,10),s('M12 6.5V12l3.6 2.4',2.4)),
paus:()=>'<rect x="5" y="4" width="5" height="16" rx="1.6"/><rect x="14" y="4" width="5" height="16" rx="1.6"/>',
starta:()=>p('M7 4.8v14.4c0 1.2 1.3 1.9 2.3 1.3l11-7.2c.9-.6.9-2 0-2.6l-11-7.2c-1-.6-2.3.1-2.3 1.3Z')};

const L={ // 48
gaffel:()=>pj('n',24,45,.98)+pil(14,17,5.5,6,4,7.5)+pil(34,17,42.5,6,4,7.5),
bindning:()=>pil(2.5,31,11.5,31,3.8,6.5)+pj('n',23,43.5,.8)+pj('k',39,43.5,.84),
genomstick:()=>bakom(pj('k',11.5,44,.98)+pj('r',31,44,.9),s('M2 30h38',2.8)+p('M39.5 24l7.5 6L39.5 36Z','stroke="currentColor" stroke-width="1" stroke-linejoin="round"'),1.5),
avdrag:()=>pj('r',13,45,1)+pil(13,13,13,4,4,6.5)+pj('b',36.5,45,1)+s('M24 24h4.5M23 31.5h4.5M24 39h2',3),
matt:()=>pj('k',5,30.5,1.08,90)+s('M4 45h40',3.6)+s('M31 3l-2 14M39.5 3l-2 14M26 7h17M25 13h17',2.9),
kung_hot:()=>pj('k',18,45,1.15)+s('M38 10v16',5.4)+c(38,36,3.3),
kung_skydd:()=>bakom(pj('k',17,45,1.15),g('translate(33.5 31) scale(.95)',p(SKOLD)),2.6),
kung_flykt:()=>pj('k',14,45,1.12)+pil(28.5,25,44,25,4.6,8.5),
bonde_stjarna:()=>pj('p',18,44,1.15)+stjarna(35.5,15,8.2),
bonde_fram:()=>pj('p',18,44,1.15)+s('M31 22l6.5-6.5L44 22M31 33l6.5-6.5L44 33',4.2),
fribonde:()=>pj('p',24,46,.92)+pil(24,17.5,24,9,4.2,7)+s('M7 3.5h34',3.6)+svagt(s('M9 44V12M39 44V12',3)),
torn_linje:()=>pj('r',24,45,.95)+pil(24,14,24,4,4.2,7)+svagt(s('M9 44V5M39 44V5',3)),
torn_sjunde:()=>pj('r',24,34,.95)+pil(13,22,4,22,4,6.5)+pil(35,22,44,22,4,6.5)+s('M5 41.5h38',4),
dam_tidigt:()=>bakom(pj('q',19,43,1.2),klocka(35,34,10),2.2,48,c(35,34,10)),
springare_ruta:()=>pj('n',24.5,39,1)+s('M4.5 13V7a2.5 2.5 0 0 1 2.5-2.5h6M35 4.5h6A2.5 2.5 0 0 1 43.5 7v6M43.5 35v6a2.5 2.5 0 0 1-2.5 2.5h-6M13 43.5H7A2.5 2.5 0 0 1 4.5 41v-6',3.4),
lopare_diagonal:()=>pj('b',14,45,1.18)+pil(28,28,42.5,7,4.6,9.5),
byte:()=>pj('p',11.5,35.5,.84)+pj('n',36,35.5,.84)+pil(14,6.5,33,6.5,3.6,5.5)+pil(34,42,15,42,3.6,5.5),
vag:()=>p('M22.2 8h3.6v30h-3.6Z')+'<rect x="13" y="37.5" width="22" height="5.5" rx="2"/>'+c(24,7.5,3.6)+s('M8 13.5L40 10',3.4)+s('M8.5 14L4 26h9ZM39.5 10.5L35 22h9Z',2)+p('M2 26h13.5c0 4-3 6.5-6.75 6.5S2 30 2 26ZM32.75 22h13.5c0 4-3 6.5-6.75 6.5s-6.75-2.5-6.75-6.5Z'),
oga:()=>hal(p('M2.5 24C8 14.5 15.5 10 24 10s16 4.5 21.5 14C40 33.5 32.5 38 24 38S8 33.5 2.5 24Z','stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"'),c(24,24,10),48)+hal(c(24,24,6.5),c(26.5,21.5,2),48),
skold:()=>hal('<path d="M10.2 7.2C19 4 29 4 37.8 7.2 38.8 7.6 39.2 8.2 39.3 9.2 40.8 19 40.8 29 39.3 38.8 39.2 39.8 38.8 40.4 37.8 40.8 29 44 19 44 10.2 40.8 9.2 40.4 8.8 39.8 8.7 38.8 7.2 29 7.2 19 8.7 9.2 8.8 8.2 9.2 7.6 10.2 7.2Z"/>','<circle cx="24" cy="24" r="7"/>'+s('M24 9.5V17M24 31v7.5M14.5 12.5l4.5 5M33.5 12.5L29 17.5M14.5 35.5l4.5-5M33.5 35.5L29 30.5',2.6),48)+c(24,24,3.8),
svard:()=>klinga(24,23.5,42,1.02),
sikte:()=>s('M24 3.5v9M24 35.5v9M3.5 24h9M35.5 24h9',4)+`<circle cx="24" cy="24" r="14" fill="none" stroke="currentColor" stroke-width="4"/>`+c(24,24,4),
mitten:()=>[0,1,2,3].map(r=>[0,1,2,3].map(k=>{const m=(r==1||r==2)&&(k==1||k==2),i=`<rect x="${5+k*9.8}" y="${5+r*9.8}" width="8.6" height="8.6" rx="1.8"/>`;return m?i:svagt(i)}).join('')).join(''),
tempo:()=>hal(c(24,27.5,16.5),s('M24 18v9.5l6.5 4',3.8),48)+'<rect x="18.5" y="3" width="11" height="4.6" rx="2"/><rect x="22" y="6" width="4" height="6"/>'+s('M38.5 11.5l2.5 2.5',4),
falla:()=>`<path d="M10.6 8.8A19.5 19.5 0 1 0 37.4 8.8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>`+[-28,2,32,148,178,208].map(a=>g(`rotate(${a} 24 23)`,p('M42.5 18.5L33.5 23l9 4.5Z','stroke="currentColor" stroke-width="1" stroke-linejoin="round"'))).join('')+pj('p',24,35.5,.72),
karta:()=>hal(p('M4 11.5c0-.8.5-1.4 1.2-1.7L16 5.5v33L6.2 42.3C5.1 42.7 4 42 4 40.8ZM18 5.5l12 4.5v33l-12-4.5ZM32 10l9.8-3.9c1.1-.4 2.2.3 2.2 1.5v29.2c0 .8-.5 1.5-1.2 1.8L32 42.5Z'),[[8.5,34],[12.5,28.5],[21.5,26.5],[27,28]].map(a=>c(...a,1.7)).join('')+s('M35.5 16l5 5M40.5 16l-5 5',3),48),
dubbelbonde:()=>bakom(pj('p',30.5,34,1.05),pj('p',18,45,1.05),2.2),
isolerad:()=>pj('p',24,44,1.2)+s('M8 8v7M8 22v7M8 36v7M40 8v7M40 22v7M40 36v7',3.4),
opposition:()=>pj('k',11,42,1)+pj('k',37,42,1)+s('M24 7v5M24 18.5v5M24 30v5M24 41.5v.5',3.4),
kvadrat:()=>'<rect x="5" y="5" width="38" height="38" rx="3" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" pathLength="96" stroke-dasharray="4 4" stroke-dashoffset="-1.5"/>'+pj('p',17,38,.88)+pil(26.5,22.5,34.5,14,4,7.5),
tornstege:()=>s('M5 4.5v39M19 4.5v39M5 11.5h14M5 20h14M5 28.5h14M5 37h14',3.6)+pj('r',35,45,1.18),
repetition:()=>pj('p',24,31.5,.68)+s('M6 21A18.3 18.3 0 0 1 39.5 14M42 27A18.3 18.3 0 0 1 8.5 34.5',3.8)+s('M41 4.5V14.5H31M7 44V35.5H16',3.8),
prov:()=>lager+g('translate(48 0) scale(-1 1)',lager)+stjarna(24,22.5,8),
film:()=>hal('<rect x="3.5" y="7.5" width="41" height="33" rx="6"/>',p('M19.5 16.8v14.4c0 1.2 1.3 1.9 2.3 1.3l11-7.2c.9-.6.9-2 0-2.6l-11-7.2c-1-.6-2.3.1-2.3 1.3Z')+[13,20.7,28.3,36].map(y=>c(8.8,y-.5,0)).join(''),48)};
export const NAMN=Object.keys(N),LEKTION=Object.keys(L);
export const ik=(namn,px=24)=>{const f=N[namn]||L[namn],r=N[namn]?24:48;return`<svg class="ik" viewBox="0 0 ${r} ${r}" width="${px}" height="${px}" fill="currentColor" aria-hidden="true">${f?f():''}</svg>`};
// The piece letter in a move becomes a small figure: "Nb4" is drawn as a knight and b4. The letter stays, invisible, for anyone who copies or listens.
const FIG={N:'n',B:'b',R:'r',Q:'q',K:'k'};
export const figur=(html,farg)=>String(html).replace(/(^|[\s>….])([NBRQK])(?=[a-h]?[1-8]?x?[a-h][1-8](?!\w))/g,(_,f,b)=>`${f}<i class="fig${b=='Q'?' d':''}${farg=='w'?' v':farg=='b'?' s':''}"><u>${b}</u><svg viewBox="${b=='Q'?'-14.6 -35.5 29.2':'-12 -35.5 24'} 36" aria-hidden="true" fill="currentColor">${farg?`<g class="y">${PJ[FIG[b]]}</g><g class="i">${PJ[FIG[b]]}</g>`:PJ[FIG[b]]}</svg></i>`);
