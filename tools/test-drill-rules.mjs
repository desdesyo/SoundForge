import assert from "node:assert/strict";
import fs from "node:fs";
const source=fs.readFileSync(new URL("../app/drill.js",import.meta.url),"utf8");
const mod=await import(new URL("../app/drill.js",import.meta.url));
const catalog=JSON.parse(fs.readFileSync(new URL("../templates/catalog.json",import.meta.url),"utf8"));
const template=catalog.templates.find(x=>x.id==="drill_beat_v1");
assert.ok(template,"Drill template exists");
const result=mod.validateDrillTemplate(template);
assert.equal(result.valid,true);
assert.equal(result.tempo,142);
assert.equal(result.bars,32);
assert.equal(result.style,"uk_drill");
assert.equal(template.recipe.genre_rules.canon_version,"uk_drill_production_v1");
assert.equal(template.recipe.genre_rules.glass_bell_default_forbidden,true);
assert.equal(template.recipe.genre_rules.supporting_layers_required,true);
assert.equal(template.recipe.genre_rules.dynamic_velocity_required,true);
assert.ok(template.recipe.genre_rules.instrument_roles_min>=3);
assert.equal(template.recipe.arrangement.hat_patterns_beats.length,4);
assert.equal(catalog.genre_knowledge_base.policy,"mandatory_before_every_genre_beat_generation");
assert.ok(catalog.genre_knowledge_base.profiles.uk_drill);
assert.ok(catalog.genre_knowledge_base.profiles.brooklyn_ny_drill);
assert.ok(catalog.genre_knowledge_base.profiles.chicago_drill);

const roadmap=catalog.genre_knowledge_base.development_roadmap;
assert.ok(roadmap,"Mandatory UK Drill development roadmap must be wired into genre knowledge base");
assert.equal(roadmap.document,".internal/UK_DRILL_PRODUCTION_ROADMAP.md");
assert.deepEqual(roadmap.phase_order,["P0","P1","P2","P3","P4"]);
assert.equal(roadmap.active_phase,"P0");
assert.equal(roadmap.later_phases_blocked_until_previous_acceptance,true);
assert.equal(roadmap.perceptual_approval_required,true);

assert.ok(catalog.genre_knowledge_base.sources.length>=5);
for(const mutate of [t=>{t.recipe.bpm=120},t=>{t.recipe.genre_rules.bass_glide=false},t=>{t.recipe.dsp.bass.monophonic=false},t=>{t.recipe.arrangement.snare_beat=1},t=>{t.recipe.arrangement.sections=t.recipe.arrangement.sections.filter(s=>s.name!=="hook")},
 t=>{t.recipe.genre_rules.hat_pattern_family="straight_eighths"},
 t=>{t.recipe.genre_rules.glass_bell_default_forbidden=false},
 t=>{t.recipe.arrangement.hat_patterns_beats=[[0,.5,1,1.5,2,2.5,3,3.5]]}]){const bad=structuredClone(template);mutate(bad);assert.throws(()=>mod.validateDrillTemplate(bad));}

