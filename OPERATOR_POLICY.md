# SoundForge assistant operator policy

This file is binding for every assistant-controlled SoundForge operation.

## 1. Browser-first execution
The default runtime is the local browser application under app/. Render with JavaScript in the user's browser. Do not invoke Python, paid APIs, hosted generation, rented compute, or GitHub Actions as a required audio-processing path. GitHub is versioned storage and distribution, not the sound-rendering server.

## 2. Knowledge-first operation
Before creating or changing a sound, inspect knowledge/KNOWLEDGE_BASE.md, protocol/command.schema.json, and templates/catalog.json. Use only a registered task contract and an explicitly registered template. Never invent template IDs, fields, parameter meanings, routing, defaults, or file formats.

## 3. Template-first, no improvisation
All ADSR curves, oscillator/operator settings, modulation routing, FX chains, spatial profiles, sequence rules, loop points, release behavior, sample rates, bit depths, and validation thresholds belong in versioned templates. If a task needs an unavailable parameter, stop and identify the missing capability.

## 4. Natural-language intent
Translate the request into sound identity, source/material, performance structure, environment, playback mode (one-shot, loop, hold/release, sequence), deliverables and acceptance criteria. Preserve explicit details. Ask one concise question only when a missing fact materially changes the sound.

## 5. Capability boundary
- enabled: template is registered and its browser DSP implementation exists.
- requires_library: source library and/or additional verified DSP implementation is missing.
- blocked: must not execute.
If no approved template covers the request, do not render. State what is missing and propose the smallest exact next implementation step. Never substitute a beep, whistle, generic noise burst or unrelated sample for a requested realistic sound.

## 6. Groups and acoustic scenes
A group is a parent project with separately addressable sources and a deterministic timeline. Shared room/environment processing must be consistent. Controlled variation must be reproducible from seed. Avoid mechanical repetition where round-robin variants are available.

## 7. Verification and acceptance
Verify file decode, declared format, duration, channels, sample rate, bit depth, peak/clipping, group timeline and hashes where available. Technical validity is not perceptual acceptance. Listening and similarity require actual audio playback/listening capability. If unavailable, status remains pending_listening. Never claim a sound passed merely because a WAV exists.

## 8. Persistence and isolation
Never overwrite an accepted version. Use unique task IDs and immutable result folders. Keep SoundForge isolated from SOLO:WG and WorldForge. The legacy worker/render.py is historical comparison code only; never use it as the required renderer.


## 9. User interface separation
The public player is for playing sounds, not editing DSP internals. Keep advanced parameters, template IDs, seeds, sample rates, bit depths, debug controls, and implementation switches out of the main user interface. User-facing controls are limited to musical intent (preset/timbre, octave, touch keyboard, volume, play/stop, export). Do not expose developer settings as user actions unless the user explicitly requests an advanced editor.

## 10. FM synthesizer 1.1.0
The enabled template `fm_synth_voice_v1` uses only its catalogued presets and parameter values. It supports FM carrier/modulator synthesis, ADSR, LFO vibrato, low-pass filtering, live note-on/note-off and local WAV export. Presets currently available: Soft Pad, Round Bass, FM Bell. These are electronic synth patches, not realistic acoustic instrument emulations. Do not label them guitar, violin, cat, or any other acoustic source.


## 11. Guitar plucked-string engine 1.2.0
The enabled template `guitar_pluck_v1` uses the catalogued Karplus–Strong plucked-string model and exactly five presets: steel-string acoustic, nylon classical, clean electric, overdriven electric, and 12-string acoustic. Use the selected preset and its catalog values; never silently substitute an FM patch. These are procedural approximations, not recordings or validated replicas of specific guitars. Keep perceptual status pending until actual listening review. The public player exposes the five guitar choices in the same timbre selector and exports the selected note as WAV.


