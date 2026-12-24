// Floe Down: wires the rules, the models and the shared shell together.
import {$,clamp,lerp,num,mixRows,ease} from '../shared/util.js';
import {T,scene,cam,R,SP,mat,mesh,calm,fit,portrait,vw,vh,puff,drawPuffs,sync} from '../shared/stage.js';
import {Session} from '../shared/session.js';
import {initInput,raw,isTouch} from '../shared/input.js';
import {tone,hiss} from '../shared/audio.js';
import {initShell,hooks,profile,say,big,hint,scores,lobby} from '../shared/shell.js';
import {initTv} from '../shared/tv.js';
import {World,unpack,stepMove,radiusOf,WIN} from './world.js';
import {drawTiles,drawScene} from './scene.js';
import {drawPenguins,clearPenguins,fishM,chiliM,bombM} from './penguins.js';
const{sin,cos,hypot,min,max,abs,PI,floor,round,exp,atan2,random}=Math;
const inp={x:0,z:0,b:0,n:0,c:0,lc:0},r2=v=>round(v*100)/100;
const game={id:'floedown',inp,unpack,makeWorld:()=>new World(),menuBots:4,soloBots:4,botNames:['Waddles','Pip','Gunther','Noot','Flipper','Biscuit','Skipper','Mumble'],
 packIn:i=>[r2(i.x),r2(i.z),i.b,i.n,round(i.c*20)/20,r2(i.lc)],
 readIn:v=>({x:num(v[0],-1,1),z:num(v[1],-1,1),b:v[2]?1:0,n:num(v[3],0,1e9)|0,c:num(v[4],0,1),lc:num(v[5],0,1)})};
const balls=new Map(),pups=new Map();
const S=new Session(game,profile('ha'),hooks(()=>{clearPenguins();for(const m of[balls,pups]){for(const v of m.values())scene.remove(v);m.clear()}}));
initShell(S,{id:game.id,title:['Floe','Down'],tagline:'Belly-slide your friends into the sea before the ice runs out.',optKey:'ha',opts:['Beanie','Party','Topper','Horns'],optLabel:'Hat',touch:'Slide',
 onPick(key,i){const p=S.W.P.find(p=>p.id===S.meId);if(S.mode!=='menu'||!p)return;if(key==='co'){const o=S.W.P.find(q=>q!==p&&q.co===i);if(o)o.co=p.co}p[key]=i},onStart(){S.W.start()}});
initInput();
/* Hold to charge, let go to slide. A quick tap is a small slide. */
const tv=initTv(S,{name:'Floe Down',opts:['Beanie','Party','Topper','Horns'],optLabel:'Hat',go(){const w=S.W;if(w.ph==='lobby'||w.ph==='over')w.start()},label:()=>({lobby:'Start game',over:'Play again'})[S.W.ph]||'',
 put(p,k,dt){const i=p.i,o={x:k.x,z:k.z,b:k.h,n:i.n,c:i.c,lc:i.lc};if(k.h)o.c=min(1,(i.b?i.c:0)+dt/.8);else{o.c=0;if(k.on&&(i.b||k.n)){o.lc=i.b?i.c:0;o.n++}}return o},
 view(p){const w=S.W,out=p.st===2;return{act:out?'Throw':'Slide',ready:w.ph!=='count'&&p.st!==1&&!(p.cd>0),score:p.score,note:w.ph==='lobby'?'Warm up. Hold Slide, then let go.':w.ph==='count'?'Hold Slide to charge. Let go to launch.':out&&w.ph==='play'?'You’re in the sea. Swim round and lob snowballs.':w.ph==='play'&&w.round===1&&w.P.length>1?'Knock everyone into the sea.':'',stats:p.hot>0?[['Chilli','']]:[]}}});
