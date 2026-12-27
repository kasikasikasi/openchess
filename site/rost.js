// The coach's voice is the centurion. The lessons are recorded in advance (rost/centurion/<key>.mp3), the rest is read by the server, otherwise by the phone's own voice.
import {S,plats} from './lager.js';
export {tal,nyckel} from './tal.js';import {tal,nyckel} from './tal.js';
let index=null;const hamtaIndex=()=>index??=fetch('rost/centurion/index.json').then(r=>r.ok?r.json():[]).then(a=>new Set(a)).catch(()=>new Set);
const el=new Audio;el.preload='auto';let nu=0,upplast=false;
// Safari on the phone only lets sound through that starts in a tap, and counts the tap when the finger lifts, not when it goes down.
// So a tenth of a second of silence is played in the same player on the first tap. After that it may play at any time.
const TYST=()=>URL.createObjectURL(new Blob([Uint8Array.from('RIFF\x44\x03\0\0WAVEfmt \x10\0\0\0\x01\0\x01\0\x40\x1f\0\0\x40\x1f\0\0\x01\0\x08\0data\x20\x03\0\0'+'\x80'.repeat(800),c=>c.charCodeAt())],{type:'audio/wav'}));
const lasUpp=()=>{if(upplast)return;upplast=true;if(el.paused){el.src=TYST();el.play().catch(e=>{if(e.name=='NotAllowedError')upplast=false})}};
for(const h of['pointerup','touchend','click','keydown'])addEventListener(h,lasUpp,{capture:true,passive:true});
export function tyst(){nu++;try{el.pause();speechSynthesis?.cancel()}catch{}}
const lagrad=new Map;
// The file is fetched whole and played from memory: Safari on the phone may otherwise refuse sound from a server that does not send it in pieces.
const blobb=r=>r.blob().then(b=>URL.createObjectURL(b.type.startsWith('audio/')?b:new Blob([b],{type:'audio/mpeg'})));
const ut=k=>{if(lagrad.size<80)return;for(const [q,v] of lagrad){if(q==k)continue;lagrad.delete(q);v.then(u=>u&&u!=el.src&&URL.revokeObjectURL(u));if(lagrad.size<60)break}};
async function kalla(t){const k=nyckel(t);if(lagrad.has(k))return lagrad.get(k);const fil=(await hamtaIndex()).has(k);if(lagrad.has(k))return lagrad.get(k);if(!fil&&(!plats.server||plats.rost===false))return null;ut(k);const p=fil?fetch(`rost/centurion/${k}.mp3`).then(r=>r.ok?blobb(r):null).catch(()=>null):fetch('/api/rost',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({t:tal(t)})}).then(async r=>{if(r.status==501)plats.rost=false;return r.ok?blobb(r):null}).catch(()=>null);lagrad.set(k,p);const u=await p;if(!u)lagrad.delete(k);return u}
// Fetches the voice in advance so it starts right away.
export const forbered=(...t)=>{if(S.rost)t.filter(Boolean).forEach(x=>kalla(x))};
let egen=null;const egenRost=()=>egen??=globalThis.speechSynthesis?.getVoices().filter(v=>/^en[-_](US|GB)/i.test(v.lang)).sort((a,b)=>/premium|enhanced|daniel|alex|aaron/i.test(b.name)-/premium|enhanced|daniel|alex|aaron/i.test(a.name))[0]||null;
export async function saga(t){tyst();if(!S.rost||!t)return;const id=nu,u=await kalla(t);if(id!=nu)return;
 if(u){el.src=u;return new Promise(r=>{el.onended=()=>r(true);el.onerror=()=>r(false);el.onpause=()=>r(false);el.play().catch(()=>r(false))})}
 if(!globalThis.speechSynthesis||!upplast)return false;const s=new SpeechSynthesisUtterance(tal(t));s.lang='en-US';const v=egenRost();if(v)s.voice=v;s.rate=1.05;return new Promise(r=>{s.onend=()=>r(true);s.onerror=()=>r(false);speechSynthesis.speak(s)})}
