// Voice lock: only the enrolled person's voice reaches the voice agent.
// Why: at the 14 Dec demo other people were talking while Kindness spoke, and their words mixed into his command.
// How: a small speaker-verification model (WavLM x-vector, runs in the browser, no cost per call) compares what the
// microphone hears with a voiceprint saved once. The agent's own microphone stays OPEN by default, so the owner's
// first word is never clipped. When someone else's voice is detected, the agent's microphone is muted until that
// voice stops. Limits (honest): the first ~1 s of a stranger's speech can still leak in, and two people talking at
// the very same instant are not separated. The read-back rule in the agent prompt covers that case.
// Tested on 14 Dec with synthetic voices only (same speaker 0.93 similarity, other voices 0.62 to 0.81). Needs a real
// phone test with real voices before trusting it.

const MODEL = "Xenova/wavlm-base-plus-sv";
const KEY = "payalone.voiceprint.v1";
const RATE = 16000;
/** Similarity at or above this counts as the owner. Real voices will need tuning; stored value can be overridden. */
export const DEFAULT_THRESHOLD = 0.7;
/** Never keep the agent muted longer than this: if the lock is wrong, the owner is cut off for at most this long. */
const MAX_MUTE_MS = 1500;

type Embedder = (audio: Float32Array) => Promise<number[]>;
let embedder: Promise<Embedder> | null = null;

function loadEmbedder(): Promise<Embedder> {
  embedder ??= (async () => {
    const { AutoProcessor, WavLMForXVector } = await import("@huggingface/transformers");
    const processor = await AutoProcessor.from_pretrained(MODEL);
    const model = await WavLMForXVector.from_pretrained(MODEL, { dtype: "q8" });
    return async (audio: Float32Array) => {
      const input = await processor(audio);
      const { embeddings } = await model(input);
      return normalise(Array.from(embeddings.data as Float32Array));
    };
  })();
  return embedder;
}

export function normalise(v: number[]): number[] {
  const n = Math.hypot(...v) || 1;
  return v.map((x) => x / n);
}
export function cosine(a: number[], b: number[]): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}
export function meanVoiceprint(list: number[][]): number[] {
  const m = list[0].map((_, i) => list.reduce((s, e) => s + e[i], 0) / list.length);
  return normalise(m);
}

export function savedVoiceprint(): number[] | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as number[]) : null;
  } catch {
    return null;
  }
}
export function clearVoiceprint() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // nothing saved
  }
}

/** Collects mono 16 kHz samples from a stream. */
function tap(stream: MediaStream, onSamples: (s: Float32Array) => void) {
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctx();
  const src = ctx.createMediaStreamSource(stream);
  const proc = ctx.createScriptProcessor(4096, 1, 1);
  const ratio = ctx.sampleRate / RATE;
  proc.onaudioprocess = (e) => {
    const x = e.inputBuffer.getChannelData(0);
    const out = new Float32Array(Math.floor(x.length / ratio));
    for (let i = 0; i < out.length; i++) {
      const from = Math.floor(i * ratio);
      const to = Math.max(from + 1, Math.floor((i + 1) * ratio));
      let s = 0;
      for (let j = from; j < to && j < x.length; j++) s += x[j];
      out[i] = s / (to - from);
    }
    onSamples(out);
  };
  const mute = ctx.createGain(); // the tap must be connected to run, but must make no sound
  mute.gain.value = 0;
  src.connect(proc);
  proc.connect(mute);
  mute.connect(ctx.destination);
  return () => {
    proc.onaudioprocess = null;
    try {
      src.disconnect();
      proc.disconnect();
    } catch {
      // already closed
    }
    void ctx.close();
  };
}

const rms = (a: Float32Array) => Math.sqrt(a.reduce((s, x) => s + x * x, 0) / (a.length || 1));

