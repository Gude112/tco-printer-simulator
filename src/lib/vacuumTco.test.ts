import { describe, expect, it } from "vitest";
import type { AffiliateConfig } from "@/config/affiliate";
import catalogJson from "@/data/vacuums.json";
import { buildProductAffiliateLinks } from "@/lib/affiliate";
import {
  DEFAULT_VACUUM_FILTERS,
  calculateVacuumTco,
  filterVacuums,
  rankVacuumsByTco,
} from "@/lib/vacuumTco";
import type { VacuumCatalog } from "@/types/vacuum";

const catalog = catalogJson as VacuumCatalog;

const testAffiliateConfig: AffiliateConfig = {
  amazon: {
    mode: "search_only",
    associateTag: "",
    moshimo: { a_id: "", p_id: "", pc_id: "", pl_id: "" },
  },
  rakuten: {
    mode: "search_only",
    affiliateId: "",
    moshimo: { a_id: "", p_id: "", pc_id: "", pl_id: "" },
  },
  yahoo: {
    mode: "search_only",
    moshimo: { a_id: "", p_id: "", pc_id: "", pl_id: "" },
    valuecommerce: { sid: "", pid: "" },
  },
};

describe("コードレス掃除機TCO計算ロジック (vacuumTco)", () => {
  it("1万円以上15機種＋1万円未満5機種の計20機種が揃い、buyerInsightsとPRリンクを生成できる", () => {
    expect(catalog.products).toHaveLength(20);
    const over10k = catalog.products.filter((p) => p.priceTier === "over10k");
    const under10k = catalog.products.filter((p) => p.priceTier === "under10k");
    expect(over10k).toHaveLength(15);
    expect(under10k).toHaveLength(5);
    expect(over10k.every((p) => p.upfrontPrice >= 10000)).toBe(true);
    expect(under10k.every((p) => p.upfrontPrice < 10000)).toBe(true);

    const ids = new Set<string>();
    for (const product of catalog.products) {
      expect(ids.has(product.id)).toBe(false);
      ids.add(product.id);
      expect(product.upfrontPrice).toBeGreaterThan(0);
      expect(product.runtimeMinutes).toBeGreaterThan(0);
      expect(product.buyerInsights).toBeDefined();
      expect(product.buyerInsights!.praisePoints.length).toBeGreaterThanOrEqual(2);
      expect(product.buyerInsights!.regretPoints.length).toBeGreaterThanOrEqual(2);
      expect(product.buyerInsights!.checkBeforeBuy.length).toBeGreaterThan(0);

      const links = buildProductAffiliateLinks(product, testAffiliateConfig);
      expect(links.amazon.startsWith("https://")).toBe(true);
      expect(links.rakuten.startsWith("https://")).toBe(true);
      expect(links.yahoo.startsWith("https://")).toBe(true);
    }
  });

  it("全20機種で本体＋消耗品＋電気代が実質総額と1円単位で一致する", () => {
    for (const product of catalog.products) {
      const result = calculateVacuumTco(product, {
        years: 5,
        minutesPerDay: 15,
        daysPerWeek: 4,
        electricityRate: 31,
      });
      expect(
        result.upfrontCost +
          result.totalConsumableCost +
          result.totalElectricityCost
      ).toBe(result.totalCost);
    }
  });

  it("東芝VC-CLP54（紙パック式）の手計算値と一致する", () => {
    const vcc = catalog.products.find((p) => p.id === "toshiba-vc-clp54")!;
    // annualMinutes = 15 * 4 * 52 = 3120
    // annualCharges = 3120 / 60 = 52
    // annualKwh = 52 * 0.05 = 2.6
    // totalElectricityCost = Math.round(2.6 * 31 * 5) = Math.round(403) = 403
    // totalConsumableCost = 1200 * 5 = 6000
    // totalCost = 18500 + 6000 + 403 = 24903
    const result = calculateVacuumTco(vcc, {
      years: 5,
      minutesPerDay: 15,
      daysPerWeek: 4,
      electricityRate: 31,
    });
    expect(result.upfrontCost).toBe(18500);
    expect(result.totalConsumableCost).toBe(6000);
    expect(result.totalElectricityCost).toBe(403);
    expect(result.totalCost).toBe(24903);
  });

  it("価格帯・集じん方式・軽量・自動ゴミ収集フィルタが正しく動作する", () => {
    expect(
      filterVacuums(catalog.products, {
        ...DEFAULT_VACUUM_FILTERS,
        priceTier: "over10k",
      })
    ).toHaveLength(15);

    expect(
      filterVacuums(catalog.products, {
        ...DEFAULT_VACUUM_FILTERS,
        priceTier: "under10k",
      })
    ).toHaveLength(5);

    const paperPack = filterVacuums(catalog.products, {
      ...DEFAULT_VACUUM_FILTERS,
      collectionType: "paper_pack",
    });
    expect(paperPack.length).toBeGreaterThan(0);
    expect(paperPack.every((p) => p.collectionType === "paper_pack")).toBe(true);

    const autoDock = filterVacuums(catalog.products, {
      ...DEFAULT_VACUUM_FILTERS,
      requiresAutoEmptyDock: true,
    });
    expect(autoDock.length).toBe(4);
    expect(autoDock.every((p) => p.hasAutoEmptyDock)).toBe(true);

    const lightweight = filterVacuums(catalog.products, {
      ...DEFAULT_VACUUM_FILTERS,
      requiresLightweight: true,
    });
    expect(lightweight.every((p) => p.stickWeightKg <= 1.5)).toBe(true);
  });

  it("ランキングが実質総額昇順に並んでいる", () => {
    const ranked = rankVacuumsByTco(catalog.products, {
      years: 5,
      minutesPerDay: 15,
      daysPerWeek: 4,
      electricityRate: 31,
    });
    expect(ranked).toHaveLength(20);
    for (let i = 1; i < ranked.length; i++) {
      expect(ranked[i - 1].totalCost).toBeLessThanOrEqual(ranked[i].totalCost);
    }
  });
});
