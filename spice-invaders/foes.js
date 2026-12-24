// The invaders: six kinds of hot stuff drawn as swarms, and six bosses.
import {T,scene,merge} from '../shared/stage.js';
import {O,puff} from '../shared/stage.js';
import {lerp,ease} from '../shared/util.js';
import {swarm,inked,pow} from './ink.js';
import {FOES,TOP,BOT} from './world.js';
const{sin,cos,PI,min,max,abs,hypot}=Math;
const S=new T.SphereGeometry(1,18,12),cone=(r,h,n=10)=>new T.ConeGeometry(r,h,n),cyl=(a,b,h,n=12)=>new T.CylinderGeometry(a,b,h,n),box=(a,b,c)=>new T.BoxGeometry(a,b,c),tor=(r,w,a=PI*2)=>new T.TorusGeometry(r,w,8,22,a),K='#1b1430',W='#fffdf4',GR='#3f9a3c';
/* Angry eyes, looking down at the players. */
const eyes=(y,z,s=1,gap=.21)=>[-1,1].flatMap(a=>[[S,W,[a*gap*s,y,z],[.17*s,.19*s,.1*s]],[S,K,[a*(gap-.04)*s,y-.06*s,z+.08*s],[.075*s,.09*s,.05*s]],[box(.36*s,.09*s,.07*s),K,[a*gap*s,y+.19*s,z+.07*s],[1,1,1],[0,0,a*.42]]]);
const lathe=p=>new T.LatheGeometry(p.map(([x,y])=>new T.Vector2(x,y)),18),bulb=lathe([[.02,-.62],[.4,-.56],[.72,-.28],[.74,.02],[.5,.32],[.2,.52],[.12,.85],[.02,.88]]);
const pepper=(c,d,s=1)=>Array.from({length:4},(_,i)=>{const a=i*PI/2+.4;return[S,i%2?c:d,[cos(a)*.3*s,0,sin(a)*.3*s],[.48*s,.72*s,.48*s]]});
const GEO={0:merge([[S,'#51465e',[0,0,0],[.5,.48,.46]],[S,'#6b5e7a',[-.17,.2,.28],[.16,.12,.14]],...eyes(.02,.42,.85)]),
 1:merge([...Array.from({length:9},(_,i)=>{const u=i/8;return[S,'#e8281e',[sin(u*2.1)*.34-.12,.42-u*1.35,0],[.42*(1-u*.8),.27,.4*(1-u*.8)]]}),[S,GR,[-.12,.68,0],[.3,.13,.3]],[cyl(.05,.08,.4),GR,[-.2,.88,0],[1,1,1],[0,0,.4]],...eyes(.3,.36,.9)]),
 2:merge([[bulb,'#fff3e6',[0,0,0]],...[-1,0,1].map(a=>[S,'#dcb6e0',[a*.36,-.14,.5-abs(a)*.16],[.055,.36,.1],[0,0,a*.25]]),[cone(.14,.4),'#c9d88a',[0,.96,0]],...eyes(.02,.68,.95)]),
 3:merge([[S,'#8e2f86',[0,0,0],[.92,.8,.88]],...[-1,1].flatMap(a=>[[S,'#b659ac',[a*.42,.04,.52],[.09,.52,.14],[0,0,a*.35]]]),[cone(.26,.62),'#c98ac2',[0,.92,0]],...[-1,1].map(a=>[cone(.07,.5),GR,[a*.14,1.2,0],[1,1,1],[0,0,-a*.4]]),...eyes(.04,.78,1.15)]),
 4:merge([[S,'#f2ecff',[0,.3,0],[.74,.72,.6]],[cyl(.74,.66,.8,18),'#e6dcff',[0,-.12,0],[1,1,.81]],...[-1,0,1].map(a=>[cone(.24,.56),'#e6dcff',[a*.46,-.74,0],[1,1,1],[PI,0,0]]),[S,'#ff7a2e',[0,.94,0],[.34,.14,.3]],[cyl(.05,.08,.34),GR,[.06,1.12,0],[1,1,1],[0,0,-.3]],[S,K,[0,-.18,.58],[.13,.18,.06]],...eyes(.26,.56,1.15)]),
 5:merge([[tor(.42,.17),'#c98ac2',[0,0,0]],[tor(.42,.09),'#f3dcef',[0,0,.11]]])};
