"use client";
// "Read this page aloud": the first thing a keyboard user reaches with Tab. Uses the browser's own speech.
// Browsers block sound until a tap or key press, so this is a button, not an autoplay.
// Hidden on the app screens (wallet, demo, merchant ...) that already speak with their own voice, so two voices never overlap.
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { chunkForSpeech, NO_SPEECH_SAY, READ_BUTTON_LABEL, readAloudIntro, STOP_BUTTON_LABEL } from "@/lib/readaloud";

const OWN_VOICE = ["/wallet", "/demo", "/merchant", "/judge", "/stage", "/mock-wallet"];

function pageParts(): string[] {
  const root = document.querySelector("main") ?? document.body;
  const out: string[] = [];
  root.querySelectorAll("h1,h2,h3,p,li,summary,figcaption,dt,dd,a.button,button").forEach((el) => {
    if (el.closest("[aria-hidden='true'],[hidden],.sr-only")) return;
    if (el.matches("li") && el.querySelector("p,li")) return;
    const t = (el.getAttribute("aria-label") ?? el.textContent ?? "").trim();
    if (!t) return;
    const isLink = el.matches("a,button");
    out.push(...chunkForSpeech(isLink ? `Button: ${t}.` : /^H[1-3]$/.test(el.tagName) ? `${t}.` : t));
  });
  return out;
}

export default function ReadAloud() {
  const path = usePathname();
  const [speaking, setSpeaking] = useState(false);
  const [note, setNote] = useState("");
  const token = useRef(0);
  // Only ever stop OUR reading. This component is on every page, including the apps framed inside
  // payalone.tech/demo; cancelling on load there cut the demo guide off mid-word (browsers share one voice).
  const mine = useRef(false);
  const hidden = OWN_VOICE.some((p) => path === p || path.startsWith(p + "/"));

  const stop = useCallback(() => {
    token.current++;
    if (mine.current) window.speechSynthesis?.cancel();
    mine.current = false;
    setSpeaking(false);
  }, []);

  const start = useCallback(() => {
    const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    if (!synth) {
      setNote(NO_SPEECH_SAY);
      return;
    }
    synth.cancel();
    mine.current = true;
    const me = ++token.current;
    const parts = [readAloudIntro(document.title || "This page"), ...pageParts(), "End of page."];
    setNote("");
    setSpeaking(true);
    parts.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p);
      u.lang = document.documentElement.lang || "en";
      u.rate = 0.95;
      const done = () => {
        if (token.current === me && i === parts.length - 1) setSpeaking(false);
      };
      u.onend = done;
      u.onerror = done;
      synth.speak(u);
    });
  }, []);

  useEffect(() => stop, [stop]);
  useEffect(() => {
    stop();
  }, [path, stop]);

  if (hidden) return null;
  return (
    <>
      <button type="button" className="read-aloud" onClick={speaking ? stop : start} aria-pressed={speaking}>
        <span aria-hidden="true">{speaking ? "■" : "▶"}</span> {speaking ? STOP_BUTTON_LABEL : READ_BUTTON_LABEL}
      </button>
      {note && <p className="read-aloud-note" role="status">{note}</p>}
    </>
  );
}
