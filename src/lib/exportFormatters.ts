import type { AnalyticsCategory } from "@/lib/analytics";
import { formatYen } from "@/lib/tco";

export interface ExportItem {
  brand: string;
  name: string;
  upfrontCost: number;
  runningCost: number;
  runningCostLabel: string;
  electricityCost: number;
  hasElectricity: boolean;
  totalCost: number;
}

export interface ExportContext {
  category: AnalyticsCategory;
  categoryLabel: string;
  conditionSummary: string;
  years: number;
  pageUrl: string;
  sourceDate?: string;
  items: ExportItem[];
  maxMarkdownRows?: number;
}

export interface ResultCardRow {
  rank: number;
  label: string;
  upfrontCost: number;
  runningAndElecCost: number;
  totalCost: number;
  diffFromBest: number;
  barRatio: number;
  upfrontShare: number;
}

export interface ResultCardData {
  category: AnalyticsCategory;
  categoryLabel: string;
  siteName: string;
  domainText: string;
  createdDate: string;
  conditionSummary: string;
  highlightHeadline: string;
  highlightSubline: string;
  topModelLabel: string;
  topModelTotalText: string;
  maxDiffText: string | null;
  runningLabel: string;
  rows: ResultCardRow[];
}

export function escapeMarkdownCell(value: string): string {
  return value.replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
}

