/**
 * The three sounds of a payment, shared by the iPad and the studio screen:
 * - finger: the fingerprint was accepted (short, soft two-note "ok")
 * - paid:   the money moved (rising arpeggio with a sparkle)
 * - fail:   not paid (two low falling notes)
 * Each note is [frequency Hz, start s, length s].
 */
export type ChimeKind = "finger" | "paid" | "fail";

export const CHIMES: Record<ChimeKind, { notes: [number, number, number][]; wave: OscillatorType }> = {
  finger: { wave: "sine", notes: [[880, 0, 0.18], [1320, 0.09, 0.3]] },
  paid: {
    wave: "triangle",
    notes: [
      [784, 0, 0.35], // G5
      [988, 0.11, 0.35], // B5
      [1175, 0.22, 0.4], // D6
      [1568, 0.36, 0.9], // G6, held
      [2349, 0.36, 0.7], // sparkle
    ],
  },
  fail: { wave: "triangle", notes: [[392, 0, 0.32], [262, 0.22, 0.6]] },
};

export function isChime(k: unknown): k is ChimeKind {
  return k === "finger" || k === "paid" || k === "fail";
}

/** Plays one chime into `out` (a context's destination or a node that leads to it). */
export function playChime(ctx: BaseAudioContext, out: AudioNode, kind: ChimeKind, loud = 1): void {
  const { notes, wave } = CHIMES[kind];
  const t0 = ctx.currentTime + 0.02;
  for (const [hz, at, len] of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.value = hz;
    const peak = (hz > 2000 ? 0.25 : 0.6) * loud;
    gain.gain.setValueAtTime(0.0001, t0 + at);
    gain.gain.exponentialRampToValueAtTime(peak, t0 + at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + at + len);
    osc.connect(gain).connect(out);
    osc.start(t0 + at);
    osc.stop(t0 + at + len + 0.05);
  }
}
