import { describe, expect, it } from "vitest";
import humidifierCatalogJson from "@/data/humidifiers.json";
import catalogJson from "@/data/printers.json";
import { rankHumidifiersByTco } from "@/lib/humidifierTco";
import {
  buildHumidifierXShareText,
  buildHumidifierXShareUrl,
  buildXShareText,
  buildXShareUrl,
} from "@/lib/share";
import { formatYen, rankProductsByTco } from "@/lib/tco";
import type {
  HumidifierCatalog,
  HumidifierSimulationParams,
} from "@/types/humidifier";
import type { PrinterCatalog, SimulationParams } from "@/types/product";

const catalog = catalogJson as PrinterCatalog;
const humidifierCatalog = humidifierCatalogJson as HumidifierCatalog;

describe("XシェアURL生成 (src/lib/share.ts)", () => {
  it("プリンターの試算条件と1位機種の総額を含むXインテントURLを正しく生成する", () => {
    const params: SimulationParams = {
      years: 3,
      monthlyMonoPages: 120,
      monthlyColorPages: 30,
      electricityRate: 31,
    };
    const [top] = rankProductsByTco(catalog.products, params);

    const text = buildXShareText(params, top);
    expect(text).toContain("3年間・月150枚");
    expect(text).toContain(`${top.product.brand} ${top.product.name}`);
    expect(text).toContain(formatYen(top.totalCost));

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

  it("加湿器の試算条件と1位機種の総額を含むXインテントURLを正しく生成する", () => {
    const params: HumidifierSimulationParams = {
      years: 3,
      dailyHours: 8,
      monthsPerYear: 5,
      runMode: "standard",
      electricityRate: 31,
    };
    const [top] = rankHumidifiersByTco(humidifierCatalog.products, params);

    const text = buildHumidifierXShareText(params, top);
    expect(text).toContain("3年間・1日8時間×年5ヶ月");
    expect(text).toContain(`${top.product.brand} ${top.product.name}`);
    expect(text).toContain(formatYen(top.totalCost));

    const shareUrl = new URL(
      buildHumidifierXShareUrl({
        params,
        topBreakdown: top,
        pageUrl: "https://tco-printer.example.app/humidifiers",
      })
    );
    expect(shareUrl.origin + shareUrl.pathname).toBe(
      "https://twitter.com/intent/tweet"
    );
    expect(shareUrl.searchParams.get("url")).toBe(
      "https://tco-printer.example.app/humidifiers"
    );
    expect(shareUrl.searchParams.get("text")).toBe(text);
  });
});
