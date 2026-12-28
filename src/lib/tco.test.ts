import { describe, expect, it } from "vitest";
import catalogJson from "@/data/printers.json";
import { buildProductAffiliateLinks } from "@/lib/affiliate";
import {
  calculateProductTco,
  DEFAULT_FILTERS,
  filterProducts,
  HOURS_PER_YEAR,
  rankProductsByTco,
} from "@/lib/tco";
import type { PrinterCatalog, SimulationParams } from "@/types/product";

const catalog = catalogJson as PrinterCatalog;

const defaultParams: SimulationParams = {
  years: catalog.defaultSimulation.years,
  monthlyMonoPages: catalog.defaultSimulation.monthlyMonoPages,
  monthlyColorPages: catalog.defaultSimulation.monthlyColorPages,
  electricityRate: catalog.defaultElectricityRate,
};

describe("TCO計算ロジック (calculateProductTco)", () => {
  it("内訳（本体＋インク代＋電気代）の合算が実質総額と1円単位で一致する", () => {
    for (const product of catalog.products) {
      const result = calculateProductTco(product, defaultParams);
      expect(
        result.upfrontCost + result.totalInkCost + result.totalElectricityCost
      ).toBe(result.totalCost);
      expect(result.annualActiveHours + result.annualStandbyHours).toBeCloseTo(
        HOURS_PER_YEAR,
        6
      );
    }
  });

  it("Canon G3390 の初期条件（3年・モノクロ120枚/月・カラー30枚/月・31円/kWh）を手計算値と照合する", () => {
    const g3390 = catalog.products.find((p) => p.id === "canon-g3390")!;
    const result = calculateProductTco(g3390, defaultParams);

    // 年間インク代: (120*12)*0.4 + (30*12)*1.0 = 576 + 360 = 936円/年 -> 3年で 2,808円
    expect(result.annualInkCost).toBeCloseTo(936, 5);
    expect(result.totalInkCost).toBe(2808);

    // 年間稼働時間: (1440/11 + 360/6) / 60 = (130.90909 + 60) / 60 = 3.181818... 時間
    const expectedActiveHours = (1440 / 11 + 360 / 6) / 60;
    const expectedStandbyHours = 8760 - expectedActiveHours;
    const expectedAnnualKwh =
      (18 * expectedActiveHours + 0.9 * expectedStandbyHours) / 1000;
    const expectedTotalElectricity = Math.round(expectedAnnualKwh * 31 * 3);

    expect(result.annualActiveHours).toBeCloseTo(expectedActiveHours, 5);
    expect(result.totalElectricityCost).toBe(expectedTotalElectricity);
    expect(result.totalCost).toBe(30500 + 2808 + expectedTotalElectricity);
  });

  it("印刷枚数が0枚の場合はインク代0円・待機電力のみの電気代になる", () => {
    const ts3730 = catalog.products.find((p) => p.id === "canon-pixus-ts3730")!;
    const result = calculateProductTco(ts3730, {
      years: 2,
      monthlyMonoPages: 0,
      monthlyColorPages: 0,
      electricityRate: 31,
    });

    expect(result.totalInkCost).toBe(0);
    expect(result.annualActiveHours).toBe(0);
    expect(result.annualStandbyHours).toBe(8760);
    // 1.0W * 8760h / 1000 * 31円 * 2年 = 543.12 -> 543円
    expect(result.totalElectricityCost).toBe(543);
    expect(result.totalCost).toBe(7800 + 543);
  });

  it("負の入力値が渡されても安全にクランプされる", () => {
    const ew056a = catalog.products.find((p) => p.id === "epson-ew-056a")!;
    const result = calculateProductTco(ew056a, {
      years: 0,
      monthlyMonoPages: -50,
      monthlyColorPages: -10,
      electricityRate: -5,
    });

    expect(result.totalInkCost).toBe(0);
    expect(result.totalElectricityCost).toBe(0);
    expect(result.totalCost).toBe(8500);
  });

  it("新規追加機種（Brother DCP-J529N / EPSON EW-M638T）のTCOを手計算値と照合する", () => {
    const j529n = catalog.products.find((p) => p.id === "brother-dcp-j529n")!;
    const j529nResult = calculateProductTco(j529n, defaultParams);
    // 年間インク代: (120*12)*3.0 + (30*12)*12.0 = 4320 + 4320 = 8640円/年 -> 3年で 25,920円
    expect(j529nResult.annualInkCost).toBeCloseTo(8640, 5);
    expect(j529nResult.totalInkCost).toBe(25920);
    expect(
      j529nResult.upfrontCost +
        j529nResult.totalInkCost +
        j529nResult.totalElectricityCost
    ).toBe(j529nResult.totalCost);

    const m638t = catalog.products.find((p) => p.id === "epson-ew-m638t")!;
    const m638tResult = calculateProductTco(m638t, defaultParams);
    // 年間インク代: (120*12)*0.4 + (30*12)*1.0 = 576 + 360 = 936円/年 -> 3年で 2,808円
    expect(m638tResult.annualInkCost).toBeCloseTo(936, 5);
    expect(m638tResult.totalInkCost).toBe(2808);
    expect(m638tResult.upfrontCost).toBe(38100);
  });
});

