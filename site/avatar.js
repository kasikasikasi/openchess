// Your picture in the app: a king on green. Change it to whatever you like, as long as it can be drawn at any size.
import {rita} from './pjaser.js';
export const avatar=(px=76,{bak=true}={})=>`<span class="egen-bild" style="display:grid;place-items:center;width:${px}px;height:${px}px;border-radius:${bak?'50%':0};overflow:hidden;background:${bak?'linear-gradient(#5f8f5a,#2f5a48)':'none'}" aria-hidden="true"><span style="display:block;width:86%;height:86%">${rita('k','w')}</span></span>`;
