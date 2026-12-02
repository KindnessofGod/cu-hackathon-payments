import { describe, expect, it } from "vitest";
import { chunkForSpeech, readAloudIntro } from "./readaloud";

describe("chunkForSpeech", () => {
  it("returns nothing for blank text", () => {
    expect(chunkForSpeech("   \n ")).toEqual([]);
  });
  it("keeps short text as one piece", () => {
    expect(chunkForSpeech("Pay alone.")).toEqual(["Pay alone."]);
  });
  it("splits on sentences and keeps every piece under the limit", () => {
    const text = "One sentence here. Another sentence there. " + "word ".repeat(80).trim() + ".";
    const parts = chunkForSpeech(text, 100);
    expect(parts.length).toBeGreaterThan(2);
    for (const p of parts) expect(p.length).toBeLessThanOrEqual(100);
    expect(parts.join(" ").replace(/\s+/g, " ")).toContain("One sentence here.");
  });
  it("collapses whitespace", () => {
    expect(chunkForSpeech("a\n\n  b")).toEqual(["a b"]);
  });
});

describe("readAloudIntro", () => {
  it("says where you are and which key stops it", () => {
    const s = readAloudIntro("Pay Alone");
    expect(s).toContain("Pay Alone");
    expect(s).toMatch(/Enter or Space/);
    expect(s).toMatch(/stop/i);
  });
});
