import { describe, expect, it } from "vitest";
import type { AffiliateConfig } from "@/config/affiliate";
import earbudsJson from "@/data/earbuds.json";
import humidifiersJson from "@/data/humidifiers.json";
import legacyModelsJson from "@/data/legacyModels.json";
import microwavesJson from "@/data/microwaves.json";
import printersJson from "@/data/printers.json";
import vacuumsJson from "@/data/vacuums.json";
import {
  DIAGNOSIS_TYPE_OPTIONS,
  formatPaybackYearMonth,
  getDefaultDiagnosisInput,
  getLegacyModels,
  getLegacyModelsByCategory,
  resolveDiagnosisVerdict,
  runHiddenCostDiagnosis,
} from "@/lib/diagnosisEngine";
import type { CompareCategorySlug } from "@/types/compare";
import type { LegacyModelCatalog } from "@/types/diagnosis";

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

const CATALOG_PRODUCT_IDS: Record<CompareCategorySlug, Set<string>> = {
  printers: new Set(printersJson.products.map((p) => p.id)),
  humidifiers: new Set(humidifiersJson.products.map((p) => p.id)),
  microwaves: new Set(microwavesJson.products.map((p) => p.id)),
  earbuds: new Set(earbudsJson.products.map((p) => p.id)),
  vacuums: new Set(vacuumsJson.products.map((p) => p.id)),
};