/** Records `seconds` of the owner talking (only the loud parts count) and saves the voiceprint. */
export async function enrol(stream: MediaStream, seconds = 10, onProgress?: (spokenSeconds: number) => void): Promise<number[]> {
  const speech: Float32Array[] = [];
  let spoken = 0;
  const stop = tap(stream, (s) => {
    if (rms(s) > 0.015) {
      speech.push(s);
      spoken += s.length / RATE;
      onProgress?.(spoken);
    }
  });
  const start = Date.now();
  while (spoken < seconds && Date.now() - start < seconds * 3000) await new Promise((r) => setTimeout(r, 200));
  stop();
  if (spoken < 4) throw new Error("not enough speech to learn the voice");
  const all = new Float32Array(speech.reduce((n, c) => n + c.length, 0));
  let o = 0;
  for (const c of speech) {
    all.set(c, o);
    o += c.length;
  }
  const embed = await loadEmbedder();
  const WIN = 3 * RATE;
  const parts: number[][] = [];
  for (let i = 0; i + WIN <= all.length; i += WIN) parts.push(await embed(all.subarray(i, i + WIN)));
  if (parts.length === 0) parts.push(await embed(all));
  const print = meanVoiceprint(parts);
  localStorage.setItem(KEY, JSON.stringify(print));
  return print;
}

export interface Gate {
  stop(): void;
}

/**
 * Mutes the agent's microphone while a voice that is not the owner's is speaking.
 * `setMuted` is the agent session's setMicMuted. The agent mic is open unless a stranger is detected.
 */
export function startGate(args: { stream: MediaStream; setMuted: (m: boolean) => void; threshold?: number; onChange?: (state: "owner" | "other" | "quiet", score?: number) => void; log?: (line: string) => void; agentSpeaking?: () => boolean }): Gate {
  const print = savedVoiceprint();
  if (!print) throw new Error("no voiceprint saved");
  const thr = args.threshold ?? DEFAULT_THRESHOLD;
  const WIN = Math.round(2 * RATE);
  const buf: number[] = [];
  let lastLoud = 0;
  let muted = false;
  let busy = false;
  let strikes = 0;
  let mutedAt = 0;
  let judged = 0;
  const set = (m: boolean, score?: number) => {
    if (m === muted) return;
    muted = m;
    mutedAt = Date.now();
    args.setMuted(m);
    args.onChange?.(m ? "other" : "owner", score);
  };
  const stopTap = tap(args.stream, (s) => {
    const loud = rms(s) > 0.015;
    if (loud) lastLoud = Date.now();
    for (const v of s) buf.push(v);
    if (buf.length > WIN) buf.splice(0, buf.length - WIN);
    // a stranger who stopped talking, or a mute that has lasted too long (fail open): open the microphone again
    if (muted && ((!loud && Date.now() - lastLoud > 700) || Date.now() - mutedAt > MAX_MUTE_MS)) {
      strikes = 0;
      set(false);
    }
  });
  const timer = setInterval(async () => {
    // Only judge live speech, and never while the agent is talking: its own voice comes back through the speaker.
    if (busy || buf.length < WIN * 0.6 || Date.now() - lastLoud > 600) return;
    if (args.agentSpeaking?.()) {
      strikes = 0;
      if (muted) set(false);
      return;
    }
    busy = true;
    try {
      const embed = await loadEmbedder();
      const score = cosine(await embed(Float32Array.from(buf)), print);
      if (++judged % 3 === 0 || score < thr) args.log?.(`score ${score.toFixed(2)} thr ${thr} strikes ${strikes}`);
      if (score >= thr) {
        strikes = 0;
        set(false, score);
      } else if (++strikes >= 3) set(true, score); // three low scores in a row, so a noisy window does not cut the owner off
    } catch {
      // never block the owner because the check failed
      set(false);
    } finally {
      busy = false;
    }
  }, 500);
  void loadEmbedder(); // warm the model while the conversation connects
  return {
    stop() {
      clearInterval(timer);
      stopTap();
      if (muted) args.setMuted(false);
    },
  };
}
