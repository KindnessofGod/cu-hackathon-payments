import { describe, expect, it } from "vitest";
import { parseShopAsk } from "./shopask";

// The shop's agent asks Pay Alone for money through the bridge. Plain code checks the ask; the AI never sets the payee.
describe("parseShopAsk", () => {
  it("turns kobo digits into a naira amount for the seller's request", () => {
    expect(parseShopAsk({ amountMinor: "650000", reference: "order-1" })).toEqual({ ok: true, major: "6500.00", reference: "order-1" });
    expect(parseShopAsk({ amountMinor: "123456", reference: "a" })).toEqual({ ok: true, major: "1234.56", reference: "a" });
  });
  it("refuses anything that is not whole kobo digits, zero, or over the demo limit", () => {
    for (const amountMinor of ["", "0", "12.5", "-100", "1e9", 650000, "6000000"]) expect(parseShopAsk({ amountMinor, reference: "x" }).ok).toBe(false);
  });
  it("refuses a missing or odd reference", () => {
    expect(parseShopAsk({ amountMinor: "100", reference: "" }).ok).toBe(false);
    expect(parseShopAsk({ amountMinor: "100", reference: "<script>" }).ok).toBe(false);
  });
});
