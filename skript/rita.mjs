// node skript/rita.mjs "<fen>" [depth]: the board as text, what the engine thinks and what is undefended.
import {Chess} from '../site/chess.js';import {sv,mv} from '../site/board.js';import {analys,stang} from './motor.mjs';
const [fen,djup='16']=process.argv.slice(2),c=new Chess(fen);
export const text=c=>c.ascii();
console.log(c.ascii()+`\n  ${c.turn()=='w'?'WHITE':'BLACK'} to move${c.isCheck()?', check':''}`);
const san=pv=>{const d=new Chess(fen);return pv.slice(0,8).map(u=>sv(d.move(mv(u)).san)).join(' ')};
if(!c.isGameOver())for(const l of await analys(fen,+djup,5))console.log(`${l.u}  ${l.mate!=null?'mate '+l.mate:(l.cp/100).toFixed(2)}  ${san(l.pv)}`);
const los=[];for(const r of c.board())for(const p of r)if(p&&p.type!='k'){const m=p.color=='w'?'b':'w';if(!c.isAttacked(p.square,p.color)&&true)los.push(`${p.color=='w'?'white':'black'} ${p.type.toUpperCase()}${p.square}${c.isAttacked(p.square,m)?' (attacked)':''}`)}
console.log('undefended: '+los.join(', '));stang();
