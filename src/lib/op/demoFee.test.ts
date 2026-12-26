import { describe, expect, it } from "vitest";
import { demoFee } from "./mock";
import { nairaFee, nairaOf } from "../money";

describe("demo charge", () => {
  it("is always shown as exactly 50 naira, and the three figures add up", () => {
    for (const v of ["250", "340", "2250", "2251", "9999", "100000"]) {
      const receive = { value: v, assetCode: "USD", assetScale: 2 };
      const debit = { ...receive, value: (BigInt(v) + demoFee(receive)).toString() };
      expect(nairaFee(receive, debit)).toBe("50");
      const n = (s: string | null) => Number(s!.replace(/,/g, ""));
      expect(n(nairaOf(debit))).toBe(n(nairaOf(receive)) + 50);
    }
  });
});
