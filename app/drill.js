const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function rng(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296*2-1}}
function osc(freq,t){return Math.sin(2*Math.PI*freq*t)}
function makeKick(sr){const n=Math.floor(sr*.48),a=new Float32Array(n),r=rng(11);let phase=0;for(let i=0;i<n;i++){const t=i/sr,f=48+105*Math.exp(-t*24);phase+=2*Math.PI*f/sr;const env=Math.exp(-t*10.5);a[i]=(Math.sin(phase)*.92+(i<sr*.012?r()*.13:0))*env}return a}
function makeSnare(sr){const n=Math.floor(sr*.34),a=new Float32Array(n),r=rng(22);let lp=0;for(let i=0;i<n;i++){const t=i/sr,w=r(),hp=w-lp;lp+=.16*(w-lp);a[i]=(hp*.72+osc(188,t)*.22)*Math.exp(-t*17)*(t<.012?1.35:1)}return a}
function makeHat(sr,open=false){const dur=open?.42:.105,n=Math.floor(sr*dur),a=new Float32Array(n),r=rng(open?44:33);let lp=0;for(let i=0;i<n;i++){const t=i/sr,w=r(),hp=w-lp;lp+=.28*(w-lp);const metallic=(osc(7130,t)+osc(9270,t)+osc(11330,t))*.11;a[i]=(hp*.52+metallic)*Math.exp(-t*(open?9:35))*(open?.55:.42)}return a}
function makeClap(sr){const n=Math.floor(sr*.28),a=new Float32Array(n),r=rng(55);let lp=0;for(let i=0;i<n;i++){const t=i/sr,w=r(),hp=w-lp;lp+=.12*(w-lp);const burst=[0,.012,.024,.038].reduce((v,d)=>v+(t>=d?Math.exp(-(t-d)*42):0),0);a[i]=hp*.22*burst}return a}
function makePerc(sr){const n=Math.floor(sr*.23),a=new Float32Array(n);let ph=0;for(let i=0;i<n;i++){const t=i/sr,f=190-90*Math.min(1,t/.23);ph+=2*Math.PI*f/sr;a[i]=Math.sin(ph)*Math.exp(-t*19)*.48}return a}
function make808(sr,root=29,duration=1.35){const n=Math.floor(sr*duration),a=new Float32Array(n),f0=440*Math.pow(2,(root-69)/12);let ph=0;for(let i=0;i<n;i++){const t=i/sr,slide=Math.max(0,1-t/.105),f=f0*(1+.12*slide),env=Math.min(1,t/.012)*Math.exp(-t*1.35);ph+=2*Math.PI*f/sr;const s=Math.sin(ph)+.22*Math.sin(ph*2);a[i]=Math.tanh(s*1.65)*env*.88}return a}
function makePluck(sr,midi=68){const n=Math.floor(sr*.9),a=new Float32Array(n),f=440*Math.pow(2,(midi-69)/12);for(let i=0;i<n;i++){const t=i/sr,e=Math.exp(-t*4.8);a[i]=(osc(f,t)+.34*osc(f*2.01,t)+.13*osc(f*3,t))*e*.19}return a}
function makePad(sr,midis=[53,56,60],duration=2.8){const n=Math.floor(sr*duration),a=new Float32Array(n);for(let i=0;i<n;i++){const t=i/sr,fade=Math.min(1,t/.3)*Math.min(1,(duration-t)/.55),e=Math.max(0,fade);let s=0;for(let k=0;k<midis.length;k++){const f=440*Math.pow(2,(midis[k]-69)/12);s+=osc(f*(1+(k-1)*.002),t)+.24*osc(f*2.003,t)}a[i]=s/4*e*.13}return a}
function makeRiser(sr,duration=1.8){const n=Math.floor(sr*duration),a=new Float32Array(n),r=rng(77);let lp=0;for(let i=0;i<n;i++){const t=i/sr,w=r(),alpha=.015+.22*t/duration;lp+=alpha*(w-lp);a[i]=(w-lp)*Math.pow(t/duration,1.8)*.3}return a}
function add(dst,src,at,gain=1){const start=Math.max(0,Math.floor(at*48000));for(let i=0;i<src.length&&start+i<dst.length;i++)dst[start+i]+=src[i]*gain}
function encodeWav(data,sr=48000,channels=1,bits=24){const frames=data.length/channels,bytes=frames*channels*bits/8,b=new ArrayBuffer(44+bytes),v=new DataView(b),s=(o,x)=>{for(let i=0;i<x.length;i++)v.setUint8(o+i,x.charCodeAt(i))};s(0,"RIFF");v.setUint32(4,36+bytes,true);s(8,"WAVE");s(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,channels,true);v.setUint32(24,sr,true);v.setUint32(28,sr*channels*bits/8,true);v.setUint16(32,channels*bits/8,true);v.setUint16(34,bits,true);s(36,"data");v.setUint32(40,bytes,true);let o=44;for(let i=0;i<data.length;i++){const x=clamp(data[i],-.999999,.999999);if(bits===16){v.setInt16(o,Math.round(x*32767),true);o+=2}else{let q=Math.round(x*8388607);if(q<0)q+=16777216;v.setUint8(o,q&255);v.setUint8(o+1,q>>>8&255);v.setUint8(o+2,q>>>16&255);o+=3}}return new Uint8Array(b)}
function concat(parts){const n=parts.reduce((s,p)=>s+p.length,0),out=new Uint8Array(n);let o=0;for(const p of parts){out.set(p,o);o+=p.length}return out}
function zip(files){const enc=new TextEncoder(),locals=[],centrals=[];let offset=0;const crcTable=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();const crc=a=>{let c=0xffffffff;for(const x of a)c=crcTable[(c^x)&255]^(c>>>8);return(c^0xffffffff)>>>0};for(const file of files){const name=enc.encode(file.name),data=file.data instanceof Uint8Array?file.data:enc.encode(file.data),sum=crc(data),h=new Uint8Array(30+name.length),v=new DataView(h.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint32(14,sum,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,name.length,true);h.set(name,30);locals.push(h,data);const c=new Uint8Array(46+name.length),d=new DataView(c.buffer);d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint32(16,sum,true);d.setUint32(20,data.length,true);d.setUint32(24,data.length,true);d.setUint16(28,name.length,true);d.setUint32(42,offset,true);c.set(name,46);centrals.push(c);offset+=h.length+data.length}const central=concat(centrals),local=concat(locals),end=new Uint8Array(22),v=new DataView(end.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,files.length,true);v.setUint16(10,files.length,true);v.setUint32(12,central.length,true);v.setUint32(16,local.length,true);return new Blob([local,central,end],{type:"application/zip"})}
export function renderDrillProject(template,seed=1462026){
 const r=template.recipe,sr=48000,bpm=r.bpm,beat=60/bpm,bars=r.bars,duration=bars*4*beat,n=Math.ceil(duration*sr),drums=new Float32Array(n),bass=new Float32Array(n),music=new Float32Array(n),fx=new Float32Array(n);
 const kick=makeKick(sr),snare=makeSnare(sr),hat=makeHat(sr),openHat=makeHat(sr,true),clap=makeClap(sr),perc=makePerc(sr),pluck=makePluck(sr,68),pad=makePad(sr),riser=makeRiser(sr),crash=makeHat(sr,true);
 const roots=[29,29,25,27,24,24,27,25],mel=[68,72,75,72,65,68,72,75],random=rng(seed);
 const t=(bar,beatNo,offset=0)=>(bar*4+beatNo+offset)*beat;
 const full=(bar)=>bar>=4&&bar<12||bar>=16&&bar<28;
 for(let bar=0;bar<bars;bar++){
  const section=bar<4?"intro":bar<12?"main":bar<16?"break":bar<28?"drop":"outro";
  if(section==="intro"){if(bar>=2){for(let h=0;h<8;h++)if(h%2===1)add(drums,hat,t(bar,h*.5),.55)}add(music,pad,t(bar,0),.55);if(bar===2)add(music,pluck,t(bar,2),.65);continue}
  if(section==="break"){add(music,pad,t(bar,0),.85);if(bar%2===0)add(music,pluck,t(bar,1),.7);if(bar===15)add(fx,riser,t(bar,2),.9);continue}
  if(section==="outro"){if(bar===28)add(fx,riser,t(bar,0),.6);add(music,pad,t(bar,0),.48);if(bar%2===0)add(music,pluck,t(bar,2),.35);continue}
  const variation=bar%4;
  const kicks=variation===0?[0,1.5,2.75]:variation===1?[0,1.25,2.5,3.5]:variation===2?[0,1.75,2.5]:[0,.75,2.5,3.25];
  for(const k of kicks)add(drums,kick,t(bar,k),.86+(random()*.08));
  add(drums,snare,t(bar,2),.78);if(variation===3)add(drums,clap,t(bar,2),.45);
  if(variation===1||variation===3)add(drums,snare,t(bar,3.75),.19);
  for(let h=0;h<8;h++){const chance=(h%2===0)?.82:.64;if(random()<chance)add(drums,hat,t(bar,h*.5),.38+(random()*.12))}
  if(variation===2){for(let h=6;h<8;h++)add(drums,hat,t(bar,h*.5),.3)}
  if(bar%2===1)add(drums,openHat,t(bar,1.5),.35);
  if(variation===3)add(drums,perc,t(bar,3.5),.48);
  const root=roots[(bar-4+8)%8];add(bass,make808(sr,root,1.35),t(bar,0),.92);if(variation===1||variation===3)add(bass,make808(sr,roots[(bar-3+8)%8],.75),t(bar,2.65),.74);
  if(bar%2===0){add(music,pluck,t(bar,0),.9);add(music,pluck,t(bar,2.5),.68)}
  if(bar%4===2)add(music,pad,t(bar,0),.55);
  if(bar===4||bar===16||bar===24)add(fx,riser,t(bar,0),.85);
  if(bar===11||bar===27)add(fx,crash,t(bar,3.1),.45);
 }
 // Short reverse-style swells and transition accents, kept separate for editing.
 for(const b of [3,11,15,23,27])add(fx,riser,t(b,2),b===15?1:.62);
 // Apply a gentle shared peak ceiling while retaining headroom.
 let peak=0;for(let i=0;i<n;i++){const x=drums[i]+bass[i]+music[i]+fx[i];peak=Math.max(peak,Math.abs(x))}
 const gain=Math.min(1,.88/Math.max(.0001,peak));for(const a of [drums,bass,music,fx])for(let i=0;i<n;i++)a[i]*=gain;
 const left=new Float32Array(n*2);let masterPeak=0;for(let i=0;i<n;i++){const d=drums[i],b=bass[i],m=music[i],f=fx[i],duck=1-.18*Math.min(1,Math.max(0,d)*2),l=Math.tanh((d+b*duck+m*.94+f*.9)*1.12)*.88,rr=Math.tanh((d+b*duck+m*1.06+f*1.1)*1.12)*.88;left[i*2]=l;left[i*2+1]=rr;masterPeak=Math.max(masterPeak,Math.abs(l),Math.abs(rr))}
 const stems=[{name:"drums",data:drums},{name:"808_bass",data:bass},{name:"dark_melody_pad",data:music},{name:"transitions_fx",data:fx}];
 const sources=[{name:"kick",data:kick},{name:"snare",data:snare},{name:"closed_hat",data:hat},{name:"open_hat",data:openHat},{name:"clap",data:clap},{name:"low_percussion",data:perc},{name:"808_sub",data:make808(sr,29,1.6)},{name:"dark_pluck",data:pluck},{name:"minor_pad_chord",data:pad},{name:"transition_riser",data:riser},{name:"crash_hat",data:crash}];
 const files=[{name:"Drill_146_BPM.wav",data:encodeWav(left,sr,2,24)}];
 for(const s of stems)files.push({name:"stems/"+s.name+".wav",data:encodeWav(s.data,sr,1,24)});
 for(const s of sources)files.push({name:"sounds/"+s.name+".wav",data:encodeWav(s.data,sr,1,24)});
 const manifest={project:"SoundForge · Dark Drill 146",bpm,bars,key:"F minor",meter:"4/4",sample_rate:sr,master:"Drill_146_BPM.wav",stems:stems.map(s=>s.name+".wav"),individual_sounds:sources.map(s=>s.name+".wav"),duration_seconds:Number(duration.toFixed(3)),seed};
 files.push({name:"project.json",data:JSON.stringify(manifest,null,2)});
 files.push({name:"report.json",data:JSON.stringify({status:"rendered_pending_listening",engine:"SoundForge Drill DSP 1.0",bpm,bars,duration_seconds:Number(duration.toFixed(3)),sample_rate:sr,master_channels:2,master_bit_depth:24,stem_channels:1,stem_bit_depth:24,peak_dbfs:Number((20*Math.log10(Math.max(1e-9,masterPeak))).toFixed(3)),clipping:false,seed,listening_status:"pending_listening",notes:"Procedural original synthesis; perceptual acceptance requires user listening."},null,2)});
 return{blob:zip(files),manifest,files:files.map(f=>f.name),duration,peak:masterPeak};
}
