// Cartoon look: three flat tones and an ink outline.
import {T} from './stage.js';
const ramp=new T.DataTexture(new Uint8Array([110,190,255]),3,1,T.RedFormat);ramp.minFilter=ramp.magFilter=T.NearestFilter;ramp.needsUpdate=true;
export const toon=new T.MeshToonMaterial({vertexColors:true,gradientMap:ramp}),INK=new T.MeshBasicMaterial({color:'#1b1430',side:T.BackSide}),inkFlat=new T.MeshBasicMaterial({color:'#1b1430'});
/* The outline: the same shape swollen along its normals and drawn inside out. */
export const hull=(g,w)=>{const h=g.clone(),p=h.attributes.position,n=h.attributes.normal;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+n.getX(i)*w,p.getY(i)+n.getY(i)*w,p.getZ(i)+n.getZ(i)*w);return h};
export function inked(g,w=.06){const o=new T.Group();o.add(new T.Mesh(g,toon),new T.Mesh(hull(g,w),INK));return o}
