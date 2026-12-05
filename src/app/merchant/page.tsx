"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AppBar, Icon } from "@/components/ui";
import { MerchantKey } from "@/components/MerchantKey";
import { startMirror } from "@/lib/mirror";
import { LIVE_KEY, stageOpen } from "@/lib/stage";
import { api, errorText, type ApiError } from "@/lib/client";
import { formatAmount as fmtPlain, nairaOf, type Amount } from "@/lib/money";
import "./seller.css";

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

const STATUS_TEXT: Record<View["status"], string> = {
  waiting: "Waiting for the customer to approve",
  received: "Payment received",
  declined: "The customer said no",
  expired: "The request ran out of time",
  failed: "The payment failed",
};

export default function MerchantPage() {
  const [data, setData] = useState<MerchantData | null>(null);
  const [loadError, setLoadError] = useState<ApiError | null>(null);
  const [payCode, setPayCode] = useState("");
  const [amount, setAmount] = useState("");
  const [cur, setCur] = useState<"NGN" | "USD">("NGN");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [view, setView] = useState<View | null>(null);
  const [pollError, setPollError] = useState<ApiError | null>(null);
  const [scanning, setScanning] = useState(false);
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

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { id } = await api<{ id: string }>("/api/merchant/requests", { method: "POST", body: { payCode, amount, currency: cur } });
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
    setPollError(null);
    load();
  }

  const naira = data?.merchant.assetCode === "USD" && cur === "NGN";
  const [showAll, setShowAll] = useState(false);
  const amountOk = /^\d+(\.\d{1,2})?$/.test(amount.trim()) && Number(amount) > 0;
  const other =
    data?.merchant.assetCode === "USD" && amountOk
      ? naira
        ? `≈ $${(Number(amount) / 1353.97).toFixed(2)}`
        : `≈ ₦${nairaOf({ value: String(Math.round(Number(amount) * 100)), assetCode: "USD", assetScale: 2 })}`
      : null;
  // One chip per customer name: earlier set-ups of the same person are left out.
  const regulars = (data?.recentCustomers ?? []).filter((c, i, all) => all.findIndex((x) => x.name === c.name) === i).slice(0, 4);
  const history = data ? (showAll ? data.history : data.history.slice(0, 6)) : [];
  const typedAmount = amountOk ? (naira ? `₦${Number(amount).toLocaleString("en-NG")}` : `$${Number(amount).toFixed(2)}`) : "";

  return (
    <>
      <AppBar role="Seller" />
      <main className="sl">
        <header className="sl-top">
          <div>
            <h1>{data ? data.merchant.name : "Seller"}</h1>
            {data && (
              <p className="sl-sub" title={data.merchant.walletAddress}>
                {data.simulated ? "Simulated wallet" : "Interledger test wallet"} · {data.merchant.walletAddress.replace(/^https?:\/\/[^/]+\//, "$")}
              </p>
            )}
          </div>
          {data && <span className="sl-live">{data.simulated ? "Simulated" : "Live"}</span>}
        </header>

        {loadError?.kind === "not_allowed" && <MerchantKey what="The seller page" onDone={load} />}
        {loadError && loadError.kind !== "not_allowed" && (
          <div className="status bad" role="alert">
            <p>Could not load the seller wallet. {loadError.message}</p>
            {loadError.walletSaid && <p className="muted">The wallet said: {loadError.walletSaid}</p>}
            <button onClick={load}>Try again</button>
          </div>
        )}
        {!data && !loadError && <p role="status">Loading the seller wallet…</p>}

        {data && (
          <div className="sl-grid">
            {!view ? (
              <form onSubmit={send} className="sl-panel sl-new" aria-labelledby="new-h">
                <div className="sl-row">
                  <h2 id="new-h">New request</h2>
                  {data.merchant.assetCode === "USD" && (
                    <div className="sl-seg" role="radiogroup" aria-label="Currency">
                      {(["NGN", "USD"] as const).map((c) => (
                        <button key={c} type="button" role="radio" aria-checked={cur === c} onClick={() => setCur(c)}>
                          {c === "NGN" ? "₦ Naira" : "$ Dollars"}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <label htmlFor="amount" className="sl-label">
                  Amount
                </label>
                <div className="sl-amount">
                  <span aria-hidden="true">{naira ? "₦" : data.merchant.assetCode === "USD" ? "$" : data.merchant.assetCode}</span>
                  <input
                    id="amount"
                    inputMode="decimal"
                    autoComplete="off"
                    required
                    placeholder={naira ? "2,000" : "0.00"}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))}
                  />
                </div>
                <p className="sl-hint">{other ? `${other} · the test wallets run in dollars (CBN rate, 16 Nov)` : " "}</p>

                <label htmlFor="paycode" className="sl-label">
                  Customer
                </label>
                <div className="sl-who">
                  <button type="button" className="sl-scan" onClick={() => setScanning((s) => !s)} aria-expanded={scanning}>
                    <Icon name="qr" size={22} /> {scanning ? "Close camera" : "Scan QR"}
                  </button>
                  <input
                    className="sl-code"
                    placeholder="Pay code"
                    id="paycode"
                    inputMode="numeric"
                    autoComplete="off"
                    pattern="[0-9 ]{6,7}"
                    required
                    value={payCode}
                    onChange={(e) => setPayCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  />
                </div>
                {scanning && (
                  <Scanner
                    onCode={(code) => {
                      setPayCode(code);
                      setScanning(false);
                    }}
                  />
                )}
                {regulars.length > 0 && (
                  <div className="sl-chips" aria-label="Recent customers">
                    {regulars.map((c) => (
                      <button key={c.payCode} type="button" aria-pressed={payCode === c.payCode} onClick={() => setPayCode(c.payCode)}>
                        <span className="sl-avatar" aria-hidden="true">
                          {c.name.slice(0, 1).toUpperCase()}
                        </span>
                        {c.name} <small>{c.payCode}</small>
                      </button>
                    ))}
                  </div>
                )}

                {error && (
                  <div className="status bad" role="alert" style={{ marginTop: "1rem" }}>
                    <p>{error.message}</p>
                    {error.walletSaid && <p className="muted">The wallet said: {error.walletSaid}</p>}
                  </div>
                )}
                <button className="sl-go" disabled={busy}>
                  {busy ? "Sending…" : typedAmount ? `Request ${typedAmount}` : "Request payment"}
                </button>
                <p className="sl-foot">
                  <Icon name="finger" size={16} /> The customer hears the request and approves it with their own fingerprint.
                </p>
              </form>
            ) : (
              <section className={`sl-panel sl-now ${view.status}`} aria-labelledby="req-h">
                <div ref={statusRef} tabIndex={-1} role="status" aria-live="polite" className="sl-now-state">
                  <span className="sl-now-icon" aria-hidden="true">
                    <Icon name={view.status === "received" ? "check" : view.status === "waiting" ? "clock" : "cross"} size={30} />
                  </span>
                  <h2 id="req-h">{STATUS_TEXT[view.status]}</h2>
                  {view.reason && <p className="sl-sub">{view.reason}</p>}
                </div>
                <p className="sl-now-amt">{nairaOf(view.status === "received" ? view.received : view.requested) ? `₦${nairaOf(view.status === "received" ? view.received : view.requested)}` : fmtPlain(view.requested)}</p>
                <p className="sl-sub">
                  {view.status === "received" ? "Received, as your wallet reports it" : "Asked for"} · {fmtPlain(view.status === "received" ? view.received : view.requested)} · customer {view.customerPayCode}
                </p>
                {pollError && <p role="alert">Cannot check the wallet right now: {pollError.message} Still trying.</p>}
                <button className="sl-go" onClick={reset}>
                  {view.status === "waiting" ? "Cancel and start again" : "New request"}
                </button>
              </section>
            )}

            <section className="sl-panel sl-hist" aria-labelledby="mhist-h">
              <div className="sl-row">
                <h2 id="mhist-h">Recent requests</h2>
                <span className="sl-sub">{data.history.filter((h) => h.status === "paid").length} paid</span>
              </div>
              {data.history.length === 0 ? (
                <p className="sl-sub">Requests you send appear here.</p>
              ) : (
                <ol>
                  {history.map((h) => {
                    const good = h.status === "paid";
                    const open = !["paid", "declined", "expired", "failed"].includes(h.status);
                    const label = good ? "Paid" : h.status === "declined" ? "Said no" : h.status === "expired" ? "Timed out" : h.status === "failed" ? "Not paid" : "Waiting";
                    const a = good ? (h.receiveAmount ?? h.requested) : h.requested;
                    return (
                      <li key={h.id} className={good ? "good" : open ? "wait" : "bad"}>
                        <span className="sl-mark" aria-hidden="true">
                          <Icon name={good ? "check" : open ? "clock" : "cross"} size={16} />
                        </span>
                        <span className="sl-who-line">
                          <b>{h.customerName}</b>
                          <time dateTime={h.at}>
                            {new Date(h.at).toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
                          </time>
                        </span>
                        <span className="sl-amt-line">
                          <b>{nairaOf(a) ? `₦${nairaOf(a)}` : fmtPlain(a)}</b>
                          <small>{label}</small>
                        </span>
                      </li>
                    );
                  })}
                </ol>
              )}
              {data.history.length > 6 && (
                <button type="button" className="sl-more" onClick={() => setShowAll((v) => !v)}>
                  {showAll ? "Show fewer" : `Show all ${data.history.length}`}
                </button>
              )}
            </section>
          </div>
        )}
      </main>
    </>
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
