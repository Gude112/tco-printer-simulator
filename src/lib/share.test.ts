import { describe, expect, it } from "vitest";
import catalogJson from "@/data/printers.json";
import { buildXShareText, buildXShareUrl } from "@/lib/share";
import { rankProductsByTco } from "@/lib/tco";
import type { PrinterCatalog, SimulationParams } from "@/types/product";

const catalog = catalogJson as PrinterCatalog;

describe("XシェアURL生成 (src/lib/share.ts)", () => {
  it("試算条件と1位機種の総額を含むXインテントURLを正しく生成する", () => {
    const params: SimulationParams = {
      years: 3,
      monthlyMonoPages: 120,
      monthlyColorPages: 30,
      electricityRate: 31,
    };
    const [top] = rankProductsByTco(catalog.products, params);

    const text = buildXShareText(params, top);
    expect(text).toContain("3年間・月150枚");
    expect(text).toContain("Canon G3390（ギガタンク）");
    expect(text).toContain("¥34,046");

    const shareUrl = new URL(
      buildXShareUrl({
        params,
        topBreakdown: top,
        pageUrl: "https://tco-printer.example.app/",
      })
    );
    expect(shareUrl.origin + shareUrl.pathname).toBe(
      "https://twitter.com/intent/tweet"
    );
    expect(shareUrl.searchParams.get("url")).toBe(
      "https://tco-printer.example.app/"
    );
    expect(shareUrl.searchParams.get("text")).toBe(text);
  });
});
