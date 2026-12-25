// Tries the sharpness governor on pretend computers. Run: node tools/check-quality.mjs
import {Quality,levels} from '../shared/quality.js';
const ok=(c,m)=>{if(!c)throw Error(m)};
/* A computer: gpu is the milliseconds to draw the best picture at pixel ratio 2, cpu the rest of a frame, hz the screen. */
const cost=(l,c)=>c.cpu+c.gpu*(l.pr/2)**2*(l.sh===2?1:l.sh?.93:.8);
function run(c,secs,was,pr=2){const q=new Quality(pr,was),v=1000/(c.hz||60),log=[];let t=0,late=0,n=0,k=0;while(t<secs*1000){const x=c.at?.(t)??c,ms=cost(q.level,x),d=Math.max(1,Math.ceil(ms/v-1e-6))*v+(++k%97?0:c.hitch||0);t+=d;if(q.frame(d))log.push([+(t/1000).toFixed(1),q.at]);if(t>secs*600){n++;if(d>v*1.5)late++}}return{q,log,late:late/n}}
let r=run({gpu:6,cpu:3},60);ok(!r.log.length,'a fast computer was changed');
r=run({gpu:6,cpu:3,hitch:180},60);ok(!r.log.length,'a single hitch changed the picture');
r=run({gpu:6,cpu:3,hz:120},60);ok(!r.log.length,'a 120 Hz screen was changed');
for(const gpu of[24,40,60]){r=run({gpu,cpu:3},90);ok(r.q.at>0&&r.late<.05,`gpu ${gpu}: still late ${r.late} at ${r.q.at}`);ok(r.log[0][0]<4,'too slow to react');const ups=r.log.filter((e,i)=>i&&e[1]<r.log[i-1][1]).length;ok(ups<=2,'keeps flickering '+JSON.stringify(r.log))}
r=run({gpu:400,cpu:3},40);ok(r.q.at===levels(2).length-1&&!r.q.stuck,'a very slow computer should stay at the plainest '+JSON.stringify(r.log));
r=run({gpu:6,cpu:3,hz:30},40);ok(r.q.stuck&&r.q.at===0,'a 30 Hz screen lost its sharpness '+JSON.stringify(r.log));ok(r.log.at(-1)[0]<15,'took too long to give the picture back');
r=run({gpu:4,cpu:40},40);ok(r.q.stuck&&r.q.at===0,'a busy processor lost its sharpness');
/* Slow for a while, then free again: the picture comes back. */
r=run({at:t=>t<15000?{gpu:50,cpu:3}:{gpu:6,cpu:3},gpu:6,cpu:3},240);ok(r.q.at===0,'did not recover '+JSON.stringify(r.log));
/* The next game starts where this one ended, and an ordinary screen has its own steps. */
ok(new Quality(2,{at:3}).at===3&&new Quality(1,{at:99}).at===levels(1).length-1,'did not carry over');r=run({gpu:120,cpu:3},60,null,1);ok(r.late<.05,'ordinary screen still late');
console.log('Quality: fast computers keep the full picture, slow ones get a smooth one.');
