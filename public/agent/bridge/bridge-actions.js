// Pay Alone's shared action (Cognizant Open Agentic Web action bridge): another site's agent ASKS the person to pay.
// It runs in a small window on payalone.tech. The person presses Enter to send the request to their Pay Alone,
// where they approve it themselves (tap, fingerprint or PIN). Nothing here pays. Play money in the demo.
const CALLERS = ["https://payalone.tech", "https://www.payalone.tech", "https://pay-alone.vercel.app", "http://localhost:3000"];

function speak(text) {
  try {
    speechSynthesis.cancel();
    speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  } catch {
    /* the text is on screen */
  }
}

function spoken(cents) {
  const k = BigInt(cents), d = k / 100n, c = k % 100n;
  const ds = `${d.toLocaleString("en-US")} dollar${d === 1n ? "" : "s"}`;
  return c === 0n ? ds : d === 0n ? `${c} cent${c === 1n ? "" : "s"}` : `${ds} and ${c} cent${c === 1n ? "" : "s"}`;
}
function dollars(cents) {
  const k = BigInt(cents);
  return `$${(k / 100n).toLocaleString("en-US")}.${String(k % 100n).padStart(2, "0")}`;
}

function show(html) {
  if (!document.getElementById("pa-style")) {
    const s = document.createElement("style");
    s.id = "pa-style";
    s.textContent = `@font-face{font-family:Inter;font-weight:100 900;font-display:swap;src:url(/fonts/inter-latin-wght-normal.woff2) format('woff2')}@font-face{font-family:'Instrument Serif';font-weight:400;font-display:swap;src:url(/fonts/instrument-serif-latin-400-normal.woff2) format('woff2')}
body{margin:0;min-height:100vh;background:#f5f2eb;color:#0d1f19;font:18px/1.55 Inter,system-ui,sans-serif;display:grid;place-items:center;padding:1rem}
main{background:#fff;border-radius:24px;box-shadow:0 8px 28px rgba(12,42,33,.08);padding:1.75rem;max-width:30rem;width:100%}
.ref{color:#6b6b6b;font-size:.85rem}
.pill{display:inline-block;background:#e6efd9;color:#2a4a12;font-weight:600;font-size:.85rem;padding:.3rem .8rem;border-radius:999px}
h1{font:400 2rem/1.1 'Instrument Serif',Georgia,serif;margin:1rem 0 .25rem}.amt{font:400 3.2rem/1 'Instrument Serif',Georgia,serif;margin:.5rem 0}
p{margin:.4rem 0;color:#44564e}button{min-height:3rem;padding:.6rem 1.4rem;border-radius:999px;border:0;background:#0e7a55;color:#fff;font:600 1rem Inter,system-ui,sans-serif;cursor:pointer;margin:.75rem .5rem 0 0}
button.no{background:transparent;color:#0d1f19;border:1.5px solid #44564e}:focus-visible{outline:3px solid #2563eb;outline-offset:2px}h1:focus{outline:none}`;
    document.head.append(s);
  }
  const m = document.createElement("main");
  m.innerHTML = html;
  document.body.replaceChildren(m);
  m.querySelector("h1")?.focus();
  return m;
}

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function ask(payee, cents, reference, payCode) {
  return new Promise((resolve) => {
    const code = `${payCode.slice(0, 3)} ${payCode.slice(3)}`;
    // The seller sees this, like pressing Send in the seller app. The customer never handles this window:
    // their own Pay Alone reads the request to them and they approve it there.
    const m = show(`<span class="pill">Demo · play money</span><h1 tabindex="-1">Send this request?</h1><div class="amt">${dollars(cents)}</div>
<p>${esc(payee)} asks the customer with pay code ${esc(code)}. Nothing is paid yet.</p><p>Press Send payment request, or press Cancel.</p><p class="ref">Order ${esc(reference)}</p>
<button id="yes">Send payment request</button><button id="no" class="no">Cancel</button>`);
    const done = (v) => {
      removeEventListener("keydown", onKey);
      resolve(v);
    };
    const onKey = (e) => {
      if (e.key === "Escape") done(false);
      else if (e.key === "Enter" && document.activeElement?.id !== "no") {
        e.preventDefault();
        done(true);
      }
    };
    m.querySelector("#yes").addEventListener("click", () => done(true));
    m.querySelector("#no").addEventListener("click", () => done(false));
    addEventListener("keydown", onKey);
    // Word for word what the window shows (the order number is only on screen, small).
    speak(`Send this request? ${spoken(cents)}. ${payee} asks the customer with pay code ${code.split("").join(" ")}. Nothing is paid yet. Press Send payment request, or press Cancel.`);
  });
}

export function registerActions(actions) {
  actions.register({
    name: "request_payment",
    description:
      "Ask a customer to pay the shop you work for, by their six-digit pay code. A small Pay Alone window lets the seller confirm sending it; the customer then hears it on their own Pay Alone and approves it themselves. Never ask for PINs or card details. ok true means the request was only SENT and waits for the customer's approval: no money has moved.",
    effect: "irreversible",
    availability: "bridge",
    callerOrigins: CALLERS,
    confirmsInWindow: true,
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["amountMinor", "payee", "reference", "payCode"],
      properties: {
        amountMinor: { type: "string", minLength: 1, maxLength: 12, description: "Amount in cents (US dollars) as digits, so $12.00 is \"1200\"." },
        payee: { type: "string", minLength: 1, maxLength: 40, description: "The shop's name." },
        reference: { type: "string", minLength: 1, maxLength: 40, description: "The shop's order reference, such as order-1." },
        payCode: { type: "string", minLength: 6, maxLength: 7, description: "The customer's six-digit pay code, such as \"201374\"." },
      },
    },
    execute: async (args) => {
      const { amountMinor, payee, reference } = args ?? {};
      const payCode = typeof args?.payCode === "string" ? args.payCode.replace(/\s/g, "") : "";
      if (!/^\d{6}$/.test(payCode)) return { ok: false, reason: "The shop must give the customer's six-digit pay code." };
      if (typeof amountMinor !== "string" || !/^\d{1,12}$/.test(amountMinor)) return { ok: false, reason: "bad_amount" };
      if (typeof payee !== "string" || !/^[\p{L}\p{N} .,'&-]{1,40}$/u.test(payee)) return { ok: false, reason: "bad_payee" };
      if (!(await ask(payee, amountMinor, String(reference ?? ""), payCode))) return { ok: false, reason: "cancelled" };
      try {
        const res = await fetch("/api/demo/shop-ask", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ amountMinor, reference, payCode }) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          console.error("[pay-alone bridge] shop-ask refused:", res.status, data?.error?.kind);
          return { ok: false, reason: data?.error?.message ?? "Pay Alone could not send the request." };
        }
        // No "Sent" line here: the customer's Pay Alone speaks the request at once, and one voice at a time.
        return { ok: true, reference: data.reference, status: "waiting_for_approval" };
      } catch (e) {
        console.error("[pay-alone bridge] network:", e instanceof Error ? e.message : String(e));
        return { ok: false, reason: "network" };
      }
    },
  });
}