describe("ランキング・絞り込み (rankProductsByTco / filterProducts)", () => {
  it("全20機種が昇順ソートされ、大量印刷（月400枚・3年）では大容量タンク機のG3390が最安1位になる", () => {
    const ranked = rankProductsByTco(catalog.products, defaultParams);
    expect(ranked).toHaveLength(20);
    // 昇順ソート検証
    for (let i = 1; i < ranked.length; i++) {
      expect(ranked[i].totalCost).toBeGreaterThanOrEqual(
        ranked[i - 1].totalCost
      );
    }
    // 初期条件でも安価本体（TS3730 / TS203）の総額は1位を大きく上回る
    const ts3730 = ranked.find((r) => r.product.id === "canon-pixus-ts3730")!;
    expect(ts3730.totalCost).toBeGreaterThan(ranked[0].totalCost);
    const ts203 = ranked.find((r) => r.product.id === "canon-pixus-ts203")!;
    expect(ts203.totalCost).toBeGreaterThan(ranked[0].totalCost);

    // 大量印刷条件（月400枚・3年）ではギガタンクG3390が1位になる
    const heavyRanked = rankProductsByTco(catalog.products, {
      years: 3,
      monthlyMonoPages: 300,
      monthlyColorPages: 100,
      electricityRate: 31,
    });
    expect(heavyRanked[0].product.id).toBe("canon-g3390");
  });

  it("ライトユーザー条件（月5枚・1年）では本体価格の安い標準カートリッジ機（TS203）が最安1位になる", () => {
    const ranked = rankProductsByTco(catalog.products, {
      years: 1,
      monthlyMonoPages: 4,
      monthlyColorPages: 1,
      electricityRate: 31,
    });
    expect(ranked[0].product.id).toBe("canon-pixus-ts203");
  });

  it("A3対応・ADF搭載・予算上限・タンク式の絞り込みが正しく機能する", () => {
    const a3Only = filterProducts(catalog.products, {
      ...DEFAULT_FILTERS,
      requiresA3: true,
    });
    expect(a3Only.map((p) => p.id)).toEqual([
      "brother-mfc-j7110cdw",
      "epson-px-m6010f",
      "epson-ew-m5610ft",
    ]);

    const adfOnly = filterProducts(catalog.products, {
      ...DEFAULT_FILTERS,
      requiresAdf: true,
    });
    expect(adfOnly.map((p) => p.id)).toEqual([
      "brother-mfc-j7110cdw",
      "epson-px-m6010f",
      "brother-dcp-j4143n",
      "epson-ew-m5610ft",
      "brother-dcp-j929n",
    ]);

    const under10k = filterProducts(catalog.products, {
      ...DEFAULT_FILTERS,
      maxUpfrontPrice: 10000,
    });
    expect(under10k.map((p) => p.id)).toEqual([
      "canon-pixus-ts3730",
      "epson-ew-056a",
      "canon-pixus-ts203",
    ]);

    const tankOnly = filterProducts(catalog.products, {
      ...DEFAULT_FILTERS,
      inkSystem: "tank",
    });
    expect(tankOnly.map((p) => p.id)).toEqual([
      "canon-g3390",
      "epson-ew-m757t",
      "epson-ew-m5610ft",
      "epson-ew-m638t",
    ]);
  });

  it("全機種で Amazon・楽天・Yahoo!ショッピング の有効な検索リンクと購入前チェック（buyerInsights）が揃っている", () => {
    for (const product of catalog.products) {
      const links = buildProductAffiliateLinks(product);
      expect(links.amazon).toMatch(/^https?:\/\//);
      expect(links.rakuten).toMatch(/^https?:\/\//);
      expect(links.yahoo).toMatch(/^https?:\/\//);

      expect(product.buyerInsights).toBeDefined();
      expect(product.buyerInsights?.praisePoints.length).toBeGreaterThanOrEqual(
        2
      );
      expect(product.buyerInsights?.regretPoints.length).toBeGreaterThanOrEqual(
        2
      );
      expect(product.buyerInsights?.checkBeforeBuy.trim().length).toBeGreaterThan(
        0
      );
    }
  });
});
