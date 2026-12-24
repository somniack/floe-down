// The printed sea: flat inks, curling foam, isles with pines, piers, the whirlpool, and a red sun behind it all.
import {COLS} from '../shared/util.js';
import {T,scene,hemi,sun,merge,canvasTex,SP,O} from '../shared/stage.js';
import {toon,INK,hull,inked} from '../shared/toon.js';
import {SEAS,RAD,DOCK,PORT,WHIRL,swell} from './chart.js';
const{sin,cos,PI,random,max,min,hypot}=Math,cyl=(a,b,h,n=12)=>new T.CylinderGeometry(a,b,h,n),box=new T.BoxGeometry(1,1,1);
export const PAPER='#f6ead0',WOOD='#a8683c',WOOD2='#7c4527',DARK='#1b2447';
hemi.color.set('#ffffff');hemi.groundColor.set('#8fa6c4');hemi.intensity=1.7;sun.color.set('#fff1dc');sun.intensity=2.1;
/* Sky: a printed gradient, coral at the horizon. */
scene.background=canvasTex(4,512,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#2f5f93');q.addColorStop(.16,'#8fb6bd');q.addColorStop(.34,'#f3dfb8');q.addColorStop(.5,'#f2a27a');g.fillStyle=q;g.fillRect(0,0,w,h)});
const flat=(c,o)=>new T.MeshBasicMaterial({color:c,fog:false,...o});const back=new T.Group();scene.add(back);
{const s=new T.Mesh(new T.CircleGeometry(17,64),flat('#e23b2a'));s.position.set(20,19,-150);back.add(s);
 const hill=(x,z,w,h,c,snow)=>{const S=new T.Shape(),n=26;S.moveTo(-w,0);for(let i=0;i<=n;i++){const u=i/n*2-1;S.lineTo(u*w,h*Math.pow(1-Math.abs(u),1.45)+(Math.abs(u)<.07?-h*.05:0))}S.lineTo(w,0);const m=new T.Mesh(new T.ShapeGeometry(S),flat(c));m.position.set(x,-1,z);back.add(m);if(snow){const K=new T.Shape(),t=.36;for(let i=0;i<=16;i++){const u=(i/16*2-1)*t;K[i?'lineTo':'moveTo'](u*w,h*Math.pow(1-Math.abs(u),1.45)+(Math.abs(u)<.07?-h*.05:0))}for(let i=8;i>=0;i--){const u=(i/8*2-1)*t*.86;K.lineTo(u*w,h*(.44+(i%2?.14:-.02)))}const k=new T.Mesh(new T.ShapeGeometry(K),flat(PAPER));k.position.set(x,-1,z+.5);back.add(k)}};
 hill(-34,-145,52,34,'#33598c',1);hill(38,-140,44,11,'#6c93a6');hill(-88,-138,50,13,'#5b84a0');hill(95,-142,50,16,'#4e7798')}
/* ---------- water ---------- */
const V3=T.Vector3,uni={t:{value:0},isl:{value:Array.from({length:8},()=>new V3(0,0,-9))},wh:{value:0},late:{value:0},c0:{value:new T.Color('#1d3f78')},c1:{value:new T.Color('#2c62a0')},c2:{value:new T.Color('#5595b8')},c3:{value:new T.Color('#a9cfcb')},foam:{value:new T.Color(PAPER)},ink:{value:new T.Color('#14264f')},far:{value:new T.Color('#e9a583')}};
const seaM=new T.ShaderMaterial({uniforms:uni,vertexShader:`uniform float t,wh;varying vec2 p;varying float h,fd;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xz;float e=smoothstep(64.,46.,length(p));h=.34*sin(p.x*.24+t*1.1)+.26*sin(p.y*.31-t*.9+p.x*.12)+.1*sin((p.x+p.y)*.62+t*1.7);w.y+=h*e;if(wh>.5)w.y-=2.6*exp(-dot(p,p)/11.);vec4 v=viewMatrix*w;fd=-v.z;gl_Position=projectionMatrix*v;}`,
fragmentShader:`uniform float t,wh,late;uniform vec3 isl[8],c0,c1,c2,c3,foam,ink,far;varying vec2 p;varying float h,fd;
float hs(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float aa(float v){float w=fwidth(v)+1e-4;return smoothstep(-w,w,v);}
void main(){float r=length(p),n=ns(p*.42+vec2(t*.16,-t*.1)),m=ns(p*1.15+vec2(-t*.24,t*.2)),k=h/.7*.5+.5+(n-.5)*.55;
 vec3 c=mix(c0,c1,aa(k-.34));c=mix(c,c2,aa(k-.6));c=mix(c,c3,aa(k-.8+m*.08));
 /* carved lines that follow the swell */
 float l=abs(fract(k*7.)-.5)*2.;c=mix(c,ink,(1.-smoothstep(.0,.16+fwidth(k*7.),l))*.28*step(.2,k)*(1.-smoothstep(45.,90.,fd)));
 /* clawed foam on the crests */
 float claw=k+(m-.5)*.42+.09*sin(p.x*3.1+m*9.)*step(.5,n);c=mix(c,ink,aa(claw-.955)*.9);c=mix(c,foam,aa(claw-1.));
 float dots=length(fract(p*1.6+n)-.5);c=mix(c,foam,aa(claw-.9)*aa(.13-dots)*step(.55,hs(floor(p*1.6+n))));
 /* surf round the isles and the edge */
 for(int i=0;i<8;i++){if(isl[i].z<0.)continue;float d=length(p-isl[i].xy)-isl[i].z+(m-.5)*.9;c=mix(c,c3,aa(1.9-d));float q=.5+.25*sin(t*1.6+float(i));c=mix(c,foam,aa(q+.28-d));c=mix(c,foam,aa(.09-abs(d-q-.95))*.95);}
 float e=r-${RAD.toFixed(1)};c=mix(c,c0*.8,aa(e+.4));c=mix(c,foam,aa(.22-abs(e+.4+(m-.5)*1.1)));c=mix(c,foam,aa(.1-abs(e-1.1+(n-.5)*1.4))*.8);
 if(wh>.5&&r<${WHIRL.toFixed(1)}){float a=atan(p.x,p.y),s=sin(a*3.+r*1.15-t*3.6+m*1.2),f=1.-r/${WHIRL.toFixed(1)};c=mix(c,c0,f*.75);c=mix(c,foam,aa(s-.93+f*.35)*smoothstep(0.,.18,f));c=mix(c,ink,aa(1.35-r));}
 c=mix(c,far,late*.1);c=mix(c,far,smoothstep(70.,150.,fd)*.85);gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`});
const g=new T.PlaneGeometry(136,136,170,170);g.rotateX(-PI/2);const water=new T.Mesh(g,seaM);scene.add(water);const rim=new T.Mesh(new T.RingGeometry(64,420,60,1),seaM);rim.geometry.rotateX(-PI/2);rim.position.y=-.02;rim.frustumCulled=false;scene.add(rim);
/* ---------- isles ---------- */
const pine=(P,x,y,z,s,a)=>{P.push([cyl(.11*s,.2*s,1.7*s),'#6b3a22',[x,y+.8*s,z],[1,1,1],[0,0,a]]);for(const[u,v,w,q]of[[-.5,1.55,0,.8],[.55,1.95,.1,.7],[0,2.45,-.05,.62]])P.push([SP,'#2f6b57',[x+u*s-a*v*s*.8,y+v*s,z+w*s],[q*s,.26*s,q*.8*s]],[SP,'#4f9072',[x+u*s-a*v*s*.8,y+(v+.12)*s,z+w*s],[q*.7*s,.2*s,q*.56*s]])};
const isles=SEAS.map((S,k)=>{const G=new T.Group();S.isles.forEach(([x,z,r],i)=>{const P=[],n=6+i;for(let j=0;j<n;j++){const a=j/n*PI*2+i,d=r*.55;P.push([new T.DodecahedronGeometry(1,0),j%2?'#8d8a86':'#a9a49a',[sin(a)*d,.1,cos(a)*d],[r*.46,r*(.3+(j*7%5)*.05),r*.46],[j,a,0]])}P.push([SP,'#d9c08a',[0,.0,0],[r*.96,.36,r*.96]],[SP,'#7fae6b',[0,r*.2,0],[r*.7,r*.34,r*.7]]);pine(P,-.15*r,r*.35,0,.62+r*.26,.22);if(r>1.8)pine(P,.38*r,r*.3,.22*r,.5+r*.14,-.25);if(i===0&&k===0)P.push([cyl(.09,.09,2.6),'#e23b2a',[1.4,1.6,1.5]],[cyl(.09,.09,2.6),'#e23b2a',[2.9,1.6,.7],[1,1,1]],[box,'#e23b2a',[2.15,2.9,1.1],[2.5,.2,.26],[0,.49,0]],[box,'#e23b2a',[2.15,2.45,1.1],[1.9,.13,.18],[0,.49,0]]);const o=inked(merge(P),.07);o.position.set(x,0,z);G.add(o)});scene.add(G);return G});
/* ---------- piers ---------- */
const plank=(()=>{const P=[];for(let i=0;i<9;i++)P.push([box,i%2?WOOD:'#bb7a49',[0,.75,-3.2+i*.8],[2,.16,.72]]);for(const z of[-3,0,3])for(const x of[-1,1])P.push([cyl(.15,.15,2.2),WOOD2,[x,.2,z]]);P.push([box,WOOD,[0,.95,5.6],[4.4,.5,3.6]],[box,'#f0dfb8',[-.9,1.9,6],[1.9,1.5,1.9]]);return merge(P)})(),roofG=merge([[new T.ConeGeometry(1.75,1.2,4),'#fff',[-.9,3.2,6],[1,1,1],[0,PI/4,0]]]),coinG=cyl(.4,.4,.16,18),coinI=hull(coinG,.05),GOLD=new T.MeshToonMaterial({color:'#ffc93c',gradientMap:toon.gradientMap});
const piers=new Map();function build(p){const G=new T.Group(),c=new T.MeshToonMaterial({color:COLS[p.co],gradientMap:toon.gradientMap}),roof=new T.Mesh(roofG,c),port=new T.Mesh(new T.RingGeometry(PORT-.28,PORT,48),new T.MeshBasicMaterial({color:COLS[p.co],transparent:true,opacity:.95,depthWrite:false,depthTest:false})),fill=new T.Mesh(new T.CircleGeometry(PORT-.28,48),new T.MeshBasicMaterial({color:COLS[p.co],transparent:true,opacity:.3,depthWrite:false,depthTest:false}));const ship=inked(plank,.05);ship.position.z=5.8;const rf=new T.Mesh(hull(roofG,.05),INK);ship.add(roof,rf);
 const flag=new T.Mesh(new T.PlaneGeometry(1.7,1.05,8,1),new T.MeshBasicMaterial({color:COLS[p.co],side:2}));flag.geometry.translate(.85,0,0);flag.position.set(1.5,4.7,6);const pole=new T.Mesh(cyl(.07,.07,4.6),INK);pole.material=new T.MeshBasicMaterial({color:DARK});pole.position.set(1.5,3,6);ship.add(flag,pole);for(const m of[port,fill]){m.rotation.x=-PI/2;m.position.y=.2;m.renderOrder=2}const pile=new T.Group();pile.position.set(0,.85,1.6);ship.add(pile);G.add(ship,port,fill);scene.add(G);return{G,c,port,fill,flag,pile,n:-1,k:0}}
export const pierPop=id=>{const o=piers.get(id);if(o)o.k=1};
function drawPiers(P,T0){const seen=new Set();for(const p of P){seen.add(p.id);let o=piers.get(p.id);if(!o)piers.set(p.id,o=build(p));for(const m of[o.c,o.port.material,o.fill.material,o.flag.material])m.color.set(COLS[p.co]);o.G.position.set(sin(p.a)*DOCK,0,cos(p.a)*DOCK);o.G.rotation.y=p.a;o.k=max(0,o.k-.02);o.port.scale.setScalar(1+o.k*.25+sin(T0*2.4)*.015);o.fill.material.opacity=.24+o.k*.5+(p.load?.12+sin(T0*6)*.08:0);
  const A=o.flag.geometry.attributes.position;for(let i=0;i<A.count;i++)A.setZ(i,sin(A.getX(i)*3-T0*6)*.16*A.getX(i));A.needsUpdate=true;
  const n=min(40,Math.ceil(p.score/3));if(n!==o.n){while(o.pile.children.length>n)o.pile.remove(o.pile.children.at(-1));while(o.pile.children.length<n){const i=o.pile.children.length,s=i%5,c=new T.Group();c.add(new T.Mesh(coinG,GOLD),new T.Mesh(coinI,INK));c.position.set([-.5,.45,0,-.5,.5][s],Math.floor(i/5)*.17+.08,[0,.05,-.75,-1.4,-1.35][s]);o.pile.add(c)}o.n=n}o.pile.scale.setScalar(1+o.k*.2)}
 for(const[i,o]of piers)if(!seen.has(i)){scene.remove(o.G);piers.delete(i)}}
let was=-1,lateK=0;
export function drawSea(V,dt,T0,late){if(was!==V.fi){was=V.fi;isles.forEach((g,i)=>g.visible=i===was);uni.isl.value.forEach((v,i)=>{const s=SEAS[was].isles[i];s?v.set(s[0],s[1],s[2]):v.set(0,0,-9)});uni.wh.value=SEAS[was].whirl?1:0}uni.t.value=V.t%600;lateK+=((late?1:0)-lateK)*min(1,dt*2);uni.late.value=lateK*2;drawPiers(V.P,T0)}
export const seaY=(x,z,t,fi)=>swell(x,z,t%600,SEAS[fi].whirl);
