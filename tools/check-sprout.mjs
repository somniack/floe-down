// Checks Sprout of Order: every island is solvable, the rules make sense, and bots can finish games.
import {PUZZLES} from '../sprout-of-order/puzzles.js';
import {makeRules,turn,total,plan,waiting,N,FULL,MAX} from '../sprout-of-order/rules.js';
import {World,unpack,readIn} from '../sprout-of-order/world.js';
const bad=m=>{throw Error(m)};
PUZZLES.forEach((L,d)=>{let most=0,long=0;for(const[seed,sol]of L){const rl=makeRules(seed,d),lv=Array(N).fill(0);if(new Set(sol).size!==N)bad('order '+sol);for(const x of sol){const log=[];turn(rl,lv,+x,log);if(log.flat().some(v=>!(v>=0&&v<8)))bad('log');most=Math.max(most,log.length);long=Math.max(long,plan(log).len)}
  if(total(lv)!==FULL)bad(`island ${d}/${seed} is not solved by ${sol}`);if(!rl.list.every(r=>r.tx&&r.a!==r.b&&r.at>=1&&r.at<=MAX&&r.to<=MAX))bad('clue');
  /* Any order at all must stay between 1 and 5, and end within its turn. */
  for(let i=0;i<200;i++){const l=Array(N).fill(0),o=[...Array(N).keys()].sort(()=>Math.random()-.5);for(const x of o){const log=[];turn(rl,l,x,log);if(log.length>45)bad('runaway turn')}if(l.some(v=>v<1||v>MAX))bad('level');for(let j=0;j<N;j++)waiting(rl,l,j)}}
 console.log(`level ${d}: ${L.length} islands solved, longest turn ${long.toFixed(1)}s, ${most} changes`)});
for(const race of[0,1])for(const n of[1,2,4,8]){let len=0,big=0,won=0,tries=[],sc=[];const K=4;for(let k=0;k<K;k++){const w=new World();w.race=race;for(let i=0;i<n;i++)w.add({nm:'b'+i,bot:1});w.start();let t=0,was='';while(w.ph!=='over'&&t<3600){w.step(1/20);t+=.05;const s=w.snap(1);if(k===0){const j=JSON.stringify({...s,me:w.priv(1)});big=Math.max(big,j.length);unpack(JSON.parse(j))}if(w.ph==='end'&&was!=='end'){won+=w.solved;tries.push(...w.res.map(r=>r.b))}was=w.ph}if(w.ph!=='over')bad('game never ended');len+=t/K;sc.push(...w.P.map(p=>p.score))}
 console.log(`${race?'race':'team'} ${n}: ${won}/${K*3} islands solved, best scores average ${(tries.reduce((a,b)=>a+b,0)/tries.length).toFixed(1)}, game ${(len/60).toFixed(1)} min, points ${Math.min(...sc)}-${Math.max(...sc)}, ${big} bytes`)}
/* People: votes count, ties go to the watering can, stale votes do not, telling shares a clue. */
{const w=new World(),a=w.add({nm:'a'}),b=w.add({nm:'b'});w.start();while(w.ph!=='play')w.step(1/60);const g=w.G[0];a.i=readIn([3,g.tn,0,0]);b.i=readIn([5,g.tn,0,0]);const can=w.holder(g)===a.id?3:5;while(g.st==='pick')w.step(1/60);if(g.o[0]!==can)bad('tie');
 while(g.st!=='pick')w.step(1/60);w.step(1/60);if(w.voteOf(a,g)!==-1)bad('stale vote');if(a.cl[0]===b.cl[0])bad('same clue');a.i=readIn([-1,0,1,0]);w.step(1/60);if(w.told[0]!==a.cl[0])bad('tell');if(w.priv(b.id)[0].includes(a.cl[0]))bad('leak');console.log('people: ok')}
{const w=new World(),a=w.add({nm:'a'});w.race=1;w.start();while(w.ph!=='play')w.step(1/60);const g=w.G[0];for(const x of w.sol){while(g.st!=='pick')w.step(1/60);a.i=readIn([+x,g.tn,0,0]);w.step(1/60)}while(w.ph==='play')w.step(1/60);if(!w.solved||a.got!==10)bad('perfect race');console.log('perfect order: ok')}
/* Starting over early must not hand out clues. */
{const w=new World(),a=w.add({nm:'a'});w.race=1;w.start();while(w.ph!=='play')w.step(1/60);const g=w.G[0];for(let k=1;k<6;k++){a.i=readIn([0,g.tn,0,k-1]);w.step(1/60);while(g.st!=='pick')w.step(1/60);a.i=readIn([-1,0,0,k]);w.step(1/60)}if(g.tr!==6||a.cl.length!==1)bad('clue farming');console.log('start over: ok')}
