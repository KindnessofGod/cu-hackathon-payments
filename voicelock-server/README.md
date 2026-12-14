# Voice lock proxy (prototype, not deployed)

Cleans the microphone audio so only the enrolled person's voice reaches the ElevenLabs agent. Target speaker extraction with the open ESPnet TD-SpeakerBeam model (CPU, no GPU, no per-call fee). Code: `server.py`.

## How it plugs in
Browser (ElevenLabs SDK in websocket mode) -> this proxy -> `wss://api.elevenlabs.io/...`. Point the SDK's `signedUrl` at `wss://<proxy>/ws?u=<url-encoded real signed URL>`. Only `api.elevenlabs.io` is allowed upstream. Before the call the browser sends one message `{"voicelock_enrol": "<base64 PCM16 16 kHz, 18-20 s of the owner talking>"}`. Everything except `user_audio_chunk` passes through untouched.

## Run
```
pip install torch --index-url https://download.pytorch.org/whl/cpu
pip install espnet espnet_model_zoo soundfile websockets
huggingface-cli download wyz/librimix_tse_clean_2mix_training_td_speakerbeam_16k --local-dir /models/td_speakerbeam
MODEL_DIR=/models/td_speakerbeam python server.py   # port 8765
```

## What was measured (14 Dec 2026, Kindness's real WhatsApp voice notes, one room)
- Whole-clip extraction with 18 s of enrolment: "send ten thousand naira to Tunde" came out clean from a mix with another speaker (the mix alone read as garbled text with two speakers).
- Enrolment length matters a lot: with 5 s or 10 s the other voice leaked through on the same clip.
- Streaming (1 s hops, 3-5 s windows) is NOT yet good enough: on the same clip the other voice leaked into the output. Extraction models always output something when the target is quiet, so a quiet owner means the other voice leaks. Cost: about 0.3 s CPU per 1 s hop on 4 cores once the enrolment is cached.
- Speaker-verification scores on 1.5 s windows are too close (0.55-0.74) to use as a gate.
- So: promising but unproven live. Needs more real clips (podcast, crowd, Pidgin/Yoruba/Hausa), a gate for "owner is silent", and a latency check on a phone.
