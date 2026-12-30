import { describe, expect, it } from "vitest";
import { getRuntimeAffiliateConfig } from "@/config/affiliate";
import {
  ALL_MODEL_CATEGORIES,
  getAllModelSitemapEntries,
  getProductDetailData,
  isValidModelCategory,
} from "@/lib/productDetail";

describe("productDetail (145機種個別詳細ページデータ)", () => {
  const affiliateConfig = getRuntimeAffiliateConfig();

  it("全7カテゴリで145機種以上の固有URLが生成され重複がないこと", () => {
    const entries = getAllModelSitemapEntries();
    expect(entries.length).toBeGreaterThanOrEqual(145);

    const uniquePaths = new Set(entries.map((e) => e.path));
    expect(uniquePaths.size).toBe(entries.length);

    for (const cat of ALL_MODEL_CATEGORIES) {
      const count = entries.filter((e) => e.path.startsWith(`/${cat}/`)).length;
      expect(count).toBeGreaterThanOrEqual(15);
    }
  });

  it("すべての個別機種でTCO試算表・ライバル機種・アフィリエイトリンクが正しく構築されること", () => {
    const entries = getAllModelSitemapEntries();

    for (const entry of entries) {
      const [, category, slug] = entry.path.split("/");
      expect(isValidModelCategory(category)).toBe(true);
      if (!isValidModelCategory(category)) continue;

      const detail = getProductDetailData(category, slug, affiliateConfig);
      expect(detail).not.toBeNull();
      if (!detail) continue;

      expect(Number.isFinite(detail.defaultTotalCost)).toBe(true);
      expect(detail.defaultTotalCost).toBeGreaterThan(0);
      expect(detail.scenarioRows.length).toBeGreaterThanOrEqual(4);

      for (const row of detail.scenarioRows) {
        expect(Number.isFinite(row.light)).toBe(true);
        expect(Number.isFinite(row.standard)).toBe(true);
        expect(Number.isFinite(row.heavy)).toBe(true);
        expect(row.standard).toBeGreaterThan(0);
      }

      expect(detail.rivals.length).toBeGreaterThanOrEqual(1);
      expect(detail.rivals.length).toBeLessThanOrEqual(3);
      expect(detail.rivals.every((r) => r.id !== detail.id)).toBe(true);

      expect(detail.affiliateLinks.amazon).toMatch(/^https?:\/\//);
      expect(detail.affiliateLinks.rakuten).toMatch(/^https?:\/\//);
      expect(detail.affiliateLinks.yahoo).toMatch(/^https?:\/\//);
    }
  });

  it("存在しないカテゴリまたはslugではnullを返すこと", () => {
    expect(isValidModelCategory("unknown-category")).toBe(false);
    expect(
      getProductDetailData("printers", "non-existent-model", affiliateConfig)
    ).toBeNull();
  });
});
