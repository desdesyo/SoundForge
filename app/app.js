import{encodeWav,technicalReport,createLiveSynth,renderFmNote,createLiveGuitarSynth,renderGuitarNote,createLiveFluteSynth,renderFluteNote}from"./engine.js";
import{renderReferenceBeatProject,renderDrillProject,renderGuitarHookBeat}from"./drill.js?v=guitar-hook-drill-1-20261210";

const $=id=>document.getElementById(id);
let catalog=null,fmSynth=null,guitarSynth=null,fluteSynth=null,active=new Map(),octave=3,selectedMidi=57,lastBlobUrl=null,drillContext=null,drillSource=null,drillMasterBuffer=null,drillStartedAt=0,drillOffset=0,drillPlaying=false,drillBufferVariant=null;
const keys=[{n:0,k:"C",black:false},{n:1,k:"C♯",black:true},{n:2,k:"D",black:false},{n:3,k:"D♯",black:true},{n:4,k:"E",black:false},{n:5,k:"F",black:false},{n:6,k:"F♯",black:true},{n:7,k:"G",black:false},{n:8,k:"G♯",black:true},{n:9,k:"A",black:false},{n:10,k:"A♯",black:true},{n:11,k:"B",black:false},{n:12,k:"C",black:false}];
const state=s=>{$("engineState").textContent=s};
function midiName(m){return keys[m%12].k.replace("♯","#")+(Math.floor(m/12)-1)}
function selectedTemplate(){return catalog.templates.find(t=>t.status==="enabled"&&t.recipe?.presets?.some(p=>p.id===$("tone").value))}
function selectedPreset(){return selectedTemplate().recipe.presets.find(p=>p.id===$("tone").value)}
function synthFor(p){return p.id.startsWith("gtr_")?guitarSynth:p.id.startsWith("fl_")?fluteSynth:fmSynth}
function renderKeys(){
 const root=$("keyboard");root.innerHTML="";
 for(const key of keys){
  const midi=(octave+1)*12+key.n,b=document.createElement("button");
  b.className="key "+(key.black?"black black-"+key.n:"white")+(key.n===12?" octave-end":"");b.type="button";b.dataset.note=midi;b.setAttribute("aria-label",midiName(midi));b.innerHTML=key.black?"":'<span>'+key.k+'</span>';
  const down=e=>{e.preventDefault();if(active.has(midi))return;b.setPointerCapture?.(e.pointerId);const p=selectedPreset(),voice=synthFor(p);active.set(midi,voice);selectedMidi=midi;b.classList.add("pressed");voice.noteOn(midi,p)};
  const up=e=>{e.preventDefault();if(!active.has(midi))return;const voice=active.get(midi);active.delete(midi);b.classList.remove("pressed");voice.noteOff(midi)};
  b.addEventListener("pointerdown",down);b.addEventListener("pointerup",up);b.addEventListener("pointercancel",up);b.addEventListener("lostpointercapture",up);b.addEventListener("contextmenu",e=>e.preventDefault());root.append(b);
 }
}
async function boot(){
 try{
  const r=await fetch("../templates/catalog.json",{cache:"no-store"});if(!r.ok)throw Error("Не удалось загрузить каталог");catalog=await r.json();
  const fm=catalog.templates.find(t=>t.id==="fm_synth_voice_v1"&&t.status==="enabled"),guitar=catalog.templates.find(t=>t.id==="guitar_pluck_v1"&&t.status==="enabled"),flutes=catalog.templates.find(t=>t.id==="flute_family_v1"&&t.status==="enabled");
  if(!fm||!guitar||!flutes)throw Error("Не все семейства инструментов активированы");
  const families=[{id:"fm_synth_voice_v1",label:"Синтезаторы",template:fm},{id:"guitar_pluck_v1",label:"Гитары",template:guitar},{id:"flute_family_v1",label:"Флейты",template:flutes}];
  const category=$("category");for(const family of families){const o=document.createElement("option");o.value=family.id;o.textContent=family.label;category.append(o)}
  function fillTones(){const family=families.find(x=>x.id===category.value)||families[0];$("tone").replaceChildren();for(const p of family.template.recipe.presets){const o=document.createElement("option");o.value=p.id;o.textContent=p.name;$("tone").append(o)}$("toneDescription").textContent=selectedPreset().description}
  category.value=families[0].id;fillTones();category.addEventListener("change",()=>{releaseAll();fillTones()});
  fmSynth=createLiveSynth();guitarSynth=createLiveGuitarSynth();fluteSynth=createLiveFluteSynth();renderKeys();$("octave").value=String(octave);
  $("tone").addEventListener("change",()=>{$("toneDescription").textContent=selectedPreset().description});
  $("toneDescription").textContent=selectedPreset().description;
  $("octave").addEventListener("change",()=>{octave=Number($("octave").value);releaseAll();renderKeys()});
  $("volume").addEventListener("input",()=>{const v=Number($("volume").value);fmSynth.setVolume(v/100);guitarSynth.setVolume(v/100);fluteSynth.setVolume(v/100);document.querySelector(".vol-value").textContent=v+"%"});
  $("stop").addEventListener("click",releaseAll);$("export").addEventListener("click",exportNote);$("drillExport").addEventListener("click",exportDrill);$("drillPlay").addEventListener("click",playDrill);$("drillStop").addEventListener("click",stopDrill);$("beatVariant").addEventListener("change",()=>{stopDrill();drillMasterBuffer=null;drillBufferVariant=null;const v=$("beatVariant").value,isDrill=v==="uk-drill";$("drillStatus").textContent=isDrill?"Выбран UK Drill Canon v1 · 142 BPM · обязательные жанровые правила включены":v==="v3.0"?"Выбрана v3.0 · Glass Arcade · Original UK Garage":v==="v2.0"?"Выбрана v2.0 · Dance Groove · Defined Bass":"Выбрана версия Night Drive Melodic Rap";document.querySelector(".drill-head h2").textContent=isDrill?"UK Drill · Canon v1 · 142 BPM":v==="v3.0"?"Glass Arcade · UK Garage · v3.0 · 132 BPM":"Night Drive · Melodic Rap";document.querySelector(".drill-mark").innerHTML=isDrill?"142<br><small>BPM</small>":v==="v3.0"?"132<br><small>BPM</small>":"104<br><small>BPM</small>";document.querySelector(".drill-note").textContent=isDrill?"UK Drill Canon v1 · half-time · sliding 808 · broken hats · 48 кГц / 24-bit PCM":v==="v3.0"?"Original UK Garage · 48 кГц / 24-bit PCM · мастер, stems и отдельные звуки для FL Studio":"Night Drive Melodic Rap · 48 кГц / 24-bit PCM"});
  $("playDemo").addEventListener("click",()=>{const midi=selectedMidi,p=selectedPreset(),voice=synthFor(p);voice.noteOn(midi,p);setTimeout(()=>voice.noteOff(midi),1400)});
  state("Готов · звук создаётся на устройстве");
 }catch(e){state("Ошибка запуска: "+e.message);$("toneDescription").textContent="Не удалось загрузить звуковой движок."}
}
function releaseAll(){for(const [m,voice] of active)voice.noteOff(m);active.clear();document.querySelectorAll(".key.pressed").forEach(k=>k.classList.remove("pressed"))}
async function exportNote(){
 const b=$("export");b.disabled=true;b.textContent="Создаю WAV…";
 try{
  releaseAll();const p=selectedPreset(),t=selectedTemplate(),midi=selectedMidi,isGuitar=t.id==="guitar_pluck_v1";
  const isFlute=t.id==="flute_family_v1";const task={schema_version:"1.0",task_id:"sf-"+(isGuitar?"guitar":isFlute?"flute":"fm")+"-"+Date.now().toString(36),operation:"render_asset",template_id:t.id,preset_id:p.id,note_midi:midi,description:p.name+" · нота "+midiName(midi),seed:1,environment:"dry_outdoor",playback:"one_shot",output:{sample_rate:48000,channels:2,subtype:"PCM_24"}};
  const mono=isGuitar?renderGuitarNote(midi,p,48000,t.recipe.duration_seconds,task.seed):isFlute?renderFluteNote(midi,p,48000,t.recipe.duration_seconds,task.seed):renderFmNote(midi,p,48000,2.4);
  const audio={mono,sampleRate:48000,channels:2,bitDepth:24,template:{id:t.id}},blob=encodeWav(mono,48000,2,24),report=technicalReport(audio,task);
  if(lastBlobUrl)URL.revokeObjectURL(lastBlobUrl);lastBlobUrl=URL.createObjectURL(blob);
  const a=document.createElement("a");a.href=lastBlobUrl;a.download=task.task_id+".wav";a.click();
  $("exportStatus").textContent="WAV готов · "+midiName(midi)+" · "+report.audio.duration_seconds+" сек · 48 кГц · 24-bit. Качество тембра оценивается на слух.";state("Файл создан локально");
 }catch(e){$("exportStatus").textContent="Не удалось создать файл: "+e.message;state("Ошибка экспорта")}
 finally{b.disabled=false;b.textContent="Скачать ноту WAV"}
}
document.addEventListener("visibilitychange",()=>{if(document.hidden){releaseAll();stopDrill()}});
boot();

