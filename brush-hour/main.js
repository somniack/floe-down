// Brush Hour: wires the painting, the town and the band to the shared shell.
import {$,COLS,CNAME,lerp,ease,mixRows,wrap,clamp} from '../shared/util.js';
import {T,scene,cam,R,sun,calm,fit,portrait,vw,vh,puff,drawPuffs} from '../shared/stage.js';
import {Session} from '../shared/session.js';
import {initInput,isTouch,alt} from '../shared/input.js';
import {steerer,onFloor} from '../shared/steer.js';
import {tone,hiss} from '../shared/audio.js';
import {initShell,hooks,profile,say,big,hint,scores,lobby,hudKit,el} from '../shared/shell.js';
import {initTv,steps} from '../shared/tv.js';
import {crowd} from '../shared/crowd.js';
import {World,unpack,readIn,ROUNDS,TIME,LAST,NEED,MODES} from './world.js';
import {TOWNS,GUNS,HX,HZ,CW,CH,BLOCK,ray,flow,run} from './town.js';
import {E,PC,setTown,drawTown,stamp,flush,wallSplat} from './ground.js';
import {KINDS,drawPainters,drawShots,drawItems,drawBuckets,clearPainters} from './painters.js';
import {band,BPM} from './beat.js';
const{sin,cos,min,max,ceil,floor,random,PI,abs,hypot,atan2,tan}=Math,hex=PC.map(c=>'#'+c.getHexString()),inp={x:0,z:0,a:0,f:0,n:0};
const game={id:'brushhour',inp,unpack,readIn,packIn:i=>[i.x,i.z,i.a,i.f,i.n],menuBots:7,soloBots:5,botNames:['Van Gone','Paintrick','Dabney','Hue Grant','Pablo','Splatrick','Matte','Rolla'],makeWorld(m){const w=new World();if(m==='menu'){w.demo=1;w.town(floor(random()*2))}return w}};
const S=new Session(game,profile('bh.hat'),hooks(()=>{clearPainters();shots.clear();seenL.clear();fake=[]}));const shots=new Map(),seenL=new Set();let fake=[];
initShell(S,{id:game.id,title:['Brush','Hour'],tagline:'Paint the town before they do.',optKey:'bh.hat',opts:KINDS,optLabel:'Animal',touch:'Paint',
 onPick(key,i){const p=S.W.P.find(p=>p.id===S.meId);if(S.mode!=='menu'||!p)return;if(key==='co'){const o=S.W.P.find(q=>q!==p&&q.co===i);if(o)o.co=p.co}p[key]=i},
 /* Teams are always even: a bot fills the gap. */
 onStart(){if(S.W.ph==='over')S.W.lobby();else{if(!S.W.mode&&S.W.P.length%2)S.addBots(1);S.W.start()}}});
const flow1=steps(S,()=>S.W.round<ROUNDS?'Next town':'See the winner'),tv=initTv(S,{name:'Brush Hour',opts:KINDS,optLabel:'Animal',aim:onFloor,label:flow1.label,go(){const w=S.W;if(w.ph==='lobby'&&!w.mode&&w.P.length%2)S.addBots(1);flow1.go()},
 put(p,k){const go=hypot(k.x,k.z)>.12;if(p.dead>0||S.W.ph==='count')p.face=null;else if(go)p.face=atan2(k.x,k.z);else p.face??=p.h;return{x:k.x,z:k.z,a:wrap(assist(p.face??p.h,go?.4:.6,p,S.W)),f:k.h||k.n?1:0,n:(p.i.n|0)+k.m}},
 view(p){const w=S.W,play=w.ph==='play',full=p.ch>=NEED,up=!(p.dead>0),T=w.mode?'your colour':'the '+CNAME[p.tc].toLowerCase()+' team';return{act:'Paint',ready:up&&(play||w.ph==='lobby'),act2:'Bucket',ready2:up&&full,hot2:up&&full,score:p.score,
  note:!up?'Splat! Back in a moment.':w.ph==='lobby'||w.ph==='count'||play&&w.round===1&&!full?`You’re painting for ${T}. Hold Paint and cover the ground.`:full&&play?'Your bucket is full. Throw it!':'',
  stats:play&&up?[['Tank',w.pt<=LAST?'endless':ceil(p.tank/10)*10+'%'],['Bucket',floor(p.ch/NEED*10)*10+'%'],['Splats',p.ko],...p.wt>0?[[GUNS[p.wk].nm,ceil(p.wt)]]:[]]:[]}}});
