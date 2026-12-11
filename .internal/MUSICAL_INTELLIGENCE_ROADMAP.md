# SoundForge — Musical Intelligence Development Roadmap

> Binding cross-genre implementation contract and development backlog. The composition-intelligence method is mandatory for every new SoundForge track; it is not an optional mode. See section 25 of OPERATOR_POLICY.md. This roadmap tracks the work required to make the actual renderers comply.

## Goal

Move SoundForge from rule-based pattern assembly toward a composition system that can study musical examples, identify useful musical relationships, generate alternatives, evaluate them, and revise weak ideas. The system must learn *why* a phrase works in context rather than treating a scale, BPM, chord loop, or genre label as a complete composition.

## Mandatory operating contract

- Every new complete track must use context-aware, motif-led composition intelligence: interpret intent, establish coherent harmony, compose identifiable phrases, balance expectation/surprise, generate genuinely distinct candidates, compare, revise, develop the full arrangement and evaluate the rendered result.
- No fixed loop, random-note process, preset recipe or single unreviewed candidate may serve as the primary composition mechanism.
- Existing synthesis templates remain available for sound generation, but cannot dictate or substitute for the composition.
- All prior generated beat compositions and track-specific references are removed at the user's direction. Do not restore, reuse, or cite them; retain only reusable instrument/synthesis technology.
- This is a mandatory target, not a claim that the current software already implements it.

## Non-negotiable principles

- Analyze musical context: melody, harmony, bass, rhythm, phrasing, arrangement and sound all interact.
- Do not claim that any note, scale, chord progression, interval or formula is universally catchy.
- Separate measurable musical features from subjective judgments. A numerical score is a ranking aid, not proof that a track is good.
- Study lawful, appropriately sourced reference material. Extract general patterns and statistical relationships; do not reproduce protected melodies, lyrics, recordings, loops or distinctive arrangements.
- Preserve genre identity and user intent. A model must not flatten every genre into the same safe, generic sound.
- Every completed phase must affect rendered audio and pass technical tests plus listening review. A successful build or a metadata flag is not musical acceptance.
- Keep source/reference provenance, analysis settings, model version, seed, generated candidates and human feedback traceable.

## Ordered development list

### MI-0 — Research corpus and analysis foundation (ACTIVE; data-analysis work not started)

- [ ] Define a documented, rights-aware reference-data policy and provenance record for every analyzed source.
- [ ] Build an audio/MIDI analysis pipeline that can identify tempo, meter, key confidence, beat grid, onset strength, note events where available, chord/harmonic changes, bass movement, phrase boundaries and section boundaries.
- [ ] Distinguish direct MIDI/note evidence from uncertain audio-derived estimates; expose confidence and allow corrections.
- [ ] Create a normalized event representation for notes, durations, velocities, rests, accents, ties, articulations, chords, bass events and section labels.
- [ ] Build a searchable feature dataset without storing or redistributing copyrighted source audio unless the rights explicitly permit it.
- [ ] Add reproducible analysis reports and validation fixtures from public-domain, licensed or user-supplied material.

**MI-0 acceptance:** analysis output is reproducible, confidence-aware, source-traceable and validated against known MIDI / permitted reference examples.

### MI-1 — Musical pattern and harmony research

- [ ] Measure melodic contour, interval sequences, note-duration distributions, rhythmic density, syncopation, repetition, variation, phrase length and cadence behavior.
- [ ] Study chord-tone targeting, passing tones, suspensions, tension notes, voice leading, harmonic rhythm and melody-to-chord relationships.
- [ ] Analyze bass-to-kick and bass-to-harmony relationships, including register, rhythm, movement and intentional gaps.
- [ ] Compare patterns across genre, tempo, mood, section role and instrumentation instead of treating all music as one dataset.
- [ ] Identify recurring patterns and meaningful exceptions; report sample size, confidence and limitations rather than presenting correlation as a universal rule.
- [ ] Produce a browsable musical-pattern knowledge base with concrete note/event examples and explanations.

**MI-1 acceptance:** findings can be traced to evidence and can inform generation constraints or candidate ranking; no unsupported “most successful notes” claims.

### MI-2 — Hook and memorability feature system

- [ ] Define candidate hook features: motif identity, rhythmic recognizability, contour, repetition-with-variation, interval profile, phrase completeness, singability/playability proxies, register, contrast and placement.
- [ ] Measure how a hook relates to the underlying chords, bass, groove and surrounding sections.
- [ ] Detect hooks that are too repetitive, too busy, too random, harmonically disconnected or masked by other parts.
- [ ] Compare multiple candidate hooks under matched arrangement and loudness conditions.
- [ ] Calibrate feature weights against structured human listening feedback; do not equate novelty or complexity with catchiness.

