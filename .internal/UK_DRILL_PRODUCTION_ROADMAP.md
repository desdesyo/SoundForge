# SoundForge Internal Engineering Roadmap — UK Drill

> Internal execution document. This file is an implementation contract, not a user-facing feature.
> Canonical branch: `main`. Scope: UK Drill renderer and shared production infrastructure only.
> Protected reference: Night Drive Melodic Rap v1.1 must not be modified, reused as a source, or used as a shortcut for this work.

## Operating rules

1. Execute phases strictly in the order P0 → P1 → P2 → P3 → P4.
2. Do not start a later phase while the current phase has any unchecked implementation or acceptance item.
3. Every phase must change the actual renderer/audio output, not only metadata, UI labels, documentation, or tests.
4. Every instrument/part must have an audible musical role. Adding layers merely to increase track count is forbidden.
5. Keep UK Drill regional identity: 138–145 BPM, 4/4, half-time pocket, syncopated kick, displaced snare, broken hats, intentional monophonic sliding 808, dark minor palette, vocal space.
6. No default glass bell. Do not copy existing artists' melodies, loops, basslines, or arrangements.
7. Preserve deterministic seeded rendering, preview/export parity, separate stems, headroom and mobile memory constraints.
8. Technical tests are necessary but do not prove musical quality. Each phase also needs listening review of the rendered result; until that review, perceptual status stays `pending_listening`.
9. Change only UK Drill assets/templates unless shared infrastructure is demonstrably required. Never regress or overwrite Night Drive v1.1.
10. Work only on `main` as canonical source. Before edits inspect current files and latest commits. Make small, verifiable commits.

## Current baseline (Dec 10, 2026)

- UK Drill Canon v1 exists at 142 BPM / F minor / 32 bars.
- Renderer has kick/snare/hat/808, dark pluck, pad, basic procedural piano, basic sustained strings, sparse answering notes, hook-only string layer, per-hit gain variation and supporting stems.
- Current melody still relies on a short repeating phrase and the added parts are primitive oscillator approximations.
- Existing technical validator checks genre constraints, dynamics, supporting layers and stems.
- Therefore: supporting layers and basic velocity variation are present, but **P0 composition depth is NOT complete**. P1–P4 are not complete.
- Do not mark a phase complete based on the presence of helper functions or manifest flags alone.

## Mandatory ordered implementation list

### P0 — Composition and musical writing system (NEXT; in progress: not started)

Goal: SoundForge writes an intentional composition with interacting parts, not a loop with extra sounds.

- [ ] Complete the chord-aware phrase engine: chord-tone awareness, deterministic natural-minor passing tones, explicit tension-note vocabulary and stronger voice-leading. (Chord tones, natural-minor passing tones, bridge tension/resolution and nearest-chord-tone correction for large authored leaps are implemented; broader tension vocabulary and full phrase-to-phrase voice-leading refinement remain open.)
- [x] Replace the fixed two-position lead motif with authored intro/hook/verse/hook-B/outro phrase families and deterministic 4-bar variants.
- [x] Add an independent lower-register counter-melody with its own rhythm/contour, answering lead gaps rather than doubling it.
- [x] Add separated harmonic roles: chord bed, upper lead, lower counter-line, piano answers and hook-only strings, with register/density limits.
- [x] Complete section-specific transformations: intro, hook, reduced verse, developed hook-B, four-bar bridge contrast and resolved outro. (Bridge uses a kick dropout, reduced hats/bass, a distinct tension phrase and a resolving chord-tone answer; automated structural checks added. Listening approval remains pending.)
- [x] Add independent call-and-response timing and intentional gaps; verse counter-line is sparse and the manifest records vocal-space policy.
- [x] Add bar-end pickups/turnarounds into the next chord and a final tonic resolution.
- [x] Add a composition manifest recording chord progression, lead events/phrase IDs, counter events, section transformations, turnarounds and vocal-space policy.
- [x] Add structural tests for independent counter register/rhythm, phrase variants, chord-aware note range, passing tones, pickups, turnarounds, final resolution and distinct section roles.
- [ ] Render and inspect the dedicated test composition; full-track and isolated-stem listening review is still required.

P0 acceptance gate:
- [ ] At least 3 independently authored melodic roles are audible and musically complementary.
- [ ] Lead phrase changes across sections; hook B develops hook A rather than blindly duplicating it.
- [ ] Counter-melody has its own rhythm/contour and does not shadow every lead note.
- [ ] Harmonic movement and phrase endings are intentional and repeatable from a fixed seed.
- [ ] Verse leaves clear space for rap; hook gains energy without becoming cluttered.
- [ ] Automated tests pass and listening review is explicitly approved. Until then, P1 is blocked.

### P1 — Instrument realism and sound design

