// Mama Chidi Shop: a tiny demo shop that is its own agentic website, on a different origin from Pay Alone.
// The seller's AI cashier. Money is integer cents (US dollars, play money) as strings. It holds the customer's pay code (scanned or typed,
// as in the seller app) but never a PIN or an approval: it only ASKS, and the customer approves in Pay Alone.
export const CATALOG = [
  { id: "bread", name: "Fresh bread", priceMinor: "250" },
  { id: "rice", name: "Rice, 5 kg", priceMinor: "1200" },
  { id: "oil", name: "Cooking oil, 2 L", priceMinor: "800" },
];
export const SHOP_NAME = "Mama Chidi Shop";

export class Shop {
  constructor() {
    this.cart = new Map();
    this.version = 0;
    this.customer = null; // six-digit pay code of the customer being served
  }

  total() {
    let sum = 0n;
    for (const [id, qty] of this.cart) sum += BigInt(CATALOG.find((i) => i.id === id).priceMinor) * BigInt(qty);
    return sum;
  }

  getState() {
    return {
      shop: SHOP_NAME,
      version: this.version,
      catalog: CATALOG.map((i) => ({ ...i })),
      cart: [...this.cart].map(([id, qty]) => ({ id, qty })),
      totalMinor: this.total().toString(),
      customer: this.customer ? `${this.customer.slice(0, 3)} ${this.customer.slice(3)}` : null,
    };
  }

  addItem(id, qty) {
    if (!CATALOG.some((i) => i.id === id)) return { ok: false, reason: "unknown_item" };
    if (!Number.isInteger(qty) || qty < 1 || qty > 50) return { ok: false, reason: "bad_quantity" };
    this.cart.set(id, (this.cart.get(id) ?? 0) + qty);
    this.version += 1;
    return { ok: true, ...this.getState() };
  }

  /** The customer's pay code, from their QR or read out by them. Six digits; spaces allowed. */
  setCustomer(payCode) {
    const code = typeof payCode === "string" ? payCode.replace(/\s/g, "") : "";
    if (!/^\d{6}$/.test(code)) return { ok: false, reason: "bad_pay_code" };
    this.customer = code;
    this.version += 1;
    return { ok: true, ...this.getState() };
  }

  /** What the shop's agent may ask Pay Alone for: amount, payee, reference. Nothing else. */
  paymentAsk() {
    if (this.cart.size === 0) return { ok: false, reason: "cart_empty" };
    if (!this.customer) return { ok: false, reason: "no_customer" };
    return { ok: true, ask: { amountMinor: this.total().toString(), payee: SHOP_NAME, reference: `order-${this.version}`, payCode: this.customer } };
  }
}
export const App = { page: new Shop() };
