// Finds good islands for Sprout of Order and writes sprout-of-order/puzzles.js.
// Tries every one of the 40,320 orders for each candidate, so every island can be solved.
// The three levels run at the same time. Usage: node tools/make-sprouts.mjs [tries per level] [--dry]
import {writeFileSync} from 'node:fs';
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads';
import {makeRules,solve,turn,total,N,FULL} from '../sprout-of-order/rules.js';
const WANT=[[60,500,24],[12,60,24],[2,12,24]],tries=+process.argv[2]||1500;
if(isMainThread){const out=await Promise.all(WANT.map((_,d)=>new Promise((ok,no)=>new Worker(new URL(import.meta.url),{workerData:{d,tries}}).on('message',ok).on('error',no))));
 out.forEach((g,d)=>console.log(`level ${d}: ${g.length} islands, answers ${Math.min(...g.map(g=>g[2]))}-${Math.max(...g.map(g=>g[2]))}, random play scores ${(g.reduce((a,g)=>a+g[3],0)/g.length).toFixed(1)} of ${FULL}`));
 if(!process.argv.includes('--dry'))writeFileSync(new URL('../sprout-of-order/puzzles.js',import.meta.url),`// Made by tools/make-sprouts.mjs. Each island is [seed, one perfect order], easy to hard.\nexport const PUZZLES=${JSON.stringify(out.map(l=>l.map(g=>[g[0],g[1]])))};\n`)}
else{const{d,tries}=workerData,[lo,hi,n]=WANT[d],got=[];for(let s=1;got.length<n&&s<=tries;s++){const rl=makeRules(s,d);
  /* Skip islands where a random order already does well. */
  let sum=0;for(let i=0;i<300;i++){const lv=Array(N).fill(0);for(const x of [...Array(N).keys()].sort(()=>Math.random()-.5))turn(rl,lv,x);sum+=total(lv)}const avg=sum/300;if(avg>31)continue;
  const c=solve(rl,hi+1);if(c.length<lo||c.length>hi)continue;got.push([s,c[Math.floor(c.length/2)],c.length,avg])}parentPort.postMessage(got)}