function buildDrillBuffer(result){
 const sampleRate=Number(result?.manifest?.sample_rate),frames=result?.masterAudio?.length/2;
 if(!Number.isInteger(sampleRate)||sampleRate<3000||sampleRate>768000)throw Error("Некорректная частота аудио: "+sampleRate);
 if(!Number.isInteger(frames)||frames<1||result.masterAudio.length%2!==0)throw Error("Некорректная длина стереобуфера");
 const ctx=drillContext,buffer=ctx.createBuffer(2,frames,sampleRate),left=buffer.getChannelData(0),right=buffer.getChannelData(1);
 for(let i=0;i<frames;i++){left[i]=result.masterAudio[i*2];right[i]=result.masterAudio[i*2+1]}
 return buffer;
}
async function ensureDrillAudio(){
 const variant=$("beatVariant").value;
 if(drillMasterBuffer&&drillBufferVariant===variant)return;
 const play=$("drillPlay");play.disabled=true;play.textContent="Готовлю…";
 $("drillStatus").textContent="Синтезирую бит для прослушивания…";
 await new Promise(resolve=>setTimeout(resolve,30));
 const isDrill=variant==="uk-drill",isGuitarHook=variant==="guitar-hook";const template=isGuitarHook?null:catalog.templates.find(t=>t.id===(isDrill?"drill_beat_v1":variant==="v3.0"?"uk_garage_glass_arcade_v1":"melodic_rap_reference_v1")&&t.status==="enabled");if(!isGuitarHook&&!template)throw Error("Шаблон выбранного бита не активирован");
 const task={schema_version:"1.0",task_id:"sf-original-beat-preview-"+variant+"-"+Date.now().toString(36),operation:"preview",template_id:variant==="v3.0"?"uk_garage_glass_arcade_v1":"melodic_rap_reference_v1",instrument_variant:variant==="v3.0"?"warm_analog_pluck":variant==="v2.0"||variant==="v1.9"||variant==="v2.0"||variant==="v1.9"||variant==="v1.8"||variant==="v1.7"||variant==="v1.6"||variant==="v1.5"||variant==="v1.4"?"expressive_electric_guitar":variant==="v1.3"?"modern_electric_guitar":variant==="v1.2"?"warm_analog_pluck":"original",release_version:variant==="v3.0"?"3.0":variant==="v2.0"?"2.0":variant==="v1.9"?"1.9":variant==="v1.8"?"1.8":variant==="v1.7"?"1.7":variant==="v1.6"?"1.6":variant==="v1.5"?"1.5":variant==="v1.4"?"1.4":undefined,seed:variant==="v3.0"?731942:912604,output:{sample_rate:48000,channels:2,subtype:"PCM_24"}};
 const result=isGuitarHook?renderGuitarHookBeat(781042,{operation:"preview"}):isDrill?renderDrillProject(template,142042,{operation:"preview",template_id:"drill_beat_v1",seed:142042}):renderReferenceBeatProject(template,task.seed,task);
 drillMasterBuffer=buildDrillBuffer(result);drillBufferVariant=variant;
 $("drillStatus").textContent="Готово к прослушиванию · "+result.manifest.project+" · ведущий инструмент: "+(result.manifest.lead_instrument||result.manifest.lead)+" · "+result.manifest.duration_seconds+" сек.";
}
async function playDrill(){
 const b=$("drillPlay");
 try{
  if(drillPlaying){
   drillOffset=Math.min(drillMasterBuffer.duration,drillOffset+(drillContext.currentTime-drillStartedAt));
   drillSource?.stop();drillSource=null;drillPlaying=false;b.textContent="▶ Продолжить";state("Пауза · Melodic Rap");return;
  }
  if(!drillContext){const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)throw Error("Браузер не поддерживает Web Audio");drillContext=new Ctx({sampleRate:48000})}
  await drillContext.resume();await ensureDrillAudio();
  if(drillOffset>=drillMasterBuffer.duration)drillOffset=0;
  drillSource=drillContext.createBufferSource();drillSource.buffer=drillMasterBuffer;drillSource.connect(drillContext.destination);
  drillStartedAt=drillContext.currentTime;drillPlaying=true;b.textContent="Ⅱ Пауза";
  drillSource.onended=()=>{if(drillPlaying){drillPlaying=false;drillOffset=0;drillSource=null;b.textContent="▶ Прослушать";state("Готов · Melodic Rap")}};
  drillSource.start(0,drillOffset);state($("beatVariant").value==="guitar-hook"?"Играет · Guitar Hook Drill 140 BPM":$("beatVariant").value==="uk-drill"?"Играет · UK Drill Canon 142 BPM":$("beatVariant").value==="v3.0"?"Играет · Glass Arcade UK Garage 132 BPM":"Играет · Melodic Rap "+($("beatVariant").value==="v2.0"?"112":"104")+" BPM");
 }catch(e){$("drillStatus").textContent="Не удалось воспроизвести: "+e.message;state("Ошибка воспроизведения")}
 finally{b.disabled=false;if(!drillPlaying&&b.textContent==="Готовлю…")b.textContent="▶ Прослушать"}
}
function stopDrill(){
 if(drillSource){drillSource.onended=null;try{drillSource.stop()}catch{}drillSource=null}
 drillPlaying=false;drillOffset=0;$("drillPlay").textContent="▶ Прослушать";state("Остановлено · Melodic Rap");
}
async function exportDrill(){
 const b=$("drillExport"),status=$("drillStatus");b.disabled=true;b.textContent="Создаю проект…";status.textContent="Синтезирую выбранную композицию…";
 try{
  releaseAll();await new Promise(resolve=>setTimeout(resolve,60));
  const variant=$("beatVariant").value,isDrill=variant==="uk-drill";const template=catalog.templates.find(t=>t.id===(isDrill?"drill_beat_v1":variant==="v3.0"?"uk_garage_glass_arcade_v1":"melodic_rap_reference_v1")&&t.status==="enabled");if(!template)throw Error("Шаблон выбранного бита не активирован");
  const instrument_variant=variant==="v3.0"?"warm_analog_pluck":variant==="v2.0"||variant==="v1.9"||variant==="v1.8"||variant==="v1.7"||variant==="v1.6"||variant==="v1.5"||variant==="v1.4"?"expressive_electric_guitar":variant==="v1.3"?"modern_electric_guitar":variant==="v1.2"?"warm_analog_pluck":"original";const task=isDrill?{schema_version:"1.0",task_id:"sf-uk-drill-canon-"+Date.now().toString(36),operation:"render_group",template_id:"drill_beat_v1",seed:142042,description:"UK Drill Canon v1 · 142 BPM · mandatory regional production profile",environment:"none",playback:"sequence",output:{sample_rate:48000,channels:2,subtype:"PCM_24"}}:{schema_version:"1.0",task_id:"sf-melodic-rap-104-"+variant+"-"+Date.now().toString(36),operation:"render_group",template_id:variant==="v3.0"?"uk_garage_glass_arcade_v1":"melodic_rap_reference_v1",instrument_variant,release_version:variant==="v3.0"?"3.0":variant==="v2.0"?"2.0":variant==="v1.9"?"1.9":variant==="v1.8"?"1.8":variant==="v1.7"?"1.7":variant==="v1.6"?"1.6":variant==="v1.5"?"1.5":variant==="v1.4"?"1.4":undefined,description:variant==="v3.0"?"Glass Arcade v3.0: original 132 BPM UK garage / 2-step in F-sharp minor; new F#m9-Dmaj7-Aadd9-E6 progression, shuffled broken-beat drums, syncopated sub bass and glass FM mallet motif. Explicitly no reused Night Drive melody, bassline, drum grid, progression, or arrangement.":variant==="v2.0"?"Night Drive Melodic Rap v2.0: 112 BPM dance groove, four-on-the-floor kick, defined offbeat mono bass, isolated clean guitar phrases with no vibrato/delay/reverb; preserve D-major harmony and overall song sections.":variant==="v1.9"?"Night Drive Melodic Rap v1.9: guitar slightly recessed, lower level, reduced delay/reverb overlap and smoother 4.8-second sustain; all v1.8 melody and v1.1 foundation preserved.":variant==="v1.8"?"Night Drive Melodic Rap v1.8: same v1.7 arrangement with subtle metallic string partials and a natural 6.2-second guitar release; restrained 2.8-second reverb; preserve v1.1 harmony, bass and drums.":variant==="v1.7"?"Night Drive Melodic Rap v1.7: balanced guitar arrangement with a sparse intro, varied three-note contours including 3-1-2, no tail tremolo, controlled release and restrained reverb; piano remains background; preserve v1.1 harmony, bass and drums.":variant==="v1.6"?"Night Drive Melodic Rap v1.6: restrained electric-guitar arrangement, sparse intro, memorable three-note 3-1-2 hook variations, controlled release and softer reverb; piano remains background; preserve v1.1 harmony, bass and drums.":variant==="v1.5"?"Night Drive Melodic Rap v1.5: expressive electric-guitar motif with varied melodic runs, four hook variations, long natural note release, spacious stereo feedback reverb and ping-pong delay; piano remains background; preserve v1.1 harmony, bass and drums.":variant==="v1.4"?"Night Drive Melodic Rap v1.4: expressive driven electric guitar with sustained singing notes, expressive pitch bends, vocal vibrato, amp/cabinet tone, stereo delay and reverb; guitar carries the emotional hook while piano stays in the background; preserve approved v1.1 harmony, bass and drum foundation.":variant==="v1.3"?"Night Drive Melodic Rap v1.3: modern clean electric guitar hook with picked attack, harmonic string body, mild amp saturation, cabinet filtering and subtle vibrato; retain soft piano chords in the background; preserve approved v1.1 harmony, bass, drums, arrangement and vocal space.":variant==="v1.2"?"Night Drive Melodic Rap v1.2: warm rounded analog pluck variant.":"Night Drive Melodic Rap v1.1 original approved version.",seed:variant==="v3.0"?731942:912604,environment:"none",playback:"sequence",output:{sample_rate:48000,channels:2,subtype:"PCM_24"}};
  const result=isGuitarHook?renderGuitarHookBeat(781042,{operation:"render_group"}):isDrill?renderDrillProject(template,task.seed,task):renderReferenceBeatProject(template,task.seed,task);
  if(!drillContext){const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)throw Error("Браузер не поддерживает Web Audio");drillContext=new Ctx({sampleRate:48000})}if(!drillMasterBuffer||drillBufferVariant!==variant){drillMasterBuffer=buildDrillBuffer(result);drillBufferVariant=variant}
  const zipBlob=new Blob([result.data],{type:"application/zip"}),url=URL.createObjectURL(zipBlob),a=document.createElement("a");a.href=url;a.download=variant==="guitar-hook"?"SoundForge_Guitar_Hook_Drill_140_BPM_Original.zip":variant==="uk-drill"?"SoundForge_UK_Drill_Canon_v1.zip":variant==="v3.0"?"SoundForge_Glass_Arcade_UK_Garage_v3_0_Original.zip":variant==="v2.0"?"SoundForge_Night_Drive_Melodic_Rap_v2_0_Dance_Defined_Bass.zip":variant==="v1.9"?"SoundForge_Night_Drive_Melodic_Rap_v1_9_Recessed_Guitar_Mix.zip":variant==="v1.8"?"SoundForge_Night_Drive_Melodic_Rap_v1_8_Metallic_Long_Sustain.zip":variant==="v1.7"?"SoundForge_Night_Drive_Melodic_Rap_v1_7_Balanced_Guitar_Contours.zip":variant==="v1.6"?"SoundForge_Night_Drive_Melodic_Rap_v1_6_Restrained_Guitar_Hook.zip":variant==="v1.3"?"SoundForge_Night_Drive_Melodic_Rap_v1_3_Modern_Electric_Guitar.zip":variant==="v1.2"?"SoundForge_Night_Drive_Melodic_Rap_v1_2_Warm_Analog_Pluck.zip":"SoundForge_Night_Drive_Melodic_Rap_v1_1_Original.zip";a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
  status.textContent="Готово: "+result.manifest.project+" · "+(result.manifest.lead_instrument||result.manifest.lead)+" · "+result.manifest.duration_seconds+" сек · "+result.files.length+" файлов в ZIP (мастер, stems, исходные звуки, проект и отчёт). 48 кГц / 24-bit. Оценка звучания — после прослушивания.";
  $("drillStatus").textContent=isDrill?"UK Drill Canon v1 создан · 142 BPM · техническая проверка пройдена, жанровая оценка ожидает прослушивания.":"Готова "+result.manifest.version+" · "+result.manifest.lead_instrument+" · можно прослушать или скачать.";
  state(isGuitarHook?"Guitar Hook Drill создан локально":isDrill?"UK Drill-проект создан локально":"Melodic Rap-проект создан локально");
 }catch(e){status.textContent="Ошибка генерации: "+e.message;state("Ошибка экспорта Melodic Rap")}
 finally{b.disabled=false;b.textContent="Скачать бит + все звуки ↓"}
}


