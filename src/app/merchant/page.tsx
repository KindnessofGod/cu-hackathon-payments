"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui";
import { MerchantKey } from "@/components/MerchantKey";
import { startMirror } from "@/lib/mirror";
import { LIVE_KEY, stageOpen } from "@/lib/stage";
import { api, errorText, type ApiError } from "@/lib/client";
import { formatAmount as fmtPlain, nairaOf, type Amount } from "@/lib/money";
import "./seller.css";

/* Seller app, phone first (design approved 5 Dec 2026, design-previews/seller-mockup.png):
   Charge (till keypad), Waiting and Paid (full screen), History, Settings, with tabs at the bottom. */

interface MerchantData {
  simulated: boolean;
  merchant: { name: string; walletAddress: string; assetCode: string; assetScale: number };
  recentCustomers: { payCode: string; name: string }[];
  history: {
    id: string;
    at: string;
    status: string;
    requested: Amount;
    receiveAmount?: Amount;
    customerName: string;
    customerPayCode: string;
    reason?: string;
  }[];
}

interface View {
  id: string;
  status: "waiting" | "received" | "declined" | "expired" | "failed";
  requested: Amount;
  received: Amount;
  customerPayCode: string;
  expiresAt: string;
  reason?: string;
}

type Tab = "charge" | "history" | "settings";

const HIDDEN_KEY = "payalone-seller-hidden-customers";
const RATE = 1353.97; // CBN, 16 Nov 2026 (display only; see lib/money.ts)

/** "₦3,500" for dollar amounts on the test network (naira figure), else the plain amount. */
function naira(a: Amount): string {
  const n = nairaOf(a);
  return n ? `₦${n}` : fmtPlain(a);
}

function sumNaira(items: Amount[]): string {
  let cents = 0;
  for (const a of items) if (a.assetCode === "USD") cents += Number(a.value) / 10 ** (a.assetScale - 2);
  return naira({ value: String(Math.round(cents)), assetCode: "USD", assetScale: 2 });
}

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
function dayLabel(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  if (sameDay(d, now)) return "Today";
  if (sameDay(d, new Date(now.getTime() - 864e5))) return "Yesterday";
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}
const timeOf = (iso: string) => new Date(iso).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