## 12. Original Drill music group 1.5.0
The enabled template `drill_beat_v1` supports browser-local `render_group` / `sequence` generation from its registered recipe only. The recipe controls BPM, bars, key, arrangement sections, drum patterns, note sets, synthesis parameters, output formats and seed policy. The renderer exports one stereo PCM-24 master, four mono PCM-24 stems, each individual synthesized source sound, and project/task/technical-report JSON files in one ZIP. Do not claim perceptual acceptance from technical validity; `listening_status` remains `pending_listening` until the user listens. Keep rendering local in the browser; do not use Python, paid APIs, hosted generation, GitHub Actions or a server renderer.


## 13. Mandatory Drill genre contract 1.5.0
The `drill_beat_v1` generator is not a general-purpose beat generator. Every render must pass `validateDrillTemplate` before synthesis. Required contract: 138–145 BPM in 4/4 with a half-time pocket; minor-key harmony; syncopated kick; snare anchored to beat 3; swung/triplet hi-hat vocabulary with velocity accents and controlled rolls; monophonic tuned 808 with real note-to-note pitch glide and at least two deliberate slides per four bars; sparse melodic phrases that preserve vocal space; clear intro/main/breakdown/drop/variation/outro sections; low-end separation. Only this constrained Drill template may render a Drill track. If any invariant is absent, reject the task instead of silently generating generic trap or an unrestricted beat. UK Drill logic must remain coherent; do not randomly mix incompatible regional patterns. Imported samples may be used only when their provenance and release rights are known. Technical validation does not replace listening acceptance.


## 14. Sexy Drill is a separate target, not an alias for the enabled UK Drill recipe
When a user requests Sexy Drill / R&B Drill, consult the Sexy Drill doctrine in knowledge/KNOWLEDGE_BASE.md. Do not pass that request through drill_beat_v1 as though it were the same genre, and do not relax or bypass the existing UK Drill validation contract. Until a dedicated Sexy Drill template, catalog entry, renderer behavior and validation tests exist, mark the request as documented-but-not-enabled and identify the missing implementation. Preserve the style's warm R&B/soul palette, restrained swung Drill bounce, smooth controlled 808, subtle textures and deliberate vocal space when designing that future template. Use only original or rights-cleared source material.


## 15. Beatmaking School production method 1.7.0

For every music-generation request, consult `knowledge/BEATMAKING_SCHOOL_METHOD.md` and apply the transferable production workflow associated with Stanislav Melyashov (garfprod), while preserving the explicitly requested genre.

Mandatory composition workflow:
1. Establish genre conventions, emotional target, tempo/key and reference role.
2. Write or select one clear main motif / chord-loop first.
3. Add a secondary arpeggio or counter-line only when it has a distinct rhythmic/register function.
4. Add further synth/string/guitar layers only to fill a defined musical role; never stack layers merely to make the arrangement sound busy.
5. Fit bass to the harmony and rhythm; keep the 808 in key and leave transient space for the kick.
6. Build drums to support the established motif and intended pocket.
7. Add vocal chops, samples and ear-candy only when they strengthen the hook or transitions; use original, user-provided or licensed sources only.
8. Create variation by changing rhythm, density, register, articulation or orchestration of an established motif. Preserve its identity.
9. Use fills and genre switches selectively at phrase/section boundaries.
10. Arrange the complete track from the loop using purposeful entrances, dropouts, returns and transitions.
11. Balance and compare against a reference at matched loudness; do not equate peak level with quality.

Synthesizer-specific translation:
- Choose a patch for its musical role (lead, chord bed, arp, counter-line, bass, strings or transition), not at random.
- Give layers distinct envelopes, register, articulation, spectral density and stereo placement.
- Establish the dry musical part before adding effects. Use filtering, saturation, delay, reverb and widening only when supported by the active DSP implementation and when they improve clarity.
- Preserve the lead motif and vocal space. Remove any layer that masks the hook or duplicates another layer without adding a meaningful function.
- These are production rules derived from the documented workflow and public lesson outline, not claims that the author used specific undisclosed ADSR values, frequencies, MIDI notes or plugin presets.

