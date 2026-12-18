"use client";
// Try Pay Alone on ONE device. A SIMULATED customer (limit already set) and a SIMULATED seller side by side,
// no setup wall. Voice has three states: locked, your own ElevenLabs key, or approved judge access.
import { useCallback, useEffect, useRef, useState } from "react";
import { AppBar, Icon } from "@/components/ui";
import BusinessDemo from "@/components/BusinessDemo";
import { api, errorText } from "@/lib/client";
import { GUIDE, guideAfter, guideText, type GuideEvent, type Heard } from "@/lib/demoguide";
import { CHIME_MS, playChime } from "@/lib/chime";
import { saySteady, unlockSpeech } from "@/lib/saysteady";

type Voice = "open" | "judge" | "byok" | "locked";
type Session = { demo: boolean; voice: Voice; payCode?: string };
type JudgeStatus = { status: "pending" | "approved" | "denied"; expiresAt?: string; usage?: { agent: number; speak: number; listen: number }; limits?: { agent: number } };
const JUDGE_KEY = "pa_judge";

function readJudge(): { id: string; token: string } | null {
  try {
    const v = JSON.parse(localStorage.getItem(JUDGE_KEY) ?? "null");
    return v?.id && v?.token ? v : null;
  } catch {
    return null;
  }
}
function saveJudge(v: { id: string; token: string } | null) {
  try {
    if (v) localStorage.setItem(JUDGE_KEY, JSON.stringify(v));
    else localStorage.removeItem(JUDGE_KEY);
  } catch {
    /* private mode: the request still works, it just will not survive a reload */
  }
}

