// Household objects, one function per model name used in tracks.js.
import {T,mat,mesh,SP,canvasTex} from '../shared/stage.js';
const{sin,cos,PI,random}=Math;
export {canvasTex};
const cyl=(a,b,h,n=36,o=false)=>new T.CylinderGeometry(a,b,h,n,1,o),bx=(w,h,d)=>new T.BoxGeometry(w,h,d),lathe=p=>new T.LatheGeometry(p.map(a=>new T.Vector2(...a)),44);
const G=(...k)=>{const g=new T.Group();if(k.length)g.add(...k);return g},shiny=(c,o)=>mat(c,{roughness:.25,...o});
const wood=(a,b)=>canvasTex(256,256,(x,w,h)=>{x.fillStyle=a;x.fillRect(0,0,w,h);x.strokeStyle=b;for(let i=0;i<34;i++){x.globalAlpha=.12+random()*.25;x.lineWidth=1+random()*3;x.beginPath();const y=random()*h;x.moveTo(0,y);x.bezierCurveTo(w*.3,y+random()*14-7,w*.6,y+random()*14-7,w,y);x.stroke()}});
const text=(s,bg,fg,w=256,h=128,f='800 64px Rubik,sans-serif')=>mat('#fff',{map:canvasTex(w,h,x=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.font=f;x.textAlign='center';x.textBaseline='middle';x.fillText(s,w/2,h/2)})});
const pencil=c=>{const g=G(mesh(cyl(.42,.42,8,6),shiny(c)),mesh(cyl(.05,.42,1.1,6),mat('#f2cf9b'),[0,4.55,0]),mesh(cyl(.02,.14,.36,6),mat('#2a2a2e'),[0,4.95,0]),mesh(cyl(.43,.43,.5,18),shiny('#c9ced3',{metalness:.7}),[0,-4.2,0]),mesh(cyl(.4,.4,.6,18),mat('#f0798d'),[0,-4.7,0]));g.rotation.x=PI/2;g.position.y=.4;return G(g)};
export const MODELS={
 mug(p){const r=p.r,c=shiny(p.x>0?'#1f8fe0':'#ef3b2d'),h=r*1.7;return G(mesh(lathe([[0,.05],[r*.92,.05],[r,.4],[r,h],[r*.88,h],[r*.86,.5],[0,.5]]),c),mesh(cyl(r*.88,r*.88,.05),shiny('#4a2413'),[0,h*.84,0]),mesh(new T.TorusGeometry(h*.27,r*.12,12,28),c,[r*1.18,h*.5,0]))},
 plate(p){const r=p.r,g=G(mesh(lathe([[0,.12],[r*.62,.12],[r*.95,.62],[r,.7],[r,.6],[r*.6,0],[0,0]]),shiny('#ffffff')),mesh(new T.TorusGeometry(r*.93,.09,8,60),shiny('#1f8fe0'),[0,.64,0],0,[PI/2,0,0]));
  for(const[x,z,s]of[[-1.4,-1,1],[1.5,-1.7,.85]]){g.add(mesh(SP,shiny('#ffffff'),[x,.25,z],[2*s,.22,1.7*s]),mesh(SP,shiny('#ffffff'),[x+.8*s,.24,z+.5*s],[1.2*s,.18,1.2*s]),mesh(SP,shiny('#ffb400'),[x,.45,z],[.8*s,.42,.8*s]))}
  for(const z of[1.3,2.4])for(let i=0;i<9;i++)g.add(mesh(bx(.52,.1,.8),mat(i%3?'#b43a2a':'#f0b39a'),[-2.1+i*.5,.42+.16*sin(i*1.6),z],0,[0,0,.5*cos(i*1.6)]));return g},
 carton(p){const w=p.w,a=mat('#ffffff'),lab=text('MILK','#1f8fe0','#ffffff'),g=G(mesh(bx(w,5.6,w),[a,a,a,a,lab,lab],[0,2.8,0]));const s=new T.Shape([[-w/2,0],[w/2,0],[0,1.7]].map(q=>new T.Vector2(...q)));g.add(mesh(new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:false}).translate(0,0,-w/2),shiny('#1f8fe0'),[0,5.6,0]),mesh(bx(.16,.8,w),a,[0,7.5,0]));return g},
 juice(p){const r=p.r;return G(mesh(cyl(r*.9,r*.76,3.4),shiny('#ff9d1c'),[0,1.8,0]),mesh(cyl(r,r*.82,4.4,36,true),shiny('#dff3fa',{transparent:true,opacity:.35,side:2}),[0,2.2,0]),mesh(cyl(.1,.1,5.6,10),mat('#ef3b2d'),[.4,3.2,0],0,[0,0,-.25]))},
 toast(p){const s=new T.Shape();s.moveTo(-1.9,-2.1);s.lineTo(1.9,-2.1);s.lineTo(1.9,.9);s.bezierCurveTo(2.9,1.1,2.6,2.4,1.3,2.4);s.lineTo(-1.3,2.4);s.bezierCurveTo(-2.6,2.4,-2.9,1.1,-1.9,.9);const e=(d,b)=>new T.ExtrudeGeometry(s,{depth:d,bevelSize:b,bevelThickness:.1,bevelSegments:2}).rotateX(-PI/2);return G(mesh(e(.6,.12),mat('#b0692a')),mesh(e(.62,-.12),mat('#f0c27a'),[0,.1,0]),mesh(bx(1.3,.35,1.1),shiny('#ffe27a'),[.2,1,.1],0,[0,.4,0]))},
 bowl(p){const r=p.r,g=G(mesh(lathe([[0,.1],[r*.5,.1],[r*.9,1.4],[r,2.4],[r*.94,2.4],[r*.8,1.5],[0,1.2]]),shiny('#ff7fb0')),mesh(cyl(r*.88,r*.88,.05),shiny('#fffdf6'),[0,1.95,0]));for(let i=0;i<26;i++){const a=random()*6.3,d=random()*r*.72;g.add(mesh(new T.TorusGeometry(.34,.15,8,14),mat(['#ef3b2d','#ffc21f','#25a866','#ff8425'][i%4]),[cos(a)*d,2.05,sin(a)*d],0,[PI/2+random()*.5,0,0]))}return g},
 jar(p){return G(mesh(cyl(p.r,p.r,3.2),shiny('#a5122a'),[0,1.6,0]),mesh(cyl(p.r*1.02,p.r*1.02,1.5,36,true),text('JAM','#fff','#a5122a',512,128),[0,1.5,0],0,[0,-1.6,0]),mesh(cyl(p.r*1.05,p.r*1.05,.7),mat('#ffc21f'),[0,3.5,0]))},
 berry(p){return G(mesh(SP,shiny('#3b4bb3'),[0,p.r*.85,0],[p.r,p.r*.9,p.r]),mesh(cyl(p.r*.3,p.r*.3,.1,5),mat('#23307d'),[0,p.r*1.72,0]))},
 spoon(){const m=shiny('#d5dbe0',{metalness:.85});return G(mesh(SP,m,[0,.2,-4.2],[1.2,.2,1.8]),mesh(bx(.45,.16,7),m,[0,.2,.8]))},
 knife(){return G(mesh(bx(.8,.12,6),shiny('#d5dbe0',{metalness:.85}),[0,.2,-3]),mesh(bx(.75,.5,4),shiny('#ef3b2d'),[0,.25,2]))},
 cue(){const g=G(mesh(cyl(.17,.34,19,14),shiny('#e7b66b'),[0,0,0]),mesh(cyl(.35,.4,7,14),shiny('#40151d'),[0,-12.5,0]),mesh(cyl(.17,.17,.4,14),mat('#1f8fe0'),[0,9.7,0]));g.rotation.x=PI/2;g.position.y=.4;return G(g)},
 chalk(p){return G(mesh(bx(1.5,1.4,1.5),mat('#1f8fe0'),[0,.7,0]),mesh(cyl(.45,.45,.04),mat('#0f5c9a'),[0,1.41,0]))},
 tape(p){const r=p.r;return G(mesh(lathe([[r*.55,0],[r,0],[r,1.7],[r*.55,1.7],[r*.55,0]]),shiny('#ffc21f')),mesh(lathe([[r*.5,.02],[r*.6,.02],[r*.6,1.72],[r*.5,1.72],[r*.5,.02]]),mat('#c99a5b')))},
 paint(p){const r=p.r;return G(mesh(cyl(r,r,4),shiny('#cfd6da',{metalness:.7}),[0,2,0]),mesh(cyl(r*1.01,r*1.01,2.4,36,true),mat('#25a866'),[0,1.9,0]),mesh(cyl(r*.88,r*.88,.05),shiny('#25a866'),[0,3.9,0]),mesh(new T.TorusGeometry(r,.12,8,44),shiny('#e8edf0',{metalness:.7}),[0,4,0],0,[PI/2,0,0]),mesh(bx(.8,.1,1.6),shiny('#25a866'),[r*.98,3.2,0],[.12,18,.6]))},
 block(p){return G(mesh(bx(p.w,1.5,p.d),mat('#fff',{map:wood('#e3b573','#9a6328')}),[0,.75,0]))},
 hammer(){return G(mesh(bx(.8,.6,10),mat('#fff',{map:wood('#cf8d47','#7a4517')}),[0,.6,2]),mesh(bx(4,1.3,1.3),shiny('#7c868e',{metalness:.8}),[0,.7,-3.4]),mesh(cyl(.85,.85,.7),shiny('#7c868e',{metalness:.8}),[2.2,.8,-3.4],0,[0,0,PI/2]))},
 driver(){const g=G(mesh(cyl(.75,.65,4,8),shiny('#ff8425'),[0,-3,0]),mesh(cyl(.2,.2,6,12),shiny('#d5dbe0',{metalness:.85}),[0,2,0]),mesh(bx(.5,.6,.1),shiny('#d5dbe0',{metalness:.85}),[0,5.2,0]));g.rotation.x=PI/2;g.position.y=.7;return G(g)},
 keyboard(p){const g=G(mesh(bx(p.w,.6,p.d),mat('#3b3560'),[0,.3,0])),n=13,m=4,K=new T.InstancedMesh(bx(.8,.4,.8),mat('#e9e4ff'),n*m),o=new T.Object3D(),c=new T.Color();for(let i=0;i<n*m;i++){o.position.set((i%n-(n-1)/2)*.96,.75,((i/n|0)-1.5)*.98);o.updateMatrix();K.setMatrixAt(i,o.matrix);K.setColorAt(i,c.set(i===0?'#ff5a4a':i%n===n-1?'#ffc21f':'#d9d3f5'))}K.castShadow=true;g.add(K);return g},
 books(p){const g=G();[['#ef3b2d',0,0],['#1f8fe0',.12,1.1],['#ffc21f',-.1,2.1]].forEach(([c,a,y],i)=>{const w=p.w-i*.8,d=p.d-i*.2;g.add(mesh(bx(w,1,d),[mat('#fff8e8'),mat('#fff8e8'),mat(c),mat(c),mat('#fff8e8'),mat(c)],[0,y+.5,0],0,[0,a,0]))});return g},
 lamp(p){const m=shiny('#ff5a4a'),g=G(mesh(cyl(p.r,p.r*1.05,.7),m,[0,.35,0]),mesh(cyl(.22,.22,9,12),shiny('#d5dbe0',{metalness:.8}),[1,4.8,.6],0,[.1,0,-.22]),mesh(cyl(.22,.22,7,12),shiny('#d5dbe0',{metalness:.8}),[4.4,11,2.6],0,[.4,0,-1.05]),mesh(cyl(.8,2.6,3,32,true),mat('#ff5a4a',{side:2}),[7.6,12,4.2],0,[-.35,0,.35]),mesh(SP,new T.MeshBasicMaterial({color:'#fff1c4'}),[7.9,11,4.5],[1.1,1.1,1.1]));return g},
 mouse(p){return G(mesh(SP,shiny('#e9e4ff'),[0,.2,0],[1.2,1.1,1.9]),mesh(bx(.18,.2,.6),mat('#ff5a4a'),[0,1.2,-.9]))},
 pencil:p=>pencil(p.x<0?'#ffc21f':'#25a866'),
 note(p){return G(mesh(bx(5,.06,5),mat(p.x<0?'#ffe45c':'#ff9ec4'),[0,.03,0]))},
 eraser(p){return G(mesh(bx(p.w,.9,p.d),mat('#ff9ec4'),[-.3,.45,0]),mesh(bx(p.w*.55,.94,p.d+.04),mat('#1f8fe0'),[.45,.47,0]))}
};
export const makeProp=p=>{const g=MODELS[p.k](p);g.position.set(p.x,0,p.z);g.rotation.y=p.a||0;g.traverse(o=>{if(o.isMesh)o.receiveShadow=true});return g};
