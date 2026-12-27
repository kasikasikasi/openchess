// Loads the course and starts lessons, tests and repetition.
import {S,spara,attRepetera,aterkom,idag} from './lager.js';
import {spelaSteg,slutkort} from './lektion.js';
import {AVSNITT,SEKTION} from './avsnitt.js';export {AVSNITT};
let K=null;
// ?dbg&kurs=hot,kung tries only those sections.
const Q=new URLSearchParams(location.search),LISTA=Q.has('dbg')&&Q.get('kurs')?.split(',')||AVSNITT;
export const kursen=()=>K??=Promise.all(LISTA.map(a=>import(`./kurs/${a}.js`).then(({default:a})=>({...a,farg:SEKTION[a.sektion]||a.farg})))).catch(e=>{K=null;throw e});
export const alla=async()=>(await kursen()).flatMap(a=>a.lektioner.map(l=>({...l,avsnitt:a})));
// om: the test showed that the lesson did not stick, so it opens again.
export const klar=id=>S.kurs[id]?!!S.kurs[id].n&&!S.kurs[id].om:!!S.done[id];
export const GODKANT=.7,provKlar=id=>{const p=S.prov[id];return!!p&&p.b/p.av>=GODKANT};
// Next on the path: the first lesson that is not done, or the section's test when the lessons are done.
export async function nasta(){for(const a of await kursen()){for(const l of a.lektioner)if(!klar(l.id))return{typ:'lektion',id:l.id,l,a,href:'#lektion-'+l.id};if(a.prov&&!provKlar(a.id))return{typ:'prov',id:a.id,a,href:'#prov-'+a.id}}return null}
const medPlats=(id,steg)=>steg.map((s,i)=>({...s,l:id,i}));
export async function lektion(el,id){const L=(await alla()).find(l=>l.id==id);if(!L){location.hash='lar';return}
 return spelaSteg(el,{titel:L.namn,ut:'#lar',steg:medPlats(L.id,L.steg),ingang:L.in,klar:async(r,o)=>{const f=S.kurs[id]||{n:0,b:0};S.kurs[id]={n:f.n+1,b:Math.max(f.b||0,r.ratt),av:r.av,t:idag()};S.done[id]=S.done[id]||1;const sitter=L.steg.map((s,i)=>i).filter(i=>L.steg[i].t=='drag'&&!r.missade.includes(i));if(sitter.length)aterkom(id,sitter.at(-1));if(S.days.at(-1)!=idag())S.days.push(idag());spara();slutkort(o,{rubrik:'Lesson complete',kort:true,ratt:r.ratt,av:r.av,regel:L.regel,ut:'#lar'})}})}
const lista=n=>n.length<3?n.join(' and '):n.slice(0,-1).join(', ')+', and '+n.at(-1);
// The test: the theme is never told. Below seven out of ten, only the lessons it was about open again.
export async function prov(el,id){const a=(await kursen()).find(a=>a.id==id);if(!a?.prov){location.hash='lar';return}
 return spelaSteg(el,{titel:'Test',ut:'#lar',steg:medPlats('prov-'+a.id,a.prov.steg),ingang:a.prov.in||'All mixed up. Play the best move in each position.',blind:true,klar:async(r,o)=>{const f=S.prov[id];if(!f||r.ratt>=f.b)S.prov[id]={b:r.ratt,av:r.av,t:idag()};const ok=r.ratt/r.av>=GODKANT;let om=[];if(!ok){const L=(await alla());om=[...new Set(r.missade.map(i=>a.prov.steg[i].ur).filter(Boolean))].map(u=>L.find(l=>l.id==u)).filter(Boolean);for(const l of om)S.kurs[l.id]={...(S.kurs[l.id]||{n:1,b:0,av:l.steg.length,t:idag()}),om:true}}spara();
  slutkort(o,{rubrik:ok?'Test passed':'Not quite yet',ratt:r.ratt,av:r.av,regel:ok?a.prov.regel:`You need ${Math.ceil(r.av*GODKANT)} of ${r.av}. ${om.length?`Do ${lista(om.slice(0,3).map(l=>l.namn))} one more time.`:'Try again after a rest.'}`,ut:'#lar'})}})}
/* ---------- today's practice: five positions. Two that are due again, two from different sections, one where the answer is usually no. ---------- */
const blanda=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
export const passKlart=()=>S.pass==idag();
export const harPass=async()=>attRepetera().length>0||(await alla()).some(l=>klar(l.id));
async function pass(){const L=await alla(),A=await kursen(),dags=[];for(const r of attRepetera()){const k=r.l.startsWith('prov-')?A.find(a=>'prov-'+a.id==r.l)?.prov:L.find(l=>l.id==r.l),s=k?.steg[r.i];if(s)dags.push({...s,l:r.l,i:r.i,a:r.l});else S.rep.splice(S.rep.indexOf(r),1)}
 const rep=new Set(S.rep.map(r=>r.l+'/'+r.i)),kand=blanda(L.filter(l=>klar(l.id)).flatMap(l=>l.steg.map((s,i)=>({...s,l:l.id,i,a:l.avsnitt.id})).filter(s=>s.i>2&&(s.t=='drag'||s.t=='finns')&&!rep.has(s.l+'/'+s.i))));
 const ur=(f,n)=>{const v=[];for(const s of kand)if(v.length<n&&f(s)&&!v.some(x=>x.a==s.a))v.push(s);v.forEach(s=>kand.splice(kand.indexOf(s),1));return v},nej=ur(s=>s.t=='finns'&&!s.ja,1),tva=ur(s=>s.t=='drag',2),V=[...dags.slice(0,5-nej.length-tva.length),...nej,...tva];
 while(V.length<5&&kand.length)V.push(kand.shift());const ut=[];let kvar=blanda(V);while(kvar.length){const k=kvar.findIndex(s=>s.l!=ut.at(-1)?.l);ut.push(...kvar.splice(Math.max(0,k),1))}return ut}
export async function repetera(el){const steg=await pass();if(!steg.length){location.hash='lar';return}
 return spelaSteg(el,{titel:"Today's practice",ut:'#lar',steg,blind:true,ingang:steg.length==1?'One position. Take the time you need.':"You don't get to know what it's about. Look at everything before you move.",klar:async(r,o)=>{S.pass=idag();if(S.days.at(-1)!=idag())S.days.push(idag());spara();slutkort(o,{rubrik:'Practice complete',ratt:r.ratt,av:r.av,ut:'#lar'})}})}
export async function stallningar(el){const m=await import('./stallningar.js');return m.visa(el)}
