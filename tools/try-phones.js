// Pretend phones for trying a game's TV mode by hand. Open a game with ?tv, then in the console:
//   T = await import('/tools/try-phones.js'); await T.join('Ana','Ben'); await T.press(0,'go'); T.stick(0,1,0); await T.tap(0); T.see()
const wait=ms=>new Promise(r=>setTimeout(r,ms)),L=[],doc=i=>L[i].contentDocument,ev=(i,el,type,x,y,id)=>el.dispatchEvent(new (L[i].contentWindow.PointerEvent)(type,{pointerId:id,clientX:x,clientY:y,bubbles:true,cancelable:true}));
// It also works in the TV menu (tv/), where it follows whatever is on the screen.
export const S=()=>{const t=window.__tv;return!t?window.__fd.S:t.now<0?t.S:document.querySelector('#stage iframe')?.contentWindow.__fd?.S||t.S};
const code=()=>window.__tv?.hub.code||S().code;
export async function join(...names){for(const n of names){const f=document.createElement('iframe');f.src='/phone/?as='+n+'#'+code();f.style.cssText=`position:fixed;right:${L.length*330+8}px;bottom:8px;width:320px;height:560px;z-index:99;border:0;visibility:hidden`;document.body.append(f);L.push(f);const i=L.length-1;
  for(let k=0;k<150&&!(doc(i)?.getElementById('game')?.textContent);k++)await wait(100);const d=doc(i),e=d.getElementById('name');e.value=n;e.dispatchEvent(new Event('input'));d.getElementById('in').click();for(let k=0;k<50&&!S().W.P.some(p=>p.nm===n);k++)await wait(50)}return see()}
export async function press(i,id){doc(i).getElementById(id).click();await wait(250)}
const mid=(i,id)=>{const r=doc(i).getElementById(id).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},held={};
export function stick(i,x,z){const m=doc(i).getElementById('move'),[a,b]=mid(i,'move');if(held[i])ev(i,m,'pointerup',a,b,1);held[i]=x||z;if(x||z){ev(i,m,'pointerdown',a,b,1);ev(i,m,'pointermove',a+x*58,b+z*58,1)}}
export async function tap(i,ms=60,id='act'){const e=doc(i).getElementById(id),[a,b]=mid(i,'act');ev(i,e,'pointerdown',a,b,2);await wait(ms);ev(i,e,'pointerup',a,b,2);await wait(60)}
/* Tap a tile, on games that have a board. */
export async function tile(i,n){doc(i).querySelectorAll('#tiles button')[n].click();await wait(60)}
export const show=on=>L.forEach(f=>f.style.visibility=on?'visible':'hidden');
export const text=i=>doc(i).getElementById(doc(i).getElementById('pad').hidden?'sit':'pad').innerText.replace(/\s+/g,' ').trim();
export const see=()=>({ph:S().W.ph,P:S().W.P.map(p=>p.nm+(p.bot?'*':'')),phones:L.map((_,i)=>text(i))});
