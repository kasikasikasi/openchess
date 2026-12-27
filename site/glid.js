// The pages slide like in a real app: in from the right when you go into something, out to the right when you go back. The heading and the tabs stay and fade over.
const lugn=matchMedia('(prefers-reduced-motion:reduce)');
export function glidByt(at,gor){if(!document.startViewTransition||lugn.matches||document.hidden)return gor();
 const r=document.documentElement,t=document.startViewTransition(()=>Promise.race([gor(),new Promise(r=>setTimeout(r,250))]));r.dataset.gang=at;t.finished.catch(()=>{}).finally(()=>delete r.dataset.gang);t.ready.catch(()=>{});return t.updateCallbackDone.catch(()=>{})}
