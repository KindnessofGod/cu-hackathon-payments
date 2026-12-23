// Mounts Mama Chidi Shop's assistant and draws the page. Every state speaks (no silent screens).
import { App, CATALOG } from "./shop.js";

const dollars = (cents) => { const c = BigInt(cents); return `$${(c / 100n).toLocaleString("en-US")}.${String(c % 100n).padStart(2, "0")}`; }; // dollars, play money
// Same display rule as the customer's wallet (src/lib/money.ts nairaOf): CBN rate of 16 Nov 2026, NGN 1,353.97 per USD, nearest 50 naira.
const nairaOnly = (cents) => ((BigInt(cents) * 135397n + 250000n) / 500000n * 50n).toLocaleString("en-US");
const naira = (cents) => `${dollars(cents)} (about ₦${nairaOnly(cents)})`;
// Inside payalone.tech/demo this page is a frame: speak through the page that was tapped (one voice for the demo).
function host() {
  try { if (window.parent !== window && window.parent.location.origin === location.origin) return window.parent; } catch { /* other site */ }
  return window;
}
function say(text) {
  const box = document.getElementById("pa-said");
  if (box) box.textContent = text;
  try { const s = host().speechSynthesis; s.cancel(); s.speak(new SpeechSynthesisUtterance(text)); } catch { /* text is on screen */ }
}
// Inside the guided demo the guide is the one voice: the shop only speaks problems (they are on screen too).
const inDemo = () => host() !== window;
function note(text) {
  if (inDemo()) { const box = document.getElementById("pa-said"); if (box) box.textContent = text; return; }
  say(text);
}
// Tells the guided demo (the page holding this frame) what just happened, so the guide moves on.
function tell(step) {
  try { if (host() !== window) window.parent.postMessage({ type: "pa-demo", step }, location.origin); } catch { /* not in the demo */ }
}

function render() {
  const s = App.page.getState();
  const items = document.getElementById("items");
  items.replaceChildren(...CATALOG.map((i) => {
    const li = document.createElement("li");
    const n = document.createElement("span"); n.className = "n"; n.textContent = i.name;
    const p = document.createElement("span"); p.className = "p"; p.textContent = naira(i.priceMinor);
    const b = document.createElement("button"); b.textContent = "Add"; b.setAttribute("aria-label", `Add ${i.name}, ${naira(i.priceMinor)}`);
    b.addEventListener("click", () => { App.page.addItem(i.id, 1); render(); note(`Added ${i.name}. The total is ${naira(App.page.getState().totalMinor)}.`); tell("added"); });
    li.append(n, p, b);
    return li;
  }));
  const basket = document.getElementById("basket");
  basket.replaceChildren();
  const custline = document.getElementById("custline");
  if (custline) custline.textContent = s.customer ? `Serving the customer with pay code ${s.customer}.` : "Scan the customer's QR code, or type their pay code, then press Send payment request.";
  if (s.cart.length === 0) { basket.textContent = "The basket is empty."; return; }
  const lines = s.cart.map((c) => `${c.qty} × ${CATALOG.find((i) => i.id === c.id).name}`).join(", ");
  const t = document.createElement("b"); t.textContent = naira(s.totalMinor);
  basket.append(lines, document.createElement("br"), t);
}

