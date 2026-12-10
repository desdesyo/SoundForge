// SoundForge Adaptive Mastering 1.0 — local, deterministic DSP. No cloud/AI API.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const db=x=>20*Math.log10(Math.max(1e-9,x));
const lin=x=>Math.pow(10,x/20);
const PROFILES={
 hiphop:{label:"Hip-Hop / Drill",targetLufs:-10,shape:[1.3,1.0,.7,.25,-.25,-.45,-.25,.05,.25,.55,.7,.35,-.15,-.5,-.8]},
 balanced:{label:"Balanced Streaming",targetLufs:-14,shape:[.45,.35,.2,.05,-.05,-.1,0,.1,.2,.25,.25,.1,-.1,-.25,-.4]},
 acoustic:{label:"Acoustic / Pop",targetLufs:-14,shape:[-.55,-.35,-.1,.15,.35,.45,.35,.1,.05,.2,.35,.25,-.05,-.3,-.5]},
 dynamic:{label:"Dynamic / Natural",targetLufs:-16,shape:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}
};
const BANDS=[31.5,50,80,125,200,315,500,800,1250,2000,3150,5000,8000,12500,16000];
const EQ=[50,100,200,400,800,1600,3200,6400,10000,14000];
function biquad(data,sr,type,freq,q=0.707,gainDb=0){
 const w=2*Math.PI*freq/sr,c=Math.cos(w),s=Math.sin(w),alpha=s/(2*q);let b0,b1,b2,a0,a1,a2;
 if(type==="peak"){const A=Math.pow(10,gainDb/40);b0=1+alpha*A;b1=-2*c;b2=1-alpha*A;a0=1+alpha/A;a1=-2*c;a2=1-alpha/A}
 else if(type==="highpass"){b0=(1+c)/2;b1=-(1+c);b2=(1+c)/2;a0=1+alpha;a1=-2*c;a2=1-alpha}
 else {b0=alpha;b1=0;b2=-alpha;a0=1+alpha;a1=-2*c;a2=1-alpha}
 b0/=a0;b1/=a0;b2/=a0;a1/=a0;a2/=a0;let x1=0,x2=0,y1=0,y2=0;
 for(let i=0;i<data.length;i++){const x=data[i],y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;data[i]=y;x2=x1;x1=x;y2=y1;y1=y}
}
function bandRms(data,sr,f,q=1.7){
 const copy=new Float32Array(data),w=2*Math.PI*f/sr,c=Math.cos(w),alpha=Math.sin(w)/(2*q),a0=1+alpha;
 const b0=alpha/a0,b1=0,b2=-alpha/a0,a1=-2*c/a0,a2=(1-alpha)/a0;let x1=0,x2=0,y1=0,y2=0,sum=0,count=0;
 const stride=Math.max(1,Math.floor(sr/24000));
 for(let i=0;i<copy.length;i++){const x=copy[i],y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;if(i%stride===0){sum+=y*y;count++}}
 return Math.sqrt(sum/Math.max(1,count));
}
function spectrum(data,sr){
 const total=data.length/2,windowFrames=Math.min(total,Math.round(sr*6)),starts=total<=windowFrames?[0]:[0,Math.floor((total-windowFrames)/2),total-windowFrames],mono=new Float32Array(windowFrames*starts.length);let offset=0;
 for(const start of starts){for(let i=0;i<windowFrames;i++){const p=(start+i)*2;mono[offset+i]=(data[p]+data[p+1])*.5}offset+=windowFrames}
 const levels=BANDS.map(f=>db(bandRms(mono,sr,f)));const mean=levels.reduce((a,b)=>a+b,0)/levels.length;
 return{centers:BANDS,db:levels,relative:levels.map(x=>x-mean),sampled_seconds:Number((mono.length/sr).toFixed(2))};
}
function kWeightLufs(data,sr){
 if(sr!==48000)return null;
 const channels=[new Float64Array(data.length/2),new Float64Array(data.length/2)];
 for(let ch=0;ch<2;ch++){
  let x1=0,x2=0,y1=0,y2=0;
  const b0=1.53512485958697,b1=-2.69169618940638,b2=1.19839281085285,a1=-1.69065929318241,a2=.73248077421585;
  for(let i=0;i<channels[ch].length;i++){const x=data[i*2+ch],y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;channels[ch][i]=y}
  x1=0;x2=0;y1=0;y2=0;const c0=1,c1=-2,c2=1,d1=-1.99004745483398,d2=.99007225036621;
  for(let i=0;i<channels[ch].length;i++){const x=channels[ch][i],y=c0*x+c1*x1+c2*x2-d1*y1-d2*y2;x2=x1;x1=x;y2=y1;y1=y;channels[ch][i]=y}
 }
 const block=Math.round(sr*.4),hop=Math.round(sr*.1),energies=[];
 for(let start=0;start+block<=channels[0].length;start+=hop){let e=0;for(let ch=0;ch<2;ch++)for(let i=start;i<start+block;i++)e+=channels[ch][i]*channels[ch][i];energies.push(e/block)}
 if(!energies.length)return null;
 const absGate=Math.pow(10,(-70+.691)/10),eligible=energies.filter(e=>e>absGate);if(!eligible.length)return -70;
 const preliminary=eligible.reduce((a,b)=>a+b,0)/eligible.length,relativeGate=preliminary*.1,kept=eligible.filter(e=>e>=relativeGate);
 const mean=kept.length?kept.reduce((a,b)=>a+b,0)/kept.length:preliminary;
 return -.691+10*Math.log10(Math.max(1e-12,mean));
}
export function analyzeMaster(audio,sr=48000){
 if(!(audio instanceof Float32Array)||audio.length<4||audio.length%2)throw Error("Нужен непустой interleaved stereo Float32 буфер");
 let peak=0,sum=0,dcL=0,dcR=0;for(let i=0;i<audio.length;i+=2){const l=audio[i],r=audio[i+1];peak=Math.max(peak,Math.abs(l),Math.abs(r));sum+=l*l+r*r;dcL+=l;dcR+=r}
 const frames=audio.length/2,rms=Math.sqrt(sum/(frames*2)),sp=spectrum(audio,sr);
 return{sample_rate:sr,duration_seconds:frames/sr,peak_dbfs:db(peak),rms_dbfs:db(rms),integrated_lufs:kWeightLufs(audio,sr),dc_offset:[dcL/frames,dcR/frames],spectrum:sp};
}
function smooth(values){return values.map((v,i)=>{let s=v*2,w=2;if(i)s+=values[i-1],w++;if(i+1<values.length)s+=values[i+1],w++;return s/w})}
function compressor(data,sr){
 let env=0,gain=1;const attack=Math.exp(-1/(sr*.012)),release=Math.exp(-1/(sr*.11)),threshold=lin(-14),ratio=1.45;
 for(let i=0;i<data.length;i+=2){const peak=Math.max(Math.abs(data[i]),Math.abs(data[i+1]));env=(peak>env?attack:release)*env+(1-(peak>env?attack:release))*peak;let target=1;if(env>threshold){const out=threshold*Math.pow(env/threshold,1/ratio);target=out/env}gain=target<gain?target:release*gain+(1-release)*target;data[i]*=gain;data[i+1]*=gain}
}
function limiter(data,sr,ceilingDbtp=-1){
 const ceiling=lin(ceilingDbtp);let gain=1;const release=Math.exp(-1/(sr*.075));
 for(let i=0;i<data.length-2;i+=2){const l0=data[i],l1=data[i+2],r0=data[i+1],r1=data[i+3],p=Math.max(Math.abs(l0),Math.abs(l1),Math.abs(l0*.75+l1*.25),Math.abs(l0*.5+l1*.5),Math.abs(l0*.25+l1*.75),Math.abs(r0),Math.abs(r1),Math.abs(r0*.75+r1*.25),Math.abs(r0*.5+r1*.5),Math.abs(r0*.25+r1*.75));const target=p>ceiling?ceiling/p:1;gain=target<gain?target:release*gain+(1-release)*target;data[i]*=gain;data[i+1]*=gain}
 const last=data.length-2,p=Math.max(Math.abs(data[last]),Math.abs(data[last+1]));if(p>ceiling){const g=ceiling/p;data[last]*=g;data[last+1]*=g}
}
export function masterStereo(input,sr=48000,options={}){
 if(!(input instanceof Float32Array)||input.length<4||input.length%2)throw Error("Mastering expects interleaved stereo Float32 audio");
 if(sr<32000||sr>96000)throw Error("Mastering supports 32–96 kHz");
 const profile=PROFILES[options.profile]||PROFILES.hiphop,amount=clamp(Number(options.amount??.7),0,1),targetLufs=Number.isFinite(options.targetLufs)?clamp(options.targetLufs,-18,-8):profile.targetLufs,ceilingDbtp=Number.isFinite(options.ceilingDbtp)?clamp(options.ceilingDbtp,-3,-.3):-1;
 const before=analyzeMaster(input,sr),audio=new Float32Array(input);
 // Remove DC and inaudible rumble before tonal correction.
 for(let ch=0;ch<2;ch++){const lane=new Float32Array(audio.length/2);for(let i=0;i<lane.length;i++)lane[i]=audio[i*2+ch];biquad(lane,sr,"highpass",24,.707);for(let i=0;i<lane.length;i++)audio[i*2+ch]=lane[i]}
 const current=before.spectrum,target=options.referenceSpectrum?.relative?.length===BANDS.length?options.referenceSpectrum.relative:profile.shape;
 const delta=smooth(target.map((v,i)=>clamp(v-current.relative[i],-1.6,1.6)));
 const corrections=[];
 for(let i=0;i<EQ.length;i++){const band=BANDS.reduce((best,f,j)=>Math.abs(Math.log(f/EQ[i]))<Math.abs(Math.log(BANDS[best]/EQ[i]))?j:best,0);const g=clamp(delta[band]*amount*.48,-.85,.85);if(Math.abs(g)>.06)corrections.push({frequency:EQ[i],gain_db:Number(g.toFixed(2))})}
 for(const q of corrections)for(let ch=0;ch<2;ch++){const lane=new Float32Array(audio.length/2);for(let i=0;i<lane.length;i++)lane[i]=audio[i*2+ch];biquad(lane,sr,"peak",q.frequency,.82,q.gain_db);for(let i=0;i<lane.length;i++)audio[i*2+ch]=lane[i]}
 compressor(audio,sr);
 const compressed=kWeightLufs(audio,sr),gainDb=compressed==null?0:clamp(targetLufs-compressed,-6,6),gain=lin(gainDb);
 for(let i=0;i<audio.length;i++)audio[i]*=gain;
 limiter(audio,sr,ceilingDbtp);
 const after=analyzeMaster(audio,sr);
 return{audio,report:{engine:"SoundForge Adaptive Mastering 1.0",profile:profile.label,amount,target_lufs:targetLufs,measured_lufs_before:before.integrated_lufs,measured_lufs_after:after.integrated_lufs,peak_dbfs_before:before.peak_dbfs,peak_dbfs_after:after.peak_dbfs,rms_dbfs_after:after.rms_dbfs,true_peak_ceiling_dbtp:ceilingDbtp,eq_corrections:corrections,frequency_before:before.spectrum,frequency_after:after.spectrum,processing:["24 Hz DC/rumble high-pass","adaptive 15-band tonal analysis and gentle EQ","stereo-linked bus compression","integrated loudness gain trim","inter-sample-aware peak limiting"],notes:"Genre targets are restrained tonal-balance guides, not mandatory per-frequency standards. LUFS uses ITU-R BS.1770 K-weighting and gating at 48 kHz; true peak is estimated with 4x linear inter-sample interpolation, not a certified BS.1770 true-peak meter."}};
}
export const MASTERING_PROFILES=Object.fromEntries(Object.entries(PROFILES).map(([k,v])=>[k,{label:v.label,targetLufs:v.targetLufs}]));
