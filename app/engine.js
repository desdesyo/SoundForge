// SoundForge Browser DSP 1.4.0 — local FM synthesis, ADSR, LFO, filter and PCM WAV export.
const createVoicePool=(limit=16)=>{const active=new Map(),all=new Set();function forget(v){all.delete(v);if(active.get(v.midi)===v)active.delete(v.midi)}function hardStop(v){if(!v||v.stopped)return;v.stopped=true;try{v.stopSources()}catch{}forget(v)}function begin(midi,v){const prior=active.get(midi);if(prior)hardStop(prior);if(all.size>=limit){let victim=null;for(const item of all)if(!victim||item.startedAt<victim.startedAt)victim=item;if(victim)hardStop(victim)}v.midi=midi;if(typeof v.startedAt!=="number")v.startedAt=Date.now();v.stopped=false;v.hardStop=()=>hardStop(v);all.add(v);active.set(midi,v)}function release(midi,fn){const v=active.get(midi);if(!v||v.stopped)return;active.delete(midi);fn(v)}function ended(v){forget(v)}return{begin,release,ended,hardStop,active,all,limit}}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function rng(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296*2-1}}
function profile(name){return({wet_outdoor:{delay:0,early:0,decay:90,mix:.035},dry_outdoor:{delay:0,early:0,decay:45,mix:.015},small_room:{delay:17,early:.13,decay:260,mix:.12},large_room:{delay:31,early:.19,decay:680,mix:.2},industrial_hall:{delay:47,early:.22,decay:1250,mix:.24}})[name]||{delay:0,early:0,decay:0,mix:0}}
function step(sr,seed,r,envName,variant=0){const random=rng(seed+variant*7919),duration=(r.body_ms+r.tail_ms)/1000,n=Math.ceil(sr*duration),x=new Float32Array(n),noise=new Float32Array(n),smooth=new Float32Array(n),a=Math.max(1,Math.floor(sr*r.attack_ms/1000)),d=Math.max(1,sr*r.body_ms*.75/1000);for(let i=0;i<n;i++)noise[i]=random();for(let i=0;i<n;i++){let sum=0,count=0;for(let j=Math.max(0,i-4);j<=Math.min(n-1,i+4);j++){sum+=noise[j];count++}smooth[i]=sum/count}const p=profile(envName);for(let i=0;i<n;i++){const t=i/sr,low=Math.sin(2*Math.PI*(r.low_body_hz*(1-.12*t/duration))*t)*Math.exp(-t*29),high=(noise[i]-smooth[i])*Math.exp(-t*34),trans=i<sr*r.transient_ms/1000?random()*(1-i/(sr*r.transient_ms/1000)):0,surf=i<sr*r.surface_noise_ms/1000?random()*Math.exp(-i/(sr*.018)):0,e=i<a?i/a:Math.exp(-(i-a)/d);x[i]=(.52*low+.12*high+.075*trans+.055*surf)*e}const delay=Math.floor(sr*p.delay/1000);if(delay>0)for(let i=delay;i<n;i++)x[i]+=x[i-delay]*p.early;for(const ms of [19,27,37,53,71,97,131]){const shift=Math.floor(sr*ms/1000),gain=p.mix*.42*Math.exp(-ms/1000/Math.max(.04,p.decay/1000));if(shift)for(let i=shift;i<n;i++)x[i]+=x[i-shift]*gain}let peak=0;for(const v of x)peak=Math.max(peak,Math.abs(v));const scale=.72/Math.max(1e-9,peak);for(let i=0;i<n;i++)x[i]*=scale;return x}
function group(sr,seed,t,child,env){const r=t.recipe,random=rng(seed),events=[];let cursor=0;for(let i=0;i<12;i++){if(i)cursor+=r.default_interval_seconds*(1+random()*r.timing_variation_percent/100);events.push({at:cursor,gain:1+random()*r.gain_variation_percent/100,variant:i%2})}let end=0;const parts=events.map(e=>{const a=step(sr,seed,child.recipe,env,e.variant),start=Math.floor(e.at*sr);end=Math.max(end,start+a.length);return{start,a,gain:e.gain}}),mix=new Float32Array(end);for(const p of parts)for(let i=0;i<p.a.length;i++)mix[p.start+i]+=p.a[i]*p.gain;let peak=0;for(const v of mix)peak=Math.max(peak,Math.abs(v));const scale=1/Math.max(1,peak/.88);for(let i=0;i<mix.length;i++)mix[i]*=scale;return mix}
function adsr(t,duration,p){const a=Math.max(.001,p.attack),d=Math.max(.001,p.decay),r=Math.max(.005,p.release),s=clamp(p.sustain,0,1);if(t<a)return t/a;if(t<a+d)return 1-(1-s)*(t-a)/d;if(t<duration-r)return s;return s*clamp((duration-t)/r,0,1)}
function fmOperators(p){
 const cleanEnv=e=>e&&typeof e==="object"?{attack:clamp(Number(e.attack??.01),.001,8),decay:clamp(Number(e.decay??.2),.001,12),sustain:clamp(Number(e.sustain??1),0,1),release:clamp(Number(e.release??.2),.005,12)}:null;
 if(Array.isArray(p.operators)&&p.operators.length>=2&&p.operators.length<=4){
  const ops=p.operators.map(o=>({ratio:clamp(Number(o.ratio)||1,.125,16),level:clamp(Number(o.level??1),0,2),output:clamp(Number(o.output??0),0,2),wave:o.wave||"sine",envelope:cleanEnv(o.envelope)}));
  const edges=Array.isArray(p.routing)?p.routing.map(e=>({from:Math.floor(e.from),to:Math.floor(e.to),index:clamp(Number(e.index)||0,0,16),type:e.type==="am"?"am":"fm"})).filter(e=>e.from>=0&&e.to>=0&&e.from<ops.length&&e.to<ops.length&&e.from!==e.to):[];
  return{ops,edges,mode:p.mode||"fm"}
 }
 return{ops:[{ratio:p.mod_ratio||1,level:1,output:0,wave:p.mod_wave||"sine",envelope:null},{ratio:1,level:1,output:1,wave:p.carrier_wave||"sine",envelope:null}],edges:[{from:0,to:1,index:p.mod_index||0,type:"fm"}],mode:"fm"}
}
function envelopeAtTime(t,p){const a=Math.max(.001,p.attack),d=Math.max(.001,p.decay),s=clamp(p.sustain,0,1);if(t<a)return t/a;if(t<a+d)return 1-(1-s)*(t-a)/d;return s}
function envelopeReleaseLevel(t,p){const a=Math.max(.001,p.attack),d=Math.max(.001,p.decay),s=clamp(p.sustain,0,1);if(t<=0)return .0001;if(t<a)return .0001+.9999*t/a;if(t<a+d)return 1-(1-s)*(t-a)/d;return s}
function waveSample(type,phase){if(type==="triangle")return 2/Math.PI*Math.asin(Math.sin(phase));if(type==="square")return Math.tanh(Math.sin(phase)*8);if(type==="sawtooth")return 2*(phase/(2*Math.PI)-Math.floor(.5+phase/(2*Math.PI)));return Math.sin(phase)}
export function renderFmNote(midi,p,sr=48000,duration=2.4){
 const n=Math.ceil(sr*duration),out=new Float32Array(n),freq=440*Math.pow(2,(midi-69)/12),global=p.adsr,depth=p.lfo_depth||0,lfoRate=p.lfo_rate||5,cut=p.filter_hz||18000,{ops,edges,mode}=fmOperators(p),phases=new Float64Array(ops.length),values=new Float64Array(ops.length),envs=ops.map(()=>1);let lp=0;
 const alpha=1-Math.exp(-2*Math.PI*clamp(cut,40,sr*.45)/sr);
 for(let i=0;i<n;i++){
  const t=i/sr,globalEnv=adsr(t,duration,global),lfo=Math.sin(2*Math.PI*lfoRate*t)*depth;
  for(let j=0;j<ops.length;j++){
   let fm=0,am=0;for(const edge of edges)if(edge.to===j){if(edge.type==="am")am+=values[edge.from]*edge.index;else fm+=values[edge.from]*edge.index*freq}
   phases[j]+=2*Math.PI*(freq*ops[j].ratio*Math.pow(2,lfo/1200)+fm)/sr;
   const opEnv=ops[j].envelope?envelopeAtTime(t,ops[j].envelope):1;
   envs[j]=opEnv;values[j]=waveSample(ops[j].wave,phases[j])*ops[j].level*opEnv*(mode==="am"?clamp(1+am,0,2):1);
  }
  let raw=0;for(let j=0;j<ops.length;j++)raw+=values[j]*ops[j].output;
  raw=Math.tanh(raw*.8)*globalEnv;lp+=alpha*(raw-lp);out[i]=lp*.78;
 }
 let peak=0;for(const v of out)peak=Math.max(peak,Math.abs(v));const gain=.86/Math.max(1,peak);for(let i=0;i<n;i++)out[i]*=gain;return out
}
export function renderGuitarNote(midi,p,sr=48000,duration=3.2,seed=1){
 const n=Math.ceil(sr*duration),out=new Float32Array(n),freq=440*Math.pow(2,(midi-69)/12),len=Math.max(2,Math.round(sr/freq)),buf=new Float32Array(len),random=rng(seed+(midi+1)*104729);
 for(let i=0;i<len;i++)buf[i]=random()*(.65+.35*Math.sin(Math.PI*i/len));
 let idx=0,lp=0,peak=0;const damping=clamp(p.brightness??.2,.04,.65),feedback=clamp(p.decay??.9995,.97,.99994),body=p.body??.2,pick=clamp(p.pick??.6,.1,.95),drive=Math.max(1,p.drive??1);
 const second=p.detune?Math.sin(2*Math.PI*freq*Math.pow(2,p.detune/1200)*0):0;
 for(let i=0;i<n;i++){
  const a=buf[idx],b=buf[(idx+1)%len],filtered=lp+damping*(a-lp);lp=filtered;
  buf[idx]=((a+b)*.5)*feedback;idx=(idx+1)%len;
  const t=i/sr,attack=Math.min(1,t/.0025),pluckNoise=i<sr*.003?random()*(1-i/(sr*.003))*pick*.12:0;
  const bodyTone=Math.sin(2*Math.PI*(freq*2.01)*t)*Math.exp(-t*(p.body_decay??2.8))*body*.12;
  let sample=(filtered*(.78+pick*.3)+bodyTone+pluckNoise)*attack;
  if(p.detune){const blend=Math.sin(2*Math.PI*freq*Math.pow(2,p.detune/1200)*t)*Math.exp(-t*1.7)*.12;sample=(sample+blend)*.72}
  if(drive>1)sample=Math.tanh(sample*drive)/Math.tanh(drive);
  out[i]=sample;peak=Math.max(peak,Math.abs(sample));
 }
 const gain=.78/Math.max(.0001,peak);for(let i=0;i<n;i++)out[i]*=gain;
 return out
}
export function createLiveGuitarSynth(){
 const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error("Web Audio API не поддерживается этим браузером");
 const ctx=new C(),master=ctx.createGain(),pool=createVoicePool(16);master.gain.value=.72;master.connect(ctx.destination);
 function noteOn(midi,p){ctx.resume();noteOff(midi);const samples=renderGuitarNote(midi,p,ctx.sampleRate,p.duration_seconds||3.2,midi+73),buffer=ctx.createBuffer(1,samples.length,ctx.sampleRate);buffer.copyToChannel(samples,0);const src=ctx.createBufferSource(),amp=ctx.createGain(),now=ctx.currentTime;src.buffer=buffer;src.connect(amp);amp.connect(master);amp.gain.setValueAtTime(.0001,now);amp.gain.linearRampToValueAtTime(1,now+.004);const v={src,amp,release:p.release??.25,startedAt:now,stopSources(){src.stop()}};pool.begin(midi,v);src.addEventListener("ended",()=>pool.ended(v),{once:true});src.start(now)}
 function noteOff(midi){pool.release(midi,v=>{const now=ctx.currentTime;v.amp.gain.cancelScheduledValues(now);v.amp.gain.setTargetAtTime(.0001,now,Math.max(.012,v.release/4));v.src.stop(now+Math.max(.07,v.release))})}
 function stopAll(){for(const v of [...pool.all])pool.hardStop(v)}
 return{noteOn,noteOff,stopAll,setVolume(v){master.gain.setTargetAtTime(clamp(v,0,1),ctx.currentTime,.025)},get activeVoices(){return pool.all.size},maxVoices:pool.limit}
}
export function createLiveSynth(){
 const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error("Web Audio API не поддерживается этим браузером");
 const ctx=new C(),master=ctx.createGain(),pool=createVoicePool(16);master.gain.value=.72;master.connect(ctx.destination);
 function envelopeAt(elapsed,p){return envelopeReleaseLevel(elapsed,p)}
 function noteOn(midi,p){
  ctx.resume();noteOff(midi);const now=ctx.currentTime,freq=440*Math.pow(2,(midi-69)/12),{ops,edges,mode}=fmOperators(p),nodes=ops.map(o=>{const osc=ctx.createOscillator(),env=ctx.createGain(),ampMod=ctx.createGain(),out=ctx.createGain();osc.type=o.wave;osc.frequency.value=freq*o.ratio;env.gain.value=o.level;osc.connect(env);env.connect(ampMod);ampMod.gain.value=1;out.gain.value=o.output;env.connect(out);return{osc,env,ampMod,out,output:o.output,operatorEnv:o.envelope}}),amp=ctx.createGain(),filter=ctx.createBiquadFilter(),lfo=ctx.createOscillator(),lfoGain=ctx.createGain();
  for(let i=0;i<nodes.length;i++){const node=nodes[i];if(node.operatorEnv){const a=node.operatorEnv.attack,d=node.operatorEnv.decay;node.env.gain.setValueAtTime(.0001,now);node.env.gain.linearRampToValueAtTime(node.operatorEnv.sustain>0?node.env.gain.value:1,now+a);node.env.gain.linearRampToValueAtTime(node.operatorEnv.sustain,now+a+d)}}
  for(const edge of edges){const depth=ctx.createGain();depth.gain.value=edge.index*(edge.type==="fm"?freq:1);nodes[edge.from].env.connect(depth);if(edge.type==="am"){depth.connect(nodes[edge.to].ampMod.gain);nodes[edge.to].ampMod.gain.setValueAtTime(1,now)}else depth.connect(nodes[edge.to].osc.frequency)}
  for(const node of nodes)if(node.output>0)node.out.connect(filter);
  lfo.frequency.value=p.lfo_rate||5;lfoGain.gain.value=p.lfo_depth||0;lfo.connect(lfoGain);for(const node of nodes)lfoGain.connect(node.osc.detune);
  filter.type="lowpass";filter.frequency.value=clamp(p.filter_hz||18000,40,ctx.sampleRate*.45);filter.Q.value=.7;filter.connect(amp);amp.connect(master);
  amp.gain.setValueAtTime(.0001,now);amp.gain.linearRampToValueAtTime(1,now+Math.max(.001,p.adsr.attack));amp.gain.linearRampToValueAtTime(clamp(p.adsr.sustain,0,1),now+Math.max(.001,p.adsr.attack)+Math.max(.001,p.adsr.decay));
  const v={amp,nodes,lfo,release:Math.max(.005,p.adsr.release),startedAt:now,p,stopSources(){for(const node of nodes)node.osc.stop();lfo.stop()}};pool.begin(midi,v);nodes[0].osc.addEventListener("ended",()=>pool.ended(v),{once:true});for(const node of nodes)node.osc.start(now);lfo.start(now)
 }
 function noteOff(midi){pool.release(midi,v=>{const now=ctx.currentTime,elapsed=Math.max(0,now-v.startedAt),level=envelopeAt(elapsed,v.p.adsr);v.amp.gain.cancelScheduledValues(now);v.amp.gain.setValueAtTime(level,now);v.amp.gain.linearRampToValueAtTime(.0001,now+v.release);for(const node of v.nodes){if(node.operatorEnv){const env=node.operatorEnv,opLevel=envelopeReleaseLevel(elapsed,env);node.env.gain.cancelScheduledValues(now);node.env.gain.setValueAtTime(node.env.gain.value,now);node.env.gain.linearRampToValueAtTime(.0001,now+env.release)} }const stop=now+Math.max(v.release,...v.nodes.map(x=>x.operatorEnv?.release||0))+.015;for(const node of v.nodes)node.osc.stop(stop);v.lfo.stop(stop)})}
 function stopAll(){for(const v of [...pool.all])pool.hardStop(v)}
 return{noteOn,noteOff,stopAll,setVolume(v){master.gain.setTargetAtTime(clamp(v,0,1),ctx.currentTime,.025)},get activeVoices(){return pool.all.size},maxVoices:pool.limit};
}
export function renderTask(task,catalog){if(task.schema_version!=="1.0"||!task.task_id||!task.description)throw Error("Некорректное задание.");const templates=Object.fromEntries(catalog.templates.map(t=>[t.id,t])),t=templates[task.template_id];if(!t)throw Error("Шаблон не найден.");if(t.status!=="enabled")throw Error("Шаблон не активен.");if(!t.operations.includes(task.operation)||!t.environments?.includes(task.environment)||!t.playback?.includes(task.playback))throw Error("Параметры операции не поддерживаются.");const sr=task.output.sample_rate,seed=task.seed??1;let mono;if(task.operation==="render_asset"&&t.id==="footstep_wet_asphalt_v1")mono=step(sr,seed,t.recipe,task.environment);else if(task.operation==="render_group"&&t.id==="human_running_wet_asphalt_v1"){const child=templates[t.recipe.step_template];if(!child||child.status!=="enabled")throw Error("Дочерний шаблон не активен.");mono=group(sr,seed,t,child,task.environment)}else if(task.operation==="render_asset"&&t.id==="fm_synth_voice_v1")mono=renderFmNote(task.note_midi??57,t.recipe.presets[0],sr,2.4);else if(task.operation==="render_asset"&&t.id==="guitar_pluck_v1"){const p=t.recipe.presets.find(x=>x.id===task.preset_id);if(!p)throw Error("Пресет гитары не найден.");mono=renderGuitarNote(task.note_midi??57,p,sr,t.recipe.duration_seconds,seed)}else if(task.operation==="render_asset"&&t.id==="flute_family_v1"){const p=t.recipe.presets.find(x=>x.id===task.preset_id);if(!p)throw Error("Пресет флейты не найден.");mono=renderFluteNote(task.note_midi??57,p,sr,t.recipe.duration_seconds,seed)}else throw Error("Для шаблона нет реализации DSP. Заглушка запрещена.");return{mono,sampleRate:sr,channels:task.output.channels,bitDepth:task.output.subtype==="PCM_24"?24:16,template:t}}
export function encodeWav(mono,sr,channels,bits){const frames=mono.length,dataBytes=frames*channels*(bits/8),buffer=new ArrayBuffer(44+dataBytes),v=new DataView(buffer),str=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};str(0,"RIFF");v.setUint32(4,36+dataBytes,true);str(8,"WAVE");str(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,channels,true);v.setUint32(24,sr,true);v.setUint32(28,sr*channels*bits/8,true);v.setUint16(32,channels*bits/8,true);v.setUint16(34,bits,true);str(36,"data");v.setUint32(40,dataBytes,true);let o=44;for(let i=0;i<frames;i++)for(let c=0;c<channels;c++){const s=clamp(mono[i],-1,1);if(bits===16){v.setInt16(o,Math.round(s*32767),true);o+=2}else{let q=Math.round(s*8388607);if(q<0)q+=16777216;v.setUint8(o,q&255);v.setUint8(o+1,(q>>8)&255);v.setUint8(o+2,(q>>16)&255);o+=3}}return new Blob([buffer],{type:"audio/wav"})}
export function technicalReport(a,task){let peak=0;for(const x of a.mono)peak=Math.max(peak,Math.abs(x));return{task_id:task.task_id,status:"rendered_pending_review",engine:"SoundForge Browser DSP 1.1.0",execution:"local_browser_no_server",template_id:a.template.id,description:task.description,environment:task.environment,playback:task.playback,audio:{sample_rate:a.sampleRate,channels:a.channels,bit_depth:a.bitDepth,frames:a.mono.length,duration_seconds:Number((a.mono.length/a.sampleRate).toFixed(6))},peak_dbfs:Number((20*Math.log10(Math.max(1e-9,peak))).toFixed(3)),listening_status:"pending_listening",notice:"Технический экспорт выполнен локально. Перцептивное сходство не подтверждено; требуется прослушивание."}}

