export const ls = (k, v) => {
  try {
    if (v === undefined) return JSON.parse(localStorage.getItem(k));
    localStorage.setItem(k, JSON.stringify(v));
  } catch { return null; }
};
export const EMAIL_RE=/^[A-Za-z0-9._%+-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;
export const COMMON=['gmail.com','yahoo.com','yahoo.in','outlook.com','hotmail.com','icloud.com','rediffmail.com','live.com','proton.me','protonmail.com'];
export const lev=(a,b)=>{const m=[];for(let i=0;i<=a.length;i++)m[i]=[i];for(let j=1;j<=b.length;j++)m[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)m[i][j]=Math.min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return m[a.length][b.length]};
// returns {ok, msg, suggest}

export const checkEmail=v=>{v=v.trim().toLowerCase();
if(!v)return{ok:false,msg:'Please enter your email address.'};
if(/\s/.test(v))return{ok:false,msg:'Email cannot contain spaces.'};
if(!v.includes('@'))return{ok:false,msg:'Email must contain an @ symbol.'};
if(v.split('@').length>2)return{ok:false,msg:'Email can only contain one @ symbol.'};
const [l,d]=v.split('@');
if(!l)return{ok:false,msg:'Enter the part before @ (e.g. name@gmail.com).'};
if(!d)return{ok:false,msg:'Enter the domain after @ (e.g. gmail.com).'};
if(!d.includes('.'))return{ok:false,msg:'Domain looks incomplete. Did you forget ".com"?'};
if(l.startsWith('.')||l.endsWith('.')||l.includes('..')||d.includes('..'))return{ok:false,msg:'Email has misplaced dots.'};
if(!EMAIL_RE.test(v))return{ok:false,msg:'Enter a valid email address, like name@example.com.'};
if(!COMMON.includes(d)){const c=COMMON.find(x=>lev(d,x)<=2);if(c)return{ok:false,msg:'Did you mean ',suggest:l+'@'+c}}
return{ok:true}};
export const sha=async t=>{try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return btoa(unescape(encodeURIComponent(t)))}};
export const FAKE=['test','testing','admin','user','abc','abcd','asdf','asdfgh','qwerty','xyz','name','fullname','firstname','lastname','null','none','nobody','unknown','demo','sample','fake','aaa'];
export const checkName=v=>{v=v.replace(/\s+/g,' ').trim();
if(!v)return{ok:false,msg:'Please enter your full name.'};
if(/\d/.test(v))return{ok:false,msg:'Name cannot contain numbers.'};
if(!/^[\p{L}\p{M}][\p{L}\p{M}\s.'’-]*$/u.test(v))return{ok:false,msg:'Use letters only (no symbols like @, #, _ or emojis).'};
if(/[.'’-]{2,}/.test(v))return{ok:false,msg:'Name has repeated punctuation.'};
const w=v.split(' ');
if(w.length<2)return{ok:false,msg:'Please enter your first and last name.'};
if(w.length>5||v.length>50)return{ok:false,msg:'That name is too long. Max 5 words / 50 characters.'};
const L=x=>x.replace(/[^\p{L}]/gu,'');
if(w.some(x=>L(x).length<2))return{ok:false,msg:'Each part of your name needs at least 2 letters.'};
if(w.some(x=>/(\p{L})\1{2,}/iu.test(x)))return{ok:false,msg:'That does not look like a real name (repeated letters).'};
if(w.some(x=>L(x).length>=4&&!/[aeiouyAEIOUYऀ-ॿ਀-੿]/.test(x)&&/^[a-z]+$/i.test(L(x))))return{ok:false,msg:'That does not look like a real name. Please check the spelling.'};
if(w.some(x=>FAKE.includes(L(x).toLowerCase())))return{ok:false,msg:'Please enter your real name, not a placeholder.'};
const cap=x=>x.split(/(['’-])/).map(p=>/^['’-]$/.test(p)?p:p.charAt(0).toUpperCase()+p.slice(1).toLowerCase()).join('');
return{ok:true,name:w.map(cap).join(' ')}};
export const strength=p=>{let n=0;if(p.length>=8)n++;if(/[a-z]/.test(p)&&/[A-Z]/.test(p))n++;if(/\d/.test(p))n++;if(/[^A-Za-z0-9]/.test(p))n++;return n};
