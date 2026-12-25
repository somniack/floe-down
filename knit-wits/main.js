// Knit Wits: wires the rules, the models and the shared shell together.
import {$,clamp,lerp,num,mixRows,ease,COLS} from '../shared/util.js';
import {T,scene,cam,R,sun,calm,fit,portrait,vw,vh,puff,drawPuffs,sync} from '../shared/stage.js';
import {Session} from '../shared/session.js';
import {initInput,raw,isTouch} from '../shared/input.js';
import {tone,hiss} from '../shared/audio.js';
import {initShell,hooks,profile,say,big,hint,scores,lobby,hudKit} from '../shared/shell.js';
import {initTv,steps} from '../shared/tv.js';
import {World,unpack,glide,place,readBoard,W,H,N,ROUNDS,TIME,PICKS,HEAD,JUMP_CD,at,cx,cz} from './world.js';
import {drawBlanket,drawYarn,X,Z} from './blanket.js';
import {COATS,drawKittens,clearKittens,vacuumM,pickM} from './kittens.js';
const{sin,cos,hypot,min,max,abs,PI,floor,round,random,ceil}=Math;
/* j counts leaps, q holds turns still to make; n and path report crossed cells to the host. */
const inp={n:0,q:[],j:0},loc={ep:-1,path:[],tr:[],q:inp.q};
const game={id:'knitwits',inp,unpack,menuBots:5,soloBots:5,botNames:['Mittens','Purl','Biscuit','Bobbin','Sir Tangles','Noodle','Tuft','Pudding'],
 makeWorld(mode){const w=new World();if(mode==='menu'){w.start();w.demo=true}return w},
 packIn:()=>[loc.ep,inp.n,loc.d|0,round((loc.nx>=0?loc.f:0)*50)/50||0,loc.air>0?1:0,...loc.path],
 readIn:v=>({ep:num(v[0],-1,1e9)|0,n:num(v[1],0,1e9)|0,d:num(v[2],0,3)|0,f:num(v[3],0,.99),air:v[4]?1:0,path:v.slice(5,23).map(c=>num(c,0,N*2-1)|0)})};
const pups=new Map();let vac=null;
const S=new Session(game,profile('kw.coat'),hooks(()=>{clearKittens();for(const v of pups.values())scene.remove(v);pups.clear();loc.ep=-1;loc.path=[];loc.tr=[];inp.q.length=0}));
initShell(S,{id:game.id,title:['Knit','Wits'],tagline:'Loop your yarn, knit the blanket, snip your friends.',optKey:'kw.coat',opts:COATS,optLabel:'Kitten',touch:'Leap',
 onPick(key,i){const p=S.W.P.find(p=>p.id===S.meId);if(S.mode!=='menu'||!p)return;if(key==='co'){const o=S.W.P.find(q=>q!==p&&q.co===i);if(o)o.co=p.co}p[key]=i},
 onStart(){if(S.W.ph==='over')S.W.lobby();else S.W.start()}});
const tv=initTv(S,{name:'Knit Wits',opts:COATS,optLabel:'Kitten',...steps(S,()=>S.W.round<ROUNDS?'Next round':'See the winner'),
 /* The stick points where to go. A new direction waits in line, so a quick zigzag is two clean turns. */
 put(p,k){const i=p.i.q?p.i:{q:[],j:p.want,d:-1},a=abs(k.x),b=abs(k.z),d=max(a,b)<.35?-1:a>b*(i.d%2?.8:1.25)?k.x>0?1:3:k.z>0?2:0;if(d>=0&&(d!==i.d||!i.q.length&&d!==p.d)){if(i.q.length<2)i.q.push(d);else i.q[1]=d}i.d=d;i.j+=k.n;return i},
 view(p){const w=S.W,play=w.ph==='play';return{act:'Leap',ready:!(p.cd>0)&&!p.st,score:p.score,note:w.ph==='lobby'?'Practise: loop out and come back to your colour.':p.st&&play?'Snipped! Back in a moment.':w.round===1&&(play||w.ph==='count')?'Loop out and come back to your colour to knit it. Cross someone’s yarn to snip it.':'',
  stats:play?[['Blanket',floor(w.cnt[p.id]/N*100)+'%'],['Snips',p.snips],...p.nip>0?[['Catnip','']]:[],...p.thim>1.5?[['Thimble','']]:[]]:[]}}});
initInput();const kit=hudKit(S,()=>S.W.next());kit.map.width=W;kit.map.height=H;

