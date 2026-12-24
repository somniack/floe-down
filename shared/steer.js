// Joystick steering. Whatever is pushed (keys, thumb, mouse or gamepad) becomes one stick, laid on the floor through the camera,
// so a character goes exactly the way the stick points on screen. Keys ease across, so taps make small turns.
import {T,cam,vw,vh} from './stage.js';
import {raw} from './input.js';
import {lerp,ease} from './util.js';
const S=new T.Vector3(),floorAt=(x,y)=>{S.set(x,y,.5).unproject(cam).sub(cam.position);const k=-cam.position.y/S.y;return[cam.position.x+S.x*k,cam.position.z+S.z*k]};
/* A push of (x,z) on screen, as seen by someone standing at {x,z}, turned into the same push along the floor. */
export function onFloor(at,x,z){const m=Math.hypot(x,z);if(!at||m<1e-3)return[x,z];S.set(at.x,0,at.z).project(cam);const a=S.x,b=S.y,p=floorAt(a,b),q=floorAt(a+x/m*48/vw,b-z/m*48/vh),u=q[0]-p[0],v=q[1]-p[1],l=Math.hypot(u,v);return l>1e-4&&Number.isFinite(l)?[u/l*m,v/l*m]:[x,z]}
/* The spot on the floor under a point on the page. */
export const under=(px,py)=>floorAt(px/vw*2-1,1-py/vh*2);
export function steerer(on=16,off=22){const key={x:0,z:0};
 return(dt,at)=>{const k=raw(),km=Math.hypot(k.kx,k.kz)||1,e=ease(k.kx||k.kz?on:off,dt);key.x=lerp(key.x,k.kx/km,e);key.z=lerp(key.z,k.kz/km,e);let x=key.x+k.x,z=key.z+k.z,m=Math.hypot(x,z);if(m>1){x/=m;z/=m;m=1}
  if(m<.12)x=z=0;else[x,z]=onFloor(at,x,z);return{x,z,b:k.b}}}
