// Plays bot-only matches of Odd Bot Out: balance, broken states, message size, and that the shared
// snapshot never gives away which robot is whose. Run: node tools/check-oddbot.mjs
import {World,NB,unpack,X2,Z2,hueAt} from '../odd-bot-out/world.js';
for(const n of[2,4,6,8]){let R=0,hit=0,miss=0,caught=[0,0],spots=0,win=0,last=0,bytes=0,secret=0,late=0,calls=0;
 for(let g=0;g<6;g++){const w=new World();for(let i=0;i<n;i++)w.add({nm:'Robot Name'+i,co:i,bot:1});w.start();let k=0,seen=0;while(w.ph!=='over'&&k++<60*400){const was=w.ph,c=w.call;w.step(1/60);
   for(const e of w.E)if(e[0]>seen){seen=e[0];const t=e[1];if(t==='k')hit++;if(t==='n')miss++;if(t==='o')caught[e[3]]++;if(t==='b')spots++}
   if(c&&!w.call&&c.k==='c'){calls++;late+=w.B.filter(b=>!b.by&&!b.down&&hueAt(b.x,b.z)!==c.c).length}
   if(k%20===0){for(const b of w.B)if(!Number.isFinite(b.x+b.z+b.h+b.vx)||Math.abs(b.x)>X2||Math.abs(b.z)>Z2)throw Error('bad robot');
    const ids=w.P.filter(p=>p.b>=0);if(ids.some(p=>w.B[p.b].by!==p.id)||w.B.filter(b=>b.by).length!==ids.length)throw Error('ownership broken');
    const s=JSON.stringify(w.snap(1));bytes=Math.max(bytes,s.length);unpack(JSON.parse(s));
    /* Hand a hidden player a different robot: what everyone receives must not change at all. */
    const p=ids.find(p=>p.blown<=0),i=w.B.findIndex(b=>!b.by);if(p){const b=p.b;w.B[b].by=0;w.B[i].by=p.id;p.b=i;if(JSON.stringify(w.snap(1))!==s)throw Error('snapshot gives players away');w.B[i].by=0;w.B[b].by=p.id;p.b=b;secret++}}
   if(was==='play'&&w.ph==='end'){R++;const s=w.P.map(p=>p.got).sort((a,b)=>b-a);win+=s[0];last+=s.at(-1)}}
  if(w.ph!=='over')throw Error('match never ended')}
 console.log(n+' bots',JSON.stringify({rounds:R,winner:(win/R).toFixed(1),last:(last/R).toFixed(1),zapsHit:(hit/R).toFixed(1),zapsWrong:(miss/R).toFixed(1),caughtMoving:(caught[0]/R).toFixed(1),caughtOffColour:(caught[1]/R).toFixed(1),spots:(spots/R).toFixed(1),robotsLatePerCall:(late/calls).toFixed(1),maxBytes:bytes,secretChecks:secret}))}
