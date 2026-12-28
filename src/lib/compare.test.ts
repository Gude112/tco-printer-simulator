import { describe, expect, it } from "vitest";
import type { AffiliateConfig } from "@/config/affiliate";
import {
  COMPARE_CATEGORY_LABELS,
  COMPARE_CATEGORY_PATHS,
  computeComparePage,
  getCategoryDefaultElectricityRate,
  getCategoryLastUpdated,
  getComparePageBySlug,
  getComparePages,
  getComparePagesByCategory,
} from "@/lib/compare";
import type { CompareCategorySlug } from "@/types/compare";

const TEST_AFFILIATE_CONFIG: AffiliateConfig = {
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

describe("comparePages catalog and computation", () => {
  it("contains 13 curated pages with unique slugs, unique metadata, and valid fields", () => {
    const pages = getComparePages();
    expect(pages.length).toBe(13);

    const slugs = new Set<string>();
    const metaTitles = new Set<string>();
    const metaDescriptions = new Set<string>();

    for (const page of pages) {
      expect(page.slug.trim().length).toBeGreaterThan(0);
      expect(slugs.has(page.slug)).toBe(false);
      slugs.add(page.slug);

      expect(metaTitles.has(page.metaTitle)).toBe(false);
      metaTitles.add(page.metaTitle);

      expect(metaDescriptions.has(page.metaDescription)).toBe(false);
      metaDescriptions.add(page.metaDescription);

      expect(COMPARE_CATEGORY_LABELS[page.category]).toBeTruthy();
      expect(page.ctaHref).toBe(COMPARE_CATEGORY_PATHS[page.category]);
      expect(page.title.trim().length).toBeGreaterThan(5);
      expect(page.summary.trim().length).toBeGreaterThan(15);
      expect(page.keyTakeaways.length).toBeGreaterThanOrEqual(2);
      expect(page.assumptions.length).toBeGreaterThanOrEqual(1);
      expect(page.caveats.length).toBeGreaterThanOrEqual(1);
      expect(page.faqs.length).toBeGreaterThanOrEqual(3);
      expect(page.productIds.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("covers all 5 categories with 2 to 3 pages each", () => {
    const categories: CompareCategorySlug[] = [
      "printers",
      "humidifiers",
      "microwaves",
      "earbuds",
      "vacuums",
    ];
    for (const category of categories) {
      const pages = getComparePagesByCategory(category);
      expect(pages.length).toBeGreaterThanOrEqual(2);
      expect(pages.length).toBeLessThanOrEqual(3);
    }
  });

  it("resolves every referenced productId and reconciles computed TCO rows exactly", () => {
    const pages = getComparePages();

    for (const page of pages) {
      expect(getComparePageBySlug(page.slug)?.slug).toBe(page.slug);
      const computed = computeComparePage(page, TEST_AFFILIATE_CONFIG);

      expect(computed.rows.length).toBe(page.productIds.length);
      expect(computed.cheapestRow.totalCost).toBeLessThanOrEqual(
        computed.mostExpensiveRow.totalCost
      );
      expect(computed.diffFromCheapestToHighest).toBe(
        computed.mostExpensiveRow.totalCost - computed.cheapestRow.totalCost
      );

      for (let i = 0; i < computed.rows.length; i++) {
        const row = computed.rows[i];
        expect(row.upfrontCost + row.runningCost + row.electricityCost).toBe(
          row.totalCost
        );
        expect(row.amazonUrl).toMatch(/^https?:\/\//);
        expect(row.rakutenUrl).toMatch(/^https?:\/\//);
        expect(row.yahooUrl).toMatch(/^https?:\/\//);
        if (i > 0) {
          expect(row.totalCost).toBeGreaterThanOrEqual(
            computed.rows[i - 1].totalCost
          );
        }
      }
    }
  });

  it("exposes catalog lastUpdated dates and default electricity rates consistently", () => {
    expect(getCategoryLastUpdated("printers")).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(getCategoryLastUpdated("humidifiers")).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(getCategoryLastUpdated("microwaves")).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(getCategoryLastUpdated("earbuds")).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(getCategoryLastUpdated("vacuums")).toMatch(/^\d{4}-\d{2}-\d{2}$/);

    expect(getCategoryDefaultElectricityRate("printers")).toBe(31);
    expect(getCategoryDefaultElectricityRate("humidifiers")).toBe(31);
    expect(getCategoryDefaultElectricityRate("microwaves")).toBe(31);
    expect(getCategoryDefaultElectricityRate("earbuds")).toBeNull();
    expect(getCategoryDefaultElectricityRate("vacuums")).toBe(31);
  });
});
