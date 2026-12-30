import type { AirconRoomSizeFilter, AirconSimulationParams } from "@/types/aircon";
import type {
  AirPurifierMode,
  AirPurifierRoomClassFilter,
  AirPurifierSimulationParams,
} from "@/types/airPurifier";
import type { EarbudsSimulationParams } from "@/types/earbuds";
import type {
  HumidifierRunMode,
  HumidifierSimulationParams,
} from "@/types/humidifier";
import type { MicrowaveSimulationParams } from "@/types/microwave";
import type { SimulationParams } from "@/types/product";
import type { VacuumSimulationParams } from "@/types/vacuum";

export type RawSearchParams = Record<string, string | string[] | undefined>;

function firstString(val: string | string[] | undefined): string | undefined {
  if (Array.isArray(val)) return val[0];
  return val;
}

function parseClampedInt(
  raw: string | undefined,
  min: number,
  max: number
): number | undefined {
  if (raw === undefined || raw === "") return undefined;
  const num = Number(raw);
  if (!Number.isFinite(num)) return undefined;
  return Math.min(max, Math.max(min, Math.round(num)));
}

function parseClampedFloat(
  raw: string | undefined,
  min: number,
  max: number,
  decimals = 1
): number | undefined {
  if (raw === undefined || raw === "") return undefined;
  const num = Number(raw);
  if (!Number.isFinite(num)) return undefined;
  const clamped = Math.min(max, Math.max(min, num));
  const factor = 10 ** decimals;
  return Math.round(clamped * factor) / factor;
}

export function appendQueryParams(
  baseUrl: string,
  entries: Record<string, string | number | undefined>
): string {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(entries)) {
    if (v !== undefined && v !== "") {
      qs.set(k, String(v));
    }
  }
  const queryStr = qs.toString();
  if (!queryStr) return baseUrl;
  const cleanBase = baseUrl.split("?")[0];
  return `${cleanBase}?${queryStr}`;
}

export function buildOgImagePath(
  category: string,
  extra?: {
    title?: string;
    cond?: string;
    top?: string;
    total?: string;
    sub?: string;
  }
): string {
  return appendQueryParams("/og", {
    category,
    title: extra?.title,
    cond: extra?.cond,
    top: extra?.top,
    total: extra?.total,
    sub: extra?.sub,
  });
}

// --- 1. Printers ---
export function buildPrinterSharePageUrl(
  baseUrl: string,
  params: SimulationParams
): string {
  return appendQueryParams(baseUrl, {
    y: params.years,
    m: params.monthlyMonoPages,
    c: params.monthlyColorPages,
    r: params.electricityRate,
  });
}

export function parsePrinterSearchParams(
  sp: RawSearchParams | undefined,
  defaults: SimulationParams
): { params: SimulationParams; hasQuery: boolean } {
  if (!sp) return { params: defaults, hasQuery: false };
  const y = parseClampedInt(firstString(sp.y), 1, 10);
  const m = parseClampedInt(firstString(sp.m), 0, 2000);
  const c = parseClampedInt(firstString(sp.c), 0, 2000);
  const r = parseClampedInt(firstString(sp.r), 10, 80);
  const hasQuery =
    y !== undefined || m !== undefined || c !== undefined || r !== undefined;
  return {
    hasQuery,
    params: {
      years: y ?? defaults.years,
      monthlyMonoPages: m ?? defaults.monthlyMonoPages,
      monthlyColorPages: c ?? defaults.monthlyColorPages,
      electricityRate: r ?? defaults.electricityRate,
    },
  };
}

// --- 2. Humidifiers ---
export function buildHumidifierSharePageUrl(
  baseUrl: string,
  params: HumidifierSimulationParams
): string {
  return appendQueryParams(baseUrl, {
    y: params.years,
    h: params.dailyHours,
    mo: params.monthsPerYear,
    md: params.runMode,
    r: params.electricityRate,
  });
}

