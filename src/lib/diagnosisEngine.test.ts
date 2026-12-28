import { describe, expect, it } from "vitest";
import type { AffiliateConfig } from "@/config/affiliate";
import {
  formatPaybackYearMonth,
  getDefaultDiagnosisInput,
  resolveDiagnosisVerdict,
  runHiddenCostDiagnosis,
} from "@/lib/diagnosisEngine";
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

const FIXED_DATE = new Date(2026, 11, 29); // 2026-12-29

describe("diagnosisEngine", () => {
  it("recommends replacement with exact payback months, year-month, and 5-year savings", () => {
    const result = runHiddenCostDiagnosis(
      {
        category: "printers",
        currentAgeYears: 4,
        usageLevel: "heavy",
        electricityRate: 31,
        overrideCurrentAnnualCost: 30000,
        overrideReplacementPrice: 30000,
      },
      TEST_AFFILIATE_CONFIG,
      FIXED_DATE
    );

    expect(result.verdict).toBe("replace");
    expect(result.verdictLabel).toBe("買い替え推奨");
    expect(result.annualSavings).toBe(
      30000 - result.candidate.annualTotalRunningCost
    );
    expect(result.paybackMonths).toBe(
      Math.ceil((30000 / result.annualSavings) * 12)
    );
    expect(result.paybackYearMonth).toBe(
      formatPaybackYearMonth(result.paybackMonths!, FIXED_DATE)
    );
    expect(result.fiveYearNetSavings).toBe(
      result.current5yCost - (30000 + result.candidate.annualTotalRunningCost * 5)
    );
    expect(result.dailyUpfrontDuringPayback).toBeGreaterThan(0);
    expect(result.timeline.length).toBe(6);
    expect(result.timeline[0]).toEqual({
      year: 0,
      keepTotal: 0,
      replaceTotal: 30000,
    });
  });

  it("recommends keeping when current annual cost is lower or payback exceeds 60 months", () => {
    const cheaperNow = runHiddenCostDiagnosis(
      {
        category: "humidifiers",
        currentAgeYears: 2,
        usageLevel: "light",
        electricityRate: 31,
        overrideCurrentAnnualCost: 500,
        overrideReplacementPrice: 28800,
      },
      TEST_AFFILIATE_CONFIG,
      FIXED_DATE
    );
    expect(cheaperNow.verdict).toBe("keep");
    expect(cheaperNow.verdictLabel).toBe("延命推奨");
    expect(cheaperNow.paybackMonths).toBeNull();
    expect(cheaperNow.paybackYearMonth).toBeNull();
    expect(cheaperNow.fiveYearNetSavings).toBeLessThan(0);

    const tooSlow = runHiddenCostDiagnosis(
      {
        category: "microwaves",
        currentAgeYears: 5,
        usageLevel: "standard",
        electricityRate: 31,
      },
      TEST_AFFILIATE_CONFIG,
      FIXED_DATE
    );
    expect(tooSlow.verdict).toBe("keep");
    expect(tooSlow.verdictLabel).toBe("延命推奨");
  });

  it("classifies borderline thresholds into consider", () => {
    expect(resolveDiagnosisVerdict(10000, 36, 20000)).toBe("replace");
    expect(resolveDiagnosisVerdict(10000, 36, 4999)).toBe("consider");
    expect(resolveDiagnosisVerdict(10000, 48, 10000)).toBe("consider");
    expect(resolveDiagnosisVerdict(10000, 61, 1000)).toBe("keep");
    expect(resolveDiagnosisVerdict(0, null, -5000)).toBe("keep");
  });

  it("handles extreme boundary values safely across all 5 categories", () => {
    const categories: CompareCategorySlug[] = [
      "printers",
      "humidifiers",
      "microwaves",
      "earbuds",
      "vacuums",
    ];

    for (const cat of categories) {
      const def = getDefaultDiagnosisInput(cat);
      const res = runHiddenCostDiagnosis(
        {
          ...def,
          currentAgeYears: 0,
          electricityRate: 0,
          overrideCurrentAnnualCost: 0,
          overrideReplacementPrice: 0,
        },
        TEST_AFFILIATE_CONFIG,
        FIXED_DATE
      );

      expect(Number.isFinite(res.currentAnnualCost)).toBe(true);
      expect(Number.isFinite(res.fiveYearNetSavings)).toBe(true);
      expect(res.timeline.length).toBe(6);
      expect(res.honestCaveats.length).toBeGreaterThanOrEqual(1);
      expect(res.candidate.amazonUrl).toMatch(/^https?:\/\//);
      expect(res.candidate.rakutenUrl).toMatch(/^https?:\/\//);
      expect(res.candidate.yahooUrl).toMatch(/^https?:\/\//);
    }
  });
});
