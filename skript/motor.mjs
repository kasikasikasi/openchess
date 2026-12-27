// The engine for the content check. STOCKFISH=<path> uses your own Stockfish, one per core, and that is much faster. Otherwise the same engine as the app, in one thread.
// The answer is [{u, cp (for the side to move), mate, pv}], best first.
import {ga} from '../server/motor-trad.mjs';
const egen=process.env.STOCKFISH?await import('./motor-egen.mjs'):null;
export const analys=egen?.analys||(async(fen,depth=12,multi=5)=>{const s=fen.split(' ')[1]=='w'?1:-1;return(await ga(fen,depth,multi)).map(x=>({u:x.pv[0],cp:s*x.cp,mate:x.mate==null?null:s*x.mate,d:depth,pv:x.pv}))});
export const stang=egen?.stang||(()=>{});
