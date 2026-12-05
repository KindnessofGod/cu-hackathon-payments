import { describe, expect, it } from "vitest";
import { passkeysForSite, type StoredPasskey } from "./passkey";

const pk = (id: string, rpID?: string): StoredPasskey => ({ id, publicKey: "x", counter: 0, createdAt: "2026-11-20T00:00:00Z", rpID });

describe("passkeys per site", () => {
  const all = [pk("old"), pk("tech", "payalone.tech")];
  it("old passkeys (no site saved) count only on payalone.vercel.app", () => {
    expect(passkeysForSite(all, "https://payalone.vercel.app").map((p) => p.id)).toEqual(["old"]);
  });
  it("on payalone.tech only passkeys made there count", () => {
    expect(passkeysForSite(all, "https://payalone.tech").map((p) => p.id)).toEqual(["tech"]);
  });
  it("without a site, all count", () => {
    expect(passkeysForSite(all).length).toBe(2);
  });
});
