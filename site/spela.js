// The Play tab and the game. The engine moves, code says what is happening. The figures and their styles are in motstandare.js.
import {Chess} from './chess.js';import {S,spara,idag,plats,VAN} from './lager.js';import {scen,topp,esc} from './scen.js';import {AGARE} from './agare.js';import {mv,sv,piece} from './brade.js';
import {ansikte} from './coach.js';import {ik,figur as pjas} from './ikoner.js';import {spela as lat,draget} from './ljud.js';import {varfor,prata} from './varfor.js';import {hot,motsvar,motdrag,sort,jagform} from './tanke.js';import * as E from './engine.js';
import {ROM,SPARTA} from './pjaser.js';import {FIGURER,figur,bild,bytMin,stildrag} from './motstandare.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),wait=ms=>new Promise(r=>setTimeout(r,ms)),en=a=>a[Math.random()*a.length|0];
const kugge=`<a class="kn" href="#installningar" aria-label="Settings">${ik('kugge',24)}</a>`;
let css=null;const stilmall=()=>css??=new Promise(r=>{const l=document.createElement('link');l.rel='stylesheet';l.href='spela.css';l.onload=l.onerror=()=>r();document.head.append(l)});
let avatar=null;const minBild=px=>avatar?avatar(px):esc((S.cc||'K')[0].toUpperCase());
const forst=()=>Promise.all([stilmall(),!VAN&&import('./avatar.js').then(m=>{avatar=m.avatar},()=>{})]);
const jag=()=>S.cc||VAN||AGARE.cc;

/* ---------- pick an opponent ---------- */
export async function spela(el){await forst();const v=S.val??={},G=S.live;let rort=false;
 // Anyone who picked a strength in the old picker gets the closest figure.
 if(!v.mot)v.mot=v.niva?[...FIGURER].sort((a,b)=>Math.abs(a.niva-v.niva)-Math.abs(b.niva-v.niva))[0].id:'coach';
 const prat=()=>{const f=figur(v.mot),g=G&&!rort&&figur(G.mot);if(G&&!rort)return`<p>${g?`The game against the ${g.namn} is waiting`:"We've got a game going"}${G.h.length>1?`, move&nbsp;${Math.ceil((G.h.length+1)/2)}`:''}.</p>`;return f?`<div class="rub"><b>${f.namn}</b></div><p>${f.stil}</p>`:'<p>I play at your level and talk along the way.</p>'};
 const farg=v.farg||'w',val=(k,n,p)=>`<button data-c="${k}" class="${farg==k?'vald':''}" aria-pressed="${farg==k}" aria-label="${n}">${p}</button>`;
 const farger=`<div class="sp-farg" role="group" aria-label="Your color">${val('w','White',piece('k','w'))}${val('r','Random',`<span class="halv">${piece('k','w')}${piece('k','b')}</span>`)}${val('b','Black',piece('k','b'))}</div>`;
 el.innerHTML=`${topp({titel:'Play',jag:true,hoger:kugge})}<div class="sp${G?' igang':''}">
 <button class="sp-k sp-coach" data-m="coach"><span class="huvud">${ansikte('glad')}</span><span class="bubbla" aria-live="polite"></span><span class="namn"><b>Coach</b><i>${S.play}</i></span></button>
 <div class="sp-rutnat">${FIGURER.map(f=>`<button class="sp-k sp-fig" data-m="${f.id}">${v.slagen?.[f.id]?`<span class="slagen" title="Beaten">${ik('prov',22)}</span>`:''}<span class="fig">${bild(f.id,f.min)}</span><span class="namn"><b>${f.namn}</b><i>${f.niva}</i></span></button>`).join('')}</div>
 <label class="reg"><b>Stop me at big mistakes</b><input type="checkbox" ${S.coach?'checked':''}></label></div>
 <div class="sp-fot">${G?`<div>${farger}<button class="gra" id="ny">New game</button></div><div><a class="gron" href="#parti">Continue</a></div>`:`<div>${farger}<button class="gron" id="ny">Play</button></div>`}</div>`;
 const q=s=>el.querySelector(s),alla=s=>el.querySelectorAll(s);
 const visa=()=>{alla('[data-m]').forEach(b=>{const pa=b.dataset.m==v.mot;b.classList.toggle('vald',pa);b.setAttribute('aria-pressed',pa)});const b=q('.sp-coach .bubbla');b.innerHTML=prat();if(rort){b.classList.remove('in');void b.offsetWidth;b.classList.add('in')}};visa();
 alla('[data-m]').forEach(b=>b.onclick=()=>{rort=true;const f=v.mot!=b.dataset.m;v.mot=b.dataset.m;delete v.niva;spara();lat('tryck');visa();if(f)bytMin(b,b.dataset.m=='coach'?'glad':'stolt');alla('.sp-fig').forEach(x=>x!=b&&bytMin(x,figur(x.dataset.m).min))});
 alla('[data-c]').forEach(b=>b.onclick=()=>{v.farg=b.dataset.c;spara();lat('tryck');alla('[data-c]').forEach(x=>{x.classList.toggle('vald',x==b);x.setAttribute('aria-pressed',x==b)})});
 q('input').onchange=e=>{S.coach=e.target.checked;spara()};
 q('#ny').onclick=()=>{const f=v.farg||'w',m=figur(v.mot);S.live={who:m?1:0,mot:v.mot,name:m?m.namn:'Coach',lvl:m?m.niva:S.play,me:f=='r'?en(['w','b']):f,h:[],tb:0,said:''};spara();location.hash='parti'}}

