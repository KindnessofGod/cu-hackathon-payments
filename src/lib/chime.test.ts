import { describe, expect, it } from "vitest";
import { CHIME, CHIME_MS } from "./chime";

// Start demo plays one short welcome sound, then the guide speaks. The sound must end before the voice starts.
describe("welcome chime", () => {
  it("is a short low swell then a rising major chord, all inside CHIME_MS", () => {
    expect(CHIME[0].freq).toBeLessThan(120); // the soft "boom"
    const bells = CHIME.slice(1).map((n) => n.freq);
    expect(bells).toEqual([...bells].sort((a, b) => a - b)); // rising
    for (const n of CHIME) expect((n.at + n.len) * 1000).toBeLessThanOrEqual(CHIME_MS);
    expect(CHIME_MS).toBeLessThanOrEqual(2000);
  });
});
