// The password and the cookie. You set the password yourself (PASSWORD), the cookie is a signature that only holds as long as the password stays the same.
const enc=new TextEncoder,b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
export const sha=async s=>b64(await crypto.subtle.digest('SHA-256',enc.encode(s)));
const lika=(a,b)=>{if(a.length!=b.length)return false;let r=0;for(let i=0;i<a.length;i++)r|=a.charCodeAt(i)^b.charCodeAt(i);return r==0};
export const kaka=(req,n)=>(req.headers.get('cookie')||'').split(/;\s*/).find(c=>c.startsWith(n+'='))?.slice(n.length+1)||null;
export const sammaNyckel=async(a,b)=>!!(a&&b&&lika(await sha(a),await sha(b)));
export const hmac=async(nyckel,text)=>b64(await crypto.subtle.sign('HMAC',await crypto.subtle.importKey('raw',enc.encode(nyckel),{name:'HMAC',hash:'SHA-256'},false,['sign']),enc.encode(text)));
export const slump=n=>b64(crypto.getRandomValues(new Uint8Array(n)));
export const losenhash=async(losen,salt)=>b64(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:100000},await crypto.subtle.importKey('raw',enc.encode(losen.normalize('NFC').trim()),'PBKDF2',false,['deriveBits']),256));
export const rattNamn=n=>/^[A-Za-z0-9_-]{3,25}$/.test(n||'');
