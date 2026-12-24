// Plays bot-only matches of Coop d'État and checks yards, collisions, pace and message size. Run: node tools/check-coop.mjs
import {World,YARDS,SPIRAL,GX,GZ,N,HX,HZ,cell,unpack} from '../coop-detat/world.js';
if(new Set(SPIRAL).size!==N||SPIRAL.length!==N)throw Error('stones miss some cells');
for(const Y of YARDS){const open=c=>!Y.wall(c%GX,Math.floor(c/GX)),seen=new Set([0]),L=[0];while(L.length){const c=L.pop(),i=c%GX,j=Math.floor(c/GX);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b,n=y*GX+x;if(x>=0&&y>=0&&x<GX&&y<GZ&&open(n)&&!seen.has(n)){seen.add(n);L.push(n)}}}for(let c=0;c<N;c++)if(open(c)&&!seen.has(c))throw Error(Y.nm+' has a sealed cell')}
for(const n of[2,4,8]){let rounds=0,time=0,late=0,ko=0,own=0,crush=0,draws=0,lay=0,toss=0,kick=0,pots=0,rail=0,bytes=0,evs=0;const yard=YARDS.map(()=>[0,0]);
 for(let g=0;g<4;g++){const w=new World();for(let i=0;i<n;i++)w.add({nm:'Hen Longname'+i,co:i,bot:1});w.start();let k=0,seen=0,t0=0;
  while(w.ph!=='over'&&k++<60*700){const was=w.ph;w.step(1/60);if(was==='count'&&w.ph==='play')t0=w.t;
   for(const e of w.E)if(e[0]>seen){seen=e[0];if(e[1]==='o'){const by=w.P.find(p=>p.id===e[3]);if(!e[3])crush++;else if(e[3]===e[2])own++;else{ko++;if(by?.out&&by.at<w.t-.8)rail++}}if(e[1]==='l')lay++;if(e[1]==='t')toss++;if(e[1]==='k')kick++;if(e[1]==='h')pots++}
   if(w.ph==='play')for(const p of w.P){if(!Number.isFinite(p.x+p.z+p.vx+p.vz))throw Error('broken position');if(!p.out&&'#xb'.includes(w.G[cell(p.x,p.z)]))throw Error(`hen inside a ${w.G[cell(p.x,p.z)]}`);if(!p.out&&(Math.abs(p.x)>HX+.15||Math.abs(p.z)>HZ+.15))throw Error('hen left the yard')}
   evs=Math.max(evs,w.E.length);if(k%20===0){const m=JSON.stringify(w.snap(1));bytes=Math.max(bytes,m.length);unpack(JSON.parse(m))}
   if(was==='play'&&w.ph==='end'){rounds++;const s=w.t-t0;time+=s;if(w.cl>=0)late++;if(!w.champ)draws++;yard[w.yi][0]++;yard[w.yi][1]+=s}}
  if(w.ph!=='over')throw Error('match never ended')}
 console.log(n+' hens',JSON.stringify({rounds,secs:(time/rounds).toFixed(0),stonesFell:late,draws,perRound:{eggs:(lay/rounds).toFixed(0),knockouts:(ko/rounds).toFixed(1),ownGoals:(own/rounds).toFixed(1),crushed:(crush/rounds).toFixed(1),lobs:(toss/rounds).toFixed(1),fromWall:(rail/rounds).toFixed(1),kicks:(kick/rounds).toFixed(1),pans:(pots/rounds).toFixed(1)},maxBytes:bytes,maxEvents:evs}),yard.map(([a,b],i)=>YARDS[i].nm+' '+(b/a).toFixed(0)+'s').join(', '))}
