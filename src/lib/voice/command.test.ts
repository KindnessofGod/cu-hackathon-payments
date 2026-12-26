import { describe, expect, it } from "vitest";
import { saveCommand } from "./command";

describe("spoken savings command", () => {
  it("finds the naira amount to save", () => {
    expect(saveCommand("Put 5,000 in my savings.")).toBe("5000");
    expect(saveCommand("save 2000 naira")).toBe("2000");
    expect(saveCommand("Put ₦10,000 into savings")).toBe("10000");
    expect(saveCommand("save 5k")).toBe("5000");
    expect(saveCommand("put five thousand naira in my savings")).toBe("5000");
    expect(saveCommand("Save two thousand five hundred")).toBe("2500");
    expect(saveCommand("move 1.5 million to my savings")).toBe("1500000");
  });
  it("needs a savings word and an amount", () => {
    expect(saveCommand("send 5000 to Tunde")).toBeNull();
    expect(saveCommand("put money in my savings")).toBeNull();
    expect(saveCommand("")).toBeNull();
  });
});
