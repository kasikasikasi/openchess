// A game becomes one short row for the profile. Same function on the server (new games) and in skript/bygg-historik.mjs (all the old ones). Pure code, no DOM.
import {WEBB} from './agare.js';
export const FALT=['id','t','f','r','hur','min','mot','namn','tc','bas','o','n','s','kvar','p','q','k'];
// t: seconds since 1970. f: the player's color. r: 1 win, .5 draw, 0 loss. o: the opening as chess.com writes it. n: number of moves (full ones). s: average seconds per own move. kvar: seconds left at the end.
// p, q: the player's and the opponent's accuracy. k: count per grade for the player, only those that occur.
const TEXT=pgn=>pgn.slice(pgn.indexOf('\n\n')).replace(/\{[^}]*\}/g,'');
export const oppningsspar=pgn=>{const s=pgn.match(/\[ECOUrl "[^"]*\/openings\/([^"?]+)"/)?.[1];if(!s)return(pgn.match(/\[Opening "([^"?]+)"/)?.[1]||'').replace(/[:,]/g,'');try{return decodeURIComponent(s).replaceAll('-',' ')}catch{return s.replaceAll('-',' ')}};
export function rad(p,kort){const me=p.me;if(!me||!p.pgn)return null;const jag=me=='w'?p.vit:p.svart,han=me=='w'?p.svart:p.vit,t=TEXT(p.pgn),nr=[...t.matchAll(/(\d+)\.(?!\.)/g)].at(-1)?.[1],b=String(p.bas||'').match(/^(\d+)(?:\+(\d+))?$/),kl=[...p.pgn.matchAll(/\[%clk (\d+):(\d+):([\d.]+)\]/g)].map(m=>+m[1]*3600+ +m[2]*60+ +m[3]).filter((_,i)=>i%2==(me=='w'?0:1));
 let s=null,kvar=null;if(b&&kl.length){kvar=Math.round(kl.at(-1));s=Math.max(0,Math.round(10*(+b[1]+(+b[2]||0)*kl.length-kl.at(-1))/kl.length)/10)}
 const fac=p.facit,pr=x=>x==null?null:Math.round(x*10)/10,k=kort?.antal?.[me]&&Object.fromEntries(Object.entries(kort.antal[me]).filter(([,n])=>n));
 return[p.id,Math.round(p.slutade/1000),me,p.vann?p.vann==me?1:0:.5,p.hur||'',jag.rating||null,han.rating||null,han.namn,p.tc,p.bas,oppningsspar(p.pgn),+nr||0,s,kvar,pr(kort?.precision?.[me]??fac?.[me]),pr(kort?.precision?.[me=='w'?'b':'w']??fac?.[me=='w'?'b':'w']),k||null]}
export const objekt=r=>Object.fromEntries(FALT.map((f,i)=>[f,r[i]]));
// Fetches everything: the old ones in a file, the new ones from the server. The same game counts once.
export async function historik(){const[a,b]=await Promise.all([fetch('historik.json').then(r=>r.ok?r.json():null).catch(()=>null),WEBB?import('./webb.js').then(m=>m.historik()).catch(e=>(console.warn('stats',e.message),null)):fetch('/api/historik').then(r=>r.ok&&/json/.test(r.headers.get('content-type')||'')?r.json():null).catch(()=>null)]),m=new Map;for(const r of[...(a?.rader||[]),...(b?.rader||[])]){const f=m.get(r[0]);m.set(r[0],f?r.map((x,i)=>x??f[i]):r)}return Object.assign([...m.values()].map(objekt).sort((x,y)=>x.t-y.t),{brast:!b})}
