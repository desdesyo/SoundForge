// SoundForge step sequencer: deterministic browser-side multitrack renderer.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const TRACKS=[
 {id:"kick",name:"Kick",pan:0},
 {id:"snare",name:"Snare",pan:0},
 {id:"hat",name:"Closed hat",pan:-.12},
 {id:"open",name:"Open hat",pan:.12},
 {id:"clap",name:"Clap",pan:.18},
 {id:"perc",name:"Perc",pan:-.2},
 {id:"bass",name:"808",pan:0},
 {id:"synth",name:"Synth",pan:.08}
];
export const DEFAULT_PATTERN={
 kick:[0,8],snare:[4,12],hat:[0,2,4,6,8,10,12,14],open:[7,15],
 clap:[4,12],perc:[3,11,14],bass:[0,6,8,14],synth:[2,10]
};
function noise(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296*2-1}}
function midiHz(n){return 440*Math.pow(2,(n-69)/12)}
function add(dst,src,at,gain,sr){const start=Math.max(0,Math.floor(at*sr));for(let i=0;i<src.length&&start+i<dst.length;i++)dst[start+i]+=src[i]*gain}
function voice(type,sr,seed=1,note=36){
 const dur=type==="kick"?.24:type==="snare"?.19:type==="hat"?.055:type==="open"?.24:type==="clap"?.22:type==="perc"?.11:type==="bass"?.42:.28;
 const n=Math.floor(sr*dur),a=new Float32Array(n),r=noise(seed),f=midiHz(note);let phase=0,lp=0;
 for(let i=0;i<n;i++){const t=i/sr,w=r();let x=0;
  if(type==="kick"){const hz=42+105*Math.exp(-t*28);phase+=2*Math.PI*hz/sr;x=Math.sin(phase)*Math.exp(-t*17)+w*Math.exp(-t*95)*.08}
  else if(type==="snare"||type==="clap"){const hp=w-lp;lp+=.09*(w-lp);const bursts=type==="clap"?(Math.exp(-t*48)+.65*Math.exp(-Math.max(0,t-.018)*60)+.35*Math.exp(-Math.max(0,t-.036)*70)):Math.exp(-t*24);x=hp*(type==="clap"?.55:.7)*bursts+Math.sin(2*Math.PI*185*t)*Math.exp(-t*28)*.18}
  else if(type==="hat"||type==="open"){const hp=w-lp;lp+=.16*(w-lp);const decay=type==="hat"?Math.exp(-t*75):Math.exp(-t*15);x=hp*decay*.48}
  else if(type==="perc"){phase+=2*Math.PI*(260-130*t/dur)/sr;x=Math.sin(phase)*Math.exp(-t*34)*.5}
  else if(type==="bass"){phase+=2*Math.PI*f/sr;x=(Math.sin(phase)+.13*Math.sin(phase*2))*Math.min(1,t/.012)*Math.exp(-t*2.2)*.58}
  else{phase+=2*Math.PI*f/sr;x=(Math.sin(phase)+.2*Math.sin(phase*2.01))*Math.min(1,t/.008)*Math.exp(-t*8)*.22}
  a[i]=x;
 }
 return a;
}
export function renderStepProject(pattern=DEFAULT_PATTERN,{bpm=142,bars=4,sampleRate=48000,mutes={},gains={}}={}){
 if(!Number.isFinite(bpm)||bpm<60||bpm>200)throw Error("BPM must be between 60 and 200");
 if(!Number.isInteger(bars)||bars<1||bars>16)throw Error("Bars must be 1–16");
 if(!Number.isInteger(sampleRate)||sampleRate<8000||sampleRate>96000)throw Error("Unsupported sample rate");
 const beat=60/bpm,step=beat/4,duration=bars*4*beat,frames=Math.ceil(duration*sampleRate),left=new Float32Array(frames),right=new Float32Array(frames),stems={};
 for(let ti=0;ti<TRACKS.length;ti++){
  const track=TRACKS[ti],stem=new Float32Array(frames),steps=Array.isArray(pattern[track.id])?pattern[track.id]:[];
  if(!mutes[track.id])for(let bar=0;bar<bars;bar++)for(const s of steps){
   if(!Number.isInteger(s)||s<0||s>15)continue;
   const note=track.id==="bass"?[29,29,32,27][(bar+s/16|0)%4]:track.id==="synth"?[60,63,67,65][(bar+s/16|0)%4]:36;
   const src=voice(track.id,sampleRate,ti*1009+bar*97+s*13,note),at=(bar*16+s)*step;
   const vel=(s%4===0?1:.78)*(track.id==="hat"?.72:1);
   add(stem,src,at,vel,sampleRate);
  }
  const gain=clamp(Number(gains[track.id]??1),0,1.5),pan=track.pan,lg=Math.sqrt((1-pan)/2)*gain,rg=Math.sqrt((1+pan)/2)*gain;
  for(let i=0;i<frames;i++){left[i]+=stem[i]*lg;right[i]+=stem[i]*rg}
  stems[track.id]=stem;
 }
 let peak=0;for(let i=0;i<frames;i++)peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]));
 const norm=peak>.96?.96/peak:1;if(norm!==1)for(let i=0;i<frames;i++){left[i]*=norm;right[i]*=norm}
 return{left,right,stems,sampleRate,duration_seconds:frames/sampleRate,peak:peak*norm,raw_peak:peak,normalization:norm,track_ids:TRACKS.map(t=>t.id)};
}
export function encodeStepWav(rendered,bits=24){
 const {left,right,sampleRate}=rendered,n=left.length,bytes=n*2*(bits/8),buf=new ArrayBuffer(44+bytes),v=new DataView(buf),str=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
 str(0,"RIFF");v.setUint32(4,36+bytes,true);str(8,"WAVE");str(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,sampleRate,true);v.setUint32(28,sampleRate*2*bits/8,true);v.setUint16(32,2*bits/8,true);v.setUint16(34,bits,true);str(36,"data");v.setUint32(40,bytes,true);
 let o=44;for(let i=0;i<n;i++)for(const x of [left[i],right[i]]){const s=clamp(x,-1,1);if(bits===16){v.setInt16(o,Math.round(s*32767),true);o+=2}else{let q=Math.round(s*8388607);if(q<0)q+=16777216;v.setUint8(o,q&255);v.setUint8(o+1,q>>>8&255);v.setUint8(o+2,q>>>16&255);o+=3}}
 return new Blob([buf],{type:"audio/wav"});
}
export {TRACKS};
