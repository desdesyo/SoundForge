import{encodeWav,technicalReport,createLiveSynth,renderFmNote,createLiveGuitarSynth,renderGuitarNote,createLiveFluteSynth,renderFluteNote}from"./engine.js";
import{renderIntelligentTrack,renderMelodySample}from"./composition-intelligence.js?v=instrument-release-v1";
import{loadSampleBank,SAMPLE_LICENSES}from"./sample-library.js?v=recorded-samples-v2";
import{masterStereo,analyzeMaster}from"./mastering.js?v=guitar-hook-v2-3";

const $=id=>document.getElementById(id);
let catalog=null,fmSynth=null,guitarSynth=null,fluteSynth=null,active=new Map(),octave=3,selectedMidi=57,lastBlobUrl=null,drillContext=null,drillSource=null,drillMasterBuffer=null,drillStartedAt=0,drillOffset=0,drillPlaying=false,drillBufferVariant=null,masterContext=null,masterInput=null,masterOutput=null,masterReferenceSpectrum=null,masterFileName="audio";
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
  $("stop").addEventListener("click",releaseAll);$("export").addEventListener("click",exportNote);for(const id of ["compositionBrief","compositionGenre","compositionMood","compositionBpm","compositionKey","compositionMode","compositionBars"]){$(id).addEventListener("input",invalidateComposition);$(id).addEventListener("change",invalidateComposition)}
  $("drillPlay").addEventListener("click",playDrill);$("drillStop").addEventListener("click",()=>{stopDrill();stopSample()});$("drillExport").addEventListener("click",exportDrill);$("sampleGenerate").addEventListener("click",generateSample);$("sampleCredits").addEventListener("click",downloadSampleCredits);document.querySelectorAll('input[name="sampleInstrument"]').forEach(el=>el.addEventListener("change",()=>{if(samplePlaying)stopSample();sampleBuffer=null;lastSampleInput=null;acceptedSampleInput=null;$("samplePlay").disabled=true;$("sampleAccept").disabled=true;$("sampleStatus").textContent="Выбор инструментов изменён. Создай новый семпл."}));$("samplePlay").addEventListener("click",playSample);$("sampleAccept").addEventListener("click",acceptSample);bindEnsemble();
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
let currentComposition=null,currentCompositionKey="",sampleBuffer=null,sampleSource=null,samplePlaying=false,lastSampleInput=null,lastSampleMelody=null,acceptedSampleInput=null;
const ensembleSections=["intro","verse","pre_hook","hook","bridge","final_hook"];
const ensembleDefaults={bass:"bass_808",harmony:"guitar_clean",lead:"lead_synth",kick:"kick_punch",hat:"hat_closed",snare:"snare_tight"};
let ensembleBySection=Object.fromEntries(ensembleSections.map(s=>[s,{...ensembleDefaults}]));
function currentEnsembleSection(){return $("ensembleSection")?.value||"verse"}
function syncEnsembleControls(){const cfg=ensembleBySection[currentEnsembleSection()]||ensembleDefaults;for(const role of Object.keys(ensembleDefaults))$("ensemble"+role[0].toUpperCase()+role.slice(1)).value=cfg[role]}
function compositionInput(variation=Date.now()){
 const brief=$("compositionBrief").value.trim()||"Original instrumental with a memorable melodic hook, coherent harmony, expressive development and clear vocal space.";
 const mode=$("compositionMode").value;
 return{brief,genre:$("compositionGenre").value,mood:$("compositionMood").value,bpm:Number($("compositionBpm").value)||118,key:$("compositionKey").value||undefined,mode:mode==="auto"?undefined:mode,bars:Number($("compositionBars").value)||32,variation,ensemble:structuredClone(ensembleBySection)};
}
function invalidateComposition(){currentComposition=null;currentCompositionKey="";drillMasterBuffer=null;drillBufferVariant=null;acceptedSampleInput=null;lastSampleInput=null;lastSampleMelody=null;sampleBuffer=null;if(drillPlaying)stopDrill();if(samplePlaying)stopSample();$("samplePlay").disabled=true;$("sampleAccept").disabled=true;$("sampleStatus").textContent="Параметры или инструменты изменены. Создай новый семпл."; $("compositionReport").textContent="Параметры изменены. Сначала выбери новую мелодию."}
function invalidateEnsemble(){invalidateComposition();$("ensembleStatus").textContent="Настройки сохранены для секции «"+$("ensembleSection").selectedOptions[0].textContent+"». Сгенерируй новый семпл, чтобы услышать выбранный тембр."}
function bindEnsemble(){syncEnsembleControls();$("ensembleSection").addEventListener("change",syncEnsembleControls);for(const role of Object.keys(ensembleDefaults)){const id="ensemble"+role[0].toUpperCase()+role.slice(1);$(id).addEventListener("change",()=>{ensembleBySection[currentEnsembleSection()][role]=$(id).value;invalidateEnsemble()})}}
function downloadSampleCredits(){const content="SOUNDFORGE SAMPLE ATTRIBUTION\\n\\n"+SAMPLE_LICENSES.melodic+"\\nSource: https://github.com/nbrosowsky/tonejs-instruments\\nLicense: https://creativecommons.org/licenses/by/3.0/\\nChanges: samples are pitch-shifted, trimmed by note duration, mixed and processed in generated compositions.\\n\\n"+SAMPLE_LICENSES.drums+"\\nSource: https://github.com/Boochi44/free-drum-samples\\nLicense: https://creativecommons.org/publicdomain/zero/1.0/\\n";const url=URL.createObjectURL(new Blob([content],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="SoundForge-Sample-Credits.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)}
async function generateSample(){const b=$("sampleGenerate");b.disabled=true;b.textContent="Генерирую…";try{if(!drillContext){const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error("Web Audio не поддерживается");drillContext=new C({sampleRate:48000})}await drillContext.resume();if(samplePlaying)stopSample();const input=compositionInput(Date.now());input.sampleMode=true;input.sampleInstruments=[...document.querySelectorAll('input[name="sampleInstrument"]:checked')].map(el=>el.value);if(!input.sampleInstruments.length)throw Error("Отметь хотя бы один инструмент.");$("sampleStatus").textContent="Загружаю реальные записи выбранных инструментов…";const sampleBank=await loadSampleBank(drillContext,input.sampleInstruments);const result=renderMelodySample({...input,sampleBank});lastSampleInput=input;lastSampleMelody=structuredClone(result.manifest.composition.lead_motif);acceptedSampleInput=null;sampleBuffer=buildDrillBuffer(result);$("samplePlay").disabled=false;$("sampleAccept").disabled=false;$("sampleStatus").textContent="Вариант "+result.manifest.composition.selected_candidate+" · звучат: "+result.manifest.roles.join(", ")+" · "+result.manifest.composition.key+" "+result.manifest.composition.mode+" · реальные аудиозаписи · 8 тактов мелодии. Можно генерировать новые идеи.";await playSample()}catch(e){$("sampleStatus").textContent="Не удалось создать семпл: "+e.message}finally{b.disabled=false;b.textContent="♫ Создать семпл"}}
async function playSample(){if(!sampleBuffer)return;try{if(!drillContext){const C=window.AudioContext||window.webkitAudioContext;drillContext=new C({sampleRate:48000})}await drillContext.resume();if(samplePlaying){stopSample();return}sampleSource=drillContext.createBufferSource();sampleSource.buffer=sampleBuffer;sampleSource.connect(drillContext.destination);samplePlaying=true;$("samplePlay").textContent="Ⅱ Остановить семпл";sampleSource.onended=()=>{samplePlaying=false;sampleSource=null;$("samplePlay").textContent="▶ Слушать семпл"};sampleSource.start()}catch(e){$("sampleStatus").textContent="Ошибка воспроизведения: "+e.message}}
function stopSample(){if(sampleSource){sampleSource.onended=null;try{sampleSource.stop()}catch{}sampleSource=null}samplePlaying=false;if($("samplePlay"))$("samplePlay").textContent="▶ Слушать семпл"}
function acceptSample(){if(!lastSampleInput||!sampleBuffer)return;acceptedSampleInput={...structuredClone(lastSampleInput),lockedMelody:structuredClone(lastSampleMelody)};$("sampleStatus").textContent="✓ Мелодия зафиксирована. Теперь можно собирать полный трек — выбранная фраза и ансамбль сохранятся.";state("Мелодия зафиксирована")}

function compositionFingerprint(x){return JSON.stringify({...x,variation:0})}
async function ensureDrillAudio(force=false){
 if(!acceptedSampleInput)throw Error("Сначала сгенерируй и зафиксируй понравившийся семпл мелодии.");
 const input={...acceptedSampleInput,ensemble:structuredClone(ensembleBySection)},fingerprint=compositionFingerprint(input);
 if(!force&&currentComposition&&currentCompositionKey===fingerprint&&drillMasterBuffer)return currentComposition;
 $("drillPlay").disabled=true;$("drillPlay").textContent="Собираю трек…";
 $("drillStatus").textContent="Анализирую контекст, гармонию и музыкальные мотивы…";
 await new Promise(resolve=>setTimeout(resolve,20));
 input.sampleBank=await loadSampleBank(drillContext,input.sampleInstruments||[]);const result=renderIntelligentTrack(input);
 const genre=input.genre.toLowerCase(),masterProfile=genre.includes("ambient")?"dynamic":genre.includes("acoustic")?"acoustic":genre.includes("pop")||genre.includes("electronic")?"balanced":"hiphop",targetLufs=masterProfile==="dynamic"?-16:masterProfile==="acoustic"?-15:masterProfile==="balanced"?-14:-13.5;const mastering=masterStereo(result.masterAudio,48000,{profile:masterProfile,amount:.16,targetLufs,ceilingDbtp:-1.5});
 result.masterAudio=mastering.audio;result.manifest.mastering=mastering.report;
 currentComposition=result;currentCompositionKey=fingerprint;drillMasterBuffer=buildDrillBuffer(result);drillBufferVariant=fingerprint;
 const plan=result.manifest.composition,top=plan.candidates[0];
 $("drillStatus").textContent="Композиция создана · "+plan.key+" · "+plan.bpm+" BPM · "+result.manifest.duration_seconds+" сек. Требуется прослушивание.";
 $("compositionReport").textContent="Проанализировано "+plan.composition_checks.candidate_count+" кандидатов · выбрана идея "+plan.selected_candidate+" · гармония: "+plan.harmony.map(x=>x.name).join(" – ")+" · оценка структуры "+top.score+" (эвристика, не гарантия качества).";
 return result;
}
async function playDrill(){
 const b=$("drillPlay");
 try{
  if(drillPlaying){drillOffset=Math.min(drillMasterBuffer.duration,drillOffset+(drillContext.currentTime-drillStartedAt));drillSource?.stop();drillSource=null;drillPlaying=false;b.textContent="▶ Продолжить";state("Пауза · музыкальная композиция");return}
  if(!drillContext){const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)throw Error("Браузер не поддерживает Web Audio");drillContext=new Ctx({sampleRate:48000})}
  await drillContext.resume();await ensureDrillAudio(drillOffset===0);
  if(drillOffset>=drillMasterBuffer.duration)drillOffset=0;
  drillSource=drillContext.createBufferSource();drillSource.buffer=drillMasterBuffer;drillSource.connect(drillContext.destination);
  drillStartedAt=drillContext.currentTime;drillPlaying=true;b.textContent="Ⅱ Пауза";
  drillSource.onended=()=>{if(drillPlaying){drillPlaying=false;drillOffset=0;drillSource=null;b.textContent="▶ Сгенерировать и прослушать трек";state("Готово · ожидает оценки на слух")}};
  drillSource.start(0,drillOffset);state("Играет · SoundForge Composition Intelligence");
 }catch(e){$("drillStatus").textContent="Не удалось создать композицию: "+e.message;state("Ошибка композиции")}
 finally{b.disabled=false;if(!drillPlaying&&b.textContent==="Собираю трек…")b.textContent="▶ Сгенерировать и прослушать трек"}
}
function stopDrill(){
 if(drillSource){drillSource.onended=null;try{drillSource.stop()}catch{}drillSource=null}
 drillPlaying=false;drillOffset=0;$("drillPlay").textContent="▶ Сгенерировать и прослушать трек";state("Остановлено");
}
async function exportDrill(){
 const b=$("drillExport"),status=$("drillStatus");b.disabled=true;b.textContent="Создаю WAV…";
 try{
  releaseAll();const result=await ensureDrillAudio();const blob=encodeWav(result.masterAudio,48000,2,24),url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download="SoundForge_Intelligent_"+result.manifest.key.replace(/[^A-Za-z0-9]+/g,"_")+"_"+result.manifest.bpm+"BPM.wav";a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
  status.textContent="Мастер WAV экспортирован · "+result.manifest.duration_seconds+" сек · 48 кГц / 24-bit. Музыкальное качество всё ещё требует человеческого прослушивания.";
  state("WAV создан · интеллектуальная композиция");
 }catch(e){status.textContent="Ошибка экспорта: "+e.message;state("Ошибка экспорта")}
 finally{b.disabled=false;b.textContent="Скачать мастер WAV ↓"}
}
function masteringOptions(){return{profile:$("masterProfile")?.value||"hiphop",amount:Number($("masterAmount")?.value??68)/100,targetLufs:Number($("masterTarget")?.value??-10),ceilingDbtp:-1,referenceSpectrum:masterReferenceSpectrum}}
function masterSequencerRender(r){const interleaved=new Float32Array(r.left.length*2);for(let i=0;i<r.left.length;i++){interleaved[i*2]=r.left[i];interleaved[i*2+1]=r.right[i]}const result=masterStereo(interleaved,r.sampleRate,masteringOptions()),left=new Float32Array(r.left.length),right=new Float32Array(r.right.length);for(let i=0;i<left.length;i++){left[i]=result.audio[i*2];right[i]=result.audio[i*2+1]}return{...r,left,right,mastering:result.report}}
async function decodeMasterFile(file){if(!file)throw Error("Выбери аудиофайл");if(file.size>80*1024*1024)throw Error("Файл больше 80 МБ — выбери более короткий");if(!masterContext){const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error("Web Audio не поддерживается");masterContext=new C({sampleRate:48000})}const decoded=await masterContext.decodeAudioData(await file.arrayBuffer());if(decoded.duration>180)throw Error("Для мобильной обработки ограничение — 3 минуты");const ratio=decoded.sampleRate/48000,frames=Math.max(1,Math.floor(decoded.length/ratio)),left=decoded.getChannelData(0),right=decoded.numberOfChannels>1?decoded.getChannelData(1):left,out=new Float32Array(frames*2);for(let i=0;i<frames;i++){const x=i*ratio,j=Math.floor(x),f=x-j,j1=Math.min(left.length-1,j+1),r1=Math.min(right.length-1,j+1);out[i*2]=left[j]*(1-f)+left[j1]*f;out[i*2+1]=right[j]*(1-f)+right[r1]*f}return out}
function showMasterAnalysis(a,label="Трек"){const sp=a.spectrum,lines=sp.centers.map((f,i)=>f+" Hz: "+sp.relative[i].toFixed(1)+" dB").join(" · ");$("masterReport").textContent=label+" · "+a.duration_seconds.toFixed(1)+" сек\\nIntegrated loudness: "+(a.integrated_lufs==null?"н/д":a.integrated_lufs.toFixed(1)+" LUFS")+" · sample peak "+a.peak_dbfs.toFixed(1)+" dBFS · RMS "+a.rms_dbfs.toFixed(1)+" dBFS\\nСпектр относительно среднего: "+lines}
function initMastering(){const file=$("masterFile");if(!file)return;$("masterAmount").oninput=()=>{$("masterAmountValue").textContent=$("masterAmount").value+"%";masterOutput=null};$("masterTarget").onchange=()=>{masterOutput=null};file.onchange=async()=>{try{masterInput=await decodeMasterFile(file.files[0]);masterFileName=file.files[0].name.replace(/\\.[^.]+$/,"");masterOutput=null;masterReferenceSpectrum=null;$("masterStatus").textContent="Файл загружен локально · "+(masterInput.length/2/48000).toFixed(1)+" сек"}catch(e){$("masterStatus").textContent="Ошибка чтения: "+e.message}};$("masterReferenceFile").onchange=async()=>{try{const audio=await decodeMasterFile($("masterReferenceFile").files[0]);masterReferenceSpectrum=analyzeMaster(audio,48000).spectrum;masterOutput=null;$("masterStatus").textContent="Референс проанализирован · мягкое спектральное сравнение включено"}catch(e){$("masterStatus").textContent="Ошибка референса: "+e.message}};$("masterAnalyze").onclick=()=>{try{if(!masterInput)throw Error("Сначала загрузи трек");$("masterStatus").textContent="Анализирую…";showMasterAnalysis(analyzeMaster(masterInput,48000),"До обработки");$("masterStatus").textContent="Анализ завершён · аудио осталось на устройстве"}catch(e){$("masterStatus").textContent=e.message}};$("masterApply").onclick=()=>{try{if(!masterInput)throw Error("Сначала загрузи трек");$("masterStatus").textContent="Адаптивный мастеринг…";const result=masterStereo(masterInput,48000,masteringOptions());masterOutput=result.audio;showMasterAnalysis({duration_seconds:masterOutput.length/2/48000,integrated_lufs:result.report.measured_lufs_after,peak_dbfs:result.report.peak_dbfs_after,rms_dbfs:result.report.rms_dbfs_after,spectrum:result.report.frequency_after},"После обработки");$("masterReport").textContent+="\\n\\nПрофиль: "+result.report.profile+" · цель "+result.report.target_lufs+" LUFS · ceiling "+result.report.true_peak_ceiling_dbtp+" dBTP · EQ-коррекций: "+result.report.eq_corrections.length+"\\nEQ: "+result.report.eq_corrections.map(x=>x.frequency+"Hz "+(x.gain_db>0?"+":"")+x.gain_db+"dB").join(" · ");$("masterStatus").textContent="Готово · прослушай результат перед публикацией"}catch(e){$("masterStatus").textContent="Ошибка мастеринга: "+e.message}};$("masterExport").onclick=()=>{try{if(!masterOutput)throw Error("Сначала выполни мастеринг");seqDownload(encodeWav(masterOutput,48000,2,24),masterFileName+"_SoundForge_Master_24bit.wav");$("masterStatus").textContent="Экспортирован WAV · 48 кГц / 24-bit PCM"}catch(e){$("masterStatus").textContent=e.message}};$("masterProfile").onchange=()=>{const p=$("masterProfile").value;$("masterTarget").value=p==="hiphop"?"-10":p==="dynamic"?"-16":"-14";masterOutput=null}}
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
$("seqPlay").onclick=async()=>{try{seqStop();const r=masterSequencerRender(renderStepProject(seqProject));if(!seqContext){const C=window.AudioContext||window.webkitAudioContext;seqContext=new C({sampleRate:r.sampleRate})}await seqContext.resume();const b=seqContext.createBuffer(2,r.left.length,r.sampleRate);b.copyToChannel(r.left,0);b.copyToChannel(r.right,1);seqSource=seqContext.createBufferSource();seqSource.buffer=b;seqSource.connect(seqContext.destination);seqSource.onended=()=>{seqSource=null;$("seqPlay").textContent="▶ Слушать аранжировку"};seqSource.start();$("seqPlay").textContent="Играет…";seqStatus("Аранжировка · "+r.bpm+" BPM · "+r.bars+" тактов")}catch(e){seqStatus("Ошибка: "+e.message)}};
$("seqStop").onclick=seqStop;$("seqExport").onclick=()=>{try{seqStop();const r=masterSequencerRender(renderStepProject(seqProject));seqDownload(encodeStepWav(r),"soundforge-master-"+r.bpm+"bpm.wav");seqStatus("Adaptive Master · "+r.duration_seconds.toFixed(2)+" сек · "+r.mastering.measured_lufs_after?.toFixed(1)+" LUFS · PCM24")}catch(e){seqStatus(e.message)}};
$("seqRenderSection").onclick=()=>{const r=masterSequencerRender(renderStepProject({...seqProject,sections:[seqCurrent()]}));seqDownload(encodeStepWav(r),"soundforge-section-master.wav")};seqRenderAll()}
function seqStop(){if(seqSource){seqSource.onended=null;try{seqSource.stop()}catch{}seqSource=null}if($("seqPlay"))$("seqPlay").textContent="▶ Слушать аранжировку"}
initSequencerV2();
initMastering();