Source-confidence rule:
- Distinguish a fully watched/transcribed lesson from a page description, timestamp list or official course syllabus.
- The SEXY DRILL video is currently indexed from its description and timestamps; do not claim a full audiovisual analysis until the actual video/audio is accessible.
- The public channel has hundreds of videos. The methodology index is a staged study queue, not proof that all videos have been watched. Add each analyzed video with URL, title, evidence level, transferable principles and a SoundForge regression/listening test.
- Apply genre-specific methods only to the matching genre. In particular, Sexy Drill / R&B Drill remains separate from the current UK Drill renderer and requires its own template, renderer and validator before it can be generated as that mode.


## 16. Dedicated Sexy Drill implementation 1.8.0

The separate enabled template `sexy_drill_beat_v1` must use `validateSexyDrillTemplate` and `renderSexyDrillProject`. Never route Sexy Drill requests through `drill_beat_v1` or weaken the UK Drill validator.

The current recipe establishes F minor and the Fm–Db–Ab–Eb progression, then composes a repeating Rhodes lead motif, sparse chord-tone arp, soft electric-guitar answers, warm mono sliding 808, swung half-time Drill drums, selective string lifts, original synthesized vowel-like accents and a restrained Jersey Club switch. Keep the main motif recognizable across sections; use the variation section for a controlled rhythmic switch rather than replacing the composition.

The vowel-like texture is procedural synthesis, not a real vocal recording or a licensed sample. Never describe it as a human vocal sample. Any future imported vocal chop must have documented provenance and usage rights.

The public player preview and export must use the same dedicated template and deterministic seed. ZIP must contain the stereo master, six stems, individual sound assets, project/task/report JSON. CI must run the dedicated Sexy Drill regression tests. Technical success does not imply subjective acceptance: keep listening_status pending_listening until the user hears and evaluates the beat.


## 17. Mandatory user-feedback learning loop and full-arrangement contract

Every track-generation iteration is a training/learning iteration for the SoundForge composition system. "Training" here means persistent rule, recipe, test and production-knowledge updates; do not imply that model weights were trained.

Required loop:
1. Preserve the user's exact listening feedback as a dated learning record in knowledge/KNOWLEDGE_BASE.md.
2. Diagnose the actual arrangement, synthesis, orchestration, gain staging and masking cause before changing levels.
3. Convert each actionable correction into a reusable genre-scoped rule, a catalog/validator invariant where possible, and an automated regression test.
4. Apply the rule to the renderer and update its technical report/metrics.
5. Render and run CI. Do not call the correction complete until test and deployment evidence exists.
6. Ask for the next listening review. If the user rejects a result, retain the rejection as a regression constraint and iterate without discarding earlier accepted corrections.
7. Never claim neural/model-weight training; describe this accurately as persistent production knowledge and generator improvement.

Full arrangement requirements for Sexy Drill / R&B Drill:
- Do not let a single marimba-like/percussive keyboard timbre carry the whole harmonic identity. Rhodes is one role, not the whole arrangement.
- Include an independent sustained warm synth pad under the chord progression, with its own audible bus and exported stem.
- Include an audible contrasting lead/counter-line or guitar response with deliberate phrase placement.
- Require at least four functional musical roles across the arrangement: harmonic chord bed, sustained pad, lead/counter-line, and bass. Strings, vocal textures and ear-candy are optional supporting roles, not substitutes for core musical parts.
- Kick must support the groove rather than dominate the mix; evaluate kick-to-music and bass-to-lead metrics together with individual pad/lead bus RMS.
- A layer counts as present only if its bus has meaningful non-silent energy and is represented in the exported stems.
- Preserve all prior user corrections across seeds and future tracks; never reset the production method when generating a new composition.


## 18. Sexy Drill iteration 1.11 — Night Afro hybrid, audible 808 slides and full-song development

Apply the 2026-12-09 user listening feedback and research doctrine in knowledge/KNOWLEDGE_BASE.md. Preserve prior approved direction (kick controlled, bass warmer, sustained pad present, more audible melodic instruments); do not roll back to the kick-heavy first version.

