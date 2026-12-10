# SoundForge assistant operator policy

This file is binding for every assistant-controlled SoundForge operation.

## 1. Browser-first execution
The default runtime is the local browser application under app/. Render with JavaScript in the user's browser. Do not invoke Python, paid APIs, hosted generation, rented compute, or GitHub Actions as a required audio-processing path. GitHub is versioned storage and distribution, not the sound-rendering server.

## 2. Knowledge-first operation
Before creating or changing a sound, inspect knowledge/KNOWLEDGE_BASE.md, protocol/command.schema.json, and templates/catalog.json. Use only a registered task contract and an explicitly registered template. Never invent template IDs, fields, parameter meanings, routing, defaults, or file formats.

## 3. Composition-first, instrument templates only
Musical composition must be created through the mandatory Composition Intelligence pipeline in section 25. Templates may define instrument timbre, synthesis behavior, effect implementation, audio formats, and technical validation only; they must never supply a finished beat, fixed melody, chord loop, or substitute for context-aware composition. If a requested musical decision cannot be reasoned about or validated, expose the limitation rather than silently falling back to a legacy recipe.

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
- Only instrument and sound-design templates remain usable for synthesis, timbre, instrument behavior, rendering, editing and export. No full-track composition template remains in the active catalog.
- At the user's direction, all prior generated beat compositions, beat presets, and track-specific references are being removed from the active project. No old beat may be reused, treated as a reference, or restored as a fallback. Instrument synthesis assets and the mastering/sequencer tools remain.
- The active browser renderer now routes new tracks through an initial heuristic implementation in app/composition-intelligence.js. This is the only active full-track composition path. It is a partial implementation, not proof that MI-0 through MI-5 are complete; keep unsupported analysis/revision capabilities explicitly marked as incomplete.
- External full-track generation is currently disabled because returned audio cannot yet be reliably analyzed and revised through this pipeline. Do not re-enable it until it passes the same analysis, comparison, revision, test and listening gates.
- No phase or track may be marked complete without implementation evidence, tests, and listening review. If listening is unavailable, perceptual acceptance remains pending.

This rule is mandatory for every future SoundForge track. There is no user-facing “old/simple/random composition” mode that bypasses it.
