import assert from "node:assert/strict";
import {composeIntelligently,renderIntelligentTrack,renderMelodySample} from "../app/composition-intelligence.js";
const brief="A bittersweet, memorable vocal-first night-time pop rap instrumental with a rising hook and space for the singer.";
const input={brief,genre:"Melodic rap / pop",mood:"sad",bpm:118,key:"A",bars:16,variation:20261210};
const samplePcm=new Float32Array(48000);for(let i=0;i<samplePcm.length;i++)samplePcm[i]=Math.sin(2*Math.PI*220*i/48000)*.2;
const pitched={};for(const id of ["sax","violin","flute","piano","guitar","bass"])pitched[id]=[{midi:60,sampleRate:48000,left:samplePcm,right:samplePcm,duration:1}];
const oneShots={};for(const id of ["drums.kick","drums.snare","drums.clap","cymbals.closed","cymbals.open"])oneShots[id]={sampleRate:48000,left:samplePcm,right:samplePcm,duration:1};
const sampleBank={pitched,oneShots,source:{melodic:"CC BY 3.0",drums:"CC0 1.0"},assetCount:11};
const plan=composeIntelligently(input);
assert.equal(plan.engine,"soundforge_genre_conditioned_composition_intelligence_v3");
assert.equal(plan.candidates.length,16,"must retain sixteen diverse candidates from a larger search");
assert.ok(plan.composition_checks.distinct_candidates>=2,"must retain genuinely distinct candidates");
assert.equal(plan.harmony.length,4);
assert.ok(plan.lead_motif.length>=6 && plan.lead_motif.length<=10,"motifs should have varied phrase lengths");
assert.equal(plan.lead_motif[0].beat,0,"melodic phrase must establish a clear downbeat");
assert.ok(plan.lead_motif.filter(n=>Number.isInteger(n.beat)).length>=3,"melody must include several stable beat anchors, not only offbeat notes");
assert.ok(plan.composition_checks.anchor_notes>=3,"strong melodic beats should resolve to harmonic anchor tones");
assert.ok(plan.lead_motif.filter(n=>Number.isInteger(n.beat)).every(n=>n.anchor),"strong beats in both phrase halves must fit their own bar's chord");
assert.ok(plan.lead_motif.filter(n=>n.barIndex===1&&Number.isInteger(n.beat)).every(n=>n.chordPcs.includes(((n.midi%12)+12)%12)),"second-bar strong beats must be anchored to the second bar harmony");
assert.ok(plan.lead_motif.every(n=>n.duration>=.32),"melody notes need enough sustain to avoid clipped, percussive stabs");
assert.ok(plan.composition_checks.unique_signatures>=8,"candidate pool must contain genuinely different pitch/rhythm fingerprints");
assert.ok(plan.composition_checks.archetypes.length>=3,"candidate pool must span multiple melodic archetypes");
assert.ok(new Set(plan.candidates.map(c=>c.rhythm.join(","))).size>=5,"candidate rhythms must not collapse to one grid");
assert.ok(new Set(plan.candidates.map(c=>c.contour.join(","))).size>=8,"candidate contours must be structurally distinct");
const scale=[0,2,4,5,7,9,11];
for(const note of plan.lead_motif)assert.ok(scale.includes(((note.midi-9)%12+12)%12),"melody note must belong to the selected minor context");
assert.equal(plan.sections.length,6);
const same=composeIntelligently(input);
assert.deepEqual(plan.lead_motif,same.lead_motif,"same input and variation must be reproducible");
const changed=composeIntelligently({...input,variation:20261211});
assert.notEqual(plan.seed,changed.seed,"a new generation must search a different candidate pool");
assert.notDeepEqual(plan.candidates.map(c=>c.signature),changed.candidates.map(c=>c.signature),"new variation must produce different musical ideas, not merely a reordered phrase");
const bright=composeIntelligently({...input,mood:"bright",mode:undefined,variation:2});
assert.equal(bright.mode,"major");
assert.equal(composeIntelligently({...input,mood:"bright",mode:"minor",variation:3}).mode,"minor");
assert.equal(composeIntelligently({...input,genre:"Drill"}).genre_profile,"drill");
assert.equal(composeIntelligently({...input,genre:"Trap rock"}).genre_profile,"rocktrap");
assert.equal(composeIntelligently({...input,genre:"Afro-pop"}).genre_profile,"afro");
assert.equal(composeIntelligently({...input,genre:"Ambient cinematic"}).genre_profile,"ambient");
const genreCases=[
 {genre:"Trap rock",profile:"rocktrap",mode:"minor"},
 {genre:"Drill",profile:"drill",mode:"harmonicMinor"},
 {genre:"Afro-pop",profile:"afro",mode:"dorian"},
 {genre:"R&B",profile:"rnb",mode:"dorian"},
 {genre:"Pop",profile:"pop",mode:"major"},
 {genre:"Electronic",profile:"electronic",mode:"dorian"},
 {genre:"Ambient cinematic",profile:"ambient",mode:"minor"},
 {genre:"Acoustic",profile:"acoustic",mode:"major"}
];
const genrePlans=genreCases.map(g=>composeIntelligently({...input,genre:g.genre,mode:undefined,variation:17}));
for(let i=0;i<genreCases.length;i++){
 const p=genrePlans[i],g=genreCases[i];
 assert.equal(p.genre_profile,g.profile,"each genre must select its own composition profile");
 assert.equal(p.mode,g.mode,"genre profile must select its own default tonal mode");
 assert.equal(p.genre_rules.melodic_contours,4);
 assert.equal(p.genre_rules.rhythm_families>=3,true);
 assert.equal(p.composition_checks.genre_conditioned,true);
 assert.ok(Object.values(p.section_modulations).some(x=>x!==0)||g.profile==="acoustic","genre must expose its harmonic modulation map");
}
assert.ok(new Set(genrePlans.map(p=>p.lead_motif.map(n=>n.midi).join(","))).size>=6,"genres must produce different melodic note sequences");
assert.ok(new Set(genrePlans.map(p=>p.progression.join(","))).size>=5,"genres must use distinct harmonic progression families");
assert.ok(new Set(genrePlans.map(p=>p.candidates[0].rhythm.join(","))).size>=5,"genres must use distinct rhythmic phrase grammars");

