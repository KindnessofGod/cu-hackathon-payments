import { describe, expect, it } from "vitest";
import { GUIDE, guideAfter } from "./demoguide";

describe("demo guide", () => {
  it("walks shop first, then the customer, and ends paid", () => {
    expect(GUIDE.map((s) => s.side)).toEqual([null, "seller", "customer", "seller", "customer", null]);
    expect(GUIDE[2].say("534 141")).toContain("534 141");
    expect(GUIDE[3].say("534 141")).toContain("Send payment request");
  });
  it("does not talk over the customer's own voice when the request arrives", () => {
    expect(GUIDE[4].speak).toBe(false);
  });
  it("moves on by itself when the apps report what happened, never backwards", () => {
    expect(guideAfter(1, "added")).toBe(2);
    expect(guideAfter(0, "sending")).toBe(3);
    expect(guideAfter(3, "arrived")).toBe(4);
    expect(guideAfter(4, "paid")).toBe(5);
    expect(guideAfter(4, "added")).toBe(4);
    expect(guideAfter(5, "arrived")).toBe(5);
    expect(guideAfter(2, "not_paid")).toBe(2);
  });
});
