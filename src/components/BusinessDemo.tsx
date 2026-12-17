"use client";
// Judge demo, part 2: run a business with Sophie. PRETEND shop and PRETEND numbers, kept only in this page.
// Sophie speaks every reply (browser voice). Typing, tapping a phrase or the microphone all work.
import { useCallback, useEffect, useRef, useState } from "react";
import { SophieOrb } from "@/components/brand/SophieOrb";
import { naira, profitOf, seedShop, step, type Shop } from "@/lib/bizdemo";
import { saySteady, unlockSpeech } from "@/lib/saysteady";

type Line = { who: "sophie" | "you"; text: string };
const TRY = ["I sold 2 bags of rice for 78k", "What's my profit?", "Who owes me money?", "How much rice do I have left?", "I spent 5k on transport"];
const HELLO = "Hi, I am Sophie. I keep your books. Tell me what you sold, like: I sold two bags of rice for seventy eight thousand. Then say yes and I write it down. Or ask me your profit, who owes you, or what stock is left. Tap a phrase below to try.";

type Rec = { start(): void; stop(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null; lang: string; interimResults: boolean; continuous: boolean; processLocally?: boolean };

export default function BusinessDemo() {
  const [shop, setShop] = useState<Shop>(seedShop);
  const [lines, setLines] = useState<Line[]>([]);
  const [text, setText] = useState("");
  const [started, setStarted] = useState(false);
  const [talking, setTalking] = useState(false);
  const [listening, setListening] = useState(false);
  const shopRef = useRef(shop);
  shopRef.current = shop;
  const log = useRef<HTMLDivElement>(null);

  const say = useCallback((t: string) => {
    try { saySteady(speechSynthesis, t, { onDone: () => setTalking(false) }); setTalking(true); } catch { /* text is on screen */ }
  }, []);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" }); }, [lines]);
  useEffect(() => () => { try { speechSynthesis.cancel(); } catch { /* none */ } }, []);

  function begin() {
    try { unlockSpeech(speechSynthesis); } catch { /* none */ }
    setStarted(true);
    setLines([{ who: "sophie", text: HELLO }]);
    say(HELLO);
  }
  function send(said: string) {
    const s = said.trim();
    if (!s) return;
    try { speechSynthesis.cancel(); } catch { /* none */ }
    const r = step(shopRef.current, s);
    setShop(r.state);
    setLines((l) => [...l, { who: "you", text: s }, { who: "sophie", text: r.reply }]);
    setText("");
    say(r.reply);
  }
  function listen() {
    const W = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    const C = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!C) { setLines((l) => [...l, { who: "sophie", text: "This browser cannot listen. Type or tap a phrase instead." }]); return; }
    try { speechSynthesis.cancel(); } catch { /* none */ }
    const r = new C();
    r.lang = "en-NG"; r.interimResults = false; r.continuous = false;
    r.onresult = (e) => send(e.results[0][0].transcript);
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    setListening(true);
    r.start();
  }

  const sales = shop.entries.filter((e) => e.kind === "sale").reduce((a, e) => a + e.amountMinor, 0);
  const costs = shop.entries.filter((e) => e.kind === "expense").reduce((a, e) => a + e.amountMinor, 0);
  const owed = shop.debts.reduce((a, d) => a + d.amountMinor, 0);

  return (
    <section className="biz" aria-label="Run your business with Sophie">
      <div className="biz-sophie">
        <div className={`biz-orb${talking || listening ? " live" : ""}`} aria-hidden="true"><SophieOrb /></div>
        {!started ? (
          <button className="lime-btn biz-start" onClick={begin}>Meet Sophie</button>
        ) : (
          <>
            <div className="biz-log" ref={log} role="log" aria-live="polite">
              {lines.map((l, i) => <p key={i} className={`biz-line ${l.who}`}>{l.text}</p>)}
            </div>
            {shop.pending && <p className="biz-pending">Waiting for your yes: {shop.pending.entry.label}, {naira(shop.pending.entry.amountMinor)}</p>}
            <div className="biz-chips">
              {(shop.pending ? ["Yes", "No, don't save it"] : TRY).map((t) => <button key={t} className="secondary" onClick={() => send(t)}>{t}</button>)}
            </div>
            <form className="biz-form" onSubmit={(e) => { e.preventDefault(); send(text); }}>
              <button type="button" className={`biz-mic${listening ? " on" : ""}`} onClick={listen} aria-label="Talk to Sophie">{listening ? "Listening…" : "Talk"}</button>
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Or type to Sophie" aria-label="Type to Sophie" maxLength={120} />
              <button type="submit" className="lime-btn">Send</button>
            </form>
          </>
        )}
      </div>

      <div className="biz-books" aria-label="Pretend books">
        <p className="kick">Pretend shop · pretend numbers</p>
        <div className="biz-big"><span>Profit this week</span><b>{naira(profitOf(shop))}</b></div>
        <div className="biz-kpis">
          <div><span>Sales</span><b>{naira(sales)}</b></div>
          <div><span>Costs</span><b>{naira(costs)}</b></div>
          <div><span>Owed to you</span><b>{naira(owed)}</b></div>
        </div>
        <div className="biz-cols">
          <ul aria-label="Latest entries">{shop.entries.slice(-5).reverse().map((e, i) => <li key={i} className={e.kind}><span>{e.label}</span><b>{e.kind === "sale" ? "+" : "-"}{naira(e.amountMinor)}</b></li>)}</ul>
          <ul aria-label="Stock">{Object.entries(shop.stock).map(([k, v]) => <li key={k}><span>{k}</span><b>{v} bags</b></li>)}</ul>
        </div>
        <ul className="biz-debts" aria-label="Who owes you">{shop.debts.map((d) => <li key={d.who}><span>{d.who}</span><b>{naira(d.amountMinor)} · {d.due}</b></li>)}</ul>
        <button className="secondary" onClick={() => { setShop(seedShop()); setLines(started ? [{ who: "sophie", text: "Fresh start. Ask me anything." }] : []); }}>Reset pretend shop</button>
      </div>
    </section>
  );
}