const NUM={0:60,1:44,2:44,3:44,4:44,5:50},SW=Object.fromEntries(Object.keys(GEO).map(k=>[k,swarm(GEO[k],NUM[k])]));
const tash=(c,y,z)=>[-1,1].map(a=>[S,c,[a*.24,y,z],[.26,.08,.09],[0,0,-a*.35]]),mouth=(y,z,w=.3)=>[[S,K,[0,y,z],[w,.1,.05]],...[-1,1].map(a=>[cone(.05,.15,6),W,[a*w*.45,y-.02,z+.04],[1,1,1],[PI,0,0]])];
const BOSS=[()=>[...pepper('#e8281e','#d11f1a',1.05),[S,'#4e6b2e',[0,.74,0],[.66,.24,.62]],[cyl(.68,.72,.14,20),'#3a5122',[0,.62,.05]],[S,'#2b3d18',[0,.55,.52],[.5,.06,.26]],[S,'#ffc83d',[0,.76,.6],[.1,.1,.05]],...eyes(.18,.68,1.1),...tash(K,-.12,.76),[S,K,[0,-.3,.74],[.2,.07,.05]]],
 ()=>[[bulb,'#fff3e6',[0,0,0],[1.15,1.05,1.1]],[S,K,[0,.02,-.42],[1.3,1,.2]],...[-1,1].flatMap(a=>[[cone(.36,.95,4),'#b3122e',[a*.8,.34,-.14],[1,1,.25],[0,0,-a*.42]],[cone(.32,.9,4),K,[a*.92,.3,-.24],[1.1,1.1,.25],[0,0,-a*.42]]]),...eyes(.1,.78,1.1),...mouth(-.24,.8,.26),...[-1,1].map(a=>[cone(.13,.3,4),'#b3122e',[a*.17,-.56,.6],[1,1,.5],[0,0,a*PI/2]])],
 ()=>[[S,'#8e2f86',[0,-.1,0],[1.02,.84,.9]],...[-1,1].map(a=>[S,'#b659ac',[a*.5,-.08,.5],[.1,.52,.14],[0,0,a*.35]]),[S,'#8d99a8',[0,.34,0],[.9,.52,.84]],[cyl(.92,.92,.13,22),'#c8962e',[0,.32,0]],...[-1,1].flatMap(a=>[[cone(.17,.5),W,[a*.94,.58,0],[1,1,1],[0,0,-a*1.1]],[cone(.12,.42),W,[a*1.2,.86,0],[1,1,1],[0,0,-a*.3]]]),...eyes(.02,.8,1.1),...tash('#5a3a1c',-.26,.84)],
 ()=>[[S,'#d9a55c',[0,0,0],[.8,.68,.6]],[S,'#cf9850',[.66,.42,0],[.42,.36,.38]],[S,'#cf9850',[-.72,.3,0],[.4,.46,.38]],[S,'#d9a55c',[.72,-.42,0],[.36,.44,.34]],[S,'#cf9850',[-.5,-.6,0],[.36,.4,.34]],[S,'#d9a55c',[.05,.72,0],[.36,.4,.34]],[S,K,[0,.14,.05],[.84,.24,.62]],[box(.6,.16,.06),K,[.95,.05,-.1],[1,1,1],[0,0,-.4]],[box(.5,.14,.06),K,[.95,.25,-.1],[1,1,1],[0,0,.2]],...eyes(.12,.62,1.05)],
 ()=>[[S,'#f2ecff',[0,.3,0],[.95,.86,.74]],[cyl(.95,.84,.9,20),'#e6dcff',[0,-.16,0],[1,1,.78]],...[-1.5,-.5,.5,1.5].map(a=>[cone(.24,.6),'#e6dcff',[a*.44,-.84,0],[1,1,1],[PI,0,0]]),[S,'#ff7a2e',[0,1.06,0],[.5,.18,.42]],[cyl(.06,.1,.4),GR,[.08,1.28,0],[1,1,1],[0,0,-.3]],...[-1,1].map(a=>[S,'#f2ecff',[a*1.02,-.02,.2],[.32,.16,.18],[0,0,a*.7]]),[S,K,[0,-.28,.7],[.2,.28,.06]],...eyes(.26,.7,1.45)],
 ()=>[...pepper('#c4101c','#a50c18',1),[cone(.16,.6),'#c4101c',[.1,-.92,0],[1,1,1],[PI,0,.4]],...[[-.4,.2],[.4,-.14],[-.3,-.3],[.42,.3]].map(([a,b])=>[S,'#de2a30',[a,b,.56],[.12,.12,.12]]),[S,K,[0,.4,-.2],[1.02,.76,.82]],[cone(.62,.8,14),K,[0,1.02,-.22],[1,1,1],[-.25,0,0]],[cyl(.05,.05,2.6,8),'#7a5230',[1.2,-.05,.1],[1,1,1],[0,0,-.1]],[tor(.8,.1,PI*.55),'#cfd8e2',[.72,.62,.1],[1,.8,.6],[0,0,.5]],...eyes(.12,.74,1.15),...mouth(-.2,.76,.28)]];
