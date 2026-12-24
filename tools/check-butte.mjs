// Checks Butte Heads: every tower can be climbed, and bot games finish with fair results. Run: node tools/check-butte.mjs
import {World,unpack,readIn,ROUNDS} from '../butte-heads/world.js';
import {build,BUTTES,H,C,gap} from '../butte-heads/climb.js';
const bad=m=>{throw Error(m)};
for(let b=0;b<4;b++){let lo=99,hi=0,n=0,items=0;for(let s=1;s<=250;s++){const T=build(b,s);if(T.L[0].d>90)bad(`no way up ${b}/${s}`);for(const l of T.L)if(l.d>90)bad(`dead end ${b}/${s}/${l.id}`);lo=Math.min(lo,T.L[0].d);hi=Math.max(hi,T.L[0].d);n+=T.L.length;items+=T.I.length;for(const l of T.L)for(const m of T.L)if(l.id&&m.id>l.id&&!m.top&&Math.abs(l.z-m.z)<.6&&Math.abs(gap(l.x,m.x))<(l.w+m.w)/2)bad('overlap')}
 console.log(BUTTES[b].nm+`: ${lo}-${hi} hops to the top, ${(n/250).toFixed(0)} ledges, ${(items/250).toFixed(0)} pickups`)}
for(const n of[1,2,4,8]){const by=BUTTES.map(()=>({r:0,first:[],fin:0,len:0,wet:0,butt:0}));let bytes=0,wins=Array(8).fill(0),gap8=[];
 for(let g=0;g<6;g++){const w=new World();for(let i=0;i<n;i++)w.add({nm:'Goat number '+i,co:i,bot:1});w.start();let k=0,seen=0;while(w.ph!=='over'&&k++<60*700){const was=w.ph;w.step(1/60);const s=by[w.T.bi];for(const e of w.E)if(e[0]>seen){seen=e[0];if(e[1]==='s')s.wet++;if(e[1]==='k')s.butt++;if(e[1]==='f'&&e[3]===1)s.first.push(w.rt)}
   for(const p of w.P){if(!Number.isFinite(p.x+p.z))bad('position');if(p.z>H+16||p.z<-4)bad('height '+p.z)}if(k%30===0){const m=JSON.stringify(w.snap(1));bytes=Math.max(bytes,m.length);unpack(JSON.parse(m))}
   if(was==='play'&&w.ph==='end'){s.r++;s.len+=w.rt;s.fin+=w.P.filter(p=>p.fin).length/n}}
  if(w.ph!=='over')bad('never ended '+w.ph+' '+w.w);const S=w.P.map(p=>p.score);wins[S.indexOf(Math.max(...S))]++;gap8.push(Math.max(...S)-Math.min(...S))}
 console.log(`${n} bots: most bytes ${bytes}, score spread ${gap8}`);by.forEach((s,i)=>console.log('   '+BUTTES[i].nm,JSON.stringify({first:s.first.length?(s.first.reduce((a,b)=>a+b)/s.first.length).toFixed(0)+'s':'-',summits:s.first.length+'/'+s.r,round:(s.len/s.r).toFixed(0)+'s',finished:(s.fin/s.r*100).toFixed(0)+'%',dunks:(s.wet/s.r/n).toFixed(1),butts:(s.butt/s.r).toFixed(1)})))}
/* People: butting steals a bell, the flood takes one, tiny taps still jump. */
{const w=new World(),a=w.add({nm:'a'}),b=w.add({nm:'b'});w.start();while(w.ph!=='play')w.step(1/60);w.step(1/60);b.bells=2;b.x=a.x+1.6;a.i=readIn([1,0,0,a.n+1]);for(let i=0;i<20;i++)w.step(1/60);if(a.bells!==1||b.bells!==1||!a.butts)bad('butt');a.i=readIn([0,0,a.jn+1,a.n]);let top=0;for(let i=0;i<30;i++){w.step(1/60);top=Math.max(top,a.z)}if(top<1.2)bad('tap jump '+top);while(!b.wet)w.step(1/60);if(b.bells)bad('dunk');while(b.wet)w.step(1/60);if(b.z<w.w+2)bad('dry');console.log('people: ok')}
