// The move grades. The signs are shapes, not text, so they look the same everywhere and can be read at 20 px.
// ratt is the check mark in the lessons, the rest are the move grades in the review.
export const FARG={ratt:'#5fae3a',briljant:'#17a398',stark:'#5a86b8',klurig:'#8c62d6',bast:'#68a832',utmarkt:'#68a832',bra:'#86a96c',bok:'#a27a4f',tvingat:'#7d9a5b',slarvigt:'#e3ab1e',misstag:'#ec8736',miss:'#ee6f62',blunder:'#d93a2f'};
const u=(x,b=1)=>`<path d="M${x-1.55*b} 5.3h${3.1*b}a.9.9 0 0 1 .9.95l-.5 7.2a1 1 0 0 1-1 .95h${-1.9*b}a1 1 0 0 1-1-.95l-.5-7.2a.9.9 0 0 1 .9-.95Z"/><circle cx="${x}" cy="17.4" r="${1.75*(b>.9?1:.94)}"/>`;
const f=(x,b=1)=>`<path d="M${x-3.3*b} 8.8C${x-3.3*b} 4.9 ${x+3.3*b} 4.9 ${x+3.3*b} 8.8C${x+3.3*b} 11.3 ${x} 11.2 ${x} 13.6" fill="none" stroke="#fff" stroke-width="${b<1?2.5:2.8}" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${x}" cy="17.5" r="${b<1?1.6:1.8}"/>`;
const l=(d,w=3)=>`<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const T={
briljant:u(8.6,.9)+u(15.4,.9),stark:u(12,1.12),klurig:u(7.6,.9)+f(15.2,.88),
bast:'<path d="M12 5.3l2 4.2 4.6.6-3.4 3.2.9 4.6L12 15.7l-4.1 2.2.9-4.6-3.4-3.2 4.6-.6Z" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/>',
utmarkt:'<path d="M5.6 11.2h1.9a.7.7 0 0 1 .7.7v5.4a.7.7 0 0 1-.7.7H5.6a.7.7 0 0 1-.7-.7v-5.4a.7.7 0 0 1 .7-.7ZM9.5 11.3l2.1-5.1c.3-.8 1-1.1 1.7-.8.9.3 1.3 1.2 1.1 2.1l-.5 2.3h3.5c1.2 0 2 1 1.7 2.2l-1.1 4.5c-.2.9-1 1.5-1.9 1.5h-4.7c-1.1 0-1.9-.8-1.9-1.9Z"/>',
bra:l('M7 12.4l3.4 3.4L17 8.9'),ratt:l('M7 12.4l3.4 3.4L17 8.9',3.3),
bok:'<path d="M11.3 8.2C9.7 6.9 7.5 6.5 5.3 6.7a.8.8 0 0 0-.7.8v8.2c0 .5.4.8.9.8 2.1-.1 4.1.2 5.8 1.4ZM12.7 8.2c1.6-1.3 3.8-1.7 6-1.5.4 0 .7.4.7.8v8.2c0 .5-.4.8-.9.8-2.1-.1-4.1.2-5.8 1.4Z"/>',
tvingat:l('M6.6 12h10.3M12.7 7.6L17.1 12l-4.4 4.4'),
slarvigt:f(8.8,.88)+u(16.4,.9),misstag:f(12,1.12),miss:l('M8.2 8.2l7.6 7.6M15.8 8.2l-7.6 7.6',3.1),blunder:f(7.8,.78)+f(16.2,.78)};
export const NAMN=Object.keys(FARG).filter(k=>k!='ratt');
export const marke=(k,px=26)=>`<svg class="marke" viewBox="0 0 24 24" width="${px}" height="${px}" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="${FARG[k]||'#888'}"/><g fill="#fff">${T[k]||''}</g></svg>`;
