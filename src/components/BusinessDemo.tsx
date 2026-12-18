"use client";
// Judge demo, part 2: run a business with Sophie. PRETEND shop and PRETEND numbers, kept only in this page.
// Sophie speaks every reply (browser voice). Typing, tapping a phrase or the microphone all work.
import { useCallback, useEffect, useRef, useState } from "react";
import { SophieOrb } from "@/components/brand/SophieOrb";
import { currencyFor, DEMO_RATE, fmt, NGN, profitOf, seedShop, step, usd, type Cur, type Shop } from "@/lib/bizdemo";
import { api } from "@/lib/client";
import { saySteady, unlockSpeech } from "@/lib/saysteady";

type Line = { who: "sophie" | "you"; text: string };
const TRY = (c: Cur) => [c.code === "USD" ? "I sold 2 bags of rice for 52 dollars" : "I sold 2 bags of rice for 78k", "What's my profit?", "Who owes me money?", "How much rice do I have left?", c.code === "USD" ? "I spent 3 dollars on transport" : "I spent 5k on transport"];
const hello = (c: Cur) => `Hi, I am Sophie. I do your accounting. I have already filled in a pretend shop for you. I have just heard a sale: 2 bags of rice for ${fmt(7_800_000, c)}. Say yes and I write it down. Then ask me your profit, who owes you, or what stock is left. You can talk to me, type, or tap a phrase.`;

type Rec = { start(): void; stop(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null; lang: string; interimResults: boolean; continuous: boolean; processLocally?: boolean };

export default function BusinessDemo() {
  const [shop, setShop] = useState<Shop>(seedShop);
  const [lines, setLines] = useState<Line[]>([]);
  const [text, setText] = useState("");
  const [started, setStarted] = useState(false);
  const [cur, setCur] = useState<Cur>(NGN);
  const [muted, setMuted] = useState(false); // the browser blocked sound until the visitor touches the page
  const [talking, setTalking] = useState(false);
  const [listening, setListening] = useState(false);
  const shopRef = useRef(shop);
  useEffect(() => { shopRef.current = shop; }, [shop]);
  const log = useRef<HTMLDivElement>(null);

  const say = useCallback((t: string) => {
    try { saySteady(speechSynthesis, t, { onDone: () => setTalking(false) }); setTalking(true); } catch { /* text is on screen */ }
  }, []);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" }); }, [lines]);
  useEffect(() => () => { try { speechSynthesis.cancel(); } catch { /* none */ } }, []);

  // Sophie starts by herself the moment the page opens. Browsers may keep sound off until the first touch; if so,
  // she speaks on the very first touch, click or key press and the page says so.
  useEffect(() => {
    let off = false;
    (async () => {
      let country = "";
      try { country = (await api<{ country: string }>("/api/demo/country")).country; } catch { /* naira */ }
      if (off) return;
      const c = currencyFor(country);
      const text = hello(c);
      setCur(c);
      setShop((s) => ({ ...s, pending: { entry: { kind: "sale", label: "2 bags of rice", amountMinor: 7_800_000 }, stockItem: "rice", qty: 2 } }));
      setLines([{ who: "sophie", text }]);
      setStarted(true);
      try { unlockSpeech(speechSynthesis); } catch { /* none */ }
      say(text);
      setTimeout(() => {
        if (off) return;
        let speaking = false;
        try { speaking = speechSynthesis.speaking; } catch { /* none */ }
        if (speaking) return;
        setMuted(true);
        const once = () => {
          window.removeEventListener("pointerdown", once); window.removeEventListener("keydown", once); window.removeEventListener("touchstart", once);
          setMuted(false);
          try { unlockSpeech(speechSynthesis); speechSynthesis.cancel(); } catch { /* none */ }
          say(text);
        };
        window.addEventListener("pointerdown", once, { once: true }); window.addEventListener("keydown", once, { once: true }); window.addEventListener("touchstart", once, { once: true });
      }, 900);
    })();
    return () => { off = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  function send(said: string) {
    const s = said.trim();
    if (!s) return;
    try { speechSynthesis.cancel(); } catch { /* none */ }
    const r = step(shopRef.current, s, cur);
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
  const naira = (x: number) => fmt(x, cur);
  const mark = (x: number) => (cur.showUsd ? <small className="biz-usd"> ≈ {usd(x)}</small> : null);

  return (
    <section className="biz" aria-label="Run your business with Sophie">
      <div className="biz-sophie">
        <div className={`biz-orb${talking || listening ? " live" : ""}`} aria-hidden="true"><SophieOrb /></div>
        {started && (
          <>
            {muted && <p className="biz-pending">Touch the page anywhere and Sophie will speak. Your browser keeps sound off until you do.</p>}
            <div className="biz-log" ref={log} role="log" aria-live="polite">
              {lines.map((l, i) => <p key={i} className={`biz-line ${l.who}`}>{l.text}</p>)}
            </div>
            {shop.pending && <p className="biz-pending">Waiting for your yes: {shop.pending.entry.label}, {fmt(shop.pending.entry.amountMinor, cur)}</p>}
            <div className="biz-chips">
              {(shop.pending ? ["Yes", "No, don't save it"] : TRY(cur)).map((t) => <button key={t} className="secondary" onClick={() => send(t)}>{t}</button>)}
            </div>
            <form className="biz-form" onSubmit={(e) => { e.preventDefault(); send(text); }}>
              <button type="button" className={`biz-mic${listening ? " on" : ""}`} onClick={listen} aria-label="Talk to Sophie">{listening ? "Listening…" : "Talk"}</button>
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Or type to Sophie" aria-label="Type to Sophie" maxLength={120} />
              <button type="submit" className="lime-btn">Send</button>
            </form>
          </>
        )}
      </div>

      <div className="biz-books" aria-label="Pretend accounting">
        <p className="kick">Pretend shop · pretend numbers{cur.code === "USD" ? ` · shown in dollars at ${DEMO_RATE.toLocaleString("en-US")} naira to the dollar` : ""}</p>
        <div className="biz-big"><span>Profit this week</span><b>{naira(profitOf(shop))}{mark(profitOf(shop))}</b></div>
        <div className="biz-kpis">
          <div><span>Sales</span><b>{naira(sales)}{mark(sales)}</b></div>
          <div><span>Costs</span><b>{naira(costs)}{mark(costs)}</b></div>
          <div><span>Owed to you</span><b>{naira(owed)}{mark(owed)}</b></div>
        </div>
        <div className="biz-cols">
          <ul aria-label="Latest entries">{shop.entries.slice(-5).reverse().map((e, i) => <li key={i} className={e.kind}><span>{e.label}</span><b>{e.kind === "sale" ? "+" : "-"}{naira(e.amountMinor)}</b></li>)}</ul>
          <ul aria-label="Stock">{Object.entries(shop.stock).map(([k, v]) => <li key={k}><span>{k}</span><b>{v} bags</b></li>)}</ul>
        </div>
        <ul className="biz-debts" aria-label="Who owes you">{shop.debts.map((d) => <li key={d.who}><span>{d.who}</span><b>{naira(d.amountMinor)} · {d.due}</b></li>)}</ul>
        <button className="secondary" onClick={() => { setShop(seedShop()); setLines([{ who: "sophie", text: "Fresh start. Ask me anything." }]); }}>Reset pretend shop</button>
      </div>
    </section>
  );
}