**MI-2 acceptance:** the system can explain why it ranked one candidate above another, and listening reviews confirm that the ranking is useful more often than a baseline random/rule-only selection.

### MI-3 — Composition intelligence and candidate search

- [ ] Generate multiple genuinely different melodic, harmonic and rhythmic candidates from a brief, not merely transpositions or seed changes.
- [ ] Use chord-aware melodic generation, controlled tension/resolution, phrase-to-phrase development and deliberate silence.
- [ ] Create call-and-response, motif transformation, rhythmic displacement, register changes and section-specific development.
- [ ] Evaluate candidates with separate metrics for harmony, contour, groove, repetition, contrast, vocal space, genre fit and structural coherence.
- [ ] Add a revision loop: diagnose weak passages, propose targeted changes, regenerate and compare before selecting.
- [ ] Preserve deterministic reproducibility and allow the user to override the system's musical choices.

**MI-3 acceptance:** candidate selection produces audible improvements over the existing rule-based baseline in blinded or randomized listening comparisons, with the evaluation method recorded.

### MI-4 — Arrangement-level musical direction

- [ ] Model energy and density curves across intro, verse, pre-hook, hook/drop, bridge/breakdown and outro as appropriate to the requested genre.
- [ ] Develop transitions through motif transformation, harmony, rhythm, register, instrumentation, dynamics and intentional dropouts.
- [ ] Prevent every section from using the same melody, drum density, bass rhythm and sound palette.
- [ ] Reserve and adapt vocal space based on the brief and section role.
- [ ] Make arrangement decisions interact with composition rather than adding generic risers and fills as decoration.

**MI-4 acceptance:** full tracks demonstrate clear identity, development, contrast and resolution; transitions sound motivated by the composition.

### MI-5 — Feedback learning and quality validation

- [ ] Capture structured user feedback at track, section, phrase and instrument level (e.g. memorable, boring, cluttered, weak transition, wrong mood).
- [ ] Link feedback to the exact rendered version, seed, model, prompt, arrangement and feature report.
- [ ] Use feedback to adjust ranking and generation behavior without silently overwriting accepted projects.
- [ ] Run regression comparisons against accepted reference projects and genre-specific baselines.
- [ ] Maintain a listening-review gate for every material musical-engine change.

**MI-5 acceptance:** feedback demonstrably changes future candidate ranking or generation, and accepted projects do not regress without an explicit versioned decision.

## Evaluation protocol

- Compare candidates at matched loudness and with consistent playback conditions.
- Include blind A/B or randomized preference tests where practical; record sample size and uncertainty.
- Evaluate both short hooks and complete arrangements. A catchy 4-bar loop is not automatically a good track.
- Keep technical checks (timing, clipping, stems, determinism, duration) separate from perceptual checks (memorability, emotional impact, groove, development, mix clarity).
- Never mark a phase complete from code presence, automated theory checks, or successful deployment alone.

## Dependencies and relationship to existing work

- This is the single cross-genre musical-intelligence workstream. Genre-specific production knowledge may shape groove, instrumentation and mix, but every genre must use the same context-aware composition process.
- No legacy full-track composition engine remains active. Genre-specific production constraints may be applied only after the composition plan is formed.
- The browser DSP remains useful for synthesis, editing and rendering. Learned or data-driven composition intelligence is a separate capability and must not be simulated by relabeling fixed templates.
- Any learned model or external inference service must document its data, license, compute requirements, privacy behavior and actual availability. Do not promise free, unlimited or always-on inference without evidence.

## Status ledger

- Binding policy: **APPROVED AND RECORDED** in OPERATOR_POLICY.md section 25.
- Active phase: **MI-0 — Research corpus and analysis foundation**.
- Implementation status: **INITIAL COMPOSITION INTELLIGENCE v2 IMPLEMENTED** in app/composition-intelligence.js; MI-0 rights-aware corpus and audio/MIDI analysis are not started; MI-1 harmony/motif search has an initial heuristic implementation, and MI-2 through MI-5 remain open. Full compliance is not yet proven.
- Legacy full-track composition paths: **REMOVED from the active app and catalog**. Instrument synthesis, sequencer and mastering remain available.
- Automated composition tests: **PASS** in GitHub Actions run #539; Pages build/deploy **SUCCESS** at commit 3e9bfaa1b6453756102350a8753ed03e050d968e.
- Musical/perceptual approval: **PENDING USER LISTENING**; no claim of artistic acceptance.