export function parseHumidifierSearchParams(
  sp: RawSearchParams | undefined,
  defaults: HumidifierSimulationParams
): { params: HumidifierSimulationParams; hasQuery: boolean } {
  if (!sp) return { params: defaults, hasQuery: false };
  const y = parseClampedInt(firstString(sp.y), 1, 10);
  const h = parseClampedInt(firstString(sp.h), 1, 24);
  const mo = parseClampedInt(firstString(sp.mo), 1, 12);
  const rawMd = firstString(sp.md);
  const md: HumidifierRunMode | undefined =
    rawMd === "standard" || rawMd === "eco" ? rawMd : undefined;
  const r = parseClampedInt(firstString(sp.r), 10, 80);
  const hasQuery =
    y !== undefined ||
    h !== undefined ||
    mo !== undefined ||
    md !== undefined ||
    r !== undefined;
  return {
    hasQuery,
    params: {
      years: y ?? defaults.years,
      dailyHours: h ?? defaults.dailyHours,
      monthsPerYear: mo ?? defaults.monthsPerYear,
      runMode: md ?? defaults.runMode,
      electricityRate: r ?? defaults.electricityRate,
    },
  };
}

// --- 3. Microwaves ---
export function buildMicrowaveSharePageUrl(
  baseUrl: string,
  params: MicrowaveSimulationParams
): string {
  return appendQueryParams(baseUrl, {
    y: params.years,
    f: params.usageFactor.toFixed(1),
    r: params.electricityRate,
  });
}

export function parseMicrowaveSearchParams(
  sp: RawSearchParams | undefined,
  defaults: MicrowaveSimulationParams
): { params: MicrowaveSimulationParams; hasQuery: boolean } {
  if (!sp) return { params: defaults, hasQuery: false };
  const y = parseClampedInt(firstString(sp.y), 1, 15);
  const f = parseClampedFloat(firstString(sp.f), 0.3, 2.5, 1);
  const r = parseClampedInt(firstString(sp.r), 10, 80);
  const hasQuery = y !== undefined || f !== undefined || r !== undefined;
  return {
    hasQuery,
    params: {
      years: y ?? defaults.years,
      usageFactor: f ?? defaults.usageFactor,
      electricityRate: r ?? defaults.electricityRate,
    },
  };
}

// --- 4. Earbuds ---
export function buildEarbudsSharePageUrl(
  baseUrl: string,
  params: EarbudsSimulationParams
): string {
  return appendQueryParams(baseUrl, {
    y: params.years,
    h: params.dailyHours.toFixed(1),
    cl: params.cycleLife,
  });
}

export function parseEarbudsSearchParams(
  sp: RawSearchParams | undefined,
  defaults: EarbudsSimulationParams
): { params: EarbudsSimulationParams; hasQuery: boolean } {
  if (!sp) return { params: defaults, hasQuery: false };
  const y = parseClampedInt(firstString(sp.y), 1, 10);
  const h = parseClampedFloat(firstString(sp.h), 0.5, 16, 1);
  const cl = parseClampedInt(firstString(sp.cl), 200, 1000);
  const hasQuery = y !== undefined || h !== undefined || cl !== undefined;
  return {
    hasQuery,
    params: {
      years: y ?? defaults.years,
      dailyHours: h ?? defaults.dailyHours,
      cycleLife: cl ?? defaults.cycleLife,
    },
  };
}

// --- 5. Vacuums ---
export function buildVacuumSharePageUrl(
  baseUrl: string,
  params: VacuumSimulationParams
): string {
  return appendQueryParams(baseUrl, {
    y: params.years,
    min: params.minutesPerDay,
    dw: params.daysPerWeek,
    r: params.electricityRate,
  });
}

export function parseVacuumSearchParams(
  sp: RawSearchParams | undefined,
  defaults: VacuumSimulationParams
): { params: VacuumSimulationParams; hasQuery: boolean } {
  if (!sp) return { params: defaults, hasQuery: false };
  const y = parseClampedInt(firstString(sp.y), 1, 10);
  const min = parseClampedInt(firstString(sp.min), 5, 120);
  const dw = parseClampedInt(firstString(sp.dw), 1, 7);
  const r = parseClampedInt(firstString(sp.r), 10, 80);
  const hasQuery =
    y !== undefined || min !== undefined || dw !== undefined || r !== undefined;
  return {
    hasQuery,
    params: {
      years: y ?? defaults.years,
      minutesPerDay: min ?? defaults.minutesPerDay,
      daysPerWeek: dw ?? defaults.daysPerWeek,
      electricityRate: r ?? defaults.electricityRate,
    },
  };
}