// Sequencer v2 UI.
import{createSequencerProject,renderStepProject,encodeStepWav,exportMidi,importMidi,encodeProjectJson,encodeStemsZip,validateSequencerProject,TRACKS}from"./sequencer.js?v=sequencer-v2-20261210";
let seqProject=createSequencerProject(),seqSectionIndex=0,seqContext=null,seqSource=null;
const seqCurrent=()=>seqProject.sections[seqSectionIndex],seqStatus=s=>$("seqStatus").textContent=s;
function seqDownload(blob,name){const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000)}
function seqSaveLocal(){try{localStorage.setItem("soundforge-sequencer-v2",JSON.stringify(seqProject))}catch(e){seqStatus("Автосохранение недоступно: "+e.message)}}
function seqDrawPiano(){const root=$("seqPianoRoll"),sec=seqCurrent(),id=$("seqNoteTrack").value;root.replaceChildren();const ev=sec.notes[id]||[];for(let n=84;n>=36;n--){const row=document.createElement("div");row.className="piano-row";const label=document.createElement("span");label.className="piano-key";label.textContent=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"][n%12]+(Math.floor(n/12)-1);const cells=document.createElement("div");cells.className="piano-cells";for(let st=0;st<16;st++){const b=document.createElement("button"),x=ev.find(q=>(q.bar||0)===0&&q.note===n&&st>=q.step&&st<q.step+q.duration),isStart=x&&x.step===st;b.className="piano-cell"+(isStart?" note-on":x?" note-tail":"")+(n%12===0?" c-row":"");b.title="MIDI "+n+" · шаг "+(st+1);b.onclick=()=>{sec.notes[id]??=[];const list=sec.notes[id],i=list.findIndex(q=>(q.bar||0)===0&&q.note===n&&st>=q.step&&st<q.step+q.duration);if(i>=0)list.splice(i,1);else list.push({bar:0,step:st,note:n,duration:+$("seqNoteDuration").value,velocity:+$("seqVelocity").value});seqDrawPiano();seqSaveLocal()};cells.append(b)}row.append(label,cells);root.append(row)}}
function seqDrawAutomation(){const p=seqCurrent().automation[$("seqAutoTrack").value]||[];$("seqAutoPoints").textContent=p.length?p.sort((a,b)=>a.step-b.step).map(x=>"Шаг "+(x.step+1)+": "+Math.round(x.value*100)+"%").join(" · "):"Нет точек автоматизации"}
function seqRenderAll(){const sec=seqCurrent(),grid=$("seqGrid");$("seqBpm").value=seqProject.bpm;$("seqSectionSelect").replaceChildren();seqProject.sections.forEach((s,i)=>{const o=document.createElement("option");o.value=i;o.textContent=(i+1)+". "+s.name+" ("+s.bars+" такт.)";$("seqSectionSelect").append(o)});$("seqSectionSelect").value=seqSectionIndex;$("seqSectionName").value=sec.name;$("seqSectionBars").value=String(sec.bars);grid.replaceChildren();for(const t of TRACKS){const row=document.createElement("div");row.className="seq-row";const name=document.createElement("div");name.className="seq-name";name.textContent=t.name;const setting=seqProject.tracks.find(x=>x.id===t.id);const mute=document.createElement("button");mute.className="seq-mute"+(setting.mute?" muted":"");mute.textContent="M";mute.onclick=()=>{setting.mute=!setting.mute;mute.classList.toggle("muted",setting.mute);seqSaveLocal()};const level=document.createElement("input");level.type="range";level.min=0;level.max=150;level.value=Math.round(setting.gain*100);level.className="seq-level";level.oninput=()=>{setting.gain=+level.value/100;seqSaveLocal()};const cells=document.createElement("div");cells.className="seq-cells";for(let st=0;st<16;st++){const b=document.createElement("button");b.className="seq-step"+((sec.pattern[t.id]||[]).includes(st)?" on":"")+(st%4===0?" beat":"");b.onclick=()=>{sec.pattern[t.id]??=[];const a=sec.pattern[t.id],i=a.indexOf(st);if(i<0)a.push(st);else a.splice(i,1);a.sort((x,y)=>x-y);b.classList.toggle("on",i<0);seqSaveLocal()};cells.append(b)}row.append(name,mute,level,cells);grid.append(row)}$("seqTimeline").replaceChildren();seqProject.sections.forEach((s,i)=>{const b=document.createElement("button");b.className="seq-section"+(i===seqSectionIndex?" active":"");b.textContent=s.name+" · "+s.bars+" bars";b.onclick=()=>{seqSectionIndex=i;seqRenderAll()};$("seqTimeline").append(b)});seqDrawPiano();seqDrawAutomation();seqSaveLocal()}
function initSequencerV2(){if(!$("seqGrid")||!$("seqSectionSelect"))return;try{const s=localStorage.getItem("soundforge-sequencer-v2");if(s){const p=JSON.parse(s);validateSequencerProject(p);seqProject=p}}catch(e){seqStatus("Сохранённый проект не загружен: "+e.message)}
$("seqAddSection").onclick=()=>{if(seqProject.sections.length>=16||seqProject.sections.reduce((n,s)=>n+s.bars,0)+seqCurrent().bars>16)return seqStatus("Лимит аранжировки — 16 тактов");const n=seqProject.sections.length+1;seqProject.sections.push({...JSON.parse(JSON.stringify(seqCurrent())),id:"section-"+Date.now(),name:"Section "+n});seqSectionIndex=seqProject.sections.length-1;seqRenderAll()};
$("seqDeleteSection").onclick=()=>{if(seqProject.sections.length===1)return seqStatus("Нельзя удалить последнюю секцию");seqProject.sections.splice(seqSectionIndex,1);seqSectionIndex=Math.max(0,seqSectionIndex-1);seqRenderAll()};
$("seqSectionSelect").onchange=()=>{seqSectionIndex=+$("seqSectionSelect").value;seqRenderAll()};
$("seqSectionName").onchange=()=>{seqCurrent().name=$("seqSectionName").value||"Section";seqRenderAll()};
$("seqSectionBars").onchange=()=>{let old=seqCurrent().bars;seqCurrent().bars=+$("seqSectionBars").value;try{validateSequencerProject(seqProject);seqRenderAll()}catch(e){seqCurrent().bars=old;seqRenderAll();seqStatus(e.message)}};
$("seqBpm").onchange=()=>{seqProject.bpm=+$("seqBpm").value;try{validateSequencerProject(seqProject);seqSaveLocal()}catch(e){seqProject.bpm=142;seqRenderAll();seqStatus(e.message)}};
$("seqNoteTrack").onchange=seqDrawPiano;$("seqAutoTrack").onchange=seqDrawAutomation;
$("seqVelocity").oninput=()=>$("seqVelocityValue").textContent=$("seqVelocity").value;
$("seqVelocityApply").onclick=()=>{const id=$("seqVelocityTrack").value,st=+$("seqVelocityStep").value,v=+$("seqVelocity").value;seqCurrent().velocity[id]??={};seqCurrent().velocity[id][st]=v;for(const n of seqCurrent().notes[id]||[])if(n.step===st&&(n.bar||0)===0)n.velocity=v;for(const n of seqCurrent().hits[id]||[])if(n.step===st&&(n.bar||0)===0)n.velocity=v;seqSaveLocal();seqStatus("Velocity "+v+" применён к шагу "+(st+1))};
$("seqAutoAdd").onclick=()=>{const id=$("seqAutoTrack").value,st=+$("seqAutoStep").value,v=+$("seqAutoValue").value/100;seqCurrent().automation[id]??=[];const p=seqCurrent().automation[id],x=p.find(q=>q.step===st);if(x)x.value=v;else p.push({step:st,value:v});seqDrawAutomation();seqSaveLocal()};
$("seqSave").onclick=()=>{seqDownload(encodeProjectJson(seqProject),"soundforge-project.json");seqStatus("Проект сохранён в JSON")};
$("seqLoad").onchange=async e=>{try{const p=JSON.parse(await e.target.files[0].text());validateSequencerProject(p);seqProject=p;seqSectionIndex=0;seqRenderAll();seqStatus("Проект загружен")}catch(x){seqStatus("Ошибка JSON: "+x.message)}e.target.value=""};
$("seqMidiImport").onchange=async e=>{try{seqProject=await importMidi(e.target.files[0]);seqSectionIndex=0;seqRenderAll();seqStatus("MIDI импортирован · "+seqProject.bpm+" BPM")}catch(x){seqStatus("Ошибка MIDI: "+x.message)}e.target.value=""};
$("seqMidiExport").onclick=()=>seqDownload(exportMidi(seqProject),"soundforge-project.mid");
$("seqStems").onclick=async()=>{try{seqDownload(await encodeStemsZip(renderStepProject(seqProject)),"soundforge-stems.zip");seqStatus("Экспортированы 8 отдельных WAV-дорожек")}catch(e){seqStatus("Stems: "+e.message)}};
$("seqPlay").onclick=async()=>{try{seqStop();const r=renderStepProject(seqProject);if(!seqContext){const C=window.AudioContext||window.webkitAudioContext;seqContext=new C({sampleRate:r.sampleRate})}await seqContext.resume();const b=seqContext.createBuffer(2,r.left.length,r.sampleRate);b.copyToChannel(r.left,0);b.copyToChannel(r.right,1);seqSource=seqContext.createBufferSource();seqSource.buffer=b;seqSource.connect(seqContext.destination);seqSource.onended=()=>{seqSource=null;$("seqPlay").textContent="▶ Слушать аранжировку"};seqSource.start();$("seqPlay").textContent="Играет…";seqStatus("Аранжировка · "+r.bpm+" BPM · "+r.bars+" тактов")}catch(e){seqStatus("Ошибка: "+e.message)}};
$("seqStop").onclick=seqStop;$("seqExport").onclick=()=>{try{seqStop();const r=renderStepProject(seqProject);seqDownload(encodeStepWav(r),"soundforge-master-"+r.bpm+"bpm.wav");seqStatus("Master WAV · "+r.duration_seconds.toFixed(2)+" сек · PCM24")}catch(e){seqStatus(e.message)}};
$("seqRenderSection").onclick=()=>{const r=renderStepProject({...seqProject,sections:[seqCurrent()]});seqDownload(encodeStepWav(r),"soundforge-section.wav")};seqRenderAll()}
function seqStop(){if(seqSource){seqSource.onended=null;try{seqSource.stop()}catch{}seqSource=null}if($("seqPlay"))$("seqPlay").textContent="▶ Слушать аранжировку"}
initSequencerV2();
