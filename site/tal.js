// From the coach's text to what is said out loud. Plain text in, plain text out.
const TAL=['','one','two','three','four','five','six','seven','eight'];
const P={N:'knight',B:'bishop',R:'rook',Q:'queen',K:'king'},SL={'+':', check','#':', checkmate'};
// So that chess notation becomes words: "Nxf7+" becomes "knight takes on F seven, check".
export const tal=t=>t.replace(/<[^>]+>/g,'').replace(/\bO-O-O\b/g,'castles queenside').replace(/\bO-O\b/g,'castles kingside')
 .replace(/(^|[^A-Za-z])([NBRQK])([a-h]?[1-8]?)(x?)([a-h][1-8])([+#]?)(?![a-z0-9])/g,(_,f,p,v,x,r,s)=>`${f}${P[p]} ${x?'takes on':'to'} ${r}${SL[s]||''}`)
 .replace(/(^|[^A-Za-z])([a-h])x([a-h][1-8])(=?[NBRQ]?)([+#]?)(?![a-z0-9])/g,(_,f,a,r,q,s)=>`${f}pawn takes on ${r}${SL[s]||''}`)
 .replace(/([a-h][1-8])=([NBRQ])([+#]?)/g,(_,r,p,s)=>`${r} and becomes a ${P[p]}${SL[s]||''}`).replace(/([a-h][1-8])[+]/g,'$1, check').replace(/([a-h][1-8])#/g,'$1, checkmate').replace(/\b([a-h])([1-8])(?!\w)/g,(_,b,r)=>`${b.toUpperCase()} ${TAL[r]}`).replace(/ … /g,', ').replace(/\s+/g,' ').trim();
export const nyckel=t=>{let a=0xcbf29ce484222325n;for(const c of new TextEncoder().encode(tal(t)))a=BigInt.asUintN(64,(a^BigInt(c))*0x100000001b3n);return a.toString(16).padStart(16,'0')};
