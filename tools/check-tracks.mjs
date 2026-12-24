// Checks every track: props clear of the road, no close parallel stretches, and bots can finish. Run: node tools/check-tracks.mjs
import {TRACKS,solid} from '../crumb-cup/tracks.js';
import {World,LAPS} from '../crumb-cup/world.js';
const{hypot,sin,cos,abs,max,min}=Math;
for(const[i,t]of TRACKS.entries()){const warn=[];
 for(const p of t.solids){let m=1e9;for(const s of t.S){const dx=s.x-p.x,dz=s.z-p.z;let d;if(p.r)d=hypot(dx,dz)-p.r;else{const c=cos(p.a||0),n=sin(p.a||0),u=dx*c-dz*n,v=dx*n+dz*c;d=hypot(max(0,abs(u)-p.w/2),max(0,abs(v)-p.d/2))}m=min(m,d)}if(m<t.w+.35)warn.push(`${p.k}@${p.x},${p.z} is ${m.toFixed(1)} from centre line`)}
 for(const[x,z]of t.balls){const m=min(...t.S.map(s=>hypot(s.x-x,s.z-z)));if(m<t.w+1)warn.push(`ball@${x},${z} ${m.toFixed(1)}`)}
 let near=1e9,at;for(let a=0;a<t.N;a+=2)for(let b=a+24;b<t.N-24+a&&b<t.N;b+=2){const p=t.S[a],q=t.S[b],par=abs(p.tx*q.tx+p.tz*q.tz);if(par<.6)continue;const d=hypot(p.x-q.x,p.z-q.z);if(d<near){near=d;at=[p.x,p.z].map(Math.round)}}
 if(near<t.w*2+.4)warn.push(`roads ${near.toFixed(1)} apart near ${at}`);
 const edge=t.S.filter(s=>[-1,1].some(l=>!solid(t,s.x+s.tz*l*t.w,s.z-s.tx*l*t.w))).length;
 const laps=[];let falls=0,resc=0,maxB=0,unfinished=0,races=0;
 for(let g=0;g<5;g++){const w=new World();w.choose(i+1);for(let n=0;n<8;n++)w.add({nm:'Bot Long Name',co:n,bot:1});const r0=w.rescue.bind(w);w.rescue=p=>{resc++;r0(p)};w.start();let c=0;while(w.ph!=='end'&&c++<60*200){w.step(1/60);maxB=max(maxB,JSON.stringify(w.snap(1)).length);falls+=w.E.filter(e=>e[1]==='d'&&e.t===w.t).length;for(const p of w.P)if(!Number.isFinite(p.x+p.y+p.z+p.vx+p.h))throw Error('NaN '+t.name)}
  races++;for(const p of w.P)p.fin?laps.push(p.fin/LAPS):unfinished++}
 laps.sort((a,b)=>a-b);console.log(t.name,{length:t.len.toFixed(0),bestLap:laps[0]?.toFixed(1),medLap:laps[laps.length>>1]?.toFixed(1),unfinished:unfinished+'/'+races*8,falls,rescues:resc,narrowSamples:edge,snapBytes:maxB},warn.join('; ')||'layout ok')}
