import { describe, expect, it } from "vitest";
import { GUIDE, guideAfter } from "./demoguide";

describe("demo guide", () => {
  it("walks the seller through basket, pay code and confirm, then the customer, and ends paid", () => {
    expect(GUIDE.map((s) => s.side)).toEqual([null, "seller", "seller", "seller", "customer", null]);
    expect(GUIDE[1].say("534 141")).not.toContain("534 141"); // no pay code while shopping
    expect(GUIDE[2].say("534 141")).toContain("534 141");
  });
  it("names the buttons exactly as they are labelled on screen", () => {
    expect(GUIDE[1].say("")).toContain("press Add");
    expect(GUIDE[2].say("1")).toContain("press Send payment request");
    expect(GUIDE[3].say("")).toContain("press Open Pay Alone Assistant");
    expect(GUIDE[3].say("")).toContain("press Send payment request");
    for (const s of GUIDE) expect(s.say("1")).not.toMatch(/make payment|Ready to pay|press Enter/i);
  });
  it("says the customer is visually impaired and how a shop finds them: QR code or pay code", () => {
    expect(GUIDE[0].say("")).toMatch(/visually impaired/);
    expect(GUIDE[2].say("1")).toMatch(/scans? the customer's QR code/);
    expect(GUIDE[2].say("1")).toMatch(/types? in their pay code/);
  });
  it("the customer's own Pay Alone voice asks them to press Approve payment: no PIN in the demo", () => {
    expect(GUIDE[4].say("")).toContain("Approve payment");
    expect(GUIDE[4].say("")).toMatch(/say pay/i); // or answer by voice
    expect(GUIDE[4].say("")).not.toMatch(/PIN/);
  });
  it("does not talk over the customer's own voice when the request arrives", () => {
    expect(GUIDE[4].speak).toBe(false);
  });
  it("moves on by itself when the apps report what happened, never backwards", () => {
    expect(guideAfter(0, "added")).toBe(1);
    expect(guideAfter(1, "added")).toBe(1); // still shopping: stay
    expect(guideAfter(1, "checkout")).toBe(2);
    expect(guideAfter(2, "sending")).toBe(3);
    expect(guideAfter(3, "arrived")).toBe(4);
    expect(guideAfter(4, "paid")).toBe(5);
    expect(guideAfter(5, "arrived")).toBe(5);
    expect(guideAfter(2, "not_paid")).toBe(2);
  });
  it("steps that only explain move on by themselves when the voice finishes", () => {
    expect(GUIDE[0].autoNext).toBe(true);
    expect(GUIDE.slice(1).some((s) => s.autoNext)).toBe(false);
  });
});

describe("guideText: what you hear is what you see", async () => {
  const { guideText } = await import("./demoguide");
  it("shows the customer's exact request words and stays quiet while their Pay Alone speaks", () => {
    const said = "New payment request. Mama Chidi Shop is asking for 12 dollars. Tap anywhere to hear this again.";
    expect(guideText(4, "123 456", { arrived: said })).toEqual({ text: said, speak: false });
  });
  it("shows the receipt the customer heard, word for word", () => {
    const paid = "Paid. 12 dollars and 12 cents left your account for Mama Chidi Shop.";
    expect(guideText(5, "", { paid })).toEqual({ text: paid, speak: false });
  });
  it("speaks its own steps with the same words it shows", () => {
    const g = guideText(2, "123 456", {});
    expect(g.speak).toBe(true);
    expect(g.text).toContain("123 456");
  });
});
