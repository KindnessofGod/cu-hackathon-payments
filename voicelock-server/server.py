"""Voice lock proxy. Sits between the browser and the ElevenLabs agent websocket and cleans the user's microphone audio
so only the enrolled person's voice goes through (target speaker extraction, ESPnet TD-SpeakerBeam, CPU).

Browser (ElevenLabs SDK, websocket mode) --wss--> this proxy --wss--> wss://api.elevenlabs.io/...
  - The SDK's signed URL is replaced by  wss://<this server>/ws?u=<url-encoded real signed URL>.
  - First message from the browser may be {"voicelock_enrol": "<base64 PCM16 16 kHz mono, 10-20 s of the owner>"}.
    It is consumed here and never forwarded. Without it, audio is passed through untouched.
  - Every {"user_audio_chunk": ...} is cleaned; all other messages (tools, transcripts, agent audio) pass both ways untouched.
Delay: about 0.5 s of look-ahead. Not tested on real phones yet. See README.md.
"""
import asyncio, base64, json, os, sys, time
from urllib.parse import parse_qs, urlparse

import numpy as np
import websockets

RATE = 16000
WIN = int(os.environ.get('WIN_SECONDS', '5')) * RATE  # model window; longer = better at choosing the right voice, slower
HOP = RATE              # run every 1 s of new audio (about 0.45 s of CPU per run on 4 cores)
ENROL_SECONDS = 20      # tested 14 Dec: 5 s and 10 s of enrolment let the other voice through on a real clip, 18 s did not
LOOKAHEAD = RATE // 2   # last 0.5 s of the window is not emitted yet (no right context)
ALLOWED_HOST = os.environ.get("UPSTREAM_HOST", "api.elevenlabs.io")
MODEL_DIR = os.environ.get("MODEL_DIR", "/models/td_speakerbeam")
_sep = None


def separator():
    global _sep
    if _sep is None:
        from espnet2.bin.enh_tse_inference import SeparateSpeech
        _sep = SeparateSpeech(
            train_config=f"{MODEL_DIR}/exp/training_td_speakerbeam_16k/config.yaml",
            model_file=f"{MODEL_DIR}/exp/training_td_speakerbeam_16k/last.ckpt",
            device="cpu",
        )
        _cache_enrolment(_sep.enh_model.extractor)
    return _sep


def _cache_enrolment(extractor):
    """The enrolment audio never changes inside a session, but the model re-reads all of it on every call (about 1 s of CPU).
    Remember the result of its auxiliary network for the same input."""
    import torch

    class Cached(torch.nn.Module):
        def __init__(self, inner):
            super().__init__()
            self.inner, self.key, self.val = inner, None, None

        def forward(self, x):
            key = (tuple(x.shape), float(x.double().sum()))
            if key != self.key:
                self.key, self.val = key, self.inner(x)
            return self.val

    extractor.auxiliary_net = Cached(extractor.auxiliary_net)


def pcm_to_f32(b: bytes) -> np.ndarray:
    return np.frombuffer(b, dtype="<i2").astype(np.float32) / 32768.0


def f32_to_pcm(a: np.ndarray) -> bytes:
    return (np.clip(a, -1, 1) * 32767).astype("<i2").tobytes()


class Cleaner:
    """Streaming wrapper: audio in, cleaned audio out, about LOOKAHEAD late."""

    def __init__(self, enrol: np.ndarray | None, extract=None):
        self.enrol = enrol[: ENROL_SECONDS * RATE] if enrol is not None else None
        self.extract = extract or self._extract
        self.buf = np.zeros(0, dtype=np.float32)  # all audio not yet emitted plus context
        self.total = 0        # samples received
        self.emitted = 0      # samples emitted
        self.next_run = HOP

    def _extract(self, mix: np.ndarray) -> np.ndarray:
        out = separator()(mix[None, :], fs=RATE, enroll_ref1=self.enrol[None, :])[0]
        return np.asarray(out).squeeze().astype(np.float32)

    def flush(self) -> np.ndarray:
        """The last audio, held back for look-ahead, at the end of a stream."""
        if self.enrol is None or self.total <= self.emitted:
            return np.zeros(0, dtype=np.float32)
        base = self.total - len(self.buf)
        start = max(0, self.total - WIN)
        cleaned = self.extract(self.buf[start - base :])[: self.total - start]
        out = cleaned[max(self.emitted, start) - start :]
        self.emitted = self.total
        return out

    def push(self, chunk: np.ndarray) -> np.ndarray:
        """Returns cleaned samples ready to send (may be empty)."""
        if self.enrol is None:
            return chunk
        self.buf = np.concatenate([self.buf, chunk])
        self.total += len(chunk)
        out = np.zeros(0, dtype=np.float32)
        while self.total >= self.next_run:
            end = self.next_run                       # window end (absolute sample index)
            start = max(0, end - WIN)
            base = self.total - len(self.buf)         # absolute index of buf[0]
            mix = self.buf[start - base : end - base]
            cleaned = self.extract(mix)[: len(mix)]
            emit_to = end - LOOKAHEAD
            if emit_to > self.emitted:
                lo = max(self.emitted, start)
                piece = cleaned[lo - start : emit_to - start]
                if self.emitted < lo:  # audio before the window start: send silence rather than skip time
                    piece = np.concatenate([np.zeros(lo - self.emitted, dtype=np.float32), piece])
                out = np.concatenate([out, piece])
                self.emitted = emit_to
            self.next_run += HOP
            keep_from = max(0, self.emitted - WIN)    # drop audio we can never need again
            drop = keep_from - base
            if drop > 0:
                self.buf = self.buf[drop:]
        return out


async def handle(client):
    q = parse_qs(urlparse(client.request.path).query)
    upstream = (q.get("u") or [""])[0]
    u = urlparse(upstream)
    if u.scheme != "wss" or u.hostname != ALLOWED_HOST:
        await client.close(1008, "upstream not allowed")
        return
    loop = asyncio.get_running_loop()
    cleaner = Cleaner(None)
    async with websockets.connect(upstream, max_size=None) as up:
        async def to_up():
            async for msg in client:
                if isinstance(msg, str):
                    try:
                        j = json.loads(msg)
                    except ValueError:
                        j = {}
                    if "voicelock_enrol" in j:
                        cleaner.__init__(pcm_to_f32(base64.b64decode(j["voicelock_enrol"])))
                        await loop.run_in_executor(None, separator)  # warm the model
                        continue
                    if "user_audio_chunk" in j and cleaner.enrol is not None:
                        pcm = pcm_to_f32(base64.b64decode(j["user_audio_chunk"]))
                        out = await loop.run_in_executor(None, cleaner.push, pcm)
                        if len(out):
                            await up.send(json.dumps({"user_audio_chunk": base64.b64encode(f32_to_pcm(out)).decode()}))
                        continue
                await up.send(msg)

        async def to_client():
            async for msg in up:
                await client.send(msg)

        t1, t2 = asyncio.create_task(to_up()), asyncio.create_task(to_client())
        await asyncio.wait({t1, t2}, return_when=asyncio.FIRST_COMPLETED)
        for t in (t1, t2):
            t.cancel()


async def main():
    port = int(os.environ.get("PORT", "8765"))
    async with websockets.serve(handle, "0.0.0.0", port, max_size=None):
        print("voice lock proxy on", port, flush=True)
        await asyncio.Future()

if __name__ == "__main__":
    asyncio.run(main())
