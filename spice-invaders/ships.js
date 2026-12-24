// Flying condiments: the players' ships, their flames, pot-lid shields and SOS bubbles.
import {T,scene,merge,makeLabel,putLabel} from '../shared/stage.js';
import {COLS,lerp,ease} from '../shared/util.js';
import {inked} from './ink.js';
const{sin,cos,PI,min,max}=Math;
export const SHIPS=['Squeezy','Shaker','Grinder','Hot sauce'];
const S=new T.SphereGeometry(1,18,12),cyl=(a,b,h,n=18)=>new T.CylinderGeometry(a,b,h,n),W='#fffdf4',K='#1b1430',wing=(()=>{const s=new T.Shape();s.moveTo(0,.35);s.lineTo(.78,-.42);s.lineTo(.78,-.66);s.lineTo(0,-.42);return new T.ExtrudeGeometry(s,{depth:.1,bevelEnabled:false}).translate(0,0,-.05)})();
const BODY=[c=>[[cyl(.36,.4,.95),c,[0,-.05,0]],[cyl(.2,.37,.2),c,[0,.52,0]],[cyl(.24,.24,.12),W,[0,.66,0]],[new T.ConeGeometry(.15,.46,14),W,[0,.93,0]],[S,W,[0,-.05,.31],[.24,.24,.12]]],
 c=>[[cyl(.3,.44,.85,8),c,[0,-.1,0]],[cyl(.34,.32,.12),'#b9c4d2',[0,.38,0]],[S,'#dbe3ec',[0,.44,0],[.33,.36,.33]],...[[0,.72],[-.13,.64],[.13,.64]].map(([x,y])=>[S,K,[x,y,.2],[.045,.045,.06]]),[S,W,[0,-.1,.32],[.22,.22,.1]]],
 c=>[[cyl(.4,.44,.4),c,[0,-.32,0]],[cyl(.24,.4,.3),c,[0,.02,0]],[cyl(.34,.24,.26),c,[0,.28,0]],[cyl(.3,.34,.12),W,[0,.46,0]],[S,c,[0,.66,0],[.27,.25,.27]],[S,'#ffc83d',[0,.93,0],[.1,.1,.1]],[cyl(.45,.45,.09),W,[0,-.16,0]]],
 c=>[[cyl(.35,.35,.72),c,[0,-.2,0]],[S,c,[0,.16,0],[.35,.22,.35]],[cyl(.12,.17,.5),c,[0,.5,0]],[cyl(.16,.16,.26),'#ffc83d',[0,.82,0]],[S,W,[0,-.2,.24],[.25,.27,.13]],[new T.ConeGeometry(.08,.26,8),'#e8281e',[0,-.21,.37],[1,1,.5],[PI,0,0]]]];
const cache={},geo=(co,ha)=>cache[co+'.'+ha]??=merge([...BODY[ha](COLS[co]),[wing,COLS[co],[.24,0,0]],[wing,COLS[co],[-.24,0,0],[1,1,1],[0,PI,0]],[cyl(.2,.27,.16),'#5a5270',[0,-.6,0]],...[-1,1].map(a=>[cyl(.07,.07,.42,10),W,[a*.8,-.42,0]])]);
const outer=new T.MeshBasicMaterial({color:'#ff6a00'}),inner=new T.MeshBasicMaterial({color:'#fff2a0'}),drop=new T.ConeGeometry(.2,1,12).rotateX(PI).translate(0,-.5,0),lidG=merge([[S,'#c3cfdc',[0,0,0],[1.02,.32,.5]],[new T.TorusGeometry(1,.07,8,30).rotateX(PI/2).scale(1,1,.5),'#8fa0b4',[0,-.04,0]],[S,K,[0,.38,0],[.13,.13,.13]]]);
const bubM=new T.MeshBasicMaterial({color:'#dff4ff',transparent:true,opacity:.42,depthWrite:false}),bubI=new T.MeshBasicMaterial({color:'#1b1430'}),ringG=new T.RingGeometry(1.12,1.2,40),discG=new T.CircleGeometry(1.14,40),mineG=new T.RingGeometry(1.2,1.32,40),mineM=new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.75});
const all=new Map(),gone=v=>{scene.remove(v.root);v.lab.remove()};export const clearShips=()=>{all.forEach(gone);all.clear()};
export function drawShips(P,dt,t,{meId,menu,lob}){const seen=new Set();for(const p of P){seen.add(p.id);let v=all.get(p.id);if(v&&(v.co!==p.co||v.ha!==p.ha)){gone(v);v=null}
  if(!v){const root=new T.Group(),b=inked(geo(p.co,p.ha),.05),f=new T.Group(),lid=inked(lidG,.05),bub=new T.Group(),mine=new T.Mesh(mineG,mineM);f.add(new T.Mesh(drop,outer),new T.Mesh(drop,inner));f.children[1].scale.set(.55,.6,.55);f.children[1].position.z=.12;f.position.y=-.66;b.add(f);bub.add(new T.Mesh(discG,bubM),new T.Mesh(ringG,bubI));bub.position.z=.8;lid.position.y=1.35;mine.position.z=-1;root.add(b,lid,bub,mine);root.scale.setScalar(.92);scene.add(root);v={root,b,f,lid,bub,mine,lab:makeLabel(),co:p.co,ha:p.ha,r:0,y:0};all.set(p.id,v)}
  const down=!!p.down;v.r=lerp(v.r,down?sin(t*2)*.5:-p.vx*.035,ease(10,dt));v.y=lerp(v.y,down?0:p.vx*.06,ease(8,dt));v.root.position.set(p.x,-p.z+sin(t*3+p.id)*.05,p.id===meId?.3:0);v.b.rotation.set(0,v.y,v.r);v.b.visible=down||!(p.safe>0&&!menu&&!lob&&sin(t*36)>.35);v.f.visible=!down;v.f.scale.set(1,(p.vz<-2?1.5:p.vz>2?.55:1)*(.85+.25*sin(t*50+p.id)),1);v.lid.visible=!!p.lid&&!down;v.bub.visible=down;v.bub.scale.setScalar(1+(p.down>0?abs(sin(t*6))*.12:0));v.mine.visible=p.id===meId&&!menu&&!down;
  const nm=down?(p.down>0?'Fly here to rescue '+p.nm:p.nm+' is down'):p.nm;putLabel(v.lab,{nm},p.id===meId,menu,p.x,-p.z-(down?-1.4:1.55),0);if(!down&&v.lab.style.display!=='none')v.lab.style.transform+=' translateY(100%)'}
 for(const[k,v]of all)if(!seen.has(k)){gone(v);all.delete(k)}}
const abs=Math.abs;
