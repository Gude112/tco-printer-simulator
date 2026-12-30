import { describe, expect, it } from "vitest";
import airPurifiersCatalogJson from "@/data/airPurifiers.json";
import humidifierCatalogJson from "@/data/humidifiers.json";
import catalogJson from "@/data/printers.json";
import { rankAirPurifiersByTco } from "@/lib/airPurifierTco";
import { rankHumidifiersByTco } from "@/lib/humidifierTco";
import {
  buildAirPurifierXShareText,
  buildAirPurifierXShareUrl,
  buildHumidifierXShareText,
  buildHumidifierXShareUrl,
  buildXShareText,
  buildXShareUrl,
} from "@/lib/share";
import {
  parseAirPurifierSearchParams,
  parseHumidifierSearchParams,
  parsePrinterSearchParams,
} from "@/lib/shareQuery";
import { rankProductsByTco } from "@/lib/tco";
import type {
  AirPurifierCatalog,
  AirPurifierSimulationParams,
} from "@/types/airPurifier";
import type {
  HumidifierCatalog,
  HumidifierSimulationParams,
} from "@/types/humidifier";
import type { PrinterCatalog, SimulationParams } from "@/types/product";

const catalog = catalogJson as PrinterCatalog;
const humidifierCatalog = humidifierCatalogJson as HumidifierCatalog;
const airPurifierCatalog = airPurifiersCatalogJson as AirPurifierCatalog;

describe("XシェアURL生成＆条件クエリ復元 (src/lib/share.ts & shareQuery.ts)", () => {
  it("プリンターの試算条件と1位機種の総額・条件付きURLを正しく生成し復元できる", () => {
    const params: SimulationParams = {
      years: 3,
      monthlyMonoPages: 120,
      monthlyColorPages: 30,
      electricityRate: 31,
    };
    const [top] = rankProductsByTco(catalog.products, params);

    const text = buildXShareText(params, top);
    expect(text).toContain("私の使い方（月150枚・3年間）");
    expect(text).toContain(`「${top.product.name}」`);
    expect(text).toContain(`約${Math.round(top.totalCost).toLocaleString("ja-JP")}円`);
    expect(text).toContain("本体＋インク代＋電気代");
    expect(text).toContain("#家電TCO検証ラボ");

    const intentUrl = new URL(
      buildXShareUrl({
        params,
        topBreakdown: top,
        pageUrl: "https://tco-printer-simulator.cloud.run/",
      })
    );
    expect(intentUrl.origin + intentUrl.pathname).toBe(
      "https://twitter.com/intent/tweet"
    );
    expect(intentUrl.searchParams.get("text")).toBe(text);

    const sharedPageUrl = new URL(intentUrl.searchParams.get("url")!);
    expect(sharedPageUrl.pathname).toBe("/");
    const parsed = parsePrinterSearchParams(
      Object.fromEntries(sharedPageUrl.searchParams.entries()),
      { years: 5, monthlyMonoPages: 10, monthlyColorPages: 10, electricityRate: 30 }
    );
    expect(parsed.hasQuery).toBe(true);
    expect(parsed.params).toEqual(params);
  });

  it("加湿器の試算条件と1位機種の総額・条件付きURLを正しく生成し復元できる", () => {
    const params: HumidifierSimulationParams = {
      years: 3,
      dailyHours: 8,
      monthsPerYear: 5,
      runMode: "standard",
      electricityRate: 31,
    };
    const [top] = rankHumidifiersByTco(humidifierCatalog.products, params);

    const text = buildHumidifierXShareText(params, top);
    expect(text).toContain("1日8時間×年5ヶ月・3年間");
    expect(text).toContain(`${top.product.brand} ${top.product.name}`);
    expect(text).toContain("#家電TCO検証ラボ");

    const intentUrl = new URL(
      buildHumidifierXShareUrl({
        params,
        topBreakdown: top,
        pageUrl: "https://tco-printer-simulator.cloud.run/humidifiers",
      })
    );
    const sharedPageUrl = new URL(intentUrl.searchParams.get("url")!);
    expect(sharedPageUrl.pathname).toBe("/humidifiers");
    const parsed = parseHumidifierSearchParams(
      Object.fromEntries(sharedPageUrl.searchParams.entries()),
      { years: 5, dailyHours: 6, monthsPerYear: 4, runMode: "eco", electricityRate: 30 }
    );
    expect(parsed.hasQuery).toBe(true);
    expect(parsed.params).toEqual(params);
  });

  it("空気清浄機の試算条件と1位機種の総額・条件付きURLを正しく生成し復元できる", () => {
    const params: AirPurifierSimulationParams = {
      years: 5,
      dailyHours: 24,
      mode: "standard",
      electricityRate: 31,
    };
    const [top] = rankAirPurifiersByTco(airPurifierCatalog.products, params, {
      roomClass: "large",
      purifierType: "all",
      longLifeFilterOnly: false,
    });

    const text = buildAirPurifierXShareText(params, top, "large");
    expect(text).toContain("21畳〜（リビング・LDK）");
    expect(text).toContain("1日24時間");
    expect(text).toContain(`${top.product.brand} ${top.product.name}`);
    expect(text).toContain("#家電TCO検証ラボ");

    const intentUrl = new URL(
      buildAirPurifierXShareUrl({
        params,
        topBreakdown: top,
        pageUrl: "https://tco-printer-simulator.cloud.run/air-purifiers",
        roomClass: "large",
      })
    );
    const sharedPageUrl = new URL(intentUrl.searchParams.get("url")!);
    const parsed = parseAirPurifierSearchParams(
      Object.fromEntries(sharedPageUrl.searchParams.entries()),
      { years: 3, dailyHours: 8, mode: "silent", electricityRate: 30 },
      "all"
    );
    expect(parsed.hasQuery).toBe(true);
    expect(parsed.roomClass).toBe("large");
    expect(parsed.params).toEqual(params);
  });
});
