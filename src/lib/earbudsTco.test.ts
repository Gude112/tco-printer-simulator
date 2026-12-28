import { describe, expect, it } from "vitest";
import type { AffiliateConfig } from "@/config/affiliate";
import catalogJson from "@/data/earbuds.json";
import { buildProductAffiliateLinks } from "@/lib/affiliate";
import {
  DEFAULT_EARBUDS_FILTERS,
  calculateEarbudsTco,
  filterEarbuds,
  rankEarbudsByTco,
} from "@/lib/earbudsTco";
import type { EarbudsCatalog } from "@/types/earbuds";

const catalog = catalogJson as EarbudsCatalog;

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

describe("ワイヤレスイヤホンTCO計算ロジック (earbudsTco)", () => {
  it("1万円以上10機種＋1万円未満10機種の計20機種が揃い、buyerInsightsとPRリンクを生成できる", () => {
    expect(catalog.products).toHaveLength(20);
    const over10k = catalog.products.filter((p) => p.priceTier === "over10k");
    const under10k = catalog.products.filter((p) => p.priceTier === "under10k");
    expect(over10k).toHaveLength(10);
    expect(under10k).toHaveLength(10);
    expect(over10k.every((p) => p.upfrontPrice >= 10000)).toBe(true);
    expect(under10k.every((p) => p.upfrontPrice < 10000)).toBe(true);

    const ids = new Set<string>();
    for (const product of catalog.products) {
      expect(ids.has(product.id)).toBe(false);
      ids.add(product.id);
      expect(product.singleBatteryHours).toBeGreaterThan(0);
      expect(product.caseBatteryHours).toBeGreaterThanOrEqual(
        product.singleBatteryHours
      );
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

  it("バッテリー劣化による買い替え台数と総額が手計算値と一致する", () => {
    const p40i = catalog.products.find((p) => p.id === "anker-soundcore-p40i")!;
    // single=12h, daily=3h => 91.25 cycles/year => lifespan = 500/91.25 ≈ 5.479y
    // 4 years => 1 unit (0 replacements) => totalCost = 6580
    const r1 = calculateEarbudsTco(p40i, {
      years: 4,
      dailyHours: 3,
      cycleLife: 500,
    });
    expect(r1.unitsNeeded).toBe(1);
    expect(r1.replacementCount).toBe(0);
    expect(r1.totalReplacementCost).toBe(0);
    expect(r1.totalCost).toBe(6580);

    const bose = catalog.products.find(
      (p) => p.id === "bose-qc-ultra-earbuds-2"
    )!;
    // single=6h, daily=3h => 182.5 cycles/year => lifespan = 500/182.5 ≈ 2.74y
    // 4 years => ceil(4 / 2.74) = 2 units (1 replacement) => totalCost = 28700 * 2 = 57400
    const r2 = calculateEarbudsTco(bose, {
      years: 4,
      dailyHours: 3,
      cycleLife: 500,
    });
    expect(r2.unitsNeeded).toBe(2);
    expect(r2.replacementCount).toBe(1);
    expect(r2.totalReplacementCost).toBe(28700);
    expect(r2.totalCost).toBe(57400);
    expect(r2.upfrontCost + r2.totalReplacementCost).toBe(r2.totalCost);
  });

  it("利用時間が増えると買い替え台数と実質総額が増加する", () => {
    const airpods5 = catalog.products.find((p) => p.id === "apple-airpods-5")!;
    const light = calculateEarbudsTco(airpods5, {
      years: 4,
      dailyHours: 1.5,
      cycleLife: 500,
    });
    const heavy = calculateEarbudsTco(airpods5, {
      years: 4,
      dailyHours: 6.0,
      cycleLife: 400,
    });
    expect(heavy.unitsNeeded).toBeGreaterThan(light.unitsNeeded);
    expect(heavy.totalCost).toBeGreaterThan(light.totalCost);
  });

  it("価格帯・形状・機能トグルフィルタが正しく動作する", () => {
    const over10k = filterEarbuds(catalog.products, {
      ...DEFAULT_EARBUDS_FILTERS,
      priceTier: "over10k",
    });
    expect(over10k).toHaveLength(10);

    const under10k = filterEarbuds(catalog.products, {
      ...DEFAULT_EARBUDS_FILTERS,
      priceTier: "under10k",
    });
    expect(under10k).toHaveLength(10);

    const openEar = filterEarbuds(catalog.products, {
      ...DEFAULT_EARBUDS_FILTERS,
      formFactor: "open_ear",
    });
    expect(openEar.every((p) => p.formFactor === "open_ear")).toBe(true);
    expect(openEar).toHaveLength(2);

    const ldacHighIp = filterEarbuds(catalog.products, {
      ...DEFAULT_EARBUDS_FILTERS,
      requiresLdac: true,
      requiresHighIp: true,
    });
    expect(ldacHighIp.length).toBeGreaterThan(0);
    expect(ldacHighIp.every((p) => p.supportsLdac && p.ipLevel >= 55)).toBe(
      true
    );
  });

  it("ランキングが実質総額昇順に並んでいる", () => {
    const ranked = rankEarbudsByTco(catalog.products, {
      years: 4,
      dailyHours: 3,
      cycleLife: 500,
    });
    expect(ranked).toHaveLength(20);
    for (let i = 1; i < ranked.length; i++) {
      expect(ranked[i - 1].totalCost).toBeLessThanOrEqual(ranked[i].totalCost);
    }
  });
});
