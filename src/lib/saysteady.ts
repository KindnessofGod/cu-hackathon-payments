// Speaks a line so it is heard to the end. Browser speech has known traps:
// - an utterance with no live reference can be garbage-collected mid-word (Chrome);
// - speak() straight after cancel() can be dropped or clipped (Safari, Chrome);
// - long utterances stall after about 15 seconds (Chrome), so we speak sentence by sentence and nudge resume().
export function sentences(text: string): string[] {
  return (text.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) ?? [text]).map((s) => s.trim()).filter(Boolean);
}

const held: SpeechSynthesisUtterance[] = []; // live references until each line ends
let keepAlive: ReturnType<typeof setInterval> | null = null;
let gen = 0;

export function saySteady(synth: SpeechSynthesis, text: string, opts: { lang?: string; rate?: number; onDone?: () => void } = {}): void {
  const me = ++gen;
  const busy = synth.speaking || synth.pending;
  if (busy) synth.cancel();
  const go = () => {
    if (me !== gen) return; // a newer line took over
    held.length = 0;
    const parts = sentences(text);
    parts.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p);
      u.lang = opts.lang ?? "en-NG";
      u.rate = opts.rate ?? 0.97;
      if (i === parts.length - 1) u.onend = u.onerror = () => { if (me === gen) { stopKeepAlive(); opts.onDone?.(); } };
      held.push(u);
      synth.speak(u);
    });
    stopKeepAlive();
    keepAlive = setInterval(() => { if (synth.speaking && !synth.paused) synth.resume(); else if (!synth.pending && !synth.speaking) stopKeepAlive(); }, 5000);
  };
  if (busy) setTimeout(go, 120); // give the cancel time to settle
  else go();
}

function stopKeepAlive() {
  if (keepAlive) clearInterval(keepAlive);
  keepAlive = null;
}

/** Call inside a tap: unlocks speech on iPhone and iPad so later lines (after a timer) can play. */
export function unlockSpeech(synth: SpeechSynthesis): void {
  try {
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    held.push(u);
    synth.speak(u);
  } catch {
    /* no speech */
  }
}