describe("diagnosisEngine", () => {
  it("recommends replacement with exact payback months, year-month, and 5-year savings", () => {
    const result = runHiddenCostDiagnosis(
      {
        category: "printers",
        currentAgeYears: 4,
        usageLevel: "heavy",
        currentTypeId: "cartridge",
        electricityRate: 31,
        overrideCurrentAnnualCost: 30000,
        overrideReplacementPrice: 30000,
      },
      TEST_AFFILIATE_CONFIG,
      FIXED_DATE
    );

    expect(result.verdict).toBe("replace");
    expect(result.verdictLabel).toBe("買い替え推奨");
    expect(result.baselineSource).toBe("manual_override");
    expect(result.baselineBadgeLabel).toBe("入力値で補正済み");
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
        currentTypeId: "evaporative",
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
        currentTypeId: "unknown",
        electricityRate: 31,
      },
      TEST_AFFILIATE_CONFIG,
      FIXED_DATE
    );
    expect(tooSlow.verdict).toBe("keep");
    expect(tooSlow.verdictLabel).toBe("延命推奨");
    expect(tooSlow.baselineSource).toBe("preset_type");
    expect(tooSlow.baselineBadgeLabel).toBe("方式の代表値で試算");
  });

  it("classifies borderline thresholds into consider", () => {
    expect(resolveDiagnosisVerdict(10000, 36, 20000)).toBe("replace");
    expect(resolveDiagnosisVerdict(10000, 36, 4999)).toBe("consider");
    expect(resolveDiagnosisVerdict(10000, 48, 10000)).toBe("consider");
    expect(resolveDiagnosisVerdict(10000, 61, 1000)).toBe("keep");
    expect(resolveDiagnosisVerdict(0, null, -5000)).toBe("keep");
  });

  it("switches annual cost, payback, and verdict when humidifier type changes (steam vs evaporative)", () => {
    const steam = runHiddenCostDiagnosis(
      {
        ...getDefaultDiagnosisInput("humidifiers"),
        usageLevel: "heavy",
        currentTypeId: "steam",
        electricityRate: 31,
      },
      TEST_AFFILIATE_CONFIG,
      FIXED_DATE
    );

    const evaporative = runHiddenCostDiagnosis(
      {
        ...getDefaultDiagnosisInput("humidifiers"),
        usageLevel: "heavy",
        currentTypeId: "evaporative",
        electricityRate: 31,
      },
      TEST_AFFILIATE_CONFIG,
      FIXED_DATE
    );

    expect(steam.baselineSource).toBe("preset_type");
    expect(steam.baselineBadgeLabel).toBe("方式の代表値で試算");
    expect(steam.currentAnnualCost).toBeGreaterThan(
      evaporative.currentAnnualCost * 2
    );
    expect(steam.verdict).not.toBe("keep");
    expect(evaporative.verdict).toBe("keep");
    expect(evaporative.verdictLabel).toBe("延命推奨");
  });

  it("respects priority: manual_override > legacy_model > preset_type and recalculates electricity from label wattage", () => {
    const humidifierModels = getLegacyModelsByCategory("humidifiers");
    expect(humidifierModels.length).toBeGreaterThan(0);
    const sampleModel = humidifierModels[0];

    const byPreset = runHiddenCostDiagnosis(
      {
        ...getDefaultDiagnosisInput("humidifiers"),
        currentTypeId: "evaporative",
      },
      TEST_AFFILIATE_CONFIG,
      FIXED_DATE
    );
    expect(byPreset.baselineSource).toBe("preset_type");
    expect(byPreset.baselineBadgeLabel).toBe("方式の代表値で試算");

    const byLegacy = runHiddenCostDiagnosis(
      {
        ...getDefaultDiagnosisInput("humidifiers"),
        currentTypeId: "evaporative",
        legacyModelId: sampleModel.id,
      },
      TEST_AFFILIATE_CONFIG,
      FIXED_DATE
    );
    expect(byLegacy.baselineSource).toBe("legacy_model");
    expect(byLegacy.baselineBadgeLabel).toBe("選択モデル基準で試算");
    expect(byLegacy.currentModelNote).toContain(sampleModel.modelName);

    const byWatts = runHiddenCostDiagnosis(
      {
        ...getDefaultDiagnosisInput("humidifiers"),
        currentTypeId: "evaporative",
        legacyModelId: sampleModel.id,
        overridePowerWatts: 500,
      },
      TEST_AFFILIATE_CONFIG,
      FIXED_DATE
    );
    expect(byWatts.baselineSource).toBe("manual_override");
    expect(byWatts.baselineBadgeLabel).toBe("入力値で補正済み");

    const byHigherWatts = runHiddenCostDiagnosis(
      {
        ...getDefaultDiagnosisInput("humidifiers"),
        currentTypeId: "evaporative",
        legacyModelId: sampleModel.id,
        overridePowerWatts: 800,
      },
      TEST_AFFILIATE_CONFIG,
      FIXED_DATE
    );
    expect(byHigherWatts.currentAnnualCost).toBeGreaterThan(
      byWatts.currentAnnualCost
    );

    const byManualAnnual = runHiddenCostDiagnosis(
      {
        ...getDefaultDiagnosisInput("humidifiers"),
        currentTypeId: "evaporative",
        legacyModelId: sampleModel.id,
        overridePowerWatts: 800,
        overrideCurrentAnnualCost: 12345,
      },
      TEST_AFFILIATE_CONFIG,
      FIXED_DATE
    );
    expect(byManualAnnual.baselineSource).toBe("manual_override");
    expect(byManualAnnual.baselineBadgeLabel).toBe("入力値で補正済み");
    expect(byManualAnnual.currentAnnualCost).toBe(12345);
  });

  it("validates legacyModels.json schema, unique ids, valid category/typeId, and catalogProductId references", () => {
    const catalog = legacyModelsJson as LegacyModelCatalog;
    const models = getLegacyModels();
    expect(catalog.lastUpdated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(models.length).toBeGreaterThanOrEqual(10);

    const seenIds = new Set<string>();
    const validCategories = Object.keys(
      DIAGNOSIS_TYPE_OPTIONS
    ) as CompareCategorySlug[];

    for (const m of models) {
      expect(m.id.trim().length).toBeGreaterThan(0);
      expect(seenIds.has(m.id)).toBe(false);
      seenIds.add(m.id);

      expect(validCategories).toContain(m.category);
      const allowedTypes = DIAGNOSIS_TYPE_OPTIONS[m.category]
        .map((o) => o.id)
        .filter((id) => id !== "unknown");
      expect(allowedTypes).toContain(m.typeId);

      expect(m.maker.trim().length).toBeGreaterThan(0);
      expect(m.modelName.trim().length).toBeGreaterThan(0);
      expect(m.seriesLabel.trim().length).toBeGreaterThan(0);
      expect(m.sourceNote.trim().length).toBeGreaterThan(0);
      expect(typeof m.verified).toBe("boolean");

      if (m.catalogProductId) {
        expect(CATALOG_PRODUCT_IDS[m.category].has(m.catalogProductId)).toBe(
          true
        );
      }
    }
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
          overridePowerWatts: 0,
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
