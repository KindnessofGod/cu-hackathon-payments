// Voice seams. Voice is the interface only: nothing here can approve money.
//
// SpeechOutput: the hosted voice (ElevenLabs, or Spitch for Igbo) via /api/voice/speak, falling back to
//               the browser's built-in English voice if the hosted one does not start within 4 seconds.
// Listening:    src/lib/listen.ts records a short answer; /api/voice/listen hears it (Spitch or ElevenLabs).
//               A spoken "pay" only opens the fingerprint prompt.

import { speechHost, tellDemo } from "./speechhost";

export type Lang = "en" | "yo" | "ig" | "ha" | "pcm";

export interface SpeechOutput {
  speak(text: string, lang?: Lang): Promise<void>;
  stop(): void;
}


// eslint-disable-next-line @typescript-eslint/no-unused-vars -- held on purpose so the line is not garbage-collected
let lastSpoken: SpeechSynthesisUtterance | null = null;
export class BrowserSpeechOutput implements SpeechOutput {
  /** Private words (PIN keys): spoken, but never shown on the demo guide. */
  speakPrivate(text: string): Promise<void> {
    return this.speak(text, true);
  }
  speak(text: string, hidden?: unknown): Promise<void> {
    const opts = { private: hidden === true };
    return new Promise((resolve) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return resolve();
      const synth = speechHost(window).speechSynthesis ?? window.speechSynthesis;
      // The guided demo shows these exact words while they are spoken, except private ones (PIN keys).
      if (!opts.private) tellDemo(window, "said", text);
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-NG";
      u.rate = 0.95;
      lastSpoken = u; // a live reference, or Chrome can drop it mid-word
      u.onend = () => resolve();
      u.onerror = () => resolve();
      synth.speak(u);
    });
  }
  stop(): void {
    if (typeof window !== "undefined" && "speechSynthesis" in window) (speechHost(window).speechSynthesis ?? window.speechSynthesis).cancel();
  }
}


/**
 * Plays one of the server's own sentences (the browser only names which one). Starts inside the tap
 * that asked for it, which iOS requires for sound. Falls back to the built-in voice on any failure.
 */
export class HostedSpeechOutput {
  private audio: HTMLAudioElement | null = null;
  constructor(private fallback: BrowserSpeechOutput) {}

  /** Resolves when the sentence has finished playing (or could not be played). */
  play(params: Record<string, string>, fallbackText: string): Promise<void> {
    this.stop();
    // Inside the guided demo, play from the page that holds the phones: that page already has the visitor's
    // tap, so the browser lets the sound start at once instead of blocking it in this frame.
    const host = (typeof window !== "undefined" ? speechHost(window) : undefined) as (Window & typeof globalThis) | undefined;
    const a = new (host?.Audio ?? Audio)(`/api/voice/speak?${new URLSearchParams(params).toString()}`);
    this.audio = a;
    let started = false;
    let gaveUp = false;
    return new Promise<void>((resolve) => {
      const giveUp = () => {
        if (started || gaveUp) return;
        gaveUp = true;
        a.pause();
        void this.fallback.speak(fallbackText).then(resolve);
      };
      // The natural voice takes about 3 to 4 seconds to start (measured on payalone.tech, 17 Dec). In the guided
      // demo, wait for it rather than drop to the robotic browser voice; elsewhere keep the short wait.
      const inDemo = typeof window !== "undefined" && speechHost(window) !== window;
      const timer = setTimeout(giveUp, inDemo ? 12000 : 4000);
      a.addEventListener("playing", () => {
        started = true;
        clearTimeout(timer);
      });
      a.addEventListener("ended", () => resolve());
      a.addEventListener("pause", () => {
        if (started) resolve();
      });
      a.addEventListener("error", () => {
        clearTimeout(timer);
        if (started) resolve();
        else giveUp();
      });
      a.play().catch(() => {
        clearTimeout(timer);
        giveUp();
      });
    });
  }

  stop(): void {
    this.audio?.pause();
    this.audio = null;
    this.fallback.stop();
  }
}
