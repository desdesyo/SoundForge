# SoundForge AI Generation

## Decision

SoundForge's browser DSP remains useful for instruments, editing, mastering and offline exports, but it is not a substitute for a learned music foundation model. The AI Studio page integrates the official ACE-Step 1.5 asynchronous REST API.

- Browser UI: `app/ai-studio.html`, `app/ai-studio.js`, `app/ai-studio.css`.
- Model: ACE-Step 1.5 (open model; check the upstream license and model card before redistribution or commercial deployment).
- API flow: `POST /release_task` → poll `POST /query_result` → play/download returned `/v1/audio` URLs.
- Audio is sent only after the user presses Generate and only to the endpoint they configured.
- The API key is held in browser session storage; endpoint is stored in local storage. Do not put credentials in source code or Git.
- GitHub Pages serves only static frontend files. It does not provide GPU inference, persistent workers, model weights, or a private API proxy.

## How to use

1. Open `/app/ai-studio.html`.
2. Configure a reachable ACE-Step API server (default API port is 8001).
3. If API authentication is enabled, enter its key. The key is not committed to the repository.
4. Check connection, enter a prompt and parameters, then generate.
5. The page polls task status and exposes the generated audio for playback/download.

The ACE-Step API is documented upstream at https://github.com/ACE-Music/ACE-Step-1.5/blob/main/docs/en/API.md.

## No-server route

The upstream ACE-Step README currently advertises https://acemusic.ai as a free hosted option. It is an external service, not a SoundForge-owned endpoint or guaranteed API. SoundForge links to it as a no-setup fallback and does not scrape, automate, or claim integration with its private interface.

## Deployment reality

A reliable always-on AI music service needs inference compute. There is no honest way to host a large generative model on GitHub Pages or run it on a low-memory phone. A free hosted demo can be rate-limited, sleeping, changed, or discontinued. Do not claim unlimited, guaranteed, private, or commercial availability unless the actual provider terms and capacity support it.

## Quality workflow

1. Start with a composition brief: genre, emotional arc, tempo, key, instrumental/vocal status, and reference roles.
2. Generate candidate arrangements with ACE-Step rather than assembling a generic fixed loop.
3. Listen to candidates at matched loudness; do not mark a result approved based only on technical render success.
4. Keep the original model output. Use SoundForge mastering and editing as optional post-production, not as a fake substitute for composition.
5. Store prompt, seed/model metadata, duration, user review and revision notes with each accepted generation.

## Current limitations

- The browser UI integrates the documented ACE-Step REST API; it does not bundle model weights.
- A reachable API endpoint with CORS access is required for in-page generation. The upstream ACE-Step 1.5 API currently allows only null/localhost origins by default (`acestep/api/route_setup.py`). For a hosted SoundForge page, the server operator must add `https://desdesyo.github.io` to `allow_origins` (or configure an equivalent restricted origin allowlist) and redeploy the API. Do not use wildcard CORS together with credentialed requests. The browser must reach the API over HTTPS when the page is served over HTTPS.
- The official ACE-Step Hugging Face Space (`https://huggingface.co/spaces/ACE-Music/Ace-Step-v1.5`) is linked as a hosted demo; it is a separate Gradio app, not a SoundForge API endpoint. The acemusic.ai website is also separate. Its developer API is a paid, credit-based product and must not be described as free or embedded directly in browser code.
- No audio listening or perceptual quality approval is claimed by this integration.


## Deploying a connected ACE-Step server

This is an optional server deployment path. It is **not** deployed by GitHub Pages and requires a separate GPU machine or GPU cloud instance.

### Hardware and install

The upstream install guide currently lists Python 3.11–3.12, approximately 10 GB of core model storage, and at least 4 GB VRAM for DiT-only mode or 6 GB for LM+DiT mode. Performance and memory depend on model, duration, and offload settings. A phone is not a viable host.

On a Linux GPU host:

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
git clone https://github.com/ACE-Music/ACE-Step-1.5.git
cd ACE-Step-1.5
uv sync
```

Configure the API to bind on loopback behind a TLS reverse proxy:

```bash
export ACESTEP_API_HOST=127.0.0.1
export ACESTEP_API_PORT=8001
export ACESTEP_API_KEY='generate-a-long-random-secret'
uv run acestep-api
```

### CORS allowlist

In the upstream checkout, edit `acestep/api/route_setup.py` and add only this origin to the existing `allow_origins` list:

```python
"https://desdesyo.github.io",
```

A minimal patch is included at `deploy/ace-step/soundforge-cors.patch`. Keep the API key enabled. Put the API behind HTTPS and a firewall; do not expose an unauthenticated generation endpoint to the public internet.

### Connect SoundForge

1. Open the AI Studio page served from this repository's `/app/` path.
2. Enter the HTTPS API base URL (for example `https://music-api.example.com`) and the API key.
3. Press **Check connection**. The page calls `/health` and `/v1/models`; model choices are populated from the actual server response.
4. Generate. SoundForge submits `/release_task`, polls `/query_result`, and plays the returned `/v1/audio` file.

Do not put the API key into GitHub files, Pages source, query strings, or a shared public link.

### Free-use reality

The open model weights are free to obtain under their published license, but inference still consumes GPU compute. A persistent, reliable, unlimited public service cannot be promised at zero cost. Community-hosted demos may be free but can sleep, queue, impose limits, or disappear. The linked Hugging Face Space is a separate hosted demo, not the SoundForge backend. The ACE Music developer API is credit-based; website access and API credits are separate.
