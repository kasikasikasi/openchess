// The engine in its own thread, so that the app answers right away while it calculates. One position at a time, in the order they came. Same two functions as motor.mjs.
import {Worker,isMainThread,parentPort} from 'node:worker_threads';
let W=null,nr=0;const V=new Map;
function trad(){W=new Worker(new URL(import.meta.url));W.unref();W.on('message',({id,svar,fel})=>{const v=V.get(id);V.delete(id);if(!V.size)W?.unref();fel?v?.nej(new Error(fel)):v?.ja(svar)});W.on('error',e=>{for(const v of V.values())v.nej(e);V.clear();W=null})}
export const start=async()=>{W||trad()};
export async function ga(...a){await start();return new Promise((ja,nej)=>{V.set(++nr,{ja,nej});W.ref();W.postMessage({id:nr,a})})}
if(!isMainThread){const fs=await import('node:fs'),M=await import('./motor.mjs?trad'),modul=await WebAssembly.compile(fs.readFileSync(new URL('./sf.wasm',import.meta.url)));let ko=Promise.resolve();
 parentPort.on('message',({id,a})=>{ko=ko.then(async()=>{try{await M.start(modul);parentPort.postMessage({id,svar:await M.ga(...a)})}catch(e){parentPort.postMessage({id,fel:e.message})}})})}