class Mount {
  static async start() {
    const status = document.querySelector("#assistant-status");
    const base = new URL("./", import.meta.url).href;
    try {
      const { boot } = await import("./runtime/index.js");
      const booted = await boot("#agent-app", { originUrl: base, sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", base).href });
      // The page's own add buttons and the assistant share one basket: redraw after any action.
      const orig = booted.engine.onActionConfirm;
      const needsKey = !booted.engine.mockLLM && !booted.engine.publisherFundedLLM && (!booted.engine.byokKey || booted.engine.byokKey === "demo");
      status.textContent = needsKey ? "Assistant needs your AI provider key. Add it in AI model settings below." : "Assistant connected to this page.";
      (needsKey ? say : note)(needsKey ? "This shop's assistant needs an AI provider key before it can chat. You can still add items with the buttons." : "The cashier is ready. Type what the customer is buying and press Enter.");
      setInterval(render, 1500);
      void orig;
    } catch (e) {
      status.textContent = "The assistant could not load. You can still add items with the buttons.";
      say("The assistant could not load. You can still add items with the buttons.");
      console.error("Assistant startup failed", e);
    }
  }
}
render();
// Touching the pay code box means the basket is done: the guide moves to the pay code step.
document.getElementById("paycode")?.addEventListener("focus", () => tell("checkout"));
document.getElementById("cust")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("paycode");
  const r = App.page.setCustomer(input.value);
  render();
  if (!r.ok) { say("That is not a pay code. It has six digits, on the customer's Pay Alone card."); return; }
  if (App.page.getState().cart.length === 0) { say("Add an item first, then press Send payment request."); return; }
  // One tap: the request goes straight to the customer's Pay Alone. No chat step, no extra window.
  void sendRequest();
});
// After the request is sent, keep checking it. When the customer pays, the shop sees it at once in green.
async function watchPaid(id) {
  const box = document.getElementById("paid");
  if (box) { box.hidden = true; box.className = "paid-box"; }
  const until = Date.now() + 5 * 60 * 1000;
  while (Date.now() < until) {
    await new Promise((r) => setTimeout(r, 1500));
    let v;
    try {
      const res = await fetch(`/api/merchant/requests/${encodeURIComponent(id)}`, { credentials: "same-origin", cache: "no-store" });
      if (!res.ok) continue;
      v = await res.json();
    } catch { continue; }
    const status = v?.status;
    if (status === "waiting") continue;
    if (!box) return;
    if (status === "received") {
      const a = v.received?.value ? v.received : v.requested;
      celebrate(a);
      tell("paid-seller");
      return;
    } else {
      box.className = "paid-box no";
      box.innerHTML = `<span><b>Not paid.</b> ${v?.reason ?? "The customer did not pay this request."}</span>`;
      say("Not paid. " + (v?.reason ?? ""));
    }
    box.hidden = false;
    box.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
}
// Naira figure for a dollar amount on the test network, same rule as the seller app (CBN rate, 16 Nov,
// rounded to the nearest 50 naira). Display only: the play money moves in dollars.
function nairaOf(a) {
  if (!a || a.assetCode !== "USD") return null;
  const cents = (BigInt(a.value) * 100n) / 10n ** BigInt(a.assetScale ?? 2);
  const n = ((cents * 135397n + 250000n) / 500000n) * 50n;
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
// Full screen "Payment received", like the seller app: green tick, the amount in naira, then New sale.
function celebrate(a) {
  const n = nairaOf(a);
  const usd = a?.value ? `$${(Number(a.value) / 10 ** (a.assetScale ?? 2)).toFixed(2)}` : "";
  const amount = n ? `₦${n}` : usd;
  const time = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  let el = document.getElementById("received");
  if (!el) {
    el = document.createElement("section");
    el.id = "received";
    el.className = "rcv";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-labelledby", "rcv-h");
    document.body.appendChild(el);
  }
  el.innerHTML = `<div class="rcv-body"><div class="rcv-ring" aria-hidden="true">✓</div>
    <p id="rcv-h" class="rcv-state">Payment received</p>
    <p class="rcv-amt">${amount}</p>
    <p class="rcv-sub">from the customer · ${time}${n && usd ? ` · ${usd} play money` : ""}</p>
    <p class="rcv-note">Amount read from the shop's own wallet, not from the customer's phone.</p></div>
    <button class="rcv-btn" type="button">New sale</button>`;
  el.hidden = false;
  document.body.classList.add("rcv-open");
  el.querySelector(".rcv-btn").addEventListener("click", () => {
    el.hidden = true;
    document.body.classList.remove("rcv-open");
    App.page.cart?.clear?.();
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, { once: true });
  el.querySelector(".rcv-btn").focus();
  say(`Payment received. ${n ? `${n} naira` : usd}.`);
}
async function sendRequest() {
  const ask = App.page.paymentAsk();
  if (!ask.ok) { say("Add an item, then scan the customer's QR code or type their pay code first."); return; }
  const btn = document.querySelector("#cust button[type=submit], #cust button");
  if (btn) btn.disabled = true;
  note(`Sending the payment request to pay code ${App.page.getState().customer ?? ""}…`);
  tell("sending");
  try {
    const { amountMinor, reference, payCode } = ask.ask;
    const res = await fetch("/api/demo/shop-ask", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ amountMinor, reference, payCode: String(payCode).replace(/\s/g, "") }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { say(data?.error?.message ?? "Pay Alone could not send the request. Try again."); return; }
    note("Sent. The customer's Pay Alone is asking them to approve it now.");
    if (data.id) void watchPaid(data.id);
  } catch {
    say("No connection. Check the internet and press Send payment request again.");
  } finally {
    if (btn) btn.disabled = false;
  }
}
document.addEventListener("keydown", (e) => { if (e.key === "Enter" && document.activeElement === document.body) say("You can add items with the buttons, or ask the assistant. Press Tab to reach them."); });
await Mount.start();

// Scan the customer's QR code with the camera (the code is "paycode:123456"; it only lets the shop ask, never pay).
(() => {
  const btn = document.getElementById("scanbtn");
  const video = document.getElementById("scanvideo");
  if (!btn || !video) return;
  let stream = null;
  let stopped = true;
  const canvas = document.createElement("canvas");
  function stop() {
    stopped = true;
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null;
    video.hidden = true;
    btn.textContent = "Scan customer's QR code";
    btn.setAttribute("aria-expanded", "false");
  }
  async function start() {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
    } catch {
      say("The camera could not be used. Type the customer's six-digit pay code instead.");
      return;
    }
    stopped = false;
    video.srcObject = stream;
    video.hidden = false;
    btn.textContent = "Close the camera";
    btn.setAttribute("aria-expanded", "true");
    await video.play().catch(() => undefined);
    const tick = () => {
      if (stopped) return;
      if (video.videoWidth && window.jsQR) {
        canvas.width = video.videoWidth; canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(video, 0, 0);
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const found = window.jsQR(img.data, img.width, img.height);
        const m = found ? /^paycode:(\d{6})$/.exec(found.data) : null;
        if (m) {
          document.getElementById("paycode").value = m[1];
          App.page.setCustomer(m[1]);
          stop();
          render();
          say("Scanned. Now press Send payment request.");
          return;
        }
      }
      requestAnimationFrame(tick);
    };
    tick();
  }
  btn.addEventListener("click", () => { tell("checkout"); if (stopped) void start(); else stop(); });
})();