const rendered=mod.renderDrillProject(template,12345,{operation:"test"});
assert.equal(rendered.genreValidation.valid,true);
assert.equal(rendered.manifest.bass.monophonic,true);
assert.equal(rendered.manifest.bass.slide_count,12);
assert.equal(rendered.manifest.production_profile,"uk_drill_production_v1");
assert.equal(rendered.manifest.hat_programming.pattern_variants,4);
assert.equal(rendered.manifest.hat_programming.changed_every_bars,2);
assert.equal(rendered.manifest.mix_requirements.mono_sub,true);
assert.ok(rendered.files.includes("sounds/dark_minor_pluck.wav"),"UK Drill lead must use a dark minor palette, not a default glass bell");
assert.ok(rendered.files.includes("sounds/supporting_dark_piano.wav"),"A quiet supporting piano voice is mandatory");
assert.ok(rendered.files.includes("sounds/hook_strings.wav"),"Restrained hook strings are mandatory");
assert.ok(rendered.manifest.instrument_layers.role_separation,"Supporting instruments must have distinct roles");
assert.ok(rendered.manifest.instrument_layers.dynamic_velocity,"Per-hit and per-phrase dynamics must be active");
assert.ok(rendered.manifest.stems.includes("supporting_piano.wav")&&rendered.manifest.stems.includes("hook_strings.wav"),"Supporting layers must be independently mixable");
assert.ok(rendered.manifest.stems.includes("independent_counter_melody.wav"),"P0 must export an independent counter-melody stem");
const composition=rendered.manifest.composition;
assert.equal(composition.engine,"chord_aware_section_phrase_engine_v1");
assert.ok(composition.chord_progression.length>=4,"P0 composition must declare chord movement");
assert.ok(composition.lead_phrase_events>40,"Lead must contain a developed multi-event phrase, not a short repeated loop");
assert.ok(composition.lead_phrase_variants.length>=3,"Sections must use distinct phrase variants");
assert.ok(composition.lead_events.every(e=>e.midi>=65&&e.midi<=84),"Lead notes must stay in the defined upper register");
assert.ok(composition.counter_melody.independent&&composition.counter_melody.events>20,"Counter-melody must be an audible independent line");
assert.ok(composition.counter_events.every(e=>e.midi<65),"Counter-melody must occupy its own lower register, not double the lead");
assert.ok(composition.section_transformations.some(x=>x.name==="verse"&&x.vocal_space==="wide"),"Verse must preserve vocal space");
assert.ok(composition.section_transformations.some(x=>x.name==="bridge"&&x.transformation==="harmonic_tension_breakdown"&&x.vocal_space==="wide"),"P0 bridge must create a distinct low-density contrast with vocal space");
assert.ok(composition.lead_events.some(e=>e.section==="bridge"&&e.kind==="tension_note"),"Bridge must introduce a deliberate non-chord tension note");
assert.ok(composition.lead_events.some(e=>e.section==="bridge"&&e.kind==="tension_resolution"),"Bridge tension must resolve into a chord tone");
assert.equal(composition.voice_leading.policy,"prefer nearest active chord tone when authored leap exceeds a perfect fifth");
assert.ok(composition.voice_leading.max_leap_semitones<=12,"Lead voice-leading must avoid octave-plus jumps");
assert.ok(composition.section_transformations.some(x=>x.name==="hook_b"&&x.transformation==="developed_hook"),"Second hook must have its own development");
assert.equal(template.recipe.arrangement.sections.find(s=>s.name==="verse").bars[1],15,"Verse must leave room for the four-bar bridge");
assert.deepEqual(template.recipe.arrangement.sections.find(s=>s.name==="bridge").bars,[16,19],"Bridge must occupy a distinct four-bar section");
assert.ok(composition.turnarounds.length>=6,"Phrase endings must lead into the next harmonic bar");
assert.ok(composition.lead_events.some(e=>e.kind==="diatonic_passing_tone"),"P0 must use controlled minor-scale passing tones");
assert.ok(composition.lead_events.some(e=>e.kind==="pickup"),"Phrase turnarounds must include pickups");
assert.ok(composition.lead_events.some(e=>e.kind==="resolution"&&e.bar===32),"The outro must resolve the composition");
assert.ok(rendered.files.includes("stems/independent_counter_melody.wav"),"Counter-melody stem must be exported");
assert.ok(rendered.manifest.hat_programming.phrase_rolls,"phrase-end triplet rolls are mandatory");
const preview=mod.renderDrillProject(template,12345,{operation:"preview"});
assert.equal(preview.data,null,"mobile preview must not allocate a ZIP archive");
assert.ok(preview.masterAudio.every(Number.isFinite),"preview audio must be finite");
assert.equal(preview.manifest.production_profile,"uk_drill_production_v1");
assert.ok(rendered.peak>0.1 && rendered.peak<=0.892,"master must retain headroom below -1 dBFS");
assert.ok(rendered.masterAudio.every(Number.isFinite),"master must not contain NaN/Infinity");
assert.equal(rendered.masterAudio.length%2,0,"master must be stereo interleaved");
const frameCount=rendered.masterAudio.length/2;
assert.ok(Math.abs(frameCount/48000-(32*4*60/142))<0.01,"render duration must match 32 bars");
let quietWindows=0,totalWindows=0;
for(let start=0;start<frameCount;start+=4800){
 let energy=0,count=Math.min(4800,frameCount-start);
 for(let i=0;i<count;i++){const l=rendered.masterAudio[(start+i)*2],r=rendered.masterAudio[(start+i)*2+1];energy+=(l*l+r*r)*0.5}
 if(Math.sqrt(energy/count)<0.0002)quietWindows++;
 totalWindows++;
}
assert.ok(quietWindows/totalWindows<0.01,"arrangement must not contain unexplained near-silent gaps");
console.log("Drill OK: genre guard, deterministic render, repeating arrangement, stereo master headroom and gap check passed.");