/* Turn keys, a stick or a swipe into one direction at a time. */
let wasB=false,lastD=-1;
function readInput(cur){const k=raw(),kx=k.kx||(abs(k.x)>.35?k.x:0),kz=k.kz||(abs(k.z)>.35?k.z:0);let d=-1;if(kx||kz){const side=kx>0?1:3,up=kz>0?2:0;
  if(k.kx&&k.kz)d=cur%2?up:side;else d=abs(kx)>=abs(kz)?side:up}
 if(d>=0&&d!==lastD){if(inp.q.length<2)inp.q.push(d);else inp.q[1]=d}lastD=d;if(k.b&&!wasB)inp.j++;wasB=k.b}
/* What to draw this frame, whoever is hosting. */
const trail=(p,cells)=>({id:p.id,co:p.co,thim:p.thim,pts:[...cells.map(c=>[X(c),Z(c)]),[p.x,p.z]]});
function view(dt){const w=S.W;
 if(S.mode!=='client'){return{ph:w.ph,pt:w.pt,r:w.round,own:w.own,V:w.V,U:w.U,P:w.P.map(p=>({...p,h:HEAD[p.d],air:p.air>0,nip:p.nip>0,thim:p.thim>0,left:p.cd})),Y:w.P.filter(p=>p.tr.length&&!p.st).map(p=>trail(p,w.corners(p)))}}
 const{A,B,L,k}=S.window(),v={...L,P:mixRows(A.P,B.P,k,3)};if(L.V&&A.V&&B.V)v.V={x:lerp(A.V.x,B.V.x,k),z:lerp(A.V.z,B.V.z,k),a:B.V.a};
 const s=L.P.find(p=>p.id===S.meId),m=v.P.find(p=>p.id===S.meId);
 if(s&&m){if(loc.ep!==s.ep){Object.assign(loc,{ep:s.ep,c:s.c,d:s.d,f:0,nx:-1,out:0,air:0,cd:0,j:inp.j,want:inp.j,path:[],tr:[]});inp.q.length=0}
  loc.want=inp.j;if(!s.st&&(L.ph==='play'||L.ph==='lobby'||L.ph==='over'))glide(loc,min(dt,.1),s.nip,(c,air)=>{inp.n++;loc.path.push(c*2+(air?1:0));if(loc.path.length>16)loc.path.shift();if(L.own[c]===s.id){loc.tr=[];loc.out=0}else{loc.tr.push(c);loc.out=1}});
  if(s.st)loc.tr=[];place(loc);Object.assign(m,{x:loc.x,z:loc.z,h:HEAD[loc.d],d:loc.d,air:loc.air>0,left:loc.cd,st:s.st});}
 /* Other kittens' yarn comes from the older snapshot, so it never runs ahead of the kitten. */
 v.Y=v.P.filter(p=>!p.st).map(p=>p.id===S.meId?trail(p,loc.tr):trail(p,A.P.find(q=>q.id===p.id)?.tr||[])).filter(r=>r.pts.length>1);return v}

/* ---------- events to effects ---------- */
let shake=0,goAt=0,from=0,streak=0;
function fx(e,V){const[,k,a,b,c]=e,q=!S.playing,nm=i=>V.P.find(p=>p.id===i)?.nm||'Someone',me=a===S.meId,col=i=>COLS[V.P.find(p=>p.id===i)?.co??0];
 if(k==='c'){from=c;puff(X(c),.8,Z(c),min(22,5+b/3|0),col(a),5,.2,1.3);if(me&&!q){const n=min(9,2+floor(b/7));streak++;for(let i=0;i<n;i++)tone(392*2**([0,2,4,7,9,12,14,16,19][i]/12),392*2**([0,2,4,7,9,12,14,16,19][i]/12),.16,.13,'triangle',i*.045);if(b>=60)say(`Big loop: +${(b/N*100).toFixed(1)}%`);shake=max(shake,min(.4,b/260))}}
 else if(k==='x'){S.buzz(a,350);if(b&&b!==a)S.buzz(b,90);puff(X(c),1,Z(c),20,col(a),5,.2,1.6);if(!q){if(me||b===S.meId){hiss(4200,2200,.07,.4,3);hiss(3600,1800,.09,.4,3);tone(me?640:520,me?260:880,.35,.2,'triangle',.08);shake=max(shake,.45)}if(V.ph==='play')say(a===b?nm(a)+' tripped on their own yarn':b?nm(b)+' snipped '+nm(a):nm(a)+' met the vacuum')}}
 else if(k==='p'){S.buzz(a,40);from=c;puff(X(c),.8,Z(c),14,['#5fd07a','#dfe6ea','#ffc21f'][b|0],4);if(me&&!q){tone(620,930,.09,.15,'triangle');tone(930,1400,.12,.14,'triangle',.08);say('You found: '+PICKS[b|0])}}
 else if(k==='g'){goAt=performance.now();if(!q)tone(880,880,.4,.22,'triangle')}
 else if(k==='v'&&!q){say('The vacuum is on!');tone(90,240,1.1,.14,'sawtooth')}
 else if(k==='w'&&!q)[523,659,784,1047].forEach((f,i)=>tone(f,f,.22,.16,'triangle',i*.1))}

