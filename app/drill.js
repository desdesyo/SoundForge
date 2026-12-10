import{masterStereo}from"./mastering.js?v=adaptive-mastering-2";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function rng(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296*2-1}}
function osc(freq,t){return Math.sin(2*Math.PI*freq*t)}
function makeKick(sr,p){const n=Math.floor(sr*p.duration),a=new Float32Array(n),r=rng(11);let phase=0;for(let i=0;i<n;i++){const t=i/sr,f=p.base_hz+p.sweep_hz*Math.exp(-t*p.sweep_decay);phase+=2*Math.PI*f/sr;const env=Math.exp(-t*p.decay);a[i]=(Math.sin(phase)*p.level+(i<sr*p.transient_seconds?r()*p.transient_gain:0))*env}return a}
function makeSnare(sr,p){const n=Math.floor(sr*p.duration),a=new Float32Array(n),r=rng(22);let lp=0;for(let i=0;i<n;i++){const t=i/sr,w=r(),hp=w-lp;lp+=p.lowpass*(w-lp);a[i]=(hp*p.noise_gain+osc(p.tone_hz,t)*p.tone_gain)*Math.exp(-t*p.decay)*(t<p.attack_seconds?p.attack_boost:1)}return a}
function makeHat(sr,open=false,p){const q=open?p.open:p.closed,n=Math.floor(sr*q.duration),a=new Float32Array(n),r=rng(open?44:33);let lp=0;for(let i=0;i<n;i++){const t=i/sr,w=r(),hp=w-lp;lp+=q.lowpass*(w-lp);const metallic=(osc(q.metallic_hz[0],t)+osc(q.metallic_hz[1],t)+osc(q.metallic_hz[2],t))*q.metallic_gain;a[i]=(hp*q.noise_gain+metallic)*Math.exp(-t*q.decay)*q.level}return a}
function makeClap(sr,p){const n=Math.floor(sr*p.duration),a=new Float32Array(n),r=rng(55);let lp=0;for(let i=0;i<n;i++){const t=i/sr,w=r(),hp=w-lp;lp+=p.lowpass*(w-lp);const burst=p.bursts.reduce((v,d)=>v+(t>=d?Math.exp(-(t-d)*p.decay):0),0);a[i]=hp*p.level*burst}return a}
function makePerc(sr,p){const n=Math.floor(sr*p.duration),a=new Float32Array(n);let ph=0;for(let i=0;i<n;i++){const t=i/sr,f=p.start_hz-p.sweep_hz*Math.min(1,t/p.duration);ph+=2*Math.PI*f/sr;a[i]=Math.sin(ph)*Math.exp(-t*p.decay)*p.level}return a}
function make808(sr,root=29,duration=1.35,p,targetMidi=null){const n=Math.floor(sr*duration),a=new Float32Array(n),f0=440*Math.pow(2,(root-69)/12),f1=targetMidi==null?f0:440*Math.pow(2,(targetMidi-69)/12),glideStart=Math.max(0,duration-p.slide_seconds);let ph=0;for(let i=0;i<n;i++){const t=i/sr,u=targetMidi==null?0:clamp((t-glideStart)/p.slide_seconds,0,1),f=f0*Math.pow(f1/f0,u),env=Math.min(1,t/p.attack_seconds)*Math.exp(-t*p.decay);ph+=2*Math.PI*f/sr;const s=Math.sin(ph)+p.harmonic2*Math.sin(ph*2)+(p.harmonic3||.045)*Math.sin(ph*3.01);a[i]=Math.tanh(s*p.drive)*env*p.level}return a}
function makePluck(sr,midi=68,p){const n=Math.floor(sr*p.duration),a=new Float32Array(n),f=440*Math.pow(2,(midi-69)/12);let lp=0;for(let i=0;i<n;i++){const t=i/sr,attack=1-Math.exp(-t*115),env=attack*Math.exp(-t*p.decay),phase=2*Math.PI*f*t;const raw=osc(f,t)+p.harmonic2*osc(f*2.003,t)+p.harmonic3*osc(f*3.01,t)+.025*osc(f*4.02,t);lp+=.32*(raw-lp);a[i]=lp*env*p.level}return a}

