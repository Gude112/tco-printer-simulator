import {
  AIR_PURIFIER_MODE_LABELS,
  AIR_PURIFIER_ROOM_CLASS_LABELS,
} from "@/lib/airPurifierTco";
import { HUMIDIFIER_RUN_MODE_LABELS } from "@/lib/humidifierTco";
import {
  buildAirconSharePageUrl,
  buildAirPurifierSharePageUrl,
  buildEarbudsSharePageUrl,
  buildHumidifierSharePageUrl,
  buildMicrowaveSharePageUrl,
  buildPrinterSharePageUrl,
  buildVacuumSharePageUrl,
} from "@/lib/shareQuery";
import type { AirconRoomSizeFilter } from "@/types/aircon";
import type {
  AirPurifierRoomClassFilter,
  AirPurifierSimulationParams,
  AirPurifierTcoBreakdown,
} from "@/types/airPurifier";
import type {
  HumidifierSimulationParams,
  HumidifierTcoBreakdown,
} from "@/types/humidifier";
import type { SimulationParams, TcoBreakdown } from "@/types/product";

function formatApproxYen(amount: number): string {
  return `約${Math.round(amount).toLocaleString("ja-JP")}円`;
}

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
 * 現在の試算結果から X（旧Twitter）投稿用テキスト＆条件付きインテントURLを生成する（外部API不要・無料）。
 */
export function buildXShareText(
  params: SimulationParams,
  topBreakdown: TcoBreakdown
): string {
  const totalMonthly = params.monthlyMonoPages + params.monthlyColorPages;
  return `私の使い方（月${totalMonthly}枚・${params.years}年間）でプリンター実質総額を試算した結果、最安は「${topBreakdown.product.name}」の${formatApproxYen(topBreakdown.totalCost)}（本体＋インク代＋電気代）でした。 #家電TCO検証ラボ`;
}

export function buildXShareUrl({
  params,
  topBreakdown,
  pageUrl,
}: XShareInput): string {
  const text = buildXShareText(params, topBreakdown);
  const urlWithParams = buildPrinterSharePageUrl(pageUrl, params);
  const query = new URLSearchParams({
    text,
    url: urlWithParams,
  });
  return `https://twitter.com/intent/tweet?${query.toString()}`;
}

export function buildHumidifierXShareText(
  params: HumidifierSimulationParams,
  topBreakdown: HumidifierTcoBreakdown
): string {
  const modeLabel = HUMIDIFIER_RUN_MODE_LABELS[params.runMode];
  return `私の使い方（1日${params.dailyHours}時間×年${params.monthsPerYear}ヶ月・${params.years}年間・${modeLabel}）で加湿器実質総額を試算した結果、最安は「${topBreakdown.product.brand} ${topBreakdown.product.name}」の${formatApproxYen(topBreakdown.totalCost)}（本体＋電気代＋消耗品費）でした。 #家電TCO検証ラボ`;
}

