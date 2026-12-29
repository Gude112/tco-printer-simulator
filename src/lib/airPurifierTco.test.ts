import { describe, expect, it } from "vitest";
import airPurifiersJson from "@/data/airPurifiers.json";
import {
  AIR_PURIFIER_PRESETS,
  calculateAirPurifierTco,
  DAYS_PER_YEAR,
  filterAirPurifiers,
  getActiveWatts,
  rankAirPurifiersByTco,
} from "@/lib/airPurifierTco";
import type { AirPurifierCatalog } from "@/types/airPurifier";

const catalog = airPurifiersJson as AirPurifierCatalog;

describe("airPurifierTco", () => {
  it("contains 10 compact (<=20 tatami) and 10 large (21+ tatami) models", () => {
    const compact = catalog.products.filter((p) => p.roomClass === "compact");
    const large = catalog.products.filter((p) => p.roomClass === "large");
    expect(compact).toHaveLength(10);
    expect(large).toHaveLength(10);
    expect(compact.every((p) => p.maxAreaTatami <= 20)).toBe(true);
    expect(large.every((p) => p.maxAreaTatami >= 21)).toBe(true);
  });

  it("calculates exact electricity, consumable, and total cost breakdown", () => {
    const sample = catalog.products.find((p) => p.id === "dyson-hp10-ww")!;
    const res = calculateAirPurifierTco(sample, {
      years: 5,
      mode: "standard",
      dailyHours: 16,
      electricityRate: 31,
    });

    const expectedElec = Math.round(
      (18 / 1000) * 16 * DAYS_PER_YEAR * 31 * 5
    );
    const expectedConsumable = 1540 * 5;
    expect(res.activeWatts).toBe(18);
    expect(res.totalElectricityCost).toBe(expectedElec);
    expect(res.totalConsumableCost).toBe(expectedConsumable);
    expect(res.totalCost).toBe(
      sample.upfrontPrice + expectedConsumable + expectedElec
    );
    expect(res.upfrontRatio + res.consumableRatio + res.electricityRatio).toBeCloseTo(
      1,
      5
    );
  });

  it("uses active wattage according to mode and handles extreme boundaries safely", () => {
    const sample = catalog.products[0];
    expect(getActiveWatts(sample, "silent")).toBe(sample.powerWattsSilent);
    expect(getActiveWatts(sample, "standard")).toBe(sample.powerWattsStandard);
    expect(getActiveWatts(sample, "turbo")).toBe(sample.powerWattsTurbo);

    const zeroRes = calculateAirPurifierTco(sample, {
      years: 0,
      mode: "silent",
      dailyHours: 0,
      electricityRate: 0,
    });
    expect(Number.isFinite(zeroRes.totalCost)).toBe(true);
    expect(zeroRes.totalElectricityCost).toBe(0);
    expect(zeroRes.totalCost).toBeGreaterThanOrEqual(sample.upfrontPrice);
  });

  it("filters by roomClass, purifierType, and longLifeFilterOnly and sorts ascending", () => {
    const compactOnly = filterAirPurifiers(catalog.products, {
      roomClass: "compact",
      purifierType: "all",
      longLifeFilterOnly: false,
    });
    expect(compactOnly).toHaveLength(10);

    const largeLongLife = filterAirPurifiers(catalog.products, {
      roomClass: "large",
      purifierType: "all",
      longLifeFilterOnly: true,
    });
    expect(largeLongLife.length).toBeGreaterThan(0);
    expect(
      largeLongLife.every(
        (p) => p.filterLifeYears === null || p.filterLifeYears >= 10
      )
    ).toBe(true);

    const ranked = rankAirPurifiersByTco(
      catalog.products,
      { years: 5, mode: "standard", dailyHours: 16, electricityRate: 31 },
      { roomClass: "large", purifierType: "all", longLifeFilterOnly: false }
    );
    expect(ranked).toHaveLength(10);
    for (let i = 1; i < ranked.length; i++) {
      expect(ranked[i].totalCost).toBeGreaterThanOrEqual(
        ranked[i - 1].totalCost
      );
    }
    expect(AIR_PURIFIER_PRESETS.length).toBe(3);
  });
});