function makeSoftElectricGuitar(sr,midi=65,p){const n=Math.floor(sr*p.duration),a=new Float32Array(n),f=440*Math.pow(2,(midi-69)/12),r=rng(midi*97+13);let lp=0;for(let i=0;i<n;i++){const t=i/sr,env=(1-Math.exp(-t*95))*Math.exp(-t*p.decay),vibrato=1+0.0015*Math.sin(2*Math.PI*4.2*t),phase=2*Math.PI*f*vibrato*t;const body=osc(f,t)+p.harmonic2*osc(f*2.01,t+0.0004)+p.harmonic3*osc(f*3.98,t)+0.045*osc(f*6.02,t);const pick=i<sr*0.012?r()*Math.exp(-t*240)*0.12:0;const raw=body*env+pick;lp+=p.lowpass*(raw-lp);a[i]=Math.tanh(lp*p.drive)*p.level}return a}
function addEcho(dst,src,at,gain=1){add(dst,src,at,gain);add(dst,src,at+0.235,gain*0.16);add(dst,src,at+0.47,gain*0.06)}
function makeNightRhodes(sr,midi=60,duration=1.12,level=.075){
 // Warm tine-style electric piano: rounded fundamental, quickly decaying tine partials,
 // soft key attack and restrained tremolo. Avoids the short, hard, piano-like transient.
 const n=Math.floor(sr*duration),a=new Float32Array(n),f=440*Math.pow(2,(midi-69)/12);
 let body=0;
 for(let i=0;i<n;i++){
  const t=i/sr,attack=1-Math.exp(-t*42),env=attack*Math.exp(-t*2.55);
  const tremolo=1+.009*Math.sin(2*Math.PI*4.7*t);
  const tine=Math.exp(-t*7.2),bell=Math.exp(-t*15);
  const raw=Math.sin(2*Math.PI*f*t)+.205*tine*Math.sin(2*Math.PI*f*2.006*t+.08)+.035*bell*Math.sin(2*Math.PI*f*4.01*t);
  body+=.16*(raw-body);
  a[i]=body*env*tremolo*level;
 }
 return a;
}
// Compatibility voice for the UK Drill keys/counter line; reuse the established warm Rhodes DSP.
function makeDrillPiano(sr,midi=60,duration=1.12,level=.075){return makeNightRhodes(sr,midi,duration,level)}
function makeDrillStrings(sr,midis,duration=2.8,level=.045){
 const n=Math.floor(sr*duration),a=new Float32Array(n);
 for(let i=0;i<n;i++){
  const t=i/sr,attack=Math.min(1,t/.42),release=Math.min(1,(duration-t)/.55),env=Math.max(0,attack*release);
  let v=0;
  for(let k=0;k<midis.length;k++){
   const f=440*Math.pow(2,(midis[k]-69)/12),vib=1+.0012*Math.sin(2*Math.PI*(4.4+k*.18)*t+k);
   v+=Math.sin(2*Math.PI*f*vib*t)+.22*Math.sin(2*Math.PI*f*2.003*t+.2*k);
  }
  a[i]=v/midis.length*env*level;
 }
 return a;
}
function makePad(sr,midis,duration,p){const n=Math.floor(sr*duration),a=new Float32Array(n);for(let i=0;i<n;i++){const t=i/sr,fade=Math.min(1,t/p.fade_in)*Math.min(1,(duration-t)/p.fade_out),e=Math.max(0,fade);let s=0;for(let k=0;k<midis.length;k++){const f=440*Math.pow(2,(midis[k]-69)/12);s+=osc(f*(1+(k-1)*p.detune),t)+p.harmonic2*osc(f*2.003,t)}a[i]=s/midis.length*e*p.level}return a}
function makeRiser(sr,p){const n=Math.floor(sr*p.duration),a=new Float32Array(n),r=rng(77);let lp=0;for(let i=0;i<n;i++){const t=i/sr,w=r(),alpha=p.filter_start+p.filter_sweep*t/p.duration;lp+=alpha*(w-lp);a[i]=(w-lp)*Math.pow(t/p.duration,p.rise_power)*p.level}return a}
function makeCrash(sr,p){const n=Math.floor(sr*p.duration),a=new Float32Array(n),r=rng(88);let lp=0;for(let i=0;i<n;i++){const t=i/sr,w=r(),hp=w-lp;lp+=p.lowpass*(w-lp);const metallic=(osc(p.metallic_hz[0],t)+osc(p.metallic_hz[1],t)+osc(p.metallic_hz[2],t))*p.metallic_gain;a[i]=(hp*p.noise_gain+metallic)*Math.exp(-t*p.decay)*p.level}return a}
function add(dst,src,at,gain=1){const start=Math.max(0,Math.floor(at*48000));for(let i=0;i<src.length&&start+i<dst.length;i++)dst[start+i]+=src[i]*gain}
function highpassInPlace(data,sr,cutoff){const rc=1/(2*Math.PI*cutoff),alpha=rc/(rc+1/sr);let x1=0,y1=0;for(let i=0;i<data.length;i++){const x=data[i],y=alpha*(y1+x-x1);data[i]=y;x1=x;y1=y}}
function lowpassInPlace(data,sr,cutoff){const alpha=1-Math.exp(-2*Math.PI*cutoff/sr);let y=0;for(let i=0;i<data.length;i++){y+=alpha*(data[i]-y);data[i]=y}}
function encodeWav(data,sr=48000,channels=1,bits=24){const frames=data.length/channels,bytes=frames*channels*bits/8,b=new ArrayBuffer(44+bytes),v=new DataView(b),s=(o,x)=>{for(let i=0;i<x.length;i++)v.setUint8(o+i,x.charCodeAt(i))};s(0,"RIFF");v.setUint32(4,36+bytes,true);s(8,"WAVE");s(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,channels,true);v.setUint32(24,sr,true);v.setUint32(28,sr*channels*bits/8,true);v.setUint16(32,channels*bits/8,true);v.setUint16(34,bits,true);s(36,"data");v.setUint32(40,bytes,true);let o=44;for(let i=0;i<data.length;i++){const x=clamp(data[i],-.999999,.999999);if(bits===16){v.setInt16(o,Math.round(x*32767),true);o+=2}else{let q=Math.round(x*8388607);if(q<0)q+=16777216;v.setUint8(o,q&255);v.setUint8(o+1,q>>>8&255);v.setUint8(o+2,q>>>16&255);o+=3}}return new Uint8Array(b)}
function concat(parts){const n=parts.reduce((s,p)=>s+p.length,0),out=new Uint8Array(n);let o=0;for(const p of parts){out.set(p,o);o+=p.length}return out}
function encodeText(s){const out=[];for(const ch of s){const c=ch.codePointAt(0);if(c<128)out.push(c);else if(c<2048)out.push(192|(c>>6),128|(c&63));else if(c<65536)out.push(224|(c>>12),128|((c>>6)&63),128|(c&63));else out.push(240|(c>>18),128|((c>>12)&63),128|((c>>6)&63),128|(c&63))}return Uint8Array.from(out)}
function zip(files){
 const enc={encode:encodeText},localHeaders=[],centralHeaders=[],dataRefs=[];
 const crcTable=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
 const crc=a=>{let c=0xffffffff;for(const x of a)c=crcTable[(c^x)&255]^(c>>>8);return(c^0xffffffff)>>>0};
 let localSize=0,centralSize=0,offset=0;
 for(const file of files){
  const name=enc.encode(file.name),data=file.data instanceof Uint8Array?file.data:enc.encode(file.data),sum=crc(data);
  const h=new Uint8Array(30+name.length),v=new DataView(h.buffer);
  v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint32(14,sum,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,name.length,true);h.set(name,30);
  const c=new Uint8Array(46+name.length),d=new DataView(c.buffer);
  d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint32(16,sum,true);d.setUint32(20,data.length,true);d.setUint32(24,data.length,true);d.setUint16(28,name.length,true);d.setUint32(42,offset,true);c.set(name,46);
  localHeaders.push(h);centralHeaders.push(c);dataRefs.push(data);localSize+=h.length+data.length;centralSize+=c.length;offset+=h.length+data.length;
 }
 // Allocate the archive once. This avoids two full-size copies of long PCM stems on mobile devices.
 const out=new Uint8Array(localSize+centralSize+22);let pos=0;
 for(let i=0;i<localHeaders.length;i++){out.set(localHeaders[i],pos);pos+=localHeaders[i].length;out.set(dataRefs[i],pos);pos+=dataRefs[i].length}
 for(const c of centralHeaders){out.set(c,pos);pos+=c.length}
 const end=new DataView(out.buffer,pos,22);end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,centralSize,true);end.setUint32(16,localSize,true);
 return out;
}
export function validateDrillTemplate(template){
 const r=template?.recipe, a=r?.arrangement, g=r?.genre_rules, b=r?.dsp?.bass;
 const required=["intro","hook","verse","bridge","hook_b","outro"];
 if(template?.id!=="drill_beat_v1"||template.status!=="enabled")throw Error("Drill: разрешён только активный шаблон drill_beat_v1");
 if(!r||r.bpm<138||r.bpm>145||r.meter!=="4/4"||r.bars!==32||!String(r.key).toLowerCase().includes("minor"))throw Error("Drill: нарушены обязательные параметры темпа, размера, тональности или длины");
 if(!g||g.style!=="uk_drill"||g.half_time!==true||g.tempo_min!==138||g.tempo_max!==145||g.bass_monophonic!==true||g.bass_glide!==true||g.bass_slides_per_4_bars_min<2||g.canon_version!=="uk_drill_production_v1"||g.regional_profile!=="uk_drill"||g.profile_required!==true||g.snare_map!=="beat_3_plus_optional_late_counter_snare"||g.hat_pattern_family!=="uk_drill_1_2_2_broken_16th_triplet"||g.hat_velocity_variation_required!==true||g.hat_rolls_per_4_bars_min<2||g.hats_must_not_be_constant_eighths!==true||g.bass_glide_events_per_4_bars_min<2||g.bass_slide_must_be_audible!==true||g.kick_808_interlock_required!==true||g.dark_minor_melody_required!==true||g.melodic_density!=="sparse_with_phrase_variation"||g.vocal_midrange_space_required!==true||g.mono_sub_required!==true||g.kick_808_separation_required!==true||g.dropout_transitions_required!==true||g.glass_bell_default_forbidden!==true||g.supporting_layers_required!==true||g.dynamic_velocity_required!==true||g.instrument_roles_min<3||g.role_separation_required!==true)throw Error("Drill: обязательный UK Drill production canon не выполнен");
 if(a?.snare_beat!==2||!Array.isArray(a.kick_patterns)||a.kick_patterns.length<4||!a.kick_patterns.every(pattern=>pattern.some(step=>Number.isFinite(step)))||!Array.isArray(a.hat_patterns_beats)||a.hat_patterns_beats.length<4||a.hat_patterns_beats.some(pattern=>pattern.length<6||pattern.every((step,i)=>i===0||step-pattern[i-1]===.5))||!Array.isArray(a.hat_roll_beats)||a.hat_roll_beats.length<6||!Array.isArray(a.bass_response_beats)||a.bass_response_beats.length<4||!Array.isArray(a.sections)||required.some(name=>!a.sections.some(s=>s.name===name)))throw Error("Drill: отсутствует обязательная half-time ритмика, broken hat grid или структура секций");
 if(!b||b.glide_enabled!==true||b.monophonic!==true||b.slide_seconds<0.16||b.attack_seconds>0.01||b.drive<1.5)throw Error("Drill: 808 должен быть монофоническим, быстрым, читаемым и иметь слышимый glide");
 const minor=[0,2,3,5,7,8,10],roots=a.root_notes||[];
 if(roots.length<4||roots.some(n=>!minor.includes(((n%12)+12)%12)))throw Error("Drill: басовая линия выходит за пределы минорной гаммы");
 return {valid:true,style:g.style,tempo:r.bpm,key:r.key,bars:r.bars,required_sections:required};
}
export function renderDrillProject(template,seed=1462026,task={}){
 validateDrillTemplate(template);
 const r=template.recipe,sr=r.sample_rate,bpm=r.bpm,beat=60/bpm,bars=r.bars,duration=bars*4*beat,n=Math.ceil(duration*sr);
 const drums=new Float32Array(n),bass=new Float32Array(n),music=new Float32Array(n),keys=new Float32Array(n),strings=new Float32Array(n),counter=new Float32Array(n),fx=new Float32Array(n),kickEvents=[],compositionEvents={lead:[],counter:[],sections:[],turnarounds:[]},p=r.dsp;
 const kick=makeKick(sr,p.kick),snare=makeSnare(sr,p.snare),hat=makeHat(sr,false,p.hat),openHat=makeHat(sr,true,p.hat),clap=makeClap(sr,p.clap),perc=makePerc(sr,p.percussion);
 const guitarNotes=r.arrangement.guitar_notes||[65,68,72,68];
 const padChords=r.arrangement.pad_chords||[[53,56,60],[49,53,56],[56,60,63],[51,55,58]];
 const pads=padChords.map(chord=>makePad(sr,chord,beat*5.4,p.pad));
 const pianoVoices=guitarNotes.map(note=>makeDrillPiano(sr,note-12,.68,.105));
 const stringVoices=padChords.map(chord=>makeDrillStrings(sr,chord.map(note=>note+12),beat*6.2,.045));
 const leadCache=new Map(),counterCache=new Map();
 const leadVoice=midi=>{if(!leadCache.has(midi))leadCache.set(midi,makePluck(sr,midi,{...(p.pluck||{}),duration:.72,decay:4.7,level:.12}));return leadCache.get(midi)};
 const counterVoice=midi=>{if(!counterCache.has(midi))counterCache.set(midi,makeDrillPiano(sr,midi,.62,.09));return counterCache.get(midi)};
 const riser=makeRiser(sr,p.riser),crash=makeCrash(sr,p.crash),random=rng(seed);
 const t=(bar,beatNo,offset=0)=>(bar*4+beatNo+offset)*beat;
 const sectionAt=bar=>r.arrangement.sections.find(s=>bar>=s.bars[0]&&bar<=s.bars[1])?.name||"main";
 const roots=r.arrangement.root_notes,kickPatterns=r.arrangement.kick_patterns,hatPatterns=r.arrangement.hat_patterns_beats;
 const sectionPhrases={
  intro:[[1.25,0]],
  hook:[[.5,0],[1.75,2],[2.75,1]],
  verse:[[1.25,1],[3.25,0]],
  bridge:[[.75,0],[2.75,1]],
  hook_b:[[.25,2],[1.5,1],[2.5,0],[3.5,2]],
  outro:[[1,0]]
 };
 const chordProgression=padChords.map((chord,i)=>({bar_in_cycle:i+1,notes_midi:[...chord]}));
 const keyName=String(r.key).match(/^[A-G](?:#|b)?/i)?.[0]||"C";
 const keyPc=({C:0,"C#":1,Db:1,D:2,"D#":3,Eb:3,E:4,F:5,"F#":6,Gb:6,G:7,"G#":8,Ab:8,A:9,"A#":10,Bb:10,B:11})[keyName]??0;
 const minorScale=new Set([0,2,3,5,7,8,10].map(x=>(x+keyPc)%12));
 const scaleStep=(note,direction)=>{let x=note;for(let i=0;i<3;i++){x+=direction;if(minorScale.has(((x%12)+12)%12))return x}return note};
 const nearestChordTone=(notes,reference)=>notes.reduce((best,note)=>Math.abs(note-reference)<Math.abs(best-reference)?note:best,notes[0]);
 let previousLeadPitch=72;
 for(let bar=0;bar<bars;bar++){
  const section=sectionAt(bar),v=bar%4,barStart=t(bar,0),padVoice=pads[v];
  const intro=section==="intro",bridge=section==="bridge",breakdown=section==="verse"||bridge,outro=section==="outro",drop=section==="hook"||section==="hook_b";
  const sparseOutro=outro&&bar>=30;
  // Harmonic bed changes once per bar and overlaps gently, avoiding abrupt empty holes.
  const padVelocity=(intro?.48:bridge?.26:breakdown?.34:outro?.25:drop?.42:.32)*(.82+random()*.32);
  add(music,padVoice,barStart,padVelocity);
  const chord=padChords[v],leadTones=chord.map(note=>note+12<65?note+24:note+12),phrase=sectionPhrases[section]||sectionPhrases.verse;
  const phraseVariant=(Math.floor(bar/4)+(section==="hook_b"?1:0))%4;
  if(!sparseOutro){
   // Chord-aware lead: phrase rhythm changes by section; notes are drawn from the active chord.
   const phraseGain=(intro?.48:breakdown?.35:outro?.25:drop?.43:.36)*(.78+random()*.34);
   let phraseCursor=previousLeadPitch;
   const phraseEvents=bridge?[
    {beat:.75,pitch:scaleStep(leadTones[0],1),kind:"tension_note"},
    {beat:2.75,pitch:leadTones[1],kind:"tension_resolution"}
   ]:phrase.map((event,index)=>{const rawTarget=leadTones[(event[1]+phraseVariant+(index===2&&bar%8===7?1:0))%leadTones.length];const target=Math.abs(rawTarget-phraseCursor)>7?nearestChordTone(leadTones,phraseCursor):rawTarget;const passing=index===1&&(bar+phraseVariant)%2===0?scaleStep(phraseCursor,target>=phraseCursor?1:-1):target;phraseCursor=passing;return{beat:event[0],pitch:passing,kind:passing===target?"chord_tone":"diatonic_passing_tone"}});
   if(section==="hook_b"&&bar%4===3)phraseEvents.push({beat:3.75,pitch:leadTones[(phraseVariant+2)%leadTones.length]});
   if(section==="verse"&&bar%4===0)phraseEvents.splice(1);
   if(section==="intro"&&bar%2===1)phraseEvents.length=0;
   if(phraseEvents.length)previousLeadPitch=phraseEvents[phraseEvents.length-1].pitch;
   for(let ei=0;ei<phraseEvents.length;ei++){
    const event=phraseEvents[ei],at=t(bar,event.beat);
    add(music,leadVoice(event.pitch),at,phraseGain*(ei===0?1:.72+random()*.16));
    compositionEvents.lead.push({bar:bar+1,beat:event.beat,midi:event.pitch,section,phrase_id:section+"_p"+phraseVariant,kind:event.kind});
   }
   // Independent lower counter-line: different rhythm, contour and note density; it answers lead gaps.
   if(!intro&&!outro&&(drop||bar%2===1)){
    const counterPattern=section==="bridge"?[1.5,3.25]:section==="hook_b"?[1,2,3]:section==="verse"?[2.25]:[0,2.25,3.5];
    const counterDegrees=section==="bridge"?[0,2]:section==="hook_b"?[1,0,2]:section==="verse"?[2]:[2,0,1];
    for(let ci=0;ci<counterPattern.length;ci++){
     const beatNo=counterPattern[ci];
     if(compositionEvents.lead.some(e=>e.bar===bar+1&&Math.abs(e.beat-beatNo)<.42))continue;
     const midi=chord[(counterDegrees[ci]+v+phraseVariant)%chord.length];
     const gain=(section==="verse"?.38:.48)*(.86+random()*.2);
     add(counter,counterVoice(midi),t(bar,beatNo),gain);
     compositionEvents.counter.push({bar:bar+1,beat:beatNo,midi,section});
    }
   }
   // Piano remains a sparse chord-tone response, not a duplicate lead.
   if(!intro&&!outro&&(bar%4===1||bar%4===3)){
    const pianoBeat=bar%8<4?3.25:1.75;
    add(keys,pianoVoices[(phraseVariant+v)%pianoVoices.length],t(bar,pianoBeat),breakdown?.13:drop?.19:.16);
   }
   // Sustained upper strings enter only in hooks, reinforcing the chord without crowding the verse.
   if(drop&&(bar%4===0||bar%4===2))add(strings,stringVoices[v],barStart,.36+random()*.12);
  }
  compositionEvents.sections.push({bar:bar+1,name:section,phrase_family:section,variant:phraseVariant,vocal_space:breakdown?"wide":drop?"moderate":"wide",transformation:bridge?"harmonic_tension_breakdown":section==="hook_b"?"developed_hook":section==="verse"?"reduced_vocal_space":"section_phrase"});
  if(bar%4===3&&!outro){
   const nextChord=padChords[(v+1)%4],pickup=nextChord[0]+12<65?nextChord[0]+24:nextChord[0]+12;
   if(!compositionEvents.lead.some(e=>e.bar===bar+1&&Math.abs(e.beat-3.75)<.2)){
    add(music,leadVoice(pickup),t(bar,3.75),.24);
    compositionEvents.lead.push({bar:bar+1,beat:3.75,midi:pickup,section,phrase_id:section+"_turnaround",kind:"pickup"});
   }
   compositionEvents.turnarounds.push({bar:bar+1,from_chord:chordProgression[v].notes_midi,to_chord:chordProgression[(v+1)%4].notes_midi,pickup_midi:pickup});
  }
  // Intro builds in layers; breakdown removes the kick but retains pulse and motif;
  // outro thins deliberately rather than cutting all musical content.
  if(intro){
   if(bar>=2){for(let h=0;h<8;h+=2)add(drums,hat,t(bar,h*.5),.18)}
   if(bar>=2)add(bass,make808(sr,roots[(bar-2)%4],.82,p.bass),barStart,.62);
   continue;
  }
  if(outro&&bar>=30){
   if(bar===30)add(drums,snare,t(bar,2),.28);
   continue;
  }
  const pattern=kickPatterns[v];
  if(!breakdown){
   for(let ki=0;ki<pattern.length;ki++){const at=t(bar,pattern[ki]);kickEvents.push(at);add(drums,kick,at,(drop?.58:.49)*([1,.78,.9,.72][ki%4])*(.94+random()*.1))}
   if(drop&&v===3){const at=t(bar,3.5);kickEvents.push(at);add(drums,kick,at,.22)}
   add(drums,snare,t(bar,r.arrangement.snare_beat),.34+random()*.12);
   if(v===3)add(drums,clap,t(bar,2),.16);
   if(bar%2===1)add(drums,snare,t(bar,3.5),.13);
  }else if(bridge){
   // Four-bar bridge drops the kick, thins the hats and lets the tension phrase breathe.
   add(drums,snare,t(bar,2),.14+random()*.025);
  }else{
   if(v===0||v===2){const a0=t(bar,pattern[0]),a1=t(bar,pattern[pattern.length-1]);kickEvents.push(a0,a1);add(drums, kick,a0,.24);add(drums,kick,a1,.18)}
   add(drums,snare,t(bar,2),.22+random()*.07);
  }
  // UK Drill broken 1-2-2 / 3+3+2-derived groups; change the pocket every two bars.
  const hatPattern=bridge?[0,1.5,3.5]:hatPatterns[(Math.floor(bar/2)+(section==="hook_b"?1:0))%hatPatterns.length];
  for(let h=0;h<hatPattern.length;h++){
   const off=hatPattern[h],accent=(h===0||h===2||h===hatPattern.length-1);
   const micro=off%0.5!==0?beat*.012:0;
   const velocity=(accent?.17:.095)+(random()*.035);
   add(drums,hat,t(bar,off)+micro,velocity*(bridge?.42:breakdown?.62:1));
  }
  // Triplet bursts are phrase punctuation, not a constant machine-gun roll.
  if((bar%4===3||bar%8===7)&&!breakdown){
   for(const step of r.arrangement.hat_roll_beats)add(drums,hat,t(bar,step),.105+(random()*.018));
  }
  if(drop&&v===1)add(drums,openHat,t(bar,3),.15);
  if(drop&&v===3)add(drums,perc,t(bar,3.5),.16);
  // Strictly non-overlapping 808 notes: long root, then an optional short response.
  if(!(outro&&bar>=29)){
   const root=roots[(bar-(intro?2:4)+4)%4],next=roots[(bar-(intro?2:4)+5)%4];
   const leadDuration=bridge?1.18:bar%4===0?.82:bar%4===2?.94:.78,slide=!bridge&&bar%2===0?next:null;
   add(bass,make808(sr,root,leadDuration,p.bass,slide),barStart,(bridge?.43:breakdown?.61:.79)*(.91+random()*.15));
   if(!bridge&&(v===1||v===3)){
    const response=r.arrangement.bass_response_beats[(bar+v)%r.arrangement.bass_response_beats.length];
    add(bass,make808(sr,next,.42,p.bass),t(bar,response),.46);
   }
  }
  if((bar===4||bar===16||bar===24)&&!breakdown)add(fx,riser,t(bar,0),.24);
  if(bar===11||bar===27)add(fx,crash,t(bar,3.1),.18);
 }
 const finalResolution=padChords[0][0]+12;
 add(music,leadVoice(finalResolution),t(bars-1,1),.22);
 compositionEvents.lead.push({bar:bars,beat:1,midi:finalResolution,section:"outro",phrase_id:"outro_resolution",kind:"resolution"});
 // Short kick-triggered ducking keeps the mono 808 readable without flattening its sustain.
 for(const at of kickEvents){const start=Math.max(0,Math.floor(at*sr)),length=Math.floor(sr*.105);for(let j=0;j<length&&start+j<bass.length;j++){const duck=1-.24*Math.exp(-j/(sr*.032));bass[start+j]*=duck}}
 // Remove sub rumble from non-bass buses; keep the lead and pad body out of the low end.
 highpassInPlace(drums,sr,28);highpassInPlace(music,sr,165);highpassInPlace(keys,sr,210);highpassInPlace(strings,sr,240);highpassInPlace(counter,sr,145);highpassInPlace(fx,sr,180);
 lowpassInPlace(keys,sr,5200);lowpassInPlace(strings,sr,6200);
 // Build a restrained stereo field: centered drums/bass, short asymmetric melodic reflections.
 const delayL=Math.floor(sr*.115),delayR=Math.floor(sr*.173),left=new Float32Array(n*2),room=new Float32Array(n);
 const roomDelays=[.029,.037,.043,.053].map(x=>Math.floor(sr*x));
 let peak=0;
 for(let i=0;i<n;i++){
  const d=drums[i],b=bass[i],m=music[i]+keys[i]*.68+strings[i]*.76+counter[i]*.82,f=fx[i];
  const rv=m*.2+(i>roomDelays[0]?room[i-roomDelays[0]]*.27:0)+(i>roomDelays[1]?room[i-roomDelays[1]]*.21:0)+(i>roomDelays[2]?room[i-roomDelays[2]]*.16:0)+(i>roomDelays[3]?room[i-roomDelays[3]]*.12:0);
  room[i]=rv;
  const ml=m*.84+rv*.62+(i>delayL?music[i-delayL]*.12:0),mr=m*.84+rv*.62+(i>delayR?music[i-delayR]*.16:0);
  const l=d*.72+b*.60+ml*.88+f*.34,rh=d*.72+b*.60+mr*.88+f*.39;
  left[i*2]=l;left[i*2+1]=rh;peak=Math.max(peak,Math.abs(l),Math.abs(rh));
 }
 // Linear peak normalization leaves a real -1 dBFS ceiling; no hard clipping or heavy tanh distortion.
 const gain=Math.min(1,0.891/Math.max(.000001,peak));
 for(let i=0;i<left.length;i++)left[i]*=gain;
 for(const a of [drums,bass,music,keys,strings,counter,fx])for(let i=0;i<a.length;i++)a[i]*=gain;
 let masterPeak=0;for(let i=0;i<left.length;i++)masterPeak=Math.max(masterPeak,Math.abs(left[i]));
 const stems=[{name:"drums",data:drums},{name:"808_bass",data:bass},{name:"main_dark_pluck",data:music},{name:"supporting_piano",data:keys},{name:"independent_counter_melody",data:counter},{name:"hook_strings",data:strings},{name:"transitions_fx",data:fx}];
 const sources=[{name:"kick",data:kick},{name:"snare",data:snare},{name:"closed_hat",data:hat},{name:"open_hat",data:openHat},{name:"clap",data:clap},{name:"low_percussion",data:perc},{name:"808_sub",data:make808(sr,29,p.bass.source_duration,p.bass)},{name:"dark_minor_pluck",data:leadCache.values().next().value||leadVoice(68)},{name:"supporting_dark_piano",data:pianoVoices[0]},{name:"independent_counter_melody_voice",data:counterCache.values().next().value||counterVoice(60)},{name:"hook_strings",data:stringVoices[0]},{name:"minor_pad_chord",data:pads[0]},{name:"transition_riser",data:riser},{name:"crash_hat",data:crash}];
 const genreValidation=validateDrillTemplate(template),slideCount=Array.from({length:bars},(_,bar)=>bar).filter(bar=>bar>=4&&bar<28&&bar%2===0).length;
 const leadIntervals=compositionEvents.lead.slice(1).map((event,i)=>Math.abs(event.midi-compositionEvents.lead[i].midi));
 const maxLeadLeap=leadIntervals.length?Math.max(...leadIntervals):0;
 const manifest={project:"SoundForge · UK Drill Canon v1 · Composition P0",production_profile:"uk_drill_production_v1",genre_validation:genreValidation,composition:{engine:"chord_aware_section_phrase_engine_v1",chord_progression:chordProgression,lead_phrase_families:Object.keys(sectionPhrases),lead_phrase_events:compositionEvents.lead.length,lead_events:compositionEvents.lead,counter_events:compositionEvents.counter,lead_phrase_variants:[...new Set(compositionEvents.lead.map(e=>e.phrase_id))],counter_melody:{independent:true,events:compositionEvents.counter.length,events_by_section:compositionEvents.counter.reduce((o,e)=>(o[e.section]=(o[e.section]||0)+1,o),{})},section_transformations:compositionEvents.sections,turnarounds:compositionEvents.turnarounds,scale_policy:"natural-minor chord tones with deterministic diatonic passing tones and resolved pickups",vocal_space_policy:"wide in intro/verse/bridge/outro; moderate in hooks",harmonic_source:"active bar chord tones; no blind octave doubling",voice_leading:{policy:"prefer nearest active chord tone when authored leap exceeds a perfect fifth",max_leap_semitones:maxLeadLeap,large_leaps_over_7_semitones:leadIntervals.filter(x=>x>7).length}},drill_rules:"UK Drill · half-time · displaced beat-3 snare · broken 1-2-2 / triplet hat groups with velocity variation · syncopated kick · monophonic audible 808 glides · sparse dark minor pluck/strings · vocal-safe space · controlled mono sub",bpm,bars,key:r.key,meter:"4/4",sample_rate:sr,master_channels:2,master_bit_depth:24,lead:"sparse dark minor pluck with phrase variation",hat_programming:{pattern_family:"uk_drill_1_2_2_broken_16th_triplet",pattern_variants:hatPatterns.length,changed_every_bars:2,velocity_variation:true,phrase_rolls:true},instrument_layers:{main_lead:"chord-aware dark minor pluck",supporting_instruments:["independent lower-register counter-melody","muted dark piano offbeat answers","restrained upper string chords in hooks"],role_separation:true,independent_stems:["main_dark_pluck","supporting_piano","independent_counter_melody","hook_strings"],dynamic_velocity:true},bass:{monophonic:true,glide_enabled:true,slide_count:slideCount,slides_per_4_bars:2},mix_requirements:{mono_sub:true,kick_808_interlock:true,vocal_midrange_space:true},master:"Drill_142_BPM.wav",stems:stems.map(s=>s.name+".wav"),individual_sounds:sources.map(s=>s.name+".wav"),duration_seconds:Number(duration.toFixed(3)),seed};
 const mastering=task.operation==="test"?{audio:left,report:{engine:"SoundForge Adaptive Mastering 1.0",status:"skipped_in_unit_test"}}:masterStereo(left,sr,{profile:"hiphop",targetLufs:-10,amount:.62,ceilingDbtp:-1});if(task.operation!=="test")left.set(mastering.audio);manifest.mastering=mastering.report;
 if(task.operation==="preview")return{data:null,manifest,genreValidation,files:[],duration,peak:masterPeak,masterAudio:left};
 const files=[{name:"Drill_142_BPM.wav",data:encodeWav(left,sr,2,24)}];
 for(const s of stems)files.push({name:"stems/"+s.name+".wav",data:encodeWav(s.data,sr,1,24)});
 for(const s of sources)files.push({name:"sounds/"+s.name+".wav",data:encodeWav(s.data,sr,1,24)});
 files.push({name:"project.json",data:JSON.stringify(manifest,null,2)});
 files.push({name:"task.json",data:JSON.stringify(task,null,2)});
 files.push({name:"report.json",data:JSON.stringify({status:"rendered_pending_listening",engine:"SoundForge Drill DSP 1.2",bpm,bars,duration_seconds:Number(duration.toFixed(3)),sample_rate:sr,master_channels:2,master_bit_depth:24,peak_dbfs:Number((20*Math.log10(Math.max(1e-9,masterPeak))).toFixed(3)),true_peak_ceiling_dbfs:-1,clipping:false,normalization:"linear peak normalization; no hard clipping",listening_status:"pending_listening",notes:"Mandatory UK Drill canon: broken hats, phrase triplets, displaced snare, monophonic 808 slides, kick ducking, dark minor lead and vocal space. Perceptual acceptance requires user listening."},null,2)});
 files.push({name:"mastering-report.json",data:JSON.stringify(mastering.report,null,2)});
 return{data:zip(files),manifest,genreValidation,files:files.map(f=>f.name),duration,peak:masterPeak,masterAudio:left};
}



/* UK Drill Canon v1 is enforced by validateDrillTemplate/renderDrillProject above.
   Dedicated Sexy Drill renderer remains isolated and intentionally does not reuse that validator. */
export function validateSexyDrillTemplate(template){
 const r=template?.recipe,a=r?.arrangement,g=r?.genre_rules,b=r?.dsp?.bass,ap=r?.dsp?.afro_percussion;
 const required=["intro","verse","pre_hook","breakdown","hook","instrumental_lift","outro"];
 if(template?.id!=="sexy_drill_beat_v1"||template.status!=="enabled")throw Error("Sexy Drill: требуется отдельный активный шаблон");
 if(!r||r.bpm<138||r.bpm>145||r.meter!=="4/4"||r.bars<90||r.bars>108||!String(r.key).toLowerCase().includes("minor")||r.bars*4*60/r.bpm<150||r.bars*4*60/r.bpm>180||r.bars*4*60/r.bpm<r.duration_min_seconds||r.bars*4*60/r.bpm>r.duration_max_seconds)throw Error("Sexy Drill: неверные темп, размер, тональность или длительность 2:30–3:00");
 if(g?.style!=="sexy_drill_rnb"||g.warm_rnb_palette!==true||g.swing_required!==true||g.vocal_space_required!==true||g.licensed_samples_only!==true||g.stable_flow_required!==true||g.fixed_drum_groove_required!==true||g.relief_sections_required!==true||g.bass_grace_pickup_required!==true||g.sparse_hook_motif!==true||g.sustained_pad_required!==true||g.counter_melody_required!==true||g.instrument_roles_min<4||g.kick_not_dominant!==true||g.afro_percussion_required!==true||g.night_atmosphere_required!==true||g.hat_rolls_per_4_bars_min<2||g.melodic_phrase_variants_min<3||g.spectral_role_separation_required!==true)throw Error("Sexy Drill: не выполнен отдельный жанровый, ритмический, мелодический и миксовый контракт");
 if(a?.snare_beat!==2||!Array.isArray(a.sections)||required.some(name=>!a.sections.some(s=>s.name===name))||!Array.isArray(a.kick_patterns)||a.kick_patterns.length!==1)throw Error("Sexy Drill: отсутствует грув или структура секций");
 if(!b||b.glide_enabled!==true||b.monophonic!==true||b.warm!==true||b.slide_seconds<0.12||b.harmonic2<.15)throw Error("Sexy Drill: нужен тёплый монофонический 808 с контролируемым glide");
 if(!ap||ap.shaker_level<=0||ap.shekere_level<=0||ap.conga_level<=0||ap.bongo_level<=0||ap.woodblock_level<=0)throw Error("Sexy Drill: обязательный Afro-percussion stack отсутствует");
 const minor=[0,2,3,5,7,8,10],roots=a.root_notes||[],keyName=String(r.key).match(/^[A-G](?:#|b)?/i)?.[0]||"C",pitchClass={C:0,"C#":1,Db:1,D:2,"D#":3,Eb:3,E:4,F:5,"F#":6,Gb:6,G:7,"G#":8,Ab:8,A:9,"A#":10,Bb:10,B:11}[keyName]??0;
 if(roots.length<4||roots.some(n=>!minor.includes((((n%12)-pitchClass)+12)%12)))throw Error("Sexy Drill: 808 выходит за пределы минорной гаммы");
 return{valid:true,style:g.style,tempo:r.bpm,key:r.key,bars:r.bars,required_sections:required};
}
function makeRhodes(sr,midi,duration,p,velocity=1){
 const n=Math.floor(sr*duration),a=new Float32Array(n),f=440*Math.pow(2,(midi-69)/12);
 for(let i=0;i<n;i++){const t=i/sr,attack=1-Math.exp(-t*p.attack),decay=Math.exp(-t*p.decay),trem=1+p.tremolo*Math.sin(2*Math.PI*p.tremolo_hz*t);
 const tone=osc(f,t)+p.partial2*osc(f*2.01,t)+p.partial3*osc(f*3.99,t)+p.partial4*osc(f*6.02,t);
 const bell=osc(f*2.01,t+0.0007)*p.tine* Math.exp(-t*8);
 a[i]=(tone*decay*attack+bell)*trem*velocity*p.level;
 }return a;
}
function makeWarmString(sr,midi,duration,p){
 const n=Math.floor(sr*duration),a=new Float32Array(n),f=440*Math.pow(2,(midi-69)/12);
 for(let i=0;i<n;i++){const t=i/sr,env=Math.min(1,t/p.attack)*Math.min(1,(duration-t)/p.release),v=1+p.vibrato*Math.sin(2*Math.PI*p.vibrato_hz*t);
 const phase=2*Math.PI*f*v*t;
 a[i]=(Math.sin(phase)+p.harmonic2*Math.sin(phase*2)+p.harmonic3*Math.sin(phase*3))*Math.max(0,env)*p.level;
 }return a;
}
function makeNightGuitar(sr,midi=65,duration=.9,p,seed=41){
 const n=Math.floor(sr*duration),a=new Float32Array(n),f=440*Math.pow(2,(midi-69)/12),r=rng(seed);let lp=0,phase=0;
 for(let i=0;i<n;i++){
  const t=i/sr,env=(1-Math.exp(-t*145))*Math.exp(-t*2.35),vib=1+.0018*Math.sin(2*Math.PI*4.6*t);
  phase+=2*Math.PI*f*vib/sr;
  const body=Math.sin(phase)+.34*Math.sin(phase*2.006+.12)+.19*Math.sin(phase*3.997+.28)+.085*Math.sin(phase*5.99+.4);
  const pick=i<sr*.011?r()*Math.exp(-t*330)*.24:0,stringPair=.075*Math.sin(2*Math.PI*f*1.003*t);
  lp+=.48*((body+stringPair)*env+pick-lp);
  a[i]=Math.tanh(lp*p.drive*1.12)*p.level*1.55;
 }
 return a;
}
function makeAfroShaker(sr,duration=.12,level=.3,seed=71,brightness=.48){
 const n=Math.floor(sr*duration),a=new Float32Array(n),r=rng(seed);let lp=0;
 for(let i=0;i<n;i++){
  const t=i/sr,w=r(),hp=w-lp;lp+=brightness*(w-lp);
  const env=Math.pow(Math.max(0,1-t/duration),2.7);
  const rattle=(i%Math.max(1,Math.floor(sr*.003))<Math.floor(sr*.0007))?0.22:0;
  a[i]=(hp*.82+lp*.12+rattle*w)*env*level;
 }
 return a;
}
function makeAfroHandDrum(sr,midi=60,duration=.22,level=.32,seed=93){
 const n=Math.floor(sr*duration),a=new Float32Array(n),r=rng(seed),f0=440*Math.pow(2,(midi-69)/12);let phase=0;
 for(let i=0;i<n;i++){
  const t=i/sr,u=t/duration,f=f0*(1+.34*Math.exp(-u*13));phase+=2*Math.PI*f/sr;
  const env=Math.exp(-t*(13+u*8)),noise=i<sr*.009?r()*(1-t/(.009)):0;
  a[i]=(Math.sin(phase)+.22*Math.sin(phase*2.02)+noise*.22)*env*level;
 }
 return a;
}
function makeNightAir(sr,duration,level=.11,seed=59){const n=Math.floor(sr*duration),a=new Float32Array(n),r=rng(seed);let lp=0;for(let i=0;i<n;i++){const t=i/sr,fade=Math.min(1,t/1.8)*Math.min(1,(duration-t)/1.4),swell=.58+.42*Math.sin(2*Math.PI*.075*t-Math.PI/2),w=r();lp+=.018*(w-lp);const airNoise=w-lp,shimmer=.2*Math.sin(2*Math.PI*440*t)+.13*Math.sin(2*Math.PI*659.25*t)+.08*Math.sin(2*Math.PI*880*t);a[i]=(airNoise*.22+shimmer)*Math.max(0,fade)*swell*level}return a}
function makeSoulPluck(sr,midi=72,duration=.48,level=.18,seed=81){
 const n=Math.floor(sr*duration),a=new Float32Array(n),r=rng(seed),f=440*Math.pow(2,(midi-69)/12);let phase=0,lp=0;
 for(let i=0;i<n;i++){const t=i/sr,u=t/duration,decay=Math.exp(-t*7.5),bend=1+.012*Math.exp(-t*38),vib=1+.0012*Math.sin(2*Math.PI*5.4*t);phase+=2*Math.PI*f*bend*vib/sr;const body=Math.sin(phase)+.31*Math.sin(phase*2.003+.18)+.16*Math.sin(phase*3.997+.4)+.07*Math.sin(phase*6.01);const pick=i<sr*.008?r()*.18:0;lp+=.34*(body*decay+pick-lp);a[i]=Math.tanh(lp*1.35)*level*(1-.18*u)}
 return a;
}
function makeAnalogLead(sr,midis,duration=.9,level=.1){
 const n=Math.floor(sr*duration),a=new Float32Array(n);let lp=0;
 for(let i=0;i<n;i++){const t=i/sr,fade=Math.min(1,t/.045)*Math.min(1,(duration-t)/.22),lfo=.5+.5*Math.sin(2*Math.PI*.19*t),filter=.08+.055*lfo;let sum=0;
  for(let k=0;k<midis.length;k++){const f=440*Math.pow(2,(midis[k]-69)/12),detune=1+(k-1)*.0032,phase=2*Math.PI*f*detune*t;sum+=Math.sin(phase)+.38*Math.sin(phase*2)+.16*Math.sin(phase*3)+.06*Math.sin(phase*4)}
  lp+=filter*(sum/midis.length-lp);a[i]=Math.tanh(lp*1.8)*Math.max(0,fade)*level}
 return a;
}
function makePowerStab(sr,midis,duration=.42,level=.12){
 const n=Math.floor(sr*duration),a=new Float32Array(n);let lp=0;
 for(let i=0;i<n;i++){const t=i/sr,env=Math.min(1,t/.012)*Math.exp(-t*5.8),drop=1-.012*Math.exp(-t*18);let sum=0;
  for(let k=0;k<midis.length;k++){const f=440*Math.pow(2,(midis[k]-69)/12)*drop;sum+=Math.sin(2*Math.PI*f*t)+.52*Math.sin(2*Math.PI*f*2*t)+.2*Math.sin(2*Math.PI*f*3*t)}
  lp+=.19*(sum/midis.length-lp);a[i]=Math.tanh(lp*2.1)*env*level}
 return a;
}
function makeNeonBell(sr,midi,duration=.42,level=.2,seed=91){
 const n=Math.floor(sr*duration),a=new Float32Array(n),f=440*Math.pow(2,(midi-69)/12);let phase=0,lp=0;const r=rng(seed);
 for(let i=0;i<n;i++){const t=i/sr,env=Math.pow(Math.max(0,1-t/duration),1.85)*Math.min(1,t/.0025),fm=2.2*Math.exp(-t*15);phase+=2*Math.PI*f*(1+.0015*Math.sin(2*Math.PI*5.2*t))/sr;const mod=Math.sin(2*Math.PI*f*2.01*t)*fm,tone=Math.sin(phase+mod)+.34*Math.sin(phase*2.003+.2)+.18*Math.sin(phase*3.997+.4)+.09*Math.sin(phase*5.99),transient=i<sr*.004?r()*.22:0;lp+=.72*(tone+transient-lp);a[i]=Math.tanh(lp*2.4)*env*level}
 return a;
}
function makeCityGlow(sr,duration,level=.16,seed=77){
 const n=Math.floor(sr*duration),a=new Float32Array(n),r=rng(seed);let low=0,mid=0;
 for(let i=0;i<n;i++){const t=i/sr,w=r()*2-1;low+=.012*(w-low);mid+=.19*(w-mid);const noise=mid-low,neon=.17*Math.sin(2*Math.PI*523.25*t)+.12*Math.sin(2*Math.PI*783.99*t)+.1*Math.sin(2*Math.PI*1046.5*t),pulse=.65+.35*Math.sin(2*Math.PI*.083*t+Math.sin(2*Math.PI*.027*t)),fade=Math.min(1,t/1.1)*Math.min(1,(duration-t)/1.2);a[i]=(noise*.18+neon)*pulse*Math.max(0,fade)*level}
 return a;
}
function makeWarmPad(sr,midis,duration,level=.14){
 const n=Math.floor(sr*duration),a=new Float32Array(n);let lp=0;
 for(let i=0;i<n;i++){
  const t=i/sr,attack=1-Math.exp(-t/.42),release=Math.min(1,Math.max(0,(duration-t)/.82)),env=attack*release;
  let sum=0;
  for(let k=0;k<midis.length;k++){
   const f=440*Math.pow(2,(midis[k]-69)/12),detune=1+(k-(midis.length-1)/2)*.0015;
   const slow=1+.035*Math.sin(2*Math.PI*.17*t+k*.8);
   sum+=(Math.sin(2*Math.PI*f*detune*t)+.12*Math.sin(2*Math.PI*f*2.01*t)+.055*Math.sin(2*Math.PI*f*3.02*t)+.08*Math.sin(2*Math.PI*f*.5*t))*slow;
  }
  const raw=sum/midis.length;lp+=.24*(raw-lp);
  a[i]=lp*env*level*(.94+.06*Math.sin(2*Math.PI*.11*t));
 }
 return a;
}
function makeVowelTexture(sr,midi,duration,p){
 const n=Math.floor(sr*duration),a=new Float32Array(n),f=440*Math.pow(2,(midi-69)/12);
 for(let i=0;i<n;i++){const t=i/sr,env=Math.min(1,t/.035)*Math.exp(-t*p.decay),form1=Math.sin(2*Math.PI*f*t),form2=Math.sin(2*Math.PI*f*2.04*t),form3=Math.sin(2*Math.PI*f*3.08*t),form4=Math.sin(2*Math.PI*f*4.7*t);
 const breath=(Math.sin(2*Math.PI*1730*t)+Math.sin(2*Math.PI*2310*t))*.5;
 a[i]=(form1*.55+form2*.34+form3*.18+form4*.08+breath*p.air)*env*p.level;
 }return a;
}
function addStereoRoom(music,fx,sr,n,delayL=.105,delayR=.147){
 const left=new Float32Array(n*2),dl=Math.floor(sr*delayL),dr=Math.floor(sr*delayR),room=new Float32Array(n),d1=Math.floor(sr*.027),d2=Math.floor(sr*.041),d3=Math.floor(sr*.059);
 let peak=0;
 for(let i=0;i<n;i++){
  const rv=music[i]*.075+(i>d1?room[i-d1]*.22:0)+(i>d2?room[i-d2]*.16:0)+(i>d3?room[i-d3]*.1:0);room[i]=rv;
  const l=music[i]*.96+rv*.24+(i>dl?music[i-dl]*.105:0)+fx[i]*.27;
  const rr=music[i]*.96+rv*.24+(i>dr?music[i-dr]*.135:0)+fx[i]*.3;
  left[i*2]=l;left[i*2+1]=rr;peak=Math.max(peak,Math.abs(l),Math.abs(rr));
 }return{stereo:left,peak};
}
export function renderSexyDrillProject(template,seed=731904,task={}){
 const validation=validateSexyDrillTemplate(template),r=template.recipe,sr=r.sample_rate,bpm=r.bpm,beat=60/bpm,bars=r.bars,duration=bars*4*beat,n=Math.ceil(duration*sr),p=r.dsp;
 const drums=new Float32Array(n),afroPerc=new Float32Array(n),bass=new Float32Array(n),harmony=new Float32Array(n),lead=new Float32Array(n),soulMotif=new Float32Array(n),retroSynth=new Float32Array(n),powerStabs=new Float32Array(n),neonHook=new Float32Array(n),pad=new Float32Array(n),atmosphere=new Float32Array(n),cityGlow=new Float32Array(n),texture=new Float32Array(n),fx=new Float32Array(n),kickBus=new Float32Array(n),random=rng(seed);
 const kick=makeKick(sr,p.kick),snare=makeSnare(sr,p.snare),hat=makeHat(sr,false,p.hat),rollHat=makeHat(sr,false,{closed:{...p.hat.closed,duration:.052}}),openHat=makeHat(sr,true,p.hat),clap=makeClap(sr,p.clap),perc=makePerc(sr,p.percussion),riser=makeRiser(sr,p.riser),crash=makeCrash(sr,p.crash);
 const chords=r.arrangement.chords,roots=r.arrangement.root_notes,sections=r.arrangement.sections;
 const guitarNotes=r.arrangement.guitar_notes, guitar=guitarNotes.map((m,i)=>makeNightGuitar(sr,m,p.guitar.duration*1.45,p.guitar,seed+i*17));
 const guitarChords=chords.map((ch,ci)=>ch.map((m,i)=>makeNightGuitar(sr,m+12,p.guitar.duration*1.35,p.guitar,seed+ci*101+i*13)));
 const ap=p.afro_percussion,shaker=makeAfroShaker(sr,ap.shaker_duration,ap.shaker_level,seed+31,.52),shekere=makeAfroShaker(sr,ap.shekere_duration,ap.shekere_level,seed+37,.34),conga=makeAfroHandDrum(sr,ap.conga_midi,ap.conga_duration,ap.conga_level,seed+41),bongo=makeAfroHandDrum(sr,ap.bongo_midi,ap.bongo_duration,ap.bongo_level,seed+43),woodblock=makeAfroHandDrum(sr,ap.woodblock_midi,ap.woodblock_duration,ap.woodblock_level,seed+47);
 const chordPatches=chords.map(ch=>ch.map(m=>makeRhodes(sr,m,beat*5.1,p.rhodes,.62)));
 const padPatches=chords.map(ch=>makeWarmPad(sr,[...ch.map(m=>m+12),ch[0]+26],beat*4.35,.17));
 const padLiftPatches=chords.map(ch=>makeWarmPad(sr,[...ch.map((m,i)=>m+(i===1?19:24)),ch[0]+31],beat*4.35,.115));
 const nightAirSource=makeNightAir(sr,beat*32,.16,seed+59),cityGlowSource=makeCityGlow(sr,beat*32,.22,seed+83);
 const soulPlucks=chords.map((ch,ci)=>ch.map((m,i)=>makeSoulPluck(sr,m+12+(i===2?12:0),.46,.16,seed+211+ci*17+i)));
 const analogPatches=chords.map(ch=>makeAnalogLead(sr,[ch[0]+12,ch[1]+12,ch[2]+12],beat*2.8,.105));
 const powerPatches=chords.map(ch=>makePowerStab(sr,ch.map(m=>m+12),.42,.12));
 const strings=r.arrangement.string_notes.map(m=>makeWarmString(sr,m,beat*4.5,p.strings)),neonNotes=[80,83,87,85,83,80,78,83],neonPatches=neonNotes.map((m,i)=>makeNeonBell(sr,m,.48,.23,seed+601+i*19));
 const vocal=r.arrangement.vocal_notes.map(m=>makeVowelTexture(sr,m,p.vocal.duration,p.vocal));
 const leadNotes=r.arrangement.lead_notes;
 const t=(bar,b,off=0)=>(bar*4+b+off)*beat, sectionAt=bar=>sections.find(s=>bar>=s.bars[0]&&bar<=s.bars[1])?.name||"verse",addKick=(bar,b,gain)=>{const at=t(bar,b);add(drums,kick,at,gain);add(kickBus,kick,at,gain)};
 const leadMap=[[0,1,2],[2,1,0],[0,2,1],[1,0,2]];let slideEvents=0,hatRollHits=0,melodicVariationEvents=0;const graceBars=new Set([31,75]);
 for(let bar=0;bar<bars;bar++){
  const section=sectionAt(bar),v=bar%4,start=t(bar,0),intro=section==="intro",verse=section==="verse"||section==="verse_2",verse2=section==="verse_2",preHook=section==="pre_hook",breakdown=section==="breakdown",hook=section==="hook",instrumentalLift=section==="instrumental_lift",outro=section==="outro",reliefSilence=breakdown&&bar<68;
  const sparse=outro&&bar>=90;
  // Warm four-chord R&B bed with overlapping tails, voiced above the sub range.
  for(const note of chordPatches[v])add(harmony,note,start,intro?.34:reliefSilence?.2:breakdown?.38:outro?.24:hook?.49:.4);
   // The breakdown deliberately opens a large pocket instead of sustaining full-track pressure.
   if(!reliefSilence)add(pad,padPatches[v],start,intro?.62:breakdown?.58:outro?.48:hook?.78:.66);
  if([0,8,24,32,48,64,72,76,88].includes(bar))add(atmosphere,nightAirSource,start,hook?1.12:breakdown?1.05:verse2?.98:.92);
   if([0,8,24,32,48,64,72,76,88].includes(bar))add(cityGlow,cityGlowSource,start,hook?1.0:breakdown?1.12:.84);
  if(!reliefSilence&&Math.floor(bar/4)%2===1&&(hook||verse2||preHook||instrumentalLift))add(pad,padLiftPatches[v],start,hook?.28:.2);
  // Main hook: a recognizable 2-bar phrase with a repeated cadence, not random note changes.
  if(!sparse&&!reliefSilence){
    const basePhrase=leadMap[v],cycle=bar%8,rotation=verse2?(cycle%3):hook?(cycle%2===0?1:2):preHook?(cycle%2):instrumentalLift?2:0,phrase=[basePhrase[rotation],basePhrase[(rotation+1)%3],basePhrase[(rotation+2)%3]],notes=leadNotes[v],phraseBeats=hook?(cycle%2===0?[.25,1.5,2.75]:[.5,1.75,3.25]):verse2?(cycle%2===0?[.75,2.0,3.25]:[.25,1.5,2.75]):preHook?(cycle%2===0?[.5,1.25,2.5]:[.25,1.75,3.0]):(cycle%2===0?[.5,1.75,2.75]:[.75,2.0,3.25]);
   add(lead,makeRhodes(sr,notes[phrase[0]]+(hook&&bar>=76?12:0),beat*.98,p.rhodes,1.0),t(bar,phraseBeats[0]),hook?.72:.58);
   add(lead,makeRhodes(sr,notes[phrase[1]],beat*.78,p.rhodes,.88),t(bar,phraseBeats[1]),hook?.62:.46);
   if(v===1||v===3||preHook||hook)add(lead,makeRhodes(sr,notes[phrase[2]],beat*.76,p.rhodes,.8),t(bar,phraseBeats[2]),hook?.46:.34);
   if(cycle%2===1||hook&&v===3){const passing=notes[(rotation+2)%3]+(hook&&cycle>=4?12:0);add(lead,makeRhodes(sr,passing,beat*.34,p.arp,.72),t(bar,3.55),hook?.34:.22)}
   melodicVariationEvents++;
   // Original soulful ornamental counter-melody; note order and rests change every four bars.
   const ornament=cycle%4,pluckOrder=verse2?[2,0,1,2]:hook?[1,2,0,1]:[0,2,1,2],pluckSteps=hook?(cycle%2?[.25,1.5,2.75]:[.75,2.0,3.25]):verse2?(cycle%2?[.5,1.75,3.0]:[.25,1.25,2.5]):[.5,1.75,3.0];
   for(let pi=0;pi<3;pi++){const ix=pluckOrder[(pi+ornament)%4];if(pi!==1||cycle%2===0)addEcho(soulMotif,soulPlucks[v][ix],t(bar,pluckSteps[pi]),hook?.72:.56);if(pi===1&&cycle%4===3)add(soulMotif,makeSoulPluck(sr,chords[v][ix]+11,.18,.075,seed+bar*7+pi),t(bar,pluckSteps[pi]-.12),.5)}
   if(cycle%4===3)add(soulMotif,soulPlucks[v][2],t(bar,3.55),.32);
    // A second independent 8-bar answer motif creates a melodic conversation, not one loop.
    const answerContour=[0,2,1,3,2,0,3,1],answerBeats=[.75,2.25,1.25,3.0,1.0,2.75,.5,1.75],answerIndex=answerContour[cycle],answerMidi=chords[v][answerIndex]+24;
    addEcho(soulMotif,makeSoulPluck(sr,answerMidi,.54,.12,seed+bar*31),t(bar,answerBeats[cycle]),hook?.68:.48);melodicVariationEvents++;
    if(cycle%4===3)add(soulMotif,makeSoulPluck(sr,chords[v][(answerIndex+2)%4]+26,.26,.085,seed+bar*37),t(bar,3.45),.44);
    // Distinct neon-night signature motif, separate from the Rhodes phrase.
    const neonOrder=hook?[0,2,3,2,1,0,3,1]:verse2?[0,1,3,2,1,0,2,3]:[0,2,1,3,2,1,0,3],neonBeat=[.0,1.25,2.0,3.25,.5,1.75,2.5,3.5][cycle];
    if(hook||preHook||instrumentalLift||verse2&&cycle%2===0){addEcho(neonHook,neonPatches[neonOrder[cycle]],t(bar,neonBeat),hook?1.0:instrumentalLift?.9:.7);if(cycle===7)add(neonHook,neonPatches[7],t(bar,3.72),.52)}
   if(hook||preHook||verse2&&cycle%4===0){add(retroSynth,analogPatches[v],start,hook?.82:preHook?.62:.42);if(hook&&cycle%4===2)add(powerStabs,powerPatches[v],t(bar,0),.88)}
   // Picked guitar chord strums and a melodic answer: a real foreground role, not a rare accent.
   const strum=guitarChords[v];for(let q=0;q<strum.length;q++)add(lead,strum[q],start+.035*q,hook?.34:verse2?.29:.25);
   addEcho(lead,guitar[(bar+v+(verse2?1:0))%guitar.length],t(bar,hook?3.0:2.75),hook?.48:.38);
  }
  // Soft string lift only at selected phrase starts and hooks.
  if((bar%4===0&&(hook||bar>=4))||bar===15||bar===23||preHook||bar===71||bar===87)add(harmony,strings[v],start,hook?.42:preHook?.36:.24);
  // Original synthesized vowel-like accents, not uncleared commercial vocal samples.
  if([7,15,23,31,47,63,71,83,87].includes(bar))add(texture,vocal[v%vocal.length],t(bar,3),hook?.62:.52);
  if(reliefSilence){
    // Relief keeps melody and night air; only kick and sub are removed for four bars.
    for(let h=0;h<8;h+=2)add(drums,hat,t(bar,h*.5),.045);
    add(afroPerc,shaker,t(bar,.5),.045);add(afroPerc,shaker,t(bar,2.5),.04);
    add(neonHook,neonPatches[(bar-64)%8],t(bar,1.0),.78);
    add(neonHook,neonPatches[(bar-61)%8],t(bar,3.0),.54);
    add(cityGlow,cityGlowSource,start,.84);
  }
  if(intro){
    add(cityGlow,cityGlowSource,start,.72);
    for(let h=0;h<8;h+=2)add(drums,hat,t(bar,h*.5),.14);
    if(bar>=4)for(let h=0;h<8;h+=2)add(afroPerc,shaker,t(bar,h*.5),.12);
    if(bar>=4)add(bass,make808(sr,roots[(bar+2)%4],.72,p.bass),start,.34);
    continue;
   }
  if(sparse){for(let h=0;h<8;h++)add(drums,hat,t(bar,h*.5),.07);add(cityGlow,cityGlowSource,start,.6);add(neonHook,neonPatches[bar%8],start,.35);add(bass,make808(sr,roots[v],.64,p.bass),start,.24);continue}
   // One unchanging 1-bar drum groove for the entire track. Relief comes from muting it,
   // never from switching to a new flow or a different drum pattern.
   if(!reliefSilence){
    const pattern=r.arrangement.kick_patterns[0];
    for(const k of pattern)addKick(bar,k,breakdown?.22:hook?.38:.31);
    add(drums,snare,t(bar,2),breakdown?.22:.36);
    add(drums,clap,t(bar,2),.11);
    for(let h=0;h<8;h++){const off=h*.5,swing=h%2===1?beat*.045:0;add(drums,hat,t(bar,off)+swing,h%4===0?.145:.085)}
    if(bar%4===3&&!breakdown){const roll=[3.0,3.125,3.25,3.375,3.5,3.625,3.75,3.875];for(let ri=0;ri<roll.length;ri++){add(drums,rollHat,t(bar,roll[ri]),.075+(ri%3)*.014);hatRollHits++}}
   }
   // One repeating Afro-percussion pocket supports the same groove.
   if(!outro&&!reliefSilence){for(let h=0;h<8;h++)add(afroPerc,shaker,t(bar,h*.5+(h%2?beat*.028:0)),.15*[.95,.48,.72,.44][h%4]);for(const b of [.75,1.75,2.75,3.5])add(afroPerc,shekere,t(bar,b),.18);for(const b of [1.25,2.75])add(afroPerc,conga,t(bar,b),.22);if(bar%4===3)add(afroPerc,bongo,t(bar,3.25),.16)}
   // A short, chord-tone arp occupies the gaps between lead notes.
  if(!breakdown&&!sparse&&!reliefSilence){
    const notes=chords[v],seq=[notes[0]+12,notes[1]+12,notes[2]+12,notes[1]+12];
   for(let q=0;q<4;q++)if((q+v)%2===0||hook)add(lead,makeRhodes(sr,seq[q],beat*.22,p.arp,.55),t(bar,.25+q*.875),hook?.26:.16);
  }
  // 808 line: sustained root followed by clear phrase-shaped upward slides.
  if(!reliefSilence&&!(outro&&bar>=89)){
    const root=roots[(bar+4)%4];
    add(bass,make808(sr,root,.92,p.bass),start,breakdown?.48:hook?.9:.82);
    // Bass remains steady. Only two short grace-note pickups lead into the drops.
    if(graceBars.has(bar)){const nextRoot=roots[(bar+5)%4],grace={...p.bass,slide_seconds:.095,attack_seconds:.008,decay:Math.max(3.2,p.bass.decay)};add(bass,make808(sr,nextRoot-2,.17,grace,nextRoot),t(bar,3.5),.68);slideEvents++}
   }
  if([7,23,31,47,63,71,87].includes(bar))add(fx,riser,t(bar,0),preHook?.24:.2);
  if([15,31,47,63,71,87].includes(bar))add(fx,crash,t(bar,3.05),.14);
 }
 highpassInPlace(drums,sr,34);highpassInPlace(afroPerc,sr,150);highpassInPlace(soulMotif,sr,1050);lowpassInPlace(soulMotif,sr,7800);highpassInPlace(retroSynth,sr,520);lowpassInPlace(retroSynth,sr,6200);highpassInPlace(powerStabs,sr,240);lowpassInPlace(powerStabs,sr,2600);highpassInPlace(neonHook,sr,1100);lowpassInPlace(neonHook,sr,10500);highpassInPlace(harmony,sr,220);lowpassInPlace(harmony,sr,1500);highpassInPlace(lead,sr,420);lowpassInPlace(lead,sr,7800);highpassInPlace(pad,sr,320);lowpassInPlace(pad,sr,3400);highpassInPlace(atmosphere,sr,500);lowpassInPlace(atmosphere,sr,7200);highpassInPlace(cityGlow,sr,700);lowpassInPlace(cityGlow,sr,9800);highpassInPlace(texture,sr,360);lowpassInPlace(texture,sr,6800);highpassInPlace(fx,sr,240);
 // Gain staging: instruments lead the mix; the 808 is deliberately restrained.
 for(let i=0;i<n;i++){drums[i]*=.68;afroPerc[i]*=.72;bass[i]*=.49;harmony[i]*=.92;lead[i]*=2.28;soulMotif[i]*=1.05;retroSynth[i]*=.88;powerStabs[i]*=1.08;neonHook[i]*=1.38;pad[i]*=.58;atmosphere[i]*=1.18;cityGlow[i]*=1.32;texture[i]*=1.2;fx[i]*=.78;kickBus[i]*=.92}
 // Kick-triggered sidechain: short attack, musical release. Duck only the low end and music bus.
 let kickEnv=0;const attack=Math.exp(-1/(sr*.004)),release=Math.exp(-1/(sr*.115));
 for(let i=0;i<n;i++){const target=Math.abs(kickBus[i]);kickEnv=target>kickEnv?attack*kickEnv+(1-attack)*target:release*kickEnv+(1-release)*target;const duck=Math.min(.58,kickEnv*.66);bass[i]*=1-duck;harmony[i]*=1-duck*.42;lead[i]*=1-duck*.3;soulMotif[i]*=1-duck*.22;retroSynth[i]*=1-duck*.2;powerStabs[i]*=1-duck*.24;neonHook[i]*=1-duck*.12;atmosphere[i]*=1-duck*.05;cityGlow[i]*=1-duck*.04;texture[i]*=1-duck*.12}
 // Mono-compatible low-end: keep sub and kick centered, shave unnecessary bass harmonics.
 let bassLp=0;for(let i=0;i<n;i++){bassLp+=.135*(bass[i]-bassLp);bass[i]=Math.tanh(bassLp*1.18)}
 const music=new Float32Array(n);for(let i=0;i<n;i++)music[i]=harmony[i]*.88+lead[i]*.92+soulMotif[i]*.82+retroSynth[i]*.78+powerStabs[i]*.88+neonHook[i]*1.12+pad[i]*.68+atmosphere[i]*.86+cityGlow[i]*.92+texture[i]*.48;
 const room=addStereoRoom(music,fx,sr,n),stereo=room.stereo;
 // Master bus: gentle peak compression followed by a transparent -1 dBFS ceiling.
 let detector=0,mixPeak=0;const compAttack=Math.exp(-1/(sr*.006)),compRelease=Math.exp(-1/(sr*.09));
 for(let i=0;i<n;i++){const l=stereo[i*2]+drums[i]+afroPerc[i]+bass[i],rr=stereo[i*2+1]+drums[i]+afroPerc[i]+bass[i],peak=Math.max(Math.abs(l),Math.abs(rr));detector=peak>detector?compAttack*detector+(1-compAttack)*peak:compRelease*detector+(1-compRelease)*peak;const over=Math.max(1,detector/.58),reduction=Math.pow(over,-.58);stereo[i*2]=Math.tanh(l*reduction*1.04)/Math.tanh(1.04);stereo[i*2+1]=Math.tanh(rr*reduction*1.04)/Math.tanh(1.04);mixPeak=Math.max(mixPeak,Math.abs(stereo[i*2]),Math.abs(stereo[i*2+1]))}
 const gain=.891/Math.max(.000001,mixPeak);
 for(let i=0;i<stereo.length;i++)stereo[i]*=gain;
 for(const a of [drums,afroPerc,bass,harmony,lead,soulMotif,retroSynth,powerStabs,neonHook,pad,atmosphere,cityGlow,texture,fx])for(let i=0;i<a.length;i++)a[i]*=gain;
 let masterPeak=0;for(let i=0;i<stereo.length;i++)masterPeak=Math.max(masterPeak,Math.abs(stereo[i]));
 const rms=a=>Math.sqrt(a.reduce((sum,x)=>sum+x*x,0)/Math.max(1,a.length));
 const barSamples=Math.floor(sr*beat*4),rangeRms=(arr,first,last)=>{let sum=0,count=0;for(let i=first*barSamples;i<Math.min(arr.length,last*barSamples);i++){sum+=arr[i]*arr[i];count++}return Math.sqrt(sum/Math.max(1,count))},reliefDrumsRms=rangeRms(drums,65,68),reliefBassRms=rangeRms(bass,65,68);
  const mixMetrics={neon_hook_rms:Number(rms(neonHook).toFixed(6)),city_glow_rms:Number(rms(cityGlow).toFixed(6)),relief_drums_rms:Number(reliefDrumsRms.toFixed(8)),relief_bass_rms:Number(reliefBassRms.toFixed(8)),drums_rms:Number(rms(drums).toFixed(6)),afro_percussion_rms:Number(rms(afroPerc).toFixed(6)),kick_rms:Number(rms(kickBus).toFixed(6)),bass_rms:Number(rms(bass).toFixed(6)),night_atmosphere_rms:Number(rms(atmosphere).toFixed(6)),harmony_rms:Number(rms(harmony).toFixed(6)),lead_rms:Number(rms(lead).toFixed(6)),pad_rms:Number(rms(pad).toFixed(6)),soul_motif_rms:Number(rms(soulMotif).toFixed(6)),retro_synth_rms:Number(rms(retroSynth).toFixed(6)),power_stabs_rms:Number(rms(powerStabs).toFixed(6)),bass_to_lead_db:Number((20*Math.log10(Math.max(1e-9,rms(bass))/Math.max(1e-9,rms(lead)))).toFixed(2)),kick_to_music_db:Number((20*Math.log10(Math.max(1e-9,rms(kickBus))/Math.max(1e-9,rms(music)))).toFixed(2)),master_rms:Number(rms(stereo).toFixed(6)),master_peak:Number(masterPeak.toFixed(6)),bass_slide_events:slideEvents,hat_roll_hits:hatRollHits,melodic_variation_events:melodicVariationEvents};
 const stems=[{name:"drums",data:drums},{name:"afro_percussion",data:afroPerc},{name:"808_bass",data:bass},{name:"rhodes_and_strings",data:harmony},{name:"lead_guitar_and_arp",data:lead},{name:"soulful_ornamental_motif",data:soulMotif},{name:"retro_analog_synth",data:retroSynth},{name:"cinematic_power_stabs",data:powerStabs},{name:"neon_city_hook",data:neonHook},{name:"warm_synth_pad",data:pad},{name:"night_atmosphere",data:atmosphere},{name:"city_glow",data:cityGlow},{name:"vocal_texture",data:texture},{name:"transitions_fx",data:fx}];
 const sources=[{name:"kick",data:kick},{name:"snare",data:snare},{name:"closed_hat",data:hat},{name:"hat_roll",data:rollHat},{name:"open_hat",data:openHat},{name:"afro_shaker",data:shaker},{name:"shekere",data:shekere},{name:"conga",data:conga},{name:"bongo",data:bongo},{name:"woodblock",data:woodblock},{name:"low_percussion",data:perc},{name:"warm_808",data:make808(sr,roots[0],p.bass.source_duration,{...p.bass,harmonic2:.2,harmonic3:.075})},{name:"rhodes_chord",data:chordPatches[0][0]},{name:"warm_synth_pad",data:padPatches[0]},{name:"night_air",data:nightAirSource},{name:"soul_pluck",data:soulPlucks[0][0]},{name:"retro_analog_lead",data:analogPatches[0]},{name:"cinematic_power_stab",data:powerPatches[0]},{name:"neon_bell",data:neonPatches[0]},{name:"city_glow",data:cityGlowSource},{name:"night_guitar",data:guitar[0]},{name:"warm_strings",data:strings[0]},{name:"synth_vowel_texture",data:vocal[0]},{name:"transition_riser",data:riser},{name:"soft_crash",data:crash}];
 const mastering=masterStereo(stereo,sr,{profile:"hiphop",targetLufs:-9.5,amount:.64,ceilingDbtp:-1});stereo.set(mastering.audio);
 const files=[{name:"Sexy_Drill_Night_City_"+bpm+"_BPM.wav",data:encodeWav(stereo,sr,2,24)}];
 for(const s of stems)files.push({name:"stems/"+s.name+".wav",data:encodeWav(s.data,sr,1,24)});
 for(const s of sources)files.push({name:"sounds/"+s.name+".wav",data:encodeWav(s.data,sr,1,24)});
 const manifest={project:"SoundForge · Sexy Drill / Night City v21",production_profile:"night_city_commercial_drill_v1",production_axes:["new G-sharp-minor neon hook","hard punchy drill drums","bright airy city-night textures","cleaner low end and transient separation","short bass grace-note pickups before drops","musical relief and rebuild","stable rap flow and one fixed drum groove"],genre_validation:validation,bpm,bars,key:r.key,meter:r.meter,sample_rate:sr,master_channels:2,master_bit_depth:24,arrangement:sections.map(s=>({name:s.name,bars:s.bars})),harmony:"G#m9–Emaj7–Badd9–F#sus2",lead:"new G-sharp-minor neon-bell hook with an ascending signature and descending answer phrase",secondary_motion:"call-and-response phrases and a restrained high-register counterline; the rhythmic flow remains fixed",bass:{monophonic:true,warm:true,glide_enabled:true,slide_events:slideEvents,grace_note_pickups:slideEvents,slide_duration_seconds:.17,slide_time_seconds:.095,only_before_drops:true},hat_roll_hits:hatRollHits,melodic_variation_events:melodicVariationEvents,frequency_role_separation:true,afro_percussion:["shaker","shekere","conga","bongo"],atmosphere:"night-city neon shimmer, wide airy upper texture, punchy dark drill low-end, bright hook and deliberate instrumental relief",stable_flow:true,fixed_drum_groove:true,relief_sections:true,flow_variation:false,jersey_club_switch:false,master:"Sexy_Drill_Night_City_"+bpm+"_BPM.wav",stems:stems.map(s=>s.name+".wav"),individual_sounds:sources.map(s=>s.name+".wav"),duration_seconds:Number(duration.toFixed(3)),seed};
 files.push({name:"project.json",data:JSON.stringify(manifest,null,2)},{name:"task.json",data:JSON.stringify(task,null,2)},{name:"report.json",data:JSON.stringify({status:"rendered_pending_listening",engine:"SoundForge Sexy Drill DSP 2.0",bpm,bars,duration_seconds:Number(duration.toFixed(3)),sample_rate:sr,master_channels:2,master_bit_depth:24,peak_dbfs:Number((20*Math.log10(Math.max(1e-9,masterPeak))).toFixed(3)),true_peak_ceiling_dbfs:-1,clipping:false,listening_status:"pending_listening",mixing_chain:"new neon-bell signature hook; hard punchy drill kick/snare; bright hats and Afro percussion; tight defined 808 with only two grace-note pickups; G#m9–Emaj7–Badd9–F#sus2 harmony; airy stereo city-glow layer; controlled dry/wide balance; kick sidechain; relief passage with melodic texture and rebuild; -1 dBFS peak ceiling",mix_metrics:mixMetrics,notes:"Separate Sexy Drill renderer with instrument-forward mix, controlled 808, kick sidechain and master-bus dynamics. Actual listening review required."},null,2)});
 files.push({name:"mastering-report.json",data:JSON.stringify(mastering.report,null,2)});
 return{data:zip(files),manifest,genreValidation:validation,files:files.map(f=>f.name),duration,peak:masterPeak,mixMetrics,masterAudio:stereo};
}


/* Independent melodic-rap renderer. No motifs, chords, MIDI, or arrangement are taken from the rejected Night City v21. */
export function validateReferenceBeatTemplate(template){
 const r=template?.recipe,a=r?.arrangement,g=r?.genre_rules;
 const scale=[1,2,4,6,7,9,11],required=["intro","verse","pre_hook","drop","verse_2","breakdown","final_drop","outro"];
 if(template?.id!=="melodic_rap_reference_v1"||template.status!=="enabled")throw Error("Reference beat: active independent template required");
 if(!r||r.bpm!==104||r.bars!==72||r.meter!=="4/4"||r.key!=="D major"||r.sample_rate!==48000)throw Error("Reference beat: invalid tempo, key, meter, duration or sample rate");
 if(g?.style!=="melodic_rap_cinematic"||g.vocal_space_required!==true||g.section_specific_drum_grooves!==true||g.single_key_required!==true||g.no_metallic_lead!==true||g.no_continuous_ostinato!==true)throw Error("Reference beat: production contract not met");
 if(!Array.isArray(a?.sections)||required.some(name=>!a.sections.some(s=>s.name===name)))throw Error("Reference beat: incomplete song structure");
 if(!Array.isArray(a.chords)||a.chords.length!==4||!Array.isArray(a.bass_roots)||a.bass_roots.length!==4||!Array.isArray(a.lead_phrases)||a.lead_phrases.length!==4)throw Error("Reference beat: missing harmonic source material");
 const pc=n=>((n%12)+12)%12;
 if(a.chords.flat().concat(a.bass_roots,a.lead_phrases.flat()).some(n=>!scale.includes(pc(n))))throw Error("Reference beat: note outside D major");
 for(let i=0;i<4;i++)if(!a.chords[i].some(n=>pc(n)===pc(a.bass_roots[i])))throw Error("Reference beat: bass root does not match its chord");
 return{valid:true,style:g.style,key:r.key,tempo:r.bpm,bars:r.bars,sections:required,scale:"D major / B natural minor"};
}
export function validateOriginalBeatTemplate(template){const r=template?.recipe,g=r?.genre_rules,a=r?.arrangement;const marlow=template?.id==="marlow_mode_128_v1";if(marlow){if(g?.style!=="high_energy_synth_pop_rap"||g?.original_composition_only!==true||r?.key!=="F# minor"||r?.bpm!==128||a?.chords?.length!==4||a?.bass_roots?.length!==4||a?.lead_phrases?.length!==4)throw Error("Marlow Mode v4.0 policy or composition schema invalid")}else if(template?.id!=="uk_garage_glass_arcade_v1"||g?.style!=="uk_garage_2step_original"||g?.original_composition_only!==true||g?.no_reference_reuse!==true||r?.key!=="F# minor"||r?.bpm!==132||r?.bars!==64||a?.chords?.length!==4||a?.bass_roots?.length!==4||a?.lead_phrases?.length!==4)throw Error("Original beat v3.0 policy or composition schema invalid");const pcs=[1,2,4,6,8,9,11];if(a.chords.flat().concat(a.bass_roots,a.lead_phrases.flat()).some(n=>!pcs.includes(((n%12)+12)%12)))throw Error("Original F-sharp minor composition contains a note outside the natural-minor scale");if(a.sections.length!==8||a.sections[0].name!=="intro"||a.sections.at(-1).name!=="outro")throw Error("Original beat arrangement is incomplete");return{valid:true,style:g.style,key:r.key,tempo:r.bpm,bars:r.bars,scale:"F-sharp natural minor",original_composition_only:true}}
export function renderReferenceBeatProject(template,seed=912604,task={}){
 const marlowMix=task.release_version==="4.0",freshMix=task.release_version==="3.0"||marlowMix,danceMix=task.release_version==="2.0",validation=freshMix?validateOriginalBeatTemplate(template):validateReferenceBeatTemplate(template),r=template.recipe,a=r.arrangement,sr=r.sample_rate,bpm=marlowMix?128:freshMix?132:danceMix?112:r.bpm,beat=60/bpm,bars=r.bars,duration=bars*4*beat,random=rng(seed),instrumentVariant=freshMix?"warm_analog_pluck":task.instrument_variant==="expressive_electric_guitar"?"expressive_electric_guitar":task.instrument_variant==="modern_electric_guitar"?"modern_electric_guitar":task.instrument_variant==="warm_analog_pluck"?"warm_analog_pluck":"original",releaseVersion=marlowMix?"4.0":freshMix?"3.0":danceMix?"2.0":instrumentVariant==="expressive_electric_guitar"&&task.release_version==="1.9"?"1.9":task.release_version==="1.8"?"1.8":instrumentVariant==="expressive_electric_guitar"&&task.release_version==="1.7"?"1.7":instrumentVariant==="expressive_electric_guitar"&&task.release_version==="1.6"?"1.6":instrumentVariant==="expressive_electric_guitar"&&task.release_version==="1.5"?"1.5":instrumentVariant==="expressive_electric_guitar"?"1.4":instrumentVariant==="modern_electric_guitar"?"1.3":instrumentVariant==="warm_analog_pluck"?"1.2":"1.1",renderTail=freshMix?0:instrumentVariant==="expressive_electric_guitar"?(releaseVersion==="2.0"?0:releaseVersion==="1.9"?5.8:releaseVersion==="1.8"?7.2:releaseVersion==="1.7"?2.4:releaseVersion==="1.6"?2.8:4.2):0,n=Math.ceil((duration+renderTail)*sr);
 const drums=new Float32Array(n),bass=new Float32Array(n),harmony=new Float32Array(n),lead=new Float32Array(n),atmosphere=new Float32Array(n);
 const t=(bar,b)=>((bar*4+b)*beat),sectionAt=bar=>a.sections.find(s=>bar>=s.bars[0]&&bar<=s.bars[1])?.name||"verse";
 const kick=makeKick(sr,freshMix?{duration:.34,base_hz:54,sweep_hz:78,sweep_decay:19,decay:17,level:.7,transient_seconds:.008,transient_gain:.12}:{duration:.42,base_hz:48,sweep_hz:92,sweep_decay:22,decay:15,level:.78,transient_seconds:.012,transient_gain:.15});
 const snare=makeSnare(sr,freshMix?{duration:.2,lowpass:.12,noise_gain:.74,tone_hz:212,tone_gain:.11,decay:25,attack_seconds:.006,attack_boost:1.2}:{duration:.28,lowpass:.095,noise_gain:.62,tone_hz:188,tone_gain:.17,decay:20,attack_seconds:.008,attack_boost:1.35});
 const clap=makeClap(sr,{duration:.22,lowpass:.09,bursts:[0,.016,.031],decay:48,level:.15});
 const softHat=(length=.075,level=.12,seedOffset=0)=>{const count=Math.floor(sr*length),out=new Float32Array(count),rand=rng(seed+seedOffset);let lp=0,hp=0;for(let i=0;i<count;i++){const x=rand();lp+=.19*(x-lp);const v=x-lp;hp+=.42*(v-hp);out[i]=hp*Math.exp(-i/sr*48)*level}return out};
 const hat=softHat(.068,.11,17),hatRoll=softHat(.038,.085,29);
 const note=(midi,len,level=.12,decay=2.7,colour="keys",salt=0)=>{
  const count=Math.max(1,Math.floor(sr*len));
  const out=new Float32Array(count);
  const f=440*Math.pow(2,(midi-69)/12);
  const rnd=rng(seed+midi*13+salt);
  let lp=0,phase=0;
  for(let i=0;i<count;i++){
   const sec=i/sr;
   const attackRate=colour==="guitar"?105:(colour==="analog_pluck"?72:42);
   const attack=1-Math.exp(-sec*attackRate);
   const env=attack*Math.exp(-sec*(colour==="analog_pluck"?decay*1.22:decay));
   const vib=colour==="guitar"?1+.00065*Math.sin(2*Math.PI*4.1*sec):1;
   const pitch=colour==="analog_pluck"?1+.0018*Math.exp(-sec*34):1;
   phase+=2*Math.PI*f*vib*pitch/sr;
   const second=colour==="analog_pluck" ? .065 : .105;
   const third=colour==="analog_pluck" ? .012 : .025;
   let raw=Math.sin(phase)+second*Math.sin(phase*2.002+.04)+third*Math.sin(phase*3.01+.09);
   if(colour==="guitar"){
    raw+=.018*Math.sin(phase*4.01);
    raw+=i<sr*.009?rnd()*Math.exp(-sec*230)*.06:0;
    lp+=.24*(raw-lp);
    raw=lp;
   }else if(colour==="analog_pluck"){
    lp+=.105*(raw-lp);
    raw=lp;
   }
   out[i]=raw*env*level;
  }
  return out;
 };
 // Modern clean electric guitar: picked string partials, a short pick transient, mild amp saturation,
 // cabinet filtering and restrained delayed vibrato. This is intentionally not the old sine-led guitar voice.
 const modernElectricGuitarNote=(midi,len,level=.145,salt=0)=>{
  const count=Math.max(1,Math.floor(sr*len)),out=new Float32Array(count),f=440*Math.pow(2,(midi-69)/12),rnd=rng(seed+midi*7919+salt);
  let phase=0,body=0,pickLp=0;
  for(let i=0;i<count;i++){
   const sec=i/sr,attack=1-Math.exp(-sec*430),env=attack*Math.exp(-sec*1.38);
   const vibrato=sec<.085?0:Math.sin(2*Math.PI*4.6*(sec-.085))*.00115;
   phase+=2*Math.PI*f*(1+vibrato)/sr;
   const string= Math.sin(phase)
    +.31*Math.sin(phase*2.003+.025)
    +.19*Math.sin(phase*3.008+.06)
    +.105*Math.sin(phase*4.018+.11)
    +.052*Math.sin(phase*5.035+.16)
    +.022*Math.sin(phase*6.06+.21);
   const pickNoise=i<sr*.016?rnd()*Math.exp(-sec*185)*.16:0;
   pickLp+=.32*(pickNoise-pickLp);
   const raw=string*env+pickLp;
   body+=.72*(raw-body);
   const amp=Math.tanh(body*1.72)/Math.tanh(1.72);
   const sample=amp*level;
   out[i]=sample;
  }
  return out;
 };
 const expressiveElectricGuitarNote=(midi,len,level=.22,salt=0)=>{
  // v1.9 keeps a low-level natural string tail while reducing inter-note buildup and echo density.
   const gate=Math.max(.16,len),count=Math.max(1,Math.floor(sr*(gate+(releaseVersion==="2.0"?.62:releaseVersion==="1.9"?4.8:releaseVersion==="1.8"?6.2:releaseVersion==="1.7"?1.8:releaseVersion==="1.6"?2.2:3.4)))),out=new Float32Array(count),f=440*Math.pow(2,(midi-69)/12),rnd=rng(seed+midi*104729+salt);
  let phase=0,body=0,body2=0;
  for(let i=0;i<count;i++){
   const sec=i/sr;
   const bend=releaseVersion==="2.0"?0:sec<.19?Math.pow(1-sec/.19,2)*.012:0;
   const vibrato=releaseVersion==="2.0"?0:sec<.24?0:Math.sin(2*Math.PI*5.15*(sec-.24))*(releaseVersion==="1.7"?.00065*(sec<gate?1:Math.max(0,1-(sec-gate)/.3)):releaseVersion==="1.6"?.0018*(sec<gate?1:Math.max(0,1-(sec-gate)/.48)):.0042);
   phase+=2*Math.PI*f*(1+bend+vibrato)/sr;
   const string=Math.sin(phase)+.48*Math.sin(phase*2.003+.03)+.27*Math.sin(phase*3.009+.08)+.16*Math.sin(phase*4.02+.13)+.085*Math.sin(phase*5.04+.18)+.035*Math.sin(phase*6.07+.22)+(releaseVersion==="1.8"||releaseVersion==="1.9"?.042*Math.sin(phase*7.035+.31)+.018*Math.sin(phase*9.12+.53)+.008*Math.sin(phase*11.26+.71):0);
   const pick=(i<sr*.022?rnd()*Math.exp(-sec*145)*.24:0)+(releaseVersion==="1.8"||releaseVersion==="1.9"?(Math.sin(phase*8.13+.2)*.045+Math.sin(phase*11.2+.5)*.018)*Math.exp(-sec*7.5):0);
   const ampEnv=(1-Math.exp(-sec*210))*(sec<gate?1:Math.exp(-(sec-gate)*(releaseVersion==="2.0"?5.2:releaseVersion==="1.9"?.92:releaseVersion==="1.8"?.58:releaseVersion==="1.7"?2.6:releaseVersion==="1.6"?2.05:1.12)));
   const driven=Math.tanh((string*ampEnv+pick)*2.35);
   body+=.34*(driven-body);
   body2+=.12*(body-body2);
   const cabinet=body2*.76+body*.24;
   const noteOut=releaseVersion==="2.0"||releaseVersion==="1.9"||releaseVersion==="1.8"||releaseVersion==="1.7"||releaseVersion==="1.6"?cabinet:cabinet*(.92+.08*Math.sin(2*Math.PI*0.7*sec));
   out[i]=noteOut*level;
  }
  return out;
 };
 const glassMalletNote=(midi,len,level=.18,salt=0)=>{const count=Math.max(1,Math.floor(sr*(len+1.15))),out=new Float32Array(count),f=440*Math.pow(2,(midi-69)/12),modRatio=3.5;let carrier=0,modulator=0;for(let i=0;i<count;i++){const sec=i/sr;carrier+=2*Math.PI*f/sr;modulator+=2*Math.PI*f*modRatio/sr;const attack=1-Math.exp(-sec*620),decay=Math.exp(-sec*2.9),index=3.2*Math.exp(-sec*5.4);const bell=Math.sin(carrier+index*Math.sin(modulator));const body=.16*Math.sin(carrier)*Math.exp(-sec*4.2);out[i]=(bell*.78+body)*attack*decay*level}return out};
 const chordPatches=a.chords.map((ch,ci)=>{const out=new Float32Array(Math.floor(sr*beat*3.85));for(let j=0;j<ch.length;j++){const v=note(ch[j],beat*3.85,.052,1.35,"keys",ci*11+j);for(let i=0;i<v.length;i++)out[i]+=v[i]}return out});
 const leadPatches=a.lead_phrases.map((phrase,ci)=>phrase.map((m,j)=>freshMix?glassMalletNote(m,.62,.18,ci*31+j):instrumentVariant==="expressive_electric_guitar"?expressiveElectricGuitarNote(m,releaseVersion==="2.0"?.42:(releaseVersion==="1.9"||releaseVersion==="1.8"||releaseVersion==="1.7"||releaseVersion==="1.6"?[.72,.62,.86,.68]:[.42,.34,.58,.46])[j%4],releaseVersion==="2.0"?.135:releaseVersion==="1.9"?.17:releaseVersion==="1.8"?.235:releaseVersion==="1.7"?.235:releaseVersion==="1.6"?.235:.255,ci*31+j):instrumentVariant==="modern_electric_guitar"?modernElectricGuitarNote(m,.78,.145,ci*31+j):note(m,instrumentVariant==="warm_analog_pluck" ? .58 : .72,instrumentVariant==="warm_analog_pluck" ? .19 : .15,instrumentVariant==="warm_analog_pluck"?2.45:3.8,instrumentVariant==="warm_analog_pluck"?"analog_pluck":"guitar",ci*31+j)));
 const bassNote=(midi,len,level=.32)=>{const count=Math.floor(sr*len),out=new Float32Array(count),f=440*Math.pow(2,(midi-69)/12);if(freshMix){let ph=0,lp=0;for(let i=0;i<count;i++){const sec=i/sr;ph+=2*Math.PI*f/sr;const env=Math.min(1,sec/.0038)*(sec<len*.7?1:Math.exp(-(sec-len*.7)*9));const raw=(Math.sin(ph)+.095*Math.sin(ph*2.01)+.018*Math.sin(ph*3.02))*env;lp+=.19*(raw-lp);out[i]=Math.tanh(lp*1.5)*level}return out}if(!danceMix){let ph=0;for(let i=0;i<count;i++){const sec=i/sr;ph+=2*Math.PI*f/sr;const env=Math.min(1,sec/.009)*Math.exp(-sec*2.2);out[i]=(Math.sin(ph)+.055*Math.sin(ph*2.001))*env*level}return out}let ph=0,lp=0;for(let i=0;i<count;i++){const sec=i/sr;ph+=2*Math.PI*f/sr;const attack=Math.min(1,sec/.0045),hold=Math.min(.22,len*.72),env=attack*(sec<hold?1:Math.exp(-(sec-hold)*7.2));const raw=(Math.sin(ph)+.16*Math.sin(ph*2.003)+.045*Math.sin(ph*3.01))*env+.085*Math.sin(2*Math.PI*118*sec)*Math.exp(-sec*58);lp+=.24*(raw-lp);out[i]=Math.tanh(lp*1.35)*level}return out};
 const addKick=(bar,b,gain)=>add(drums,kick,t(bar,b),gain);
 let verseGrooveHits=0,dropGrooveHits=0,hatRolls=0,leadNotes=0,bassNotes=0,introLeadNotes=0;
 for(let bar=0;bar<bars;bar++){
  const section=sectionAt(bar),v=bar%4,start=t(bar,0),intro=section==="intro",verse=section==="verse"||section==="verse_2"||section==="groove"||section==="groove_b",pre=section==="pre_hook"||section==="lift",drop=section==="drop"||section==="final_drop"||section==="main"||section==="main_b",breakdown=section==="breakdown"||section==="bridge",outro=section==="outro";
  // A single, diatonic four-chord cycle. The voicings are stable; the arrangement changes around them.
  add(harmony,chordPatches[v],start,(intro?.82:verse?.46:breakdown?.38:outro?.28:drop?.66:.52)*(instrumentVariant==="modern_electric_guitar"?.28:1));
  // Vocal verses leave whole beats and bars clear: no continuous upper-register ostinato.
  if(freshMix){const phrase=leadPatches[v],addFresh=(items)=>{for(const [beatPos,noteIndex,velocity] of items){add(lead,phrase[noteIndex%phrase.length],t(bar,beatPos),velocity);leadNotes++}};if(drop)addFresh([[.75,0,.7],[1.875,2,.56],[3.25,1,.62]]);else if(pre)addFresh([[1.25,1,.48],[2.75,3,.54]]);else if(verse&&bar%2===0)addFresh([[.875,2,.36],[2.625,0,.32]]);else if(breakdown&&bar%2===0)addFresh([[1.5,3,.28]]);else if(intro&&bar>=2)addFresh([[2.75,1,.24]]);else if(outro&&bar%2===0)addFresh([[1.75,0,.2]])}else if(danceMix){const phrase=leadPatches[v],addDance=(items)=>{for(const [beatPos,noteIndex,velocity] of items){add(lead,phrase[noteIndex%phrase.length],t(bar,beatPos),velocity);leadNotes++}};if(drop)addDance([[.5,2,.82],[2.5,0,.7]]);else if(pre)addDance([[.5,2,.7],[2.5,1,.62]]);else if(verse&&bar%2===1)addDance([[1.5,1,.55],[3.5,0,.48]]);else if(breakdown&&bar%2===0)addDance([[1.5,2,.4]]);else if(intro&&bar>=6)addDance([[2.5,2,.42]]);else if(outro&&bar<71&&bar%2===0)addDance([[1.5,0,.34]])}else if(instrumentVariant==="expressive_electric_guitar"&&(releaseVersion==="1.9"||releaseVersion==="1.8"||releaseVersion==="1.7")){
   const cycle=Math.floor(bar/4)%4;
   const addPhrase=pattern=>{for(const [beatPos,noteIndex,velocity] of pattern){add(lead,leadPatches[v][noteIndex%leadPatches[v].length],t(bar,beatPos),velocity);leadNotes++}};
   // Keep the memorable three-note descent, but rotate its order across four hook phrases.
   // 3-1-2 is the signature; the other contours are restrained answers, not constant fills.
   const hookPatterns=[
    [[0,2,.86],[1.5,0,.7],[2.75,1,.8]],       // 3-1-2
    [[0,2,.82],[1.25,1,.68],[2.75,0,.76]],    // 3-2-1
    [[.5,1,.8],[1.75,0,.68],[3,2,.78]],       // 2-1-3
    [[0,0,.78],[1.5,2,.7],[2.75,1,.78]]       // 1-3-2
   ];
   if(drop)addPhrase(hookPatterns[cycle]);
   else if(pre)addPhrase([[.5,2,.58],[2.5,0,.66]]);
   else if(intro&&bar===7){addPhrase([[2,2,.44]]);introLeadNotes++;}
   else if(verse&&bar%4===3)addPhrase([[2.5,2,.5],[3.25,0,.44]]);
   else if(verse&&bar%4===1)addPhrase([[1.5,1,.34]]);
   else if(breakdown&&bar%2===0)addPhrase([[1,2,.46],[3,0,.5]]);
   else if(outro&&bar<71&&bar%2===0)addPhrase([[1.5,2,.34]]);
  }else if(instrumentVariant==="expressive_electric_guitar"&&releaseVersion==="1.6"){
   const cycle=Math.floor(bar/4)%4;
   const addPhrase=pattern=>{for(const [beatPos,noteIndex,velocity] of pattern){add(lead,leadPatches[v][noteIndex%leadPatches[v].length],t(bar,beatPos),velocity);leadNotes++}};
   const hookPatterns=[
    [[0,0,.92],[.5,1,.68],[1.25,2,.82],[2,1,.66],[2.5,3,.94],[3.25,2,.72]],
    [[0,1,.88],[.75,2,.76],[1.5,3,.9],[2.25,2,.7],[3,1,.9],[3.5,0,.66]],
    [[0,0,.92],[.5,2,.72],[1,1,.78],[1.75,3,.94],[2.75,2,.82],[3.5,1,.7]],
    [[0,2,.88],[.5,1,.7],[1.25,0,.84],[2,3,.96],[2.75,1,.74],[3.5,2,.82]]
   ];
   if(drop)addPhrase(hookPatterns[cycle]);
   else if(pre)addPhrase([[0,0,.68],[1,1,.72],[2,2,.82],[3,3,.9]]);
   else if(intro&&bar>=4)addPhrase([[1,0,.58],[2.5,1,.54],[3.25,2,.62]]);
   else if(verse&&bar%4===3)addPhrase([[2.5,0,.62],[3,1,.55],[3.5,2,.72]]);
   else if(breakdown&&bar%2===0)addPhrase([[.5,0,.62],[1.75,1,.7],[3,2,.76]]);
   else if(outro&&bar<71&&bar%2===0)addPhrase([[.5,0,.48],[2,1,.42]]);
  }else if(instrumentVariant==="expressive_electric_guitar"&&releaseVersion==="1.5"){
   const cycle=Math.floor(bar/4)%4;
   const addPhrase=pattern=>{for(const [beatPos,noteIndex,velocity] of pattern){add(lead,leadPatches[v][noteIndex%leadPatches[v].length],t(bar,beatPos),velocity);leadNotes++}};
   const hookPatterns=[
    [[0,0,.92],[.5,1,.68],[1.25,2,.82],[2,1,.66],[2.5,3,.94],[3.25,2,.72]],
    [[0,1,.88],[.75,2,.76],[1.5,3,.9],[2.25,2,.7],[3,1,.9],[3.5,0,.66]],
    [[0,0,.92],[.5,2,.72],[1,1,.78],[1.75,3,.94],[2.75,2,.82],[3.5,1,.7]],
    [[0,2,.88],[.5,1,.7],[1.25,0,.84],[2,3,.96],[2.75,1,.74],[3.5,2,.82]]
   ];
   if(drop)addPhrase(hookPatterns[cycle]);
   else if(pre)addPhrase([[0,0,.68],[1,1,.72],[2,2,.82],[3,3,.9]]);
   else if(intro&&bar>=4)addPhrase([[1,0,.58],[2.5,1,.54],[3.25,2,.62]]);
   else if(verse&&bar%4===3)addPhrase([[2.5,0,.62],[3,1,.55],[3.5,2,.72]]);
   else if(breakdown&&bar%2===0)addPhrase([[.5,0,.62],[1.75,1,.7],[3,2,.76]]);
   else if(outro&&bar<71&&bar%2===0)addPhrase([[.5,0,.48],[2,1,.42]]);
}else if(drop||pre||intro&&bar>=4||breakdown&&bar%2===0){
   const phrase=leadPatches[v],cycle=bar%4;
   if(drop){add(lead,phrase[cycle%2===0?0:1],t(bar,.5),instrumentVariant==="modern_electric_guitar"?1.25:.9);if(cycle===2||cycle===3)add(lead,phrase[2],t(bar,2.75),instrumentVariant==="modern_electric_guitar"?.82:.55);leadNotes+=cycle===2||cycle===3?2:1}
   else if(pre){add(lead,phrase[0],t(bar,1.0),instrumentVariant==="modern_electric_guitar"?.92:.55);if(bar%2===1)add(lead,phrase[2],t(bar,3.0),instrumentVariant==="modern_electric_guitar"?.62:.35);leadNotes++}
   else {add(lead,phrase[0],t(bar,2.0),instrumentVariant==="modern_electric_guitar"?.68:.35);leadNotes++}
  }else if(verse&&bar%4===3){add(lead,leadPatches[v][2],t(bar,3.25),.22);leadNotes++}
  // Bass follows the chord root and fifth, with phrase-level rhythmic variation and deliberate rests.
  const root=a.bass_roots[v],fifth=root+7,octave=root+12;
  if(freshMix){if(intro){if(bar>=2){add(bass,bassNote(root,.28,.19),t(bar,1.5),.62);bassNotes++}}else if(breakdown){if(bar%2===0){add(bass,bassNote(root,.32,.18),t(bar,2.5),.58);bassNotes++}}else if(drop||pre){for(const [pos,noteMidi] of [[.75,root],[2.25,fifth],[3.5,root+12]]){add(bass,bassNote(noteMidi,.31,.29),t(bar,pos),.88);bassNotes++}}else if(verse){for(const [pos,noteMidi] of [[1.25,root],[3.25,fifth]]){add(bass,bassNote(noteMidi,.34,.23),t(bar,pos),.72);bassNotes++}}else if(outro){add(bass,bassNote(root,.42,.16),t(bar,1.5),.48);bassNotes++}}else if(danceMix){if(intro){if(bar>=4){add(bass,bassNote(root,.34,.25),t(bar,.5),.8);bassNotes++}}else if(breakdown){if(bar%2===0){add(bass,bassNote(root,.34,.19),t(bar,.5),.72);bassNotes++}}else{const danceRoots=[root,fifth,root,bar%4===3?octave:fifth];for(let q=0;q<4;q++){add(bass,bassNote(danceRoots[q],.34,q%2===0?.34:.29),t(bar,q+.5),.92);bassNotes++}}}else if(intro){if(bar>=4){add(bass,bassNote(root,1.0,.19),t(bar,.08),.7);bassNotes++}}
  else if(verse){if(bar%2===0){add(bass,bassNote(root,.92,.24),t(bar,.06),.78);bassNotes++;if(bar%4===2){add(bass,bassNote(fifth,.46,.18),t(bar,2.75),.55);bassNotes++}}}
  else if(breakdown){if(bar%2===0){add(bass,bassNote(root,.75,.19),t(bar,.12),.52);bassNotes++}}
  else if(drop||pre){add(bass,bassNote(root,.72,.29),t(bar,.02),.9);bassNotes++;if(bar%2===0){add(bass,bassNote(fifth,.38,.21),t(bar,1.75),.68);bassNotes++}if(bar%4===3){add(bass,bassNote(octave,.3,.18),t(bar,3.25),.52);bassNotes++}}
  else if(outro&&bar<70){add(bass,bassNote(root,.9,.17),t(bar,.08),.45);bassNotes++}
  // Verse groove: restrained kick placements, half-time snare and quarter-note hats.
  if(freshMix){if(intro){if(bar>=1){for(const beatNo of [.75,1.75,2.75,3.75])add(drums,hat,t(bar,beatNo),.22)}continue}else if(breakdown){if(bar%2===0)add(drums,snare,t(bar,2.75),.18);for(const beatNo of [.5,1.5,2.5,3.5])add(drums,hat,t(bar,beatNo),.16)}else{for(const beatNo of [0,1.5,2.75])addKick(bar,beatNo,drop?.7:.56);for(const beatNo of [1,3])add(drums,snare,t(bar,beatNo),drop?.58:.48);for(const beatNo of [2.5,3.75])add(drums,clap,t(bar,beatNo),drop?.16:.09);for(let h=0;h<8;h++)add(drums,hat,t(bar,h*.5+(h%2?.035:0)),h%2===0?.28:.4);if(bar%4===3){add(drums,hatRoll,t(bar,3.5),.42);hatRolls++}}}else if(danceMix){if(intro){if(bar>=2){for(const beatNo of [.5,1.5,2.5,3.5])add(drums,hat,t(bar,beatNo),.36)}continue}if(breakdown){if(bar%2===1)add(drums,snare,t(bar,3),.2);for(const beatNo of [.5,1.5,2.5,3.5])add(drums,hat,t(bar,beatNo),.18)}else{for(const beatNo of [0,1,2,3])addKick(bar,beatNo,.68);for(const beatNo of [1,3])add(drums,snare,t(bar,beatNo),drop?.64:.52);add(drums,clap,t(bar,3),drop?.22:.14);for(let h=0;h<8;h++)add(drums,hat,t(bar,h*.5+(h%2?beat*.012:0)),h%2===1?.43:.27);if(drop&&bar%8===7){for(const b of [3.5,3.625,3.75,3.875]){add(drums,hatRoll,t(bar,b),.62);hatRolls++}}}}else if(intro){if(bar>=2){for(const beatNo of [0,2])add(drums,hat,t(bar,beatNo),.42)}continue}else if(verse){
   for(const b of [0,2.5])addKick(bar,b,.55);
   for(const b of [1,3])add(drums,snare,t(bar,b),.62);
   if(bar%4===3)add(drums,clap,t(bar,3),.22);
   for(const b of [0,1,2,3])add(drums,hat,t(bar,b),.62);
   verseGrooveHits+=8;
  }else if(drop||pre){
   for(const b of (drop?[0,1.5,2.75,3.5]:[0,2.5]))addKick(bar,b,drop?.78:.58);
   for(const b of [1,3])add(drums,snare,t(bar,b),drop?.72:.58);
   if(drop){add(drums,clap,t(bar,3),.28);for(let h=0;h<8;h++)add(drums,hat,t(bar,h*.5+(h%2?beat*.018:0)),h%4===0?.68:.43);dropGrooveHits+=14}
   else {for(const b of [0,1,2,3])add(drums,hat,t(bar,b),.45)}
   if(drop&&bar%8===7){for(const b of [3.5,3.625,3.75,3.875]){add(drums,hatRoll,t(bar,b),.8);hatRolls++}}
  }else if(breakdown){
   if(bar%2===1)add(drums,snare,t(bar,3),.24);
   for(const b of [1,3])add(drums,hat,t(bar,b),.22);
  }else if(outro){
   if(bar<70){addKick(bar,0,.32);add(drums,snare,t(bar,2),.32);for(const b of [0,2])add(drums,hat,t(bar,b),.28)}
  }
  // Restrained ambient bed appears at transitions, not continuously over the rapper.
  if(intro||breakdown||pre&&bar%2===0||drop&&bar%4===0){const tone=note([50,55,57,57][v],beat*3.5,.018,.55,"keys",bar+101);add(atmosphere,tone,start,.55)}
  if((pre&&bar%4===3)||(drop&&bar%8===7))add(atmosphere,softHat(.32,.018,bar+701),t(bar,3),.35);
 }
 // Soft filtering and gentle stereo depth; no metallic bell partials or bright resonant lead.
 highpassInPlace(drums,sr,28);highpassInPlace(bass,sr,28);lowpassInPlace(bass,sr,freshMix?190:danceMix?245:18000);highpassInPlace(harmony,sr,freshMix?175:danceMix?145:95);lowpassInPlace(harmony,sr,freshMix?4800:danceMix?5200:4200);
 highpassInPlace(lead,sr,freshMix?330:danceMix?260:180);lowpassInPlace(lead,sr,instrumentVariant==="expressive_electric_guitar"?8800:instrumentVariant==="modern_electric_guitar"?7600:5200);highpassInPlace(atmosphere,sr,180);lowpassInPlace(atmosphere,sr,2600);
 const stereo=new Float32Array(n*2),delayL=Math.floor(sr*(freshMix||danceMix?0:instrumentVariant==="expressive_electric_guitar"?(releaseVersion==="1.9"?.28:releaseVersion==="1.8"?.24:releaseVersion==="1.7"?.215:.285):.087)),delayR=Math.floor(sr*(freshMix||danceMix?0:instrumentVariant==="expressive_electric_guitar"?(releaseVersion==="1.9"?.42:releaseVersion==="1.8"?.36:releaseVersion==="1.7"?.31:.415):.123)),verbSize=Math.floor(sr*(instrumentVariant==="expressive_electric_guitar"?(releaseVersion==="1.9"?2.2:releaseVersion==="1.9"?2.2:releaseVersion==="1.8"?2.8:releaseVersion==="1.7"?1.8:releaseVersion==="1.6"?2.25:3.6):.61)),verbL=new Float32Array(verbSize),verbR=new Float32Array(verbSize),verbD=(instrumentVariant==="expressive_electric_guitar"?[.071,.113,.173,.257]:[.031,.037,.043,.053]).map(x=>Math.floor(sr*x)),preDelay=Math.floor(sr*.031),readVerb=(buf,delay,i)=>i>=delay?buf[(i-delay)%verbSize]:0;let peak=0;
 for(let i=0;i<n;i++){
  const h=harmony[i],m=lead[i],air=atmosphere[i],d=drums[i],b=bass[i];
  let wetL=0,wetR=0;
  if(instrumentVariant==="expressive_electric_guitar"&&!danceMix){const ix=i%verbSize,soft=releaseVersion==="1.6"||releaseVersion==="1.7"||releaseVersion==="1.8",moderate=releaseVersion==="1.7",metal=releaseVersion==="1.8"||releaseVersion==="1.9",send=i>preDelay?lead[i-preDelay]*(releaseVersion==="1.9"?.045:metal?.18:moderate?.16:soft?.22:.34):0;wetL=send+readVerb(verbL,verbD[0],i)*(releaseVersion==="1.9"?.085:metal?.19:moderate?.17:soft?.23:.34)+readVerb(verbL,verbD[1],i)*(releaseVersion==="1.9"?.055:metal?.12:moderate?.11:soft?.15:.23)+readVerb(verbR,verbD[2],i)*(releaseVersion==="1.9"?.03:metal?.07:moderate?.065:soft?.09:.17)+readVerb(verbR,verbD[3],i)*(releaseVersion==="1.9"?.015:metal?.035:moderate?.03:soft?.045:.10);wetR=send+readVerb(verbR,verbD[0],i)*(metal?.19:moderate?.17:soft?.23:.34)+readVerb(verbR,verbD[1],i)*(metal?.12:moderate?.11:soft?.15:.23)+readVerb(verbL,verbD[2],i)*(metal?.07:moderate?.065:soft?.09:.17)+readVerb(verbL,verbD[3],i)*(metal?.035:moderate?.03:soft?.045:.10);verbL[ix]=wetL;verbR[ix]=wetR}
  const guitarSpace=danceMix?0:instrumentVariant==="expressive_electric_guitar"?(releaseVersion==="1.9"?.2:releaseVersion==="1.8"?.36:releaseVersion==="1.7"?.34:releaseVersion==="1.6"?.4:.62):0;
  const bassDuck=(danceMix||freshMix)?1-Math.min(freshMix?.28:.34,Math.abs(d)*.72):1;const l=d*(danceMix?.84:freshMix?.78:.78)+b*(danceMix?.98:freshMix?.92:.68)*bassDuck+h*(danceMix?.78:freshMix?.68:.88)+m*(danceMix?.62:freshMix?.7:.92)+wetL*guitarSpace+air*.68+(i>delayL?lead[i-delayL]*(instrumentVariant==="expressive_electric_guitar"?(releaseVersion==="1.9"?.045:releaseVersion==="1.8"?.17:releaseVersion==="1.7"?.14:.22):.11):0)+(i>delayR?atmosphere[i-delayR]*.18:0);
  const rr=d*(danceMix?.84:freshMix?.78:.78)+b*(danceMix?.98:freshMix?.92:.68)*bassDuck+h*(danceMix?.78:freshMix?.68:.88)+m*(danceMix?.62:freshMix?.7:.92)+wetR*guitarSpace+air*.68+(i>delayR?lead[i-delayR]*(instrumentVariant==="expressive_electric_guitar"?(releaseVersion==="1.9"?.06:.22):.11):0)+(i>delayL?atmosphere[i-delayL]*.18:0);
  stereo[i*2]=l;stereo[i*2+1]=rr;peak=Math.max(peak,Math.abs(l),Math.abs(rr));
 }
 const gain=Math.min(1,.891/Math.max(.000001,peak));
 for(let i=0;i<stereo.length;i++)stereo[i]*=gain;
 for(const bus of [drums,bass,harmony,lead,atmosphere])for(let i=0;i<bus.length;i++)bus[i]*=gain;
 const rms=x=>Math.sqrt(x.reduce((sum,v)=>sum+v*v,0)/Math.max(1,x.length));
 const metrics={guitar_note_release_seconds:instrumentVariant==="expressive_electric_guitar"?(releaseVersion==="2.0"?.62:releaseVersion==="1.9"?4.8:releaseVersion==="1.8"?6.2:releaseVersion==="1.7"?1.8:releaseVersion==="1.6"?1.6:3.4):0,guitar_reverb_seconds:instrumentVariant==="expressive_electric_guitar"?(releaseVersion==="2.0"?0:releaseVersion==="1.9"?2.2:releaseVersion==="1.8"?2.8:releaseVersion==="1.7"?1.8:releaseVersion==="1.6"?2.25:3.6):0,guitar_phrase_patterns:instrumentVariant==="expressive_electric_guitar"?4:1,guitar_hook_notes_per_bar:3,guitar_hook_contour:releaseVersion==="1.9"||releaseVersion==="1.8"||releaseVersion==="1.7"?"3-1-2 / 3-2-1 / 2-1-3 / 1-3-2":"3-1-2",intro_lead_notes:introLeadNotes,guitar_metallic_partials:releaseVersion==="1.8"||releaseVersion==="1.9"?"7.035x / 9.12x / 11.26x":"off",guitar_release_shape:releaseVersion==="2.0"?"0.62-second gated clean release; no vibrato, delay or reverb":releaseVersion==="1.9"?"4.8-second smoother, less-overlapping fade":releaseVersion==="1.8"?"6.2-second smooth exponential fade":"previous version",master_rms:Number(rms(stereo).toFixed(6)),master_peak:Number((peak*gain).toFixed(6)),drums_rms:Number(rms(drums).toFixed(6)),bass_rms:Number(rms(bass).toFixed(6)),kick_to_bass_db:Number((20*Math.log10(Math.max(1e-9,rms(drums))/Math.max(1e-9,rms(bass)))).toFixed(3)),harmony_rms:Number(rms(harmony).toFixed(6)),lead_rms:Number(rms(lead).toFixed(6)),atmosphere_rms:Number(rms(atmosphere).toFixed(6)),verse_groove_hits:verseGrooveHits,drop_groove_hits:dropGrooveHits,hat_rolls:hatRolls,lead_notes:leadNotes,bass_notes:bassNotes};
 const stems=[{name:"drums_verse_and_drop",data:drums},{name:"background_piano_harmony",data:harmony},{name:instrumentVariant==="expressive_electric_guitar"?"expressive_electric_guitar_hook":instrumentVariant==="modern_electric_guitar"?"modern_electric_guitar_hook":instrumentVariant==="warm_analog_pluck"?"warm_analog_pluck_hook":"melodic_guitar_hook",data:lead},{name:"musical_bass",data:bass},{name:"night_atmosphere",data:atmosphere}];
 const manifest={project:marlowMix?"SoundForge · Marlow Mode v4.0 · Original Composition":freshMix?"SoundForge · Glass Arcade UK Garage v3.0 · Original Composition":danceMix?"SoundForge · Night Drive Melodic Rap v2.0 · Dance Guitar / Defined Bass":instrumentVariant==="expressive_electric_guitar"?`SoundForge · Night Drive Melodic Rap v${releaseVersion} · Expressive Electric Guitar`:instrumentVariant==="modern_electric_guitar"?"SoundForge · Night Drive Melodic Rap v1.3 · Modern Electric Guitar":instrumentVariant==="warm_analog_pluck"?"SoundForge · Night Drive Melodic Rap v1.2 · Warm Analog Pluck":"SoundForge · Night Drive Melodic Rap v1.1",version:marlowMix?"4.0":freshMix?"3.0":danceMix?"2.0":instrumentVariant==="expressive_electric_guitar"?releaseVersion:instrumentVariant==="modern_electric_guitar"?"1.3":instrumentVariant==="warm_analog_pluck"?"1.2":"1.1",lead_instrument:marlowMix?"Bright glass-pluck synth · short syncopated hook phrases, punchy pop-rap energy":freshMix?"FM glass mallet · inharmonic bell-like attack, syncopated original four-note phrases, dry controlled decay":danceMix?"Clean electric guitar · short isolated phrases, no vibrato/delay/reverb":instrumentVariant==="expressive_electric_guitar"?(releaseVersion==="1.9"?"Expressive electric guitar · slightly recessed level, softened direct pick, minimal delay/reverb overlap, 4.8-second smooth release; metallic string character and v1.7 arrangement preserved":releaseVersion==="1.8"?"Expressive electric guitar · subtle inharmonic metallic string partials, natural pick transient, 6.2-second smooth release, 2.8-second stereo reverb; v1.7 arrangement preserved":releaseVersion==="1.7"?"Expressive electric guitar · picked attack, restrained vibrato, 1.8-second release, soft 1.8-second reverb and varied three-note hook contours":releaseVersion==="1.6"?"Expressive electric guitar · picked attack, driven harmonics, controlled 1.6-second release, restrained vibrato and sparse three-note 3-1-2 hook variations":"Expressive electric guitar · picked attack, driven harmonics, long natural release, sustained bends, melodic runs, phrase variations and vibrato"):instrumentVariant==="modern_electric_guitar"?"Modern clean electric guitar · picked string harmonics, mild amp saturation, cabinet tone and subtle vibrato":instrumentVariant==="warm_analog_pluck"?"Warm Analog Pluck · rounded low-pass synth, soft pitch bloom, short decay":"Soft electric guitar",background_instrument:freshMix?"Filtered glassy chord stack · no piano or guitar":instrumentVariant==="expressive_electric_guitar"||instrumentVariant==="modern_electric_guitar"?"Soft background piano chord bed · deliberately reduced behind the electric-guitar hook":"Soft chord keys",background_piano_role:instrumentVariant==="expressive_electric_guitar"||instrumentVariant==="modern_electric_guitar"?"Quiet background piano harmony; guitar carries the foreground melody":"Chord harmony",production_profile:freshMix?"uk_garage_glass_arcade_original_v1":danceMix?"melodic_rap_dance_v2":"melodic_rap_reference_v1",reference_dna:["ANDRO: melodic warmth and emotional phrasing","Palagin / Slava Marlow: modern synth and beat arrangement","HammAli & Navai: melodic minor-key emotion and vocal-first space","Cakeboy / GONE.Fludd: contemporary rap bounce and sound-design restraint","Баста: soulful chord movement and memorable instrumental motifs","Bugatti Music / Black Star: polished, confident, danceable commercial energy"],key:r.key,scale:freshMix?"F-sharp natural minor":"D major / B natural minor",chord_progression:freshMix?"F#m9 – Dmaj7 – Aadd9 – E6":"Bm7 – Gmaj7 – Dadd9 – Aadd9",bpm,bars,meter:"4/4",sample_rate:sr,master_channels:2,master_bit_depth:24,duration_seconds:Number(duration.toFixed(3)),rendered_duration_seconds:Number((duration+renderTail).toFixed(3)),tail_seconds:renderTail,arrangement:a.sections,drum_grooves:freshMix?{groove:"UK garage two-step: syncopated kick, backbeat snare, shuffled offbeat hats",main:"broken kick placements, crisp snare/clap layers and swung 16th hats"}:danceMix?{verse:"four-on-the-floor kick, backbeat snare/clap, offbeat eighth-note hats",drop:"four-on-the-floor kick, punchier backbeat, denser offbeat hats and short fills"}:{verse:"restrained quarter-note hat, sparse kick, half-time snare",drop:"four-on-the-bar syncopated kick pattern, denser eighth-note hats, phrase-end fills"},vocal_space:"Sparse verse accompaniment with intentional rests and no continuous high-register ostinato.",bass:freshMix?"Original F-sharp minor sub line: short syncopated root/fifth pickups, 3.8 ms attack, 190 Hz low-pass, restrained harmonics and kick ducking.":danceMix?"Defined mono bass: alternating root/fifth offbeat pulses, fast 4.5 ms attack, controlled harmonics, 245 Hz low-pass and kick-triggered ducking; no smeared sub tail.":"Chord-root and fifth movement with syncopation, phrase rests, earlier first-beat entry, faster transient and reduced pressure; no continuous glide.",bass_timing:{drop_entry_beats:0.02,verse_entry_beats:0.06,intro_entry_beats:0.08,breakdown_entry_beats:0.12,attack_seconds:0.009,master_mix_gain:0.68},mix:freshMix?"Glass Arcade v3.0: wholly new UK garage / 2-step composition in F-sharp natural minor at 132 BPM. New chord sequence, bassline, shuffled broken-beat drum grid and syncopated FM-mallet motif; no guitar, no piano, no borrowed Night Drive motifs or arrangement. Dry pluck, centered sub and -1 dBFS master ceiling.":danceMix?"Dance v2.0: 112 BPM four-on-the-floor movement; short isolated guitar phrases with no pitch wobble, delay or reverb; tight centered bass with defined pick transient, controlled 245 Hz low-pass and kick ducking; piano and harmony kept behind the groove; 48 kHz / 24-bit PCM master with -1 dBFS ceiling.":instrumentVariant==="expressive_electric_guitar"?(releaseVersion==="1.9"?"Night Drive v1.9: same v1.7/v1.8 guitar notes and sparse arrangement; guitar is gently reduced in level and placed slightly behind the vocal space, with much less delay and reverb feedback to prevent self-overlap; smoother 4.8-second note fade retains sustain without a dense wash; metallic string tone retained; piano, bass, harmony and drums unchanged.":releaseVersion==="1.8"?"Night Drive v1.8: same sparse intro and four three-note hook contours as v1.7; subtle inharmonic metallic string partials and pick transient add a steel-string edge without harshness; sustained notes fade smoothly over 6.2 seconds with restrained 2.8-second stereo reverb; no tail tremolo; piano, bass, harmony and drums unchanged.":releaseVersion==="1.7"?"Balanced electric-guitar arrangement: sparse intro, four rotating three-note contours (3-1-2, 3-2-1, 2-1-3, 1-3-2), 1.8-second controlled release, no tail tremolo and restrained 1.8-second stereo reverb; piano remains a quiet background bed; -1 dBFS peak ceiling.":releaseVersion==="1.6"?"Balanced electric-guitar hook with 1.6-second controlled note release, restrained 2.25-second stereo reverb and four sparse 3-1-2 phrase variations; piano remains a quiet background bed; -1 dBFS peak ceiling.":"Expressive electric-guitar hook with 3.4-second gated note release, long 3.6-second stereo feedback reverb with multi-tap reverb diffusion, ping-pong delay and four evolving melodic phrase patterns; piano retained as a quiet background bed; -1 dBFS peak ceiling."):instrumentVariant==="modern_electric_guitar"?"Electric guitar is the foreground hook; piano harmony is attenuated to a background bed; centered bass, restrained atmosphere and -1 dBFS peak ceiling.":"Warm low-harmonic keys and guitar, softened noise hats, centered low end, restrained atmosphere, -1 dBFS peak ceiling.",validation,metrics,stems:stems.map(x=>x.name+".wav"),seed};
 const mastering=masterStereo(stereo,sr,{profile:"balanced",targetLufs:-11,amount:.55,ceilingDbtp:-1});stereo.set(mastering.audio);manifest.mastering=mastering.report;
 const files=[{name:freshMix?"Glass_Arcade_UK_Garage_v3_0_132BPM.wav":danceMix?"Night_Drive_Melodic_Rap_v2_0_Dance_Guitar_Defined_Bass_112BPM.wav":instrumentVariant==="expressive_electric_guitar"?`Night_Drive_Melodic_Rap_v${releaseVersion.replace(".","_")}_Expressive_Electric_Guitar_104BPM.wav`:instrumentVariant==="modern_electric_guitar"?"Night_Drive_Melodic_Rap_v1_3_Modern_Electric_Guitar_104BPM.wav":instrumentVariant==="warm_analog_pluck"?"Night_Drive_Melodic_Rap_v1_2_104BPM.wav":"Night_Drive_Melodic_Rap_104BPM.wav",data:encodeWav(stereo,sr,2,24)}];
 for(const stem of stems)files.push({name:"stems/"+stem.name+".wav",data:encodeWav(stem.data,sr,1,24)});
 const sources=[{name:"soft_kick",data:kick},{name:"warm_snare",data:snare},{name:"soft_hat",data:hat},{name:instrumentVariant==="expressive_electric_guitar"?"expressive_electric_guitar":instrumentVariant==="modern_electric_guitar"?"modern_electric_guitar":instrumentVariant==="warm_analog_pluck"?"warm_analog_pluck":"warm_chord",data:instrumentVariant==="expressive_electric_guitar"||instrumentVariant==="modern_electric_guitar"?leadPatches[0][0]:instrumentVariant==="warm_analog_pluck"?leadPatches[0][0]:chordPatches[0]},{name:"warm_bass",data:bassNote(a.bass_roots[0],1.2,.3)}];
 for(const source of sources)files.push({name:"sounds/"+source.name+".wav",data:encodeWav(source.data,sr,1,24)});
 files.push({name:"project.json",data:JSON.stringify(manifest,null,2)},{name:"task.json",data:JSON.stringify(task,null,2)},{name:"report.json",data:JSON.stringify({status:"rendered_pending_user_listening",engine:freshMix?"Independent UK Garage DSP 3.0 / Glass Arcade":danceMix?"Independent Melodic Rap DSP 2.0 Dance / Defined Bass":instrumentVariant==="expressive_electric_guitar"?`Independent Melodic Rap DSP ${releaseVersion}`:instrumentVariant==="modern_electric_guitar"?"Independent Melodic Rap DSP 1.3":instrumentVariant==="warm_analog_pluck"?"Independent Melodic Rap DSP 1.2":"Independent Melodic Rap DSP 1.1",version:manifest.version,lead_instrument:instrumentVariant==="expressive_electric_guitar"?"expressive_driven_electric_guitar":instrumentVariant==="modern_electric_guitar"?"modern_clean_electric_guitar":instrumentVariant==="warm_analog_pluck"?"warm_analog_pluck":"soft_electric_guitar",background_instrument:manifest.background_instrument,clipping:false,peak_ceiling_dbfs:-1,bass_timing:freshMix?{offbeat_entry:true,attack_seconds:0.0038,lowpass_hz:190,kick_ducking:true,master_mix_gain:0.92}:danceMix?{offbeat_entry:true,attack_seconds:0.0045,lowpass_hz:245,kick_ducking:true,master_mix_gain:0.98}:{drop_entry_beats:0.02,attack_seconds:0.009,master_mix_gain:0.68},perceptual_acceptance:"pending_user_listening",metrics},null,2)});
 files.push({name:"mastering-report.json",data:JSON.stringify(mastering.report,null,2)});
 const data=task.operation==="preview"?null:zip(files);
 return{data,manifest,validation,files:files.map(x=>x.name),duration,peak:peak*gain,metrics,masterAudio:stereo};
}


// Original Guitar Hook Drill: straight pocket, acoustic-string foundation and restrained synthetic vocal texture.
function makeGHAcoustic(sr,midi,duration=2.15,level=.105,seed=1){
 const n=Math.floor(sr*duration),out=new Float32Array(n),f=440*Math.pow(2,(midi-69)/12),rand=rng(seed);let phase=0,body=0,low=0;
 for(let i=0;i<n;i++){const t=i/sr,attack=1-Math.exp(-t*180),release=t<.11?1:Math.exp(-(t-.11)*1.55),env=attack*release;phase+=2*Math.PI*f*(1+.00025*Math.sin(2*Math.PI*3.1*t))/sr;const string=Math.sin(phase)+.36*Math.sin(phase*2.002+.04)+.19*Math.sin(phase*3.01+.1)+.105*Math.sin(phase*4.02+.16)+.045*Math.sin(phase*5.04+.22);const pick=i<sr*.012?rand()*Math.exp(-t*260)*.11:0;body+=.27*((string*env+pick)-body);low+=.08*(body-low);out[i]=(body*.78+low*.22)*level}return out;
}
function makeGHChoir(sr,midis,duration=3.7,level=.018){
 const n=Math.floor(sr*duration),out=new Float32Array(n);
 for(let i=0;i<n;i++){const t=i/sr,fade=Math.min(1,t/.48)*Math.min(1,(duration-t)/.62),env=Math.max(0,fade);let sum=0;for(let j=0;j<midis.length;j++){const f=440*Math.pow(2,(midis[j]-69)/12),vib=1+.002*Math.sin(2*Math.PI*(4.1+j*.17)*t+j*.6),ph=2*Math.PI*f*vib*t;const vowel=Math.sin(ph)+.48*Math.sin(ph*2.03)+.18*Math.sin(ph*3.9)+.055*Math.sin(ph*6.1),breath=(Math.sin(2*Math.PI*1730*t+j*1.7)+.5*Math.sin(2*Math.PI*2460*t+j))*.008;sum+=vowel+breath}out[i]=sum/midis.length*env*level}return out;
}
function makeGHBass(sr,midi,duration=1.72,level=.34){
 const n=Math.floor(sr*duration),out=new Float32Array(n),f=440*Math.pow(2,(midi-69)/12);let ph=0,lp=0;for(let i=0;i<n;i++){const t=i/sr,env=Math.min(1,t/.0045)*Math.exp(-t*.78);ph+=2*Math.PI*f/sr;const raw=Math.sin(ph)+.18*Math.sin(ph*2.005)+.055*Math.sin(ph*3.01);lp+=.24*(raw-lp);out[i]=Math.tanh(lp*2.25)*env*level}return out;
}
export function renderGuitarHookBeat(seed=781042,task={}){
 const sr=48000,bpm=140,beat=60/bpm,bars=32,duration=bars*4*beat,n=Math.ceil(duration*sr);
 const tracks={kick:new Float32Array(n),snare:new Float32Array(n),hats:new Float32Array(n),bass:new Float32Array(n),guitar:new Float32Array(n),hook:new Float32Array(n),choir:new Float32Array(n),fx:new Float32Array(n)};
 const kick=makeKick(sr,{duration:.31,base_hz:48,sweep_hz:88,sweep_decay:23,decay:19,level:.82,transient_seconds:.009,transient_gain:.13});
 const snare=makeSnare(sr,{duration:.22,lowpass:.105,noise_gain:.66,tone_hz:198,tone_gain:.14,decay:28,attack_seconds:.007,attack_boost:1.24});
 const hat=makeHat(sr,false,{closed:{duration:.052,lowpass:.13,metallic_hz:[7200,9300,11400],metallic_gain:.025,noise_gain:.68,decay:62,level:.48},open:{duration:.12,lowpass:.12,metallic_hz:[6800,8900,10800],metallic_gain:.022,noise_gain:.65,decay:24,level:.34}});
 const progression=[
  {root:42,chord:[54,57,61,64],hook:[69,66,73,71]},
  {root:38,chord:[50,54,57,61],hook:[69,66,74,73]},
  {root:45,chord:[52,57,61,64],hook:[69,64,73,71]},
  {root:40,chord:[52,56,59,64],hook:[68,64,71,69]}
 ];
 const section=bar=>bar<4?"intro":bar<12?"verse_a":bar<16?"pre_hook":bar<24?"hook_a":bar<28?"verse_b":"hook_b";
 const guitarVoice=new Map(),hookVoice=new Map(),choirVoice=new Map(),kickTimes=[],melodyEvents=[];
 const getG=m=>{if(!guitarVoice.has(m))guitarVoice.set(m,makeGHAcoustic(sr,m,2.25,.088,seed+m*11));return guitarVoice.get(m)};
 const makeLead=(midi,duration=1.28,level=.112,salt=0)=>{
  const count=Math.floor(sr*duration),out=new Float32Array(count),f=440*Math.pow(2,(midi-69)/12),rand=rng(seed+midi*37+salt);
  let phase=0,body=0,lp=0;
  for(let i=0;i<count;i++){
   const t=i/sr,attack=1-Math.exp(-t*135),tail=Math.min(1,Math.max(0,(duration-t)/.14)),env=attack*Math.exp(-t*1.18)*tail;
   const bend=t<.065?.006*(1-t/.065):0,vib=t>.22?.00105*Math.sin(2*Math.PI*4.45*(t-.22))*Math.min(1,(t-.22)/.3):0;
   phase+=2*Math.PI*f*(1+bend+vib)/sr;
   const string=Math.sin(phase)+.34*Math.sin(phase*2.003+.035)+.18*Math.sin(phase*3.009+.09)+.095*Math.sin(phase*4.02+.14)+.043*Math.sin(phase*5.04+.2);
   const pick=i<sr*.014?rand()*Math.exp(-t*205)*.095:0;
   body+=.31*((string*env+pick)-body);lp+=.18*(body-lp);
   out[i]=Math.tanh((body*.72+lp*.28)*1.24)*level;
  }
  return out;
 };
 const getH=m=>{if(!hookVoice.has(m))hookVoice.set(m,makeLead(m,1.28,.112,m*19));return hookVoice.get(m)};
 const getC=v=>{const k=v.join("-");if(!choirVoice.has(k))choirVoice.set(k,makeGHChoir(sr,v,3.7,.015));return choirVoice.get(k)};
 const addAt=(dst,src,sec,g=1)=>{const at=Math.floor(sec*sr);for(let i=0;i<src.length&&at+i<dst.length;i++)dst[at+i]+=src[i]*g};
 const hookPatterns=[
  [{b:.25,i:0,g:.92},{b:.95,i:1,g:.76},{b:1.75,i:2,g:.88},{b:2.75,i:3,g:.78}],
  [{b:.5,i:2,g:.86},{b:1.25,i:1,g:.73},{b:2.25,i:3,g:.9},{b:3.25,i:0,g:.74}],
  [{b:.25,i:1,g:.82},{b:1,i:3,g:.76},{b:2,i:2,g:.9},{b:3,i:1,g:.72}],
  [{b:.5,i:0,g:.86},{b:1.375,i:2,g:.82},{b:2.5,i:1,g:.75},{b:3.25,i:3,g:.84}]
 ];
 const hookBPatterns=[
  [{b:.125,i:2,g:.9},{b:1,i:1,g:.74},{b:2.125,i:0,g:.88},{b:2.875,i:3,g:.76},{b:3.625,i:1,g:.68}],
  [{b:.375,i:3,g:.88},{b:1.25,i:2,g:.72},{b:2.25,i:1,g:.9},{b:3.125,i:0,g:.74}],
  [{b:.25,i:1,g:.82},{b:1.125,i:0,g:.75},{b:2,i:3,g:.9},{b:2.75,i:2,g:.78},{b:3.5,i:1,g:.7}],
  [{b:.5,i:0,g:.84},{b:1.5,i:2,g:.82},{b:2.375,i:3,g:.76},{b:3.25,i:1,g:.82}]
 ];
 const playPhrase=(bar,start,phrase,kind)=>{
  const ch=progression[bar%4];
  for(let i=0;i<phrase.length;i++){
   const e=phrase[i],midi=ch.hook[e.i],at=start+e.b*beat;
   addAt(tracks.hook,getH(midi),at,e.g);
   melodyEvents.push({bar:bar+1,beat:e.b,midi,section:section(bar),kind,velocity:e.g});
  }
 };
 for(let bar=0;bar<bars;bar++){
  const sec=section(bar),v=bar%4,ch=progression[v],start=bar*4*beat,hook=sec==="hook_a"||sec==="hook_b",intro=sec==="intro",pre=sec==="pre_hook",verse=sec.startsWith("verse");
  // Four-note chord voicings are softly strummed twice per bar; the lead remains distinct.
  if(!intro||bar>=2)for(const beatNo of [0,2])ch.chord.forEach((m,j)=>addAt(tracks.guitar,getG(m),start+beatNo*beat+j*.009,(hook?.66:pre?.6:.55)*(j===0?1:.78)));
  // Kick and sub share their main anchors; a few late pickups create movement without constant slides.
  for(const beatNo of [0,2]){
   const at=start+beatNo*beat;kickTimes.push(at);addAt(tracks.kick,kick,at,.72);addAt(tracks.bass,makeGHBass(sr,ch.root,1.5,.34),at,.9);
  }
  if(!intro)for(const beatNo of [1,3])addAt(tracks.snare,snare,start+beatNo*beat,hook?.46:.39);
  if(!intro){
   const hatBeats=hook?[0,.5,1,1.75,2.5,3,3.5]:[0,.5,1,1.5,2,2.5,3,3.5];
   for(let h=0;h<hatBeats.length;h++){
    const off=hatBeats[h],accent=(h===0||h===3||h===hatBeats.length-1),vel=(accent?.112:.073)*(0.88+((bar+h)%3)*.07);
    addAt(tracks.hats,hat,start+off*beat,vel);
   }
   if((hook||pre)&&bar%4===3){
    for(const off of [3.25,3.5,3.75])addAt(tracks.hats,hat,start+off*beat,.052);
   }
  }
  if(hook){
   const cycle=Math.floor(bar/2)%4,patterns=sec==="hook_b"?hookBPatterns:hookPatterns;
   playPhrase(bar,start,patterns[cycle],sec==="hook_b"?"hook_b_developed":"hook_a_signature");
   if(bar%2===1){const pickup=progression[(v+1)%4].hook[0];addAt(tracks.hook,getH(pickup),start+3.72*beat,.34);melodyEvents.push({bar:bar+1,beat:3.72,midi:pickup,section:sec,kind:"turnaround_pickup",velocity:.34})}
  }else if(pre){
   playPhrase(bar,start,[{b:.375,i:1,g:.55},{b:1.25,i:0,g:.62},{b:2.25,i:2,g:.72},{b:3.25,i:3,g:.82}],"pre_hook_build");
  }else if(verse&&bar%2===1){
   playPhrase(bar,start,[{b:1.5,i:1,g:.42},{b:3.125,i:0,g:.36}],"verse_answer");
  }else if(intro&&bar===3){
   playPhrase(bar,start,[{b:2.75,i:0,g:.3}],"intro_tease");
  }
  if(hook&&bar%4===0)addAt(tracks.choir,getC(ch.chord.map(m=>m+12)),start,.72);
  if(pre&&bar%4===3){const rise=makeRiser(sr,{duration:.55,filter_start:.025,filter_sweep:.42,rise_power:1.7,level:.07});addAt(tracks.fx,rise,start+3.45*beat,.7)}
  if(hook&&bar%2===1){
   const pickupAt=start+3.5*beat,nextRoot=progression[(v+1)%4].root;
   kickTimes.push(pickupAt);addAt(tracks.kick,kick,pickupAt,.24);addAt(tracks.bass,makeGHBass(sr,nextRoot,.48,.19),pickupAt,.62);
  }
 }
 for(const at of kickTimes){const s=Math.floor(at*sr);for(let j=0;j<sr*.085&&s+j<n;j++)tracks.bass[s+j]*=1-.16*Math.exp(-j/(sr*.025))}
 highpassInPlace(tracks.guitar,sr,105);highpassInPlace(tracks.hook,sr,125);highpassInPlace(tracks.choir,sr,260);highpassInPlace(tracks.hats,sr,6500);highpassInPlace(tracks.snare,sr,120);
 lowpassInPlace(tracks.guitar,sr,7600);lowpassInPlace(tracks.hook,sr,7800);lowpassInPlace(tracks.choir,sr,5200);
 const master=new Float32Array(n*2);let peak=0;
 for(let i=0;i<n;i++){
  const low=tracks.kick[i]*.8+tracks.bass[i]*.76,mid=tracks.guitar[i]*.78+tracks.hook[i]*.92+tracks.choir[i]*.44+tracks.fx[i]*.4,drum=tracks.snare[i]*.76+tracks.hats[i]*.58,l=low+mid*.9+drum;
  const width=(tracks.hook[i]*.08+tracks.choir[i]*.12);
  master[i*2]=l+width;master[i*2+1]=l-width;peak=Math.max(peak,Math.abs(l+width),Math.abs(l-width));
 }
 const gain=Math.min(1,.89/Math.max(.000001,peak));for(let i=0;i<master.length;i++)master[i]*=gain;for(const a of Object.values(tracks))for(let i=0;i<a.length;i++)a[i]*=gain;
 const mastering=task.operation==="test"?{audio:master,report:{engine:"SoundForge Adaptive Mastering 1.0",status:"skipped_in_unit_test"}}:masterStereo(master,sr,{profile:"hiphop",targetLufs:-10,amount:.68,ceilingDbtp:-1});
 if(task.operation!=="test")master.set(mastering.audio);
 const manifest={project:"Guitar Hook Drill · Original",version:"2.0",bpm,key:"F# minor",meter:"4/4",bars,duration_seconds:Number(duration.toFixed(3)),sample_rate:sr,master_channels:2,master_bit_depth:24,lead_instrument:"warm expressive picked guitar with subtle pitch bloom, controlled vibrato and natural sustain",lead:"developed syncopated hook with four/five-note call-and-response phrases and section variation",vocal_layer:"subtle synthetic female-voiced background vowel pad; not a real or cloned singer",drum_programming:"syncopated kick/sub anchors, varied broken hats, phrase-end triplets and backbeat snare",mix:"adaptive EQ, bus compression, loudness targeting, inter-sample peak estimate and -1 dBTP ceiling; centered sub, vocal space, guitar kept clear",melody:{engine:"four-bar call-and-response guitar phrase engine v2",events:melodyEvents.length,unique_pitches:[...new Set(melodyEvents.map(e=>e.midi))].sort((a,b)=>a-b),phrase_types:[...new Set(melodyEvents.map(e=>e.kind))],hook_patterns:hookPatterns.length+hookBPatterns.length,hook_events:melodyEvents.filter(e=>e.kind.startsWith("hook")).length,notes:melodyEvents},seed,mastering:mastering.report};
 const files=[{name:"Guitar_Hook_Drill_140_BPM_v2.wav",data:encodeWav(master,sr,2,24)}];
 for(const [name,data] of Object.entries(tracks))files.push({name:"stems/"+name+".wav",data:encodeWav(data,sr,1,24)});
 files.push({name:"project.json",data:JSON.stringify({...manifest,arrangement:["intro 4 bars","verse A 8 bars","pre-hook 4 bars","hook A 8 bars","verse B 4 bars","hook B 4 bars"],production:{kick_and_bass:"shared anchors on beats 1 and 3, with occasional synced late pickups",hats:"broken groove with velocity variation and phrase-end triplets",guitar:"soft strummed chord bed plus picked expressive lead with natural release",background_vocal:"subtle synthetic female-voiced wordless vowel pad; not a real or cloned singer"}},null,2)});
 files.push({name:"report.json",data:JSON.stringify({status:"rendered_pending_listening",sample_rate:sr,channels:2,bit_depth:24,peak_dbfs:Number((20*Math.log10(Math.max(1e-9,peak*gain))).toFixed(3)),clipping:false,listening_status:"pending_listening",melody_events:melodyEvents.length,mastering:mastering.report},null,2)});
 files.push({name:"mastering-report.json",data:JSON.stringify(mastering.report,null,2)});
 if(task.operation==="preview")return{data:null,manifest,files:[],duration,peak:peak*gain,masterAudio:master};
 return{data:zip(files),manifest,files:files.map(x=>x.name),duration,peak:peak*gain,masterAudio:master};
}


export function renderPhonkBeat(seed=1502026,task={}){
 const sr=48000,bpm=150,beat=60/bpm,bars=32,duration=bars*4*beat,n=Math.ceil(duration*sr);
 const tracks={kick:new Float32Array(n),snare:new Float32Array(n),clap:new Float32Array(n),hats:new Float32Array(n),openhat:new Float32Array(n),808:new Float32Array(n),cowbell:new Float32Array(n),texture:new Float32Array(n),fx:new Float32Array(n)};
 const kick=makeKick(sr,{duration:.29,base_hz:43,sweep_hz:105,sweep_decay:25,decay:18,level:.94,transient_seconds:.012,transient_gain:.19});
 const snare=makeSnare(sr,{duration:.2,lowpass:.12,noise_gain:.8,tone_hz:185,tone_gain:.18,decay:27,attack_seconds:.006,attack_boost:1.25});
 const clap=makeClap(sr,{duration:.28,lowpass:.16,bursts:[0,.014,.031,.052],decay:22,level:.52});
 const hat=makeHat(sr,false,{closed:{duration:.045,lowpass:.17,metallic_hz:[7900,10300,12700],metallic_gain:.03,noise_gain:.82,decay:75,level:.58},open:{duration:.13,lowpass:.16,metallic_hz:[7100,9200,11800],metallic_gain:.025,noise_gain:.8,decay:23,level:.38}});
 const root=32; // G#1
 const scale=[0,2,3,5,7,8,10];
 const bell=(midi,dur=.34,level=.16,salt=0)=>{
  const count=Math.floor(sr*dur),out=new Float32Array(count),f=440*Math.pow(2,(midi-69)/12),r=rng(seed+midi*71+salt);
  let lp=0;
  for(let i=0;i<count;i++){const t=i/sr,env=Math.exp(-t*7.8),inharm=Math.sin(2*Math.PI*f*t)+.72*Math.sin(2*Math.PI*f*2.73*t+.2)+.31*Math.sin(2*Math.PI*f*4.16*t+.7)+.13*Math.sin(2*Math.PI*f*5.41*t+1.1);const grit=i<sr*.012?r()*Math.exp(-t*180)*.035:0;lp+=.48*((inharm+grit)-lp);out[i]=Math.tanh(lp*1.65)*env*level}return out;
 };
 const addAt=(dst,src,sec,g=1)=>{const at=Math.floor(sec*sr);for(let i=0;i<src.length&&at+i<dst.length;i++)dst[at+i]+=src[i]*g};
 const bassP={attack_seconds:.004,decay:1.15,harmonic2:.32,harmonic3:.12,drive:2.65,level:.92,slide_seconds:.19};
 const section=bar=>bar<4?"intro":bar<8?"build":bar<16?"drop_a":bar<24?"breakdown":bar<28?"drop_b":"outro";
 const roots=[32,35,37,30]; // G# F# C# F
 const bellPhrases=[
  [{b:0,i:7},{b:.75,i:10},{b:1.5,i:12},{b:2.25,i:10},{b:3.25,i:7}],
  [{b:.25,i:12},{b:1,i:10},{b:1.75,i:7},{b:2.5,i:5},{b:3.5,i:7}],
  [{b:0,i:10},{b:.5,i:12},{b:1.5,i:14},{b:2.25,i:12},{b:3,i:10}],
  [{b:.25,i:7},{b:1.125,i:10},{b:2,i:12},{b:2.75,i:14},{b:3.5,i:12}]
 ];
 const bellCache=new Map(),getBell=m=>{if(!bellCache.has(m))bellCache.set(m,bell(m));return bellCache.get(m)};
 for(let bar=0;bar<bars;bar++){
  const sec=section(bar),start=bar*4*beat,drop=sec==="drop_a"||sec==="drop_b",build=sec==="build",breakdown=sec==="breakdown",outro=sec==="outro";
  const r=roots[Math.floor(bar/4)%4],phrase=bellPhrases[Math.floor(bar/2)%4];
  if(drop||build){
   const kickSteps=drop?[0,1.5,2.5,3.25]:[0,2];
   for(const x of kickSteps)addAt(tracks.kick,kick,start+x*beat,drop?.9:.48);
   for(const x of [0,1.5,2.5]){const target=(bar%4===3&&x===2.5)?r+7:null;addAt(tracks["808"],make808(sr,r,1.48,bassP,target),start+x*beat,drop?1:.58)}
   for(const x of [1,3]){addAt(tracks.snare,snare,start+x*beat,drop?.75:.42);addAt(tracks.clap,clap,start+x*beat,drop?.72:.32)}
   for(let h=0;h<16;h++){const off=h*.25;if(h%2===0||((bar+h)%7===0))addAt(tracks.hats,hat,start+off*beat,(h%4===0?.14:.085)*(drop?1:.65))}
   if(drop){for(const x of [.75,1.75,2.75,3.75])addAt(tracks.openhat,hat,start+x*beat,.09)}
   phrase.forEach((e,j)=>{const midi=r+36+e.i;addAt(tracks.cowbell,getBell(midi),start+e.b*beat,(j===0?.95:.82)*(drop?1:.72))});
   if(bar%4===3){for(const x of [3.5,3.625,3.75,3.875])addAt(tracks.hats,hat,start+x*beat,.07)}
  }else if(breakdown){
   if(bar%2===0){addAt(tracks["808"],make808(sr,r,.9,bassP),start,.36);addAt(tracks.cowbell,getBell(r+43),start+beat,.34);addAt(tracks.texture,makePad(sr,[r+12,r+15,r+19],3.2,{fade_in:.5,fade_out:.6,detune:.002,harmonic2:.15,level:.035}),start,.8)}
   for(const x of [1,3])addAt(tracks.clap,clap,start+x*beat,.2);
  }else if(outro&&bar<30){addAt(tracks["808"],make808(sr,r,.8,bassP),start,.25);addAt(tracks.cowbell,getBell(r+43),start+beat,.25)}
  if(build&&bar%2===1)addAt(tracks.fx,makeRiser(sr,{duration:.8,filter_start:.02,filter_sweep:.48,rise_power:1.5,level:.12}),start+3.2*beat,.8);
  if(bar===15||bar===27)addAt(tracks.fx,makeCrash(sr,{duration:.9,lowpass:.12,metallic_hz:[5100,7300,9700],metallic_gain:.035,noise_gain:.72,decay:3.2,level:.16}),start+3.1*beat,.8);
 }
 highpassInPlace(tracks.cowbell,sr,260);lowpassInPlace(tracks.cowbell,sr,9800);highpassInPlace(tracks.hats,sr,6500);highpassInPlace(tracks.snare,sr,100);highpassInPlace(tracks.clap,sr,180);highpassInPlace(tracks.texture,sr,220);
 const master=new Float32Array(n*2);let peak=0;
 for(let i=0;i<n;i++){
  const low=tracks.kick[i]*.83+tracks["808"][i]*.86,mid=tracks.cowbell[i]*.94+tracks.texture[i]*.42+tracks.fx[i]*.4,drums=tracks.snare[i]*.66+tracks.clap[i]*.58+tracks.hats[i]*.48+tracks.openhat[i]*.34;
  const mono=low+mid*.78+drums*.7,w=(tracks.cowbell[i]*.13+tracks.texture[i]*.12);
  master[i*2]=mono+w;master[i*2+1]=mono-w;peak=Math.max(peak,Math.abs(mono+w),Math.abs(mono-w));
 }
 const preGain=Math.min(1,.88/Math.max(.000001,peak));for(let i=0;i<master.length;i++)master[i]*=preGain;for(const t of Object.values(tracks))for(let i=0;i<t.length;i++)t[i]*=preGain;
 const mastering=task.operation==="test"?{audio:master,report:{engine:"SoundForge Adaptive Mastering",status:"skipped_in_unit_test"}}:masterStereo(master,sr,{profile:"hiphop",targetLufs:-9,amount:.72,ceilingDbtp:-1});
 if(task.operation!=="test")master.set(mastering.audio);
 const manifest={project:"Original Drift Phonk · G# minor",version:"1.0",genre:"drift_phonk",bpm,key:"G# minor",meter:"4/4",bars,duration_seconds:Number(duration.toFixed(3)),sample_rate:sr,master_channels:2,master_bit_depth:24,lead_instrument:"distorted metallic cowbell lead",bass:"mono saturated G#-minor 808 with controlled slides and kick ducking",drums:"hard transient kick, Memphis snare/clap, fast hats and rolls",arrangement:["intro 4 bars","build 4 bars","drop A 8 bars","breakdown 8 bars","drop B 4 bars","outro 4 bars"],mix:"centered sub, cowbell presence, controlled saturation, adaptive hip-hop mastering, -1 dBTP ceiling",mastering:mastering.report,quality_status:"rendered_pending_listening"};
 const files=[{name:"SoundForge_Original_Drift_Phonk_GSharp_Minor_150BPM.wav",data:encodeWav(master,sr,2,24)}];
 for(const [name,data] of Object.entries(tracks))files.push({name:"stems/"+name+".wav",data:encodeWav(data,sr,1,24)});
 files.push({name:"project.json",data:JSON.stringify(manifest,null,2)},{name:"mastering-report.json",data:JSON.stringify(mastering.report,null,2)},{name:"report.json",data:JSON.stringify({status:"rendered_pending_listening",sample_rate:sr,channels:2,bit_depth:24,peak_dbfs:Number((20*Math.log10(Math.max(1e-9,peak*preGain))).toFixed(3)),clipping:false,listening_status:"pending_listening"},null,2)});
 if(task.operation==="preview")return{data:null,manifest,files:[],duration,peak:peak*preGain,masterAudio:master};
 return{data:zip(files),manifest,files:files.map(f=>f.name),duration,peak:peak*preGain,masterAudio:master};
}


// Original Night City Melodic Drill · independent 146 BPM composition.
// Composition-first renderer: B minor harmony, section-aware drums, Afro percussion,
// sparse vocal-safe verses, two restrained 808 grace-note pickups and developed hooks.
export function renderOriginalNightCityBeat(seed=14612026,task={}){
 const sr=48000,bpm=146,beat=60/bpm,bars=96,duration=bars*4*beat,n=Math.ceil(duration*sr);
 const names=["drums","afro_percussion","808_bass","rhodes_harmony","guitar_hook","counter_melody","night_atmosphere","transitions_fx"];
 const tracks=Object.fromEntries(names.map(k=>[k,new Float32Array(n)]));
 const [drums,afro,bass,harmony,lead,counter,air,fx]=names.map(k=>tracks[k]);
 const random=rng(seed),kick=makeKick(sr,{duration:.29,base_hz:47,sweep_hz:83,sweep_decay:22,decay:18,level:.78,transient_seconds:.009,transient_gain:.12});
 const snare=makeSnare(sr,{duration:.23,lowpass:.095,noise_gain:.58,tone_hz:192,tone_gain:.13,decay:25,attack_seconds:.006,attack_boost:1.18});
 const hat=makeHat(sr,false,{closed:{duration:.045,lowpass:.12,metallic_hz:[6900,8400,10300],metallic_gain:.009,noise_gain:.72,decay:58,level:.42},open:{duration:.105,lowpass:.1,metallic_hz:[6500,8200,9800],metallic_gain:.008,noise_gain:.7,decay:22,level:.28}});
 const clap=makeClap(sr,{duration:.22,lowpass:.12,bursts:[0,.018,.038],decay:23,level:.34});
 const conga=makePerc(sr,{duration:.17,start_hz:205,sweep_hz:75,decay:19,level:.32});
 const bongo=makePerc(sr,{duration:.12,start_hz:330,sweep_hz:120,decay:28,level:.23});
 const shaker=makeHat(sr,false,{closed:{duration:.032,lowpass:.22,metallic_hz:[5200,7100,9100],metallic_gain:.003,noise_gain:.9,decay:95,level:.18},open:{duration:.04,lowpass:.22,metallic_hz:[5200,7100,9100],metallic_gain:.003,noise_gain:.9,decay:85,level:.15}});
 const bassP={attack_seconds:.008,decay:.78,harmonic2:.17,harmonic3:.035,drive:1.22,level:.43,slide_seconds:.13};
 const chords=[
  {name:"Bm9",root:35,notes:[59,62,66,69,73],tones:[71,74,78,81]},
  {name:"Gmaj7",root:31,notes:[55,59,62,66],tones:[67,71,74,78]},
  {name:"Dadd9",root:38,notes:[50,54,57,64],tones:[69,74,78,81]},
  {name:"A6",root:33,notes:[57,61,64,66],tones:[69,73,76,78]}
 ];
 const sectionAt=bar=>bar<8?"intro":bar<24?"verse_a":bar<32?"pre_hook":bar<48?"hook_a":bar<64?"verse_b":bar<72?"breakdown":bar<76?"build":bar<92?"hook_b":"outro";
 const kickPatterns={verse:[[0,2.5,3.25],[0,1.75,3],[0,2.25,3.5],[0,1.5,2.75]],pre:[[0,1.75,2.75,3.5],[0,2,3.25]],hook:[[0,1.5,2.75,3.5],[0,1.25,2.5,3.25],[0,1.75,2.5,3.5],[0,1.5,2.75,3.25]],build:[[0,2],[0,1.5,3]],breakdown:[[],[2.5]]};
 const hatPatterns={verse:[[0,.75,1.5,2.5,3.25],[0,.5,1.75,2.5,3.5],[0,1,1.75,2.75,3.5]],pre:[[0,.5,1.25,2,2.75,3.5],[0,.75,1.5,2.25,3,3.5]],hook:[[0,.5,1.25,1.75,2.5,3,3.5],[0,.75,1.25,2,2.5,3.25,3.75],[0,.5,1.5,2.25,2.75,3.5]],build:[[0,.5,1,1.5,2,2.5,3,3.5]]};
 const leadCache=new Map(),counterCache=new Map(),pianoCache=new Map(),padCache=new Map(),stringCache=new Map();
 const pluck=m=>{if(!leadCache.has(m))leadCache.set(m,makeSoftElectricGuitar(sr,m,{duration:1.32,decay:2.55,level:.105,harmonic2:.2,harmonic3:.065,lowpass:.22,drive:1.15}));return leadCache.get(m)};
 const piano=m=>{if(!pianoCache.has(m))pianoCache.set(m,makeNightRhodes(sr,m,1.12,.075));return pianoCache.get(m)};
 const lowVoice=m=>{if(!counterCache.has(m))counterCache.set(m,makeNightRhodes(sr,m,.92,.052));return counterCache.get(m)};
 const padFor=(idx)=>{if(!padCache.has(idx))padCache.set(idx,makePad(sr,chords[idx].notes,beat*7.4,{fade_in:.85,fade_out:1.1,detune:.0012,harmonic2:.12,level:.025}));return padCache.get(idx)};
 const stringsFor=idx=>{if(!stringCache.has(idx))stringCache.set(idx,makeDrillStrings(sr,chords[idx].notes.slice(0,4).map(x=>x+12),beat*7.2,.022));return stringCache.get(idx)};
 const at=(dst,src,sec,g=1)=>add(dst,src,sec,g);
 const melodyEvents=[],bassEvents=[],slideBars=[31,75],phraseA=[[0,.5],[2,1.5],[1,2.5],[3,3.25]],phraseB=[[2,.25],[1,1.25],[3,2.25],[0,3.25]],phraseC=[[1,.5],[3,1.5],[2,2.5],[0,3.5]];
 const phrases=[phraseA,phraseB,phraseC];
 for(let bar=0;bar<bars;bar++){
  const sec=sectionAt(bar),ci=bar>=92?0:bar%4,ch=chords[ci],start=bar*4*beat,cycle=Math.floor(bar/4);
  const hook=sec==="hook_a"||sec==="hook_b",verse=sec==="verse_a"||sec==="verse_b",intro=sec==="intro",pre=sec==="pre_hook",breakdown=sec==="breakdown",build=sec==="build",outro=sec==="outro";
  const kset=verse?kickPatterns.verse[cycle%4]:pre?kickPatterns.pre[cycle%2]:hook?kickPatterns.hook[cycle%4]:build?kickPatterns.build[cycle%2]:breakdown?kickPatterns.breakdown[cycle%2]:[];
  for(const x of kset)at(drums,kick,start+x*beat,hook?.68:verse?.52:pre?.58:.42);
  if(!intro&&!breakdown&&bar<92)at(drums,snare,start+2*beat,hook?.72:verse?.58:pre?.62:.46);
  if(hook&&bar%4===3)at(drums,clap,start+2*beat,.24);
  const hset=verse?hatPatterns.verse[cycle%3]:pre?hatPatterns.pre[cycle%2]:hook?hatPatterns.hook[cycle%3]:build?hatPatterns.build[0]:[];
  for(let i=0;i<hset.length;i++)at(drums,hat,start+hset[i]*beat,((i===0||i===hset.length-1) ? 0.08 : 0.055)*(hook?1:.82));
  if((hook||pre||build)&&bar%4===3)for(const x of [3.25,3.5,3.6667,3.8333])at(drums,hat,start+x*beat,.042);
  if(hook&&bar%2===1)at(drums,shaker,start+3.75*beat,.18);
  if(!intro&&!breakdown){
   for(const x of [.75,1.75,2.75,3.5])at(afro,shaker,start+x*beat,hook?.56:verse?.35:.44);
   for(const x of [1.25,3.25])at(afro,conga,start+x*beat,hook?.7:verse?.45:.58);
   if(bar%2===1)at(afro,bongo,start+2.5*beat,hook?.72:.5);
  }else if(breakdown&&bar%2===0){at(afro,shaker,start+1.5*beat,.12);at(afro,conga,start+3*beat,.2)}
  // Chord bed: sparse in verses, broader in hooks; no continuous high-register ostinato.
  if(!intro||bar>=4){
   const voicing=ch.notes;
   for(let j=0;j<voicing.length;j++){
    const note=voicing[j]-12;
    if(hook){at(harmony,piano(note),start+.02*beat,.95*(j===0?1:.72));if(bar%2===0)at(harmony,piano(note),start+2.02*beat,.62*(j===0?1:.68))}
    else if(verse&&j<3&&bar%2===0)at(harmony,piano(note),start+.02*beat,.68*(j===0?1:.64));
    else if(pre&&j<4)at(harmony,piano(note),start+.02*beat,.68*(j===0?1:.62));
    else if(breakdown&&j<3&&bar%2===0)at(harmony,piano(note),start+.02*beat,.48*(j===0?1:.6));
   }
  }
  if(intro||pre||hook||breakdown){at(air,padFor(ci),start,intro?.62:pre?.76:hook?.42:.55)}
  if(hook&&bar%2===0)at(harmony,stringsFor(ci),start,.68);
  // Bass has its own syncopated phrasing and rests; two short grace-note slides only before drops.
  const bassBeats=verse?[0,2.5]:pre?[0,1.75,3]:hook?[0,1.5,2.75]:build?[0,2]:breakdown?[]:[0];
  for(let bi=0;bi<bassBeats.length;bi++){
   const off=bassBeats[bi],durationBass=off===0?1.45:.82,slide=slideBars.includes(bar)&&bi===bassBeats.length-1;
   const target=slide?(bar===31?chords[0].root+12:chords[0].root+12):null;
   const note=slide?ch.root+7:ch.root+(bi===1?12:0);
   at(bass,make808(sr,note,durationBass,bassP,target),start+off*beat,hook?.76:verse?.62:.68);
   bassEvents.push({bar:bar+1,beat:off,midi:note,slide_to:target});
  }
  // A restrained, singable guitar hook. Verse answers leave the vocal register open.
  if(hook){
   const phrase=phrases[(Math.floor((bar-(sec==="hook_b"?76:32))/2)+ (sec==="hook_b"?1:0))%phrases.length];
   for(let j=0;j<phrase.length;j++){
    const [tone,off]=phrase[j],m=ch.tones[tone],g=(j===0?.9:.68)*(sec==="hook_b"?1.02:1);
    at(lead,pluck(m),start+off*beat,g);
    melodyEvents.push({bar:bar+1,beat:off,midi:m,section:sec,role:"lead",velocity:g});
   }
   if(bar%2===1){const next=chords[(ci+1)%4];at(lead,pluck(next.tones[0]),start+3.72*beat,.3);melodyEvents.push({bar:bar+1,beat:3.72,midi:next.tones[0],section:sec,role:"pickup",velocity:.3})}
   if(bar%4===2){const low=ch.notes[1]-12;at(counter,lowVoice(low),start+1.75*beat,.42);melodyEvents.push({bar:bar+1,beat:1.75,midi:low,section:sec,role:"counter",velocity:.42})}
  }else if(verse&&bar%2===1){
   const m=ch.tones[bar%4===1?1:0]-12,off=3.05;
   at(counter,lowVoice(m),start+off*beat,.42);melodyEvents.push({bar:bar+1,beat:off,midi:m,section:sec,role:"counter_answer",velocity:.42});
  }else if(pre){
   const m=ch.tones[(bar%3)+1],off=3.25;at(lead,pluck(m),start+off*beat,.36);melodyEvents.push({bar:bar+1,beat:off,midi:m,section:sec,role:"pre_hook_pickup",velocity:.36});
  }else if(breakdown&&bar%2===0){
   const m=ch.tones[1]-12;at(counter,lowVoice(m),start+1.5*beat,.34);melodyEvents.push({bar:bar+1,beat:1.5,midi:m,section:sec,role:"breakdown_answer",velocity:.34});
  }
  if((pre&&bar%4===3)||(build&&bar%2===1)){
   const riser=makeRiser(sr,{duration:.8,filter_start:.018,filter_sweep:.34,rise_power:1.7,level:.06});
   at(fx,riser,start+3.15*beat,.72);
  }
  if((bar===31||bar===75)){const crash=makeCrash(sr,{duration:.75,lowpass:.1,metallic_hz:[4100,5700,7600],metallic_gain:.008,noise_gain:.7,decay:3.1,level:.12});at(fx,crash,start+3.2*beat,.55)}
 }
 // A final resolving B-minor chord and clean tail.
 const lastStart=92*4*beat;
 for(const note of chords[0].notes)at(air,makePad(sr,[note+12],beat*16,{fade_in:.45,fade_out:1.2,detune:.0007,harmonic2:.1,level:.022}),lastStart,.7);
 for(const a of [drums,afro,bass,harmony,lead,counter,air,fx]){highpassInPlace(a,sr,28)}
 highpassInPlace(afro,sr,120);highpassInPlace(harmony,sr,145);highpassInPlace(lead,sr,190);highpassInPlace(counter,sr,180);highpassInPlace(air,sr,420);lowpassInPlace(lead,sr,8200);lowpassInPlace(air,sr,9200);
 const stereo=new Float32Array(n*2);let peak=0;
 for(let i=0;i<n;i++){
  const lo=drums[i]*.74+bass[i]*.34,mid=harmony[i]*.94+lead[i]*1.0+counter[i]*.62+air[i]*.58+fx[i]*.22,percBus=afro[i]*.54;
  const mono=lo+mid+percBus+drums[i]*.18,width=air[i]*.12+lead[i]*.035;
  stereo[i*2]=mono+width;stereo[i*2+1]=mono-width;peak=Math.max(peak,Math.abs(mono+width),Math.abs(mono-width));
 }
 const preGain=Math.min(1,.88/Math.max(.000001,peak));for(let i=0;i<stereo.length;i++)stereo[i]*=preGain;
 for(const a of Object.values(tracks))for(let i=0;i<a.length;i++)a[i]*=preGain;
 const mastering=task.operation==="test"?{audio:stereo,report:{engine:"SoundForge Adaptive Mastering 1.0",status:"skipped_in_unit_test"}}:masterStereo(stereo,sr,{profile:"hiphop",targetLufs:-11.5,amount:.42,ceilingDbtp:-1});
 if(task.operation!=="test")stereo.set(mastering.audio);
 let finalPeak=0;for(const x of stereo)finalPeak=Math.max(finalPeak,Math.abs(x));
 const stems=names.map(name=>({name,data:tracks[name]}));
 const manifest={project:"SoundForge · Night City Melodic Drill · Original",version:"1.0",genre:"melodic_drill_night_city",bpm,key:"B minor",meter:"4/4",bars,duration_seconds:Number(duration.toFixed(3)),sample_rate:sr,master_channels:2,master_bit_depth:24,lead_instrument:"warm expressive picked electric-guitar hook",lead:"singable syncopated B-minor motif with a lower answer line",composition:{original:true,progression:chords.map(c=>c.name),sections:[{name:"intro",bars:8},{name:"verse_a",bars:16},{name:"pre_hook",bars:8},{name:"hook_a",bars:16},{name:"verse_b",bars:16},{name:"breakdown",bars:8},{name:"build",bars:4},{name:"hook_b",bars:16},{name:"outro",bars:4}],lead_events:melodyEvents.length,lead_and_counter_events:melodyEvents,voice_space:"sparse lower-density verses with deliberate phrase gaps",melodic_roles:["warm picked electric-guitar lead","independent low-register answer line","Rhodes chord bed","soft analog pad","hook-only strings"]},drums:{section_specific_grooves:true,half_time_snare:true,hat_patterns:Object.keys(hatPatterns),afro_percussion:["shaker","conga","bongo"],fills:"short phrase-end rolls only"},bass:{monophonic:true,root_notes:chords.map(c=>c.root),slide_events:2,slides_only_before_drops:true,attack_seconds:bassP.attack_seconds,centered:true},mix:{target_lufs:-11.5,true_peak_ceiling_dbtp:-1,mastering_amount:.42,bass_bus_gain:.34,bass_synth_drive:1.22,frequency_role_separation:true,lead_not_bell_based:true,airy_atmosphere:true},stems:names.map(x=>x+".wav"),seed,mastering:mastering.report,quality_status:"rendered_pending_listening"};
 if(task.operation==="preview"||task.operation==="test")return{data:null,manifest,files:[],duration,peak:finalPeak,masterAudio:stereo};
 const files=[{name:"SoundForge_Night_City_Melodic_Drill_146_BPM_B_Minor.wav",data:encodeWav(stereo,sr,2,24)}];
 for(const s of stems)files.push({name:"stems/"+s.name+".wav",data:encodeWav(s.data,sr,1,24)});
 files.push({name:"project.json",data:JSON.stringify(manifest,null,2)},{name:"task.json",data:JSON.stringify(task,null,2)},{name:"report.json",data:JSON.stringify({status:"rendered_pending_listening",engine:"SoundForge Original Night City DSP 1.0",bpm,key:"B minor",bars,duration_seconds:Number(duration.toFixed(3)),sample_rate:sr,channels:2,bit_depth:24,peak_dbfs:Number((20*Math.log10(Math.max(1e-9,finalPeak))).toFixed(3)),clipping:false,listening_status:"pending_listening",notes:"Original composition; perceptual approval requires listening review."},null,2)},{name:"mastering-report.json",data:JSON.stringify(mastering.report,null,2)});
 return{data:zip(files),manifest,files:files.map(f=>f.name),duration,peak:finalPeak,masterAudio:stereo};
}