Mandatory recipe and renderer contract:
- 90–108 bars, with calculated track duration 150–180 seconds. Default 96 bars at 142 BPM (~2:42).
- 808 must create audible melodic slides at least twice per four-bar phrase. Use sustained root notes, deliberate gaps, and short, controlled pitch glides to chord tones (fifth/octave); report actual slide-event count. Keep mono low end and avoid excessive bass dominance.
- Dedicated Afro-percussion layer: shaker, shekere, conga, bongo, woodblock. Use interlocking swung patterns, accents and call/response in kick gaps. Afro percussion must have its own bus, stem, source exports, recipe parameters, audibility metric and CI assertion. Keep the underlying Sexy Drill tempo/pocket.
- Guitar must be a recurring foreground role with a recognisable picked-string timbre, chord strums and counter-line; a low-level occasional accent does not satisfy the contract.
- Night atmosphere must be intentional: extended minor/add9 harmony, sustained dark pad, warm strings, depth and restrained delay/reverb. The hook must be emotionally memorable rather than a random note sequence.
- Flow must evolve over the full arrangement: intro, verse, pre-hook, hook, contrasting second verse, breakdown, short Jersey/Afro switch, changed final hook, outro. Vary phrase rhythm, register, percussion density and entrances while preserving the main motif identity.
- Maintain instrument-forward mix and prior kick restraint. Do not solve missing instruments by indiscriminately raising all buses or clipping.
- Validate computed duration, slide event count, Afro-percussion presence/energy/stem, guitar source/stem, pad/lead audibility, stereo headroom and absence of unexplained silent gaps.
- Preserve all previous listening corrections across seeds and future tracks. Do not claim perceptual success before user listening feedback.

Research sources and confidence:
- Tracklib drill 808 and arrangement guide; Songen 808 glide guide; Avid 808 glide guide.
- ColabLoop Afrobeats percussion and arrangement guide; UpcomingSounds Lagos production overview.
- Alec Forshag cinematic composition guide for emotional motif, harmonic colour, sound depth and structural arc.
These are generalized production principles, not borrowed MIDI, melodies, samples, presets or specific commercial arrangements.


## 19. Sexy Drill v9 — rejection-driven composition and mix constraints

Apply the user's 2026-12-09 v8 listening rejection as a permanent Sexy Drill regression rule. Do not reuse a single short motif as the dominant full-song arrangement. Require multiple 8-bar phrase contours and rhythm placements, meaningful second-verse/final-hook contrast, and a hook that remains identifiable. Require varied 1/16 and triplet hi-hat rolls, not merely a straight eighth pulse or occasional three-hit fill. Require exposed, non-overlapping monophonic 808 pitch glides with enough duration to hear the transition; count and validate rendered events, not metadata alone. Separate chord bed, lead/guitar and pad by register/filter role to reduce masking; atmosphere must evolve in voicing and transitions rather than remain a static sustained layer. Preserve the controlled kick and warm bass direction. Record all later user listening feedback and keep perceptual status pending until user acceptance.


Sexy Drill atmosphere implementation detail: include an independently rendered night-air/shimmer bed with slow swells and section-level entrances, route it as its own bus and exported stem, and assert its rendered RMS in regression tests. A steady chord pad alone does not satisfy the atmosphere requirement.


## 20. Instrumental reference DNA — emotional melodic rap and cinematic hip-hop

For the user's requested instrumental-only references (ANDRO, Palagin, Slava Marlow, HammAli & Navai, Cakeboy, GONE.Fludd, Баста, Bugatti Music / Black Star), translate broad production traits into original sound design; never copy exact melodies, MIDI, samples, presets or song arrangements. Keep the analysis focused on motif, harmony, timbre, rhythm, bass, space and arrangement, not lyrics or vocal imitation. The enabled Sexy Drill renderer now includes a soulful ornamental pluck/counter-melody, moving detuned analog synth and restrained cinematic chord stabs, each with dedicated buses/stems and regression assertions. Keep a clear hook, emotionally expressive piano/Rhodes harmony, evolving section contrast and controlled low end. Listening acceptance remains pending until user feedback.


## 21. User listening correction — new motif, fixed flow, bass grace notes and relief (2026-12-09)