function readInput(dt){const k=raw();let x=k.x+k.kx,z=k.z+k.kz;const m=hypot(x,z);if(m>1){x/=m;z/=m}inp.x=x;inp.z=z;if(k.b){inp.b=1;inp.c=min(1,inp.c+dt/.8)}else if(inp.b){inp.b=0;inp.lc=inp.c;inp.c=0;inp.n++}}
/* What to draw this frame, whoever is hosting. */
function view(dt){const W=S.W;
 if(S.mode!=='client'){const f=W.ph==='count'?0:S.acc;return{ph:W.ph,pt:W.pt,r:W.round,w:W.win,ti:W.tiles.map(t=>t.s).join(''),P:W.P.map(p=>({...p,x:p.x+(p.st?0:p.vx*f),z:p.z+(p.st?0:p.vz*f),slide:p.slide>0,stun:p.stun>0,hot:p.hot>0,c:p.i.b?p.i.c:0})),S:W.S,U:W.U}}
 const{A,B,L,k}=S.window(),v={ph:L.ph,pt:L.pt,r:L.r,w:L.w,ti:L.ti,P:mixRows(A.P,B.P,k),S:mixRows(A.S,B.S,k),U:L.U},s=L.P.find(p=>p.id===S.meId),mine=v.P.find(p=>p.id===S.meId);
 if(s&&mine&&s.st===0&&mine.st===0&&L.ph!=='count'){const p=S.predict(s,dt,()=>({slide:0,stun:0,cd:0,n:inp.n}),(p,h)=>{p.hot=s.hot;if(s.stun)p.stun=.1;p.dashed=0;stepMove(p,inp,h);if(p.dashed)p.kick=1});
  Object.assign(mine,{x:p.x,z:p.z,h:p.h,slide:p.slide>0||s.slide})}else S.pred=null;
 if(mine)mine.c=inp.b?inp.c:0;return v}
