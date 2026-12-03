import { describe, expect, it } from "vitest";
import { speechHost } from "./speechhost";

// Inside payalone.tech/demo the two apps are frames of one page. The page was tapped (Start the demo), the
// frames were not, and browsers only let a tapped page speak. So a framed app speaks through the page: one
// voice for the whole demo, and the customer hears a request the moment it arrives.
const win = (origin: string, parent?: unknown) => {
  const w: Record<string, unknown> = { location: { origin } };
  w.parent = parent ?? w;
  return w as unknown as Window;
};

describe("speechHost", () => {
  it("uses the page that holds this frame when it is the same site", () => {
    const top = win("https://payalone.tech");
    const frame = win("https://payalone.tech", top);
    expect(speechHost(frame)).toBe(top);
  });
  it("uses its own window when it is not framed", () => {
    const w = win("https://payalone.tech");
    expect(speechHost(w)).toBe(w);
  });
  it("never reaches into another site's page", () => {
    const other = win("https://evil.example");
    expect(speechHost(win("https://payalone.tech", other))).not.toBe(other);
    const blocked = { get location(): never { throw new Error("cross-origin"); } } as unknown as Window;
    const frame = win("https://payalone.tech", blocked);
    expect(speechHost(frame)).toBe(frame);
  });
});

describe("tellDemo", () => {
  it("posts the step to the same-site page holding the frame, and does nothing when not framed", async () => {
    const { tellDemo } = await import("./speechhost");
    const sent: unknown[] = [];
    const top = win("https://payalone.tech") as unknown as Record<string, unknown>;
    top.postMessage = (m: unknown, o: string) => sent.push([m, o]);
    tellDemo(win("https://payalone.tech", top), "arrived");
    expect(sent).toEqual([[{ type: "pa-demo", step: "arrived" }, "https://payalone.tech"]]);
    tellDemo(win("https://payalone.tech", top), "paid", "Paid. 12 dollars left your account.");
    expect(sent[1]).toEqual([{ type: "pa-demo", step: "paid", said: "Paid. 12 dollars left your account." }, "https://payalone.tech"]);
    const alone = win("https://payalone.tech") as unknown as Record<string, unknown>;
    alone.postMessage = () => sent.push("wrong");
    tellDemo(alone as unknown as Window, "paid");
    expect(sent).toHaveLength(2);
  });
});
