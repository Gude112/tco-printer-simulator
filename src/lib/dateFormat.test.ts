import { describe, expect, it } from "vitest";
import { formatReferencePriceMonth } from "@/lib/dateFormat";

describe("formatReferencePriceMonth", () => {
  it("formats YYYY-MM-DD into Japanese year/month reference price text", () => {
    expect(formatReferencePriceMonth("2026-12-28")).toBe(
      "2026年12月時点の参考価格"
    );
    expect(formatReferencePriceMonth("2027-01-05")).toBe(
      "2027年1月時点の参考価格"
    );
  });

  it("falls back safely for malformed inputs", () => {
    expect(formatReferencePriceMonth("invalid")).toBe("invalid時点の参考価格");
    expect(formatReferencePriceMonth("2026-13-01")).toBe(
      "2026-13-01時点の参考価格"
    );
  });
});
