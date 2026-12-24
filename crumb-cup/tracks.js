// The tracks. To add one: give it a loop of [x,z] points, ground to drive on and some props.
//   ground  rectangles you can stand on; anywhere else you fall
//   props   k = model name; r (round) or w,d,a (box) makes it solid; neither makes it decoration
//   ramps   start point, heading a, length, width, height
//   slicks  slippery spills; holes swallow cars and balls; balls roll when hit
const{sin,cos,hypot,PI,round}=Math;
const L=-PI/2; // heading towards -x
export const TRACKS=[
{name:'Breakfast table',look:'kitchen',w:2.3,items:[.16,.45,.74],
 loop:[[-26,12],[-10,15],[4,13],[9,5],[16,2],[23,8],[30,3],[28,-10],[18,-16],[8,-11],[0,-4],[-8,-8],[-13,-16],[-24,-16],[-31,-6],[-31,5]],
 ground:[{x:0,z:0,w:78,d:46}],
 slicks:[{x:-12,z:13.6,r:2.1,k:'milk'},{x:28,z:-8,r:1.9,k:'jam'}],
 props:[{k:'plate',x:-18,z:-2,r:6.6},{k:'mug',x:18.5,z:-7,r:2.7},{k:'carton',x:-1,z:5,w:4.4,d:4.4,a:.3},{k:'juice',x:15.5,z:12,r:1.8},{k:'toast',x:-2,z:-15,w:5,d:5,a:.5},{k:'bowl',x:33,z:17,r:4},{k:'jar',x:-34,z:18,r:2.1},{k:'spoon',x:18,z:19,a:1.4},{k:'knife',x:-4,z:20.5,a:1.5},{k:'berry',x:22.8,z:2.2,r:.9},{k:'berry',x:21,z:1,r:.8},{k:'berry',x:9,z:-3.5,r:.9}]},
{name:'Pool hall',look:'pool',w:2.4,items:[.12,.38,.62,.88],
 loop:[[-29,-6],[-29,6],[-20,13.5],[-9,9.5],[0,0],[9,-9.5],[20,-13.5],[29,-6],[29,6],[20,13.5],[9,9.5],[0,0],[-9,-9.5],[-20,-13.5]],
 ground:[{x:0,z:0,w:78,d:46}],cushion:{x:34.5,z:18.5},
 holes:[[-34,-18],[34,-18],[-34,18],[34,18],[0,-19],[0,19]].map(([x,z])=>({x,z,r:2.3})),
 balls:[[14.5,0],[17,-1.4],[17,1.4],[19.5,-2.8],[19.5,0],[19.5,2.8],[-18,0],[-11,.5],[0,11],[0,-11]],props:[{k:'cue',x:-19,z:3.9,a:1.45},{k:'chalk',x:-20,z:-4,w:1.5,d:1.5,a:.4}]},
{name:'Workbench',look:'bench',w:2.2,items:[.2,.5,.8],
 loop:[[-24,13],[-12,12],[0,12],[12,12],[24,15],[32,8],[26,1],[16,4],[10,-1],[17,-7],[28,-7.5],[33,-13],[26,-18],[12,-17],[0,-17],[-12,-17],[-25,-18],[-32,-11],[-26,-4.5],[-15,-6],[-10,0],[-18,5],[-30,4],[-33,10]],
 ground:[{x:-21,z:0,w:37,d:46},{x:21,z:0,w:37,d:46},{x:0,z:12,w:12,d:5.4,k:'ruler'}],
 ramps:[{x:6.6,z:-17,a:L,len:4,w:4.8,h:1.25}],
 slicks:[{x:25,z:-7.4,r:1.9,k:'oil'},{x:-25,z:-4.6,r:1.7,k:'oil'}],
 props:[{k:'tape',x:21,z:9,r:2.4},{k:'paint',x:-20,z:-11.3,r:2.6},{k:'block',x:23,z:-12.7,w:6,d:2.2,a:.05},{k:'block',x:-25,z:8.7,w:4,d:1.8,a:.1},{k:'hammer',x:-9,z:18.5,a:1.45},{k:'driver',x:21,z:20.6,a:1.6},{k:'mug',x:35.5,z:-1.5,r:2.2},{k:'block',x:-5.2,z:5,w:1.8,d:4,a:.2}]},
{name:'Desk at night',look:'desk',w:2.2,items:[.14,.4,.66,.9],
 loop:[[-30,11],[-19,15],[-8,10],[2,15.5],[14,17],[27,14],[32,5],[23,-1],[11,3.5],[1,1],[-3,-8],[7,-12],[20,-9],[31,-12],[25,-19],[8,-19.5],[-9,-19],[-18,-13],[-15,-4],[-23,1],[-32,-4],[-36,4]],
 ground:[{x:0,z:0,w:82,d:48}],
 ramps:[{x:9,z:-19.5,a:L,len:3.6,w:5,h:.9}],
 slicks:[{x:-5,z:11,r:1.8,k:'ink'}],
 props:[{k:'keyboard',x:17,z:9.6,w:13,d:4.4,a:-.05},{k:'books',x:13.3,z:-4.3,w:7.4,d:3.4,a:-.2},{k:'mug',x:-6,z:4,r:2.3},{k:'lamp',x:-29,z:-14,r:3.4},{k:'mouse',x:33,z:18.5,w:2.4,d:3.6,a:.4},{k:'pencil',x:-24,z:6.4,a:1.35},{k:'note',x:-32,z:19,a:.2},{k:'note',x:36,z:-4,a:-.3},{k:'eraser',x:-8.5,z:-11.5,w:2.6,d:1.4,a:.8},{k:'pencil',x:13,z:-15.5,a:1.62}]}
];
/* Turn the loop into evenly spaced samples with directions; everything else works in sample numbers. */
export const STEP=.5;
function build(t){const P=t.loop,n=P.length,raw=[];
 for(let i=0;i<n;i++){const[a,b,c,d]=[P[(i+n-1)%n],P[i],P[(i+1)%n],P[(i+2)%n]];for(let j=0;j<40;j++){const u=j/40,f=k=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u);raw.push([f(0),f(1)])}}
 const D=[0];for(let i=0;i<raw.length;i++){const q=raw[(i+1)%raw.length];D.push(D[i]+hypot(q[0]-raw[i][0],q[1]-raw[i][1]))}
 const len=D.at(-1),N=round(len/STEP),S=[];let j=0;for(let i=0;i<N;i++){const g=i/N*len;while(D[j+1]<g)j++;const u=(g-D[j])/(D[j+1]-D[j]),a=raw[j],b=raw[(j+1)%raw.length];S.push({x:a[0]+(b[0]-a[0])*u,z:a[1]+(b[1]-a[1])*u})}
 S.forEach((s,i)=>{const a=S[(i+N-1)%N],b=S[(i+1)%N],l=hypot(b.x-a.x,b.z-a.z);s.tx=(b.x-a.x)/l;s.tz=(b.z-a.z)/l;s.h=Math.atan2(s.tx,s.tz)});
 Object.assign(t,{S,N,len,holes:t.holes||[],ramps:t.ramps||[],slicks:t.slicks||[],balls:t.balls||[]});
 t.solids=t.props.filter(p=>p.r||p.w);
 /* Safe places to put a car back: on the ground, with a run-up before any jump. */
 const bad=S.map(s=>!solid(t,s.x,s.z)||t.ramps.some(r=>hypot(r.x-s.x,r.z-s.z)<r.len+1));
 S.forEach((s,i)=>{s.safe=true;for(let k=-4;k<=26;k++)if(bad[(i+k+N)%N]){s.safe=false;break}});return t}
export const solid=(t,x,z)=>t.ground.some(g=>Math.abs(x-g.x)<g.w/2&&Math.abs(z-g.z)<g.d/2)&&!t.holes?.some(h=>hypot(x-h.x,z-h.z)<h.r);
/* Ramp under a point, as {y, slope along travel} */
export function rampAt(t,x,z){for(const r of t.ramps){const dx=x-r.x,dz=z-r.z,sn=sin(r.a),cs=cos(r.a),u=dx*sn+dz*cs,v=dx*cs-dz*sn;if(u>=0&&u<=r.len&&Math.abs(v)<r.w/2)return{y:r.h*u/r.len,r}}return null}
TRACKS.forEach(build);
