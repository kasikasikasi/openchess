// Ask the coach. The engine decides what is true about the board, Claude puts it into words. If Claude wants to say something about a move that hasn't been worked out yet, the engine tries it first.
import Anthropic from '@anthropic-ai/sdk';
import {betaTool} from '@anthropic-ai/sdk/helpers/beta/json-schema';
import {Chess} from '../site/chess.js';
// What the app calls each grade.
const MARKE={briljant:'Brilliant',stark:'Great',klurig:'Tricky',bast:'Best',utmarkt:'Excellent',bra:'Good',bok:'Book',tvingat:'Forced',slarvigt:'Inaccuracy',misstag:'Mistake',miss:'Miss',blunder:'Blunder'};
const varde=v=>v.mate!=null?(v.mate==0?'checkmate':`${v.mate>0?'White':'Black'} mates in ${Math.abs(v.mate)}`):`${v.cp>0?'+':''}${(v.cp/100).toFixed(1)}`;
// The engine's line as moves, with the score from White's side.
const rad=(fen,v)=>{const c=new Chess(fen),L=[];for(const u of v.pv||[])try{L.push(c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san)}catch{break}return`${varde(v)}: ${L.slice(0,6).join(' ')||'the game is over'}`};
const spela=(c,d)=>{const t=String(d).trim();if(/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(t))return c.move({from:t.slice(0,2),to:t.slice(2,4),promotion:t[4]});return c.move(t)};
const ROLL=`You are the coach in a chess app: a Roman centurion who is warm, straight and a little dry. The person you are talking to is a beginner, looking at one move from one of their own games.

Answer in English, the way people talk, with contractions and no dashes, in three short sentences at most. The text is read aloud and has to fit in a speech bubble on a phone, so no formatting and no lists. Say "you" to the player and "your opponent" about the other side. Write moves with English letters: N knight, B bishop, R rook, Q queen, K king. Write "the knight on c3", never "the c3 knight": the app draws arrows from those words.

The engine's numbers are the truth and are counted from White's side, plus is good for White. Everything you say about where a move leads has to be in the facts or come from the tool prova. If the question is about a move or an idea that isn't in the facts, try it with prova first. Explain why with what happens on the board, not with numbers. If you don't know, say so.`;
const kort=(t,n)=>String(t||'').slice(0,n);
export function fakta(x){const du=x.farg==x.me,vem=du?'the player':'the opponent',visa=(fen,V)=>(V||[]).slice(0,3).map(v=>'  '+rad(fen,v)).join('\n');new Chess(x.fore);new Chess(x.fen);
 return`The player is ${x.me=='w'?'White':'Black'}. Move ${x.nr|0}: ${vem} played ${kort(x.san,12)}. The app's grade: ${MARKE[x.marke]||kort(x.marke,20)}.
The last moves, this one included: ${(x.drag||[]).slice(-13).map(s=>kort(s,12)).join(' ')}
Before the move: ${x.fore}
The engine's best lines before the move:
${visa(x.fore,x.innan)}
After the move: ${x.fen}
The engine's best lines after the move:
${visa(x.fen,x.efter)}
What the coach has already said about the move: ${kort(x.text,600)}${x.bast?`\nThe best move was ${kort(x.bast,12)}. ${kort(x.bastText,400)}`:''}`}
let modellen=null;
// The newest big model on your account, unless you picked one yourself with CLAUDE_MODEL.
const vilken=async c=>{if(modellen)return modellen;const L=(await c.models.list({limit:100})).data.map(m=>m.id);return modellen=L.find(id=>/^claude-opus-/.test(id))||L[0]};
export async function fraga(x,{nyckel,modell,bas,motor}){if(!x.fraga||!x.fore||!x.fen)throw new Error('the question is empty');const c=new Anthropic({...(nyckel?{apiKey:nyckel}:{}),...(bas?{baseURL:bas}:{}),timeout:60000});
 const prova=betaTool({name:'prova',description:"Plays one or more moves on the board and has the engine work out the position afterwards. Use it before you say anything about a move that isn't in the facts.",
  inputSchema:{type:'object',properties:{fran:{type:'string',enum:['fore','efter'],description:'fore: the position before the move in the game. efter: the position after it.'},drag:{type:'array',items:{type:'string'},description:'The moves in order, for example ["Nf3","d5"] or ["g1f3","d7d5"].'}},required:['fran','drag'],additionalProperties:false},
  run:async({fran,drag})=>{const b=new Chess(fran=='fore'?x.fore:x.fen);for(const d of drag.slice(0,8))try{spela(b,d)}catch{return`${d} can't be played. Possible moves: ${b.moves().join(' ')}`}
   if(b.isCheckmate())return'That is checkmate.';if(b.isGameOver())return'The game is over, a draw.';const V=await motor(b.fen());return`The position: ${b.fen()}\n${V.map(v=>rad(b.fen(),v)).join('\n')}`}});
 const samtal=(x.samtal||[]).slice(-6).flatMap(q=>[{role:'user',content:kort(q.f,300)},{role:'assistant',content:kort(q.s,1500)}]),forst=`<facts>\n${fakta(x)}\n</facts>\n\n`,M=[...samtal,{role:'user',content:kort(x.fraga,300)}];M[0]={...M[0],content:forst+M[0].content};
 const svar=await c.beta.messages.toolRunner({model:modell||await vilken(c),max_tokens:16000,system:ROLL,output_config:{effort:'medium'},tools:[prova],messages:M,max_iterations:6,thread:false,betas:['server-side-fallback-2026-07-01'],fallbacks:'default'});
 if(svar.stop_reason=='refusal')return"I can't answer that one. Ask me about the move instead.";
 const t=svar.content.filter(b=>b.type=='text').map(b=>b.text).join(' ').replace(/[*_#`]+/g,'').replace(/\s+/g,' ').trim();if(!t)throw new Error('empty answer: '+svar.stop_reason);return t}
// What went wrong, so that something can be done about it.
export function felet(e){if(e instanceof Anthropic.AuthenticationError)return"That Claude key doesn't work. Change it in Settings.";if(e instanceof Anthropic.PermissionDeniedError)return"Your key isn't allowed to use that model.";if(e instanceof Anthropic.RateLimitError)return'Too many questions at once. Give it a minute.';if(e instanceof Anthropic.BadRequestError)return/credit/i.test(e.message)?'Your Claude account is out of credit.':"Claude didn't get the question. Try other words.";if(e instanceof Anthropic.APIConnectionError)return"I can't reach Claude. Check your connection.";if(e instanceof Anthropic.APIError)return"Claude isn't answering right now. Try again in a bit.";return"I couldn't get an answer. Try again."}