const sexyTemplate=catalog.templates.find(x=>x.id==="sexy_drill_beat_v1");
assert.ok(sexyTemplate,"Dedicated Sexy Drill template exists");
const sexyValidation=mod.validateSexyDrillTemplate(sexyTemplate);
assert.equal(sexyValidation.valid,true);
assert.equal(sexyValidation.style,"sexy_drill_rnb");
assert.equal(sexyValidation.tempo,142);
assert.equal(sexyValidation.bars,96);
assert.throws(()=>mod.validateSexyDrillTemplate(template),"UK Drill template must not pass Sexy Drill validation");
for(const mutate of [
 t=>{t.recipe.genre_rules.warm_rnb_palette=false},
 t=>{t.recipe.genre_rules.sustained_pad_required=false},
 t=>{t.recipe.genre_rules.counter_melody_required=false},
 t=>{t.recipe.genre_rules.afro_percussion_required=false},
 t=>{t.recipe.genre_rules.night_atmosphere_required=false},
 t=>{t.recipe.genre_rules.fixed_drum_groove_required=false},
 t=>{t.recipe.genre_rules.hat_rolls_per_4_bars_min=0},
 t=>{t.recipe.genre_rules.melodic_phrase_variants_min=1},
 t=>{t.recipe.genre_rules.spectral_role_separation_required=false},
 t=>{t.recipe.genre_rules.bass_grace_pickup_required=false},
 t=>{t.recipe.dsp.afro_percussion.shaker_level=0},
 t=>{t.recipe.bars=32},
 t=>{t.recipe.genre_rules.stable_flow_required=false},
 t=>{t.recipe.dsp.bass.monophonic=false},
 t=>{t.recipe.arrangement.sections=t.recipe.arrangement.sections.filter(s=>s.name!=="hook")}
]){const bad=structuredClone(sexyTemplate);mutate(bad);assert.throws(()=>mod.validateSexyDrillTemplate(bad))}
const sexy=mod.renderSexyDrillProject(sexyTemplate,731904,{operation:"test"});
assert.equal(sexy.genreValidation.valid,true);
assert.equal(sexy.manifest.project,"SoundForge · Sexy Drill / Night City v21");
assert.equal(sexy.manifest.production_profile,"night_city_commercial_drill_v1");
assert.ok(sexy.manifest.production_axes.includes("new G-sharp-minor neon hook")&&sexy.manifest.production_axes.includes("hard punchy drill drums"));
assert.equal(sexy.manifest.jersey_club_switch,false);
assert.equal(sexy.manifest.bass.monophonic,true);
assert.equal(sexy.manifest.bass.warm,true);
assert.ok(sexy.manifest.duration_seconds>=150&&sexy.manifest.duration_seconds<=180,"Sexy Drill duration must be 2:30–3:00");
assert.equal(sexy.manifest.bass.slide_events,2,"Bass slides must be rare grace-note pickups immediately before the two drops");
assert.equal(sexy.manifest.bass.only_before_drops,true);
assert.ok(sexy.manifest.hat_roll_hits>=40,"stable groove may use short phrase-end hat rolls without changing the drum pattern");
assert.ok(sexy.manifest.melodic_variation_events>=80,"Sexy Drill must vary lead phrases across the arrangement");
assert.equal(sexy.manifest.frequency_role_separation,true,"harmonic, lead and atmosphere roles must use separated frequency ranges");
assert.ok(sexy.manifest.afro_percussion.includes("conga")&&sexy.manifest.afro_percussion.includes("shekere"),"Afro percussion stack required");
assert.equal(sexy.manifest.stable_flow,true,"rap flow must remain stable");
assert.equal(sexy.manifest.fixed_drum_groove,true,"one repeating drum groove must be used throughout");
assert.equal(sexy.manifest.relief_sections,true,"the arrangement must contain real low-density relief");
assert.ok(sexy.mixMetrics.relief_drums_rms<sexy.mixMetrics.drums_rms*.4,"breakdown must create a clearly lighter drum texture, not full-track pressure");
assert.ok(sexy.mixMetrics.relief_bass_rms<1e-8,"breakdown relief must actually remove the bass bus");
assert.equal(sexy.manifest.flow_variation,false,"flow must not switch between sections");
assert.equal(sexy.manifest.jersey_club_switch,false,"no genre/drum switch");
console.log("Sexy Drill mix metrics:",JSON.stringify(sexy.mixMetrics));
assert.ok(sexy.mixMetrics.bass_to_lead_db<0&&sexy.mixMetrics.bass_to_lead_db>-13,"808 must be audible but must not dominate the lead instrument bus");
assert.ok(sexy.mixMetrics.pad_rms>0.00015,"sustained synth pad must be audible without washing out the mix");
assert.ok(sexy.mixMetrics.night_atmosphere_rms>0.0002,"evolving night-air atmosphere must have audible energy");
assert.ok(sexy.files.includes("stems/night_atmosphere.wav"),"separate night atmosphere stem required");
assert.ok(sexy.files.includes("stems/soulful_ornamental_motif.wav"),"soulful ornamental counter-melody stem required");
assert.ok(sexy.files.includes("stems/retro_analog_synth.wav"),"retro analog synth stem required");
assert.ok(sexy.files.includes("stems/cinematic_power_stabs.wav"),"cinematic power stabs stem required");
assert.ok(sexy.files.includes("stems/neon_city_hook.wav"),"new neon-city signature hook stem required");
assert.ok(sexy.files.includes("stems/city_glow.wav"),"wide city-glow atmosphere stem required");
assert.ok(sexy.files.includes("sounds/neon_bell.wav"),"new neon-bell sound source required");
assert.ok(sexy.mixMetrics.neon_hook_rms>0.00002,"new neon hook must be audible");
assert.ok(sexy.mixMetrics.city_glow_rms>0.00002,"new city-night texture must be audible");
assert.ok(sexy.mixMetrics.soul_motif_rms>0.00002,"soulful counter-melody must render audible energy");
assert.ok(sexy.mixMetrics.retro_synth_rms>0.00002,"retro synth layer must render audible energy");
assert.ok(sexy.files.includes("stems/soulful_ornamental_motif.wav"),"soulful ornamental counter-melody stem required");
assert.ok(sexy.files.includes("stems/retro_analog_synth.wav"),"retro analog synth stem required");
assert.ok(sexy.files.includes("stems/cinematic_power_stabs.wav"),"cinematic power stabs stem required");
assert.ok(sexy.mixMetrics.soul_motif_rms>0.00002,"soulful counter-melody must render audible energy");
assert.ok(sexy.mixMetrics.retro_synth_rms>0.00002,"retro synth layer must render audible energy");
assert.ok(sexy.files.includes("sounds/night_air.wav"),"night-air source export required");
assert.ok(sexy.files.includes("sounds/hat_roll.wav"),"short hi-hat roll source export required");
assert.ok(sexy.mixMetrics.afro_percussion_rms>0.0005,"Afro percussion bus must be audibly present");
assert.equal(sexy.mixMetrics.bass_slide_events,2,"only two rendered bass grace-note pickups are allowed");
assert.ok(sexy.mixMetrics.hat_roll_hits>=40,"phrase-end hat rolls must be rendered");
assert.ok(sexy.mixMetrics.melodic_variation_events>=80,"new lead motif must remain audible throughout");
assert.ok(sexy.mixMetrics.lead_rms>0.0005,"lead instrument bus must be audibly present");
assert.ok(sexy.mixMetrics.kick_to_music_db<8,"kick must not dominate the melodic music bus");
assert.ok(sexy.files.includes("stems/warm_synth_pad.wav"),"dedicated sustained pad stem required");
assert.ok(sexy.files.includes("stems/afro_percussion.wav"),"dedicated Afro percussion stem required");
assert.ok(sexy.files.includes("sounds/night_guitar.wav"),"new night guitar source required");
assert.ok(sexy.peak>0.1&&sexy.peak<=0.892,"Sexy Drill master must retain -1 dBFS ceiling");
assert.ok(sexy.masterAudio.every(Number.isFinite),"Sexy Drill master must not contain NaN/Infinity");
assert.equal(sexy.masterAudio.length%2,0,"Sexy Drill master must be stereo interleaved");
const sexyFrames=sexy.masterAudio.length/2;
assert.ok(Math.abs(sexyFrames/48000-(96*4*60/142))<0.01,"Sexy Drill duration must match 96 bars (2:30–3:00)");
assert.ok(sexy.files.some(x=>x.includes("rhodes_and_strings")),"Rhodes/strings stem required");
assert.ok(sexy.files.some(x=>x.includes("lead_guitar_and_arp")),"Lead/guitar/arp stem required");
assert.ok(sexy.files.some(x=>x.includes("vocal_texture")),"Original vocal texture stem required");
assert.ok(sexy.files.some(x=>x.endsWith(".wav")),"Sexy Drill WAV assets required");
let sexyQuiet=0,sexyWindows=0;
for(let start=0;start<sexyFrames;start+=4800){
 let energy=0,count=Math.min(4800,sexyFrames-start);
 for(let i=0;i<count;i++){const l=sexy.masterAudio[(start+i)*2],rr=sexy.masterAudio[(start+i)*2+1];energy+=(l*l+rr*rr)*.5}
 if(Math.sqrt(energy/count)<.0002)sexyQuiet++;
 sexyWindows++;
}
console.log("Sexy Drill quiet-window ratio:",sexyQuiet/sexyWindows); assert.ok(sexyQuiet/sexyWindows<.02,"Sexy Drill arrangement must not contain unexplained near-silent gaps");
console.log("Sexy Drill OK: night-city hook, punchy mix buses, stable flow, fixed groove, bass grace notes, relief and master checks passed.");


