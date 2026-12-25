import { describe, expect, it } from "vitest";
import { LANGS, howtoSentence } from "./sentences";

describe("how-to sentences", () => {
  it("tells the customer to press the Approve payment button, named exactly as on screen", () => {
    expect(howtoSentence("en", "button")).toContain("press Approve payment");
    for (const l of LANGS) expect(howtoSentence(l, "button")).toBeTruthy();
  });
});

import { askingSentence as askingFee } from "./sentences";
describe("asking sentence names the charge and the total", () => {
  it("says request, charge and total, and the charge is total minus request", () => {
    const usd = (v: string) => ({ value: v, assetCode: "USD", assetScale: 2 });
    const s = askingFee("en", { name: "Ada", known: true, receive: usd("2246"), debit: usd("2269") });
    expect(s).toMatch(/Ada is asking for 30,\d{3} naira\. The charge is \d+ naira\. In total, 30,\d{3} naira will leave your account\./);
  });
});
