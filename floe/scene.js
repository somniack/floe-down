// Sky, sea, icebergs, snowfall and the ice floe itself.
import {T,scene,mat,mesh,calm,O,C} from '../shared/stage.js';
import {lerp} from '../shared/util.js';
import {hiss} from '../shared/audio.js';
import {TILES} from './world.js';
const{sin,cos,hypot,min,max,abs,PI,floor,round,exp,atan2,random}=Math;
scene.fog=new T.Fog('#ffd9b4',45,190);
{const g=new T.SphereGeometry(180,32,16),m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color('#ffd9b4')},b:{value:new T.Color('#5cc1d6')},s:{value:new T.Vector3(-.55,.16,-.82).normalize()}},vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 v;uniform vec3 a,b,s;void main(){vec3 n=normalize(v);vec3 c=mix(a,b,smoothstep(0.,.42,n.y));float d=dot(n,s);c=mix(c,vec3(1.,.93,.72),smoothstep(.9945,.996,d));c+=vec3(.35,.18,.05)*pow(max(d,0.),18.);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'});scene.add(new T.Mesh(g,m))}
export const sea=new T.Mesh(new T.PlaneGeometry(380,380,90,90).rotateX(-PI/2),new T.ShaderMaterial({uniforms:{t:{value:0},rad:{value:9},far:{value:50},deep:{value:new T.Color('#0a6a82')},lite:{value:new T.Color('#2aa9b8')},foam:{value:new T.Color('#c9f3f5')},hz:{value:new T.Color('#ffd9b4')}},
 vertexShader:'uniform float t;varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);p.y+=.16*sin(p.x*.35+t)+.16*sin(p.z*.42+t*1.3);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:`uniform float t,rad,far;uniform vec3 deep,lite,foam,hz;varying vec3 w;
 vec2 h(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
 float vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=8.,b=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=.5+.4*sin(t*.7+6.28*h(i+g));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
 void main(){float d=length(w.xz),e=distance(cameraPosition,w);float v=vor(w.xz*.42);float near=1.-smoothstep(rad,rad+7.,d);vec3 c=mix(deep,lite,near*.75+.12*sin(w.x*.2+w.z*.3+t*.5));
 float ln=1.-smoothstep(.03,.09,v);c=mix(c,foam,ln*(.1+.42*near)*(1.-smoothstep(25.,90.,e)));
 float sp=pow(max(0.,1.-abs(w.x+w.z*.67+14.)/(16.+abs(w.z)*.35)),2.)*smoothstep(6.,-22.,w.z);c+=vec3(1.,.62,.3)*sp*.38*(1.-smoothstep(.02,.22,v));
 c=mix(c,hz,smoothstep(far,far+125.,e));gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}));sea.position.y=-1.15;scene.add(sea);
{const m=mat('#eafaff',{flatShading:true}),r=(i=>()=>(i=(i*16807)%2147483647)/2147483647)(77);
 for(let i=0;i<17;i++){const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position,seen={};for(let j=0;j<p.count;j++){const k=[p.getX(j),p.getY(j),p.getZ(j)].map(v=>v.toFixed(2)).join();const f=seen[k]??=.72+r()*.55;p.setXYZ(j,p.getX(j)*f,p.getY(j)*f,p.getZ(j)*f)}g.computeVertexNormals();
  const a=PI+.25+(i/16)*(PI-.5)+(r()-.5)*.1,d=48+r()*62,s=3+r()*7,o=mesh(g,m,[cos(a)*d*1.25,-1.6,sin(a)*d],[s*(1+r()),s*(.7+r()*1.1),s]);o.rotation.y=r()*6;o.castShadow=false;scene.add(o)}
 for(let i=0;i<26;i++){const a=r()*6.28,d=17+r()*26,s=.4+r()*1.1,o=mesh(new T.CylinderGeometry(1,.8,.5,5+floor(r()*3)),m,[cos(a)*d,-1.05,sin(a)*d],[s,.8,s*.8]);o.rotation.y=r()*6;o.castShadow=false;o.userData.b=r()*6;scene.add(o);(scene.userData.bits??=[]).push(o)}}
/* ice tiles */
const snowI=new T.InstancedMesh(new T.CylinderGeometry(.985,1,.26,6),mat('#ffffff',{roughness:.9,emissive:'#9fd0ee',emissiveIntensity:.16}),127),iceI=new T.InstancedMesh(new T.CylinderGeometry(.96,.66,1.35,6),mat('#58c4dd',{roughness:.25,flatShading:true}),127);
snowI.receiveShadow=true;snowI.castShadow=iceI.castShadow=false;iceI.receiveShadow=true;snowI.frustumCulled=iceI.frustumCulled=false;scene.add(iceI,snowI);
const tv=TILES.map(()=>({s:0,t:0,y:-4,rx:0,rz:0})),SNOW=new T.Color('#f3fbff'),SNOW2=new T.Color('#cfe9f8'),CRK=new T.Color('#ff9f8c');
export function drawTiles(ti,dt,t){for(let i=0;i<127;i++){const v=tv[i],s=i<ti.length?+ti[i]:3;if(s!==v.s){if(s===2)hiss(500,120,.5,.12);v.s=s;v.t=0;if(!s&&v.y<-3)v.y=-4;v.rx=random()-.5;v.rz=random()-.5}v.t+=dt;
  let y=0,rx=0,rz=0;if(s===0){v.y=lerp(v.y,0,1-exp(-7*dt));y=v.y+.035*sin(t*1.3+i)}else if(s===1){y=v.y=-.05-.05*v.t;if(!calm){rx=.05*sin(t*38+i);rz=.05*cos(t*33+i)}}else{v.y=max(-6,v.y-(1+v.t*7)*dt);y=v.y;rx=v.rx*v.t*1.6;rz=v.rz*v.t*1.6}
  O.position.set(TILES[i].x,y-.13,TILES[i].z);O.rotation.set(rx,PI/6*0,rz);O.scale.setScalar(y<-5.5?.001:1);O.updateMatrix();snowI.setMatrixAt(i,O.matrix);O.translateY(-.8);O.updateMatrix();iceI.setMatrixAt(i,O.matrix);
  C.copy((i*7)%3?SNOW:SNOW2);if(s===1)C.lerp(CRK,.45+.45*sin(v.t*16));snowI.setColorAt(i,C)}
 snowI.instanceMatrix.needsUpdate=iceI.instanceMatrix.needsUpdate=snowI.instanceColor.needsUpdate=true}
const NF=240,fg=new T.BufferGeometry(),fa=new Float32Array(NF*3);for(let i=0;i<NF;i++){fa[i*3]=random()*50-25;fa[i*3+1]=random()*20;fa[i*3+2]=random()*40-22}fg.setAttribute('position',new T.BufferAttribute(fa,3));scene.add(new T.Points(fg,new T.PointsMaterial({color:'#fff',size:.13,transparent:true,opacity:.9})));
export function drawScene(t,dt,rad,D){scene.fog.near=D+18;scene.fog.far=D+170;const u=sea.material.uniforms;u.t.value=t;u.rad.value=rad;u.far.value=D+18;
 for(const b of scene.userData.bits)b.position.y=-1.05+.12*sin(t+b.userData.b);
 for(let i=0;i<NF;i++){fa[i*3+1]-=dt*(.8+i%5*.2);fa[i*3]+=dt*.5*sin(t*.5+i);if(fa[i*3+1]<-1)fa[i*3+1]=19}fg.attributes.position.needsUpdate=true}
