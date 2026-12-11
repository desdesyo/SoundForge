// SoundForge Composition Intelligence — mandatory composition path for every new track.
// Context -> harmony -> motif candidates -> comparative scoring -> development -> rendered audio.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const PC={C:0,"C#":1,Db:1,D:2,"D#":3,Eb:3,E:4,F:5,"F#":6,Gb:6,G:7,"G#":8,Ab:8,A:9,"A#":10,Bb:10,B:11};
const NAMES=["C","C#","D","Eb","E","F","F#","G","Ab","A","Bb","B"];
const SCALES={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],dorian:[0,2,3,5,7,9,10],harmonicMinor:[0,2,3,5,7,8,11]};
const PROGRESSIONS={major:[[0,4,5,3],[0,5,3,4],[5,3,0,4],[0,2,5,3]],minor:[[0,5,2,6],[0,3,5,4],[0,6,5,6],[0,5,3,4],[0,3,4,0]],dorian:[[0,3,6,0],[0,4,3,0],[0,6,3,4]],harmonicMinor:[[0,3,4,0],[0,5,4,0],[0,6,4,0]]};
const CHORDS={major:[[0,2,4],[1,3,5],[2,4,6],[3,5,0],[4,6,1],[5,0,2],[6,1,3]],minor:[[0,2,4],[1,3,5],[2,4,6],[3,5,0],[4,6,1],[5,0,2],[6,1,3]],dorian:[[0,2,4],[1,3,5],[2,4,6],[3,5,0],[4,6,1],[5,0,2],[6,1,3]],harmonicMinor:[[0,2,4],[1,3,5],[2,4,6],[3,5,0],[4,6,1],[5,0,2],[6,1,3]]};
const RHYTHMS=[[0,.75,1.5,2.5,3.25],[0,1,1.75,2.5,3.5],[.5,1.25,2,2.75,3.5],[0,.5,1.5,2.25,3.25],[.25,1,1.75,2.75,3.5],[0,1.25,2,3,3.5],[.5,1,2,2.5,3.25],[0,.75,1.75,2.25,3.5]];
const CONTOURS=[[0,2,4,3,2,1,0,-1],[0,1,3,4,2,3,1,0],[0,3,4,2,1,2,0,-1],[0,2,1,4,3,2,1,0],[0,-1,1,3,4,2,1,0],[0,2,4,5,3,2,1,0],[0,1,2,4,3,1,2,0],[0,3,2,4,1,2,0,-1],[0,2,3,1,4,2,1,0],[0,-2,1,3,2,4,1,0],[0,1,4,3,2,0,1,-1],[0,2,4,1,3,2,0,-1]];
function hashSeed(s){let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
function rng(seed){let x=(seed>>>0)||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296}}
function profileForGenre(genre){const g=String(genre||"").toLowerCase();if(g.includes("rock"))return"rocktrap";if(g.includes("drill"))return"drill";if(g.includes("afro"))return"afro";if(g.includes("r&b")||g.includes("rnb"))return"rnb";if(g.includes("ambient")||g.includes("cinematic"))return"ambient";if(g.includes("acoustic"))return"acoustic";if(g.includes("electronic")||g.includes("edm")||g.includes("house"))return"electronic";if(g==="pop"||g.includes("pop"))return"pop";return"melodic"}
const GENRE_RULES={
rocktrap:{mode:"minor",progressions:[[0,6,3,4],[0,3,6,4],[0,5,3,4]],contours:[[0,0,3,2,0,-2,0,4],[0,3,4,2,0,2,5,3],[0,0,2,0,4,3,1,0],[0,4,2,0,-2,0,3,1]],rhythms:[[0,.5,1.5,2.5,3.25],[0,1,1.5,2.75,3.5],[0,.75,1.75,2,3.5]],density:"riff",modulation:{hook:0,bridge:2,final_hook:0}},
drill:{mode:"harmonicMinor",progressions:[[0,5,6,4],[0,6,5,6],[0,3,6,4]],contours:[[0,0,2,0,4,2,1,-1],[0,3,1,0,5,3,2,0],[0,-2,0,3,1,4,2,0],[0,4,2,4,1,0,-1,0]],rhythms:[[0,.25,1.5,2.25,3.5],[0,1.25,1.75,2.5,3.75],[0,.5,1.75,2,3.25],[0,1.5,2.25,3,3.5]],density:"syncopated",modulation:{hook:0,bridge:-1,final_hook:0}},
afro:{mode:"dorian",progressions:[[0,3,4,0],[0,4,3,6],[0,6,3,4]],contours:[[0,2,4,2,3,1,0,2],[0,3,2,4,1,3,0,1],[0,2,3,5,3,2,1,0],[0,4,3,1,2,0,2,1]],rhythms:[[0,.67,1.5,2.67,3.5],[0,.5,1.33,2,3.33],[0,1,1.67,2.5,3.67],[0,.75,1.5,2.25,3.5]],density:"rolling",modulation:{hook:0,bridge:2,final_hook:0}},
rnb:{mode:"dorian",progressions:[[0,3,4,0],[0,5,3,4],[0,4,3,6]],contours:[[0,2,3,2,0,-1,1,0],[0,3,2,1,4,2,1,0],[0,0,2,4,3,1,2,0],[0,4,3,2,1,3,2,0]],rhythms:[[0,.75,1.75,2.5,3.5],[0,1.5,2,2.75,3.5],[0,.5,1.75,3,3.5]],density:"laidback",modulation:{hook:0,bridge:1,final_hook:0}},
pop:{mode:"major",progressions:[[0,5,3,4],[0,3,5,4],[5,3,0,4]],contours:[[0,2,4,3,2,1,3,0],[0,1,3,4,2,3,1,0],[0,4,3,2,4,5,3,0],[0,2,4,2,3,1,0,0]],rhythms:[[0,1,2,3],[0,.5,1.5,2.5,3.5],[0,1,1.75,2.5,3.5]],density:"anthem",modulation:{hook:2,bridge:0,final_hook:2}},
electronic:{mode:"dorian",progressions:[[0,3,4,3],[0,4,3,6],[0,5,3,4]],contours:[[0,2,4,2,5,3,1,0],[0,4,2,5,3,1,4,0],[0,1,3,5,4,2,1,0],[0,3,5,2,4,1,3,0]],rhythms:[[0,.5,1,1.5,2,2.5,3,3.5],[0,1,1.5,2,3,3.5],[0,.75,1.5,2.25,3,3.75]],density:"sequenced",modulation:{hook:0,bridge:3,final_hook:0}},
ambient:{mode:"minor",progressions:[[0,5,3,6],[0,3,5,4],[0,6,3,5]],contours:[[0,2,4,3,5,4,2,0],[0,4,3,1,2,5,3,0],[0,1,3,5,4,2,1,0],[0,3,5,4,2,1,0,0]],rhythms:[[0,1.5,3],[0,2,3.5],[0,1,2.5]],density:"floating",modulation:{hook:0,bridge:2,final_hook:0}},
acoustic:{mode:"major",progressions:[[0,3,4,0],[0,5,3,4],[0,4,5,3]],contours:[[0,2,4,3,2,0,1,0],[0,3,2,4,1,2,0,0],[0,1,3,2,4,2,1,0],[0,4,2,3,1,2,0,0]],rhythms:[[0,1,2,3],[0,.5,1.5,2,3],[0,1.5,2.5,3.5]],density:"fingerpicked",modulation:{hook:0,bridge:0,final_hook:0}},
melodic:{mode:"minor",progressions:[[0,5,3,6],[0,3,5,4],[0,6,5,6]],contours:[[0,2,4,3,2,1,0,-1],[0,1,3,4,2,3,1,0],[0,3,4,2,1,2,0,-1],[0,2,1,4,3,2,1,0]],rhythms:[[0,.75,1.5,2.5,3.25],[0,1,1.75,2.5,3.5],[0,.5,1.5,2.25,3.25]],density:"flowing",modulation:{hook:0,bridge:2,final_hook:0}}
};
function inferMood(mood,brief){const s=(mood+" "+brief).toLowerCase();if(/bright|happy|uplift|sun|радост|светл|счаст/.test(s))return"bright";if(/sad|melanch|grief|lonely|груст|печал|тоск|ностальг/.test(s))return"sad";if(/dark|tense|myster|cinematic|тём|темн|тревог|драм/.test(s))return"dark";if(/confident|energetic|dance|aggress|увер|энерг|танц|жестк/.test(s))return"driving";return"emotional"}
function makeHarmony(root,mode,progression){const scale=SCALES[mode],triads=CHORDS[mode];return progression.map((degree,i)=>{const degrees=triads[degree],tones=degrees.map(d=>root+scale[d]+60),pcs=degrees.map(d=>(root+scale[d])%12),third=(scale[degrees[1]]-scale[degrees[0]]+12)%12,fifth=(scale[degrees[2]]-scale[degrees[0]]+12)%12,quality=third===4&&fifth===7?"":third===3&&fifth===7?"m":third===3&&fifth===6?"dim":"sus";return{degree,tones,pcs,root:tones[0],name:NAMES[(root+scale[degree])%12]+quality}})}
function fitScale(midi,root,mode){const scale=SCALES[mode];for(let d=0;d<12;d++){if(scale.includes(((midi+d-root)%12+12)%12))return midi+d;if(scale.includes(((midi-d-root)%12+12)%12))return midi-d}return midi}
function transposeChord(chord,semitones){if(!semitones)return chord;return{...chord,tones:chord.tones.map(n=>n+semitones),pcs:chord.pcs.map(n=>(n+semitones+12)%12),root:chord.root+semitones,name:NAMES[((chord.root+semitones)%12+12)%12]+chord.name.replace(/^[A-G](?:#|b)?/,"")}}
function instrumentPhrase(events,instrument,profile,root,mode){
 const out=[],rules=GENRE_RULES[profile]||GENRE_RULES.melodic;
 for(let i=0;i<events.length;i++){
  const e=events[i],n={...e};
  if(instrument==="sax"){n.beat=Math.max(0,n.beat-(i%3===2?.125:0));n.duration*=.82;if(i%4===3&&n.beat>.2)out.push({...n,midi:fitScale(n.midi-1,root,mode),beat:Number((n.beat-.125).toFixed(3)),duration:.12,velocity:(n.velocity||.84)*.55,ornament:true})}
  else if(instrument==="violin"){if(i%4===2)continue;n.duration=Math.min(2.2,n.duration*1.45);if(i%4===0)n.midi+=12;n.velocity=(n.velocity||.84)*.82}
  else if(instrument==="flute"){if(i%3===1)continue;n.midi+=12;n.beat=Math.min(3.8,n.beat+(i%2?.125:0));n.duration=Math.min(1.25,n.duration*.72);n.velocity=(n.velocity||.84)*.78}
  else if(instrument==="piano"){n.midi-=12;n.beat=Math.round(n.beat*2)/2;n.duration=Math.min(.72,Math.max(.24,n.duration*.56));n.velocity=(n.velocity||.84)*.72}
  else if(instrument==="guitar"){if(i%5===3)continue;n.midi-=12;n.beat=Math.min(3.85,n.beat+(i%2?.125:0));n.duration=Math.min(.62,n.duration*.62);n.velocity=(n.velocity||.84)*.78}
  else if(instrument==="bass"){n.midi-=24;n.duration=Math.min(1.1,n.duration*1.3);n.velocity=(n.velocity||.84)*.8}
  n.beat=Number(clamp(n.beat,0,3.9).toFixed(3));if(!n.ornament)n.midi=fitScale(n.midi,root,mode);out.push(n);
 }
 return out.sort((a,b)=>(a.barIndexGlobal??0)-(b.barIndexGlobal??0)||a.beat-b.beat);
}
function buildCandidate(index,root,mode,progression,mood,seed,genreProfile){
 const rand=rng(seed),scale=SCALES[mode],harmony=makeHarmony(root,mode,progression);
 const rules=GENRE_RULES[genreProfile]||GENRE_RULES.melodic;
 const archetypes=rules.contours.map((shape,i)=>({name:genreProfile+"-"+["signature","answer","lift","turn"][i%4],shape,density:rules.density}));
 const rhythmFamilies=rules.rhythms,archetype=archetypes[Math.floor(rand()*archetypes.length)];
 let rhythm=[...rhythmFamilies[Math.floor(rand()*rhythmFamilies.length)]];
 // Each candidate develops its own micro-rhythm; the genre supplies the groove grammar, not a fixed loop.
 if(rhythm.length>2&&rand()>.22){const slot=1+Math.floor(rand()*(rhythm.length-1));rhythm[slot]=clamp(rhythm[slot]+(rand()>.5?.25:-.25),.25,3.75)}
 if(rhythm.length>3&&rand()>.58){const slot=1+Math.floor(rand()*(rhythm.length-1));rhythm[slot]=clamp(rhythm[slot]+(rand()>.5?.125:-.125),.125,3.875)}
 if(["floating","laidback","fingerpicked"].includes(archetype.density))rhythm=rhythm.filter((_,i)=>i%2===0||rand()>.72);
 if(["sequenced","syncopated","rolling"].includes(archetype.density))rhythm=[...rhythm,.25+Math.floor(rand()*7)*.5].sort((x,y)=>x-y);
 if(archetype.density==="anthem"&&rand()>.45)rhythm=[0,.5,1.5,2,2.5,3,3.5];
 // Keep a complete phrase: at least four beat anchors plus two restrained pickups.
 const pickups=[.5,1.5,2.5,3.5].sort(()=>rand()-.5);
 for(const pickup of pickups){if(rhythm.length>=6)break;if(!rhythm.includes(pickup))rhythm.push(pickup)}
 // Candidate-index displacement guarantees the search explores distinct rhythmic cells inside each genre family.
 if(rhythm.length>2){rhythm[1]=clamp(rhythm[1]+[0,.125,.25,-.125,-.25][index%5],.25,3.75);rhythm[2]=clamp(rhythm[2]+[0,-.125,.125,.25,-.25][Math.floor(index/5)%5],.25,3.875)}
 rhythm=[...new Set(rhythm)].sort((a,b)=>a-b).slice(0,8);
 const base=60+root+(Math.floor(rand()*3)-1)*12;
 const notes=[];let prev=base+scale[Math.floor(rand()*7)],score=0,leaps=0,repeats=0;
 const startDegree=Math.floor(rand()*7),direction=rand()>.5?1:-1;
 for(let i=0;i<rhythm.length;i++){
  const shape=archetype.shape[i%archetype.shape.length];
  const variation=Math.floor(rand()*3)-1;
  let degree=(startDegree+direction*shape+variation+14)%7;
  let octave=rand()>.82?12:0;
  let midi=base+scale[degree]+octave;
  if(i>0&&rand()>.68){const step=[-2,-1,1,2,3][Math.floor(rand()*5)];midi=prev+step;while(!scale.includes(((midi-root)%12+12)%12))midi+=step>0?1:-1}
  const strong=Math.abs(rhythm[i]-Math.round(rhythm[i]))<.001;
  // Strong beats resolve toward the tonic chord; pickups may use any contextual scale tone.
  const barIndex=i>=4?1:0,phraseChord=harmony[barIndex];
  if(strong){let best=midi,bestDistance=Infinity;for(let candidate=midi-12;candidate<=midi+12;candidate++){if(phraseChord.pcs.includes(((candidate%12)+12)%12)&&Math.abs(candidate-midi)<bestDistance){best=candidate;bestDistance=Math.abs(candidate-midi)}}midi=best}
  const chord=phraseChord,pc=((midi%12)+12)%12,anchor=chord.pcs.includes(pc);
  if(anchor)score+=strong?2.4:1.1;else score+=strong?-.8:.8;
  const distance=Math.abs(midi-prev);
  if(distance>7){leaps++;score-=distance>12?2:0.7}else if(distance>=2&&distance<=5)score+=.8;else if(distance===0){repeats++;score+=archetype.name==="repeated-hook"?.35:-.65}
  const nextBeat=rhythm[i+1]??4,delta=nextBeat-rhythm[i],duration=Math.max(.32,Math.min(1.65,delta*(rand()>.72?.94:.82)));
  notes.push({midi,beat:rhythm[i],duration,degree,anchor,barIndex,chordPcs:[...chord.pcs],velocity:.78+rand()*.2});
  prev=midi;
 }
 const last=notes.at(-1),tonic=(root+scale[0])%12,third=(root+scale[2])%12;
 score+=last&&last.midi%12===tonic?2.4:last&&last.midi%12===third?1.5:-.4;
 score-=Math.max(0,leaps-2)*.55;score-=Math.max(0,repeats-3)*.45;
 score+=mood==="sad"&&archetype.name.includes("descending")?1:0;
 score+=mood==="bright"&&archetype.name.includes("ascending")?1:0;
 score+=mood==="driving"&&rhythm.some(x=>x%1!==0)?1:0;
 return{id:"candidate-"+index,score:Number(score.toFixed(3)),notes,rhythm,contour:notes.map(n=>n.degree),leaps,repeats,harmony:harmony.map(x=>x.name),progression:[...progression],archetype:archetype.name,signature:notes.map(n=>Math.round(n.beat*4)+":"+n.midi).join("|")};
}
function composeIntelligently(input={}){
 const brief=String(input.brief||"").slice(0,1200),genre=String(input.genre||"melodic pop/rap"),mood=inferMood(input.mood||"",brief),genreProfile=profileForGenre(genre),rules=GENRE_RULES[genreProfile]||GENRE_RULES.melodic,bpm=clamp(Number(input.bpm)||118,70,180),bars=clamp(Number(input.bars)||32,16,64),mode=input.mode==="major"?"major":input.mode==="minor"?"minor":input.mode==="dorian"?"dorian":input.mode==="harmonicMinor"?"harmonicMinor":rules.mode,root=PC[input.key]??(hashSeed(brief+"|"+genre)%12),seed=hashSeed(brief+"|"+genre+"|"+mood+"|"+bpm+"|"+root+"|"+(input.variation||0)),rng0=rng(seed),progressions=rules.progressions,ranked=[];
 for(let i=0;i<48;i++){const prog=progressions[Math.floor(rng0()*progressions.length)];ranked.push(buildCandidate(i,root,mode,prog,mood,seed+0x9e3779b9*(i+1),genreProfile))}
 ranked.sort((a,b)=>b.score-a.score);
 // Keep candidates only when their pitch + rhythm fingerprints are meaningfully different.
 const diverse=[];for(const candidate of ranked){const near=diverse.some(other=>{
  const a=candidate.notes,b=other.notes,common=Math.min(a.length,b.length);
  let pitchDiff=0;for(let i=0;i<common;i++)if(a[i].midi!==b[i].midi)pitchDiff++;
  const rhythmA=candidate.rhythm.join(","),rhythmB=other.rhythm.join(",");
  const lengthDiff=Math.abs(a.length-b.length);
  return pitchDiff<Math.max(3,common*.35)&&rhythmA===rhythmB&&lengthDiff<2;
 });if(!near)diverse.push(candidate);if(diverse.length===16)break}
 const selectedIndex=input.sampleMode?hashSeed("sample:"+String(input.variation??seed))%diverse.length:0;
 const lead=diverse[selectedIndex]||ranked[0],progression=lead.progression,harmony=makeHarmony(root,mode,progression);
 const phraseVariants=[
  lead.notes.map(n=>({...n})),
  lead.notes.map((n,i)=>({...n,midi:fitScale(n.midi+(i%3===1?2:i%3===2?-2:0),root,mode),beat:(n.beat+.25)%4,duration:n.duration*.82})),
  [...lead.notes].reverse().map((n,i)=>({...n,midi:fitScale(n.midi+(i%2? -2:2),root,mode),beat:(3.75-n.beat+4)%4,duration:n.duration*.9}))
 ];
 const sectionModulations={intro:0,verse:0,pre_hook:Math.round((rules.modulation.hook||0)*.5),hook:rules.modulation.hook||0,bridge:rules.modulation.bridge||0,final_hook:rules.modulation.final_hook||0};
 return{engine:"soundforge_genre_conditioned_composition_intelligence_v3",brief,genre,genre_profile:genreProfile,genre_rules:{density:rules.density,default_mode:rules.mode,progression_family:rules.progressions.map(x=>x.join("-")),melodic_contours:rules.contours.length,rhythm_families:rules.rhythms.length},section_modulations:sectionModulations,mood,bpm,bars,key:NAMES[root],mode,seed,harmony:harmony.map((h,i)=>({...h,bar:i+1})),progression:progression.slice(),candidates:diverse.map(c=>({id:c.id,score:c.score,contour:c.contour,rhythm:c.rhythm,leaps:c.leaps,repeats:c.repeats,archetype:c.archetype,signature:c.signature})),selected_candidate:lead.id,lead_motif:lead.notes,phrase_variants:phraseVariants,composition_checks:{candidate_count:48,retained_candidates:diverse.length,distinct_candidates:diverse.length,genre_conditioned:true,genre_profile:genreProfile,unique_signatures:new Set(diverse.map(c=>c.signature)).size,archetypes:[...new Set(diverse.map(c=>c.archetype))],anchor_notes:lead.notes.filter(n=>n.anchor).length,leaps:lead.leaps,repeated_notes:lead.repeats,ending_note:lead.notes.at(-1)?.midi,score_is_heuristic:true,perceptual_review:"required"},sections:[{name:"intro",from:0,to:Math.max(1,Math.floor(bars*.125))},{name:"verse",from:Math.floor(bars*.125),to:Math.floor(bars*.375)},{name:"pre_hook",from:Math.floor(bars*.375),to:Math.floor(bars*.5)},{name:"hook",from:Math.floor(bars*.5),to:Math.floor(bars*.75)},{name:"bridge",from:Math.floor(bars*.75),to:Math.floor(bars*.875)},{name:"final_hook",from:Math.floor(bars*.875),to:bars}]};
}
function addNote(buf,sr,start,midi,duration,level,wave="pluck",pan=0,timbre=""){
 const at=Math.floor(start*sr),available=Math.floor(buf.length/2)-at,gateFrames=Math.max(1,Math.floor(duration*sr));
 const piano=timbre.startsWith("piano")||timbre==="electric_keys"||timbre==="lead_piano",guitar=timbre.startsWith("guitar")||timbre==="lead_guitar",flute=timbre==="lead_flute",sax=timbre==="sample_sax",violin=timbre==="sample_violin",bass=timbre.startsWith("bass_")||wave==="bass";
 const releaseSeconds=INSTRUMENT_RELEASE_SECONDS[violin?"violin":sax?"sax":flute?"flute":piano?"piano":guitar?"guitar":bass?"bass":""]??(wave==="pad"?.9:.32);
 const releaseFrames=Math.max(1,Math.floor(sr*releaseSeconds)),n=Math.min(gateFrames+releaseFrames,available);if(n<=0)return;
 const freq=440*Math.pow(2,(midi-69)/12),l=Math.sqrt((1-pan)*.5),r=Math.sqrt((1+pan)*.5);
 const attackSeconds=wave==="pad"?.12:wave==="rock"?.045:wave==="lead"?.035:wave==="bass"?.012:.025;
 const attack=Math.max(1,Math.floor(sr*attackSeconds));
 let ph=0,lp=0;
 for(let i=0;i<n;i++){
  const t=i/sr,attackEnv=Math.min(1,i/attack),releaseEnv=i<gateFrames?1:Math.exp(-5*(i-gateFrames)/releaseFrames);
  const env=attackEnv*releaseEnv*(wave==="pad"?1:Math.exp(-t*(wave==="bass"?1.15:wave==="rock"?1.05:wave==="lead"?.55:1.25)));
  const vibrato=sax||violin?1+Math.sin(2*Math.PI*5.1*t)*.003:1,felt=timbre==="piano_felt",drive=timbre==="guitar_drive",acoustic=timbre==="guitar_acoustic";
   const raw=piano?(Math.sin(ph)+(.28*(felt?.45:1))*Math.sin(ph*2)+.11*Math.sin(ph*3)+.045*Math.sin(ph*4))*Math.exp(-t*(felt?2.8:1.8)):guitar?(Math.sin(ph)+(.32+(drive?.25:0))*Math.sin(ph*2.003)+.13*Math.sin(ph*3.01)+.05*Math.sin(ph*4.02)+(acoustic?.035*Math.sin(ph*5):0)):timbre==="warm_pad"||wave==="pad"?Math.sin(2*Math.PI*freq*t)+.08*Math.sin(2*Math.PI*freq*2*t):timbre==="bass_sub"?Math.sin(ph)+.025*Math.sin(ph*2):timbre==="bass_808"?Math.sin(ph)+.2*Math.sin(ph*2)+.08*Math.sin(ph*3):timbre==="bass_pick"?.72*Math.sin(ph)+.34*Math.sin(ph*2.01)+.12*Math.sin(ph*3):flute?Math.sin(ph)+.07*Math.sin(ph*2)+.015*Math.sin(ph*3):sax?(Math.sin(ph)+.42*Math.sin(ph*2)+.2*Math.sin(ph*3)+.08*Math.sin(ph*4)):violin?(Math.sin(ph)+.32*Math.sin(ph*2.01)+.2*Math.sin(ph*3.02)+.12*Math.sin(ph*4.03)):Math.sin(ph)+.13*Math.sin(ph*2.003)+.025*Math.sin(ph*3.01);
  ph+=2*Math.PI*freq*vibrato/sr;lp+=(wave==="rock"?.22:.16)*(raw-lp);
  const source=wave==="pad"?raw:lp;
  const v=source*level*.62*env;
  buf[(at+i)*2]+=v*l;buf[(at+i)*2+1]+=v*r;
 }
}
function kickHit(buf,sr,start,level,seed,style="kick_punch"){
 const at=Math.floor(start*sr),n=Math.min(Math.floor(.24*sr),buf.length/2-at);if(n<=0)return;
 const rand=rng(seed);let phase=0,lp=0;
 for(let i=0;i<n;i++){
  const t=i/sr,top=style==="kick_808"?112:style==="kick_deep"?72:style==="kick_soft"?82:140,base=style==="kick_deep"?38:style==="kick_soft"?48:style==="kick_808"?31:44,freq=base+(top-base)*Math.exp(-t*(style==="kick_soft"?22:34));phase+=2*Math.PI*freq/sr;
  const body=Math.sin(phase)*Math.exp(-t*(style==="kick_soft"?12:17));
  const noise=rand()*2-1;lp+=.22*(noise-lp);
  const click=(noise-lp)*Math.exp(-t*210);
  const sample=(body*.92+click*.22)*level;
  buf[(at+i)*2]+=sample*.707;buf[(at+i)*2+1]+=sample*.707;
 }
}
function noiseHit(buf,sr,start,duration,level,seed,filter=1){const n=Math.min(Math.floor(duration*sr),buf.length/2-Math.floor(start*sr));if(n<=0)return;const at=Math.floor(start*sr),r=rng(seed);let lp=0;for(let i=0;i<n;i++){const t=i/sr,w=r()*2-1;lp+=filter*(w-lp);const env=Math.exp(-t*(duration>0.2?19:45)),v=(w-lp)*env*level;buf[(at+i)*2]+=v*.707;buf[(at+i)*2+1]+=v*.707}}

function nearestRecordedSample(samples,midi){if(!samples?.length)return null;return samples.reduce((best,x)=>!best||Math.abs(x.midi-midi)<Math.abs(best.midi-midi)?x:best,null)}
const INSTRUMENT_RELEASE_SECONDS={sax:.42,violin:1.35,flute:.62,piano:1.05,guitar:.48,bass:.22};
function instrumentReleaseSeconds(instrument){return INSTRUMENT_RELEASE_SECONDS[instrument]??.32}
function mixRecorded(buf,sr,start,midi,duration,level,samples,pan=0,releaseSeconds=.32){
 const sample=nearestRecordedSample(samples,midi);if(!sample)return false;
 const at=Math.floor(start*sr),maxFrames=Math.floor(buf.length/2)-at,gateFrames=Math.max(1,Math.floor(duration*sr)),releaseFrames=Math.max(1,Math.floor(sr*clamp(releaseSeconds,.03,2.5))),n=Math.min(gateFrames+releaseFrames,maxFrames);if(n<=0)return false;
 const rate=(sample.sampleRate/sr)*Math.pow(2,(midi-sample.midi)/12),l=Math.sqrt((1-pan)*.5),r=Math.sqrt((1+pan)*.5),srcL=sample.left,srcR=sample.right||srcL,srcN=Math.min(srcL.length,srcR.length);
 const attack=Math.max(1,Math.floor(sr*.012));
 for(let i=0;i<n;i++){const pos=i*rate;if(pos>=srcN-1)break;const ix=Math.floor(pos),frac=pos-ix,a=srcL[ix]+(srcL[ix+1]-srcL[ix])*frac,b=srcR[ix]+(srcR[ix+1]-srcR[ix])*frac,attackEnv=Math.min(1,i/attack),releaseEnv=i<gateFrames?1:Math.exp(-5*(i-gateFrames)/releaseFrames),v=level*attackEnv*releaseEnv;buf[(at+i)*2]+=a*v*l;buf[(at+i)*2+1]+=b*v*r}
 return true;
}
function mixOneShot(buf,sr,start,sample,level,pan=0,maxDuration=null){
 if(!sample)return false;const at=Math.floor(start*sr),maxFrames=Math.floor(buf.length/2)-at,n=Math.min(Math.floor((maxDuration??sample.duration)*sr),maxFrames);if(n<=0)return false;
 const l=Math.sqrt((1-pan)*.5),r=Math.sqrt((1+pan)*.5),srcL=sample.left,srcR=sample.right||srcL,srcN=Math.min(srcL.length,srcR.length),ratio=sample.sampleRate/sr,fade=Math.max(1,Math.floor(sr*.012));
 for(let i=0;i<n;i++){const pos=i*ratio;if(pos>=srcN-1)break;const ix=Math.floor(pos),frac=pos-ix,env=Math.min(1,i/fade)*Math.min(1,(srcN-pos)/Math.max(1,sr*.035)),v=level*env;buf[(at+i)*2]+=(srcL[ix]+(srcL[ix+1]-srcL[ix])*frac)*v*l;buf[(at+i)*2+1]+=(srcR[ix]+(srcR[ix+1]-srcR[ix])*frac)*v*r}
 return true;
}

export function renderIntelligentTrack(input={}){const plan=composeIntelligently(input),sr=48000,beat=60/plan.bpm,seconds=plan.bars*4*beat,n=Math.ceil(seconds*sr),mix=new Float32Array(n*2),sectionAt=bar=>plan.sections.find(s=>bar>=s.from&&bar<s.to)?.name||"verse",chords=plan.harmony,profile=plan.genre_profile,sampleBank=input.sampleBank||null,sampleSet=new Set(input.sampleInstruments||[]);
 const patterns={rocktrap:{verseKick:[0,1.5,2.75],hookKick:[0,1,2,2.75,3.5],verseHat:[0,.5,1,1.5,2.5,3],hookHat:[0,.5,1,1.5,2,2.5,3,3.5],snare:2},drill:{verseKick:[0,1.75,3.25],hookKick:[0,1.5,2.75,3.5],verseHat:[0,.75,1.5,2.5,3.25],hookHat:[0,.5,1.25,1.75,2.5,3,3.5],snare:2.5},afro:{verseKick:[0,1.5,2.5],hookKick:[0,1,2.5,3.5],verseHat:[0,.5,1.5,2,3,3.5],hookHat:[0,.5,1,1.5,2,2.5,3,3.5],snare:2},rnb:{verseKick:[0,2.5],hookKick:[0,1.5,2.5],verseHat:[0,1,2,3],hookHat:[0,.5,1.5,2,3,3.5],snare:2},pop:{verseKick:[0,2],hookKick:[0,1,2,3],verseHat:[0,1,2,3],hookHat:[0,.5,1,1.5,2,2.5,3,3.5],snare:2},electronic:{verseKick:[0,1,2,3],hookKick:[0,1,2,3],verseHat:[0,.5,1,1.5,2,2.5,3,3.5],hookHat:[0,.5,1,1.5,2,2.5,3,3.5],snare:2},acoustic:{verseKick:[0,2.5],hookKick:[0,2,3.5],verseHat:[1,3],hookHat:[0,1,2,3],snare:2},ambient:{verseKick:[],hookKick:[0],verseHat:[],hookHat:[0,2],snare:2},melodic:{verseKick:[0,2.5],hookKick:[0,1,2,3],verseHat:[0,1,2,3],hookHat:[0,.5,1,1.5,2,2.5,3,3.5],snare:2}};
 const groove=patterns[profile]||patterns.melodic;let kickEvents=0;
 for(let bar=0;bar<plan.bars;bar++){const sec=sectionAt(bar),inst=input.ensemble?.[sec]||input.ensemble?.default||{},ch=transposeChord(chords[bar%4],plan.section_modulations?.[sec]||0),start=bar*4*beat,hook=sec.includes("hook"),intro=sec==="intro",bridge=sec==="bridge",pre=sec==="pre_hook";if(inst.harmony!=="none")for(const midi of ch.tones){const sampled=sampleSet.has("piano")&&sampleBank?.pitched?.piano?mixRecorded(mix,sr,start,midi,beat*(profile==="ambient"?4.2:3.8),.095,sampleBank.pitched.piano,midi%2?.18:-.18,instrumentReleaseSeconds("piano")):sampleSet.has("guitar")&&sampleBank?.pitched?.guitar?mixRecorded(mix,sr,start,midi,beat*2.8,.075,sampleBank.pitched.guitar,midi%2?.18:-.18,instrumentReleaseSeconds("guitar")):false;if(!sampled)addNote(mix,sr,start,midi,beat*(profile==="ambient"?4.2:3.8),(intro?.009:bridge?.008:hook?.013:.01)*(profile==="rocktrap"?.62:1),"pad",midi%2?.18:-.18,inst.harmony||"warm_pad")}if(profile==="rocktrap"&&!intro&&inst.harmony!=="none"&&(inst.harmony||"warm_pad").startsWith("guitar")){const riff=[0,1.5,2.5,3.25],powerRoot=ch.tones[0]-12,powerFifth=powerRoot+7;for(let q=0;q<riff.length;q++){const at=start+beat*riff[q],dur=beat*(q===3?.48:.9),level=hook?.058:bridge?.032:.045;addNote(mix,sr,at,powerRoot,dur,level,"rock",-.28,inst.harmony);addNote(mix,sr,at,powerFifth,dur,level*.72,"rock",.28,inst.harmony);if(q===0)addNote(mix,sr,at,powerRoot+12,dur*.7,level*.22,"rock",.05,inst.harmony)}}if(inst.bass!=="none"){const sampled=sampleSet.has("bass")&&sampleBank?.pitched?.bass&&mixRecorded(mix,sr,start+beat*(profile==="drill"?.12:0),ch.tones[0]-12,beat*2.7,.105,sampleBank.pitched.bass,0,instrumentReleaseSeconds("bass"));if(!sampled)addNote(mix,sr,start+beat*(profile==="drill"?.12:0),ch.tones[0]-12,beat*2.7,profile==="ambient"?.026:profile==="rnb"?.048:hook?.072:.052,"bass",0,inst.bass||"bass_808")}
  if(!intro&&!bridge&&profile!=="ambient"){const snareAt=start+beat*groove.snare;if(inst.snare!=="none"){const snareStyle=inst.snare||"snare_tight",snareDuration=snareStyle==="snare_rim"?.07:snareStyle==="snare_clap"?.13:.16,snareFilter=snareStyle==="snare_rim"?.92:snareStyle==="snare_clap"?.58:.18;if(sampleSet.has("drums")&&sampleBank?.oneShots?.["drums.snare"])mixOneShot(mix,sr,snareAt,sampleBank.oneShots["drums.snare"],.52,0,.2);else noiseHit(mix,sr,snareAt,snareDuration,hook?.075:.052,plan.seed+bar*7,snareFilter)}const kickBeats=pre?[...groove.verseKick,3.5]:hook?groove.hookKick:groove.verseKick;if(inst.kick!=="none")for(const b of kickBeats){if(sampleSet.has("drums")&&sampleBank?.oneShots?.["drums.kick"])mixOneShot(mix,sr,start+beat*b,sampleBank.oneShots["drums.kick"],hook?.62:.5,0,.28);else kickHit(mix,sr,start+beat*b,hook?.255:.205,plan.seed+bar*101+Math.round(b*16),inst.kick||"kick_punch");kickEvents++}const hats=pre?groove.hookHat:hook?groove.hookHat:groove.verseHat;if(inst.hat!=="none")for(const h of hats){const hat=inst.hat||"hat_closed",level=hat==="hat_bright"?.024:hat==="hat_shaker"?.014:hat==="hat_trap"?.021:.018,filter=hat==="hat_shaker"?.35:hat==="hat_bright"?.96:hat==="hat_trap"?.88:.62;if(sampleSet.has("cymbals")&&sampleBank?.oneShots?.["cymbals.closed"]){const cymbal=h%2===0?sampleBank.oneShots["cymbals.closed"]:sampleBank.oneShots["cymbals.open"];mixOneShot(mix,sr,start+beat*h,cymbal,.2,h%2?.14:-.14,.16)}else noiseHit(mix,sr,start+beat*h,.035,profile==="afro"?level*1.15:level,plan.seed+bar*31+Math.round(h*10),filter)}if(profile==="afro"){for(const p of [.75,2.25,3.25])noiseHit(mix,sr,start+beat*p,.07,.032,plan.seed+bar*53+Math.round(p*10),.32)}if(profile==="rocktrap"){noiseHit(mix,sr,start+beat*groove.snare,.075,.045,plan.seed+bar*91,.65);if(hook)noiseHit(mix,sr,start+beat*3.5,.055,.045,plan.seed+bar*19,.7)}}
  else if(bridge&&bar%2===0&&profile!=="ambient"&&inst.bass!=="none")addNote(mix,sr,start+beat*2.5,36,.18,.07,"bass",0);
  if(inst.lead!=="none"){
  const locked=input.lockedMelody,hasEightBar=Array.isArray(locked)&&locked.some(ev=>Number.isInteger(ev.barIndexGlobal));
  if(hasEightBar){const phrase=locked.filter(ev=>ev.barIndexGlobal===bar%8);let sampled=false;for(const instrument of ["sax","violin","flute","piano","guitar"]){if(!sampleSet.has(instrument)||!sampleBank?.pitched?.[instrument])continue;const shaped=instrumentPhrase(phrase,instrument,profile,PC[plan.key]??0,plan.mode);for(const ev of shaped){const when=start+beat*ev.beat;if(when<seconds)sampled=mixRecorded(mix,sr,when,fitScale(ev.midi+(plan.section_modulations?.[sec]||0),PC[plan.key]??0,plan.mode),beat*ev.duration,(instrument==="violin"?.065:instrument==="piano"?.052:.075)*(ev.velocity??.84),sampleBank.pitched[instrument],instrument==="violin"?.2:instrument==="sax"?.04:instrument==="guitar"?.16:-.12,instrumentReleaseSeconds(instrument))||sampled}}if(!sampled)for(let i=0;i<phrase.length;i++){const ev=phrase[i],when=start+beat*ev.beat,leadMidi=fitScale(ev.midi+(plan.section_modulations?.[sec]||0),PC[plan.key]??0,plan.mode);if(when<seconds)addNote(mix,sr,when,leadMidi,beat*ev.duration,hook?.062:.045,profile==="rocktrap"?"rock":"lead",i%2?.16:-.16,(input.ensemble?.[sec]||{}).lead||"lead_synth")}}
  else if(bar%2===0){const phrase=locked||plan.phrase_variants[sec==="final_hook"?2:hook?1:0];for(let i=0;i<phrase.length;i++){const ev=phrase[i],when=start+beat*(ev.beat+(i>=4?4:0)),scaleNote=SCALES[plan.mode].includes(((ev.midi-(PC[plan.key]??0))%12+12)%12);if(scaleNote&&when<seconds){let sampled=false;for(const instrument of ["sax","violin","flute"]){if(sampleSet.has(instrument)&&sampleBank?.pitched?.[instrument])sampled=mixRecorded(mix,sr,when,ev.midi,beat*ev.duration,instrument==="violin"?.075:.09,sampleBank.pitched[instrument],instrument==="violin"?.2:instrument==="sax"?.04:-.18,instrumentReleaseSeconds(instrument))||sampled}if(!sampled)addNote(mix,sr,when,ev.midi,beat*ev.duration,hook?.062:.045,profile==="rocktrap"?"rock":"lead",i%2?.16:-.16,(input.ensemble?.[sec]||{}).lead||"lead_synth")}}}
 }
 }
 let peak=0;for(let i=0;i<mix.length;i++)peak=Math.max(peak,Math.abs(mix[i]));const premasterGain=peak>.62?.62/peak:1;for(let i=0;i<mix.length;i++)mix[i]*=premasterGain;
 const manifest={project:"SoundForge Intelligent Original Composition",engine:plan.engine,genre:plan.genre,genre_profile:profile,mood:plan.mood,bpm:plan.bpm,key:plan.key+" "+plan.mode,meter:"4/4",bars:plan.bars,duration_seconds:Number(seconds.toFixed(2)),sample_rate:sr,master_channels:2,master_bit_depth:24,composition:plan,technical_peak:peak,kick_events:kickEvents,locked_melody:!!input.lockedMelody,perceptual_status:"pending_user_listening",sample_sources:sampleBank?.source||null};return{masterAudio:mix,manifest,duration:seconds}}

export function renderMelodySample(input={}){
 const plan=composeIntelligently({...input,sampleMode:true}),sr=48000,beat=60/plan.bpm,bars=8,seconds=bars*4*beat,n=Math.ceil(seconds*sr),mix=new Float32Array(n*2),selected=[...new Set(Array.isArray(input.sampleInstruments)?input.sampleInstruments:[])],bank=input.sampleBank,seedMotif=plan.lead_motif,chords=plan.harmony,roles=[];
 if(!bank)throw Error("Реальная библиотека аудиосэмплов не загружена.");
 const addRole=id=>{if(!roles.includes(id))roles.push(id)},has=id=>selected.includes(id),root=PC[plan.key]??0,scale=SCALES[plan.mode],melody=[];
 const shifts=[0,0,2,-2,0,1,-2,0];
 const chordTone=(midi,chord)=>{let best=midi,distance=Infinity;for(let candidate=midi-12;candidate<=midi+12;candidate++){if(chord.pcs.includes(((candidate%12)+12)%12)&&Math.abs(candidate-midi)<distance){best=candidate;distance=Math.abs(candidate-midi)}}return best};
 for(let bar=0;bar<bars;bar++){
  const sec=bar<4?"verse":bar<6?"hook":"bridge",modulation=plan.section_modulations?.[sec]||0,chord=transposeChord(chords[bar%chords.length],modulation),shift=shifts[bar]+modulation,sparse=bar===6;
  const source=seedMotif.filter((ev,i)=>!sparse||i%3!==1);
  for(let i=0;i<source.length;i++){
   const ev=source[i];let midi=fitScale(ev.midi+shift,root,plan.mode);
   if(i===0||i===source.length-1&&bar%2===1)midi=chordTone(midi,chord);
   if(bar===7&&i===source.length-1)midi=chord.tones[0]+12;
   let noteBeat=ev.beat;
   if(bar%2===1&&i>0&&i<source.length-1&&i%3===1)noteBeat=Math.min(3.72,noteBeat+.125);
   const next=source[i+1],gap=next?Math.max(.25,(next.beat-noteBeat)):(4-noteBeat);
   const duration=Math.max(.28,Math.min(ev.duration,gap*.9,1.35));
   melody.push({midi,beat:Number(noteBeat.toFixed(3)),duration,barIndexGlobal:bar,velocity:ev.velocity??.84,anchor:chord.pcs.includes(((midi%12)+12)%12)});
  }
 }
 plan.seed_motif=seedMotif.map(x=>({...x}));plan.lead_motif=melody;plan.sample_bars=bars;
 const addMelodicLine=(instrument,level,octave=0,pan=0)=>{if(!has(instrument))return;const samples=bank.pitched?.[instrument];if(!samples?.length)throw Error("Нет записей инструмента: "+instrument);addRole(instrument);for(const ev of instrumentPhrase(melody,instrument,plan.genre_profile,root,plan.mode)){const at=beat*(ev.barIndexGlobal*4+ev.beat);if(at<seconds)mixRecorded(mix,sr,at,ev.midi+octave,beat*ev.duration,level*(ev.velocity??.84),samples,pan,instrumentReleaseSeconds(instrument))}};
 addMelodicLine("sax",.105,0,.04);addMelodicLine("violin",.085,0,.2);addMelodicLine("flute",.09,0,-.18);
 // Piano and guitar now play the hook as notes, not block chords.
 addMelodicLine("piano",.075,0,-.12);addMelodicLine("guitar",.068,0,.14);
 if(has("bass")){const samples=bank.pitched?.bass;if(!samples?.length)throw Error("Нет записей баса");addRole("bass");for(let bar=0;bar<bars;bar++){const chord=chords[bar%chords.length],at=beat*bar*4,rootNote=chord.tones[0]-12;mixRecorded(mix,sr,at,rootNote,beat*1.35,.105,samples,0,instrumentReleaseSeconds("bass"));mixRecorded(mix,sr,at+beat*2.5,rootNote,beat*.55,.075,samples,0,instrumentReleaseSeconds("bass"))}}
 if(has("drums")){addRole("drums");for(let bar=0;bar<bars;bar++){const start=bar*4,fill=bar===3||bar===7,kicks=({rocktrap:[0,1.5,3.25],drill:[0,1.75,3.5],afro:[0,1.33,2.5,3.33],rnb:[0,2.5],pop:[0,2],electronic:[0,1,2,3],ambient:[0],acoustic:[0,2.5],melodic:[0,1.5,3]})[plan.genre_profile]||[0,2],snares=({drill:[2.5],rnb:[3],ambient:[],acoustic:[2],afro:[1,3],rocktrap:[2],pop:[2],electronic:[2],melodic:[2]})[plan.genre_profile]||[2];for(const b of kicks)mixOneShot(mix,sr,beat*(start+b),bank.oneShots?.["drums.kick"],.58,0,.28);for(const b of snares)mixOneShot(mix,sr,beat*(start+b),bank.oneShots?.["drums.snare"],.42,0,.2);if(fill)for(const b of [3,3.5])mixOneShot(mix,sr,beat*(start+b),bank.oneShots?.["drums.clap"],.25,.08,.16)}}
 if(has("cymbals")){addRole("cymbals");for(let bar=0;bar<bars;bar++){for(const b of [0,1,2,3])mixOneShot(mix,sr,beat*(bar*4+b),bank.oneShots?.["cymbals.closed"],b===0?.22:.14,b%2?.16:-.16,.11);if(bar%2===0)mixOneShot(mix,sr,beat*bar*4,bank.oneShots?.["cymbals.open"],.2,bar%4===0?-.12:.12,.55)}}
 let peak=0;for(const x of mix)peak=Math.max(peak,Math.abs(x));const gain=peak>.62?.62/peak:1;for(let i=0;i<mix.length;i++)mix[i]*=gain;
 return{masterAudio:mix,duration:seconds,manifest:{instrument_release_seconds:{...INSTRUMENT_RELEASE_SECONDS},sample_rate:sr,duration_seconds:Number(seconds.toFixed(2)),bars,composition:plan,kind:"recorded_audio_sample_ensemble",roles,instruments:selected,instrument_count:roles.length,asset_count:bank.assetCount,melody_note_count:melody.length,melody_bars:bars,source_licenses:bank.source,technical_peak:peak*gain}};
}
export{composeIntelligently};