export function buildHumidifierXShareUrl({
  params,
  topBreakdown,
  pageUrl,
}: HumidifierXShareInput): string {
  const text = buildHumidifierXShareText(params, topBreakdown);
  const urlWithParams = buildHumidifierSharePageUrl(pageUrl, params);
  const query = new URLSearchParams({
    text,
    url: urlWithParams,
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
  return `私の使い方（頻度${params.usageFactor.toFixed(1)}倍・${params.years}年間）で電子レンジ実質総額を試算した結果、最安は「${topBreakdown.product.brand} ${topBreakdown.product.name}」の${formatApproxYen(topBreakdown.totalCost)}（本体＋電気代）でした。 #家電TCO検証ラボ`;
}

export function buildMicrowaveXShareUrl({
  params,
  topBreakdown,
  pageUrl,
}: MicrowaveXShareInput): string {
  const text = buildMicrowaveXShareText(params, topBreakdown);
  const urlWithParams = buildMicrowaveSharePageUrl(pageUrl, params);
  const query = new URLSearchParams({
    text,
    url: urlWithParams,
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
  return `私の使い方（1日${params.dailyHours.toFixed(1)}時間・${params.years}年間）でワイヤレスイヤホン実質総額を試算した結果、最安は「${topBreakdown.product.brand} ${topBreakdown.product.name}」の${formatApproxYen(topBreakdown.totalCost)}（バッテリー劣化買い替え込・計${topBreakdown.unitsNeeded}台）でした。 #家電TCO検証ラボ`;
}

export function buildEarbudsXShareUrl({
  params,
  topBreakdown,
  pageUrl,
}: EarbudsXShareInput): string {
  const text = buildEarbudsXShareText(params, topBreakdown);
  const urlWithParams = buildEarbudsSharePageUrl(pageUrl, params);
  const query = new URLSearchParams({
    text,
    url: urlWithParams,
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
  return `私の使い方（1回${params.minutesPerDay}分×週${params.daysPerWeek}回・${params.years}年間）で掃除機実質総額を試算した結果、最安は「${topBreakdown.product.brand} ${topBreakdown.product.name}」の${formatApproxYen(topBreakdown.totalCost)}（本体＋消耗品費＋電気代）でした。 #家電TCO検証ラボ`;
}

export function buildVacuumXShareUrl({
  params,
  topBreakdown,
  pageUrl,
}: VacuumXShareInput): string {
  const text = buildVacuumXShareText(params, topBreakdown);
  const urlWithParams = buildVacuumSharePageUrl(pageUrl, params);
  const query = new URLSearchParams({
    text,
    url: urlWithParams,
  });
  return `https://twitter.com/intent/tweet?${query.toString()}`;
}

export interface AirconXShareInput {
  params: import("@/types/aircon").AirconSimulationParams;
  topBreakdown: import("@/types/aircon").AirconTcoBreakdown;
  pageUrl: string;
  roomSize?: AirconRoomSizeFilter;
}

export function buildAirconXShareText(
  params: AirconXShareInput["params"],
  topBreakdown: AirconXShareInput["topBreakdown"]
): string {
  return `私の使い方（${topBreakdown.product.roomSizeTatami}畳用・頻度${params.usageFactor.toFixed(1)}倍・${params.years}年間）でエアコン実質総額を試算した結果、最安は「${topBreakdown.product.brand} ${topBreakdown.product.name}」の${formatApproxYen(topBreakdown.totalCost)}（本体${params.includeInstallFee ? "＋工事費" : ""}＋電気代）でした。 #家電TCO検証ラボ`;
}

export function buildAirconXShareUrl({
  params,
  topBreakdown,
  pageUrl,
  roomSize,
}: AirconXShareInput): string {
  const text = buildAirconXShareText(params, topBreakdown);
  const urlWithParams = buildAirconSharePageUrl(pageUrl, params, roomSize);
  const query = new URLSearchParams({
    text,
    url: urlWithParams,
  });
  return `https://twitter.com/intent/tweet?${query.toString()}`;
}

export interface AirPurifierXShareInput {
  params: AirPurifierSimulationParams;
  topBreakdown: AirPurifierTcoBreakdown;
  pageUrl: string;
  roomClass?: AirPurifierRoomClassFilter;
}

export function buildAirPurifierXShareText(
  params: AirPurifierSimulationParams,
  topBreakdown: AirPurifierTcoBreakdown,
  roomClass?: AirPurifierRoomClassFilter
): string {
  const modeLabel = AIR_PURIFIER_MODE_LABELS[params.mode];
  const classPrefix =
    roomClass && roomClass !== "all"
      ? `${AIR_PURIFIER_ROOM_CLASS_LABELS[roomClass]}・`
      : "";
  return `私の使い方（${classPrefix}1日${params.dailyHours}時間・${modeLabel}・${params.years}年間）で空気清浄機実質総額を試算した結果、最安は「${topBreakdown.product.brand} ${topBreakdown.product.name}」の${formatApproxYen(topBreakdown.totalCost)}（本体＋電気代＋フィルター費）でした。 #家電TCO検証ラボ`;
}

export function buildAirPurifierXShareUrl({
  params,
  topBreakdown,
  pageUrl,
  roomClass,
}: AirPurifierXShareInput): string {
  const text = buildAirPurifierXShareText(params, topBreakdown, roomClass);
  const urlWithParams = buildAirPurifierSharePageUrl(
    pageUrl,
    params,
    roomClass
  );
  const query = new URLSearchParams({
    text,
    url: urlWithParams,
  });
  return `https://twitter.com/intent/tweet?${query.toString()}`;
}