// Independent melodic-rap reference composition: does not use the rejected v21 arrangement.
const referenceTemplate=catalog.templates.find(x=>x.id==="melodic_rap_reference_v1");
assert.ok(referenceTemplate,"Independent melodic rap template exists");
const referenceValidation=mod.validateReferenceBeatTemplate(referenceTemplate);
assert.equal(referenceValidation.valid,true);
assert.equal(referenceValidation.key,"D major");
assert.equal(referenceValidation.tempo,104);
assert.equal(referenceValidation.bars,72);
const reference=mod.renderReferenceBeatProject(referenceTemplate,912604,{operation:"preview"});
const originalTemplate=catalog.templates.find(x=>x.id==="uk_garage_glass_arcade_v1");
assert.ok(originalTemplate,"Independent Glass Arcade template exists");
const originalValidation=mod.validateOriginalBeatTemplate(originalTemplate);
assert.equal(originalValidation.valid,true);
assert.equal(originalValidation.key,"F# minor");
assert.equal(originalValidation.tempo,132);
assert.equal(originalValidation.bars,64);
const originalBeat=mod.renderReferenceBeatProject(originalTemplate,731942,{operation:"preview",instrument_variant:"warm_analog_pluck",release_version:"3.0"});
assert.equal(originalBeat.manifest.version,"3.0");
assert.equal(originalBeat.manifest.project,"SoundForge · Glass Arcade UK Garage v3.0 · Original Composition");
assert.equal(originalBeat.manifest.production_profile,"uk_garage_glass_arcade_original_v1");
assert.equal(originalBeat.manifest.key,"F# minor");
assert.equal(originalBeat.manifest.bpm,132);
assert.equal(originalBeat.manifest.chord_progression,"F#m9 – Dmaj7 – Aadd9 – E6");
assert.notEqual(originalBeat.manifest.chord_progression,reference.manifest.chord_progression,"New beat must not reuse prior progression");
assert.notDeepEqual(originalBeat.manifest.arrangement,reference.manifest.arrangement,"New beat must have a distinct section map");
assert.ok(originalBeat.metrics.lead_notes>30,"New lead motif must be actively arranged");
assert.ok(originalBeat.metrics.bass_notes>50,"New bassline must be actively arranged");
assert.ok(originalBeat.metrics.verse_groove_hits===0,"New two-step groove must not inherit melodic-rap groove counters");
assert.ok(originalBeat.masterAudio.every(Number.isFinite),"New master must contain finite samples");
assert.ok(originalBeat.peak>0.1&&originalBeat.peak<=0.892,"New master must retain -1 dBFS ceiling");
assert.equal(originalBeat.data,null,"Preview must not allocate an export archive");
assert.ok(originalBeat.manifest.mix.includes("no borrowed Night Drive motifs"),"New composition must explicitly forbid reusing prior work");
console.log("Glass Arcade v3.0 originality, independent key/progression/arrangement, 2-step groove and master checks passed.");