initInput({joystick:true});const kit=hudKit(S,()=>S.W.next()),modeB=el('button',{}),bombB=el('div',{id:'bomb',textContent:'Bucket'}),cover=el('div',{id:'cover',hidden:true}),hurtE=el('div',{id:'hurt'}),mt=['Paint','Bucket'].map(n=>el('div',{},el('span',{textContent:n}),el('i',{},el('b')))),meters=el('div',{id:'meters',hidden:true},...mt);
$('extra').append(modeB);$('hud').prepend(hurtE);$('hud').append(cover,meters,bombB);modeB.onclick=()=>{modeB.blur();if(S.isHost&&S.W.ph==='lobby')S.W.setMode(S.W.mode?0:1)};bombB.addEventListener('pointerdown',e=>{e.preventDefault();inp.n++});kit.map.width=CW*3;kit.map.height=CH*3;
/* ---------- input: one stick to run and point, one button to paint ---------- */
let at=null,V0=null,wasAlt=false,face=null;const steer=steerer(30,30);
/* The nearest rival close to angle a, so painting with one stick still hits people. */
function assist(a,w,at,V0){let b=a,bd=w;if(V0&&at)for(const p of V0.P){if(p.tc===at.tc||p.dead>0)continue;const dx=p.x-at.x,dz=p.z-at.z,d=hypot(dx,dz);if(d>8||ray(E.T,at.x,at.z,atan2(dx,dz),d)<d-.3)continue;const k=abs(wrap(atan2(dx,dz)-a));if(k<bd){bd=k;b=atan2(dx,dz)}}return b}
function readInput(dt){const s=steer(dt,at),k=alt(),go=hypot(s.x,s.z)>.12;if(!at||at.dead>0||V0?.ph==='count')face=null;else if(go)face=atan2(s.x,s.z);else face??=at.h;
 inp.x=Math.round(s.x*100)/100;inp.z=Math.round(s.z*100)/100;inp.f=s.b?1:0;inp.a=Math.round(wrap(assist(face??at?.h??0,go?.4:.6,at,V0))*100)/100;if(k&&!wasAlt)inp.n++;wasAlt=k}
/* ---------- this frame's state ---------- */
let rows=0,gq=0;function view(dt){const w=S.W;if(S.mode!=='client')return{t:w.t,ph:w.ph,pt:w.pt,r:w.round,fi:w.fi,gen:w.gen,mode:w.mode,st:w.st,fo:w.fo?w.fo.tc:-1,P:w.P,S:w.S,L:w.L,I:w.I,B:w.B,G:[0,1,2].map(()=>{rows=(rows+1)%CH;return[rows,w.G.row(rows)]})};
 const{A,B,L,k}=S.window(),v={...L,t:performance.now()/1000+S.offset-.1,P:A.gen===L.gen?mixRows(A.P,B.P,k,3):L.P,B:L.B,G:[]};for(const u of S.buf)if(u.q>gq&&u.gen===L.gen){v.G.push(...u.G);gq=u.q}if(gq>L.q)gq=0;return v}
