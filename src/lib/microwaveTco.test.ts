import { describe, expect, it } from "vitest";
import type { AffiliateConfig } from "@/config/affiliate";
import catalogJson from "@/data/microwaves.json";
import { buildProductAffiliateLinks } from "@/lib/affiliate";
import {
  DEFAULT_MICROWAVE_FILTERS,
  calculateMicrowaveTco,
  filterMicrowaves,
  matchesCapacityRange,
  rankMicrowavesByTco,
} from "@/lib/microwaveTco";
import type { MicrowaveCatalog } from "@/types/microwave";

const catalog = catalogJson as MicrowaveCatalog;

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

describe("電子レンジTCO計算ロジック (microwaveTco)", () => {
  it("価格.com上位15機種が重複なく登録され、buyerInsights・アフィリエイトリンクが揃っている", () => {
    expect(catalog.products).toHaveLength(15);
    const ids = new Set<string>();
    for (const product of catalog.products) {
      expect(ids.has(product.id)).toBe(false);
      ids.add(product.id);
      expect(product.upfrontPrice).toBeGreaterThan(0);
      expect(product.annualKwh).toBeGreaterThan(0);
      expect(product.capacityL).toBeGreaterThan(0);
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

  it("全15機種で本体価格＋電気代が実質総額と1円単位で一致し、RE-TD186が手計算値と一致する", () => {
    for (const product of catalog.products) {
      const result = calculateMicrowaveTco(product, {
        years: 7,
        usageFactor: 1.0,
        electricityRate: 31,
      });
      expect(result.upfrontCost + result.totalElectricityCost).toBe(
        result.totalCost
      );
    }

    const reTd186 = catalog.products.find((p) => p.id === "sharp-re-td186")!;
    // annualKwh = 57.0, usageFactor = 1.0, electricityRate = 31, years = 7
    // annualElectricityCost = 57 * 31 = 1767
    // totalElectricityCost = Math.round(1767 * 7) = 12369
    // totalCost = 25000 + 12369 = 37369
    const breakdown = calculateMicrowaveTco(reTd186, {
      years: 7,
      usageFactor: 1.0,
      electricityRate: 31,
    });
    expect(breakdown.upfrontCost).toBe(25000);
    expect(breakdown.totalElectricityCost).toBe(12369);
    expect(breakdown.totalCost).toBe(37369);
  });

  it("使用頻度係数（usageFactor）に応じて電気代と総額が変化する", () => {
    const product = catalog.products.find((p) => p.id === "toshiba-er-d3000c")!;
    const light = calculateMicrowaveTco(product, {
      years: 5,
      usageFactor: 0.7,
      electricityRate: 31,
    });
    const heavy = calculateMicrowaveTco(product, {
      years: 5,
      usageFactor: 1.5,
      electricityRate: 31,
    });
    expect(heavy.totalElectricityCost).toBeGreaterThan(
      light.totalElectricityCost
    );
    expect(heavy.totalCost).toBeGreaterThan(light.totalCost);
  });

  it("タイプ別フィルタ（単機能・オーブン・スチーム）が正しく動作する", () => {
    const singles = filterMicrowaves(catalog.products, {
      ...DEFAULT_MICROWAVE_FILTERS,
      microwaveType: "single",
    });
    expect(singles).toHaveLength(2);
    expect(singles.every((p) => p.microwaveType === "single")).toBe(true);

    const ovens = filterMicrowaves(catalog.products, {
      ...DEFAULT_MICROWAVE_FILTERS,
      microwaveType: "oven",
    });
    expect(ovens).toHaveLength(4);
    expect(ovens.every((p) => p.microwaveType === "oven")).toBe(true);

    const steams = filterMicrowaves(catalog.products, {
      ...DEFAULT_MICROWAVE_FILTERS,
      microwaveType: "steam",
    });
    expect(steams).toHaveLength(9);
    expect(steams.every((p) => p.microwaveType === "steam")).toBe(true);
  });

  it("容量フィルタ（〜20L / 21〜27L / 30L〜）が境界値を含めて正しく動作する", () => {
    expect(matchesCapacityRange(18, "under20")).toBe(true);
    expect(matchesCapacityRange(20, "under20")).toBe(true);
    expect(matchesCapacityRange(21, "under20")).toBe(false);

    expect(matchesCapacityRange(26, "21to27")).toBe(true);
    expect(matchesCapacityRange(27, "21to27")).toBe(true);
    expect(matchesCapacityRange(30, "21to27")).toBe(false);

    expect(matchesCapacityRange(30, "30plus")).toBe(true);
    expect(matchesCapacityRange(27, "30plus")).toBe(false);

    const under20 = filterMicrowaves(catalog.products, {
      ...DEFAULT_MICROWAVE_FILTERS,
      capacityRange: "under20",
    });
    expect(under20).toHaveLength(1);
    expect(under20[0].id).toBe("sharp-re-td186");

    const mid = filterMicrowaves(catalog.products, {
      ...DEFAULT_MICROWAVE_FILTERS,
      capacityRange: "21to27",
    });
    expect(mid).toHaveLength(8);
    expect(mid.every((p) => p.capacityL >= 21 && p.capacityL <= 27)).toBe(true);

    const large = filterMicrowaves(catalog.products, {
      ...DEFAULT_MICROWAVE_FILTERS,
      capacityRange: "30plus",
    });
    expect(large).toHaveLength(6);
    expect(large.every((p) => p.capacityL >= 30)).toBe(true);
  });

  it("2段オーブン絞り込みと実質総額昇順ランキングが正しく動作する", () => {
    const twoTierRanked = rankMicrowavesByTco(
      catalog.products,
      { years: 7, usageFactor: 1.0, electricityRate: 31 },
      { ...DEFAULT_MICROWAVE_FILTERS, requiresTwoTier: true }
    );
    expect(twoTierRanked.length).toBeGreaterThan(0);
    expect(twoTierRanked.every((r) => r.product.isTwoTier)).toBe(true);
    for (let i = 1; i < twoTierRanked.length; i++) {
      expect(twoTierRanked[i - 1].totalCost).toBeLessThanOrEqual(
        twoTierRanked[i].totalCost
      );
    }
  });
});
