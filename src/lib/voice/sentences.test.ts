import { describe, expect, it } from "vitest";
import { LANGS, howtoSentence } from "./sentences";

describe("how-to sentences", () => {
  it("tells the customer to press the Approve payment button, named exactly as on screen", () => {
    expect(howtoSentence("en", "button")).toContain("press Approve payment");
    for (const l of LANGS) expect(howtoSentence(l, "button")).toBeTruthy();
  });
});