/* ---------- screens ---------- */
const mx=kit.map.getContext('2d'),img=mx.createImageData(W,H),rgb=COLS.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));let mapAt=0,cnt=new Map(),tick=0;
function tally(V,now){if(now-mapAt<140)return;mapAt=now;const n=new Uint16Array(16),co={};for(const p of V.P)co[p.id]=p.co;for(let c=0;c<N;c++){const o=V.own[c],k=o&&co[o]!==undefined?rgb[co[o]]:[243,230,211];n[o]++;img.data.set([k[0],k[1],k[2],255],c*4)}
 cnt=new Map(V.P.map(p=>[p.id,round(n[p.id]/N*1000)/10]));mx.putImageData(img,0,0);for(const r of V.Y){mx.strokeStyle=COLS[r.co];mx.lineWidth=1;mx.beginPath();r.pts.forEach(([x,z],i)=>mx[i?'lineTo':'moveTo'](x+W/2,z+H/2));mx.stroke()}
 if(V.V){mx.fillStyle='#ff1800';mx.fillRect(V.V.x+W/2-1.5,V.V.z+H/2-1.5,3,3)}for(const p of V.P)if(!p.st){const m=p.id===S.meId;mx.fillStyle='#1c1220';mx.fillRect(floor(p.x+W/2)-1,floor(p.z+H/2)-1,3,3);mx.fillStyle=m?'#fff':COLS[p.co];mx.fillRect(floor(p.x+W/2),floor(p.z+H/2),1,1)}}
function hud(V){const g=S.playing,me=V.P.find(p=>p.id===S.meId),n=V.P.length,bots=V.P.filter(p=>p.bot).length,run=g&&(V.ph==='play'||V.ph==='count'),touch=isTouch(),pc=p=>(cnt.get(p.id)??0).toFixed(1)+'%',now=performance.now();
 scores(run?[...V.P].sort((a,b)=>(cnt.get(b.id)||0)-(cnt.get(a.id)||0)||a.id-b.id).map(p=>({co:p.co,nm:p.nm,val:pc(p),dim:!!p.st,me:p.id===S.meId})):[]);
 const s=ceil(V.pt);kit.badge(g&&V.ph==='play'?floor(s/60)+':'+String(s%60).padStart(2,'0'):'',me?`Round ${V.r} of ${ROUNDS}`:'');
 let a='',b='';if(g){if(V.ph==='count'){a=String(max(1,ceil(V.pt)));b=`Round ${V.r} of ${ROUNDS}. Most blanket wins.`}else if(V.ph==='play'){if(now-goAt<800)a='Knit!';else if(me?.st){a='Snipped!';b='Back in a moment'}else if(s<=5&&s>0)a=String(s)}else if(V.ph==='over'){const w=[...V.P].sort((a,b)=>b.score-a.score)[0];a=w?w.nm:'';b=w?`is top cat with ${w.score.toFixed(1)} points`:''}}
 if(big(a,b)&&/^\d$/.test(a))tone(V.ph==='count'?440:660,V.ph==='count'?440:660,.12,.2,'triangle');if(V.ph==='play'&&s!==tick&&s===15)say('15 seconds left');tick=s;
 kit.map.hidden=!g||S.tv;if(g)tally(V,now);const rd=me&&!(me.left>0);$('dash').classList.toggle('idle',!rd);
 tv.update(V.ph==='lobby'||V.ph==='over');lobby(S,{show:g&&(V.ph==='lobby'||V.ph==='over'),n,bots,ready:n>1,start:V.ph==='over'?'Back to lobby':'Start game',wait:'Practise your loops. The host starts the game.'});
 const ended=g&&V.ph==='end';kit.results(`Round ${V.r}`,ended?[...V.P].sort((a,b)=>a.place-b.place).map(p=>({co:p.co,nm:p.nm,me:p.id===S.meId,cells:[p.snips+(p.snips===1?' snip':' snips'),p.got.toFixed(1)+'%',p.score.toFixed(1)+' pts']})):null,V.r<ROUNDS?'Next round':'See the winner');
 const t=now-goAt;hint(g&&V.ph==='play'&&V.r===1&&me&&!me.st?t<6000?(touch?'Drag to steer. Loop out and come back to your colour to knit it.':'Steer with WASD or arrows. Loop out and come back to your colour to knit it.'):t<12000?'Cross a rival’s yarn to snip it. Don’t let them cross yours.':t<17000?(touch?'Tap Leap to hop over yarn.':'Space leaps over yarn, even your own.'):'':'')}