const wave=new T.Mesh(new T.RingGeometry(.86,1,48).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#ffd23f',transparent:true,depthWrite:false}));wave.visible=false;scene.add(wave);let wt=9,shake=0;

function fx(e,V){const[,k,a,b,c]=e,quiet=!S.playing,nm=i=>V.P.find(p=>p.id===i)?.nm||'Someone';
 if(k==='b'){puff(a,.7,b,min(16,4+c|0),'#ffffff',4);shake=max(shake,min(.5,c*.03));if(!quiet){tone(170+random()*40,55,.16,min(.5,.1+c*.03));if(c>8)hiss(1800,300,.15,.25)}}
 else if(k==='d'){if(!quiet)hiss(500,1900,.25,.1,2)}
 else if(k==='s'){puff(a,-.9,b,26,'#dff8fb',3.5,.24,2.6);if(!quiet){hiss(1500,220,.6,.4,.6);tone(500,130,.25,.12)}}
 else if(k==='c'){if(!quiet)hiss(3200,900,.07,.18,3)}
 else if(k==='p'){puff(a,.8,b,12,['#ff6f91','#ff5a1f','#ffd23f'][c|0],3);if(!quiet){tone(520,780,.1,.15,'triangle');tone(780,1200,.14,.15,'triangle',.09)}}
 else if(k==='x'){wave.position.set(a,.3,b);wt=0;shake=.6;if(!quiet){tone(120,35,.5,.5);hiss(900,90,.5,.4,.5)}}
 else if(k==='h')puff(a,.3,b,9,'#ffffff',2.5);
 else if(k==='k'){S.buzz(b,350);if(a&&a!==b)S.buzz(a,90);if(!quiet)say(a?nm(a)+' dunked '+nm(b):nm(b)+' slipped off')}
 else if(k==='w'&&a){[523,659,784,1047].forEach((f,i)=>tone(f,f,.22,.16,'triangle',i*.1))}}
let t0=0,was='';
function hud(V){const g=S.playing,n=V.P.length,bots=V.P.filter(p=>p.bot).length;
 scores(g&&V.ph!=='lobby'?[...V.P].sort((a,b)=>b.score-a.score||a.id-b.id).map(p=>({co:p.co,nm:p.nm,val:p.score,dim:!!p.st})):[]);
 if(V.ph==='play'&&was==='count')t0=performance.now();was=V.ph;const go=V.ph==='play'&&performance.now()-t0<800;
 let a='',b='';if(g){const w=V.P.find(p=>p.id===V.w);if(V.ph==='count'){a=String(max(1,Math.ceil(V.pt)));b=`Round ${V.r}, first to ${WIN} points`}else if(go)a='Slide!';else if(V.ph==='end'){a=w?w.nm:'Nobody';b=w?'stayed dry: +3 points':'made it. No points for the round.'}else if(V.ph==='over'){a=w?w.nm:'';b='rules the floe'}}
 if(big(a,b)){if(V.ph==='count')tone(440,440,.12,.2,'triangle');else if(go)tone(880,880,.3,.2,'triangle')}
 lobby(S,{show:g&&(V.ph==='lobby'||V.ph==='over'),n,bots,ready:n>1,start:V.ph==='over'?'Play again':'Start game',wait:'Warm up on the ice. The host starts the game.'});
 tv.update(V.ph==='lobby'||V.ph==='over');const m=V.P.find(p=>p.id===S.meId),t=isTouch();
 hint(!g||V.ph!=='play'||!m?'':m.st===2?(t?'You’re out. Hold Slide and let go to lob a snowball.':'You’re out. Circle with the arrows, hold Space and let go to lob a snowball.'):V.r===1&&performance.now()-t0<7000?(t?'Drag to steer. Hold Slide, let go to launch.':'Steer with WASD or arrows. Hold Space, let go to launch.'):'')}
let shift=1,lob=0,camR=9,T0=0,last=performance.now();const look=new T.Vector3();
function frame(){requestAnimationFrame(frame);const now=performance.now(),dt=min(.1,(now-last)/1000);last=now;T0+=dt;readInput(dt);S.advance();if(S.mode==='client'&&!S.buf.length)return;
 const V=view(dt);while(S.events.length)fx(S.events.shift(),V);fit();
 const port=portrait(),menu=!S.playing;camR=lerp(camR,radiusOf(V.ti.length),ease(3,dt));shift=lerp(shift,menu?1:0,ease(4,dt));lob=lerp(lob,!menu&&(V.ph==='lobby'||V.ph==='over')?1:0,ease(4,dt));
 const m=V.P.find(p=>p.id===S.meId);look.x=lerp(look.x,m&&!menu?m.x*.1:0,ease(3,dt));look.z=lerp(look.z,m&&!menu?m.z*.1:0,ease(3,dt));
 const ho=(camR+3)/Math.tan(cam.fov*PI/360),D=max(ho*.88,ho/cam.aspect*1.02)*(menu?(port?.8:.92):1);shake=max(0,shake-dt*1.6);const q=calm?0:shake*shake,el=lerp(.8,.27,shift);
 cam.position.set(look.x+(random()-.5)*q*2,D*sin(el)+(random()-.5)*q*2,look.z+D*cos(el));cam.lookAt(look.x,lerp(-.5,2.6,shift),look.z+lerp(.6,0,shift));
 cam.setViewOffset(vw,vh,S.tv?-lob*vw*.13:port?0:-shift*vw*.19,(port?shift*vh*.27:0)+(S.tv?0:lob*vh*.1),vw,vh);cam.updateMatrixWorld();
 drawScene(T0,dt,camR,D);drawTiles(V.ti,dt,T0);drawPenguins(V,dt,T0,{meId:S.meId,menu,inp});
 sync(balls,V.S,()=>mesh(SP,mat('#fff'),0,[.25,.25,.25]),(v,o)=>v.position.set(o.x,o.y,o.z));sync(pups,V.U,o=>[fishM,chiliM,bombM][o.k](),(v,o)=>{v.position.set(o.x,.85+.12*sin(T0*3+o.id),o.z);v.rotation.y=T0*1.8;v.scale.setScalar(1.25)});
 wt+=dt;wave.visible=wt<.45;if(wave.visible){wave.scale.setScalar(.5+wt*15);wave.material.opacity=1-wt/.45}
 drawPuffs(dt);hud(V);R.render(scene,cam)}
S.menu();frame();
Object.defineProperty(window,'__fd',{value:{S}});
