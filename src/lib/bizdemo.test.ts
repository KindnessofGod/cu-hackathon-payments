import { describe, expect, it } from "vitest";
import { currencyFor, usd, parseAmountMinor, parseUtterance, yesNo, seedShop, step, naira } from "./bizdemo";

describe("amounts are integer kobo", () => {
  it("reads k, commas, naira sign and thousand", () => {
    expect(parseAmountMinor("78k")).toBe(7_800_000);
    expect(parseAmountMinor("₦78,000")).toBe(7_800_000);
    expect(parseAmountMinor("78 thousand")).toBe(7_800_000);
    expect(parseAmountMinor("2500")).toBe(250_000);
    expect(parseAmountMinor("no number")).toBeNull();
  });
  it("formats naira", () => expect(naira(7_800_000)).toBe("₦78,000"));
});

describe("parseUtterance", () => {
  it("sale", () => {
    const u = parseUtterance("I sold 2 bags of rice for 78k");
    expect(u).toMatchObject({ kind: "sale", qty: 2, item: "bags of rice", amountMinor: 7_800_000 });
  });
  it("expense", () => expect(parseUtterance("I spent 5k on transport")).toMatchObject({ kind: "expense", amountMinor: 500_000 }));
  it("questions", () => {
    expect(parseUtterance("what's my profit?").kind).toBe("profit");
    expect(parseUtterance("who owes me money").kind).toBe("owed");
    expect(parseUtterance("how much rice do I have left").kind).toBe("stock");
    expect(parseUtterance("what can you do").kind).toBe("help");
    expect(parseUtterance("blah").kind).toBe("unknown");
  });
});

describe("yesNo is negation-safe", () => {
  it("handles", () => {
    expect(yesNo("yes")).toBe("yes");
    expect(yesNo("yes please")).toBe("yes");
    expect(yesNo("No, don't save it")).toBe("no");
    expect(yesNo("don't")).toBe("no");
    expect(yesNo("maybe")).toBeNull();
  });
});

describe("step: nothing is saved until yes", () => {
  it("sale then yes updates profit and stock", () => {
    let s = seedShop();
    const profit0 = s.entries.reduce((a, e) => a + (e.kind === "sale" ? e.amountMinor : e.kind === "expense" ? -e.amountMinor : 0), 0);
    let r = step(s, "I sold 2 bags of rice for 78k");
    expect(r.state.entries.length).toBe(s.entries.length);
    expect(r.reply).toMatch(/₦78,000/);
    expect(r.state.pending).not.toBeNull();
    r = step(r.state, "No, don't");
    expect(r.state.entries.length).toBe(s.entries.length);
    r = step(step(s, "I sold 2 bags of rice for 78k").state, "yes");
    expect(r.state.entries.length).toBe(s.entries.length + 1);
    expect(r.state.stock.rice).toBe(s.stock.rice - 2);
    const p = step(r.state, "what's my profit");
    expect(p.reply).toContain(naira(profit0 + 7_800_000));
  });
});

describe("currency follows the visitor", () => {
  it("picks by country", () => {
    expect(currencyFor("US")).toEqual({ code: "USD", showUsd: false });
    expect(currencyFor("NG")).toEqual({ code: "NGN", showUsd: false });
    expect(currencyFor("GB")).toEqual({ code: "NGN", showUsd: true });
    expect(currencyFor(null)).toEqual({ code: "NGN", showUsd: false });
  });
  it("converts with integers", () => expect(usd(7_800_000)).toBe("$52"));
  it("dollar visitors speak dollars", () => {
    const cur = currencyFor("US");
    const r = step(seedShop(), "I sold 2 bags of rice for 52 dollars", cur);
    expect(r.reply).toContain("$52");
    expect(r.state.pending?.entry.amountMinor).toBe(7_800_000);
  });
});