/* ---------- frame loop ---------- */
let shift=1,lob=0,T0=0,last=performance.now(),wasPh='';const look=new T.Vector3();
function frame(){requestAnimationFrame(frame);const now=performance.now(),dt=min(.1,(now-last)/1000);last=now;T0+=dt;const mineNow=S.mode==='client'?loc:S.W?.P.find(p=>p.id===S.meId);readInput(mineNow?.d|0);if(S.mode==='menu')inp.q.length=0;S.advance();if(S.mode==='client'&&!S.buf.length)return;
 const V=view(dt);if(V.ph!==wasPh){wasPh=V.ph;if(V.ph==='count')from=at(W>>1,H>>1)}while(S.events.length)fx(S.events.shift(),V);fit();
 const menu=!S.playing,port=portrait(),me=V.P.find(p=>p.id===S.meId);shift=lerp(shift,menu?1:0,ease(4,dt));lob=lerp(lob,!menu&&(V.ph==='lobby'||V.ph==='over')?1:0,ease(4,dt));
 const f=me&&!menu?me:{x:0,z:0,d:0},wide=V.ph==='count'&&V.pt>1.6||V.ph==='end'||S.tv,kx=W/2-(port?6:12),kz=H/2-8,tx=menu||wide?0:clamp(f.x+[0,2,0,-2][f.d],-kx,kx),tz=menu||wide?0:clamp(f.z+[-2,0,2,0][f.d],-kz,kz+2);look.x=lerp(look.x,tx,ease(wide?3:5,dt));look.z=lerp(look.z,tz,ease(wide?3:5,dt));
 const D=menu?(port?52:44):(wide?58:38)*(port?1.25:1);frame.D=lerp(frame.D||D,D,ease(3,dt));const el=menu?.52:.98,yaw=menu?sin(T0*.08)*.5:0;frame.el=lerp(frame.el||el,el,ease(3,dt));frame.yaw=lerp(frame.yaw||0,yaw,ease(3,dt));
 shake=max(0,shake-dt*1.6);const q=calm?0:shake*shake*2,c=cos(frame.el)*frame.D;cam.position.set(look.x+sin(frame.yaw)*c+(random()-.5)*q,frame.D*sin(frame.el)+(random()-.5)*q,look.z+cos(frame.yaw)*c);cam.lookAt(look.x,0,look.z);
 cam.setViewOffset(vw,vh,S.tv?-lob*vw*.13:port?0:-shift*vw*.17,(port?shift*vh*.24:0)+(S.tv?0:lob*vh*.12),vw,vh);cam.updateMatrixWorld();
 const sh=menu||wide?34:24;if(sun.shadow.camera.right!==sh){Object.assign(sun.shadow.camera,{left:-sh,right:sh,top:sh,bottom:-sh,far:90});sun.shadow.camera.updateProjectionMatrix()}sun.position.set(look.x-16,28,look.z+10);sun.target.position.set(look.x,0,look.z);
 const lk={};for(const p of V.P)lk[p.id]=p.co;drawBlanket(V.own,lk,from,dt);drawYarn(V.Y,T0);drawKittens(V.P,V.Y,dt,T0,{meId:S.meId,menu,still:V.ph==='count'||V.ph==='end'});
 sync(pups,V.U,o=>pickM(o.k),(v,o)=>{v.position.set(X(o.c),1.15+.15*sin(T0*3+o.id),Z(o.c));v.rotation.y=T0*1.7+o.id});
 if(V.V){if(!vac){vac=vacuumM();scene.add(vac)}vac.position.set(V.V.x,.15+.02*sin(T0*50),V.V.z);vac.rotation.y=V.V.a;vac.br.rotation.y=T0*14;if(random()<dt*14)puff(V.V.x,.6,V.V.z,1,'#f3e6d3',2,.14)}else if(vac){scene.remove(vac);vac=null}
 drawPuffs(dt);hud(V);R.render(scene,cam)}
S.menu();frame();
Object.defineProperty(window,'__fd',{value:{S,inp,loc}});
