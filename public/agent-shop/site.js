// Mounts Mama Chidi Shop's assistant and draws the page. Every state speaks (no silent screens).
import { App, CATALOG } from "./shop.js";

const naira = (cents) => { const c = BigInt(cents); return `$${(c / 100n).toLocaleString("en-US")}.${String(c % 100n).padStart(2, "0")}`; }; // dollars, play money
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
  if (custline) custline.textContent = s.customer ? `Serving the customer with pay code ${s.customer}.` : "Type the customer's pay code, then press Send payment request.";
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
async function sendRequest() {
  const ask = App.page.paymentAsk();
  if (!ask.ok) { say("Add an item and type the customer's pay code first."); return; }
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
  } catch {
    say("No connection. Check the internet and press Send payment request again.");
  } finally {
    if (btn) btn.disabled = false;
  }
}
document.addEventListener("keydown", (e) => { if (e.key === "Enter" && document.activeElement === document.body) say("You can add items with the buttons, or ask the assistant. Press Tab to reach them."); });
await Mount.start();