function predict(V,dt){const L=S.buf.at(-1),s=L.P.find(p=>p.id===S.meId),m=V.P.find(p=>p.id===S.meId);if(!s||!m)return;if(V.ph!=='play'&&V.ph!=='lobby'||s.dead>0){S.pred=null;return}const p=S.predict(s,dt,s=>({...s}),(p,h)=>run(p,inp,h,E),{far:3,rate:5,turn:0});p.tc=s.tc;p.dead=0;Object.assign(m,{x:p.x,z:p.z,h:p.h,vx:p.vx,vz:p.vz,f:inp.f&&s.tank>3?1:0});
 /* Our own shots leave the gun at once. The paint lands when the host says so. */
 const g=GUNS[s.wk];m.cd=(fake.cd||0)-dt;if(inp.f&&m.cd<=0&&(s.tank>g.cost+1||V.pt<=LAST&&V.ph==='play')){m.cd=max(m.cd,-dt)+g.rate;for(const o of s.wk===1?[-.24,0,.24]:[0]){const a=inp.a+o+(random()-.5)*.1;fake.push({id:0,x:p.x,z:p.z,a,k:s.wk,tc:s.tc,len:max(.2,ray(E.T,p.x,p.z,a,g.range)),cut:-1,d:.55})}pew(s.wk,1)}const cd=max(m.cd,-.02);for(const f of fake)f.d+=GUNS[f.k].v*dt;fake=fake.filter(f=>f.d<f.len);fake.cd=cd}
let pewAt=0;function pew(k,vol){const n=performance.now();if(n-pewAt<45)return;pewAt=n;if(k===3){tone(240,120,.13,.14*vol,'triangle');return}hiss(k===2?2400:1500,500,.06,.085*vol,1.1);tone(k===2?520:380,190,.05,.05*vol,'triangle')}
/* ---------- every shot, dripping and landing, for host and guests alike ---------- */
function paint(V){const me=V.P.find(p=>p.id===S.meId);for(const l of V.L)if(!seenL.has(l.id)&&l.t<=V.t){seenL.add(l.id);E.splat(l.x,l.z,l.r,l.c);if(l.r>3){stamp(l.x,l.z,l.r*.86,l.c);for(let i=0;i<9;i++){const a=random()*6.3,d=l.r*(.7+random()*.45);stamp(l.x+sin(a)*d,l.z+cos(a)*d,.3+random()*.5,l.c)}}else stamp(l.x,l.z,l.r,l.c)}if(seenL.size>400){const keep=new Set(V.L.map(l=>l.id));for(const i of seenL)if(!keep.has(i))seenL.delete(i)}
 const live=new Set(),out=[];for(const s of V.S){live.add(s.id);let o=shots.get(s.id);if(!o){if(s.t>V.t)continue;shots.set(s.id,o={d:.5});if(s.k!==4&&S.playing&&!(S.mode==='client'&&s.o===S.meId)&&(me||S.tv)){const q=S.tv?.3:s.o===S.meId?1:max(0,.55-hypot(s.x-me.x,s.z-me.z)*.04);if(q>.05)pew(s.k,q)}}
  const d=(V.t-s.t)*GUNS[s.k].v+.55;if(!o.over)o.over=flow(s,o.d,d,(x,z,r,end)=>{E.splat(x,z,r,s.tc+1);stamp(x,z,r*1.03,s.tc+1,s.id*.37+x);if(end){puff(x,.25,z,s.k===3?9:4,hex[s.tc],s.k===3?4:2.6,.13,1.1);if(s.k!==4)wallSplat(V.fi,x,z,s.tc+1,s.k===3?.9:.5)}});o.d=max(o.d,d);if(!o.over&&!(S.mode==='client'&&s.o===S.meId))out.push({...s,d})}for(const i of shots.keys())if(!live.has(i))shots.delete(i);
 for(const[j,r]of V.G)E.fix(j,r,(x,z,v)=>stamp(x,z,.42,v,-1));return out.concat(fake)}
