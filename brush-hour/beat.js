// The street band: a drum break and a rubbery bass line, a sixteenth-note at a time, kept in step by the game clock.
import {tone,hiss,mute} from '../shared/audio.js';
export const BPM=[104,124];const hz=n=>440*2**((n-69)/12),K='x..x..x...x..x..',H='x.xxx.xxx.xxx.xx',BASS=[[40,0,0,40,0,43,0,45,0,0,46,45,0,43,0,0],[40,0,0,40,0,43,0,45,0,0,50,0,47,0,45,43]],LEAD=[[0,0,64,0,0,67,0,0,69,0,0,67,0,0,64,0],[0,0,0,0,71,0,69,0,67,0,64,0,0,0,0,0]];let was=-1;
export function band(beat,on){const s=Math.floor(beat*4);if(s===was)return;const skip=was<0||s-was>4||s<was;was=s;if(!on||mute||skip)return;const i=s%16,bar=Math.floor(s/16);
 if(K[i]==='x')tone(130,42,.12,.17);if(i===4||i===12){hiss(2100,900,.11,.12,.8);tone(210,150,.06,.07)}if(H[i]==='x')hiss(7600,6000,.025,i%4===2?.045:.025,1.5);
 const b=BASS[bar%2][i];if(b)tone(hz(b),hz(b)*.985,.13,.14,'triangle');if(bar%8>3){const n=LEAD[bar%2][i];if(n)tone(hz(n+12),hz(n+12),.1,.03,'square')}}
