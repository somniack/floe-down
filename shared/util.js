// Small helpers every game uses.
export const $=i=>document.getElementById(i);
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
export const num=(v,a,b)=>clamp(Number.isFinite(+v)?+v:0,a,b);
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),angLerp=(a,b,t)=>a+wrap(b-a)*t;
export const ease=(rate,dt)=>1-Math.exp(-rate*dt);
export const cents=v=>Math.round(v*100);
export const COLS=['#ef3b2d','#ffc21f','#1f8fe0','#ff7fb0','#25a866','#7a4fd0','#ff8425','#2c4552'];
export const CNAME=['Red','Yellow','Blue','Pink','Green','Violet','Orange','Slate'];
export const MAXP=8;
export const store={get(k){try{return localStorage.getItem('fd.'+k)}catch{return null}},set(k,v){try{localStorage.setItem('fd.'+k,v)}catch{}}};
/* Blend two lists of networked things by id; anything that jumped too far snaps instead. */
export const mixRows=(A,B,k,far=4)=>B.map(q=>{const p=A.find(r=>r.id===q.id);if(!p||Math.hypot(p.x-q.x,p.z-q.z)>far)return{...q};
 const o={...q,x:lerp(p.x,q.x,k),z:lerp(p.z,q.z,k),y:lerp(p.y||0,q.y||0,k)};if(q.h!==undefined)o.h=angLerp(p.h,q.h,Math.min(k,1));return o});
