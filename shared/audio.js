// Every sound is synthesised, so there are no audio files to load.
import {store} from './util.js';
let AC=null,nz;export let mute=store.get('mute')==='1';
export const setMute=m=>{mute=m;store.set('mute',m?1:0);if(master)master.gain.value=m?0:1};
let master;
export function audio(){if(!AC)try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=mute?0:1;master.connect(AC.destination);nz=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch{}
 if(AC?.state==='suspended')AC.resume().catch(()=>{})}
const env=(v,t,d)=>{const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);g.connect(master);return g};
export function tone(f,f2,d,v=.2,type='sine',at=0){if(!AC||mute)return;const t=AC.currentTime+at,o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);o.connect(env(v,t,d));o.start(t);o.stop(t+d)}
export function hiss(f,f2,d,v=.2,q=1){if(!AC||mute)return;const t=AC.currentTime,s=AC.createBufferSource(),b=AC.createBiquadFilter();s.buffer=nz;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f2,t+d);s.connect(b).connect(env(v,t,d));s.start(t,Math.random()*.3);s.stop(t+d)}
/* A continuous engine note; call set(speed 0..1, on) every frame. */
export function engine(){let o,o2,g,f;return{set(v,on){if(!AC)return;if(!o){o=AC.createOscillator();o2=AC.createOscillator();f=AC.createBiquadFilter();g=AC.createGain();o.type='sawtooth';o2.type='square';f.type='lowpass';g.gain.value=0;o.connect(f);o2.connect(f);f.connect(g).connect(master);o.start();o2.start()}
 const t=AC.currentTime;o.frequency.setTargetAtTime(70+v*190,t,.05);o2.frequency.setTargetAtTime(35+v*96,t,.05);f.frequency.setTargetAtTime(350+v*1100,t,.05);g.gain.setTargetAtTime(on?.022+.02*v:0,t,.08)}}}
