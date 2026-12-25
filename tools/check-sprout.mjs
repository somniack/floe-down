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
{const w=new World(),a=w.add({nm:'a'}),b=w.add({nm:'b'});w.start();while(w.ph!=='play')w.step(1/60);const g=w.G[0];a.i=readIn([3,g.tn,0,0]);b.i=readIn([5,g.tn,0,0]);const can=w.holder(g)===a.id?3:5;let el=0;while(g.st==='pick'){w.step(1/60);el+=1/60}if(el<4.9||el>5.2)bad('settled chips '+el);if(g.o[0]!==can)bad('tie');
 while(g.st!=='pick')w.step(1/60);w.step(1/60);if(w.voteOf(a,g)!==-1)bad('stale vote');if(a.cl[0]===b.cl[0])bad('same clue');a.i=readIn([-1,0,1,0]);w.step(1/60);if(w.told[0]!==a.cl[0])bad('tell');if(w.priv(b.id)[0].includes(a.cl[0]))bad('leak');console.log('people: ok')}
{const w=new World(),a=w.add({nm:'a'});w.race=1;w.start();while(w.ph!=='play')w.step(1/60);const g=w.G[0];for(const x of w.sol){while(g.st!=='pick')w.step(1/60);a.i=readIn([+x,g.tn,0,0]);w.step(1/60)}while(w.ph==='play')w.step(1/60);if(!w.solved||a.got!==10)bad('perfect race');console.log('perfect order: ok')}
/* Starting over early must not hand out clues. */
{const w=new World(),a=w.add({nm:'a'});w.race=1;w.start();while(w.ph!=='play')w.step(1/60);const g=w.G[0];for(let k=1;k<6;k++){a.i=readIn([0,g.tn,0,k-1]);w.step(1/60);while(g.st!=='pick')w.step(1/60);a.i=readIn([-1,0,0,k]);w.step(1/60)}if(g.tr!==6||a.cl.length!==1)bad('clue farming');console.log('start over: ok')}

/* Most chips wins, whoever holds them. No chips: the timer starts again. A moving chip keeps the clock running. */
{const w=new World(),L=[...'abcde'].map(nm=>w.add({nm}));w.start();while(w.ph!=='play')w.step(1/60);const g=w.G[0],put=(p,v)=>p.i=readIn([v,g.tn,0,0,-1]),until=(f,m=60)=>{let t=0;while(!f()){w.step(1/60);t+=1/60;if(t>m)bad('stuck')}return t};
 for(let i=0;i<60*21;i++)w.step(1/60);if(g.o.length||w.need(g)!==4)bad('planted with no chips');
 /* Two people left: no timer, however long it takes. One left: it starts, and does not wait for them. */
 [4,4,2].forEach((v,i)=>put(L[i],v));for(let i=0;i<60*60;i++)w.step(1/60);if(g.o.length||g.gt!==w.vt||w.need(g)!==1)bad('timer started early');put(L[3],2);w.step(1/60);if(w.need(g))bad('timer did not start');put(L[3],-1);const wt=until(()=>g.st!=='pick');if(Math.abs(wt-w.vt)>.2||g.o[0]!==4)bad('last chip timer '+wt);w.again(g);g.tr=1;
 [4,4,2,2,2].forEach((v,i)=>put(L[i],v));until(()=>g.st!=='pick');if(g.o[0]!==2)bad('most chips');if(''+g.by[2]!==''+L.slice(2).map(p=>p.id))bad('by');
 until(()=>g.st==='pick');let t=0;while(g.st==='pick'){L.forEach((p,i)=>put(p,[0,1,3][(t*2|0)%3]));w.step(1/60);t+=1/60}if(t<w.vt-.1||t>w.vt+.1)bad('timer '+t);
 /* The finished island stays until everyone is ready, or the hold runs out. */
 while(g.o.length<N||g.st!=='done'){if(g.st==='pick'){const x=[...Array(N).keys()].find(x=>!g.o.includes(x));L.forEach(p=>put(p,x))}w.step(1/60)}
 const tn=g.tn;for(let i=0;i<60*10;i++)w.step(1/60);if(g.st!=='done'||g.lv.some(l=>!l))bad('no hold');L.slice(1).forEach(p=>p.i=readIn([-1,0,0,0,tn]));w.step(1/60);if(g.st!=='done')bad('left too soon');L[0].i=readIn([-1,0,0,0,tn]);w.step(1/60);if(g.st!=='pick'||g.tr!==2)bad('ready');console.log('chips and hold: ok')}

/* On a TV: phones choose, share only what they hold, and a sleeping phone does not hold everyone up. */
{const w=new World(),[a,b,c]=[...'abc'].map(nm=>w.add({nm}));w.start();while(w.ph!=='play')w.step(1/60);const g=w.G[0],put=(p,v)=>p.i={...p.i,tn:g.tn,v};
 if(new Set([a,b,c].map(p=>p.cl[0])).size!==3)bad('clues differ');w.share(a,b.cl[0]);w.share(a,-1);w.share(a,'x');if(w.told.length)bad('shared a clue they did not have');w.share(a,a.cl[0]);w.share(a,a.cl[0]);if(''+w.told!==''+a.cl[0])bad('share once');
 put(a,1);if(w.need(g)!==1)bad('need');c.away=true;w.step(1/60);if(w.need(g))bad('waiting for a sleeping phone');put(b,1);let t=0;while(g.st==='pick'){w.step(1/60);t+=1/60}if(t>5.3||g.o[0]!==1)bad('sleeping phone '+t);
 a.away=b.away=true;while(g.st!=='pick')w.step(1/60);for(let i=0;i<60*40;i++)w.step(1/60);if(g.o.length!==1)bad('planted with every phone asleep');
 a.away=b.away=false;while(g.st!=='done'){if(g.st==='pick'){const x=[...Array(N).keys()].find(x=>!g.o.includes(x));put(a,x);put(b,x)}w.step(1/60)}a.i={...a.i,ok:g.tn};b.i={...b.i,ok:g.tn};w.step(1/60);if(g.tr!==2)bad('ready without the sleeper');console.log('phones: ok')}