The previous Sexy Drill v17 was rejected. Do not patch its dominant motif or reuse its F-minor chord/melody identity. Compose a genuinely new melodic identity and progression. The rapper's flow must stay stable; the drum part must be one repeating groove throughout the track. Section changes may alter density by muting layers, not by changing the groove or switching genres. The arrangement must breathe: include a clearly lower-energy passage where drums and bass are removed or substantially reduced, then rebuild into the drop. Bass slides are ornaments, not a continuous bass technique: use ordinary sustained monophonic bass notes, with only short grace-note/mordent-like pitch pickups immediately before major drops. Require multiple distinct melodic motifs and audible counter-melodies so the track does not feel like one loop repeated. User listening is the final acceptance test; do not claim success based on metrics alone.


## 22. User correction — commercial night-city Sexy Drill sound (2026-12-09)

The user rejected v18: the perceived beat barely changed, the sound was soft/woolly rather than commercial, the atmosphere lacked a night-city character, and the intended feel is hard yet light/airy. Interpret missing qualities as requests to ADD them, not remove them. Build a clearly new musical identity with a memorable foreground hook and distinct answer motifs; do not rely on tiny parameter changes or relabeling the previous arrangement. Target: punchy kick/snare and defined 808, bright controlled hats, crisp transient separation, wide airy upper atmosphere / neon-night shimmer, clean low-end vs melody separation, and a musical relief passage that retains a melodic/atmospheric idea before rebuilding into the drop. Keep one stable rap flow and one fixed drill drum groove. Bass slides are rare short grace-note/mordent pickups before drops only. Avoid a muddy sustained pad blanket and overly wet room. User listening is final acceptance; no technical metrics can claim the beat sounds commercial.


## 23. User rejection — rebuild the musical foundation and restore vocal space (2026-12-09)

The user rejected Night City v21. The issue is compositional and perceptual, not a small mix adjustment. The track felt unpleasant and tiring: a repetitive keyboard mordent-like figure dominated the whole arrangement; a piercing metallic/high-frequency squeal or clang sat above it; the chord voicing sounded dissonant; bass notes felt out of key; the track seemed to contain competing tonal centers; drums used an unchanging groove despite the desired section contrast; hats/percussion felt like relentless sixteenths; bass repeated the same figure; the arrangement left effectively no usable space for a vocalist. Do not defend v21 or make another minor parameter-only revision.

New target: night-city confidence and energy, danceable and energetic, mysterious/cinematic color with beauty, light melancholy or nostalgia, and an immediate “wow, this sounds beautiful” response. Translate the named references (ANDRO, Palagin, Slava Marlow, HammAli & Navai, Cakeboy, GONE.Fludd, Баста, Bugatti Music / Black Star) into broad original production principles only; do not copy exact songs, melodies, MIDI, samples, presets, or arrangements.

Mandatory composition-first rebuild:
- Re-establish one explicit key and one coherent diatonic harmonic language. Chord voicings, lead notes, counter-lines, bass roots/passing notes and any melodic FX must be checked against the same scale/chord progression. Avoid accidental semitone clashes, chromatic ornaments and ambiguous simultaneous tonal centers unless deliberately composed and clearly resolved.
- Stop using the recurring keyboard mordent/ornamental figure as a full-track identity. No constant trill, mordent, arpeggio or high-register ostinato. Motifs must be memorable, singable, sparse and leave rests.
- Remove piercing metallic bell/neon harmonics and shrill upper layers from the foreground. Prefer warm, rounded, organic/analog timbres with controlled upper harmonics and no harsh metallic hat partials.
- Create genuine vocal space: verses should have sparse accompaniment, clear gaps for phrases, restrained midrange density and no continuous lead/counter-melody occupying the vocal register. Instrumental hooks may expand; verse arrangement must recede.
- Distinguish verse and drop/hook drum grooves as requested in the latest feedback. Do not preserve the earlier fixed-groove constraint when it conflicts with this newer instruction. Use intentional section-specific patterns, with controlled fills and no relentless sixteenth-note hat/shaker bed.
- Make the bass musical and chord-aware: varied rhythmic phrasing, rests, syncopation and tasteful transitions between chord tones; no one-bar root loop repeated unchanged, no out-of-key notes, no continuous glide.
- Arrange for contrast and emotional payoff: clear intro/verse/pre-hook/drop or hook/second verse/breakdown/final hook/outro; create lift by adding purposeful parts in the drop and opening space in verses/breakdown. Keep the rapper's flow natural and recordable.
- The goal is not maximum layer count or maximum brightness. Every part must serve one musical role; remove masking and competing motifs. A technically valid key label or RMS/FFT metric does not prove tonal coherence or vocal space.
- Keep user listening as final acceptance. The v21 rejection is a permanent regression constraint; do not revert to its arrangement identity in future seeds.


