// A shanty in six-eight for squeezebox, bodhran and boots, one quaver at a time.
import {tone,hiss,mute} from '../shared/audio.js';
export const BPM=[112,132];const hz=n=>440*2**((n-69)/12),L=[[50,57],[50,57],[48,55],[48,55],[50,57],[53,60],[57,52],[50,57]],M=[[74,0,74,74,72,69],[74,0,76,77,0,0],[76,0,76,76,74,72],[76,0,77,79,0,0],[81,0,79,77,0,76],[77,76,74,72,0,69],[73,0,74,76,0,73],[74,0,0,74,0,0],[69,0,74,77,0,74],[81,0,77,74,0,0],[67,0,72,76,0,72],[79,0,76,72,0,0],[81,0,82,81,79,77],[79,77,76,77,0,74],[76,0,74,73,0,69],[74,0,0,74,0,0]];let was=-1;
export function band(beat,on){const s=Math.floor(beat*3);if(s===was)return;const skip=was<0||s-was>4||s<was;was=s;if(!on||mute||skip)return;const i=s%6,bar=Math.floor(s/6),[r,f]=L[bar%8];
 if(i===0||i===3)tone(i?96:110,46,.14,.15);if(i===2||i===5)hiss(900,500,.05,.05,.9);if(i===0)tone(hz(r-12),hz(r-12),.26,.12,'triangle');if(i===3)tone(hz(f-12),hz(f-12),.22,.09,'triangle');if(i===2||i===3||i===5)for(const n of[r+12,f+12])tone(hz(n),hz(n),.1,.018,'sawtooth');
 if(bar%24>3){const n=M[bar%16][i];if(n){tone(hz(n),hz(n)*1.002,.2,.032,'sawtooth');tone(hz(n)*1.006,hz(n),.2,.024,'square')}}}
