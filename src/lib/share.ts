import { formatYen } from "@/lib/tco";
import type { SimulationParams, TcoBreakdown } from "@/types/product";

export interface XShareInput {
  params: SimulationParams;
  topBreakdown: TcoBreakdown;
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
