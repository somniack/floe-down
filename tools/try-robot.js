// Moves pretend phones about, so a game can be watched on the big screen without anyone holding a stick. After tools/try-phones.js:
//   R = await import('/tools/try-robot.js'); R.start(T, 4); … R.stop()
// Each phone steers toward something that makes sense in that game, using only its stick and buttons.
let timer=0;const h=Math.hypot;
const goal={
 crumbcup(w,p){const N=w.T.N,s=w.T.S[((Math.round(p.prog)+9)%N+N)%N];return[s.x-p.x,s.z-p.z]},
 knitwits(w,p,i,t){const a=[[1,0],[0,1],[-1,0],[0,-1]][Math.floor(t/1.1+i)%4];return a},
 dungho(w,p){const b=[...w.B].sort((a,b)=>h(a.x-p.x,a.z-p.z)-h(b.x-p.x,b.z-p.z))[0];if(!b)return[0,0];const s=p.tm?1:-1,gx=b.x-s*(b.r+.9);return s*(b.x-p.x)>.4?[b.x-p.x+s*2,b.z*-.1+b.z-p.z]:[gx-p.x,b.z+2.5*(p.z>b.z?1:-1)-p.z]},
 congerline(w,p){const c=p.line.length>9&&w.FL?0:[...w.B].sort((a,b)=>h(a.x-p.x,a.z-p.z)-h(b.x-p.x,b.z-p.z))[0];return c?[c.x-p.x,c.z-p.z]:[-p.x,-p.z]},
 brushhour(w,p,i,t){return[Math.sin(t*.7+i*2)*2,Math.cos(t*.5+i)*2]},
 goaldiggers(w,p){return w.own===p.id?[(p.tm?-17:17)-p.x,-p.z]:[w.B.x-p.x,w.B.z-p.z]},
 pierpressure(w,p){if(p.load>1+p.id%3)return[Math.sin(p.a)*25-p.x,Math.cos(p.a)*25-p.z];const c=[...w.C].sort((a,b)=>h(a.x-p.x,a.z-p.z)-h(b.x-p.x,b.z-p.z))[0];return c?[c.x-p.x,c.z-p.z]:[-p.x,-p.z]},
 butteheads(w,p){const a=w.think({...p,ai:p.robot??={x:0,j:0,jn:0,n:0,wait:0,to:-1}},.1);return[a.x,0]}};
const press={goaldiggers:(i,t)=>[700,'act'],brushhour:()=>[900,'act'],butteheads:()=>[900,'act'],knitwits:()=>null};
export function stop(){clearInterval(timer);timer=0}
export function start(T,n){stop();let t=0;const busy={};timer=setInterval(()=>{t+=.1;const S=T.S(),w=S.W,id=S.game?.id;if(!id)return;const L=w.P.filter(p=>!p.bot);
  for(let i=0;i<n;i++){const p=L[i];if(!p)continue;const[x,z]=(goal[id]||((w,p,i,t)=>[Math.sin(t+i),Math.cos(t*.7+i)]))(w,p,i,t),m=h(x,z);T.stick(i,m>.3?x/m:0,m>.3?z/m:0);
   if(!busy[i]&&Math.random()<.07){const b=id in press?press[id](i,t):[60,'act'];const k=Math.random()<.25?[60,'act2']:b;if(k){busy[i]=1;T.tap(i,...k).catch(()=>{}).then(()=>busy[i]=0)}}}},100)}