const bosses=[];const st=new Map();let bossSeen=null;
export function flash(id){const v=st.get(id);if(v)v.f=.07}
const DUST={0:'#51465e',1:'#e8281e',2:'#fff3e6',3:'#b659ac',4:'#e6dcff',5:'#c98ac2',9:'#ffb02e'};
/* onDeath tells the sound code what popped, and where. */
export function drawFoes(L,lv,dt,t,onDeath){const seen=new Set();for(const k in SW)SW[k].begin();for(const b of bosses)if(b)b.visible=false;
 for(const e of L){seen.add(e.id);let v=st.get(e.id);if(!v)st.set(e.id,v={x:e.x,z:e.z,r:0,b:0,f:0});const dx=e.x-v.x,dz=e.z-v.z,far=abs(dz)>4;v.k=e.k;v.lv=lv;v.x=e.x;v.z=e.z;v.b=min(1,v.b+dt*5);v.f=max(0,v.f-dt);const sp=dt>0&&!far?dx/dt:0;v.r=lerp(v.r,max(-.6,min(.6,sp*.06)),ease(7,dt));
  O.position.set(e.x,-e.z,0);if(e.k===9){let b=bosses[lv-1];if(!b){b=bosses[lv-1]=inked(merge(BOSS[lv-1]()),.045);scene.add(b)}b.visible=true;const s=2.05*v.b*(1+(v.f>0?.04:0));b.position.set(e.x,-e.z,-.5);b.scale.set(s*(1+sin(t*3)*.025),s*(1-sin(t*3)*.025),s);b.rotation.set(0,sin(t*1.1)*.3,v.r*.5+sin(t*2)*.04);continue}
  const w=sin(t*6+e.id*1.7);O.scale.setScalar(FOES[e.k].r*1.22*v.b*(1+w*.04));O.rotation.set(0,sin(t*2+e.id)*.35,e.k===5?t*6:e.k===0?v.r*1.4+w*.12:v.r+w*.07);SW[e.k].put(v.f>0)}
 O.scale.setScalar(1);O.rotation.set(0,0,0);for(const k in SW)SW[k].end();
 for(const[id,v]of st)if(!seen.has(id)){st.delete(id);if(v.z<BOT+1&&v.z>TOP-1){puff(v.x,-v.z,.5,v.k===9?60:v.k===0||v.k===5?6:12,DUST[v.k],v.k===9?14:5,v.k===9?.5:.2,1);puff(v.x,-v.z,.6,v.k===9?30:4,'#ffe02e',v.k===9?11:4,v.k===9?.35:.14,1);onDeath(v.k,v.x,v.z)}}}
export const clearFoes=()=>st.clear();
