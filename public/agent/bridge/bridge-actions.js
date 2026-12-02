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

function naira(kobo) {
  const k = BigInt(kobo);
  return `₦${(k / 100n).toLocaleString("en-NG")}.${String(k % 100n).padStart(2, "0")}`;
}

function show(html) {
  if (!document.getElementById("pa-style")) {
    const s = document.createElement("style");
    s.id = "pa-style";
    s.textContent = `@font-face{font-family:Inter;font-weight:100 900;font-display:swap;src:url(/fonts/inter-latin-wght-normal.woff2) format('woff2')}@font-face{font-family:'Instrument Serif';font-weight:400;font-display:swap;src:url(/fonts/instrument-serif-latin-400-normal.woff2) format('woff2')}
body{margin:0;min-height:100vh;background:#f5f2eb;color:#0d1f19;font:18px/1.55 Inter,system-ui,sans-serif;display:grid;place-items:center;padding:1rem}
main{background:#fff;border-radius:24px;box-shadow:0 8px 28px rgba(12,42,33,.08);padding:1.75rem;max-width:30rem;width:100%}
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

function ask(payee, kobo, reference) {
  return new Promise((resolve) => {
    const m = show(`<span class="pill">Demo · play money</span><h1 tabindex="-1">${esc(payee)} asks you to pay</h1><div class="amt">${naira(kobo)}</div>
<p>Order ${esc(reference)}. Nothing is paid yet.</p><p>Press Enter to send this to your Pay Alone, where you approve it yourself. Press Escape for not now.</p>
<button id="yes">Send to my Pay Alone</button><button id="no" class="no">Not now</button>`);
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
    speak(`${payee} asks you to pay ${naira(kobo).replace("₦", "")} naira, order ${reference}. Nothing is paid yet. Press Enter to send it to your Pay Alone, or Escape for not now.`);
  });
}

export function registerActions(actions) {
  actions.register({
    name: "request_payment",
    description:
      "Ask this person to pay, for the shop you work for. A small Pay Alone window shows the request; the person sends it to their Pay Alone and approves it there themselves. Never ask for names, PINs, pay codes or card details. ok true means the request was only SENT and waits for the person's approval: no money has moved.",
    effect: "irreversible",
    availability: "bridge",
    callerOrigins: CALLERS,
    confirmsInWindow: true,
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["amountMinor", "payee", "reference"],
      properties: {
        amountMinor: { type: "string", minLength: 1, maxLength: 12, description: "Amount in kobo as digits, so 6,500 naira is \"650000\"." },
        payee: { type: "string", minLength: 1, maxLength: 40, description: "The shop's name." },
        reference: { type: "string", minLength: 1, maxLength: 40, description: "The shop's order reference, such as order-1." },
      },
    },
    execute: async (args) => {
      const { amountMinor, payee, reference } = args ?? {};
      if (typeof amountMinor !== "string" || !/^\d{1,12}$/.test(amountMinor)) return { ok: false, reason: "bad_amount" };
      if (typeof payee !== "string" || !/^[\p{L}\p{N} .,'&-]{1,40}$/u.test(payee)) return { ok: false, reason: "bad_payee" };
      if (!(await ask(payee, amountMinor, String(reference ?? "")))) return { ok: false, reason: "cancelled" };
      try {
        const res = await fetch("/api/demo/shop-ask", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ amountMinor, reference }) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          console.error("[pay-alone bridge] shop-ask refused:", res.status, data?.error?.kind);
          return { ok: false, reason: data?.error?.message ?? "Pay Alone could not send the request." };
        }
        speak("Sent. Approve it in your Pay Alone.");
        return { ok: true, reference: data.reference, status: "waiting_for_approval" };
      } catch (e) {
        console.error("[pay-alone bridge] network:", e instanceof Error ? e.message : String(e));
        return { ok: false, reason: "network" };
      }
    },
  });
}
