// Plays bot-only matches of Dung Ho! and checks balance, broken physics and message size. Run: node tools/check-dungho.mjs
import {World,YARDS,X2,Z2,unpack} from '../dung-ho/world.js';
for(const n of[2,4,6,8]){const by=YARDS.map(()=>({r:0,pts:0,banks:0,big:0,gap:0,left:0}));let flips=0,bytes=0,fast=0,idle=0,sides=0;
 for(let g=0;g<4;g++){const w=new World();for(let i=0;i<n;i++)w.add({nm:'Beetle Name'+i,co:i,bot:1});w.start();let k=0,seen=0;while(w.ph!=='over'&&k++<60*400){const was=w.ph;w.step(1/60);const s=by[w.yi];
   for(const e of w.E)if(e[0]>seen){seen=e[0];if(e[1]==='b'){s.banks++;s.big=Math.max(s.big,e[3])}if(e[1]==='x')flips++}
   for(const o of[...w.P,...w.B]){if(!Number.isFinite(o.x+o.z+o.vx+o.vz))throw Error('broken position');if(Math.abs(o.x)>X2+.6||Math.abs(o.z)>Z2+.6)throw Error('left the yard '+o.x+','+o.z);fast=Math.max(fast,Math.hypot(o.vx,o.vz))}
   for(const b of w.B)if(b.idle>7.98)idle++;if(k%30===0){const m=JSON.stringify(w.snap(1));bytes=Math.max(bytes,m.length);unpack(JSON.parse(m))}
   if(was==='play'&&w.ph==='end'){s.r++;s.pts+=w.pts[0]+w.pts[1];s.gap+=Math.abs(w.pts[0]-w.pts[1]);s.left+=w.pts[0]>w.pts[1]?1:0}}
  if(w.ph!=='over')throw Error('match never ended')}
 console.log(n+' bots',JSON.stringify({flipsPerRound:(flips/12).toFixed(1),topSpeed:fast.toFixed(0),abandoned:idle,maxBytes:bytes}));for(const[i,s]of by.entries())console.log('   '+YARDS[i].nm,JSON.stringify({points:(s.pts/s.r).toFixed(1),banks:(s.banks/s.r).toFixed(1),average:(s.pts/s.banks).toFixed(1),biggest:s.big,gap:(s.gap/s.r).toFixed(1),leftWins:s.left+'/'+s.r}))}