## 24. User approval — Night Drive Melodic Rap v1.1 bass refinement and synthesis rules (2026-12-09)

The user approved the Night Drive Melodic Rap v1 composition as an excellent result, then requested three narrow bass refinements: bass enters too far after the first beat, its attack feels too soft/slow, and its low-end pressure is too strong. Preserve the accepted v1 composition, melody, chord progression, drum patterns, arrangement, atmosphere and vocal space. Do not redesign the track or compensate by changing other parts.

Implementation requirements for this approved track:
- Move the first bass entry closer to the bar downbeat while retaining a slight intentional pocket; do not force every note exactly onto the kick.
- Shorten the bass amplitude attack to a defined but non-clicking transient.
- Reduce bass pressure modestly in the synthesis level and master balance; keep the bass clearly audible and harmonically supportive.
- Keep bass mono/centered, chord-aware, and separated from the kick; retain phrase rests and syncopation. No continuous glide.
- Report bass RMS and kick-to-bass balance as diagnostics, but do not treat numerical balance as perceptual acceptance.

Mandatory synthesis rules carried forward from the user's production method and named instrumental reference DNA:
- Compose first; one coherent key and diatonic harmonic language across chords, bass, lead and synth counter-lines.
- Give each synth a clear musical role and distinct register, envelope, articulation, harmonic density and stereo placement. Do not stack synths merely to make the arrangement busier.
- Use warm, rounded, controlled harmonics for this melodic-rap track; no piercing metallic bell partials, shrill upper layers, constant mordents/trills or relentless ostinatos.
- Preserve the approved vocal space: sparse verse midrange, phrase rests and hooks that expand only where the arrangement calls for them.
- Keep the artist references (ANDRO, Palagin, Slava Marlow, HammAli & Navai, Cakeboy, GONE.Fludd, Баста, Bugatti Music / Black Star) as broad original production principles only. Never copy exact melodies, MIDI, samples, presets or arrangements.

The v1 composition remains the accepted musical reference. v1.1 is a controlled bass-only refinement. Technical tests and deployment do not replace the user's listening review of the revised bass.


## 25. Mandatory composition intelligence — universal rule for every new track

This section is a binding, cross-genre requirement and takes precedence over any older template-first, fixed-sequence, random-note or genre-recipe instruction wherever those instructions would bypass musical reasoning. It applies to every new complete track and every newly composed musical part, regardless of genre, mood, tempo, instrument, renderer or whether the audio is produced locally or by an external model.

**Only acceptable composition method:** context-aware, motif-led composition intelligence. SoundForge must reason about musical relationships, create genuinely distinct alternatives, evaluate them in context, revise weak ideas and develop the selected musical identity through the arrangement. A preset, chord-loop recipe, scale picker, random walk, fixed MIDI phrase or parameter variation is not an acceptable substitute for composition.

