import { cookies } from "next/headers";
import { DEMO_SELLER_COOKIE, demoSellerFromCookie } from "@/lib/demo";
import { createRequest, DomainError, type Customer } from "@/lib/domain";
import { body, fail, ok } from "@/lib/http";
import { getStore } from "@/lib/store";
import { parseShopAsk } from "@/lib/agentic/shopask";

/**
 * The shop's agent (seller pane of /demo) asks the demo customer to pay, through Pay Alone's action bridge.
 * Only the demo seller on this browser can call it, and only for its own demo customer. It makes the same
 * request the seller screen makes; the customer approves it in Pay Alone with a tap, fingerprint or PIN.
 */
export async function POST(req: Request) {
  try {
    // Only a judge's demo on this browser (the demo seller cookie), never the real merchant key.
    const customerId = await demoSellerFromCookie((await cookies()).get(DEMO_SELLER_COOKIE)?.value);
    if (!customerId) throw new DomainError("not_allowed", "Start the demo on payalone.tech/demo first.");
    const ask = parseShopAsk(await body(req));
    if (!ask.ok) throw new DomainError("bad_input", ask.reason === "over_limit" ? "That is more than the demo limit of 50,000 naira." : "The shop's request was not valid.");
    const c = await getStore().get<Customer>("customers", customerId);
    if (!c) throw new DomainError("not_found", "The demo has ended. Start it again.");
    const r = await createRequest(c.payCode, ask.major, "NGN");
    return ok({ id: r.id, reference: ask.reference, status: "waiting_for_approval" });
  } catch (e) {
    return fail(e);
  }
}
