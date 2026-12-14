import { describe, expect, it } from "vitest";
import { cosine, meanVoiceprint, normalise } from "./voicegate";

describe("voicegate maths", () => {
  it("normalises to unit length", () => expect(Math.hypot(...normalise([3, 4]))).toBeCloseTo(1));
  it("same direction scores 1, orthogonal 0", () => {
    expect(cosine(normalise([1, 2]), normalise([2, 4]))).toBeCloseTo(1);
    expect(cosine([1, 0], [0, 1])).toBeCloseTo(0);
  });
  it("mean voiceprint is a unit vector between its parts", () => {
    const m = meanVoiceprint([normalise([1, 0]), normalise([0, 1])]);
    expect(Math.hypot(...m)).toBeCloseTo(1);
    expect(m[0]).toBeCloseTo(m[1]);
  });
});
