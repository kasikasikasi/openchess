// The coach points at what he is talking about. The text gives the squares and pieces, the board decides what aims at what.
// peka(text, fen, jag, {dolj}) -> {pilar, rutor}: arrows and squares. A yellow arrow is your piece, a red one is your opponent's. dolj: the move that must not be given away.
import {Chess} from './chess.js';
const TYP={knight:'n',bishop:'b',rook:'r',queen:'q',king:'k',pawn:'p'},SAN={N:'n',B:'b',R:'r',Q:'q',K:'k'};
const ORD=/(?:(your opponent's|the opponent's|your|white's|white|black's|black)\s+(?:own\s+)?)?\b((?:knight|bishop|rook|queen|king|pawn)s?)(?![a-z])|(?<![a-z0-9])([NBRQK])?[a-h]?x?([a-h][1-8])(?![a-z0-9])/gi;
const VAKT=/guard|protect|defend|support|cover|\bholds?\b|holding|help|\bbacks\b(?! (?:to|off|down|away|out))|\bback(?:ed|ing)?(?: it)? up\b/i;
// sist: [from, to] for the move just made. The piece is already there, so the arrow is drawn the way it went, not back.
// fraga: a question may only mark the squares it names, never draw arrows, because the arrow could be the answer. utom: squares that must not be given away.
export function peka(text,fen,jag,{dolj,fraga,utom,sist}={}){if(!text||!fen)return{pilar:[],rutor:[]};let c;try{c=new Chess(fen)}catch{return{pilar:[],rutor:[]}}
 const K={};for(const p of c.board().flat())if(p)K[p.square]=p;const alla=Object.values(K),andra=jag=='w'?'b':'w',ser=(a,b)=>K[a]&&a!=b&&c.attackers(b,K[a].color).includes(a);
 // The pawn goes straight ahead but takes diagonally.
 const gar=(a,b)=>{const p=K[a];if(!p||K[b]&&K[b].color==p.color)return false;if(p.type!='p')return ser(a,b);if(K[b])return ser(a,b);const d=p.color=='w'?1:-1,n=(+b[1]-+a[1])*d;return a[0]==b[0]&&(n==1||n==2&&a[1]==(p.color=='w'?'2':'7')&&!K[a[0]+(+a[1]+d)])};
 const pilar=[],rutor=[],rad=(a,b)=>{const m=sist&&a==sist[1]&&b==sist[0]?b+a:a+b;if(m==dolj?.slice(0,4)||pilar.some(p=>p.startsWith(m)))return;pilar.push(m+(K[a].color==jag?'':'!'))},ruta=s=>rutor.includes(s)||rutor.push(s);
 for(const mening of text.replace(/<[^>]+>/g,'').split(/(?<=[.!?:])\s+/)){const O=[];
  for(const m of mening.matchAll(ORD)){if(m[4]){const f=O.at(-1),mellan=f?mening.slice(f.slut,m.index):'';
     // "the knight on g4" is one and the same piece
     if(f&&!f.s&&/^\s*(on|at|in)\s*$/.test(mellan)&&(!K[m[4]]||K[m[4]].type==f.t)){f.s=m[4];f.slut=m.index+m[0].length;continue}
     O.push({s:m[4],t:m[3]?SAN[m[3].toUpperCase()]:null,san:!!m[3]&&m[3]==m[3].toUpperCase(),slut:m.index+m[0].length});continue}
   const v=(m[1]||'').toLowerCase(),farg=v=='your'?jag:/^white/.test(v)?'w':/^black/.test(v)?'b':v?andra:null,t=TYP[Object.keys(TYP).find(k=>m[2].toLowerCase().startsWith(k))];O.push({t,farg,flera:/s$/i.test(m[2]),slut:m.index+m[0].length})}
  const klara=new Set,R=O.filter(o=>o.s);if(fraga){R.forEach(o=>ruta(o.s));continue}
  // a piece without a square: the only one that reaches the square named after it
  O.forEach((o,i)=>{if(o.s&&!o.san||o.flera)return;const mal=o.san?[o]:O.slice(i+1).filter(x=>x.s);const nasta=O.slice(i+1).findIndex(x=>!x.s&&!x.flera),L=o.san?mal:nasta<0?mal:O.slice(i+1,i+1+nasta).filter(x=>x.s);let traff=false;
   for(const x of L){const F=alla.filter(p=>p.type==o.t&&(!o.farg||p.color==o.farg)&&(ser(p.square,x.s)||gar(p.square,x.s))&&!(K[x.s]&&K[x.s].color==p.color&&!VAKT.test(mening)));if(F.length==1){rad(F[0].square,x.s);klara.add(x);traff=true;o.fran=F[0].square}}
   if(!traff&&!o.s&&o.farg){const F=alla.filter(p=>p.type==o.t&&p.color==o.farg);if(F.length==1)o.ensam=F[0].square}});
  // two squares in the same sentence where one aims at the other
  for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i].s,b=R[j].s,ok=(x,y)=>K[x]&&(ser(x,y)||gar(x,y))&&(!K[y]||K[y].color!=K[x].color||VAKT.test(mening));if(ok(a,b)){rad(a,b);klara.add(R[i]);klara.add(R[j])}else if(ok(b,a)){rad(b,a);klara.add(R[i]);klara.add(R[j])}}
  // "White's king" without a square: if the sentence has a piece attacking it the arrow is drawn, otherwise it is marked
  for(const o of O)if(o.ensam){const h=R.find(x=>K[x.s]&&K[x.s].color!=o.farg&&ser(x.s,o.ensam));if(h){rad(h.s,o.ensam);klara.add(h)}else ruta(o.ensam)}
  for(const o of R)if(!klara.has(o))ruta(o.s)}
 if(utom){const u=new Set(utom);return{pilar:pilar.filter(p=>!u.has(p.slice(0,2))&&!u.has(p.slice(2,4))).slice(0,5),rutor:rutor.filter(r=>!u.has(r)).slice(0,6)}}
 const med=new Set(pilar.flatMap(p=>[p.slice(0,2),p.slice(2,4)]));return{pilar:pilar.slice(0,5),rutor:rutor.filter(r=>!med.has(r)).slice(0,6)}}