/* ---------- events ---------- */
let shake=0,goAt=0,lastAt=-1e9,hurt=0;function fx(e,V){const[,k,a,b,c,d,f]=e,q=!S.playing,P=i=>V.P.find(p=>p.id===i),nm=i=>P(i)?.nm||'Someone',me=S.meId,arp=(l,v=.13,g=.06,w='triangle')=>l.forEach((n,i)=>tone(n,n,.13,v,w,i*g));
 if(k==='k'){S.buzz(a,350);if(b&&b!==a)S.buzz(b,90);puff(c,.8,d,30,hex[f]||'#fff',6,.28,2.6);if(!q){hiss(900,140,.28,.2,.8);tone(320,60,.25,.16);if(a===me)shake=.9;if(a===me||b===me||!b)say(!b?`${a===me?'You were':nm(a)+' was'} swept up`:b===me?`You splatted ${nm(a)}`:`${nm(b)} splatted you`);if(b===me)arp([659,988,1319])}}
 else if(k==='h'){const p=P(a);if(p)puff(p.x,.9,p.z,5,'#ffffff',3,.12,1.5);if(!q){if(a===me){shake=max(shake,.35);tone(170,90,.1,.18,'square')}else if(b===me)tone(1150,1050,.05,.1,'triangle')}}
 else if(k==='b'){puff(a,.5,b,44,hex[c],8,.32,3);if(!q){shake=max(shake,.6);hiss(1200,110,.4,.24,.7);tone(140,40,.32,.25)}}
 else if(k==='t'){if(!q)hiss(400,1600,.3,.08,1.2)}else if(k==='y'){S.buzz(a,60);if(!q&&a===me){arp([523,784,1047,1568]);say('Your bucket is full')}}
 else if(k==='p'){S.buzz(a,40);if(!q&&a===me){arp([587,740,988]);say(GUNS[b]?.nm||'')}}else if(k==='u'){puff(a,.6,b,10,'#ffffff',3,.16,2)}
 else if(k==='f'){if(!q){arp([392,494,587]);say(a===me?'The fountain is yours':nm(a)+' took the fountain')}}else if(k==='n'){if(!q&&a===me){tone(150,140,.09,.12,'square');say('Out of paint. Stop shooting to refill')}}
 else if(k==='r'){if(!q&&a===me)arp([392,587])}else if(k==='g'){goAt=performance.now();if(!q)tone(784,784,.4,.18,'triangle')}
 else if(k==='l'){lastAt=performance.now();if(!q)arp([523,659,784,1047],.15,.09,'square')}else if((k==='e'||k==='w')&&!q)arp([392,523,659,784],.14,.1)}
