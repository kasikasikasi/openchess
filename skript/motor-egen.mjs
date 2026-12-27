// A pool of Stockfish processes, one per core. The same engine as the app, or STOCKFISH=/usr/games/stockfish for speed when content is built.
import {spawn} from 'child_process';import {createRequire} from 'module';import os from 'os';
const egen=process.env.STOCKFISH,js=egen?null:createRequire(import.meta.url).resolve('stockfish/bin/stockfish-19-lite-single.js');
function motor(){const p=egen?spawn(egen):spawn(process.execPath,[js]);let rest='',rad=()=>{};p.stdout.on('data',d=>{const L=(rest+d).split('\n');rest=L.pop();L.forEach(l=>rad(l.trim()))});
 return{p,go:(fen,depth,multi)=>new Promise(r=>{const L={};rad=l=>{const m=l.match(/ depth (\d+) .*multipv (\d+) score (cp|mate) (-?\d+)(?!\d| (?:lower|upper)).* pv (.+)/);if(m)L[m[2]]={u:m[5].split(' ')[0],cp:m[3]=='mate'?(m[4]>0?9999:-9999):+m[4],mate:m[3]=='mate'?+m[4]:null,d:+m[1],pv:m[5].split(' ')};if(l.startsWith('bestmove'))r(Object.values(L))};p.stdin.write(`ucinewgame\nsetoption name MultiPV value ${multi}\nposition fen ${fen}\ngo depth ${depth}\n`)})}}
const lediga=[],ko=[];let antal=0;const max=+process.env.MOTORER||os.cpus().length;
const nasta=()=>{while(ko.length&&(lediga.length||antal<max)){const m=lediga.pop()||(antal++,motor()),j=ko.shift();m.go(...j.a).then(r=>{lediga.push(m);j.r(r);nasta()})}};
// [{u, cp (for the side to move), mate, pv}], best first
export const analys=(fen,depth=12,multi=5)=>new Promise(r=>{ko.push({a:[fen,depth,multi],r});nasta()});
export const stang=()=>lediga.forEach(m=>m.p.kill());
