import { HUMIDIFIER_RUN_MODE_LABELS } from "@/lib/humidifierTco";
import { formatYen } from "@/lib/tco";
import type {
  HumidifierSimulationParams,
  HumidifierTcoBreakdown,
} from "@/types/humidifier";
import type { SimulationParams, TcoBreakdown } from "@/types/product";

export interface XShareInput {
  params: SimulationParams;
  topBreakdown: TcoBreakdown;
  pageUrl: string;
}

export interface HumidifierXShareInput {
  params: HumidifierSimulationParams;
  topBreakdown: HumidifierTcoBreakdown;
  pageUrl: string;
}

/**
 * 現在の試算結果から X（旧Twitter）投稿用インテントURLを生成する（外部API不要・無料）。
 */
export function buildXShareText(
  params: SimulationParams,
  topBreakdown: TcoBreakdown
): string {
  const totalMonthly = params.monthlyMonoPages + params.monthlyColorPages;
  return [
    "【プリンター実質コスパ試算】",
    `条件：${params.years}年間・月${totalMonthly}枚（モノクロ${params.monthlyMonoPages} / カラー${params.monthlyColorPages}）`,
    `最安は ${topBreakdown.product.brand} ${topBreakdown.product.name} で実質総額 ${formatYen(topBreakdown.totalCost)}（本体＋インク代＋電気代）でした！`,
    "#プリンター選び #TCO試算",
  ].join("\n");
}

export function buildXShareUrl({
  params,
  topBreakdown,
  pageUrl,
}: XShareInput): string {
  const text = buildXShareText(params, topBreakdown);
  const query = new URLSearchParams({
    text,
    url: pageUrl,
  });
  return `https://twitter.com/intent/tweet?${query.toString()}`;
}

export function buildHumidifierXShareText(
  params: HumidifierSimulationParams,
  topBreakdown: HumidifierTcoBreakdown
): string {
  const modeLabel = HUMIDIFIER_RUN_MODE_LABELS[params.runMode];
  return [
    "【加湿器 実質コスパ試算】",
    `条件：${params.years}年間・1日${params.dailyHours}時間×年${params.monthsPerYear}ヶ月（${modeLabel}）`,
    `最安は ${topBreakdown.product.brand} ${topBreakdown.product.name} で実質総額 ${formatYen(topBreakdown.totalCost)}（本体＋消耗品費＋電気代）でした！`,
    "#加湿器選び #TCO試算",
  ].join("\n");
}

export function buildHumidifierXShareUrl({
  params,
  topBreakdown,
  pageUrl,
}: HumidifierXShareInput): string {
  const text = buildHumidifierXShareText(params, topBreakdown);
  const query = new URLSearchParams({
    text,
    url: pageUrl,
  });
  return `https://twitter.com/intent/tweet?${query.toString()}`;
}

export interface MicrowaveXShareInput {
  params: import("@/types/microwave").MicrowaveSimulationParams;
  topBreakdown: import("@/types/microwave").MicrowaveTcoBreakdown;
  pageUrl: string;
}

export function buildMicrowaveXShareText(
  params: MicrowaveXShareInput["params"],
  topBreakdown: MicrowaveXShareInput["topBreakdown"]
): string {
  return [
    "【電子レンジ 実質コスパ試算】",
    `条件：${params.years}年間・使用頻度係数 ${params.usageFactor.toFixed(1)}倍`,
    `最安は ${topBreakdown.product.brand} ${topBreakdown.product.name} で実質総額 ${formatYen(topBreakdown.totalCost)}（本体＋電気代）でした！`,
    "#電子レンジ選び #TCO試算",
  ].join("\n");
}

export function buildMicrowaveXShareUrl({
  params,
  topBreakdown,
  pageUrl,
}: MicrowaveXShareInput): string {
  const text = buildMicrowaveXShareText(params, topBreakdown);
  const query = new URLSearchParams({
    text,
    url: pageUrl,
  });
  return `https://twitter.com/intent/tweet?${query.toString()}`;
}

export interface EarbudsXShareInput {
  params: import("@/types/earbuds").EarbudsSimulationParams;
  topBreakdown: import("@/types/earbuds").EarbudsTcoBreakdown;
  pageUrl: string;
}

export function buildEarbudsXShareText(
  params: EarbudsXShareInput["params"],
  topBreakdown: EarbudsXShareInput["topBreakdown"]
): string {
  return [
    "【ワイヤレスイヤホン 実質コスパ試算】",
    `条件：${params.years}年間・1日${params.dailyHours.toFixed(1)}時間・電池寿命${params.cycleLife}回`,
    `最安は ${topBreakdown.product.brand} ${topBreakdown.product.name} で実質総額 ${formatYen(topBreakdown.totalCost)}（買い替え込・計${topBreakdown.unitsNeeded}台）でした！`,
    "#ワイヤレスイヤホン #TCO試算",
  ].join("\n");
}

export function buildEarbudsXShareUrl({
  params,
  topBreakdown,
  pageUrl,
}: EarbudsXShareInput): string {
  const text = buildEarbudsXShareText(params, topBreakdown);
  const query = new URLSearchParams({
    text,
    url: pageUrl,
  });
  return `https://twitter.com/intent/tweet?${query.toString()}`;
}

export interface VacuumXShareInput {
  params: import("@/types/vacuum").VacuumSimulationParams;
  topBreakdown: import("@/types/vacuum").VacuumTcoBreakdown;
  pageUrl: string;
}

export function buildVacuumXShareText(
  params: VacuumXShareInput["params"],
  topBreakdown: VacuumXShareInput["topBreakdown"]
): string {
  return [
    "【コードレス掃除機 実質コスパ試算】",
    `条件：${params.years}年間・1回${params.minutesPerDay}分×週${params.daysPerWeek}回・${params.electricityRate}円/kWh`,
    `最安は ${topBreakdown.product.brand} ${topBreakdown.product.name} で実質総額 ${formatYen(topBreakdown.totalCost)}（本体＋消耗品費＋電気代）でした！`,
    "#コードレス掃除機 #TCO試算",
  ].join("\n");
}

export function buildVacuumXShareUrl({
  params,
  topBreakdown,
  pageUrl,
}: VacuumXShareInput): string {
  const text = buildVacuumXShareText(params, topBreakdown);
  const query = new URLSearchParams({
    text,
    url: pageUrl,
  });
  return `https://twitter.com/intent/tweet?${query.toString()}`;
}

export interface AirconXShareInput {
  params: import("@/types/aircon").AirconSimulationParams;
  topBreakdown: import("@/types/aircon").AirconTcoBreakdown;
  pageUrl: string;
}

export function buildAirconXShareText(
  params: AirconXShareInput["params"],
  topBreakdown: AirconXShareInput["topBreakdown"]
): string {
  return [
    "【エアコン 実質コスパ試算】",
    `条件：${topBreakdown.product.roomSizeTatami}畳用・${params.years}年間・頻度${params.usageFactor.toFixed(1)}倍・${params.electricityRate}円/kWh`,
    `最安は ${topBreakdown.product.brand} ${topBreakdown.product.name} で実質総額 ${formatYen(topBreakdown.totalCost)}（本体${params.includeInstallFee ? "＋工事費" : ""}＋電気代）でした！`,
    "#エアコン選び #TCO試算",
  ].join("\n");
}

export function buildAirconXShareUrl({
  params,
  topBreakdown,
  pageUrl,
}: AirconXShareInput): string {
  const text = buildAirconXShareText(params, topBreakdown);
  const query = new URLSearchParams({
    text,
    url: pageUrl,
  });
  return `https://twitter.com/intent/tweet?${query.toString()}`;
}
