// "Run your business" demo: Sophie's accounting, PRETEND data only, all in the browser.
// No network, no real books. Reads and writes nothing outside this page's memory.
// Money is integer kobo. Nothing is saved until the owner says yes.

export type Entry = { kind: "sale" | "expense"; label: string; amountMinor: number };
export type Debt = { who: string; amountMinor: number; due: string };
export type Pending = { entry: Entry; stockItem?: string; qty?: number };
export type Shop = { entries: Entry[]; debts: Debt[]; stock: Record<string, number>; pending: Pending | null };

export function naira(minor: number): string {
  const n = Math.round(Math.abs(minor) / 100);
  return `${minor < 0 ? "-" : ""}₦${n.toLocaleString("en-NG")}`;
}

// Pretend demo rate: 1 US dollar = 1,500 naira (a fixed demo number, not a live rate). Integer maths only.
export const DEMO_RATE = 1500;
export type Cur = { code: "NGN" | "USD"; showUsd: boolean };
export const NGN: Cur = { code: "NGN", showUsd: false };
/** Pick the currency from the visitor's country code: US dollars, Nigeria naira only, anyone else naira plus a dollar figure. */
export function currencyFor(country: string | null | undefined): Cur {
  const c = (country ?? "").toUpperCase();
  if (c === "US") return { code: "USD", showUsd: false };
  if (c === "NG" || c === "") return NGN;
  return { code: "NGN", showUsd: true };
}
export const usd = (minor: number) => `$${Math.round(minor / DEMO_RATE / 100).toLocaleString("en-US")}`;
export const fmt = (minor: number, cur: Cur) => (cur.code === "USD" ? usd(minor) : naira(minor));

export function parseAmountMinor(text: string, scale = 1): number | null {
  const m = text.toLowerCase().replace(/,/g, "").match(/(?:₦|n(?=\d))?\s*(\d+(?:\.\d+)?)\s*(k|thousand|m|million)?/);
  if (!m) return null;
  const mult = m[2] === "k" || m[2] === "thousand" ? 1000 : m[2] === "m" || m[2] === "million" ? 1_000_000 : 1;
  // integer arithmetic on the digits: no floats reach the result
  const [whole, frac = ""] = m[1].split(".");
  const kobo = (BigInt(whole) * BigInt(mult) * 100n) + (BigInt((frac + "00").slice(0, 2)) * BigInt(mult)) / 100n;
  return Number(kobo) * scale;
}

export type Parsed =
  | { kind: "sale"; qty: number; item: string; amountMinor: number }
  | { kind: "expense"; item: string; amountMinor: number }
  | { kind: "profit" | "owed" | "stock" | "help" | "unknown" }
  | { kind: "stock"; item?: string };

