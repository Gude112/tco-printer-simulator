import { describe, expect, it } from "vitest";
import type { AffiliateConfig } from "@/config/affiliate";
import catalogJson from "@/data/aircons.json";
import { buildProductAffiliateLinks } from "@/lib/affiliate";
import {
  DEFAULT_AIRCON_FILTERS,
  DEFAULT_INSTALL_FEE,
  calculateAirconTco,
  filterAircons,
  rankAirconsByTco,
} from "@/lib/airconTco";
import type { AirconCatalog } from "@/types/aircon";

const catalog = catalogJson as AirconCatalog;

const testAffiliateConfig: AffiliateConfig = {
  amazon: {
    mode: "search_only",
    associateTag: "",
    moshimo: { a_id: "", p_id: "", pc_id: "", pl_id: "" },
  },
  rakuten: {
    mode: "direct",
    affiliateId: "5b9ec8d0.c365af34.5b9ec8d1.8d42e04b",
    moshimo: { a_id: "", p_id: "", pc_id: "", pl_id: "" },
  },
  yahoo: {
    mode: "search_only",
    moshimo: { a_id: "", p_id: "", pc_id: "", pl_id: "" },
    valuecommerce: { sid: "", pid: "" },
  },
};

describe("aircons catalog and TCO calculation", () => {
  it("contains 30 products (10 each for 6, 10, and 14 tatami) with valid affiliate links", () => {
    expect(catalog.products.length).toBe(30);
    expect(catalog.products.filter((p) => p.roomSizeTatami === 6).length).toBe(10);
    expect(catalog.products.filter((p) => p.roomSizeTatami === 10).length).toBe(10);
    expect(catalog.products.filter((p) => p.roomSizeTatami === 14).length).toBe(10);

    for (const product of catalog.products) {
      expect(product.buyerInsights?.praisePoints.length).toBeGreaterThan(0);
      expect(product.buyerInsights?.regretPoints.length).toBeGreaterThan(0);
      const links = buildProductAffiliateLinks(product, testAffiliateConfig);
      expect(links.rakuten).toContain(
        "https://hb.afl.rakuten.co.jp/hgc/5b9ec8d0.c365af34.5b9ec8d1.8d42e04b/?pc="
      );
    }
  });

  it("reconciles totalCost exactly with upfront + installFee + electricity", () => {
    const target = catalog.products.find((p) => p.id === "daikin-s406atrp-w")!;
    const withInstall = calculateAirconTco(target, {
      years: 10,
      usageFactor: 1.0,
      electricityRate: 31,
      includeInstallFee: true,
      installFeeAmount: DEFAULT_INSTALL_FEE,
    });
    expect(withInstall.upfrontCost).toBe(209800);
    expect(withInstall.installCost).toBe(16500);
    expect(withInstall.totalElectricityCost).toBe(Math.round(1036 * 31 * 10));
    expect(withInstall.totalCost).toBe(
      withInstall.upfrontCost +
        withInstall.installCost +
        withInstall.totalElectricityCost
    );

    const withoutInstall = calculateAirconTco(target, {
      years: 10,
      usageFactor: 1.0,
      electricityRate: 31,
      includeInstallFee: false,
      installFeeAmount: DEFAULT_INSTALL_FEE,
    });
    expect(withoutInstall.installCost).toBe(0);
    expect(withInstall.totalCost - withoutInstall.totalCost).toBe(16500);
  });

  it("demonstrates 10-year TCO crossover for high-efficiency 14-tatami models", () => {
    const params = {
      years: 10,
      usageFactor: 1.0,
      electricityRate: 31,
      includeInstallFee: true,
      installFeeAmount: DEFAULT_INSTALL_FEE,
    };
    const ranked14 = rankAirconsByTco(catalog.products, params, {
      ...DEFAULT_AIRCON_FILTERS,
      roomSize: 14,
    });
    expect(ranked14.length).toBe(10);
    // High-efficiency ZXV4026S (1,146kWh) should beat entry GV4026S (1,544kWh) over 10 years
    const zxv = ranked14.find((r) => r.product.id === "mitsubishi-msz-zxv4026s-w")!;
    const gv = ranked14.find((r) => r.product.id === "mitsubishi-msz-gv4026s-w")!;
    expect(zxv.totalCost).toBeLessThan(gv.totalCost);

    for (let i = 1; i < ranked14.length; i++) {
      expect(ranked14[i].totalCost).toBeGreaterThanOrEqual(
        ranked14[i - 1].totalCost
      );
    }
  });

  it("filters accurately by roomSize, autoClean, and energyAchievementPct >= 100", () => {
    expect(
      filterAircons(catalog.products, { ...DEFAULT_AIRCON_FILTERS, roomSize: "all" })
        .length
    ).toBe(30);
    expect(
      filterAircons(catalog.products, {
        ...DEFAULT_AIRCON_FILTERS,
        roomSize: "all",
        requiresAutoClean: true,
      }).every((p) => p.hasAutoClean)
    ).toBe(true);
    expect(
      filterAircons(catalog.products, {
        ...DEFAULT_AIRCON_FILTERS,
        roomSize: "all",
        requiresEnergyStar100: true,
      }).length
    ).toBeGreaterThanOrEqual(4);
  });
});