- [ ] Replace basic oscillator-only piano/strings with richer controllable synthesis: multi-stage envelopes, layered attacks/body/tail, velocity-dependent timbre and per-note variation.
- [ ] Implement distinct string articulations: legato sustain, staccato, pizzicato and accented shorts; use them musically, not all at once.
- [ ] Expand dark piano/electric piano, orchestral textures, plucks, restrained synths and optional vocal-chop source models without forcing a bell.
- [ ] Add sound-design controls for attack, decay, release, filter, saturation, stereo width and send effects, bounded by genre profile.
- [ ] Ensure instruments have distinct spectral/register roles and export independently mixable stems.
- [ ] Add sound-source and renderer tests; listen to solo instruments and the full arrangement on phone-sized speakers/headphones.

P1 acceptance gate:
- [ ] New voices are audibly distinct and not merely renamed copies of the same oscillator.
- [ ] Velocity/articulation changes alter timbre as well as loudness where appropriate.
- [ ] No aliasing, clicks, runaway tails, clipping, or excessive mobile memory allocation.
- [ ] Full mix remains clear and restrained; listening review approved.

### P2 — Drill drum programming and groove

- [ ] Expand kick pattern vocabulary with phrase-aware syncopation and kick/808 interlock.
- [ ] Add ghost notes, rimshots and restrained auxiliary percussion as separate roles.
- [ ] Improve hat grammar: broken groupings, triplet rolls, accents, rests, phrase-end fills and velocity contours.
- [ ] Add controlled pattern variation every 2/4/8 bars without losing the core pocket.
- [ ] Add per-hit timing/gain/timbre microvariation with deterministic bounds.
- [ ] Test groove identity and prevent straight-eighth trap fallback or overfilled subdivisions.

P2 acceptance gate:
- [ ] Half-time pocket remains clear at 138–145 BPM.
- [ ] Kick, snare, hats and percussion are distinguishable and complementary.
- [ ] Fills are sparse, phrase-aware and do not run continuously.
- [ ] Listening review approved.

### P3 — Advanced 808 and low-end system

- [ ] Add distinct tuned 808 voice families: clean/deep, harmonically rich and aggressive, each with safe gain staging.
- [ ] Improve glide engine: short pickups, long slides, note transitions and phrase punctuation; retain monophonic behavior.
- [ ] Add harmonic saturation/drive controls and level compensation.
- [ ] Implement kick/808 ducking or envelope-aware interlock where needed; avoid constant sidechain pumping.
- [ ] Add low-frequency phase/mono/sub checks and bass-to-kick masking diagnostics.
- [ ] Export separate bass/kick stems and report slide events and low-end metrics.

P3 acceptance gate:
- [ ] 808 pitch and slides are clearly audible and musically intentional.
- [ ] Bass is audible on small speakers without losing sub energy on full-range systems.
- [ ] Kick remains punchy without masking or phase cancellation.
- [ ] Mono compatibility and headroom tests pass; listening review approved.

### P4 — Arrangement, transitions, mix and mastering

- [ ] Implement section-aware automation for filters, sends, stereo width and instrument levels.
- [ ] Add transition vocabulary: risers, reverses, impacts, drum fills, stop-time gaps and short dropouts.
- [ ] Add bridge/breakdown and controlled energy curves; avoid constant density.
- [ ] Add bus processing and role-aware EQ/dynamics for drums, bass, lead, counter-melody, harmony and atmosphere.
- [ ] Add restrained spatial effects with separate dry/wet controls and stem-consistent export.
- [ ] Add mix diagnostics for masking, excessive overlap, stereo/mono compatibility, peak and loudness/headroom.
- [ ] Verify master, preview and stems derive from the same deterministic arrangement and mix decisions.

P4 acceptance gate:
- [ ] Track has a deliberate beginning, development, contrast, transitions and ending.
- [ ] No layer masks another role; vocal space remains intentional.
- [ ] Master has safe true-peak/headroom and no clipping; stems sum consistently to the master within defined tolerance.
- [ ] Full-track listening review approved.

## Completion protocol

For every task:
1. Inspect current `main` files and existing behavior.
2. Implement only the next unchecked item or a tightly related small group.
3. Add a test that would fail if the feature were only metadata or a silent/no-op implementation.
4. Run the existing genre, deterministic-render, audio-finiteness, headroom, duration, stem and regression checks.
5. Inspect rendered metrics and listen to the result where possible; do not claim perceptual success from code inspection.
6. Update this document's checkboxes and status only with evidence.
7. Verify GitHub Actions build/test and Pages deployment before claiming publication.
8. Report concise progress: phase, completed items, evidence, remaining blocker and current playable link.

## Status ledger

- Current active phase: **P0 — Composition and musical writing system**
- P0: IN PROGRESS — composition engine, phrase families, independent counter-line, section transformations including a four-bar tension bridge, pickups/turnarounds, manifest and structural tests implemented; broader chord-tension vocabulary and phrase-to-phrase voice-leading refinement, dedicated render inspection and listening review remain open.
- P1: BLOCKED
- P2: BLOCKED
- P3: BLOCKED
- P4: BLOCKED
- Perceptual approval: PENDING LISTENING