export function parseUtterance(raw: string, scale = 1): Parsed {
  const t = raw.toLowerCase().trim();
  if (/\b(what can you do|help|what do you do|how do i)\b/.test(t)) return { kind: "help" };
  if (/\bprofit\b|\bhow (much )?(did|have) i (make|made)/.test(t)) return { kind: "profit" };
  if (/\bowe[sd]?\b|\bdebt|\bwho hasn'?t paid/.test(t)) return { kind: "owed" };
  if (/\b(stock|left|have)\b/.test(t) && /\b(how (much|many)|stock)\b/.test(t)) {
    const item = Object.keys(STOCK_WORDS).find((k) => t.includes(k));
    return { kind: "stock", item };
  }
  const sold = t.match(/\bsold\s+(\d+)?\s*(.+?)\s+(?:for|at)\s+(.+)$/);
  if (sold) {
    const amountMinor = parseAmountMinor(sold[3], scale);
    if (amountMinor) return { kind: "sale", qty: sold[1] ? Number(sold[1]) : 1, item: sold[2].trim(), amountMinor };
  }
  const spent = t.match(/\b(?:spent|paid|bought)\s+(.+?)\s+(?:on|for)\s+(.+)$/) ?? t.match(/\b(?:spent|paid)\s+(.+)$/);
  if (spent) {
    const a = parseAmountMinor(spent[1], scale) ?? parseAmountMinor(spent[2] ?? "", scale);
    const item = (parseAmountMinor(spent[1], scale) !== null ? spent[2] : spent[1]) ?? "expense";
    if (a) return { kind: "expense", item: item.trim(), amountMinor: a };
  }
  return { kind: "unknown" };
}

const STOCK_WORDS: Record<string, string> = { rice: "rice", beans: "beans", garri: "garri" };

export function yesNo(raw: string): "yes" | "no" | null {
  const t = raw.toLowerCase().replace(/[^a-z' ]/g, " ");
  if (/\b(no|nope|don'?t|do not|cancel|stop|never|not)\b/.test(t)) return "no";
  if (/\b(yes|yeah|yep|ok|okay|sure|correct|save|confirm|go ahead)\b/.test(t)) return "yes";
  return null;
}

export function seedShop(): Shop {
  return {
    entries: [
      { kind: "sale", label: "6 bags of rice", amountMinor: 23_400_000 },
      { kind: "sale", label: "3 bags of beans", amountMinor: 9_900_000 },
      { kind: "expense", label: "Transport", amountMinor: 1_200_000 },
      { kind: "expense", label: "Shop rent share", amountMinor: 3_000_000 },
    ],
    debts: [
      { who: "Mama Tunde", amountMinor: 4_500_000, due: "Friday" },
      { who: "Chief Okafor", amountMinor: 12_000_000, due: "next week" },
    ],
    stock: { rice: 14, beans: 9, garri: 22 },
    pending: null,
  };
}

export const profitOf = (s: Shop) => s.entries.reduce((a, e) => a + (e.kind === "sale" ? e.amountMinor : -e.amountMinor), 0);

export function step(s: Shop, said: string, cur: Cur = NGN): { state: Shop; reply: string } {
  const naira = (x: number) => fmt(x, cur);
  if (s.pending) {
    const yn = yesNo(said);
    if (yn === "yes") {
      const p = s.pending;
      const stock = { ...s.stock };
      if (p.stockItem && p.qty && stock[p.stockItem] !== undefined) stock[p.stockItem] = Math.max(0, stock[p.stockItem] - p.qty);
      const next: Shop = { ...s, entries: [...s.entries, p.entry], stock, pending: null };
      return { state: next, reply: `Saved. ${p.entry.kind === "sale" ? "Sale" : "Cost"} of ${naira(p.entry.amountMinor)}. Your profit this week is now ${naira(profitOf(next))}.` };
    }
    if (yn === "no") return { state: { ...s, pending: null }, reply: "Okay, I did not save it. Tell me again whenever you are ready." };
    return { state: s, reply: `Say yes to save it, or no to throw it away. ${s.pending.entry.label}, ${naira(s.pending.entry.amountMinor)}.` };
  }
  const u = parseUtterance(said, cur.code === "USD" ? DEMO_RATE : 1);
  switch (u.kind) {
    case "sale": {
      const stockItem = Object.keys(STOCK_WORDS).find((k) => u.item.includes(k));
      const entry: Entry = { kind: "sale", label: `${u.qty} ${u.item}`, amountMinor: u.amountMinor };
      return { state: { ...s, pending: { entry, stockItem, qty: u.qty } }, reply: `I heard: sold ${u.qty} ${u.item} for ${naira(u.amountMinor)}. Shall I write it down? Say yes or no.` };
    }
    case "expense": {
      const entry: Entry = { kind: "expense", label: u.item, amountMinor: u.amountMinor };
      return { state: { ...s, pending: { entry } }, reply: `I heard: spent ${naira(u.amountMinor)} on ${u.item}. Shall I write it down? Say yes or no.` };
    }
    case "profit": {
      const sales = s.entries.filter((e) => e.kind === "sale").reduce((a, e) => a + e.amountMinor, 0);
      return { state: s, reply: `This week you sold ${naira(sales)} and your profit is ${naira(profitOf(s))}.` };
    }
    case "owed": {
      const total = s.debts.reduce((a, d) => a + d.amountMinor, 0);
      return { state: s, reply: `You are owed ${naira(total)}. ${s.debts.map((d) => `${d.who} owes ${naira(d.amountMinor)}, due ${d.due}`).join(". ")}.` };
    }
    case "stock": {
      const item = "item" in u ? u.item : undefined;
      if (item && s.stock[item] !== undefined) return { state: s, reply: `You have ${s.stock[item]} bags of ${item} left.` };
      return { state: s, reply: `You have ${Object.entries(s.stock).map(([k, v]) => `${v} bags of ${k}`).join(", ")}.` };
    }
    case "help":
      return { state: s, reply: "I do your accounting. Tell me a sale or a cost and I write it down after you say yes. Ask me your profit, who owes you, or what stock is left." };
    default:
      return { state: s, reply: `I did not catch that. Try: I sold 2 bags of rice for ${cur.code === "USD" ? "50 dollars" : "78 thousand"}. Or ask: what is my profit?` };
  }
}
