// Records one short spoken answer from the microphone and returns it as 16 kHz mono WAV.
// Recording stops after the person goes quiet (about 1 second after speaking) or after maxMs.
// The microphone is released as soon as recording ends.

export function canListen(): boolean {
  return typeof window !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia) && typeof AudioContext !== "undefined";
}

const TARGET_RATE = 16000;
const MIC: MediaStreamConstraints = { audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: true, channelCount: 1 } };

// 26 Dec root cause: each answer opened the microphone fresh, right after the app finished speaking. The echo
// canceller and gain control start cold on a new microphone and need about half a second to settle, so the first
// word was mangled ("pay" came back as "PP", "TPP", "Pipi"; "Faptos, I said pay now" kept only the later words).
// Now the microphone opens BEFORE the app reads the request and stays open for the whole conversation, so it has
// settled (and heard the app's own voice) by the time the customer answers.
let warm: Promise<MediaStream> | null = null;

/** Open the microphone ahead of time and keep it open until releaseMic(). Not on iPhone/iPad (it changes the audio route there). */
export function warmMic(): void {
  if (warm || !canListen() || isIos()) return;
  warm = navigator.mediaDevices.getUserMedia(MIC);
  warm.catch(() => { warm = null; });
}

export function releaseMic(): void {
  const w = warm;
  warm = null;
  void w?.then((st) => st.getTracks().forEach((t) => t.stop()), () => {});
}

function isIos(): boolean {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);
}

export async function recordAnswer(opts: { maxMs?: number; silenceMs?: number; waitForSpeechMs?: number } = {}): Promise<Blob | null> {
  const maxMs = opts.maxMs ?? 6000;
  const silenceMs = opts.silenceMs ?? 1000;
  const waitForSpeechMs = opts.waitForSpeechMs ?? 5000;
  const shared = warm;
  const stream = shared ? await shared : await navigator.mediaDevices.getUserMedia(MIC);
  const ctx = new AudioContext();
  await ctx.resume();
  const source = ctx.createMediaStreamSource(stream);
  const node = ctx.createScriptProcessor(4096, 1, 1);
  const chunks: Float32Array[] = [];
  let heardSpeech = false;
  let lastLoud = 0;
  const started = performance.now();
  // Noise floor: the first few blocks set it, so a noisy market does not count as speech.
  let floor = 0;
  let blocks = 0;

  const done = new Promise<void>((resolve) => {
    node.onaudioprocess = (e) => {
      const input = e.inputBuffer.getChannelData(0);
      chunks.push(new Float32Array(input));
      let sum = 0;
      for (let i = 0; i < input.length; i++) sum += input[i] * input[i];
      const rms = Math.sqrt(sum / input.length);
      const now = performance.now();
      if (blocks < 3) floor = Math.max(floor, rms);
      blocks++;
      // The floor is capped: a quick "pay" right after the prompt (or the prompt's echo) must not count as noise.
      if (blocks > 3 && rms > Math.max(0.015, Math.min(floor * 2.5, 0.05))) {
        heardSpeech = true;
        lastLoud = now;
      }
      const elapsed = now - started;
      if (elapsed > maxMs || (heardSpeech && now - lastLoud > silenceMs) || (!heardSpeech && elapsed > waitForSpeechMs)) resolve();
    };
  });
  source.connect(node);
  node.connect(ctx.destination);
  await done;
  node.disconnect();
  source.disconnect();
  if (!shared) stream.getTracks().forEach((t) => t.stop());
  const rate = ctx.sampleRate;
  await ctx.close();
  if (!heardSpeech) return null;
  return toWav(downsample(join(chunks), rate, TARGET_RATE), TARGET_RATE);
}

function join(chunks: Float32Array[]): Float32Array {
  const out = new Float32Array(chunks.reduce((n, c) => n + c.length, 0));
  let o = 0;
  for (const c of chunks) {
    out.set(c, o);
    o += c.length;
  }
  return out;
}

function downsample(input: Float32Array, from: number, to: number): Float32Array {
  if (from === to) return input;
  const ratio = from / to;
  const out = new Float32Array(Math.floor(input.length / ratio));
  for (let i = 0; i < out.length; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(input.length, Math.floor((i + 1) * ratio));
    let sum = 0;
    for (let j = start; j < end; j++) sum += input[j];
    out[i] = sum / Math.max(1, end - start);
  }
  return out;
}

function toWav(samples: Float32Array, rate: number): Blob {
  const buf = new ArrayBuffer(44 + samples.length * 2);
  const v = new DataView(buf);
  const text = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  text(0, "RIFF");
  v.setUint32(4, 36 + samples.length * 2, true);
  text(8, "WAVE");
  text(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, 1, true); // mono
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  text(36, "data");
  v.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Blob([buf], { type: "audio/wav" });
}

type Rec = { lang: string; interimResults: boolean; continuous: boolean; maxAlternatives?: number; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null; start: () => void; stop: () => void };

/** The browser's own speech recognition, used when our hosted listening is not available. Resolves with the words heard, or "". */
export function recognizeLocal(maxMs = 7000): Promise<string> {
  const W = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
  const C = W.SpeechRecognition ?? W.webkitSpeechRecognition;
  if (!C) return Promise.resolve("");
  return new Promise((resolve) => {
    let said = "";
    const r = new C();
    r.lang = "en-NG";
    r.interimResults = false;
    r.continuous = false;
    r.onresult = (e) => { said = e.results[0]?.[0]?.transcript ?? ""; };
    r.onend = () => resolve(said);
    r.onerror = () => resolve(said);
    const t = setTimeout(() => { try { r.stop(); } catch { /* already stopped */ } }, maxMs);
    const done = r.onend;
    r.onend = () => { clearTimeout(t); done?.(); };
    try { r.start(); } catch { clearTimeout(t); resolve(""); }
  });
}

/** iPhone and iPad: the browser's recognition and our recording cannot share the microphone there. */
export function canListenTwice(): boolean {
  if (typeof navigator === "undefined") return false;
  const W = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
  return !isIos() && Boolean(W.SpeechRecognition ?? W.webkitSpeechRecognition);
}

/**
 * The browser's own recognition, run AT THE SAME TIME as our recording (26 Dec: a lone "pay" kept coming back
 * from the recording as "PP" or "TPP"). Gives every guess the browser has (up to 5), so "pay" is found even
 * when it is not the first guess. stop() ends it early.
 */
export function recognizeAlongside(maxMs = 7000): { result: Promise<string[]>; stop: () => void } {
  const W = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
  const C = W.SpeechRecognition ?? W.webkitSpeechRecognition;
  if (!C) return { result: Promise.resolve([]), stop: () => {} };
  const r = new C();
  const result = new Promise<string[]>((resolve) => {
    let said: string[] = [];
    r.lang = "en-NG";
    r.interimResults = false;
    r.continuous = false;
    r.maxAlternatives = 5;
    r.onresult = (e) => {
      const first = e.results[0];
      said = first ? Array.from(first, (a) => a.transcript) : [];
    };
    const t = setTimeout(() => { try { r.stop(); } catch { /* already stopped */ } }, maxMs);
    r.onend = () => { clearTimeout(t); resolve(said); };
    r.onerror = () => { clearTimeout(t); resolve(said); };
    try { r.start(); } catch { clearTimeout(t); resolve([]); }
  });
  return { result, stop: () => { try { r.stop(); } catch { /* already stopped */ } } };
}