/* ---------- screens ---------- */
const mx=kit.map.getContext('2d'),im=mx.createImageData(CW,CH),small=document.createElement('canvas');small.width=CW;small.height=CH;const sx=small.getContext('2d'),rgb=hex.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));let mapAt=0,covKey='';
function mini(V){for(let i=0;i<E.C.length;i++){const c=E.C[i],r=c===BLOCK?[70,64,108]:c?rgb[c-1]:[240,239,248];im.data.set(r,i*4);im.data[i*4+3]=255}sx.putImageData(im,0,0);mx.imageSmoothingEnabled=false;mx.drawImage(small,0,0,CW*3,CH*3);const X=x=>(x+HX)*6,Z=z=>(z+HZ)*6,dot=(x,z,r,c)=>{mx.fillStyle=c;mx.beginPath();mx.arc(X(x),Z(z),r,0,7);mx.fill()};for(const i of V.I){dot(i.x,i.z,7,'#fff');dot(i.x,i.z,5,'#1d1838')}for(const p of V.P)if(!(p.dead>0)){dot(p.x,p.z,p.id===S.meId?11:7,'#fff');dot(p.x,p.z,p.id===S.meId?8:5,hex[p.tc])}}
const teamName=V=>c=>V.mode?V.P.find(p=>p.tc===c)?.nm||'Nobody':CNAME[c]+' team';
function hud(V){const on=S.playing,me=V.P.find(p=>p.id===S.meId),n=V.P.length,bots=V.P.filter(p=>p.bot).length,go=on&&(V.ph==='play'||V.ph==='count'),touch=isTouch(),now=performance.now(),s=ceil(V.pt),tcs=[...new Set(V.P.map(p=>p.tc))],pct=c=>E.share(c+1),live=V.ph==='play';
 scores(go?[...V.P].sort((a,b)=>V.mode?b.score+pct(b.tc)-a.score-pct(a.tc)||a.id-b.id:a.tm-b.tm||b.area-a.area).map(p=>({co:p.tc,nm:p.nm,val:V.mode?Math.round(pct(p.tc))+'%':p.ko,me:p.id===S.meId,dim:p.dead>0})):[]);kit.badge(on&&live?floor(s/60)+':'+String(s%60).padStart(2,'0'):'',V.pt<=LAST?'Last coat: endless paint':`${TOWNS[V.fi].nm}, ${V.r} of ${ROUNDS}`);
 cover.hidden=!(on&&live);const ck=tcs.map(c=>Math.round(pct(c)));if(ck.join()!==covKey){covKey=ck.join();cover.replaceChildren(...tcs.map((c,i)=>{const e=el('b',{textContent:ck[i]>7&&!V.mode?ck[i]+'%':''});e.style.cssText=`width:${ck[i]}%;background:${hex[c]}`;return e}))}
 let a='',b='';if(on){if(V.ph==='count'){a=String(max(1,s));b=TOWNS[V.fi].nm+'. '+TOWNS[V.fi].tip}else if(live){if(me?.dead>0){a='Splat!';b='Back in '+ceil(me.dead)}else if(now-goAt<800)a='Paint!';else if(now-lastAt<1600){a='Last coat!';b='Your tank never runs dry'}else if(s<=5&&s>0)a=String(s)}else if(V.ph==='over'){const t=[...V.P].sort((a,b)=>b.score-a.score)[0];a=t?teamName(V)(t.tc)+' wins!':'';b=(t?.score||0)+' points'}}
 if(big(a,b)&&/^\d$/.test(a))tone(live?587:392,live?587:392,.12,.17,'triangle');kit.map.hidden=!go||S.tv;if(go&&now-mapAt>120){mapAt=now;mini(V)}
 const show=on&&me&&(live||V.ph==='lobby');meters.hidden=!show||V.ph==='lobby'&&touch;bombB.hidden=!show||!touch;if(show){const full=me.ch>=NEED;mt[0].lastChild.firstChild.style.cssText=`width:${me.tank}%;background:${hex[me.tc]}`;mt[1].lastChild.firstChild.style.cssText=`width:${me.ch/NEED*100}%;background:${full?'#ffc21f':'#8d86b8'}`;mt[0].firstChild.textContent=me.wt>0?GUNS[me.wk].nm+' '+ceil(me.wt):'Paint';mt[1].firstChild.textContent=full&&!touch?'Bucket: press E':'Bucket';bombB.classList.toggle('idle',!full)}
 hurt=me&&live&&!(me.dead>0)?1-me.hp/100:0;hurtE.style.opacity=hurt*.9;
 tv.update(V.ph==='lobby'||V.ph==='over');lobby(S,{show:on&&(V.ph==='lobby'||V.ph==='over'),n,bots,ready:n>0,start:V.ph==='over'?'Back to lobby':'Start game',wait:'Practise your aim. The host starts the game.'});modeB.hidden=V.ph!=='lobby';modeB.textContent=MODES[V.mode];
 const w=[...tcs].sort((a,b)=>(V.P.find(p=>p.tc===b)?.got||0)-(V.P.find(p=>p.tc===a)?.got||0));kit.results(V.ph==='end'&&w.length?teamName(V)(w[0])+' takes '+TOWNS[V.fi].nm:'',on&&V.ph==='end'&&V.pt<14.6?[...V.P].sort((a,b)=>b.got-a.got||a.tm-b.tm||b.area-a.area).map(p=>({co:p.tc,nm:p.nm,me:p.id===S.meId,cells:[p.ko+(p.ko===1?' splat':' splats'),p.got+'%',p.score+(p.score===1?' pt':' pts')]})):null,V.r<ROUNDS?'Next town':'See the winner');
 const t=TIME-V.pt;hint(on&&live&&me&&V.r===1&&!(me.dead>0)?t<8?(touch?'Left thumb runs. Hold Paint to shoot the way you face.':'Run with WASD, or drag the mouse like a joystick. Hold Space to paint.'):t<15?'You run faster and refill sooner on your own colour.':t<22?`Painting fills your bucket. ${touch?'Tap Bucket':'Press E'} to throw it.`:'':'')}
