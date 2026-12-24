// Plays bot games of Pier Pressure and checks scores, fairness between seats, stuck boats and message size. Run: node tools/check-pier.mjs
import {World,unpack,readIn} from '../pier-pressure/world.js';
import {SEAS,RAD,pier} from '../pier-pressure/chart.js';
const bad=m=>{throw Error(m)};
for(const n of[2,5,8]){const by=SEAS.map(()=>({r:0,coins:0,top:0,low:0,trips:0,load:0,hits:0,sunk:0,rams:0,holes:0,slams:0,stuck:0})),seat=Array(n).fill(0);let bytes=0,sum=0,cnt=0;
 for(let g=0;g<10;g++){const w=new World();for(let i=0;i<n;i++)w.add({nm:'Bot '+i,co:i,ha:i%4,bot:1});w.start();let k=0,ev=0,q=0;const still=new Map();while(w.ph!=='over'&&k++<60*600){w.step(1/60);const s=by[w.fi];
  for(const e of w.E)if(e[0]>ev){ev=e[0];const c=e[1];if(c==='c'){s.trips++;s.load+=e[3]}if(c==='h')s.hits++;if(c==='k')s.sunk++;if(c==='r')s.rams++;if(c==='o')s.holes++;if(c==='K')s.slams++;if(c==='e'){s.r++;const G=w.P.map(p=>p.got);s.coins+=G.reduce((a,b)=>a+b)/n;s.top+=Math.max(...G);s.low+=Math.min(...G)}}
  for(const p of w.P){if(!Number.isFinite(p.x+p.z)||Math.hypot(p.x,p.z)>RAD+.1)bad('left the sea');if(w.ph==='play'&&!(p.dead>0)){const o=still.get(p.id);if(!o||Math.hypot(o[0]-p.x,o[1]-p.z)>1.5)still.set(p.id,[p.x,p.z,w.t]);else s.stuck=Math.max(s.stuck,w.t-o[2])}else still.delete(p.id)}
  if(k%6===0&&w.ph==='play'){const m=JSON.stringify(w.snap(++q));bytes=Math.max(bytes,m.length);sum+=m.length;cnt++;unpack(JSON.parse(m))}}if(w.ph!=='over')bad('never ended');w.P.forEach((p,i)=>seat[i]+=p.score/10)}
 console.log(n+' bots: bytes '+Math.round(sum/cnt)+' usual, '+bytes+' most. By seat',seat.map(x=>Math.round(x)).join(' '));by.forEach((s,i)=>{s.load/=s.trips/s.r;console.log('   '+SEAS[i].nm,JSON.stringify(Object.fromEntries(Object.entries(s).filter(e=>e[0]!=='r').map(([k,v])=>[k,+(k==='stuck'?v:v/s.r).toFixed(1)]))))})}
/* People: fetch and bank, broadside, ram, harbour is safe. */
const set=()=>{const w=new World(),a=w.add({nm:'a'}),b=w.add({nm:'b'});w.start();while(w.ph!=='play')w.step(1/60);w.fi=0;w.C=[];w.ct=99;a.inv=b.inv=0;return{w,a,b}},go=(w,t)=>{for(let i=0;i<t*60;i++)w.step(1/60)};
{const{w,a}=set(),[x,z]=pier(a.a);Object.assign(a,{x:x*.6,z:z*.6});w.C=[0,1,2].map(i=>({id:900+i,x:x*.65,z:z*.65,vx:0,vz:0,k:1,no:0,nt:0}));a.i=readIn([Math.sin(a.a),Math.cos(a.a),0,0]);go(w,2);if(a.got!==6)bad('three chests pay '+a.got)}
{const{w,a,b}=set();Object.assign(a,{x:0,z:15,h:0});Object.assign(b,{x:7,z:15,load:2});a.rl=0;a.i=readIn([0,0,1,0]);go(w,.5);if(b.hp!==2||b.load!==1||w.C.length!==1)bad('broadside '+[b.hp,b.load])}
{const{w,a,b}=set();Object.assign(a,{x:0,z:15,h:Math.PI/2,n:0});Object.assign(b,{x:6,z:15});a.i=readIn([1,0,0,1]);go(w,.7);if(b.hp!==2)bad('ram')}
{const{w,a,b}=set(),[x,z]=pier(b.a);Object.assign(b,{x,z});Object.assign(a,{x:x*.8,z:z*.8,h:b.a+Math.PI/2,rl:0});a.i=readIn([0,0,1,0]);go(w,.6);if(b.hp!==3)bad('harbour')}
{const{w,a}=set();w.fi=1;Object.assign(a,{x:4,z:0,load:3});a.i=readIn([0,0,0,0]);let spun=0;for(let i=0;i<300;i++){w.step(1/60);if(a.sp)spun=1}if(!spun||a.load>2)bad('whirlpool '+[a.x,a.z])}
console.log('people: ok');
