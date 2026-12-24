// Plays bot games of Boom Service and checks balance, walking, rules and message size. Run: node tools/check-boom.mjs
import {World,unpack,readIn,WIN,CHECK} from '../boom-service/world.js';
import {FLOORS,solid,walk,BODY} from '../boom-service/grid.js';
const bad=m=>{throw Error(m)};
for(const n of [2,4,8]){const by=FLOORS.map(()=>({r:0,time:0,ko:0,self:0,crush:0,back:0,win:0,items:0,late:0}));let bytes=0,sp=[];
 for(let g=0;g<8;g++){const w=new World();for(let i=0;i<n;i++)w.add({nm:'Bellhop '+i,co:i,bot:1});w.start();let k=0,seen=0,t=0;while(w.ph!=='over'&&k++<60*700){const was=w.ph;w.step(1/60);const s=by[w.fi];if(w.ph==='play')t+=1/60;
   for(const e of w.E)if(e[0]>seen){seen=e[0];if(e[1]==='k'){e[3]?e[3]===e[2]?s.self++:s.ko++:s.crush++}if(e[1]==='r')s.back++;if(e[1]==='p')s.items++;if(e[1]==='c')s.late++}
   for(const p of w.P){if(!Number.isFinite(p.x+p.z+p.h))bad('position');if(!p.out&&w.C[w.cell(p)]&&w.ph==='play')bad('inside a wall '+w.C[w.cell(p)])}
   if(k%15===0){const m=JSON.stringify(w.snap(k));bytes=Math.max(bytes,m.length);unpack(JSON.parse(m))}if(was==='play'&&w.ph==='end'){s.r++;s.time+=t;t=0;if(w.lw)s.win++}}
  if(w.ph!=='over')bad('never ended');const S=w.P.map(p=>p.score);sp.push(Math.max(...S)+'-'+Math.min(...S))}
 console.log(`${n} bots: most bytes ${bytes}, final scores ${sp.join(' ')}`);by.forEach((s,i)=>console.log('   '+FLOORS[i].nm,JSON.stringify(Object.fromEntries(Object.entries(s).filter(e=>e[0]!=='r').map(([k,v])=>[k,+(v/s.r).toFixed(1)])))))}
/* Walking: a slightly off push still rounds corners, and nobody ends up in a wall. */
const bare=()=>{const G={W:13,H:11,fi:0,C:new Uint8Array(143),B:[]};for(let z=1;z<11;z+=2)for(let x=1;x<13;x+=2)G.C[z*13+x]=1;return G};
{const G=bare(),p={x:2.4,z:0,h:0,spd:0};for(let i=0;i<60;i++)walk(p,{x:0,z:1},1/60,G);if(p.z<2)bad('corner '+p.x+','+p.z)}
{const G=bare();for(let k=0;k<200;k++){const p={x:0,z:0,h:0,spd:k%6};let a=0;for(let i=0;i<600;i++){if(i%20===0)a=Math.random()*6.3;walk(p,{x:Math.sin(a),z:Math.cos(a)},1/60,G);for(const u of[-BODY+.03,BODY-.03])for(const v of[-BODY+.03,BODY-.03])if(solid(G,Math.round(p.x+u),Math.round(p.z+v)))bad('in a pillar')}}}
/* Rules with people: a drop, walking off it, the blast, a pillow, kicks, trolley return. */
const set=()=>{const w=new World(),a=w.add({nm:'a'}),b=w.add({nm:'b'}),c=w.add({nm:'c'});w.start();while(w.ph!=='play')w.step(1/60);for(let i=0;i<w.C.length;i++)if(w.C[i]===2)w.C[i]=0;w.I=[];for(const p of[a,b,c])p.i=readIn([0,0,0]);w.step(1/60);return{w,a,b,c}},run=(w,t)=>{for(let i=0;i<t*60;i++)w.step(1/60)};
{const{w,a,b}=set();b.x=2;b.z=0;a.i=readIn([0,0,1]);w.step(1/60);if(w.B.length!==1)bad('drop');a.i=readIn([0,1,1]);run(w,1);if(a.z<2)bad('stuck on own cloche');run(w,1.6);if(!b.out||a.ko!==1||a.out)bad('blast')}
{const{w,a,b}=set();b.x=2;b.z=0;b.pil=1;a.i=readIn([0,0,1]);run(w,.1);a.i=readIn([0,1,1]);run(w,2.5);if(b.out||b.pil)bad('pillow')}
{const{w,a}=set();a.kick=1;a.max=1;w.B.push({id:99,o:a.id,x:3,z:0,t:2,r:2,fly:0,k:null,f:0});a.i=readIn([1,0,0]);run(w,1.4);if(w.B[0].x<8)bad('kick '+w.B[0].x)}
{const{w,a,b}=set();a.out=1;a.x=-1.55;a.z=4;a.cd=0;b.x=2;b.z=4;w.pt=80;a.i=readIn([0,0,1]);run(w,3.4);if(!b.out||a.out)bad('trolley '+b.out+a.out)}
console.log('people: ok');