export function truncateText(value: string, maxLength: number): string {
  const clean = value.replace(/\s+/g, " ").trim();
  if (maxLength <= 1) return clean.slice(0, Math.max(0, maxLength));
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength - 1)}…`;
}

export function formatMarkdownTable(ctx: ExportContext): string {
  const limit = ctx.maxMarkdownRows ?? 10;
  const targetItems = ctx.items.slice(0, Math.max(0, limit));
  if (targetItems.length === 0) {
    return [
      `【${ctx.categoryLabel} 比較結果】`,
      "該当する機種データがありません。",
      `出典：[家電TCO検証ラボ](${ctx.pageUrl})`,
    ].join("\n");
  }

  const bestTotal = targetItems[0].totalCost;
  const includeElec = targetItems.some((item) => item.hasElectricity);
  const runningLabel = escapeMarkdownCell(
    targetItems[0].runningCostLabel || "維持費"
  );

  const headerCells = includeElec
    ? [
        "順位",
        "機種名",
        "本体価格",
        runningLabel,
        "電気代",
        `${ctx.years}年総額`,
        "最安との差",
      ]
    : [
        "順位",
        "機種名",
        "本体価格",
        runningLabel,
        `${ctx.years}年総額`,
        "最安との差",
      ];

  const alignCells = includeElec
    ? ["---:", "---", "---:", "---:", "---:", "---:", "---:"]
    : ["---:", "---", "---:", "---:", "---:", "---:"];

  const bodyLines = targetItems.map((item, idx) => {
    const modelName = escapeMarkdownCell(`${item.brand} ${item.name}`);
    const diff = item.totalCost - bestTotal;
    const diffText = diff === 0 ? "最安" : `+${formatYen(diff)}`;
    const cells = includeElec
      ? [
          `${idx + 1}位`,
          modelName,
          formatYen(item.upfrontCost),
          formatYen(item.runningCost),
          formatYen(item.electricityCost),
          formatYen(item.totalCost),
          diffText,
        ]
      : [
          `${idx + 1}位`,
          modelName,
          formatYen(item.upfrontCost),
          formatYen(item.runningCost),
          formatYen(item.totalCost),
          diffText,
        ];
    return `| ${cells.join(" | ")} |`;
  });

  return [
    `| ${headerCells.join(" | ")} |`,
    `| ${alignCells.join(" | ")} |`,
    ...bodyLines,
    "",
    `- 前提条件：${ctx.conditionSummary}`,
    `- 出典：[家電TCO検証ラボ（${ctx.categoryLabel}）](${ctx.pageUrl})`,
  ].join("\n");
}

export function formatCitationText(ctx: ExportContext): string {
  if (ctx.items.length === 0) {
    return [
      `【${ctx.categoryLabel} 実質コスパ比較】`,
      `条件：${ctx.conditionSummary}`,
      "現在の絞り込み条件に一致する機種はありません。",
      `出典：家電TCO検証ラボ ${ctx.pageUrl}`,
    ].join("\n");
  }

  const best = ctx.items[0];
  const bestLabel = `${best.brand} ${best.name}`;
  const lines = [
    `【${ctx.categoryLabel} 実質コスパ比較】`,
    `条件：${ctx.conditionSummary}`,
    `最安：${bestLabel}（${ctx.years}年総額 ${formatYen(best.totalCost)}）`,
  ];

  if (ctx.items.length >= 2) {
    const worst = ctx.items[ctx.items.length - 1];
    const maxDiff = worst.totalCost - best.totalCost;
    lines.push(
      `比較対象（${ctx.items.length}機種）内の最大差額：${formatYen(maxDiff)}`
    );
  }

  lines.push(`出典：家電TCO検証ラボ ${ctx.pageUrl}`);
  return lines.join("\n");
}

export function buildResultCardData(
  ctx: ExportContext,
  options?: { maxItems?: number; maxNameLength?: number; createdDate?: string }
): ResultCardData {
  const maxItems = options?.maxItems ?? 4;
  const maxNameLength = options?.maxNameLength ?? 28;
  const createdDate =
    options?.createdDate ??
    ctx.sourceDate ??
    new Date().toISOString().slice(0, 10);

  const selected = ctx.items.slice(0, Math.max(0, maxItems));
  const bestTotal = selected.length > 0 ? selected[0].totalCost : 0;
  const maxSelectedTotal =
    selected.length > 0 ? Math.max(...selected.map((i) => i.totalCost)) : 1;
  const overallMaxTotal =
    ctx.items.length > 0
      ? Math.max(...ctx.items.map((i) => i.totalCost))
      : bestTotal;
  const maxDiff = Math.max(0, overallMaxTotal - bestTotal);

  const domainText = (() => {
    try {
      return new URL(ctx.pageUrl).host;
    } catch {
      return "tco-printer-simulator.cloud.run";
    }
  })();

  const top = selected[0];
  const hasElec = selected.some((i) => i.hasElectricity);
  const runningLabel = top
    ? hasElec
      ? `${top.runningCostLabel}＋電気代`
      : top.runningCostLabel
    : "維持費";

  const rows: ResultCardRow[] = selected.map((item, idx) => {
    const runningAndElecCost =
      item.runningCost + (item.hasElectricity ? item.electricityCost : 0);
    const safeTotal = item.totalCost > 0 ? item.totalCost : 1;
    return {
      rank: idx + 1,
      label: truncateText(`${item.brand} ${item.name}`, maxNameLength),
      upfrontCost: item.upfrontCost,
      runningAndElecCost,
      totalCost: item.totalCost,
      diffFromBest: Math.max(0, item.totalCost - bestTotal),
      barRatio: maxSelectedTotal > 0 ? item.totalCost / maxSelectedTotal : 0,
      upfrontShare: Math.min(1, Math.max(0, item.upfrontCost / safeTotal)),
    };
  });

  return {
    category: ctx.category,
    categoryLabel: ctx.categoryLabel,
    siteName: "家電TCO検証ラボ",
    domainText,
    createdDate,
    conditionSummary: truncateText(ctx.conditionSummary, 64),
    highlightHeadline: top
      ? `${ctx.years}年間の最安は「${truncateText(`${top.brand} ${top.name}`, 24)}」`
      : "条件に一致する機種なし",
    highlightSubline: top
      ? `本体価格＋維持費の実質総額を比較（全${ctx.items.length}機種中）`
      : "絞り込み条件を調整してください",
    topModelLabel: top ? truncateText(`${top.brand} ${top.name}`, 30) : "-",
    topModelTotalText: top ? formatYen(top.totalCost) : "-",
    maxDiffText: ctx.items.length >= 2 ? `最大 ${formatYen(maxDiff)} 差` : null,
    runningLabel,
    rows,
  };
}

export function buildResultCardFilename(
  category: AnalyticsCategory,
  date: Date = new Date()
): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `tco-${category}-${y}${m}${d}.png`;
}