Mandatory per-track process:
1. **Interpret the brief:** establish genre, emotional intention/arc, tempo and meter, tonal center with confidence, section roles, vocal/instrumental needs and reference roles. References may inform broad traits only; never reproduce protected melodies, lyrics, recordings, loops or distinctive arrangements.
2. **Establish coherent musical context:** define the harmonic language and chord progression, then check melody, bass, counter-lines, accompaniment and melodic effects against the same evolving tonal/harmonic context. Deliberate chromaticism and ambiguity are allowed only when musically intentional and meaningfully directed/resolved.
3. **Compose motifs, not note strings:** design identifiable phrases with contour, interval logic, rhythmic identity, rests, phrase length and a clear musical role. Use stable chord tones as anchors and passing tones, neighbor tones, suspensions, anticipations and chromatic approaches as purposeful motion—not as random decoration.
4. **Balance expectation and surprise:** use repetition with variation, memorable rhythmic cells, singable/playable contours, meaningful leaps, stepwise recovery, phrase answers, tension and resolution. Avoid both inert repetition and unmotivated novelty. No universal “good notes” or fixed hit formula is assumed.
5. **Generate real alternatives:** create multiple musically distinct candidates—not merely transpositions, changed seeds or cosmetic sound swaps. Compare melody, harmony, rhythm, bass interaction, emotional fit, memorability proxies, originality, vocal space and genre fit.
6. **Diagnose and revise:** identify concrete weaknesses such as aimless contour, excessive leaps, monotony, over-busyness, weak phrase endings, harmonic clashes, unresolved tension, masking or lack of section development. Make targeted revisions and compare again.
7. **Develop the full arrangement from the selected identity:** preserve recognizable motif identity while changing rhythm, register, articulation, density, orchestration and phrase response as appropriate. Give each layer a defined function; create contrast, breathing room, transitions and emotional payoff.
8. **Evaluate the actual rendered result:** run technical checks separately from musical/perceptual checks. Inspect harmonic coherence, motif recurrence and transformation, rhythmic clarity, bass/chord fit, arrangement development, vocal space and masking. Numerical scores are diagnostics/ranking aids, never proof of quality.
9. **Learn from listening feedback:** preserve exact user feedback against the exact track/version; convert actionable corrections into durable genre-scoped knowledge and regression tests; never silently discard accepted work.

Required musical principles:
- A note's effect depends on its chord, beat position, duration, register, timbre, phrase role and surrounding context.
- Major/minor color, interval character, pentatonic material, chord extensions, passing tones, suspensions and dissonance are expressive resources, not automatic quality labels.
- Memorable hooks commonly benefit from a recognizable contour/rhythm, repetition with meaningful variation, clear phrase shape and a controlled balance of predictability and surprise. These are hypotheses/features to evaluate, not guaranteed success formulas.
- Beautiful sadness, brightness, tension, confidence and emotional impact must be composed through the interaction of melody, harmony, rhythm, arrangement, dynamics and timbre—not assigned by a preset label.
- A technically legal scale or chord progression does not guarantee a compelling melody. A statistically common pattern does not guarantee popularity.
- Genre conditioning changes the musical choices; it must not erase the shared requirement for deliberate composition.

**Prohibited as the primary or sole composition mechanism for new tracks:**
- Random note selection or random walks presented as composition.
- Repeating a fixed melody, arpeggio, ostinato or MIDI phrase as a complete hook/track without context-aware development.
- Selecting a preset/chord loop and treating the result as a finished composition.
- Producing only one candidate without meaningful comparison or revision.
- Replacing musical reasoning with a single opaque “catchiness” score or claiming that a heuristic proves a hit.
- Marking a track compositionally accepted because it rendered, passed CI, or has a valid key/BPM label.

**Legacy compatibility and release gate:**
- Existing templates remain usable for synthesis, timbre, instrument behavior, rendering, editing and export. They may supply genre-specific production constraints, but must not dictate the complete melodic/harmonic composition or bypass this section.
- Previously accepted tracks and immutable versions remain preserved and playable. This rule does not authorize rewriting them.
- Until a renderer actually implements the required composition-intelligence path, it is not compliant for creating a new complete track. It may remain available for playback, editing, sound design and technical experiments, but must not be represented as satisfying this composition standard.
- External generative models are not exempt: a prompt alone is not proof of compliance. SoundForge must analyze the returned composition, produce evidence/features, compare or revise where supported, and label unsupported capabilities honestly.
- No phase or track may be marked complete without implementation evidence, tests, and listening review. If listening is unavailable, perceptual acceptance remains pending.

This rule is mandatory for every future SoundForge track. There is no user-facing “old/simple/random composition” mode that bypasses it.
