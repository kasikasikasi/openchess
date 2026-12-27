// The pieces in 2D. White is Rome, Black is Sparta: the pawn is a soldier, the bishop a spearhead, the king a helmet with a plume.
// p = the body, l = lines inside, b = bronze. The classic ones are still here and are picked under Settings.
const fot='<rect class="p" x="11.500" y="34" width="22" height="5.500" rx="2"/>';
const kropp='<path class="p" d="M14.500 34c1-5 4.500-7 5-11.500h6c.5 4.500 4 6.500 5 11.500Z"/>';
const plym='<path class="b" d="M9.500 14.500C9.500 6.500 15 2.500 22.500 2.500s13 4 13 12l-4.800.8C30.500 11 27 8.800 22.500 8.800s-8 2.200-8.200 6.500Z"/><path class="d" d="M22.500 2.800v5.800M16.300 4.200l2 5.200M28.700 4.200l-2 5.200M11.500 8.500l4 3.500M33.500 8.500l-4 3.500"/>';
const kam='<path class="b" d="M22 7.500C30.500 7.500 37 15.500 35.500 31l-4.500 1.500C32 21 29 14.500 22 12Z"/><path class="d" d="M27.500 9.200l-2 4.300M32 13.500l-3.600 3M35 19.500l-4.600 1.500M35.800 26l-4.500.5"/>';
const hast='<path class="p" d="M13.500 34c0-7.500 6.500-8.500 7-13-2.500 1.500-4.500 4.500-8 5-3 .3-4.500-2.800-3-5.200l5-7.300.8-6.500 5 3.500C28 11.500 33 20 31.500 34Z"/><circle class="l" cx="17.200" cy="15.800" r=".9"/>';
const spjut='<path class="p" d="M18 34l2-7.500h5l2 7.500Z"/><path class="p" d="M22.500 3.500C28.500 10 31.500 15.500 29 21c-1.300 2.800-3.500 4.300-6.500 6-3-1.700-5.200-3.200-6.500-6-2.500-5.500.5-11 6.500-17.500Z"/><path class="l" d="M22.500 9.500v13"/>';
const krona='<path class="p" d="M10.500 34L6 11l7.800 8.500L16 6l5 12.500L22.500 3.500 24 18.500 29 6l2.200 13.500L39 11l-4.500 23Z"/>';
export const ROM={
p:kropp+'<path class="p" d="M15.300 14.500c0-4.500 3-7.500 7.200-7.500s7.200 3 7.200 7.500c0 4-.7 7-2.200 9.500h-10c-1.500-2.500-2.200-5.500-2.200-9.500Z"/><path class="h" d="M18.800 15.500h7.400V18c0 2-1.200 3-1.200 6h-5c0-3-1.200-4-1.200-6Z"/><path class="l" d="M14.500 14.500h16"/>'+fot,
r:'<path class="p" d="M12 8h5v3.300h3V8h5v3.300h3V8h5v8.500l-3 3V34H15V19.500l-3-3Z"/><path class="l" d="M12.500 16.500h20"/><path class="h" d="M19 34v-6.500a3.500 3.500 0 0 1 7 0V34Z"/>'+fot,
n:kam+hast+fot,
b:spjut+'<rect class="b" x="18.300" y="26" width="8.400" height="3" rx="1.200"/>'+fot,
q:krona+'<path class="b" d="M9.600 27h25.800l-1 4.500H10.600Z"/>'+fot,
k:plym+'<path class="p" d="M12.500 20c0-6.500 4-10.500 10-10.500s10 4 10 10.500c0 5.500-1.300 10-3.700 14H16.200c-2.400-4-3.700-8.500-3.700-14Z"/><path class="h" d="M16.800 20.500h11.400v3.500c0 3-2 4.500-2 10h-7.400c0-5.500-2-7-2-10Z"/><path class="b" d="M11.200 17h22.600v3.600H11.200Z"/>'+fot};
export const SPARTA={
p:kropp+'<path class="p" d="M15.300 14.500c0-4.500 3-7.500 7.200-7.500s7.200 3 7.200 7.500c0 4-.7 7-2.200 9.500h-10c-1.500-2.500-2.200-5.500-2.200-9.500Z"/><path class="g" d="M17.500 14.800h3.800l1.200 1 1.200-1h3.800M22.500 15.800V24"/>'+fot,
r:'<path class="p" d="M12 8h5v3.300h3V8h5v3.300h3V8h5v7.500l-3.500 2.500v16h-14V18L12 15.500Z"/><path class="l" d="M12.500 15.500h20M19 19.500V33M22.500 19.500V33M26 19.500V33"/>'+fot,
n:kam+hast+fot,
b:spjut+'<rect class="b" x="18.300" y="26" width="8.400" height="3" rx="1.200"/>'+fot,
q:krona+'<path class="b" d="M9.600 27h25.800l-1 4.500H10.600Z"/>'+fot,
k:plym+'<path class="p" d="M12.500 20c0-6.500 4-10.500 10-10.500s10 4 10 10.500c0 5.500-1.300 10-3.700 14H16.200c-2.400-4-3.700-8.500-3.700-14Z"/><path class="g" d="M15.800 20h5l1.700 1.500L24.200 20h5M22.500 21.500V33"/>'+fot};
const F={w:{p:'#fdfaf3',k:'#2a211b',l:'#2a211b',b:'#b98546',d:'#7a5227',h:'#2a211b',g:'#2a211b'},b:{p:'#2c2521',k:'#15110e',l:'#c9b8a3',b:'#b07a3c',d:'#6b4520',h:'#c9b8a3',g:'#d8b483'}};
export function rita(t,c){const f=F[c],s={p:`fill:${f.p};stroke:${f.k};stroke-width:1.600`,l:`fill:none;stroke:${f.l};stroke-width:1.300`,b:`fill:${f.b};stroke:${f.k};stroke-width:1.400`,d:`fill:none;stroke:${f.d};stroke-width:1.100`,h:`fill:${f.h};stroke:none`,g:`fill:none;stroke:${f.g};stroke-width:2.200`};
 return`<svg viewBox="0 0 45 45" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">${(c=='w'?ROM:SPARTA)[t].replace(/class="(\w)"/g,(_,k)=>`style="${s[k]}"`)}</g></svg>`}
