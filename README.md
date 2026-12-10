# SoundForge

Standalone browser-native audio synthesis workstation. Independent from all game projects and repositories.

## Player
The public player is published from this repository's GitHub Pages at `/app/`.

The player includes a browser-native original genre-constrained Drill generator (142 BPM, F minor) that exports a master WAV, editable stems, individual synthesized source sounds, and project/report metadata in a ZIP.

## AI Music Generation

Open `app/ai-studio.html` for the ACE-Step 1.5 integration. The browser page talks to a user-configured ACE-Step REST API; GitHub Pages itself does not provide GPU inference. See [AI generation architecture](docs/AI_GENERATION.md). For no-setup hosted generation, the upstream ACE-Step project currently links to [ACE Music](https://acemusic.ai) as a free option; it is a separate service, not a SoundForge API.

## Runtime
JavaScript DSP and Web Audio API run locally in the browser. No Python, paid API, server renderer, or game dependency is required. The player loads `../templates/catalog.json`.

## Project map
- `app/` — mobile player and DSP engine
- `templates/catalog.json` — registered synthesis recipes
- `knowledge/` — architecture and sound-design knowledge base
- `protocol/` — task contract
- `library/` — source and generated sound library
- `results/` — technical render reports
- `OPERATOR_POLICY.md` — binding operating rules
- `.internal/MUSICAL_INTELLIGENCE_ROADMAP.md` — cross-genre musical intelligence backlog (analysis, hooks, composition search, arrangement and feedback learning)
- `archive/` — historical Python renderer, not used at runtime

Generated WAVs are exported locally by the browser. Historical report JSON files were transferred; previous binary WAV artifacts were not copied in this pass. Perceptual sound quality remains pending until actual listening review.