assert.equal(reference.manifest.project,"SoundForge · Night Drive Melodic Rap v1.1");
assert.equal(reference.manifest.production_profile,"melodic_rap_reference_v1");
assert.equal(reference.manifest.chord_progression,"Bm7 – Gmaj7 – Dadd9 – Aadd9");
assert.equal(reference.manifest.drum_grooves.verse.includes("quarter-note hat"),true);
assert.equal(reference.manifest.drum_grooves.drop.includes("eighth-note hats"),true);
assert.ok(reference.metrics.verse_groove_hits>0&&reference.metrics.drop_groove_hits>reference.metrics.verse_groove_hits/2,"Verse and drop must use distinct drum grooves");
assert.ok(reference.metrics.hat_rolls>=8,"Only occasional phrase-end hat rolls are used");
assert.ok(reference.metrics.lead_notes>10,"Melodic hooks must render");
assert.ok(reference.metrics.bass_notes>20,"Bass must have varied chord-aware movement");
assert.ok(reference.peak>0.1&&reference.peak<=0.892,"Reference master must stay below -1 dBFS");
assert.ok(reference.masterAudio.every(Number.isFinite),"Reference master must not contain NaN/Infinity");
assert.equal(reference.masterAudio.length%2,0,"Reference master must be stereo");
const referenceFrames=reference.masterAudio.length/2;
assert.ok(Math.abs(referenceFrames/48000-(72*4*60/104))<0.01,"Reference beat duration must match 72 bars");
assert.equal(reference.data,null,"Preview must not allocate a large export archive");

