import { describe, expect, it } from "vitest";
import { parseShopAsk } from "./shopask";

// The shop's agent asks Pay Alone for money through the bridge. Plain code checks the ask; the AI never sets the payee.
describe("parseShopAsk", () => {
  it("turns cent digits into a dollar amount for the seller's request", () => {
    expect(parseShopAsk({ amountMinor: "1200", reference: "order-1", payCode: "201374" })).toEqual({ ok: true, major: "12.00", reference: "order-1", payCode: "201374" });
    expect(parseShopAsk({ amountMinor: "1234", reference: "a", payCode: "201 374" })).toEqual({ ok: true, major: "12.34", reference: "a", payCode: "201374" });
  });
  it("refuses anything that is not whole kobo digits, zero, or over the demo limit", () => {
    for (const amountMinor of ["", "0", "12.5", "-100", "1e9", 1200, "10001"]) expect(parseShopAsk({ amountMinor, reference: "x", payCode: "201374" }).ok).toBe(false);
  });
  it("refuses a missing or odd reference", () => {
    expect(parseShopAsk({ amountMinor: "100", reference: "", payCode: "201374" }).ok).toBe(false);
    expect(parseShopAsk({ amountMinor: "100", reference: "<script>", payCode: "201374" }).ok).toBe(false);
  });
  it("needs the customer's six-digit pay code, as the seller app does", () => {
    for (const payCode of [undefined, "", "12345", "1234567", "abcdef", 201374]) expect(parseShopAsk({ amountMinor: "100", reference: "x", payCode })).toEqual({ ok: false, reason: "bad_pay_code" });
  });
});
