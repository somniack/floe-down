// Pots, pans and a surf guitar, a sixteenth-note at a time, kept in step by the game clock.
import {tone,hiss,mute} from '../shared/audio.js';
export const BPM=[132,154];const hz=n=>440*2**((n-69)/12),K='x...x..xx.x.x...',P='..x...x...x..x.x',B=[[40,0,40,40,0,40,0,43,0,43,0,45,0,43,0,38],[40,0,40,40,0,40,0,47,0,47,0,45,0,43,0,45]],G=[[64,0,0,67,0,0,69,0,70,0,69,0,67,0,64,0],[0,0,71,0,69,0,67,0,69,0,0,0,64,0,0,0],[64,0,0,67,0,0,69,0,71,0,74,0,71,0,69,0],[76,0,74,0,71,0,69,0,67,0,69,0,64,0,0,0]];let was=-1;
export function band(beat,on){const s=Math.floor(beat*4);if(s===was)return;const skip=was<0||s-was>4||s<was;was=s;if(!on||mute||skip)return;const i=s%16,bar=Math.floor(s/16);
 if(K[i]==='x')tone(150,48,.13,.16);if(i===4||i===12)hiss(1700,700,.12,.13,.7);if(P[i]==='x'){const f=[1480,1865,1244][(s*7)%3];tone(f,f*.985,.09,.022,'square');tone(f*2.76,f*2.74,.06,.014)}
 const b=B[bar%2][i];if(b)tone(hz(b),hz(b)*.99,.1,.12,'triangle');if(bar%8>1){const n=G[bar%4][i];if(n){tone(hz(n),hz(n)*1.004,.16,.035,'sawtooth');tone(hz(n)*1.005,hz(n),.16,.025,'square')}}}