export default function MerchantPage() {
  const [data, setData] = useState<MerchantData | null>(null);
  const [loadError, setLoadError] = useState<ApiError | null>(null);
  const [tab, setTab] = useState<Tab>("charge");
  const [payCode, setPayCode] = useState("");
  const [amount, setAmount] = useState("");
  const [cur, setCur] = useState<"NGN" | "USD">("NGN");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [view, setView] = useState<View | null>(null);
  const [viewName, setViewName] = useState("");
  const [pollError, setPollError] = useState<ApiError | null>(null);
  const [scanning, setScanning] = useState(false);
  const [picking, setPicking] = useState(false);
  const [filter, setFilter] = useState<"all" | "paid" | "not">("all");
  const [flash, setFlash] = useState(false);
  // Customers the seller removed from the quick list (this device only; the history stays).
  const [hidden, setHidden] = useState<string[]>([]);
  useEffect(() => {
    try {
      setHidden(JSON.parse(localStorage.getItem(HIDDEN_KEY) ?? "[]"));
    } catch {
      /* nothing saved */
    }
  }, []);
  function hide(codes: string[]) {
    const next = [...new Set([...hidden, ...codes])];
    setHidden(next);
    localStorage.setItem(HIDDEN_KEY, JSON.stringify(next));
  }
  /** A customer was scanned, typed or tapped: show them big, buzz the phone. */
  function choose(code: string) {
    setPayCode(code);
    setScanning(false);
    setPicking(false);
    setError(null);
    setFlash(true);
    setTimeout(() => setFlash(false), 1400);
    try {
      navigator.vibrate?.(80);
    } catch {
      /* not every phone can */
    }
  }
  const statusRef = useRef<HTMLDivElement>(null);

  const load = useCallback(() => {
    setLoadError(null);
    api<MerchantData>("/api/merchant").then(setData, (e) => setLoadError(errorText(e)));
  }, []);
  useEffect(load, [load]);

  // The studio screen shows this phone on the seller's side: once unlocked, send a live copy of it.
  const unlocked = Boolean(data);
  useEffect(() => {
    if (!unlocked) return;
    stageOpen(LIVE_KEY);
    return startMirror(undefined, "merchant");
  }, [unlocked]);

  // Poll the wallet for this request until it reaches a final state.
  useEffect(() => {
    if (!view || view.status !== "waiting") return;
    const t = setInterval(() => {
      api<View>(`/api/merchant/requests/${view.id}`).then(
        (v) => {
          setPollError(null);
          setView(v);
        },
        (e) => setPollError(errorText(e)),
      );
    }, 2000);
    return () => clearInterval(t);
  }, [view]);

  const isNaira = data?.merchant.assetCode === "USD" && cur === "NGN";
  const customers = (data?.recentCustomers ?? [])
    .filter((c) => !hidden.includes(c.payCode))
    .filter((c, i, all) => all.findIndex((x) => x.name === c.name) === i)
    .slice(0, 4);
  const chosen = data?.recentCustomers.find((c) => c.payCode === payCode) ?? null;
  const customerName = chosen?.name ?? (payCode.length === 6 ? "Customer" : "");

  // Typing on a computer keyboard works too.
  const press = useCallback(
    (k: string) => {
      setError(null);
      setAmount((a) => {
        if (k === "back") return a.slice(0, -1);
        if (k === ".") return isNaira || a.includes(".") ? a : (a || "0") + ".";
        const next = a === "0" ? k : a + k;
        const [w, f] = next.split(".");
        if (w.replace(/^0+/, "").length > 9 || (f && f.length > 2)) return a;
        return next.replace(/^0+(?=\d)/, "");
      });
    },
    [isNaira],
  );
  useEffect(() => {
    if (tab !== "charge" || view) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") press("back");
      else if (e.key === ".") press(".");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tab, view, press]);

  async function send() {
    setError(null);
    if (!(Number(amount) > 0)) return setError({ kind: "bad_input", message: "Type an amount on the keypad first." });
    if (payCode.length !== 6) {
      setPicking(true);
      return setError({ kind: "bad_input", message: "Scan the customer's QR code, or type their 6-digit pay code." });
    }
    setBusy(true);
    try {
      const { id } = await api<{ id: string }>("/api/merchant/requests", { method: "POST", body: { payCode, amount, currency: cur } });
      setViewName(customerName || "the customer");
      setView(await api<View>(`/api/merchant/requests/${id}`));
      setTimeout(() => statusRef.current?.focus(), 50);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setView(null);
    setAmount("");
    setPayCode("");
    setPollError(null);
    load();
  }

  if (!data) {
    return (
      <main className="sa sa-plain">
        <h1 className="sa-plain-title">Seller</h1>
        {loadError?.kind === "not_allowed" && <MerchantKey what="The seller page" onDone={load} />}
        {loadError && loadError.kind !== "not_allowed" && (
          <div className="status bad" role="alert">
            <p>Could not load the seller wallet. {loadError.message}</p>
            {loadError.walletSaid && <p className="muted">The wallet said: {loadError.walletSaid}</p>}
            <button onClick={load}>Try again</button>
          </div>
        )}
        {!loadError && <p role="status">Loading the seller wallet…</p>}
      </main>
    );
  }

  const now = new Date();
  const paid = data.history.filter((h) => h.status === "paid");
  const paidToday = paid.filter((h) => sameDay(new Date(h.at), now));
  const paidWeek = paid.filter((h) => now.getTime() - Date.parse(h.at) < 7 * 864e5);
  const amountText = amount ? (isNaira ? Number(amount.split(".")[0]).toLocaleString("en-NG") : amount) : "0";
  const other =
    data.merchant.assetCode === "USD" && Number(amount) > 0
      ? isNaira
        ? `≈ $${(Number(amount) / RATE).toFixed(2)} on the test network`
        : `≈ ${naira({ value: String(Math.round(Number(amount) * 100)), assetCode: "USD", assetScale: 2 })}`
      : "The test wallets run in dollars";

  // ---------- a request on its way: full screen ----------
  if (view) {
    const done = view.status === "received";
    const waiting = view.status === "waiting";
    const shown = done ? view.received : view.requested;
    return (
      <main className="sa">
        <section className={`sa-now ${view.status}`} aria-labelledby="now-h">
          <div className="sa-now-body">
            <div className={`sa-ring ${done ? "ok" : waiting ? "wait" : "no"}`} aria-hidden="true">
              <Icon name={done ? "check" : waiting ? "speaker" : "cross"} size={done ? 64 : 52} />
            </div>
            <div ref={statusRef} tabIndex={-1} role="status" aria-live="polite" className="sa-now-text">
              <p id="now-h" className={`sa-state ${done ? "ok" : waiting ? "wait" : "no"}`}>
                {done
                  ? "Payment received"
                  : waiting
                    ? `Waiting for ${viewName}`
                    : view.status === "declined"
                      ? `${viewName} said no`
                      : view.status === "expired"
                        ? "Ran out of time"
                        : "Payment failed"}
              </p>
              <p className="sa-now-amt">{naira(shown)}</p>
              <p className="sa-now-sub">
                {done ? `from ${viewName} · ${timeOf(new Date().toISOString())}` : `${fmtPlain(shown)} · pay code ${view.customerPayCode}`}
              </p>
            </div>
            {waiting && (
              <ol className="sa-steps">
                <li className="d">
                  <span>✓</span>Request sent to {viewName}&apos;s phone
                </li>
                <li className="n">
                  <span>2</span>
                  {viewName} hears it and approves with their fingerprint
                </li>
                <li>
                  <span>3</span>Money lands in your wallet
                </li>
              </ol>
            )}
            {done && <p className="sa-note">Amount read from your own wallet, not from the customer&apos;s phone.</p>}
            {!done && !waiting && <p className="sa-note bad">{view.reason ?? "No money moved."}</p>}
            {pollError && <p role="alert" className="sa-note bad">Cannot check the wallet right now: {pollError.message} Still trying.</p>}
          </div>
          <button className={`sa-btn ${waiting ? "ghost" : "dark"}`} onClick={reset}>
            {waiting ? "Cancel request" : "New request"}
          </button>
        </section>
      </main>
    );
  }

  const list = data.history.filter((h) => (filter === "all" ? true : filter === "paid" ? h.status === "paid" : h.status !== "paid"));
  const groups: { day: string; items: typeof list }[] = [];
  for (const h of list) {
    const d = dayLabel(h.at);
    const g = groups[groups.length - 1];
    if (g && g.day === d) g.items.push(h);
    else groups.push({ day: d, items: [h] });
  }

  return (
    <main className="sa has-tabs">
      {tab === "charge" && (
        <div className="sa-charge">
          <header className="sa-hero">
            <div className="sa-hero-top">
              <div className="sa-shop">
                <span className="sa-logo" aria-hidden="true">
                  {data.merchant.name.slice(0, 1).toUpperCase()}
                </span>
                <div>
                  <h1>{data.merchant.name}</h1>
                  <p>{data.simulated ? "Simulated wallet" : "Interledger test wallet"}</p>
                </div>
              </div>
              <span className="sa-live">{data.simulated ? "Simulated" : "Live"}</span>
            </div>
            <div className="sa-today">
              <div>
                <small>Received today</small>
                <strong>{sumNaira(paidToday.map((h) => h.receiveAmount ?? h.requested))}</strong>
              </div>
              <em>
                {paidToday.length} payment{paidToday.length === 1 ? "" : "s"}
              </em>
            </div>
          </header>

          <div className="sa-amount">
            {data.merchant.assetCode === "USD" && (
              <div className="sa-seg" role="radiogroup" aria-label="Currency">
                {(["NGN", "USD"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    role="radio"
                    aria-checked={cur === c}
                    onClick={() => {
                      setCur(c);
                      setAmount("");
                    }}
                  >
                    {c === "NGN" ? "₦ Naira" : "$ Dollars"}
                  </button>
                ))}
              </div>
            )}
            <p className={`sa-big ${amount ? "" : "empty"}`} aria-live="polite" aria-label={`Amount: ${amountText} ${isNaira ? "naira" : "dollars"}`}>
              <sup>{isNaira ? "₦" : "$"}</sup>
              {amountText}
            </p>
            <p className="sa-other">{other}</p>
          </div>

          {payCode.length === 6 ? (
            <div className={`sa-picked ${flash ? "flash" : ""}`} role="status" aria-live="polite">
              <span className="sa-av big" aria-hidden="true">
                {(customerName || "C").slice(0, 1).toUpperCase()}
              </span>
              <span className="sa-picked-text">
                <small>✓ Customer ready</small>
                <b>{customerName}</b>
                <span className="sa-picked-code" aria-label={`Pay code ${payCode.split("").join(" ")}`}>
                  {payCode.slice(0, 3)} {payCode.slice(3)}
                </span>
              </span>
              <button type="button" className="sa-x" aria-label="Clear this customer" onClick={() => setPayCode("")}>
                ×
              </button>
            </div>
          ) : (
            <div className="sa-who">
              <button type="button" className="sa-who-main" onClick={() => setPicking((p) => !p)} aria-expanded={picking}>
                <span className="sa-av empty" aria-hidden="true">
                  +
                </span>
                <span className="sa-who-text">
                  <b>Add customer</b>
                  <span>Scan their QR or type the pay code</span>
                </span>
              </button>
              <button type="button" className="sa-scan" onClick={() => setScanning((s) => !s)} aria-expanded={scanning}>
                <Icon name="qr" size={18} /> {scanning ? "Close" : "Scan"}
              </button>
            </div>
          )}
          {scanning && (
            <div className="sa-sheet">
              <Scanner
                onCode={choose}
              />
            </div>
          )}
          {picking && !scanning && (
            <div className="sa-sheet">
              <label htmlFor="paycode">Pay code</label>
              <input
                id="paycode"
                className="sa-code"
                inputMode="numeric"
                autoComplete="off"
                placeholder="6 digits"
                value={payCode}
                onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, "").slice(0, 6);
                  if (v.length === 6) choose(v);
                  else setPayCode(v);
                }}
              />
              {customers.length > 0 && (
                <>
                  <div className="sa-chips" aria-label="Recent customers">
                    {customers.map((c) => (
                      <span key={c.payCode} className="sa-chip">
                        <button type="button" aria-pressed={payCode === c.payCode} onClick={() => choose(c.payCode)}>
                          <span className="sa-av sm" aria-hidden="true">
                            {c.name.slice(0, 1).toUpperCase()}
                          </span>
                          {c.name} <small>{c.payCode}</small>
                        </button>
                        <button type="button" className="sa-chip-x" aria-label={`Remove ${c.name} ${c.payCode} from this list`} onClick={() => hide([c.payCode])}>
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <button type="button" className="sa-clear" onClick={() => hide((data?.recentCustomers ?? []).map((c) => c.payCode))}>
                    Clear the list
                  </button>
                </>
              )}
              {customers.length === 0 && hidden.length > 0 && (
                <button type="button" className="sa-clear" onClick={() => (setHidden([]), localStorage.removeItem(HIDDEN_KEY))}>
                  Show removed customers again
                </button>
              )}
            </div>
          )}

          <div className="sa-keys" role="group" aria-label="Keypad">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((k) => (
              <button key={k} type="button" onClick={() => press(k)}>
                {k}
              </button>
            ))}
            {isNaira ? (
              <button type="button" className="soft" onClick={() => (press("0"), press("0"))} aria-label="Double zero">
                00
              </button>
            ) : (
              <button type="button" className="soft" onClick={() => press(".")} aria-label="Decimal point">
                .
              </button>
            )}
            <button type="button" onClick={() => press("0")}>
              0
            </button>
            <button type="button" className="soft" onClick={() => press("back")} aria-label="Delete">
              ⌫
            </button>
          </div>

          {error && (
            <p className="sa-error" role="alert">
              {error.message}
              {error.walletSaid ? ` The wallet said: ${error.walletSaid}` : ""}
            </p>
          )}
          <button type="button" className="sa-cta" disabled={busy} onClick={send}>
            {busy ? "Sending…" : !(Number(amount) > 0) ? "Type an amount" : `Request ${isNaira ? "₦" : "$"}${amountText}${customerName ? ` from ${customerName}` : ""}`}
          </button>
        </div>
      )}

      {tab === "history" && (
        <div className="sa-history">
          <h1 className="sa-title">History</h1>
          <div className="sa-filter" role="radiogroup" aria-label="Show">
            {(
              [
                ["all", "All"],
                ["paid", "Paid"],
                ["not", "Not paid"],
              ] as const
            ).map(([k, label]) => (
              <button key={k} type="button" role="radio" aria-checked={filter === k} onClick={() => setFilter(k)}>
                {label}
              </button>
            ))}
          </div>
          <div className="sa-sum">
            <div>
              <small>This week</small>
              <b>{sumNaira(paidWeek.map((h) => h.receiveAmount ?? h.requested))}</b>
            </div>
            <div>
              <small>Paid requests</small>
              <b>
                {paid.length} of {data.history.length}
              </b>
            </div>
          </div>
          {groups.length === 0 && <p className="sa-empty">Nothing here yet.</p>}
          {groups.map((g) => (
            <section key={g.day}>
              <h2 className="sa-day">{g.day}</h2>
              <ol className="sa-list">
                {g.items.map((h) => {
                  const ok = h.status === "paid";
                  const tag = ok ? "Paid" : h.status === "declined" ? "Said no" : h.status === "expired" ? "Timed out" : h.status === "failed" ? "Not paid" : "Waiting";
                  return (
                    <li key={h.id}>
                      <span className="sa-av" aria-hidden="true">
                        {h.customerName.slice(0, 1).toUpperCase()}
                      </span>
                      <span className="sa-li-main">
                        <b>{h.customerName}</b>
                        <time dateTime={h.at}>{timeOf(h.at)}</time>
                      </span>
                      <span className={`sa-li-amt ${ok ? "" : "no"}`}>
                        <b>{naira(ok ? (h.receiveAmount ?? h.requested) : h.requested)}</b>
                        <span className={`sa-pill ${ok ? "p" : h.status === "declined" || h.status === "failed" ? "x" : "t"}`}>{tag}</span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
          <p className="sa-fine">Requests made from this app. Your wallet&apos;s own list is the full record.</p>
        </div>
      )}

      {tab === "settings" && (
        <div className="sa-history">
          <h1 className="sa-title">Settings</h1>
          <div className="sa-card">
            <small>Shop</small>
            <b className="sa-cap">{data.merchant.name}</b>
            <small>Wallet address</small>
            <b className="sa-break">{data.merchant.walletAddress}</b>
            <small>Currency on the test network</small>
            <b>{data.merchant.assetCode}. Naira is shown at the CBN rate of 16 Nov (₦1,353.97 per $1).</b>
            <small>Mode</small>
            <b>{data.simulated ? "Simulated: no real Open Payments calls" : "Live on the Interledger test network"}</b>
          </div>
          <div className="sa-card">
            <small>What the customer gets</small>
            <ol className="sa-how">
              <li>The request, read aloud, with the exact amount their wallet will send.</li>
              <li>Their own fingerprint approves it. Nobody can approve for them.</li>
              <li>You see it arrive here, read from your own wallet.</li>
            </ol>
          </div>
        </div>
      )}

      <nav className="sa-tabs" aria-label="Seller app">
        {(
          [
            ["charge", "Charge", "shop"],
            ["history", "History", "list"],
            ["settings", "Settings", "gear"],
          ] as const
        ).map(([k, label, icon]) => (
          <button key={k} type="button" aria-current={tab === k ? "page" : undefined} onClick={() => setTab(k)}>
            <Icon name={icon} size={22} />
            {label}
          </button>
        ))}
      </nav>
    </main>
  );
}

/** Reads the customer's pay code QR with the device camera. Falls back to typing if the camera is refused. */
function Scanner({ onCode }: { onCode: (code: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream | undefined;
    let raf = 0;
    let stopped = false;
    const canvas = document.createElement("canvas");

    (async () => {
      try {
        const jsQR = (await import("jsqr")).default;
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
        if (stopped) return;
        const video = videoRef.current!;
        video.srcObject = stream;
        await video.play();
        const tick = () => {
          if (stopped) return;
          if (video.videoWidth) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
            ctx.drawImage(video, 0, 0);
            const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const found = jsQR(img.data, img.width, img.height);
            const m = found ? /^paycode:(\d{6})$/.exec(found.data) : null;
            if (m) return onCode(m[1]);
          }
          raf = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        setProblem("The camera could not be used. Type the six digits instead.");
      }
    })();

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [onCode]);

  return (
    <div>
      {problem ? <p role="alert">{problem}</p> : <p role="status">Point the camera at the customer&apos;s code.</p>}
      <video ref={videoRef} className="scan" muted playsInline aria-label="Camera view" />
    </div>
  );
}
