// Stockfish 19 lite in a Web Worker. All values are converted to White's point of view.
let w,ready,q=Promise.resolve(),cb=null,failed=false;
function boot(make){return new Promise((ok,no)=>{let W;try{W=make()}catch(e){return no(e)}const t=setTimeout(()=>{W.terminate();no(new Error('timeout'))},30000);W.onerror=e=>{clearTimeout(t);no(e)};W.onmessage=e=>{const l=String(e.data);if(l.startsWith('uciok')){clearTimeout(t);W.onmessage=e=>cb?.(String(e.data));ok(W)}};W.postMessage('uci')})}
// The engine sits next to the app. If it couldn't be fetched, it is tried again the next time it is needed.
export function init(){return ready??=boot(()=>new Worker('engine/stockfish-19-lite-single.js')).then(x=>{w=x;failed=false;return true}).catch(e=>{failed=true;ready=null;console.warn('engine',e);return false})}
export const isDead=()=>failed;
export function go(fen,{ms=300,depth,multi=1,elo}={}){const run=async()=>{if(!await init())return null;return new Promise(res=>{const L={},s=fen.split(' ')[1]=='w'?1:-1;const t=setTimeout(()=>w.postMessage('stop'),(ms||0)+6000);
 // With limited strength the engine ends with a line at a lower depth and a value of zero. The deepest one counts.
 cb=l=>{const m=l.match(/multipv (\d+) score (cp|mate) (-?\d+)(?!\d| (?:lower|upper)).* pv (.+)/);const dj=+(l.match(/ depth (\d+)/)||[])[1];if(m&&!(L[m[1]]?.dj>dj))L[m[1]]={dj,cp:m[2]=='cp'?s*m[3]:(m[3]>0?s:m[3]<0?-s:-s)*(10000-Math.abs(m[3])),mate:m[2]=='mate'?s*m[3]:null,pv:m[4].trim().split(' ')};
  if(l.startsWith('bestmove')){clearTimeout(t);cb=null;res({best:l.split(' ')[1],lines:Object.values(L)})}};
 w.postMessage('setoption name MultiPV value '+multi);w.postMessage('setoption name UCI_LimitStrength value '+!!elo);if(elo)w.postMessage('setoption name UCI_Elo value '+elo);
 w.postMessage('position fen '+fen);w.postMessage(depth?`go depth ${depth}`:'go movetime '+ms)})};return q=q.then(run,run)}
export const win=(cp,side='w')=>{const v=50+50*(2/(1+Math.exp(-.00368208*Math.max(-1500,Math.min(1500,cp))))-1);return side=='w'?v:100-v};
