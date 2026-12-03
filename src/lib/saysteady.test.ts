import { describe, expect, it } from "vitest";
import { sentences } from "./saysteady";

describe("sentences", () => {
  it("splits a guide line into whole sentences, keeping pay codes intact", () => {
    expect(sentences("Welcome to the shop counter. On the left is the shop. The customer is blind!")).toEqual([
      "Welcome to the shop counter.",
      "On the left is the shop.",
      "The customer is blind!",
    ]);
    expect(sentences("Type 123 456 and press Send")).toEqual(["Type 123 456 and press Send"]);
  });
});
