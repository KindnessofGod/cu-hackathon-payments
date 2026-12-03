// The welcome sound when someone presses Start demo: a soft low swell, then a rising major chord (C, E, G, C).
// Made in the browser with Web Audio, so there is no sound file to load or license.
export type Note = { freq: number; at: number; len: number; gain: number; type: OscillatorType };

export const CHIME: Note[] = [
  { freq: 65.41, at: 0, len: 1.1, gain: 0.5, type: "sine" }, // C2: the "boom"
  { freq: 523.25, at: 0.08, len: 1.3, gain: 0.16, type: "sine" }, // C5
  { freq: 659.25, at: 0.2, len: 1.2, gain: 0.14, type: "sine" }, // E5
  { freq: 783.99, at: 0.32, len: 1.1, gain: 0.13, type: "sine" }, // G5
  { freq: 1046.5, at: 0.44, len: 1.0, gain: 0.1, type: "triangle" }, // C6
];
/** When the chime has faded, in ms: the guide's voice starts after this. */
export const CHIME_MS = 1500;

/** Plays the chime. Call it straight from a click, so the browser allows sound. Silent if audio is not available. */
export function playChime(): void {
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const out = ctx.createGain();
    out.gain.value = 0.9;
    // A short echo gives it room, like a small hall.
    const echo = ctx.createDelay();
    echo.delayTime.value = 0.18;
    const fb = ctx.createGain();
    fb.gain.value = 0.25;
    echo.connect(fb).connect(echo);
    out.connect(ctx.destination);
    out.connect(echo);
    echo.connect(ctx.destination);
    const t0 = ctx.currentTime + 0.02;
    for (const n of CHIME) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = n.type;
      o.frequency.value = n.freq;
      const s = t0 + n.at;
      g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(n.gain, s + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, s + n.len);
      o.connect(g).connect(out);
      o.start(s);
      o.stop(s + n.len + 0.05);
    }
    setTimeout(() => void ctx.close().catch(() => undefined), CHIME_MS + 1500);
  } catch {
    /* no audio: the guide still starts */
  }
}