const analogPreview=mod.renderReferenceBeatProject(referenceTemplate,912604,{operation:"preview",instrument_variant:"warm_analog_pluck"});
assert.equal(analogPreview.manifest.project,"SoundForge · Night Drive Melodic Rap v1.2 · Warm Analog Pluck");
assert.equal(analogPreview.manifest.version,"1.2");
assert.equal(analogPreview.manifest.lead_instrument,"Warm Analog Pluck · rounded low-pass synth, soft pitch bloom, short decay");
assert.ok(analogPreview.files.includes("stems/warm_analog_pluck_hook.wav"),"v1.2 must export its distinct lead stem");
assert.ok(analogPreview.files.includes("sounds/warm_analog_pluck.wav"),"v1.2 must export its individual lead source");
assert.equal(analogPreview.manifest.chord_progression,reference.manifest.chord_progression,"v1.2 must preserve the approved harmony");
assert.equal(analogPreview.manifest.bass_timing.drop_entry_beats,reference.manifest.bass_timing.drop_entry_beats,"v1.2 must preserve v1.1 bass timing");
assert.ok(analogPreview.masterAudio.every(Number.isFinite),"v1.2 master must contain only finite samples");
assert.ok(analogPreview.peak>0.1&&analogPreview.peak<=0.892,"v1.2 master must retain -1 dBFS ceiling");
assert.equal(analogPreview.data,null,"v1.2 preview must not allocate an export archive");
const expressivePreview=mod.renderReferenceBeatProject(referenceTemplate,912604,{operation:"preview",instrument_variant:"expressive_electric_guitar"});
const guitarV15=mod.renderReferenceBeatProject(referenceTemplate,912604,{operation:"preview",instrument_variant:"expressive_electric_guitar",release_version:"1.5"});
const guitarV16=mod.renderReferenceBeatProject(referenceTemplate,912604,{operation:"preview",instrument_variant:"expressive_electric_guitar",release_version:"1.6"});
const guitarV17=mod.renderReferenceBeatProject(referenceTemplate,912604,{operation:"preview",instrument_variant:"expressive_electric_guitar",release_version:"1.7"});
const guitarV18=mod.renderReferenceBeatProject(referenceTemplate,912604,{operation:"preview",instrument_variant:"expressive_electric_guitar",release_version:"1.8"});
const guitarV19=mod.renderReferenceBeatProject(referenceTemplate,912604,{operation:"preview",instrument_variant:"expressive_electric_guitar",release_version:"1.9"});
const danceV20=mod.renderReferenceBeatProject(referenceTemplate,912604,{operation:"preview",instrument_variant:"expressive_electric_guitar",release_version:"2.0"});
assert.equal(danceV20.manifest.version,"2.0");
assert.equal(danceV20.manifest.bpm,112);
assert.equal(danceV20.manifest.production_profile,"melodic_rap_dance_v2");
assert.equal(danceV20.metrics.guitar_note_release_seconds,.62);
assert.equal(danceV20.metrics.guitar_reverb_seconds,0);
assert.ok(danceV20.metrics.bass_rms>guitarV19.metrics.bass_rms*.9,"v2.0 bass must remain strong and audible");
assert.ok(danceV20.metrics.lead_rms<guitarV19.metrics.lead_rms,"v2.0 guitar must sit behind the groove");
assert.ok(danceV20.masterAudio.every(Number.isFinite));
assert.ok(danceV20.peak>0.1&&danceV20.peak<=0.892);
assert.equal(danceV20.data,null);
assert.equal(guitarV19.manifest.version,"1.9");
assert.equal(guitarV19.metrics.guitar_note_release_seconds,4.8);
assert.equal(guitarV19.metrics.guitar_reverb_seconds,2.2);
assert.equal(guitarV19.metrics.guitar_metallic_partials,guitarV18.metrics.guitar_metallic_partials);
assert.equal(guitarV19.metrics.lead_notes,guitarV18.metrics.lead_notes,"v1.9 must not change guitar notes");
assert.equal(guitarV19.metrics.intro_lead_notes,guitarV18.metrics.intro_lead_notes);
assert.ok(guitarV19.manifest.mix.includes("dense wash"),"v1.9 must keep the guitar tail clear");
assert.ok(guitarV19.masterAudio.every(Number.isFinite));
assert.ok(guitarV19.peak>0.1&&guitarV19.peak<=0.892);
assert.equal(guitarV18.manifest.version,"1.8");
assert.equal(guitarV18.metrics.guitar_note_release_seconds,6.2);
assert.equal(guitarV18.metrics.guitar_reverb_seconds,2.8);
assert.equal(guitarV18.metrics.guitar_metallic_partials,"7.035x / 9.12x / 11.26x");
assert.equal(guitarV18.metrics.guitar_release_shape,"6.2-second smooth exponential fade");
assert.equal(guitarV18.metrics.intro_lead_notes,1,"v1.8 must preserve the sparse v1.7 intro");
assert.equal(guitarV18.metrics.lead_notes,guitarV17.metrics.lead_notes,"v1.8 must preserve the v1.7 guitar note arrangement");
assert.ok(guitarV18.manifest.mix.includes("6.2 seconds"));
assert.ok(guitarV18.manifest.mix.includes("metallic string partials"));
assert.ok(guitarV18.manifest.rendered_duration_seconds>guitarV18.manifest.duration_seconds+6);
assert.ok(guitarV18.masterAudio.every(Number.isFinite),"v1.8 master must contain finite samples");
assert.ok(guitarV18.peak>0.1&&guitarV18.peak<=0.892,"v1.8 master must retain -1 dBFS peak ceiling");
assert.equal(guitarV17.manifest.version,"1.7");
assert.equal(guitarV17.metrics.guitar_note_release_seconds,1.8);
assert.equal(guitarV17.metrics.guitar_reverb_seconds,1.8);
assert.ok(guitarV17.metrics.guitar_hook_contour.includes("3-1-2")&&guitarV17.metrics.guitar_hook_contour.includes("3-2-1"));
assert.equal(guitarV17.metrics.intro_lead_notes,1,"v1.7 intro should contain only one late guitar pickup");
assert.ok(guitarV17.metrics.lead_notes>30&&guitarV17.metrics.lead_notes<120,"v1.7 should keep guitar varied but not overactive");
assert.ok(guitarV17.manifest.mix.includes("no tail tremolo"));
assert.ok(guitarV17.masterAudio.every(Number.isFinite),"v1.7 master must contain finite samples");
assert.ok(guitarV17.peak>0.1&&guitarV17.peak<=0.892,"v1.7 master must retain -1 dBFS peak ceiling");
assert.equal(guitarV16.manifest.version,"1.6");
assert.equal(guitarV16.metrics.guitar_note_release_seconds,1.6);
assert.equal(guitarV16.metrics.guitar_reverb_seconds,2.25);
assert.equal(guitarV16.metrics.guitar_hook_notes_per_bar,3);
assert.equal(guitarV16.metrics.guitar_hook_contour,"3-1-2");
assert.ok(guitarV16.metrics.lead_notes>120&&guitarV16.metrics.lead_notes<240,"v1.6 retains its historical dense multi-note guitar arrangement; v1.7 is the balanced alternative");
assert.ok(guitarV16.manifest.rendered_duration_seconds>guitarV16.manifest.duration_seconds,"v1.6 must preserve the final reverb tail");
assert.ok(guitarV16.masterAudio.every(Number.isFinite),"v1.6 master must contain finite samples");
assert.ok(guitarV16.peak>0.1&&guitarV16.peak<=0.892,"v1.6 master must retain -1 dBFS ceiling");
assert.equal(guitarV15.manifest.version,"1.5");
assert.ok(guitarV15.manifest.mix.includes("3.6-second stereo feedback reverb"));
assert.ok(guitarV15.manifest.lead_instrument.includes("long natural release"));
assert.equal(guitarV15.metrics.guitar_note_release_seconds,3.4);
assert.equal(guitarV15.metrics.guitar_reverb_seconds,3.6);
assert.equal(guitarV15.metrics.guitar_phrase_patterns,4);
assert.equal(guitarV15.manifest.tail_seconds,4.2,"v1.5 export must include the complete reverb tail after the arrangement");
assert.ok(guitarV15.manifest.rendered_duration_seconds>guitarV15.manifest.duration_seconds,"v1.5 render must not cut off the final guitar release");
assert.ok(guitarV15.metrics.lead_notes>100,"v1.5 must use a developed multi-note guitar phrase, not one note per bar");
assert.ok(guitarV15.metrics.lead_rms>guitarV15.metrics.harmony_rms,"v1.5 guitar must remain foreground over background piano");
assert.ok(guitarV15.masterAudio.every(Number.isFinite),"v1.5 master must contain finite samples");
assert.ok(guitarV15.peak>0.1&&guitarV15.peak<=0.892,"v1.5 master must retain -1 dBFS ceiling");
assert.equal(expressivePreview.manifest.version,"1.4");
assert.ok(expressivePreview.manifest.lead_instrument.includes("sustained bends"));
assert.ok(expressivePreview.manifest.mix.includes("multi-tap reverb"));
assert.ok(expressivePreview.files.includes("stems/expressive_electric_guitar_hook.wav"));
assert.ok(expressivePreview.metrics.lead_rms>expressivePreview.metrics.harmony_rms,"v1.4 guitar lead must dominate the background piano");
assert.ok(expressivePreview.masterAudio.every(Number.isFinite),"v1.4 guitar master must contain finite samples");
assert.ok(expressivePreview.peak>0.1&&expressivePreview.peak<=0.892,"v1.4 master must retain -1 dBFS ceiling");
assert.equal(expressivePreview.data,null,"v1.4 preview must not allocate an export archive");
const guitarPreview=mod.renderReferenceBeatProject(referenceTemplate,912604,{operation:"preview",instrument_variant:"modern_electric_guitar"});
assert.equal(guitarPreview.manifest.project,"SoundForge · Night Drive Melodic Rap v1.3 · Modern Electric Guitar");
assert.equal(guitarPreview.manifest.version,"1.3");
assert.ok(guitarPreview.manifest.lead_instrument.includes("picked string harmonics"));
assert.ok(guitarPreview.manifest.background_instrument.toLowerCase().includes("piano"));
assert.equal(guitarPreview.manifest.chord_progression,reference.manifest.chord_progression,"v1.3 must preserve the approved harmony");
assert.equal(guitarPreview.manifest.bass_timing.drop_entry_beats,reference.manifest.bass_timing.drop_entry_beats,"v1.3 must preserve v1.1 bass timing");
assert.ok(guitarPreview.files.includes("stems/modern_electric_guitar_hook.wav"),"v1.3 must export its distinct guitar lead stem");
assert.ok(guitarPreview.files.includes("stems/background_piano_harmony.wav"),"v1.3 must retain the background piano stem");
assert.ok(guitarPreview.files.includes("sounds/modern_electric_guitar.wav"),"v1.3 must export its individual electric guitar source");
assert.ok(guitarPreview.masterAudio.every(Number.isFinite),"v1.3 master must contain only finite samples");
assert.ok(guitarPreview.peak>0.1&&guitarPreview.peak<=0.892,"v1.3 master must retain -1 dBFS ceiling");
assert.ok(guitarPreview.metrics.lead_rms>guitarPreview.metrics.harmony_rms,"v1.3 electric guitar must be louder than background piano harmony");
let guitarDifference=0;for(let i=0;i<reference.masterAudio.length;i++){const delta=guitarPreview.masterAudio[i]-reference.masterAudio[i];guitarDifference+=delta*delta}
guitarDifference=Math.sqrt(guitarDifference/reference.masterAudio.length);
assert.ok(guitarDifference>0.0005,"v1.3 must be audibly/structurally different from v1.1, not just renamed");
assert.equal(guitarPreview.data,null,"v1.3 preview must not allocate an export archive");
console.log("Night Drive v1.3 modern electric guitar + background piano checks passed; v1.1 remains unchanged.");

