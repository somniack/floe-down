// Plays bot games of Conger Line and checks balance, broken positions and message size. Run: node tools/check-conger.mjs
import {World,unpack,readIn,ROUNDS} from '../conger-line/world.js';
import {FLOORS,RIM,worth,Trail,spot} from '../conger-line/swim.js';
const bad=m=>{throw Error(m)};
for(const F of FLOORS)for(const[x,z]of F.spots){if(Math.hypot(x,z)>RIM-3)bad('clam off the floor');for(const r of[...F.rocks,...F.holes])if(Math.hypot(x-r[0],z-r[1])<r[2]+2.7)bad('clam blocked '+F.nm+x+','+z)}
for(const n of[1,2,4,8]){const by=FLOORS.map(()=>({r:0,banks:0,pts:0,long:0,big:0,crash:0,cut:0,lost:0}));let bytes=0,sp=[];
 for(let g=0;g<4;g++){const w=new World();for(let i=0;i<n;i++)w.add({nm:'Eel number '+i,co:i,bot:1});w.start();let k=0,seen=0;while(w.ph!=='over'&&k++<60*500){const was=w.ph;w.step(1/60);const s=by[w.fi];
   for(const e of w.E)if(e[0]>seen){seen=e[0];if(e[1]==='b'){s.banks++;s.pts+=e[3];s.long+=e[4];s.big=Math.max(s.big,e[4])}if(e[1]==='x')s.crash++;if(e[1]==='c'){s.cut++;s.lost+=e[4]}}
   for(const p of w.P){if(!Number.isFinite(p.x+p.z+p.h))bad('position');if(Math.hypot(p.x,p.z)>RIM)bad('left the floor')}
   if(k%20===0){const m=JSON.stringify(w.snap(k/20));bytes=Math.max(bytes,m.length);unpack(JSON.parse(m))}if(was==='play'&&w.ph==='end')s.r++}
  if(w.ph!=='over')bad('never ended');const S=w.P.map(p=>p.score);sp.push(Math.max(...S)+'-'+Math.min(...S))}
 console.log(`${n} bots: most bytes ${bytes}, final scores ${sp.join(' ')}`);by.forEach((s,i)=>console.log('   '+FLOORS[i].nm,JSON.stringify({pointsEach:(s.pts/s.r/n).toFixed(0),banksEach:(s.banks/s.r/n).toFixed(1),line:(s.long/s.banks).toFixed(1),longest:s.big,crashes:(s.crash/s.r).toFixed(1),cuts:(s.cut/s.r).toFixed(1),cutOff:(s.lost/(s.cut||1)).toFixed(1)})))}
/* People: a dash cuts a line in two, a plain hit loses your own, the clam pays, lines follow the path. */
const set=()=>{const w=new World(),a=w.add({nm:'a'}),b=w.add({nm:'b'});w.start();while(w.ph!=='play')w.step(1/60);w.step(1/60);w.B=[];w.ck=1;w.ct=99;w.next1=w.gold=99;for(const p of[a,b]){p.safe=0;p.cd=0}Object.assign(b,{x:3,z:-10,h:Math.PI/2,line:[0,1,2,3,4,0,1,2]});b.tr=new Trail(3,-10,Math.PI/2);b.i=readIn([1,0,0]);Object.assign(a,{x:-1,z:-13,h:0,line:[1,1]});a.tr=new Trail(-1,-13,0);return{w,a,b}};
{const{w,a,b}=set();a.i=readIn([0,1,a.n+1]);for(let i=0;i<30;i++)w.step(1/60);if(!a.cuts||b.line.length>=8||a.line.length!==2&&a.line.length<2)bad('cut '+a.cuts+' '+b.line.length)}
{const{w,a,b}=set();a.i=readIn([0,1,a.n]);for(let i=0;i<30;i++)w.step(1/60);if(a.line.length||b.line.length!==8||!a.stun)bad('crash')}
{const{w,a}=set();a.x=17;a.z=5;w.step(1/60);if(a.got!==worth([1,1])||a.line.length)bad('clam '+a.got)}
console.log('people: ok, 5/10/20 pay',worth(Array(5).fill(0)),worth(Array(10).fill(0)),worth(Array(20).fill(0)));
