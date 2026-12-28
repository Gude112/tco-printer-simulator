import { describe, expect, it } from "vitest";
import catalogJson from "@/data/humidifiers.json";
import { buildProductAffiliateLinks } from "@/lib/affiliate";
import {
  calculateHumidifierTco,
  DEFAULT_HUMIDIFIER_FILTERS,
  filterHumidifiers,
  HUMIDIFIER_PRESETS,
  rankHumidifiersByTco,
} from "@/lib/humidifierTco";
import type {
  HumidifierCatalog,
  HumidifierSimulationParams,
} from "@/types/humidifier";

const catalog = catalogJson as HumidifierCatalog;

const defaultParams: HumidifierSimulationParams = {
  years: catalog.defaultSimulation.years,
  dailyHours: catalog.defaultSimulation.dailyHours,
  monthsPerYear: catalog.defaultSimulation.monthsPerYear,
  runMode: catalog.defaultSimulation.runMode,
  electricityRate: catalog.defaultElectricityRate,
};

describe("加湿器TCO計算ロジック (calculateHumidifierTco)", () => {
  it("全20機種で内訳（本体＋消耗品費＋電気代）の合算が実質総額と1円単位で一致する", () => {
    expect(catalog.products).toHaveLength(20);
    for (const product of catalog.products) {
      const result = calculateHumidifierTco(product, defaultParams);
      expect(
        result.upfrontCost +
          result.totalConsumableCost +
          result.totalElectricityCost
      ).toBe(result.totalCost);
      expect(result.annualActiveHours).toBe(8 * 5 * 30);
    }
  });

  it("象印 EE-DF50（スチーム式410W）の初期条件（3年・8時間/日・5ヶ月/年・31円/kWh）を手計算値と照合する", () => {
    const df50 = catalog.products.find((p) => p.id === "zojirushi-ee-df50")!;
    const result = calculateHumidifierTco(df50, defaultParams);

    // 年間稼働時間: 8h * 5mo * 30d = 1,200h
    // 年間消費電力量: 410W * 1200h / 1000 = 492 kWh
    // 3年間電気代: 492 * 31 * 3 = 45,756円
    // 3年間消耗品費: 300 * 3 = 900円
    expect(result.annualActiveHours).toBe(1200);
    expect(result.annualActiveKwh).toBeCloseTo(492, 6);
    expect(result.totalElectricityCost).toBe(45756);
    expect(result.totalConsumableCost).toBe(900);
    expect(result.totalCost).toBe(25800 + 900 + 45756);
  });

  it("cado STEM 700iH / STEM 500H の3年TCO（カートリッジ費＋省電力電気代）を手計算値と照合する", () => {
    const stem700 = catalog.products.find((p) => p.id === "cado-stem-700ih")!;
    const stem500 = catalog.products.find((p) => p.id === "cado-stem-500h")!;
    expect(stem700).toBeDefined();
    expect(stem500).toBeDefined();

    // STEM 700iH: 30W * 1200 / 1000 * 31 * 3 = 3,348円, 消耗品 6,380 * 3 = 19,140円
    const res700 = calculateHumidifierTco(stem700, defaultParams);
    expect(res700.totalElectricityCost).toBe(3348);
    expect(res700.totalConsumableCost).toBe(19140);
    expect(res700.totalCost).toBe(69300 + 19140 + 3348);

    // STEM 500H: 32W * 1200 / 1000 * 31 * 3 = 3,571.2 -> 3,571円, 消耗品 5,500 * 3 = 16,500円
    const res500 = calculateHumidifierTco(stem500, defaultParams);
    expect(res500.totalElectricityCost).toBe(3571);
    expect(res500.totalConsumableCost).toBe(16500);
    expect(res500.totalCost).toBe(26980 + 16500 + 3571);
  });

  it("ダイニチ HD-RXT525 は標準(163W)とエコ(12W)で電気代が大きく下がる", () => {
    const rxt525 = catalog.products.find((p) => p.id === "dainichi-hd-rxt525")!;
    const standardRes = calculateHumidifierTco(rxt525, {
      ...defaultParams,
      runMode: "standard",
    });
    const ecoRes = calculateHumidifierTco(rxt525, {
      ...defaultParams,
      runMode: "eco",
    });

    // 標準: 163W * 1200 / 1000 * 31 * 3 = 18,190.8 -> 18,191円
    // エコ: 12W * 1200 / 1000 * 31 * 3 = 1,339.2 -> 1,339円
    expect(standardRes.totalElectricityCost).toBe(18191);
    expect(ecoRes.totalElectricityCost).toBe(1339);
    expect(ecoRes.totalCost).toBeLessThan(standardRes.totalCost);
  });

  it("長時間運転（16時間/日・6ヶ月・5年）では気化式（パナソニック FE-KXY05 / FE-KX07D）がスチーム式（象印 EE-DF50）より大幅に安くなる", () => {
    const heavyParams: HumidifierSimulationParams = {
      years: 5,
      dailyHours: 16,
      monthsPerYear: 6,
      runMode: "standard",
      electricityRate: 31,
    };
    const pana = calculateHumidifierTco(
      catalog.products.find((p) => p.id === "panasonic-fe-kxy05")!,
      heavyParams
    );
    const pana07 = calculateHumidifierTco(
      catalog.products.find((p) => p.id === "panasonic-fe-kx07d")!,
      heavyParams
    );
    const zojirushi = calculateHumidifierTco(
      catalog.products.find((p) => p.id === "zojirushi-ee-df50")!,
      heavyParams
    );
    expect(pana.totalCost).toBeLessThan(zojirushi.totalCost);
    expect(pana07.totalCost).toBeLessThan(zojirushi.totalCost);
    expect(zojirushi.totalElectricityCost).toBeGreaterThan(100000);
  });

  it("負の入力や上限超過値が渡されても安全にクランプされる", () => {
    const iris = catalog.products.find((p) => p.id === "iris-ahm-uu28b")!;
    const result = calculateHumidifierTco(iris, {
      years: 0,
      dailyHours: -10,
      monthsPerYear: -3,
      runMode: "standard",
      electricityRate: -20,
    });
    expect(result.totalElectricityCost).toBe(0);
    expect(result.totalConsumableCost).toBe(0);
    expect(result.totalCost).toBe(4800);
  });
});

