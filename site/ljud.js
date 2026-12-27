// The board's sounds, made in the browser so nothing has to be downloaded. The voice is in rost.js.
import {S} from './lager.js';
let A=null;
export const ctx=()=>{if(!A){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;A=new C}if(A.state!='running')A.resume?.().catch?.(()=>{});return A};
// Safari counts the tap when the finger lifts. After a call or a locked screen the sound stands still until the next tap.
for(const h of['pointerup','touchend','click','keydown'])addEventListener(h,()=>{if(A?.state!='running')ctx()},{capture:true,passive:true});
/* ---------- the wood ---------- */
// Each sound is a piece of wood hitting another: a short strike and a few tones that die out in a few hundredths of a second.
// Length and pitch are measured against how chess apps sound (prov/ljud.mjs), but the sounds are our own.
const slump=f=>()=>(f=f*16807%2147483647)/2147483647*2-1;
// toner: [hertz, strength, how long it rings in ms]. knack: the strength of the strike, length in ms and how bright it is (0 to 1).
const TRA={
 bricka:{toner:[[262,.14,7.2],[432,.7,5.6],[566,.6,4.8],[668,.75,4.8],[812,.8,4],[946,1.25,4.4],[1078,.95,4],[1236,.8,3.6],[1430,.6,3.2],[1650,.35,2.4],[2050,.15,1.6]],knack:[.34,.8,.3]},
 hard:{toner:[[298,.25,10],[640,.7,6],[742,.6,6],[884,.75,6],[1012,1,6],[1176,.6,5],[1398,.6,5],[1730,.4,4],[2310,.38,3],[3600,.2,1.5]],knack:[.6,1,.7]},
 pjas:{toner:[[196,.5,14],[352,.5,12],[604,.55,10],[935,.5,9],[1168,.6,9],[1322,.8,9],[1466,.9,8],[1890,.5,6],[2620,.4,4],[4100,.25,2]],knack:[.5,1.4,.85]},
 glid:{toner:[[188,.7,16],[242,1,14],[410,.5,10],[610,.6,7],[748,.5,6]],knack:[.35,5,.25]}};
function sla(ut,sr,t0,namn,styrka,ton=1,fro=7){const T=TRA[namn],r=slump(fro),n0=Math.round(t0*sr),[ks,kl,kh]=T.knack;let y=0;
 for(let i=0;i<sr*.12&&n0+i<ut.length;i++){const t=i/sr,upp=Math.min(1,t/.0004);let v=0;for(const[f,a,ms]of T.toner)v+=a*Math.sin(2*Math.PI*f*ton*t+f)*Math.exp(-t*1000/ms);
  const b=r();y+=(b-y)*(.12+.8*kh);v=v*.3+y*ks*2.2*Math.exp(-t*1000/kl);ut[n0+i]+=v*upp*styrka}}
// [when in seconds, what, how hard, pitch, seed]
const SLAG={
 drag:[[0,'bricka',1,1,11]],
 hans:[[0,'bricka',.97,.965,11]],
 slag:[[0,'pjas',.62,1.06,3],[.0055,'pjas',.62,.93,5],[.0105,'pjas',.66,1.02,9],[.0155,'pjas',.5,.9,15],[.0205,'pjas',.66,1,13],[.037,'bricka',.15,.8,17],[.052,'pjas',.05,.85,18]],
 schack:[[0,'hard',.8,1,19],[.0056,'hard',.8,1.04,23]],
 rockad:[[0,'glid',.36,1.05,29],[.031,'glid',.17,1.25,31],[.05,'glid',.08,1.1,33],[.089,'bricka',1,.97,11]],
 matt:[[0,'hard',1,.9,41],[.0052,'hard',.8,.94,43],[.13,'pjas',.5,.7,47],[.24,'glid',.45,.8,53],[.31,'glid',.25,.85,59]],
 tryck:[[0,'bricka',.2,1.5,61]]};
// The whole sound as a row of numbers between -1 and 1. Pure math, so the test can measure it without a browser.
export function gor(namn,sr=44100){const S0=SLAG[namn];if(!S0)return null;const ut=new Float32Array(Math.round((S0.at(-1)[0]+.13)*sr));for(const[t,v,s,ton,fro]of S0)sla(ut,sr,t,v,s,ton,fro);
 const topp=ut.reduce((a,v)=>Math.max(a,Math.abs(v)),0),mal=Math.min(.9,{tryck:.18,slag:.72,schack:.82,matt:.85}[namn]||.9);for(let i=0;i<ut.length;i++)ut[i]*=mal/topp;return ut}
const klara={},buffert=n=>{if(klara[n])return klara[n];const d=gor(n,A.sampleRate);if(!d)return null;const b=A.createBuffer(1,d.length,A.sampleRate);b.copyToChannel(d,0);return klara[n]=b};

function ton(t,f,v,l,typ='sine'){const o=A.createOscillator(),g=A.createGain();o.type=typ;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+l);o.connect(g).connect(A.destination);o.start(t);o.stop(t+l+.02)}
const L={
 ratt:t=>{ton(t,659,.1,.16);ton(t+.09,988,.1,.26)},
 fel:t=>{ton(t,196,.14,.18,'triangle');ton(t+.1,165,.14,.24,'triangle')},
 klar:t=>{[523,659,784,1047].forEach((f,i)=>ton(t+i*.09,f,.1,.4))}};
export function spela(n){if(!S.ljud)return;lage();const c=ctx();if(!c||c.state!='running'&&!c.resume)return;try{if(L[n])return L[n](c.currentTime+.005);const b=buffert(n);if(!b)return;const s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start()}catch{}}
// Which sound a move has. hans: the opponent's move, a touch darker than yours.
export const draget=(m,hans)=>spela(m.san.includes('#')?'matt':m.san.includes('+')?'schack':m.captured?'slag':/O-O/.test(m.san)?'rockad':hans?'hans':'drag');
// The mute switch silences the board but not the voice. With the voice on both should be heard, with it off the switch should count and music may keep playing.
export const lage=()=>{try{const a=navigator.audioSession,vill=S.rost?'playback':'ambient';if(a&&a.type!=vill)a.type=vill}catch{}};
