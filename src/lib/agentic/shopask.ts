// A shop's agent asks Pay Alone for money through the action bridge (Cognizant Open Agentic Web).
// Plain code checks the ask here. The server then makes the same request the seller screen makes, to the demo
// customer only, and the customer approves it in their own Pay Alone screen. Nothing here pays. Play money.
export const SHOP_ASK_MAX_KOBO = BigInt(5_000_000); // N50,000: the demo customer's weekly limit

export type ShopAsk = { ok: true; major: string; reference: string } | { ok: false; reason: "bad_amount" | "over_limit" | "bad_reference" };

export function parseShopAsk(raw: { amountMinor?: unknown; reference?: unknown }): ShopAsk {
  const a = raw.amountMinor;
  if (typeof a !== "string" || !/^\d{1,12}$/.test(a) || BigInt(a) <= BigInt(0)) return { ok: false, reason: "bad_amount" };
  if (BigInt(a) > SHOP_ASK_MAX_KOBO) return { ok: false, reason: "over_limit" };
  const ref = raw.reference;
  if (typeof ref !== "string" || !/^[A-Za-z0-9 ._-]{1,40}$/.test(ref)) return { ok: false, reason: "bad_reference" };
  const k = BigInt(a);
  const major = `${k / BigInt(100)}.${String(k % BigInt(100)).padStart(2, "0")}`;
  return { ok: true, major, reference: ref };
}