export function renderFluteNote(midi,p,sr=48000,duration=5.2,seed=1){
 const n=Math.ceil(sr*duration),out=new Float32Array(n),freq=440*Math.pow(2,(midi-69)/12),random=rng(seed+(midi+11)*65537);
 let phase=0,noiseLp=0,peak=0;const vibrato=p.vibrato??.0025,rate=p.vibrato_rate??5.1,breath=p.breath??.018,chiff=p.chiff??.025,h2=p.harmonic2??.08,h3=p.harmonic3??.025,h4=p.harmonic4??.008,release=p.release??.32;
 for(let i=0;i<n;i++){const t=i/sr,attack=Math.min(1,t/Math.max(.018,p.attack??.075)),tail=Math.min(1,Math.max(0,(duration-t)/release)),vib=t<.22?0:Math.sin(2*Math.PI*rate*(t-.22))*vibrato,inst=freq*(1+vib),dt=2*Math.PI*inst/sr;phase+=dt;
  const fundamental=Math.sin(phase),harmonics=h2*Math.sin(2*phase)+h3*Math.sin(3*phase)+h4*Math.sin(4*phase),white=random(),cut=white-noiseLp;noiseLp+=.12*(white-noiseLp);
  const breathNoise=(cut*.65+noiseLp*.18)*breath*(.45+.55*Math.min(1,t/.12)),attackNoise=t<.055?random()*chiff*(1-t/.055):0;
  const tremolo=1+(p.breath_pulse??.008)*Math.sin(2*Math.PI*2.1*t),sample=(fundamental+harmonics+breathNoise+attackNoise)*attack*tail*tremolo;
  out[i]=sample;peak=Math.max(peak,Math.abs(sample));
 }
 const gain=.78/Math.max(.0001,peak);for(let i=0;i<n;i++)out[i]*=gain;return out
}
export function createLiveFluteSynth(){
 const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error("Web Audio API не поддерживается этим браузером");
 const ctx=new C(),master=ctx.createGain(),pool=createVoicePool(16);master.gain.value=.72;master.connect(ctx.destination);
 function noteOn(midi,p){ctx.resume();noteOff(midi);const samples=renderFluteNote(midi,p,ctx.sampleRate,5.5,midi+191),buffer=ctx.createBuffer(1,samples.length,ctx.sampleRate);buffer.copyToChannel(samples,0);const src=ctx.createBufferSource(),amp=ctx.createGain(),now=ctx.currentTime;src.buffer=buffer;src.connect(amp);amp.connect(master);amp.gain.setValueAtTime(.0001,now);amp.gain.linearRampToValueAtTime(.9,now+.025);const v={src,amp,release:p.release??.32,startedAt:now,stopSources(){src.stop()}};pool.begin(midi,v);src.addEventListener("ended",()=>pool.ended(v),{once:true});src.start(now)}
 function noteOff(midi){pool.release(midi,v=>{const now=ctx.currentTime;v.amp.gain.cancelScheduledValues(now);v.amp.gain.setTargetAtTime(.0001,now,Math.max(.018,v.release/4));v.src.stop(now+Math.max(.1,v.release))})}
 function stopAll(){for(const v of [...pool.all])pool.hardStop(v)}
 return{noteOn,noteOff,stopAll,setVolume(v){master.gain.setTargetAtTime(clamp(v,0,1),ctx.currentTime,.025)},get activeVoices(){return pool.all.size},maxVoices:pool.limit}
}