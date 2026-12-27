import {fabrik} from './sf.js';
let M=null,cb=null;
export async function start(modul){if(M)return M;const o={listener:l=>cb?.(String(l)),instantiateWasm:(imp,ok)=>{WebAssembly.instantiate(modul,imp).then(i=>ok(i,modul));return{}}};M=await fabrik(o);return M}
const kor=c=>M.ccall('command',null,['string'],[c],{async:/^go\b/.test(c)});
export async function ga(fen,depth,multi=2,noder=0){const L={},s=fen.split(' ')[1]=='w'?1:-1;cb=l=>{const m=l.match(/multipv (\d+) score (cp|mate) (-?\d+)(?!\d| (?:lower|upper)).* pv (.+)/);if(m)L[m[1]]={cp:m[2]=='cp'?s*m[3]:(m[3]>0?s:m[3]<0?-s:-s)*(10000-Math.abs(m[3])),mate:m[2]=='mate'?s*m[3]:null,pv:m[4].trim().split(' ')}};
 kor('setoption name MultiPV value '+multi);kor('position fen '+fen);await kor('go depth '+depth+(noder?' nodes '+noder:''));cb=null;return Object.values(L)}
