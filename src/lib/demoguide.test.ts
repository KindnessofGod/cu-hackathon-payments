import { describe, expect, it } from "vitest";
import { GUIDE, guideAfter } from "./demoguide";

describe("demo guide", () => {
  it("lets the seller fill the basket first, then asks for the pay code, then the customer, and ends paid", () => {
    expect(GUIDE.map((s) => s.side)).toEqual([null, "seller", "seller", "customer", null]);
    expect(GUIDE[1].next).toBe("Ready to pay");
    expect(GUIDE[1].say("534 141")).not.toContain("534 141"); // no pay code while shopping
    expect(GUIDE[2].say("534 141")).toContain("534 141");
    expect(GUIDE[2].say("534 141")).toContain("Send payment request");
  });
  it("does not talk over the customer's own voice when the request arrives", () => {
    expect(GUIDE[3].speak).toBe(false);
  });
  it("never jumps ahead while the seller is still adding items; moves on by itself after that", () => {
    expect(guideAfter(1, "added")).toBe(1);
    expect(guideAfter(0, "added")).toBe(1);
    expect(guideAfter(1, "sending")).toBe(2);
    expect(guideAfter(2, "arrived")).toBe(3);
    expect(guideAfter(3, "paid")).toBe(4);
    expect(guideAfter(4, "arrived")).toBe(4);
    expect(guideAfter(2, "not_paid")).toBe(2);
  });
});

describe("guideText: what you hear is what you see", async () => {
  const { guideText } = await import("./demoguide");
  it("shows the customer's exact request words and stays quiet while their Pay Alone speaks", () => {
    const said = "New payment request. Mama Chidi Shop is asking for 12 dollars. Tap anywhere to hear this again.";
    expect(guideText(3, "123 456", { arrived: said })).toEqual({ text: said, speak: false });
  });
  it("shows the receipt the customer heard, word for word", () => {
    const paid = "Paid. 12 dollars and 12 cents left your account for Mama Chidi Shop.";
    expect(guideText(4, "", { paid })).toEqual({ text: paid, speak: false });
  });
  it("speaks its own steps with the same words it shows", () => {
    const g = guideText(2, "123 456", {});
    expect(g.speak).toBe(true);
    expect(g.text).toContain("123 456");
  });
});