// --- 6. Aircons ---
export function buildAirconSharePageUrl(
  baseUrl: string,
  params: AirconSimulationParams,
  roomSize?: AirconRoomSizeFilter
): string {
  return appendQueryParams(baseUrl, {
    y: params.years,
    f: params.usageFactor.toFixed(1),
    r: params.electricityRate,
    ins: params.includeInstallFee ? 1 : 0,
    sz: roomSize !== undefined ? String(roomSize) : undefined,
  });
}

export function parseAirconSearchParams(
  sp: RawSearchParams | undefined,
  defaults: AirconSimulationParams,
  defaultRoomSize: AirconRoomSizeFilter = 6
): {
  params: AirconSimulationParams;
  roomSize: AirconRoomSizeFilter;
  hasQuery: boolean;
} {
  if (!sp) {
    return { params: defaults, roomSize: defaultRoomSize, hasQuery: false };
  }
  const y = parseClampedInt(firstString(sp.y), 1, 15);
  const f = parseClampedFloat(firstString(sp.f), 0.3, 2.5, 1);
  const r = parseClampedInt(firstString(sp.r), 10, 80);
  const rawIns = firstString(sp.ins);
  const ins =
    rawIns === "1" ? true : rawIns === "0" ? false : undefined;
  const rawSz = firstString(sp.sz);
  let sz: AirconRoomSizeFilter | undefined;
  if (rawSz === "all") sz = "all";
  else if (rawSz === "6") sz = 6;
  else if (rawSz === "10") sz = 10;
  else if (rawSz === "14") sz = 14;

  const hasQuery =
    y !== undefined ||
    f !== undefined ||
    r !== undefined ||
    ins !== undefined ||
    sz !== undefined;
  return {
    hasQuery,
    roomSize: sz ?? defaultRoomSize,
    params: {
      years: y ?? defaults.years,
      usageFactor: f ?? defaults.usageFactor,
      electricityRate: r ?? defaults.electricityRate,
      includeInstallFee: ins ?? defaults.includeInstallFee,
      installFeeAmount: defaults.installFeeAmount,
    },
  };
}

// --- 7. Air Purifiers ---
export function buildAirPurifierSharePageUrl(
  baseUrl: string,
  params: AirPurifierSimulationParams,
  roomClass?: AirPurifierRoomClassFilter
): string {
  return appendQueryParams(baseUrl, {
    y: params.years,
    h: params.dailyHours,
    md: params.mode,
    r: params.electricityRate,
    rc: roomClass,
  });
}

export function parseAirPurifierSearchParams(
  sp: RawSearchParams | undefined,
  defaults: AirPurifierSimulationParams,
  defaultRoomClass: AirPurifierRoomClassFilter = "all"
): {
  params: AirPurifierSimulationParams;
  roomClass: AirPurifierRoomClassFilter;
  hasQuery: boolean;
} {
  if (!sp) {
    return { params: defaults, roomClass: defaultRoomClass, hasQuery: false };
  }
  const y = parseClampedInt(firstString(sp.y), 1, 10);
  const h = parseClampedInt(firstString(sp.h), 1, 24);
  const rawMd = firstString(sp.md);
  const md: AirPurifierMode | undefined =
    rawMd === "silent" || rawMd === "standard" || rawMd === "turbo"
      ? rawMd
      : undefined;
  const r = parseClampedInt(firstString(sp.r), 10, 80);
  const rawRc = firstString(sp.rc);
  const rc: AirPurifierRoomClassFilter | undefined =
    rawRc === "all" || rawRc === "compact" || rawRc === "large"
      ? rawRc
      : undefined;

  const hasQuery =
    y !== undefined ||
    h !== undefined ||
    md !== undefined ||
    r !== undefined ||
    rc !== undefined;

  return {
    hasQuery,
    roomClass: rc ?? defaultRoomClass,
    params: {
      years: y ?? defaults.years,
      dailyHours: h ?? defaults.dailyHours,
      mode: md ?? defaults.mode,
      electricityRate: r ?? defaults.electricityRate,
    },
  };
}