## Genre profile added: original Trap Rock (2026-12-10)
- Added a dedicated `Trap rock` composition profile to the main composer, with original electric-guitar-like saturated power-chord voicing, half-time snare, trap hats, 808 bass and hook/verse density contrast.
- The main composition form is preconfigured for an original 32-bar idea at 177 BPM in F# minor, with a user-authored brief describing the desired direction. This is a starting composition brief, not a reproduction of the reference recording.
- GitHub Actions run #544: build and Pages deploy SUCCESS at `ad9be748a63a7fc6967d92fd4ac5a1d046559ced`.
- A rendered WAV has not yet been generated or auditioned; the browser app will render it when the user presses the compose/play control. Do not claim audio quality acceptance until listened to.


## Candidate diversity correction (2026-12-10)
- The first composer used a small fixed contour/rhythm lookup and could return near-identical melodic skeletons; a changed seed could be mistaken for a genuinely new idea. This was a structural generation defect, not a user prompt problem.
- Replaced that path with per-candidate seeded motif construction: variable phrase lengths, multiple contour archetypes, independently generated rhythmic patterns, scale-aware interval movement, chord-context scoring and pitch/rhythm fingerprint deduplication.
- Search pool: 24 candidate constructions; retain up to 12 structurally distinct candidates. Candidate metadata now exposes archetype and fingerprint for regression checks. This is still heuristic composition, not a trained music model and not proof of artistic quality.
- Added regression assertions for distinct fingerprints, rhythmic patterns, contours, archetypes and new-variation changes. Browser cache token advanced to ci-5.
- Current CI run #548 is queued at the time of this note; do not claim the new version is deployed until that run succeeds.
- Remaining limitation: full-track arrangement still reuses a motif within section phrases and has not passed perceptual listening. MI-0…MI-5 remain incomplete.


## Playback feedback correction (2026-12-10)
- User reported excessive clipping/harshness, melody landing mostly on weak subdivisions, and an unsatisfying melodic result.
- Updated the renderer to retain premaster headroom (peak capped at 0.62), reduce synth/drum/guitar levels, soften note attacks and release tails, and increase melody note sustain.
- Rebuilt rhythm families around beat anchors (0, 1, 2, 3) with syncopations used as pickups/variation rather than making offbeats the default; fixed strong-beat scoring and chord selection to use the actual beat index.
- Reduced mastering loudness targets and processing amount; ceiling now -1.5 dBTP.
- Added regression checks for downbeat start, stable beat anchors, note sustain and premaster headroom. CI run #553 pending at time of update; do not call deployed until it passes.
- This is a technical correction; actual melody quality still needs listening and further composition work.

- Additional melodic correction: strong beats are now explicitly pulled toward tonic-chord tones; random interval substitutions are reduced, and the renderer no longer suppresses strong scale notes merely because they are not chord tones of the current bar. This addresses the prior bug that could leave only weak-subdivision notes audible.


## Genre-conditioned composition and instrument phrasing (2026-12-11)
- Replaced the shared generic melodic grammar with distinct profile rule sets for Trap Rock, Drill, Afro-pop, R&B, Pop, Electronic, Ambient Cinematic, Acoustic and melodic rap/pop fallback.
- Each profile owns its default mode, chord-progression families, contour families, rhythmic cells, density behavior and section modulation map. Explicit user-selected mode still overrides the genre default.
- Candidate search keeps deterministic, reproducible candidate variation while displacing internal rhythmic events so the selected candidate pool does not collapse to one grid.
- Added section key lifts/modulations and applied them consistently to harmonic accompaniment and melody.
- Added instrument-specific phrase behavior for recorded sax, violin, flute, piano and guitar: different note selection, register, duration, rhythmic placement, ornaments and articulation. Bass and drum preview patterns are also genre-conditioned.
- Added regression coverage across eight genres, including default modes, profile metadata, distinct note sequences, progression families, rhythmic families and instrument-specific sample renders.
- GitHub Actions run #621: JavaScript checks, composition tests, sample-library tests, build and GitHub Pages deploy SUCCESS on HEAD `6993600c7c735fe5c3b793801adc6376e2ac4fcc`.
- This validates deterministic behavior and renderer integration, not artistic quality. Real listening and per-genre tuning remain open; MI-0…MI-5 are not complete.
