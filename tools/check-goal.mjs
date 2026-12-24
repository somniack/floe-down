// Plays bot matches of Goal Diggers and checks goals, fairness, stuck balls and message size. Run: node tools/check-goal.mjs
import {World,unpack,readIn} from '../goal-diggers/world.js';
import {PITCHES,HX,HZ,GD} from '../goal-diggers/burrow.js';
const bad=m=>{throw Error(m)};
for(const n of[2,4,6,8]){const by=PITCHES.map(()=>({r:0,left:0,right:0,own:0,saves:0,tackles:0,pops:0,shots:0,still:0}));let bytes=0,sum=0,cnt=0;
 for(let g=0;g<8;g++){const w=new World();for(let i=0;i<n;i++)w.add({nm:'Bot '+i,co:i,ha:i%4,bot:1});if(w.size(0)!==w.size(1))bad('teams');w.start();let k=0,ev=0,q=0,still=0,lx=0,lz=0;while(w.ph!=='over'&&k++<60*600){w.step(1/60);const s=by[w.fi],b=w.B;
  for(const e of w.E)if(e[0]>ev){ev=e[0];const c=e[1];if(c==='G'){e[2]?s.right++:s.left++;if(e[4])s.own++}if(c==='y')s.saves++;if(c==='x')s.tackles++;if(c==='u')s.pops++;if(c==='k')s.shots++;if(c==='e')s.r++}
  if(Math.abs(b.x)>HX+GD||Math.abs(b.z)>HZ||!(b.y>=.49&&b.y<30))bad('ball out '+JSON.stringify(b));for(const p of w.P)if(!Number.isFinite(p.x+p.z)||Math.abs(p.x)>HX||Math.abs(p.z)>HZ)bad('player out');
  if(w.ph==='play'&&!w.gt&&!w.fz){if(Math.hypot(b.x-lx,b.z-lz)<.6)still+=1/60;else{still=0;lx=b.x;lz=b.z}s.still=Math.max(s.still,still)}
  if(k%6===0&&w.ph==='play'){const m=JSON.stringify(w.snap(++q));bytes=Math.max(bytes,m.length);sum+=m.length;cnt++;unpack(JSON.parse(m))}}if(w.ph!=='over')bad('never ended')}
 console.log(n+' bots: bytes '+Math.round(sum/cnt)+' usual, '+bytes+' most');by.forEach((s,i)=>console.log('   '+PITCHES[i].nm,JSON.stringify(Object.fromEntries(Object.entries(s).filter(e=>e[0]!=='r').map(([k,v])=>[k,+(k==='still'?v:v/s.r).toFixed(1)])))))}
/* People: carry and shoot a goal, tackle, tunnel under someone and take the ball. */
const set=()=>{const w=new World(),a=w.add({nm:'a'}),b=w.add({nm:'b'});w.start();while(w.ph!=='play')w.step(1/60);w.fi=0;w.fz=0;w.it=99;return{w,a,b}},go=(w,t,f)=>{for(let i=0;i<t*60;i++){f?.();w.step(1/60)}};
{const{w,a,b}=set();Object.assign(a,{x:6,z:0,h:Math.PI/2});Object.assign(b,{x:-10,z:8});Object.assign(w.B,{x:7,y:.5,z:0,vy:0});go(w,.2);if(w.own!==a.id)bad('dribble');a.i=readIn([1,0,1,0,0]);go(w,.6);a.i=readIn([1,0,0,0,0]);go(w,1.2);if(w.sc[0]!==1||a.goals!==1)bad('goal '+w.sc)}
{const{w,a,b}=set();Object.assign(b,{x:3,z:0});Object.assign(w.B,{x:2,y:.5,z:0,vy:0});Object.assign(a,{x:-.6,z:0,h:Math.PI/2});go(w,.1);if(w.own!==b.id)bad('b owns');a.i=readIn([0,0,1,0,0]);go(w,.3);if(!b.stun||w.own===b.id)bad('tackle')}
{const{w,a,b}=set();Object.assign(b,{x:3,z:0});Object.assign(w.B,{x:2,y:.5,z:0,vy:0});Object.assign(a,{x:-5,z:0,h:Math.PI/2});go(w,.1);a.i=readIn([1,0,0,1,0]);go(w,.85);if(!a.dig)bad('dig');a.i=readIn([0,0,0,0,0]);go(w,.1);if(a.dig||!b.stun||w.own===b.id)bad('pop up at '+a.x)}
{const w=new World(),a=w.add({nm:'a'});w.add({nm:'b'});w.add({nm:'c',bot:1});w.add({nm:'d',bot:1});a.n=0;a.i=readIn([0,0,0,0,1]);w.step(1/60);if(a.tm!==1)bad('swap');if(w.even()>1)bad('even')}
console.log('people: ok');
