# SoundForge

Standalone browser-native audio synthesis workstation. Independent from all game repositories.

## Player
After GitHub Pages is enabled, open `/app/` on this repository's Pages domain.

## Runtime
JavaScript DSP and Web Audio API run locally in the browser. No Python, paid API, server renderer, or game dependency is required. The player loads `templates/catalog.json`.

## Project map
- `app/` — mobile player and DSP engine
- `templates/catalog.json` — registered synthesis recipes
- `knowledge/` — architecture and sound-design knowledge base
- `protocol/` — task contract
- `library/` — source and generated sound library
- `results/` — technical render reports
- `OPERATOR_POLICY.md` — binding operating rules

Perceptual sound quality remains pending until actual listening review.