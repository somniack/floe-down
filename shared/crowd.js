// A camera for a shared screen: close in when people are together, back when they spread out, and never past the edge of the map.
import {vw,vh} from './stage.js';
const T=Math.tan(Math.PI/10),{min,max,sin,cos}=Math;
/* How far back a camera tilted by e must be to show hw either side and hd in front and behind. */
const back=(hw,hd,e)=>max(hw/(T*vw/vh),hd*(sin(e)+T*cos(e))/T);
/* pts: [{x,z}]. e: camera tilt. hx,hz: half the map with its margin. pad: room round people. lo: the closest it goes. Returns {x,z,D}. */
export function crowd(pts,{e,hx,hz,pad=5,lo=30}){const all=back(hx,hz,e);if(!pts.length)return{x:0,z:0,D:all};
 let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of pts){a=min(a,p.x);b=max(b,p.x);c=min(c,p.z);d=max(d,p.z)}
 const D=min(all,max(lo,back((b-a)/2+pad,(d-c)/2+pad,e))),lx=max(0,hx-D*T*vw/vh),lz=max(0,hz-D*T/(sin(e)+T*cos(e))),mid=(l,v)=>max(-l,min(l,v));
 return{x:mid(lx,(a+b)/2),z:mid(lz,(c+d)/2),D}}
/* Who the picture should follow: the people, or everyone when only bots are playing. */
export const folk=(P,f=()=>true)=>{const L=P.filter(p=>!p.bot&&f(p));return L.length?L:P.some(p=>!p.bot)?[]:P.filter(f)};