// The game is saved where the review finds it: on the server when there is one, otherwise in the phone.
async function arkivera(G,c,res){const R=res=='Remi'?'1/2-1/2':(res=='Vinst')==(G.me=='w')?'1-0':'0-1',namn=S.cc||'Me',mot=`${G.name||'Coach'} (${G.lvl})`,d=new Date;
 if(plats.server)try{const p=new Chess;for(const u of G.h)p.move(mv(u));const h={Event:'Think First',White:G.me=='w'?namn:mot,Black:G.me=='w'?mot:namn,Result:R,UTCDate:d.toISOString().slice(0,10).replaceAll('-','.'),UTCTime:d.toISOString().slice(11,19),[G.me=='w'?'WhiteElo':'BlackElo']:String(S.play),[G.me=='w'?'BlackElo':'WhiteElo']:String(G.lvl)};for(const k in h)p.setHeader(k,h[k]);const r=await fetch('/api/lagg',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({pgn:p.pgn()})}),j=await r.json();if(j.id)return j.id}catch(e){console.warn('arkiv',e)}
 S.games.push({name:mot,opp:mot,me:G.me,d:idag(),res,h:G.h,who:G.who,lvl:G.lvl});if(S.games.length>30)S.games.splice(0,S.games.length-30);spara();return'g'+(S.games.length-1)}


/* ---------- what has been captured, in the same order as chess.com: pawns first, the queen last ---------- */
const VARDE={p:1,n:3,b:3,r:5,q:9,k:0};
// The captured pieces are only shapes: light for Rome, dark with a light edge for Sparta, so they can be read at 20 px.
const mini=(t,f)=>{const d=((f=='w'?ROM:SPARTA)[t].match(/<\w+ class="[pb]"[^>]*>/g)||[]).join('').replace(/class="."/g,'');return`<svg viewBox="4 1 37 40" aria-hidden="true">${f=='w'?'':`<g class="kant" stroke-linejoin="round">${d}</g>`}<g class="${f=='w'?'lj':'mo'}">${d}</g></svg>`};
const tagna=(c,farg)=>{const x={p:0,n:0,b:0,r:0,q:0},mot=farg=='w'?'b':'w';for(const m of c.history({verbose:true}))if(m.captured&&m.color==farg)x[m.captured]++;const over=c.board().flat().reduce((s,p)=>s+(p?(p.color==farg?1:-1)*VARDE[p.type]:0),0);
 return`<span>${Object.entries(x).filter(a=>a[1]).map(([t,n])=>`<u class="${t}">${`<i>${mini(t,mot)}</i>`.repeat(n)}</u>`).join('')}</span>${over>0?`<b>+${over}</b>`:''}`};
