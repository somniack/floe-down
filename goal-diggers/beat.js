// A garden-shed samba on tins, shakers and a tuba, a sixteenth-note at a time.
import {tone,hiss,mute} from '../shared/audio.js';
export const BPM=[116,134];const hz=n=>440*2**((n-69)/12),K='x..xx..xx..xx..x',C='..x..x..x.x..x.x',B=[[41,0,0,48,0,0,41,0,46,0,0,53,0,0,46,0],[43,0,0,50,0,0,43,0,48,0,0,55,0,0,52,0]],M=[[72,0,0,69,0,0,72,0,74,0,0,0,70,0,0,0],[74,0,0,70,0,0,74,0,76,0,0,0,72,0,0,0],[77,0,76,0,74,0,72,0,74,0,72,0,70,0,69,0],[70,0,0,74,0,0,72,0,69,0,0,0,0,0,0,0]];let was=-1;
export function band(beat,on){const s=Math.floor(beat*4);if(s===was)return;const skip=was<0||s-was>4||s<was;was=s;if(!on||mute||skip)return;const i=s%16,bar=Math.floor(s/16);
 if(K[i]==='x')tone(120,52,.12,.13);hiss(6500,5200,.03,i%4?.025:.05,2);if(C[i]==='x'){const f=i%3?820:1090;tone(f,f*.97,.06,.035,'triangle')}
 const b=B[bar%2][i];if(b)tone(hz(b),hz(b)*.985,.17,.12,'triangle');if(bar%8>1){const n=M[bar%4][i];if(n){tone(hz(n),hz(n),.14,.04,'square');tone(hz(n-12),hz(n-12),.14,.04,'triangle')}}}
