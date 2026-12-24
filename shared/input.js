// Keyboard, touch and gamepad. raw() gives keys and stick apart so each game can treat them its own way.
import {$} from './util.js';
import {audio} from './audio.js';
const keys=new Set(),MOVE={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]};
const typing=()=>document.activeElement?.tagName==='INPUT';
let sid=null,sx=0,sz=0,ox=0,oy=0,did=null,rb=false;
/* joystick: the base follows a thumb that runs past its edge, and a mouse can drag it too, with the right button as the action. */
/* aim: the mouse points and fires, and the right half of a touch screen is a second stick that does both. */
export function initInput({joystick=false,aim=false}={}){if(aim)aimInput();
 addEventListener('keydown',e=>{if(typing()||e.metaKey||e.ctrlKey)return;if(MOVE[e.code]||e.code==='Space'){if(e.code==='Space'&&document.activeElement?.tagName==='BUTTON')return;e.preventDefault();keys.add(e.code);audio()}});
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
 const stick=$('stick'),knob=stick.firstChild;
 const base=()=>{stick.style.left=ox-60+'px';stick.style.top=oy-60+'px';stick.style.bottom='auto'};if(joystick)$('c').addEventListener('contextmenu',e=>e.preventDefault());
 $('c').addEventListener('pointerdown',e=>{audio();document.activeElement?.blur();if(e.pointerType==='mouse'){if(aim)return;if(!joystick)did=e.pointerId;else if(e.button===2)rb=true;else if(e.button===0&&sid===null){sid=e.pointerId;ox=e.clientX;oy=e.clientY;base();document.body.classList.add('mousestick')}return}
  document.body.classList.add('touch');if(e.clientX<innerWidth*.55&&sid===null){sid=e.pointerId;ox=e.clientX;oy=e.clientY;base()}else if(!aim)did=e.pointerId});
 addEventListener('pointermove',e=>{if(joystick&&e.pointerType==='mouse')rb=!!(e.buttons&2);if(e.pointerId!==sid)return;let dx=(e.clientX-ox)/46,dy=(e.clientY-oy)/46;const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m;if(joystick){ox=e.clientX-dx*46;oy=e.clientY-dy*46;base()}}sx=dx;sz=dy;knob.style.transform=`translate(${dx*32}px,${dy*32}px)`});
 const up=e=>{if(e.pointerType==='mouse'){rb=false;document.body.classList.remove('mousestick')}if(e.pointerId===sid){sid=null;sx=sz=0;knob.style.transform='';stick.removeAttribute('style')}if(e.pointerId===did)did=null};addEventListener('pointerup',up);addEventListener('pointercancel',up);
 if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch')}
export function raw(){let kx=0,kz=0,x=sx,z=sz,b=keys.has('Space')||did!==null||rb;for(const k of keys)if(MOVE[k]){kx+=MOVE[k][0];kz+=MOVE[k][1]}
 for(const g of navigator.getGamepads?.()||[])if(g){if(Math.hypot(g.axes[0],g.axes[1])>.2){x+=g.axes[0];z+=g.axes[1]}if(Math.hypot(g.axes[2]||0,g.axes[3]||0)>.3){A.gx=g.axes[2];A.gz=g.axes[3]}else A.gx=A.gz=0;A.gb=!!(g.buttons[7]?.pressed);A.ga=[2,4,5].some(i=>g.buttons[i]?.pressed);b=b||!!g.buttons[0]?.pressed}
 return{kx:Math.sign(kx),kz:Math.sign(kz),x,z,b}}
/* Second hand: ax, az is the aiming stick, m the mouse, fire and alt the two triggers. */
const A={ax:0,az:0,gx:0,gz:0,gb:false,ga:false,m:{x:0,y:0,on:-1e9,f:false},alt:new Set()};
export const rawAim=()=>({ax:A.ax||A.gx,az:A.az||A.gz,m:A.m,fire:A.m.f||A.gb,alt:A.alt.size>0||A.ga});
function aimInput(){const st=$('stick').cloneNode(true),knob=st.firstChild,c=$('c');st.id='aim';$('stick').after(st);let id=null,ox=0,oy=0;const ALT=['KeyE','KeyQ','ShiftLeft','ShiftRight'];
 addEventListener('keydown',e=>{if(!typing()&&ALT.includes(e.code))A.alt.add(e.code)});addEventListener('keyup',e=>A.alt.delete(e.code));addEventListener('blur',()=>{A.alt.clear();A.m.f=false});c.addEventListener('contextmenu',e=>e.preventDefault());
 const mouse=e=>{A.m.x=e.clientX;A.m.y=e.clientY;A.m.on=performance.now();A.m.f=!!(e.buttons&1);e.buttons&2?A.alt.add('m'):A.alt.delete('m')};
 c.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return mouse(e);if(e.clientX>=innerWidth*.55&&id===null){id=e.pointerId;ox=e.clientX;oy=e.clientY;st.style.cssText=`left:${ox-60}px;top:${oy-60}px;right:auto;bottom:auto`}});
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse')return mouse(e);if(e.pointerId!==id)return;let x=(e.clientX-ox)/46,y=(e.clientY-oy)/46;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m;ox=e.clientX-x*46;oy=e.clientY-y*46;st.style.left=ox-60+'px';st.style.top=oy-60+'px'}A.ax=x;A.az=y;knob.style.transform=`translate(${x*32}px,${y*32}px)`});
 const up=e=>{if(e.pointerType==='mouse')return mouse(e);if(e.pointerId===id){id=null;A.ax=A.az=0;knob.style.transform='';st.removeAttribute('style')}};addEventListener('pointerup',up);addEventListener('pointercancel',up)}
export const isTouch=()=>document.body.classList.contains('touch');
