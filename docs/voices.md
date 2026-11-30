# Voices

`project.json` → `voice`: `engine`, `id`, `rate`, `pause` (seconds between phrases, stretched when a beat needs
more). Change only `voice`; the rest of the pipeline is the same for every engine.

Every phrase is cached in `build/cache/tts/` under its engine, voice, rate and spoken text: `narrate` generates only
the phrases that changed and prints how many it generated. `--fresh` generates every phrase of the named scenes
again, for another take.

## edge (default, free)

Microsoft Edge neural voices through `edge-tts`, with word timings for captions. No account. The service has no
SLA: a failing request is retried 4 times, and an outage means switching engine.

- en-US: `en-US-AndrewNeural` (default), `en-US-AvaNeural`, `en-US-BrianNeural`, `en-US-EmmaNeural`
- pt-BR: `pt-BR-AntonioNeural` (default when `lang` is Portuguese), `pt-BR-FranciscaNeural`, `pt-BR-ThalitaMultilingualNeural`
- list all: `uvx edge-tts --list-voices`
- sample one phrase: `uvx edge-tts --voice <id> --text "<phrase>" --write-media /tmp/sample.mp3`

`rate` speeds or slows the voice (`-10%`, `+5%`).

## elevenlabs (paid)

More natural prosody and voice cloning. `id` is the ElevenLabs voice id; the model defaults to
`eleven_multilingual_v2` (override with `ELEVENLABS_MODEL`). Billing is 1 credit per character: count the
characters of every narration block before a full run and tell the user the total. A cached phrase costs nothing;
a changed phrase and `--fresh` cost again, so try a single scene first (`bin/spielbot narrate <project> <scene>`).

The key comes only from the user's shell: `! export ELEVENLABS_API_KEY=...`. `rate` becomes the voice's `speed`,
kept within 0.7 and 1.2 (`-10%` is 0.9).

Status: implemented against the documented `with-timestamps` endpoint, not yet run with a live key. Verify the first
run: audio plays, captions land on the right words.

## Adding an engine

Add `async def speak_<name>(phrase, voice, rate) -> (pcm_24k_mono_s16le, [word start seconds])` to
`toolkit/narrate/narrate.py` and register it in `ENGINES`. Nothing else changes.
