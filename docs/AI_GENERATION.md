# External AI generation — paused

## Current decision
External full-track generation is disabled in SoundForge. A prompt sent to an external music model does not prove that the returned music follows the required composition method. Until SoundForge can analyze the returned melody/harmony/rhythm, compare candidates, diagnose weaknesses and revise the actual audio, external generation must not bypass the mandatory Composition Intelligence path.

The only active full-track creation path is the browser-native composition engine in app/composition-intelligence.js.

## Runtime boundary
GitHub Pages serves static files only. It does not provide GPU inference, model weights, persistent workers, or a private API proxy. A reachable GPU endpoint would be a separate service with its own cost, availability, privacy and licensing constraints.

## Re-enable gate
External model output may be re-enabled only after all of the following exist:
1. Rights-aware audio/MIDI analysis and provenance.
2. Reliable extraction of melody, harmony, rhythm, sections and confidence estimates.
3. Candidate comparison against the user's brief and the composition plan.
4. A supported revision path that changes the actual returned composition, not just its label or prompt.
5. Regression tests and a listening gate.
6. Clear disclosure of model, license, endpoint, privacy and compute requirements.

Until then, AI Studio must remain disabled and must not be presented as an alternate beat generator.