assert.ok(reference.files.includes("Night_Drive_Melodic_Rap_104BPM.wav"));
assert.ok(reference.files.includes("stems/melodic_guitar_hook.wav"));
assert.ok(reference.files.includes("stems/musical_bass.wav"));
assert.equal(reference.manifest.bass_timing.drop_entry_beats,0.02,"Drop bass must enter close to the first beat");
assert.equal(reference.manifest.bass_timing.attack_seconds,0.009,"Bass transient must be quicker and defined");
assert.equal(reference.manifest.bass_timing.master_mix_gain,0.68,"Bass must be less dominant in the master");
assert.ok(reference.metrics.bass_rms>0&&reference.metrics.bass_rms<0.05,"Bass must remain audible without excessive pressure");
assert.ok(Number.isFinite(reference.metrics.kick_to_bass_db),"Kick/bass balance metric must be finite");
console.log("Melodic Rap v1.1 bass timing and synthesis checks:",JSON.stringify(reference.metrics));


// Guitar Hook Drill v2.0: non-alarm melodic development and real mastering path.
const guitarHook=mod.renderGuitarHookBeat(781042,{operation:"preview"});
assert.equal(guitarHook.manifest.version,"2.0");
assert.equal(guitarHook.manifest.key,"F# minor");
assert.ok(guitarHook.manifest.melody.events>=100,"The hook must develop across the arrangement, not repeat a three-note alarm motif");
assert.ok(guitarHook.manifest.melody.unique_pitches.length>=8,"The lead must have a varied melodic vocabulary");
assert.ok(guitarHook.manifest.melody.phrase_types.includes("hook_b_developed"));
assert.ok(guitarHook.manifest.mastering.engine.includes("Adaptive Mastering"));
assert.ok(guitarHook.masterAudio.every(Number.isFinite));
let guitarHookPeak=0;for(const sample of guitarHook.masterAudio)guitarHookPeak=Math.max(guitarHookPeak,Math.abs(sample));
assert.ok(guitarHookPeak<=0.9,"Mastered Guitar Hook must stay below the -1 dBTP estimate ceiling");
console.log("Guitar Hook Drill v2.0 melody and adaptive mastering checks passed.");
