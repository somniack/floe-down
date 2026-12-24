// Keyboard, touch and gamepad. raw() gives keys and stick apart so each game can treat them its own way.
import {$} from './util.js';
import {audio} from './audio.js';
const keys=new Set(),MOVE={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]};
const ALT=['KeyE','KeyQ','ShiftLeft','ShiftRight'];
const typing=()=>document.activeElement?.tagName==='INPUT';
let sid=null,sx=0,sz=0,ox=0,oy=0,did=null,rb=false;
/* joystick: the base follows a thumb that runs past its edge, and a mouse can drag it too, with the right button as the action. */
export function initInput({joystick=false}={}){
 addEventListener('keydown',e=>{if(typing()||e.metaKey||e.ctrlKey)return;if(MOVE[e.code]||e.code==='Space'){if(e.code==='Space'&&document.activeElement?.tagName==='BUTTON')return;e.preventDefault();keys.add(e.code);audio()}else if(ALT.includes(e.code))keys.add(e.code)});
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
 const stick=$('stick'),knob=stick.firstChild;
 const base=()=>{stick.style.left=ox-60+'px';stick.style.top=oy-60+'px';stick.style.bottom='auto'};if(joystick)$('c').addEventListener('contextmenu',e=>e.preventDefault());
 $('c').addEventListener('pointerdown',e=>{audio();document.activeElement?.blur();if(e.pointerType==='mouse'){if(!joystick)did=e.pointerId;else if(e.button===2)rb=true;else if(e.button===0&&sid===null){sid=e.pointerId;ox=e.clientX;oy=e.clientY;base();document.body.classList.add('mousestick')}return}
  document.body.classList.add('touch');if(e.clientX<innerWidth*.55&&sid===null){sid=e.pointerId;ox=e.clientX;oy=e.clientY;base()}else did=e.pointerId});
 addEventListener('pointermove',e=>{if(joystick&&e.pointerType==='mouse')rb=!!(e.buttons&2);if(e.pointerId!==sid)return;let dx=(e.clientX-ox)/46,dy=(e.clientY-oy)/46;const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m;if(joystick){ox=e.clientX-dx*46;oy=e.clientY-dy*46;base()}}sx=dx;sz=dy;knob.style.transform=`translate(${dx*32}px,${dy*32}px)`});
 const up=e=>{if(e.pointerType==='mouse'){rb=false;document.body.classList.remove('mousestick')}if(e.pointerId===sid){sid=null;sx=sz=0;knob.style.transform='';stick.removeAttribute('style')}if(e.pointerId===did)did=null};addEventListener('pointerup',up);addEventListener('pointercancel',up);
 if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch')}
export function raw(){let kx=0,kz=0,x=sx,z=sz,b=keys.has('Space')||did!==null||rb;for(const k of keys)if(MOVE[k]){kx+=MOVE[k][0];kz+=MOVE[k][1]}
 for(const g of navigator.getGamepads?.()||[])if(g){if(Math.hypot(g.axes[0],g.axes[1])>.2){x+=g.axes[0];z+=g.axes[1]}b=b||!!g.buttons[0]?.pressed||!!g.buttons[7]?.pressed}
 return{kx:Math.sign(kx),kz:Math.sign(kz),x,z,b}}
/* A second action, for games that have one: E, Q or Shift, or the X and shoulder buttons. */
export const alt=()=>[...keys].some(k=>ALT.includes(k))||[...navigator.getGamepads?.()||[]].some(g=>g&&[2,4,5].some(i=>g.buttons[i]?.pressed));
export const isTouch=()=>document.body.classList.contains('touch');
