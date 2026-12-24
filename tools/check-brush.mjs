// Plays bot games of Brush Hour and checks balance, painting, guests' copy of the ground and message size. Run: node tools/check-brush.mjs
import {World,unpack,readIn,NEED} from '../brush-hour/world.js';
import {TOWNS,Paint,inside,sweeper,flow,GUNS,CH,BLOCK} from '../brush-hour/town.js';
const bad=m=>{throw Error(m)};
for(const T of TOWNS)if(T.sweep)for(let t=0;t<20;t+=.05){const[x,z]=sweeper(T,t,0);if(inside(T,x,z,1.3))bad('sweeper hits a wall '+x+','+z)}
for(const[n,mode]of[[2,0],[4,0],[8,0],[8,1]]){const by=TOWNS.map(()=>({r:0,covered:0,gap:0,splats:0,swept:0,bombs:0,picks:0,fountain:0}));let bytes=0,sum=0,cnt=0,wrong=0;
 for(let g=0;g<3;g++){const w=new World();for(let i=0;i<n;i++)w.add({nm:'Painter '+i,co:i,bot:1});w.setMode(mode);w.start();const E=new Paint(0);let gen=0,seen=new Set(),done=new Set(),k=0,ev=0,q=0;while(w.ph!=='over'&&k++<60*330){const was=w.ph;w.step(1/60);const s=by[w.fi];
   for(const e of w.E)if(e[0]>ev){ev=e[0];if(e[1]==='k')e[3]?s.splats++:s.swept++;if(e[1]==='b')s.bombs++;if(e[1]==='p')s.picks++;if(e[1]==='f')s.fountain++}
   for(const p of w.P){if(!Number.isFinite(p.x+p.z+p.h))bad('position');if(!p.dead&&inside(w.G.T,p.x,p.z,.3))bad('inside a wall')}
   if(k%3===0){const m=JSON.stringify(w.snap(++q));if(w.ph==='play'){bytes=Math.max(bytes,m.length);sum+=m.length;cnt++}/* A guest that only ever gets the rolling rows. */const u=unpack(JSON.parse(m));if(u.gen!==gen){gen=u.gen;E.set(u.fi)}for(const[j,r]of u.G)E.fix(j,r,()=>{})}
   if(was==='play'&&w.ph==='end'){s.r++;const c=w.P.map(p=>w.G.share(p.tc+1));s.covered+=100-w.G.share(0);s.gap+=Math.max(...c)-Math.min(...c);for(let i=0;i<30;i++){for(const[j,r]of w.snap(++q).G)E.fix(j,r,()=>{})}for(let i=0;i<E.C.length;i++)if(E.C[i]!==w.G.C[i])wrong++}}
  if(w.ph!=='over')bad('never ended')}
 if(wrong)bad('guest ground differs in '+wrong);console.log(`${n} bots, ${mode?'solo':'teams'}: bytes ${Math.round(sum/cnt)} usual, ${bytes} most`);by.forEach((s,i)=>console.log('   '+TOWNS[i].nm,JSON.stringify(Object.fromEntries(Object.entries(s).filter(e=>e[0]!=='r').map(([k,v])=>[k,+(v/s.r).toFixed(1)])))))}
/* People: shooting paints and empties the tank, three hits splat, a charged bucket covers ground. */
const set=()=>{const w=new World(),a=w.add({nm:'a'}),b=w.add({nm:'b'});w.start();while(w.ph!=='play')w.step(1/60);w.town(0);w.it=99;for(const p of[a,b])p.safe=0;return{w,a,b}},go=(w,t)=>{for(let i=0;i<t*60;i++)w.step(1/60)};
{const{w,a}=set();a.i=readIn([0,0,Math.PI/2,1,0]);const n=a.area;go(w,1);if(a.area<=n+20||a.tank>90)bad('paint '+a.area+' '+a.tank);a.i=readIn([0,0,0,0,0]);go(w,1.5);if(a.tank<99)bad('refill')}
{const{w,a,b}=set();a.x=0;a.z=0;b.x=4;b.z=0;a.i=readIn([0,0,Math.PI/2,1,0]);go(w,1.2);if(!b.dead||a.ko!==1)bad('splat')}
{const{w,a,b}=set();a.x=0;a.z=0;b.x=5;b.z=.5;a.ch=NEED;a.n=0;a.i=readIn([0,0,Math.PI/2,0,1]);go(w,1);if(!b.dead||a.ch>=NEED)bad('bucket')}
console.log('people: ok');
