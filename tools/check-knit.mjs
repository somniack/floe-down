// Plays bot-only rounds of Knit Wits and checks balance, broken states and message size. Run: node tools/check-knit.mjs
import {World,readBoard,N,ROUNDS} from '../knit-wits/world.js';
for(const n of[2,4,6,8]){let win=0,last=0,un=0,sn=0,self=0,rounds=0,bytes=0,big=0,cl=0;
 for(let g=0;g<4;g++){const w=new World();for(let i=0;i<n;i++)w.add({nm:'Kitten Name',co:i,bot:1});w.start();let k=0;while(w.ph!=='over'&&k++<60*400){const was=w.ph;w.step(1/60);
   for(const e of w.E)if(e.t===w.t){if(e[1]==='x'){sn++;if(e[2]===e[3])self++}if(e[1]==='c'){cl++;big=Math.max(big,e[3])}}
   if(k%30===0){const s=JSON.stringify(w.snap(1));bytes=Math.max(bytes,s.length);const b=readBoard(w.board());if(b.some((v,i)=>v!==w.own[i]))throw Error('board code mismatch');for(const p of w.P){if(!Number.isFinite(p.x+p.z))throw Error('NaN');if(w.ph==='end'&&(w.V||p.tr.length))throw Error('round kept running after it ended')}for(let c=0;c<N;c++)if(w.yarn[c]&&!w.P.some(p=>p.id===w.yarn[c]&&p.tr.includes(c)))throw Error('loose yarn')}
   if(was==='play'&&w.ph==='end'){rounds++;const s=w.P.map(p=>p.got).sort((a,b)=>b-a);win+=s[0];last+=s.at(-1);un+=100-s.reduce((a,b)=>a+b)}}
  if(w.ph!=='over')throw Error('match never ended')}
 console.log(n+' bots',{rounds,winnerPct:(win/rounds).toFixed(0),lastPct:(last/rounds).toFixed(0),unclaimed:(un/rounds).toFixed(0),snipsPerRound:(sn/rounds).toFixed(1),selfSnips:self,claimsPerRound:(cl/rounds).toFixed(0),biggestClaim:big,maxBytes:bytes})}
