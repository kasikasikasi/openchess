// Puts the site in ut/, which is what gets uploaded. node skript/bygg-ut.mjs
// node skript/bygg-ut.mjs webb: the version that needs no server (site/webb.js), for GitHub Pages or any web host.
import fs from 'fs';import path from 'path';import {createHash} from 'crypto';
const BORT=new Set(['licenser']);fs.rmSync('ut',{recursive:true,force:true});fs.cpSync('site','ut',{recursive:true,filter:f=>!BORT.has(path.relative('site',f))});
const WEBB=process.argv[2]=='webb',HEM='https://kasikasikasi.github.io/think-first/',OM='Type your chess.com or Lichess name and get every game reviewed, free. A coach explains each move, and you can play on from any position.';
let h=fs.readFileSync('site/index.html','utf8');
// The first visit: ask for everything the path needs at once, instead of file by file.
const med=new Set,ga=f=>{if(med.has(f)||!fs.existsSync('ut/'+f))return;med.add(f);const s=fs.readFileSync('ut/'+f,'utf8');for(const[,m]of s.matchAll(/(?:^|[;\n}])\s*(?:import|export)\b[^;'"(]*?(?:from\s*)?['"]\.\/([\w./-]+\.js)['"]/g))ga(path.posix.join(path.posix.dirname(f),m))};['start.js','vag.js'].forEach(ga);
h=h.replace('</title>','</title>\n<link rel="manifest" href="manifest.webmanifest" crossorigin="use-credentials"><link rel="apple-touch-icon" href="ikon-180.png"><link rel="icon" href="ikon-192.png"><link rel="stylesheet" href="vag.css">\n'+[...med].map(f=>`<link rel="modulepreload" href="${f}">`).join(''));
if(WEBB){h=h.replace(' crossorigin="use-credentials"','').replace('<title>Think First</title>',`<title>Think First: free chess game review and course</title>\n<meta name="webb" content="1"><meta name="description" content="${OM}"><link rel="canonical" href="${HEM}">\n<meta property="og:type" content="website"><meta property="og:url" content="${HEM}"><meta property="og:title" content="Think First: learn chess from your own games"><meta property="og:description" content="${OM}"><meta property="og:image" content="${HEM}social.png"><meta name="twitter:card" content="summary_large_image">`);
 fs.writeFileSync('ut/manifest.webmanifest',JSON.stringify({name:'Think First',short_name:'Think First',lang:'en',start_url:'./',scope:'./',display:'standalone',background_color:'#211d19',theme_color:'#211d19',icons:['192','512'].map(s=>({src:`ikon-${s}.png`,sizes:`${s}x${s}`,type:'image/png'}))}));fs.writeFileSync('ut/.nojekyll','');if(fs.existsSync('docs/social.png'))fs.copyFileSync('docs/social.png','ut/social.png')}
fs.writeFileSync('ut/index.html',h);
const alla=fs.readdirSync('ut',{recursive:true,withFileTypes:true}).filter(d=>d.isFile()).map(d=>path.posix.join(d.parentPath,d.name)).sort(),vag=f=>f=='ut/index.html'?'/':f.slice(2);
// Everything except the engine, the voices and sw.js itself is on the phone from the first time it is opened.
const filer=alla.filter(f=>!/^ut\/(engine\/|rost\/.*mp3|sw\.js|ikon-512)/.test(f)),sum=createHash('sha256');for(const f of filer)sum.update(f).update(fs.readFileSync(f));sum.update(fs.readFileSync('ut/sw.js'));
fs.writeFileSync('ut/sw.js',fs.readFileSync('ut/sw.js','utf8').replace('__V__',sum.digest('hex').slice(0,12)).replace('/*FILER*/',filer.map(f=>JSON.stringify(vag(f))).join(',')));
const mb=l=>Math.round(l.reduce((a,f)=>a+fs.statSync(f).size,0)/1e5)/10;console.log('ut/',alla.length,'files',mb(alla),'MB, on the phone from the start',filer.length,'files',mb(filer),'MB, preloads',med.size);
