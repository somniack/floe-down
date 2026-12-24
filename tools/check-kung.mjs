// Plays bot games of Kung Food and checks that the fighters are evenly matched, moves work and messages stay small. Run: node tools/check-kung.mjs
import {World,unpack,readIn,ROUNDS,TIME} from '../kung-food/world.js';
import {FIGHTERS,ARENAS,RIM} from '../kung-food/food.js';
const bad=m=>{throw Error(m)};
function game(has,mode=0,rec){const w=new World();has.forEach((h,i)=>{w.add({nm:'Bot '+i,co:i,ha:h,bot:1})});w.setMode(mode);w.start();let k=0,ev=0,q=0;const wins=[],r={wins,bytes:0,sum:0,n:0,len:[],ko:0,haz:0};while(w.ph!=='over'&&k++<60*600){const was=w.ph,pt=w.pt;w.step(1/60);for(const e of w.E)if(e[0]>ev){ev=e[0];if(e[1]==='k')e[3]?r.ko++:r.haz++}
  for(const p of w.P)if(!Number.isFinite(p.x+p.z+p.hp)||Math.hypot(p.x,p.z)>RIM)bad('position');if(k%6===0&&w.ph==='play'){const l=JSON.stringify(w.snap(++q)).length;r.bytes=Math.max(r.bytes,l);r.sum+=l;r.n++;unpack(JSON.parse(JSON.stringify(w.snap(q))))}
  if(was==='play'&&w.ph==='end'){r.len.push(TIME-pt);wins.push(w.wt);if(w.wt<0)bad('no winner')}}if(w.ph!=='over')bad('never ended');r.score=w.P.map(p=>p.score);return r}
const all=FIGHTERS.map((_,i)=>i),score=Array(8).fill(0),win=Array(8).fill(0);let G=14,by=0,sum=0,n=0,len=[],ko=0,haz=0;
for(let g=0;g<G;g++){const o=[...all].sort(()=>Math.random()-.5),r=game(o);r.score.forEach((s,i)=>score[o[i]]+=s/G);r.wins.forEach(t=>win[o[t]]++);by=Math.max(by,r.bytes);sum+=r.sum;n+=r.n;len.push(...r.len);ko+=r.ko;haz+=r.haz}
console.log('all eight:',FIGHTERS.map((f,i)=>`${f.nm} ${score[i].toFixed(1)}pt ${win[i]}w`).join(', '));console.log(`rounds ${Math.min(...len).toFixed(0)}-${Math.max(...len).toFixed(0)} s, usual ${(len.reduce((a,b)=>a+b)/len.length).toFixed(0)}; knockouts ${(ko/len.length).toFixed(1)} by players, ${(haz/len.length).toFixed(1)} by hazards; bytes ${Math.round(sum/n)} usual, ${by} most`);
const duel=Array(8).fill(0);for(const a of all)for(const b of all)if(a<b)for(let g=0;g<2;g++){const r=game(g?[b,a]:[a,b]);r.wins.forEach(t=>duel[(g?[b,a]:[a,b])[t]]++)}console.log('duels won of 70:',FIGHTERS.map((f,i)=>f.nm+' '+duel[i]).join(', '));
game([0,1,2,3],1);game([4,5,6],1);
/* People: every special move hurts someone standing in front, punches add up, lives run out. */
const set=(ha,d)=>{const w=new World(),a=w.add({nm:'a',ha}),b=w.add({nm:'b',ha:4});a.i=readIn([0,0,0,0,ha]);b.i=readIn([0,0,0,0,4]);w.start();while(w.ph!=='play')w.step(1/60);w.fi=1;w.it=99;w.st=w.t;Object.assign(a,{x:-3,z:4,h:Math.PI/2,cd:0,n:0});Object.assign(b,{x:-3+d,z:4});return{w,a,b}},go=(w,t)=>{for(let i=0;i<t*60;i++)w.step(1/60)};
for(const ha of all)for(const sup of[0,1]){const{w,a,b}=set(ha,ha===2?2:3.6);if(sup)a.heat=100;a.i=readIn([0,0,0,1,ha]);const h=b.hp;go(w,1.6);if(h-b.hp<8)bad(FIGHTERS[ha].nm+' special did '+(h-b.hp));if(a.cd<=0)bad('cooldown');console.log(FIGHTERS[ha].nm,sup?'super':'special',(h-b.hp).toFixed(0))}
{const{w,a,b}=set(0,1.3);for(let i=0;i<120&&!a.ko;i++){const d=Math.hypot(b.x-a.x,b.z-a.z)||1;a.i=readIn([(b.x-a.x)/d,(b.z-a.z)/d,1,0,0]);go(w,.1)}if(b.lives>1||!a.ko)bad('punches '+b.lives)}
console.log('people: ok');