export default function DemoPage() {
  const [session, setSession] = useState<Session | null>(null);
  // Judges pick one of two parts: send money between two phones, or run a business with Sophie.
  const [part, setPart] = useState<"pay" | "biz">("pay");
  // Arriving from the Talk to Sophie page with a choice: skip the chooser and the explainer, go straight in.
  const [chosen, setChosen] = useState(false);
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("part");
    if (p === "business") setPart("biz");
    if (p === "business" || p === "personal") setChosen(true);
  }, []);
  const [frame, setFrame] = useState(0); // changing this reloads both panes
  const [tab, setTab] = useState<"customer" | "seller">("seller");
  // The step-by-step guide shown after Start the demo (null = closed).
  const [guide, setGuide] = useState<number | null>(null);
  // What the customer's Pay Alone said out loud, word for word, so the guide shows the same words.
  const [heard, setHeard] = useState<Heard>({});
  // The guide waits for the welcome sound to finish before it speaks.
  const quietUntil = useRef(0);
  const guideNow = useRef<number | null>(null);
  const idle = useRef<ReturnType<typeof setTimeout> | null>(null);
  guideNow.current = guide;
  // Which phone is in front (left). The shop first; once the request is sent, the customer slides to the left.
  const [lead, setLeadState] = useState<"seller" | "customer">("seller");
  const setLead = useCallback((to: "seller" | "customer") => {
    const d = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (d.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) d.startViewTransition(() => setLeadState(to));
    else setLeadState(to);
  }, []);
  const studio = useRef<HTMLElement | null>(null);
  // Seller side: the shop's AI assistant (Open Agentic Web entry) or the original seller app.
  const [seller, setSeller] = useState<"agent" | "app">("agent");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [panel, setPanel] = useState<"" | "key" | "judge">("");
  const [judge, setJudge] = useState<JudgeStatus | null>(null);
  const prevVoice = useRef<Voice | null>(null);

  const refresh = useCallback(async () => {
    try {
      setSession(await api<Session>("/api/demo/session"));
    } catch (e) {
      setError(errorText(e).message);
    }
  }, []);
  useEffect(() => void refresh(), [refresh]);

  // A new voice state (key saved, judge approved) restarts the panes so the app picks it up.
  useEffect(() => {
    if (session && prevVoice.current && prevVoice.current !== session.voice && session.demo) setFrame((f) => f + 1);
    if (session) prevVoice.current = session.voice;
  }, [session]);

  // Judge request: poll until the owner decides.
  const poll = useCallback(async () => {
    const mine = readJudge();
    if (!mine) return;
    try {
      const s = await api<JudgeStatus>("/api/judge/status", { method: "POST", body: mine });
      setJudge(s);
      if (s.status === "approved") void refresh();
    } catch {
      saveJudge(null);
      setJudge(null);
    }
  }, [refresh]);
  useEffect(() => void poll(), [poll]);
  useEffect(() => {
    if (judge?.status !== "pending") return;
    const t = setInterval(() => void poll(), 5000);
    return () => clearInterval(t);
  }, [judge?.status, poll]);

  const code = session?.payCode ? session.payCode.replace(/(\d{3})(\d{3})/, "$1 $2") : "";
  const step = guide === null ? null : GUIDE[guide];
  // Each step is spoken by this page (it was tapped, so the browser lets it speak) and points at one side.
  useEffect(() => {
    if (!step) return;
    if (step.side) setTab(step.side);
    if (step.show) {
      // Same site: scroll the shop to the part this step talks about, so nothing is hidden below the fold.
      try {
        const doc = document.querySelector<HTMLIFrameElement>("iframe.demo-pane.seller")?.contentDocument;
        doc?.querySelector(step.show)?.scrollIntoView({ behavior: "smooth", block: "center" });
      } catch {
        /* not loaded yet */
      }
    }
    const shown = guideText(guide ?? 0, code, heard);
    if (!shown.speak) return;
    const wait = Math.max(0, quietUntil.current - Date.now());
    const t = setTimeout(() => {
    try {
      // Say exactly what the card shows: its title, then its text, sentence by sentence so it is heard to the end.
      const at = Date.now();
      // An explaining step moves on by itself when the voice finishes (and has been on screen at least 4 s).
      const onDone = step.autoNext
        ? () => setTimeout(() => setGuide((g) => (g === guideNow.current && g !== null && GUIDE[g] === step ? g + 1 : g)), Math.max(700, 4000 - (Date.now() - at)))
        : undefined;
      saySteady(speechSynthesis, `${step.title}. ${shown.text}`, { onDone });
    } catch {
      /* the text is on screen */
    }
    }, wait);
    return () => clearTimeout(t);
  }, [step, code, guide, heard]);
  // The two apps tell this page what happened (same site only), and the guide moves on by itself.
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.data?.type !== "pa-demo") return;
      setGuide((g) => (g === null ? g : guideAfter(g, e.data.step as GuideEvent)));
      // Still shopping: after each Add, wait. If no more items come for 6 seconds, the basket is done.
      if (e.data.step === "added") {
        if (idle.current) clearTimeout(idle.current);
        idle.current = setTimeout(() => setGuide((g) => (g === 1 ? 2 : g)), 6000);
      }
      if (e.data.step === "arrived") {
        playChime(); // the request lands: a sound at once, then the customer's Pay Alone speaks
        setLead("customer");
      }
      if (typeof e.data.said === "string") {
        const said = e.data.said.slice(0, 400);
        if (e.data.step === "arrived" || e.data.step === "paid") setHeard((h) => ({ ...h, [e.data.step]: said }));
        // While the customer's phone is talking, the card shows its latest words, so screen and voice agree.
        else if (e.data.step === "said" && guideNow.current === 4) setHeard((h) => ({ ...h, arrived: said }));
      }
    };
    window.addEventListener("message", on);
    return () => window.removeEventListener("message", on);
  }, [setLead]);

  async function start(scroll = true) {
    setBusy(true);
    setError("");
    try {
      await api("/api/demo/start", { method: "POST", body: {} });
      // Judges should not have to ask for voice: hand out an instant, capped pass (best effort; touch still works).
      if (session?.voice === "locked") await api("/api/judge/instant", { method: "POST", body: {} }).catch(() => undefined);
      await refresh();
      setFrame((f) => f + 1);
      setLeadState("seller");
      setHeard({});
      // Opened on arrival: stay at the top (the guide would scroll the page); Start demo opens the guide.
      setGuide(scroll ? 0 : null);
      if (scroll) studio.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (e) {
      setError(errorText(e).message);
    } finally {
      setBusy(false);
    }
  }
  // Start demo: the welcome sound plays at once (straight from the tap), the page glides to the two phones,
  // then the guide speaks when the sound has faded.
  // Picked Personal on the Talk to Sophie page: open the two phones straight away, no Start button first.
  const autoStarted = useRef(false);
  useEffect(() => {
    if (!chosen || part !== "pay" || !session || session.demo || autoStarted.current) return;
    autoStarted.current = true;
    void start(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chosen, part, session]);

  function begin() {
    playChime();
    try { unlockSpeech(speechSynthesis); } catch { /* no speech */ }
    quietUntil.current = Date.now() + CHIME_MS;
    studio.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    void (session?.demo ? restart() : start());
  }
  async function restart() {
    await api("/api/demo/start", { method: "DELETE" }).catch(() => undefined);
    await start();
  }

  const voice = session?.voice ?? "locked";
  return (
    <>
      <AppBar />
      <main className="demo5">
        {chosen ? (
        <nav className="d5-switch" aria-label="Which demo">
          {part === "pay" ? (
            <div className="d5-go">
              <div>
                <h1>Pay a shop <em>by voice.</em></h1>
                <p className="d5-who">The customer here is visually impaired. They listen, and approve alone.</p>
              </div>
              <button className="lime-btn" onClick={begin} disabled={busy}>{busy ? "Setting up…" : "Start demo"}</button>
            </div>
          ) : <span>Business: Sophie does your accounting</span>}
          <a href={part === "pay" ? "/demo?part=business" : "/demo?part=personal"}>Switch to {part === "pay" ? "Business" : "Personal"} <span aria-hidden="true">→</span></a>
        </nav>
        ) : (
        <section className="d5-pick" aria-label="Choose what to try">
          <h1>Try Pay Alone. <em>Two ways.</em></h1>
          <button className="d5-card" aria-pressed={part === "pay"} onClick={() => setPart("pay")}>
            <span className="n">01</span><b>Send money between two phones</b><span className="s">A shop asks. A customer hears it and approves it alone.</span>
          </button>
          <button className="d5-card" aria-pressed={part === "biz"} onClick={() => setPart("biz")}>
            <span className="n">02</span><b>Run a business with Sophie</b><span className="s">Say a sale, hear your profit, see who owes you.</span>
          </button>
        </section>
        )}
        {part === "biz" && <BusinessDemo />}
        {part === "pay" && <>
        {!chosen && <header className="d5-hero">
          <div>
            <p className="kick">Simulated wallet · play money</p>
            <h1>Try it <em>on one device.</em></h1>
            <p className="lead">
              The shop&apos;s AI cashier asks for money. The customer hears it and approves it alone.
            </p>
            <button className="lime-btn d5-start-top" onClick={begin} disabled={busy}>
              {busy ? "Setting up…" : "Start demo"}
            </button>
          </div>
          <ol className="d5-steps" aria-label="How to try it">
            <li><span aria-hidden="true">01</span><b>Shop</b> Add an item, type the customer&apos;s pay code, press Send payment request.</li>
            <li><span aria-hidden="true">02</span><b>Customer</b> Hear who is asking and how much. Approve it.</li>
            <li><span aria-hidden="true">03</span><b>Customer</b> Hear the receipt. The shop is paid in play money.</li>
          </ol>
        </header>}

        {error && <p role="alert" className="status bad"><span>{error}</span></p>}

        <section className="d5-studio" aria-label="The two apps" ref={studio}>
          <div className="d5-floor" aria-hidden="true" />
          {!session?.demo ? (
            <div className="d5-start">
              <div className="d5-ghosts" aria-hidden="true"><i /><i /></div>
              <button className="lime-btn" onClick={begin} disabled={busy}>{busy ? "Setting up…" : "Start demo"}</button>
              <p>Play money. The customer has a $100 weekly limit.</p>
            </div>
          ) : (
            <>
              <div className="d5-bar">
                <div className="demo-tabs" role="tablist" aria-label="Which side to show on a narrow screen">
                  <button role="tab" aria-selected={tab === "seller"} className={tab === "seller" ? "seller" : "secondary"} onClick={() => setTab("seller")}>Shop</button>
                  <button role="tab" aria-selected={tab === "customer"} className={tab === "customer" ? "" : "secondary"} onClick={() => setTab("customer")}>Customer</button>
                </div>
                <button className="secondary" style={{ marginLeft: "auto" }} onClick={() => setSeller(seller === "agent" ? "app" : "agent")}>{seller === "agent" ? "Use the seller app instead" : "Use the shop assistant"}</button>
                {guide === null && <button className="secondary" onClick={() => setGuide(0)}>Show the guide</button>}
                <button className="secondary" onClick={() => void restart()} disabled={busy}>Start over</button>
              </div>
              {step && guide !== null && (
                <div className="d5-guide" role="region" aria-label="Guide" aria-live="polite">
                  <span className="g-count">Step {guide + 1} of {GUIDE.length}</span>
                  <p className="g-title">{step.title}</p>
                  <p className="g-text">{guideText(guide, code, heard).text}</p>
                  {code && guide === 2 && <p className="g-code" aria-hidden="true">{code}</p>}
                  <div className="g-actions">
                    {guide > 0 && <button className="secondary" onClick={() => setGuide(guide - 1)}>Back</button>}
                    {guide < GUIDE.length - 1 ? (
                      <button className="lime-btn" onClick={() => setGuide(guide + 1)}>{step.next}</button>
                    ) : (
                      <button className="lime-btn" onClick={() => void restart()}>Try it again</button>
                    )}
                    <button className="g-close" onClick={() => setGuide(null)}>Close the guide</button>
                  </div>
                </div>
              )}
              <div className="demo-stage" data-tab={tab} data-lead={lead}>
                <div style={{ viewTransitionName: "pa-seller" } as React.CSSProperties} className={`demo-col seller-col${step?.side === "seller" ? " guide-focus" : step?.side ? " guide-dim" : ""}`}><span className="demo-label seller"><Icon name="shop" size={18} /> Seller</span><iframe key={`s${frame}${seller}`} className="demo-pane seller" title={seller === "agent" ? "Shop assistant (AI agent)" : "Seller app"} src={seller === "agent" ? "/agent-shop/index.html" : "/merchant"} allow="camera; autoplay" /></div>
                <div style={{ viewTransitionName: "pa-customer" } as React.CSSProperties} className={`demo-col customer-col${step?.side === "customer" ? " guide-focus" : step?.side ? " guide-dim" : ""}`}><span className="demo-label customer"><Icon name="person" size={18} /> Customer · visually impaired</span><iframe key={`c${frame}`} className="demo-pane customer" title="Customer app" src="/wallet" allow="microphone; autoplay; publickey-credentials-get; publickey-credentials-create" /></div>
              </div>
            </>
          )}
        </section>

        <section className="d5-access" style={{ marginTop: "1.5rem" }} aria-labelledby="voice-h">
          <div className="d5-access-head">
            <h2 id="voice-h">Voice</h2>
            <p className="muted">
              {voice === "locked"
                ? "Optional. The demo works fully by touch."
                : "Voice is on."}
            </p>
          </div>
          {voice === "judge" && (
            <p className="status good" role="status">
              <span className="status-icon"><Icon name="check" size={18} /></span>
              <span>Live voice is on (judge access{judge?.limits ? `, ${judge.limits.agent} conversations` : ""}).</span>
            </p>
          )}
          {voice === "byok" && (
            <p className="status good" role="status">
              <span className="status-icon"><Icon name="check" size={18} /></span>
              <span>Your ElevenLabs key is on: spoken read-back and answers.</span>
            </p>
          )}
          {voice === "locked" && (
            <>
              <button className="lime-btn" disabled={busy} onClick={async () => { setBusy(true); try { await api("/api/judge/instant", { method: "POST", body: {} }); await refresh(); } catch (e) { setError(errorText(e).message); } finally { setBusy(false); } }}>Turn on live voice (one tap)</button>
              <div className="d5-options">
                <div className="d5-opt on">
                  <span className="d5-opt-ic" aria-hidden="true"><Icon name="finger" size={22} /></span>
                  <b>Touch only</b>
                  <span>Works now.</span>
                </div>
                <button className={`d5-opt${panel === "judge" ? " sel" : ""}`} aria-expanded={panel === "judge"} onClick={() => setPanel(panel === "judge" ? "" : "judge")}>
                  <span className="d5-opt-ic" aria-hidden="true"><Icon name="person" size={22} /></span>
                  <b>Request judge access</b>
                  <span>Live voice, 24 hours.</span>
                </button>
                <button className={`d5-opt${panel === "key" ? " sel" : ""}`} aria-expanded={panel === "key"} onClick={() => setPanel(panel === "key" ? "" : "key")}>
                  <span className="d5-opt-ic" aria-hidden="true"><Icon name="speaker" size={22} /></span>
                  <b>Use my own ElevenLabs key</b>
                  <span>Spoken read-back.</span>
                </button>
              </div>
              {panel === "key" && <KeyForm onSaved={() => { setPanel(""); void refresh(); }} />}
              {panel === "judge" && <JudgeForm judge={judge} onRequested={(s) => { setJudge(s); void poll(); }} />}
            </>
          )}
          {voice !== "locked" && (
            <button className="secondary" onClick={async () => { await api("/api/voice/byok", { method: "DELETE" }).catch(() => undefined); void refresh(); }}>Remove my key from this browser</button>
          )}
        </section>
        </>}
      </main>
    </>
  );
}

function KeyForm({ onSaved }: { onSaved: () => void }) {
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      await api("/api/voice/byok", { method: "POST", body: { key } });
      setKey("");
      onSaved();
    } catch (x) {
      setErr(errorText(x).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={save} style={{ display: "grid", gap: "0.6rem", marginTop: "0.8rem" }}>
      <label htmlFor="elkey">Your ElevenLabs API key</label>
      <input id="elkey" type="password" autoComplete="off" spellCheck={false} value={key} onChange={(e) => setKey(e.target.value)} required />
      <p className="muted" style={{ margin: 0 }}>
        Kept encrypted in this browser only. Never stored or logged.
      </p>
      {err && <p role="alert" style={{ margin: 0, color: "#b3261e" }}>{err}</p>}
      <button type="submit" disabled={busy || key.length < 20}>{busy ? "Checking…" : "Use this key"}</button>
    </form>
  );
}

function JudgeForm({ judge, onRequested }: { judge: JudgeStatus | null; onRequested: (s: JudgeStatus) => void }) {
  const [f, setF] = useState({ name: "", email: "", competition: "", website: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [alerted, setAlerted] = useState(true);
  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const r = await api<{ id: string; pollToken: string; alerted: boolean }>("/api/judge/request", { method: "POST", body: f });
      saveJudge({ id: r.id, token: r.pollToken });
      setAlerted(r.alerted);
      onRequested({ status: "pending" });
    } catch (x) {
      setErr(errorText(x).message);
    } finally {
      setBusy(false);
    }
  }
  if (judge?.status === "pending")
    return (
      <p className="status wait" role="status" style={{ marginTop: "0.8rem" }}>
        <span className="status-icon"><Icon name="clock" size={18} /></span>
        <span>
          Request sent{alerted ? " to the owner" : ""}. Keep this page open; voice turns on by itself.
        </span>
      </p>
    );
  if (judge?.status === "denied") return <p className="status bad" role="status" style={{ marginTop: "0.8rem" }}><span>Not approved. The demo still works by touch.</span></p>;
  return (
    <form onSubmit={send} style={{ display: "grid", gap: "0.6rem", marginTop: "0.8rem" }}>
      <label htmlFor="jn">Your name</label>
      <input id="jn" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required maxLength={80} autoComplete="name" />
      <label htmlFor="je">Email</label>
      <input id="je" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required maxLength={120} autoComplete="email" />
      <label htmlFor="jc">Competition you are judging for</label>
      <input id="jc" value={f.competition} onChange={(e) => setF({ ...f, competition: e.target.value })} required maxLength={120} />
      <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} style={{ position: "absolute", left: "-9999px", width: 1, height: 1 }} />
      <p className="muted" style={{ margin: 0 }}>Live voice for 24 hours. Your details go only to the owner.</p>
      {err && <p role="alert" style={{ margin: 0, color: "#b3261e" }}>{err}</p>}
      <button type="submit" disabled={busy}>{busy ? "Sending…" : "Request access"}</button>
    </form>
  );
}