const vem=(namn,tal)=>`<span><b>${esc(namn)}</b><i>(${tal})</i></span><span class="tagna tom"></span>`;
const konfetti=()=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return'';const F=['#6fae4c','#d3a067','#e9d545','#c9563c','#f4eee0','#5a86b8'];return`<div class="konf" aria-hidden="true">${Array.from({length:44},(_,k)=>{const v=k%2?1:-1;return`<i style="--s:${v*(50+Math.random()*14)}px;--x:${(v*(6+Math.random()*78)).toFixed()}px;--y:${(-30-Math.random()*92).toFixed()}px;--r:${(Math.random()*900-450).toFixed()}deg;--d:${(.12+Math.random()*.22).toFixed(2)}s;background:${F[k%6]};${k%3?'':'border-radius:50%'}"></i>`}).join('')}</div>`};

/* ---------- the game ---------- */
export async function parti(el){const G=S.live;if(!G){location.hash='spela';return}await forst();
 const fig=figur(G.mot),namn=fig?fig.namn:'Coach',o=scen(el,{titel:'',bak:'#spela'}),c=new Chess,mot=G.me=='w'?'b':'w';let las=true,dod=false,fore=null,varv=0,ledtrad=0,titt=null,nu={},dragen=false,sagtVid=-9,forra='';o.flip=G.me=='b';for(const u of G.h)c.move(mv(u));
 o.q('.scen').classList.add('pa');
 o.q('.prat').innerHTML=`<div class="huvud">${bild(G.mot||'coach',fig?fig.min:'glad')}</div><div class="bubbla tyst"></div><div class="namn">${vem(namn,G.lvl)}</div>`;
 o.under(`<div class="jag"><span class="bild">${minBild(42)}</span><div class="namn">${vem(jag(),S.play)}</div></div>`);
 // The bubble. The coach is read aloud, the figures have no voice of their own and are silent.
 const mien=k=>{const h=o.q('.huvud');if(h.dataset.min!=k){bytMin(h,k);h.dataset.min=k}};
 const sag=x=>{o.coach(fig?{...x,saga:false}:x);if(fig)bytMin(o.q('.huvud'),x.min||fig.min)},tystna=()=>{o.q('.bubbla').classList.add('tyst');mien(fig.min)};
 const replik=(sort,x={})=>{const L=[].concat(fig[sort]),t=L.length>1?en(L.filter(t=>t!=forra)):L[0];forra=t;sagtVid=c.history().length;sag({min:fig.min,text:t,...x})};
 const sist=()=>{const h=c.history({verbose:true}).at(-1);return h?[h.from,h.to]:null},spar=()=>{G.h=c.history({verbose:true}).map(m=>m.lan);spara()};
 // Everything drawn on the board goes through satt(), so you always get back to the game after looking back.
 const satt=(x={})=>{nu=x;if(titt!=null){titt=null;raden()}o.satt(c.fen(),x);lyft()};
 const ljud=(m,direkt,hans)=>direkt?draget(m):setTimeout(()=>dod||draget(m,hans),85);
 const raden=()=>{const h=c.history(),t=o.q('.topp h1'),vid=titt??h.length-1;t.className=h.length?'':'ny';t.innerHTML=h.length?`<div class="dragrad" id="dr">${h.map((s,i)=>`${i%2?'':`<i>${i/2+1}.</i>`}<b data-i="${i}" class="${i==vid?'pa':''}">${pjas(sv(s),i%2)}</b>`).join('')}</div>`:'New game';const d=o.q('#dr'),b=d?.querySelector('.pa');if(b)d.scrollLeft=titt==null?d.scrollWidth:b.offsetLeft-d.offsetLeft-d.clientWidth/2;d?.classList.toggle('rullad',d.scrollLeft>4);
  for(const[r,f]of[['.prat',mot],['.jag',G.me]]){const e=o.q(r+' .tagna');e.innerHTML=tagna(c,f);e.classList.toggle('tom',!e.querySelector('u,b'))}};
 // Tap a move in the row: the board shows the position. Tap the board: back.
 o.q('.topp h1').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i;if(i>=c.history().length-1)return satt(nu);titt=i;const x=new Chess;let m;for(const u of c.history({verbose:true}).slice(0,i+1))m=x.move(mv(u.lan));o.satt(x.fen(),{last:[m.from,m.to],onTap:()=>satt(nu)});lyft();lat('tryck');raden()};
 const knappar=()=>o.knappar([{ikon:'omigen',namn:'Undo',av:las||c.history().length<2,gor:()=>{if(las)return;varv++;c.undo();c.undo();G.tb++;spar();ledtrad=0;fig?tystna():sag({text:'Try something else.',saga:false});min()}},{ikon:'tips',namn:'Hint',av:las,gor:tips},{ikon:'stang',namn:'Resign',av:c.isGameOver(),gor:geupp}]);
 const min=(x={})=>{if(dod)return;las=false;satt({can:G.me,last:sist(),...x});raden();knappar();fore=E.go(c.fen(),{depth:12,multi:2})};
 let saker=0;function geupp(b){if(Date.now()-saker>3000){saker=Date.now();b.lastChild.textContent='Sure?';setTimeout(()=>{if(!dod&&b.isConnected)b.lastChild.textContent='Resign'},3000);return}slut('Förlust','uppgivet')}

 // The feel in the hand: the piece lifts when you touch it, the square under the finger lights up.
 const lyft=()=>{const b=o.b;if(!b?.pcs)return;const s=b.sel;for(const q of b.pcs)q.e?.classList?.toggle('lyft',q.s==s)};
 const bw=o.q('.bw');let over=null;const ruta=e=>{const b=o.b,s=b?.dr?.on&&b.at?.(e)||null;if(s==over)return;if(over)b?.sq?.[over]?.classList.remove('over');over=s;if(s)b.sq?.[s]?.classList.add('over')};
 bw.addEventListener('pointerdown',()=>{dragen=false;lyft()});bw.addEventListener('pointermove',ruta);bw.addEventListener('pointerup',()=>{dragen=!!o.b?.dr?.on},true);bw.addEventListener('pointerup',()=>{if(over)o.b?.sq?.[over]?.classList.remove('over');over=null;lyft()});bw.addEventListener('click',lyft);

 // The hint comes in three steps: the question, the piece, the move.
 async function tips(){if(las)return;const f=c.fen(),v=++varv;ledtrad++;const r=await fore;if(v!=varv||dod)return;const u=r?.lines[0]?.pv[0];if(!u)return;if(ledtrad==1){const h=await hot(f);if(v!=varv||dod||c.fen()!=f)return;if(h.t){satt({can:G.me,last:sist(),pilar:h.a});sag({min:'tanker',rub:'Hint',text:h.t+' Can you fix it?'});return}const m=new Chess(f).move(mv(u));sag({min:'tanker',rub:'Hint',text:m.captured?'Check everything you can take. One of them is good.':/\+/.test(m.san)?'Look at your checks.':'Quiet right now. Which of your pieces is worst off?'})}
  else if(ledtrad==2){satt({can:G.me,last:sist(),rutor:[u.slice(0,2)]});sag({min:'tanker',rub:'Hint',text:`Pick the one on ${u.slice(0,2)}. Where should it go?`})}
  else{satt({can:G.me,last:sist(),pilar:[u.slice(0,4)+'+']});const m=new Chess(f).move(mv(u));sag({min:'lugn',k:'bast',vems:G.me,rub:`${sv(m.san)} is best`,text:prata(varfor(f,u,innan(-1)))||'Then everything holds together.'})}}

 function slutet(){if(!c.isGameOver())return false;const m=c.isCheckmate();slut(m?(c.turn()==G.me?'Förlust':'Vinst'):'Remi',m?'matt':c.isStalemate()?'patt':c.isThreefoldRepetition()?'upprepning':c.isInsufficientMaterial()?'material':'femtio');return true}
 async function slut(res,hur){las=true;varv++;spar();satt({last:sist()});raden();const langt=G.h.length>9,fore0=S.play,vann=res=='Vinst';if(!G.who&&langt)S.play=clamp(S.play+(vann?(G.tb>2?25:60):res=='Remi'?10:-40),400,2300);if(fig&&vann){const v=S.val??={};(v.slagen??={})[fig.id]=(v.slagen[fig.id]||0)+1}S.live=null;if(S.days.at(-1)!=idag())S.days.push(idag());spara();o.q('.jag .namn i').textContent=`(${S.play})`;
  const granska=async()=>{o.q('.slutkort')?.remove();o.knappar([],{namn:'Review',av:true});location.hash='genomgang-'+await arkivera(G,c,res)},ny=()=>location.hash='spela';
  if(fig)sag({min:vann?'aj':res=='Remi'?'lugn':'stolt',text:vann?fig.forlust:res=='Remi'?fig.remi:fig.vinst});
  else sag({min:vann?'stolt':res=='Remi'?'lugn':'glad',rub:vann?'You won':res=='Remi'?(hur=='patt'?'Stalemate, draw':'Draw'):hur=='matt'?'Checkmate':'I won',text:!langt?'That was quick. One more?':vann?`Nice. Next time I'll play around ${S.play}.`:res=='Remi'?'A draw. Want to see if you could have won?':`Next time I'll play around ${S.play}. But look at what happened first.`});
  o.knappar([{ikon:'plus',namn:'New',gor:ny}],langt?{namn:'Review',ikon:'granska',gor:granska}:null);
  await wait(hur=='uppgivet'?450:1100);if(dod)return;lat(vann?'klar':'tryck');const n=Math.ceil(G.h.length/2),skillnad=S.play-fore0,d=document.createElement('div');d.className='slutkort klar';
  d.innerHTML=`<div class="kort" role="dialog" aria-label="Game over"><button class="kn x" aria-label="Close">${ik('stang',22)}</button>${vann?konfetti():''}<div class="krans">${bild(G.mot||'coach',fig?(vann?'aj':res=='Remi'?'lugn':'stolt'):vann?'stolt':'glad')}</div><h2>${vann?'You won':res=='Remi'?'Draw':'You lost'}</h2><p class="res">${{matt:`Mate on move ${n}`,uppgivet:'You resigned',patt:'Stalemate, no legal move',upprepning:'Same position three times',material:'Nobody can mate',femtio:'Fifty moves without a capture'}[hur]}</p>${skillnad?`<p class="niva">Your level <b>${fore0}</b><i class="${skillnad<0?'ner':''}">${skillnad>0?'+':'−'}${Math.abs(skillnad)}</i></p>`:fig?`<p class="regel">${vann?fig.forlust:res=='Remi'?fig.remi:fig.vinst}</p>`:''}<button class="gron bred" id="vidare">${langt?'Review':'New game'}</button>${langt?'<a class="kn2" href="#spela">New game</a>':''}</div>`;
  o.q('.scen').append(d);d.querySelector('#vidare').onclick=langt?granska:ny;const bort=()=>d.remove();d.querySelector('.x').onclick=bort;d.onclick=e=>e.target==d&&bort();
  // The number counts its way to the new level.
  const b=d.querySelector('.niva b');if(b){await wait(650);const t0=performance.now(),steg=t=>{const k=Math.min(1,(t-t0)/600);b.textContent=Math.round(fore0+skillnad*(1-(1-k)**3));if(k<1&&b.isConnected)requestAnimationFrame(steg)};requestAnimationFrame(steg)}}
 const rakna=(h)=>{G.said=h;spara()};

 const innan=n=>{const x=c.history({verbose:true}).at(n);return{sist:x?.lan,sistslag:!!x?.captured}},FRAGOR=['What am I threatening now?',"Do you see what I'm after?",'Look at it. What do I want now?','Where am I headed?'];
 async function hans(kommentar){las=true;o.vems=G.me=='w'?'b':'w';knappar();const f=c.fen(),t0=Date.now(),mitt=c.history({verbose:true}).at(-1),u=await(fig||G.lvl>=1450?stildrag(f,fig?.id||'hoplit',G.lvl):motdrag(f,G.lvl));if(dod)return;await wait(Math.max(0,480+(fig?Math.random()*420:60)-(Date.now()-t0)));if(dod)return;const m=c.move(mv(u));ljud(m,false,true);spar();ledtrad=0;if(c.isGameOver()){satt({last:sist()});return slutet()}
  min();const id=++varv,g=c.fen();
  if(fig){// Something short now and then: when a piece is lost, taken or the king is in check. Otherwise they are silent.
   const n=c.history().length,tyst=n-sagtVid<5,stor=x=>x&&VARDE[x]>=3,byte=m.captured&&mitt?.captured&&m.to==mitt.to;
   if(kommentar)sag({...kommentar,min:'oj',text:''}),sagtVid=n;else if(!tyst&&stor(mitt?.captured)&&!byte)replik('tapp',{min:'aj'});else if(!tyst&&stor(m.captured)&&(!byte||fig.id=='centurion'))replik('slag',{min:'glad'});else if(c.isCheck()&&n-sagtVid>2)replik('schack',{min:'strang'});else tystna();return}
  const h=await hot(g);if(dod||varv!=id||c.fen()!=g)return;
  if(kommentar)sag(kommentar);else if(c.isCheck())sag({min:'lugn',rub:sv(m.san),text:'Check! Take, block or move the king.'});else if(h.t&&!G.fragat){G.fragat=4;sag({min:'tanker',rub:sv(m.san),text:FRAGOR[c.history().length%FRAGOR.length]})}else{G.fragat=Math.max(0,(G.fragat||0)-1);const v=varfor(f,u,{sist:mitt?.lan,sistslag:!!mitt?.captured}).split(/(?<=\.) /)[0];sag({min:'lugn',rub:sv(m.san),text:v?jagform(prata(v)):'',saga:false,tyst:false})}rakna('')}
 o.onDrag=async u=>{if(las)return;las=true;varv++;o.vems=G.me;const f=c.fen(),p=fore,m=c.move(mv(u));ljud(m,dragen);satt({last:sist()});raden();knappar();if(c.isGameOver()){spar();return slutet()}
  const[b,a]=[await p,await E.go(c.fen(),{depth:12})];if(dod)return;let k=null;if(b?.lines[0]&&a?.lines[0]){const B=b.lines[0],A=a.lines[0],w0=E.win(B.cp,G.me),tapp=w0-E.win(A.cp,G.me),s=S.skill.sakerhet??={r:S.rating??1000,n:0};s.r=clamp(Math.round(s.r+(tapp>16?-14:1)),400,2300);s.n++;
   if(tapp>=16&&w0>12){const t=sort(f,m,A,B,c.history().length);S.errs[t]=(S.errs[t]||0)+1;spara();
    if(S.coach&&w0>25){const kl=tapp>28?'blunder':'misstag',svar=new Chess(c.fen()).move(mv(A.pv[0]));lat('fel');satt({last:sist(),badge:{s:m.to,k:kl}});sag({min:fig?'strang':'oj',k:kl,rub:`${sv(m.san)}, wait a second`,text:fig?fig.stopp:'Look at my checks and captures. What do I do now?'});
     o.knappar([{ikon:'visa',namn:'Show',gor:()=>{satt({last:sist(),pilar:[A.pv[0].slice(0,4)+'!'],badge:{s:m.to,k:kl}});sag({min:fig?'strang':'aj',vems:G.me=='w'?'b':'w',rub:sv(svar.san),text:A.mate!=null&&(G.me=='w'?A.mate<0:A.mate>0)?'That leads to mate.':motsvar(f,u,A.pv)})}},{ikon:'fram',namn:'Play it anyway',gor:()=>{spar();hans()}}],{namn:'Take back',gor:()=>{c.undo();G.tb++;spar();fig?tystna():sag({min:'lugn',text:'Good. What do you play instead?',saga:false});min()}});return}}
   else if(tapp<2&&(b.lines[1]?w0-E.win(b.lines[1].cp,G.me):0)>12&&m.san.length)k={min:'stolt',k:'stark',vems:G.me,rub:`${sv(m.san)}, strong`,text:prata(varfor(f,u,innan(-2)))||'It was the only one that held.'}}
  spar();hans(k)};

 raden();const n=c.history().length;if(c.isGameOver()){slutet()}else if(c.turn()==G.me){fig?n?tystna():replik('start'):sag({min:'glad',text:n?"Welcome back. It's your turn.":'You start. Tap Hint if you get stuck.'});min()}else{satt({last:sist()});fig?n?tystna():replik('start'):sag({min:'glad',text:n?"I'm thinking.":"I'll start.",saga:false});hans()}
 return()=>{dod=true;varv++;o.slut()}}
