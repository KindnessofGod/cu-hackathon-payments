// Pure helpers for the "read this page aloud" control. The browser part lives in components/ReadAloud.tsx.

/** Collapse whitespace, then cut into pieces no longer than `max`, preferring sentence ends. Browsers cut off long utterances. */
export function chunkForSpeech(text: string, max = 220): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const sentences = clean.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [clean];
  const out: string[] = [];
  let cur = "";
  const push = () => {
    if (cur) out.push(cur);
    cur = "";
  };
  for (const raw of sentences) {
    let s = raw.trim();
    while (s.length > max) {
      let cut = s.lastIndexOf(" ", max);
      if (cut <= 0) cut = max;
      push();
      out.push(s.slice(0, cut).trim());
      s = s.slice(cut).trim();
    }
    if (!s) continue;
    if (cur && cur.length + 1 + s.length > max) push();
    cur = cur ? `${cur} ${s}` : s;
  }
  push();
  return out;
}

/** What the page says first, in our own words: where you are and which key stops it. */
export function readAloudIntro(title: string): string {
  return `${title}. Reading this page aloud. Press Enter or Space to stop.`;
}

export const READ_BUTTON_LABEL = "Read this page aloud";
export const STOP_BUTTON_LABEL = "Stop reading";
export const NO_SPEECH_SAY = "Sorry, this browser cannot read aloud. Try Chrome or Safari.";