describe("加湿器ランキング・絞り込み (rankHumidifiersByTco / filterHumidifiers)", () => {
  it("加湿方式・フィルター不要・上部給水・適用畳数の絞り込みが正しく機能する", () => {
    const steamOnly = filterHumidifiers(catalog.products, {
      ...DEFAULT_HUMIDIFIER_FILTERS,
      humidifierType: "steam",
    });
    expect(steamOnly.every((p) => p.humidifierType === "steam")).toBe(true);
    expect(steamOnly.map((p) => p.id)).toEqual(
      expect.arrayContaining([
        "zojirushi-ee-df50",
        "zojirushi-ee-df35",
        "zojirushi-ee-tc60",
        "zojirushi-ee-rv50",
        "zojirushi-ee-dg50",
        "zojirushi-ee-rv35",
        "zojirushi-ee-fa50",
        "zojirushi-ee-dg35",
        "yamazen-ks-aa31",
        "zojirushi-ee-mc20",
      ])
    );

    const filterFreeOnly = filterHumidifiers(catalog.products, {
      ...DEFAULT_HUMIDIFIER_FILTERS,
      requiresFilterFree: true,
    });
    expect(filterFreeOnly.every((p) => p.filterFree)).toBe(true);
    expect(filterFreeOnly.length).toBeGreaterThanOrEqual(10);

    const largeRoomOnly = filterHumidifiers(catalog.products, {
      ...DEFAULT_HUMIDIFIER_FILTERS,
      minPrefabTatami: 14,
    });
    expect(largeRoomOnly.every((p) => p.prefabAreaTatami >= 14)).toBe(true);
    expect(largeRoomOnly.map((p) => p.id)).toEqual(
      expect.arrayContaining([
        "dainichi-hd-rxt525",
        "dainichi-hd-rxt725",
        "sharp-hv-t55",
        "panasonic-fe-kxy05",
        "cado-stem-700ih",
        "cado-stem-500h",
        "zojirushi-ee-tc60",
        "panasonic-fe-kx07d",
        "dainichi-hd-lx1226",
      ])
    );
  });

  it("昇順ソートおよび全機種の3モールアフィリエイトリンク生成を確認する", () => {
    const ranked = rankHumidifiersByTco(catalog.products, defaultParams);
    expect(ranked).toHaveLength(20);
    for (let i = 1; i < ranked.length; i++) {
      expect(ranked[i].totalCost).toBeGreaterThanOrEqual(
        ranked[i - 1].totalCost
      );
    }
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

  it("標準リビングプリセット連動フィルタ（12畳〜）では〜8畳小型機が除外され1位にならない", () => {
    const livingPreset = HUMIDIFIER_PRESETS.find((p) => p.id === "living")!;
    const livingRanked = rankHumidifiersByTco(
      catalog.products,
      {
        ...defaultParams,
        dailyHours: livingPreset.dailyHours,
        monthsPerYear: livingPreset.monthsPerYear,
      },
      {
        ...DEFAULT_HUMIDIFIER_FILTERS,
        minPrefabTatami: livingPreset.minPrefabTatami,
      }
    );

    expect(livingRanked.length).toBe(13);
    expect(livingRanked.every((item) => item.product.prefabAreaTatami >= 12)).toBe(
      true
    );
    expect(livingRanked[0].product.id).not.toBe("iris-ahm-uu28b");

    const ldkPreset = HUMIDIFIER_PRESETS.find((p) => p.id === "ldk")!;
    const ldkRanked = rankHumidifiersByTco(
      catalog.products,
      {
        ...defaultParams,
        dailyHours: ldkPreset.dailyHours,
        monthsPerYear: ldkPreset.monthsPerYear,
      },
      {
        ...DEFAULT_HUMIDIFIER_FILTERS,
        minPrefabTatami: ldkPreset.minPrefabTatami,
      }
    );
    expect(ldkRanked.length).toBe(5);
    expect(ldkRanked.every((item) => item.product.prefabAreaTatami >= 16)).toBe(
      true
    );
  });
});