/* ---------- frame loop ---------- */
let shift=1,lob=0,T0=0,last=performance.now(),D=26;const look=new T.Vector3();
function frame(){requestAnimationFrame(frame);const now=performance.now(),dt=min(.1,(now-last)/1000);last=now;T0+=dt;readInput(dt);if(S.mode==='menu')inp.x=inp.z=inp.f=0;S.advance();if(S.mode==='client'&&!S.buf.length)return;
 const V=view(dt);if(setTown(V)){shots.clear();fake=[];for(const l of V.L)seenL.delete(l.id)}if(S.mode==='client')predict(V,dt);else fake=[];V0=V;while(S.events.length)fx(S.events.shift(),V);fit();const menu=!S.playing,port=portrait()&&vw<vh,me=menu?null:V.P.find(p=>p.id===S.meId),lobbyOn=!menu&&(V.ph==='lobby'||V.ph==='over'),wide=V.ph==='count'&&V.pt>1.4||V.ph==='end'||S.tv;at=me||null;
 shift=lerp(shift,menu?1:0,ease(4,dt));lob=lerp(lob,lobbyOn?1:0,ease(4,dt));band(V.t*BPM[V.ph==='play'&&V.pt<=LAST?1:0]/60,!menu);
 const e=wide?1.25:menu?.86:1.1,tn=tan(PI/10),far=menu?25:S.tv?crowd([],{e:1.2,hx:HX+.7,hz:HZ+1.2}).D:wide?max(33/(2*tn),46/(2*tn*(vw/vh))):port?31:vh<480?22:28,free=me&&!wide,tx=menu?sin(T0*.11)*7:free?me.x+sin(inp.a)*(inp.f?1.8:.8):0,tz=menu?cos(T0*.17)*3:free?me.z+cos(inp.a)*(inp.f?1.4:.6)+.4:0;look.x=lerp(look.x,tx,ease(4,dt));look.z=lerp(look.z,tz,ease(4,dt));D=lerp(D,far,ease(2.6,dt));eN=lerp(eN,e,ease(2.6,dt));
 shake=max(0,shake-dt*2.2);const q=calm?0:shake*shake*.7;cam.position.set(look.x+(random()-.5)*q,sin(eN)*D+(random()-.5)*q,look.z+cos(eN)*D);cam.lookAt(look.x,0,look.z);scene.fog.near=D+26;scene.fog.far=D+70;cam.setViewOffset(vw,vh,S.tv?-lob*vw*.13:port?0:-shift*vw*.17,(port?shift*vh*.22:0)+(port&&free?vh*.075:0)+(S.tv?0:lob*vh*(port?.13:.09)),vw,vh);cam.updateMatrixWorld();
 if(sun.shadow.camera.right!==26){Object.assign(sun.shadow.camera,{left:-26,right:26,top:21,bottom:-21,far:80});sun.shadow.camera.updateProjectionMatrix()}sun.position.set(-13,26,11);sun.target.position.set(0,0,0);
 const fly=paint(V);drawTown(V,dt,T0);flush();drawShots(fly);drawPainters(V.P,dt,T0,{meId:S.meId,menu});drawItems(V.I,T0);drawBuckets(V.B,dt,T0);drawPuffs(dt);hud(V);R.render(scene,cam)}
let eN=.8;S.menu();frame();
Object.defineProperty(window,'__fd',{value:{S,inp,E,get pred(){return S.pred},get fake(){return fake}}});
