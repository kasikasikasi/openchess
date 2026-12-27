// The small card for each game in the list, worked out with the same rules as the review. Raise KORTVERSION when the rules change: then all of them are redone, without the engine.
import {bygg,avgorande} from '../site/bedom.js';
// DJUP for the whole game, then DJUPARE on the positions that decide the grades. NODER is the cap per position, about eight seconds.
export const DJUP=14,LINJER=2,DJUPARE=20,NODER=3e6,KORTVERSION=4;
// p is what /api/parti/<id> returns. bok is the opening names (tolkaNamn), or null.
export function kort(p,bok=null){if(!p?.drag?.length||p.drag.length<2)return null;
 const g=bygg({fen0:p.fen0,drag:p.drag,varden:p.varden,rating:{w:p.vit?.rating,b:p.svart?.rating},me:p.me,bok,resultat:p.vann=='w'?'1-0':p.vann=='b'?'0-1':'1/2-1/2',slut:p.hur,klockor:p.klockor,facit:p.facit});
 return{precision:g.precision,antal:g.antal,partirating:g.partirating,oppning:g.oppning,berattelse:g.berattelse,fel:g.vanor||null,djup:avgorande(g).slice(0,60)}}

// What the player has done most often in the latest games, and the lesson that trains exactly that. Says nothing if it doesn't keep coming back.
const TAL=['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
const OM={hanger:['one of your pieces was left where it could be taken for free','Check what your opponent can take before you let go of the piece.','hanga'],
 faller:['your opponent won something right after your move','Ask yourself what your opponent will answer before you move.','svaret'],
 slappermatt:['you let in a mate','Look at your opponent\'s checks before you move.','schackar'],
 missmatt:['you had a mate and missed it','Is the king out in the open? Look at the checks first.','matt'],
 missat:['there was something to take, and you missed it','Checks, captures, threats. In that order, every time.','ordningen'],
 svar_gaffel:['you walked right into a fork','Check if one piece can hit two of yours.','gaffel'],
 svar_dubbelhot:['you got two pieces attacked at once','Never leave two unguarded.','dubbelhot'],
 svar_bindning:['one of your pieces got stuck in front of your king or queen','Watch that line.','bindning'],
 svar_hot:['there was a threat you didn\'t see','What does your opponent want? Ask yourself that after every move.','hot']};
export const LEKTION={hanger:'losa-pjaser',faller:'sakerhetskoll',slappermatt:'svara-hot',missmatt:'matt-i-tva',missat:'schack-slag-hot',svar_gaffel:'gaffel',svar_dubbelhot:'losa-pjaser',svar_bindning:'bindning',svar_hot:'hans-hot'};
export function tips(P){const K=P.filter(p=>p.me&&p.kort?.fel).slice(0,10);if(K.length<5)return null;
 const S=Object.keys(OM).map(k=>[k,K.filter(p=>p.kort.fel[k]).length]).sort((a,b)=>b[1]-a[1])[0];if(!S||S[1]<3)return null;
 const[k,n]=S,[vad,rad]=OM[k];return{text:`In ${TAL[n]} of your last ${TAL[K.length]} games, ${vad}. ${rad}`,lektion:LEKTION[k]||null}}
