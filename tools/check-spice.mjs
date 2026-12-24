// Plays bot-only runs of Spice Invaders and checks pace, difficulty, broken physics and message size.
// Run: node tools/check-spice.mjs [players...]
import {World,HEAT,HX,LINE,BOT,LEVELS,volley,GUNS,unpack} from '../spice-invaders/world.js';
/* Weapons must get stronger with every rank and never weaker with heat. */
const punch=(k,r,l)=>volley(k,r,l,0,0).reduce((a,s)=>a+s.dmg,0);
for(let k=0;k<GUNS.length;k++)for(let l=1;l<=LEVELS;l++){if(l>1&&punch(k,1,l)<punch(k,1,l-1))throw Error(GUNS[k].nm+' weakens with heat');for(let r=2;k&&r<5;r++)if(punch(k,r,l)<punch(k,r-1,l))throw Error(GUNS[k].nm+' weakens with rank')}
/* Crates stack: ammo adds up, rank climbs to 4, and hotter levels hold more. */
{let was=0;for(let l=1;l<=LEVELS;l++){const w=new World(),p=w.add({nm:'a',bot:1});w.lv=l;w.give(p,1);const one=p.am[0];w.give(p,1);w.give(p,3);if(one<=was||p.am[0]!==one*2||p.rk[0]!==2||!p.am[2])throw Error('crates do not stack on level '+l);for(let i=0;i<5;i++)w.give(p,1);if(p.rk[0]!==4)throw Error('rank runs past 4');was=one}}
const sizes=process.argv.slice(2).map(Number),runs=6;
for(const n of sizes.length?sizes:[1,3,8]){const by=HEAT.map(()=>({in:0,out:0,t:0,boss:0,hurt:0,down:0,crates:0}));let wins=0,bytes=0,evs=0,shots=0,bul=0,foes=0,score=0,cost=0;
 for(let g=0;g<runs;g++){const w=new World();for(let i=0;i<n;i++)w.add({nm:'Sauce Name '+i,co:i,bot:1});w.start();let k=0,seen=0,lv=0,t0=0,b0=0;const c0=performance.now();
  while(w.ph!=='end'&&k++<60*1500){w.step(1/60);if(w.lv!==lv){lv=w.lv;by[lv-1].in++;t0=w.t;b0=0}const s=by[lv-1];
   for(const e of w.E)if(e[0]>seen){seen=e[0];if(e[1]==='h')s.hurt++;if(e[1]==='d')s.down++;if(e[1]==='p')s.crates++;if(e[1]==='B')b0=w.t;if(e[1]==='c'){s.out++;s.t+=w.t-t0;s.boss+=w.t-b0}}
   for(const p of w.P)if(!Number.isFinite(p.x+p.z)||Math.abs(p.x)>HX+.01||p.z<LINE-.01||p.z>BOT+.01)throw Error('ship out of place');for(const e of w.L)if(!Number.isFinite(e.x+e.z+e.hp))throw Error('broken enemy');
   shots=Math.max(shots,w.S.length);bul=Math.max(bul,w.B.length);foes=Math.max(foes,w.L.length);evs=Math.max(evs,w.E.length);if(k%15===0){const m=JSON.stringify(w.snap(1));bytes=Math.max(bytes,m.length);unpack(JSON.parse(m))}}
  if(w.ph!=='end')throw Error('run never ended');cost=Math.max(cost,(performance.now()-c0)/k);wins+=w.won;score+=w.team}
 console.log(`${n} ships: ${wins}/${runs} beat Inferno, average score ${Math.round(score/runs)}, at most ${shots} shots, ${bul} enemy shots, ${foes} enemies, ${evs} events, ${bytes} bytes, ${cost.toFixed(2)} ms a step`);
 by.forEach((s,i)=>s.in&&console.log('   '+HEAT[i].nm.padEnd(10),`beaten ${s.out}/${s.in}, ${(s.t/s.out||0).toFixed(0)}s (boss ${(s.boss/s.out||0).toFixed(0)}s), hits ${(s.hurt/s.in).toFixed(1)}, downs ${(s.down/s.in).toFixed(1)}, crates ${(s.crates/s.in).toFixed(1)}`))}
