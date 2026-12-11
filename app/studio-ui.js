const el=id=>document.getElementById(id);
// DAW layout uses one compact navigation shell over the existing local audio engine.
function panel(title,cls="studio-panel"){const box=document.createElement("section");box.className=cls;const h=document.createElement("h2");h.textContent=title;box.append(h);return box}
export function mountStudioUI(){
 if(el("studioNav"))return;
 const main=document.querySelector(".player"),header=main.querySelector("header");
 main.classList.add("studio-player");
 const transport=document.createElement("section");transport.className="studio-transport";transport.innerHTML='<button id="studioPlay" class="studio-transport-play" aria-label="Воспроизвести">▶</button><button id="studioStop" aria-label="Стоп">■</button><div class="studio-seek"><div class="studio-seek-time"><span id="studioElapsed">00:00</span><span id="studioDuration">00:00</span></div><input id="studioSeek" type="range" min="0" max="1000" value="0" aria-label="Позиция воспроизведения"></div><span class="studio-brand-mini">SOUNDFORGE</span>';
 header.after(transport);
 const nav=document.createElement("nav");nav.id="studioNav";nav.className="studio-nav";
 const views=[["arrangement","Плейлист"],["channels","Инструменты"],["piano","Piano Roll"],["automation","Автоматизация"],["mixer","Микшер"]];
 const workspace=document.createElement("div");workspace.className="studio-workspace";
 for(const [id,label] of views){const b=document.createElement("button");b.type="button";b.dataset.view=id;b.textContent=label;b.className=id==="arrangement"?"active":"";nav.append(b);const v=document.createElement("section");v.id="studio-view-"+id;v.className="studio-view"+(id==="arrangement"?" active":"");workspace.append(v)}
 transport.after(nav);nav.after(workspace);
 const view=id=>el("studio-view-"+id),move=(node,target)=>{if(node&&target)target.append(node)};
 const composition=el("compositionPanel");if(composition){const details=document.createElement("details");details.className="studio-composer-details";const summary=document.createElement("summary");summary.textContent="Создание композиции · жанр, настроение и ансамбль";details.append(summary,composition);view("arrangement").append(details)}
 const seq=el("sequencerPanel");
 if(seq){
  const bpm=seq.querySelector(".sequencer-head");move(bpm,view("arrangement"));
  const toolbar=seq.querySelector(".seq-toolbar");move(toolbar,view("arrangement"));
  move(el("seqSectionTools"),view("arrangement"));move(el("seqTimeline"),view("arrangement"));
  const addTrack=document.createElement("div");addTrack.className="studio-add-channel";addTrack.innerHTML='<label>Новый канал<select id="seqAddTrackSource"><option value="bass">808 / Бас</option><option value="synth">Синтезатор</option><option value="sax">Саксофон</option><option value="violin">Скрипка</option><option value="flute">Флейта</option><option value="piano">Пианино</option><option value="guitar">Гитара</option><option value="kick">Кик</option><option value="snare">Снейр</option><option value="hat">Закрытые хэты</option><option value="open">Открытые хэты</option><option value="clap">Клэп</option><option value="perc">Перкуссия</option></select></label><button id="seqAddTrack">＋ Добавить канал</button><span id="seqChannelCount">13 / 64 каналов</span>';
  view("channels").append(addTrack);move(el("seqGrid"),view("channels"));
  const pianoHead=seq.querySelector(".seq-editor-head");move(pianoHead,view("piano"));move(el("seqPianoRoll"),view("piano"));
  const velocityHead=[...seq.querySelectorAll(".seq-editor-head")].find(x=>x.textContent.includes("Velocity"));move(velocityHead,view("piano"));
  const autoHead=[...seq.querySelectorAll(".seq-editor-head")].find(x=>x.textContent.includes("Автоматизация"));move(autoHead,view("automation"));
  const autoInfo=el("seqAutoPoints");if(autoInfo)move(autoInfo,view("automation"));
  const extras=seq.querySelector(".seq-exchange");if(extras){const io=panel("Проект и обмен","studio-subpanel");io.append(extras);view("arrangement").append(io)}
  const sectionExport=el("seqRenderSection");if(sectionExport)view("arrangement").append(sectionExport);
  const status=el("seqStatus");if(status)view("arrangement").append(status);
  const mixer=panel("Каналы микшера","studio-mixer-panel");const strips=document.createElement("div");strips.id="studioMixerChannels";strips.className="studio-mixer-channels";mixer.append(strips);
  const master=document.createElement("div");master.className="studio-master-strip";master.innerHTML='<strong>MASTER</strong><output id="studioMasterValue">100%</output><input id="studioMasterGain" type="range" min="0" max="150" value="100" aria-label="Громкость Master"><span>Выходная громкость</span>';mixer.append(master);view("mixer").append(mixer);
  const mastering=el("masteringPanel");if(mastering)view("mixer").append(mastering);
  seq.remove();
 }
 const instruments=panel("Выбор инструмента","studio-instrument-panel");move(el("now"),instruments);move(el("controls"),instruments);move(el("keyboardPanel"),instruments);move(el("exportPanel"),instruments);
 // Existing IDs are stable; locate by class when the original section names differ.
 const keyboard=main.querySelector(".keyboard-panel");if(keyboard)instruments.append(keyboard);
 const exportPanel=main.querySelector(".export-panel");if(exportPanel)instruments.append(exportPanel);
 const now=main.querySelector(".now"),controls=main.querySelector(".controls");if(now)instruments.append(now);if(controls)instruments.append(controls);
 view("channels").append(instruments);
 const footer=main.querySelector("footer");if(footer)footer.textContent="Локальная музыкальная студия · звук создаётся в браузере";
 nav.addEventListener("click",e=>{const b=e.target.closest("button[data-view]");if(!b)return;nav.querySelectorAll("button").forEach(x=>x.classList.toggle("active",x===b));workspace.querySelectorAll(".studio-view").forEach(x=>x.classList.toggle("active",x.id==="studio-view-"+b.dataset.view))});
 el("studioPlay").onclick=()=>el("seqPlay")?.click();el("studioStop").onclick=()=>{el("seqStop")?.click();el("drillStop")?.click()};
 return true;
}
