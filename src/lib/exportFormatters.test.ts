import { describe, expect, it } from "vitest";
import {
  buildResultCardData,
  buildResultCardFilename,
  escapeMarkdownCell,
  formatCitationText,
  formatMarkdownTable,
  truncateText,
  type ExportContext,
} from "@/lib/exportFormatters";

const SAMPLE_CONTEXT: ExportContext = {
  category: "humidifiers",
  categoryLabel: "加湿器",
  conditionSummary: "3年間 / 1日8時間×年5ヶ月（標準運転） / 電気代31円/kWh",
  years: 3,
  pageUrl: "https://tco-printer-simulator.cloud.run/humidifiers",
  sourceDate: "2026-12-28",
  items: [
    {
      brand: "Panasonic",
      name: "FE-KXY05",
      upfrontCost: 28800,
      runningCost: 1485,
      runningCostLabel: "消耗品費",
      electricityCost: 893,
      hasElectricity: true,
      totalCost: 31178,
    },
    {
      brand: "SHARP",
      name: "HV-T55 | モデル\nテスト",
      upfrontCost: 16800,
      runningCost: 4827,
      runningCostLabel: "消耗品費",
      electricityCost: 21204,
      hasElectricity: true,
      totalCost: 42831,
    },
    {
      brand: "ダイニチ",
      name: "HD-RXT525",
      upfrontCost: 24800,
      runningCost: 7128,
      runningCostLabel: "消耗品費",
      electricityCost: 18191,
      hasElectricity: true,
      totalCost: 50119,
    },
    {
      brand: "象印",
      name: "EE-DF50",
      upfrontCost: 25800,
      runningCost: 900,
      runningCostLabel: "消耗品費",
      electricityCost: 45756,
      hasElectricity: true,
      totalCost: 72456,
    },
    {
      brand: "cado",
      name: "とても長い製品名のサンプルテスト用オートクリーン加湿器 STEM 700iH",
      upfrontCost: 69300,
      runningCost: 19140,
      runningCostLabel: "消耗品費",
      electricityCost: 3348,
      hasElectricity: true,
      totalCost: 91788,
    },
  ],
};

describe("exportFormatters", () => {
  it("escapes pipe characters and newlines in Markdown cells", () => {
    expect(escapeMarkdownCell("A | B\nC")).toBe("A \\| B C");
  });

  it("truncates long strings cleanly with ellipsis", () => {
    expect(truncateText("短い名前", 10)).toBe("短い名前");
    const out = truncateText("あいうえおかきくけこさしすせそ", 8);
    expect(out.length).toBe(8);
    expect(out.endsWith("…")).toBe(true);
  });

  it("formats Markdown table with required columns, Yen amounts, escaped pipes, and source URL", () => {
    const md = formatMarkdownTable(SAMPLE_CONTEXT);
    expect(md).toContain("| 順位 | 機種名 | 本体価格 | 消耗品費 | 電気代 | 3年総額 | 最安との差 |");
    expect(md).toContain("¥31,178");
    expect(md).toContain("最安");
    expect(md).toContain("+¥11,653");
    expect(md).toContain("SHARP HV-T55 \\| モデル テスト");
    expect(md).toContain("前提条件：3年間 / 1日8時間×年5ヶ月（標準運転） / 電気代31円/kWh");
    expect(md).toContain("https://tco-printer-simulator.cloud.run/humidifiers");
  });

  it("omits electricity column in Markdown table for categories without electricity cost", () => {
    const earbudsCtx: ExportContext = {
      category: "earbuds",
      categoryLabel: "ワイヤレスイヤホン",
      conditionSummary: "4年間 / 1日3.0時間 / 電池寿命500回",
      years: 4,
      pageUrl: "https://tco-printer-simulator.cloud.run/earbuds",
      items: [
        {
          brand: "Anker",
          name: "Soundcore P40i",
          upfrontCost: 6580,
          runningCost: 0,
          runningCostLabel: "買い替え想定",
          electricityCost: 0,
          hasElectricity: false,
          totalCost: 6580,
        },
      ],
    };
    const md = formatMarkdownTable(earbudsCtx);
    expect(md).not.toContain("| 電気代 |");
    expect(md).toContain("| 順位 | 機種名 | 本体価格 | 買い替え想定 | 4年総額 | 最安との差 |");
  });

  it("formats citation text for multiple items, single item, and empty items", () => {
    const multi = formatCitationText(SAMPLE_CONTEXT);
    expect(multi).toContain("【加湿器 実質コスパ比較】");
    expect(multi).toContain("最安：Panasonic FE-KXY05（3年総額 ¥31,178）");
    expect(multi).toContain("最大差額：¥60,610");
    expect(multi).toContain("https://tco-printer-simulator.cloud.run/humidifiers");

    const single = formatCitationText({
      ...SAMPLE_CONTEXT,
      items: [SAMPLE_CONTEXT.items[0]],
    });
    expect(single).toContain("最安：Panasonic FE-KXY05");
    expect(single).not.toContain("最大差額");

    const empty = formatCitationText({ ...SAMPLE_CONTEXT, items: [] });
    expect(empty).toContain("一致する機種はありません");
    expect(empty).toContain(SAMPLE_CONTEXT.pageUrl);
  });

  it("builds result card data with maxItems cap, diff calculation, and truncated labels", () => {
    const card = buildResultCardData(
      {
        ...SAMPLE_CONTEXT,
        items: [SAMPLE_CONTEXT.items[4], ...SAMPLE_CONTEXT.items.slice(0, 4)],
      },
      { maxItems: 4, maxNameLength: 20, createdDate: "2026-12-29" }
    );

    expect(card.rows.length).toBe(4);
    expect(card.rows[0].label.length).toBeLessThanOrEqual(20);
    expect(card.rows[0].label.endsWith("…")).toBe(true);
    expect(card.createdDate).toBe("2026-12-29");
    expect(card.domainText).toBe("tco-printer-simulator.cloud.run");
    expect(card.maxDiffText).toBeTruthy();

    const normalCard = buildResultCardData(SAMPLE_CONTEXT, {
      maxItems: 4,
      createdDate: "2026-12-29",
    });
    expect(normalCard.rows.length).toBe(4);
    expect(normalCard.rows[0].diffFromBest).toBe(0);
    expect(normalCard.rows[1].diffFromBest).toBe(42831 - 31178);
    expect(normalCard.maxDiffText).toBe("最大 ¥60,610 差");
  });

  it("builds predictable PNG filenames with category and YYYYMMDD date", () => {
    const filename = buildResultCardFilename(
      "humidifiers",
      new Date(2026, 11, 29)
    );
    expect(filename).toBe("tco-humidifiers-20261229.png");
  });
});