const sample=renderMelodySample({...input,sampleInstruments:["drums","cymbals","sax","violin"],sampleBank});
assert.ok(sample.masterAudio instanceof Float32Array);assert.equal(sample.manifest.kind,"recorded_audio_sample_ensemble");assert.equal(sample.manifest.asset_count,11);assert.equal(sample.manifest.source_licenses.melodic,"CC BY 3.0");
assert.deepEqual(sample.manifest.roles,["sax","violin","drums","cymbals"]);assert.equal(sample.manifest.instrument_count,4);
const pianoOnly=renderMelodySample({...input,sampleInstruments:["piano"],sampleBank});
const saxOnly=renderMelodySample({...input,sampleInstruments:["sax"],sampleBank});
const violinOnly=renderMelodySample({...input,sampleInstruments:["violin"],sampleBank});
const fluteOnly=renderMelodySample({...input,sampleInstruments:["flute"],sampleBank});
const guitarOnly=renderMelodySample({...input,sampleInstruments:["guitar"],sampleBank});
assert.notDeepEqual(saxOnly.masterAudio,violinOnly.masterAudio,"sax and violin need independent melodic phrasing");
assert.notDeepEqual(saxOnly.masterAudio,fluteOnly.masterAudio,"sax and flute need independent melodic phrasing");
assert.notDeepEqual(pianoOnly.masterAudio,guitarOnly.masterAudio,"piano and guitar need independent rhythmic voicing");assert.ok(pianoOnly.manifest.melody_note_count>=40,"piano must play the eight-bar melody, not block chords");assert.ok(pianoOnly.masterAudio.some(x=>Math.abs(x)>0));
assert.deepEqual(pianoOnly.manifest.instrument_release_seconds,{sax:.42,violin:1.35,flute:.62,piano:1.05,guitar:.48,bass:.22},"each melodic instrument must have its own release time");
assert.ok(pianoOnly.manifest.instrument_release_seconds.violin>pianoOnly.manifest.instrument_release_seconds.guitar,"violin tail should be longer than guitar");
assert.ok(pianoOnly.manifest.instrument_release_seconds.piano>pianoOnly.manifest.instrument_release_seconds.bass,"piano tail should be longer than bass");
const firstPianoNote=pianoOnly.manifest.composition.lead_motif.find(n=>n.barIndexGlobal===0);
const releaseStart=Math.floor((firstPianoNote.beat*60/118+firstPianoNote.duration*60/118+.035)*48000)*2;
const releaseEnd=Math.min(pianoOnly.masterAudio.length,releaseStart+Math.floor(.12*48000)*2);
assert.ok(pianoOnly.masterAudio.slice(releaseStart,releaseEnd).some(x=>Math.abs(x)>1e-7),"piano audio must continue into its release tail");
const cymbalOnly=renderMelodySample({...input,sampleInstruments:["cymbals"],sampleBank});
assert.deepEqual(cymbalOnly.manifest.roles,["cymbals"],"checkbox selection must render only the chosen instrument");
assert.ok(cymbalOnly.masterAudio.some(x=>Math.abs(x)>0),"cymbal-only sample must contain audio");
const sampleAlt=renderMelodySample({...input,variation:20261211,sampleInstruments:["guitar","bass"],sampleBank});
assert.notDeepEqual(sample.masterAudio,sampleAlt.masterAudio,"different sample instrument selections must render different audio");
assert.equal(sample.manifest.bars,8,"sample preview must be eight full bars");assert.ok(Math.abs(sample.manifest.duration_seconds-32*60/118)<0.01,"eight bars in 4/4 must last 32 beats");assert.ok(sample.manifest.melody_note_count>=40,"sample must contain a continuous eight-bar melody, not two chord stabs");assert.equal(sample.manifest.melody_bars,8);assert.deepEqual([...new Set(sample.manifest.composition.lead_motif.map(n=>n.barIndexGlobal))],[0,1,2,3,4,5,6,7],"melody must cover all eight bars");assert.ok(sample.manifest.composition.lead_motif.every(n=>n.duration>=.2&&n.beat>=0&&n.beat<4),"each bar must contain playable note events");assert.ok(sample.manifest.duration_seconds>0);
const rendered=renderIntelligentTrack({...input,bars:16,sampleBank,sampleInstruments:["drums","cymbals","sax","violin"],lockedMelody:sample.manifest.composition.lead_motif,ensemble:{hook:{bass:"bass_pick",harmony:"piano_grand",kick:"kick_deep",hat:"hat_bright",lead:"lead_guitar"}}});
assert.ok(rendered.masterAudio instanceof Float32Array);
assert.equal(rendered.manifest.sample_rate,48000);
assert.equal(rendered.manifest.genre_profile,"pop");
assert.equal(rendered.manifest.master_channels,2);
assert.ok(Math.abs(rendered.manifest.duration_seconds-16*4*60/118)<0.01);
assert.equal(rendered.masterAudio.length,Math.ceil(rendered.duration*48000)*2);
for(let i=0;i<rendered.masterAudio.length;i+=997)assert.ok(Number.isFinite(rendered.masterAudio[i]),"render must not contain NaN or Infinity");
assert.ok(rendered.manifest.composition.composition_checks.candidate_count===48);
assert.ok(rendered.manifest.technical_peak<=.621,"premaster must retain headroom instead of clipping");
assert.ok(rendered.manifest.kick_events>0,"non-ambient arrangement must contain dedicated audible kick events");assert.equal(rendered.manifest.locked_melody,true,"full track must retain the approved melody sample");
const altEnsemble=renderIntelligentTrack({...input,bars:16,lockedMelody:sample.manifest.composition.lead_motif,ensemble:{hook:{bass:"bass_sub",harmony:"piano_felt",kick:"kick_soft",hat:"hat_shaker",lead:"lead_piano"}}});assert.notDeepEqual(rendered.masterAudio,altEnsemble.masterAudio,"per-section ensemble choices must alter the rendered sound");
console.log("Composition intelligence OK: 48 searched candidates / 16 distinct options, tonal checks, mood-aware harmony, reproducibility, variation, arrangement and finite 48 kHz stereo render.");
