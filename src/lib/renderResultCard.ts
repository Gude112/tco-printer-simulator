import type { ResultCardData } from "@/lib/exportFormatters";
import { formatYen } from "@/lib/tco";

const CARD_WIDTH = 1200;
const CARD_HEIGHT = 630;
const FONT_FAMILY =
  '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic UI", "Yu Gothic", "Noto Sans JP", "Meiryo", system-ui, -apple-system, sans-serif';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let current = text;
  while (current.length > 1 && ctx.measureText(`${current}…`).width > maxWidth) {
    current = current.slice(0, -1);
  }
  return `${current}…`;
}

/**
 * 1200×630px（OGP / X / LINE最適サイズ）の結果カードPNGをHTML5 Canvasで描画する。
 * サーバーサイド画像ライブラリや新規npmパッケージに依存せず、ブラウザ内で完結する。
 */
export function renderResultCardCanvas(
  data: ResultCardData
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context is not available");
  }

  // 1. Background gradient (Deep Navy matching globals.css)
  const bgGrad = ctx.createLinearGradient(0, 0, CARD_WIDTH, CARD_HEIGHT);
  bgGrad.addColorStop(0, "#0b1120");
  bgGrad.addColorStop(0.55, "#111b31");
  bgGrad.addColorStop(1, "#0d1629");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // Subtle top glow
  const glow = ctx.createRadialGradient(340, 0, 20, 340, 0, 560);
  glow.addColorStop(0, "rgba(47, 111, 237, 0.24)");
  glow.addColorStop(1, "rgba(47, 111, 237, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CARD_WIDTH, 320);

  // Outer card frame
  drawRoundedRect(ctx, 28, 28, CARD_WIDTH - 56, CARD_HEIGHT - 56, 24);
  ctx.fillStyle = "rgba(18, 28, 48, 0.94)";
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(59, 130, 246, 0.35)";
  ctx.stroke();

  // 2. Header row: Brand dot + name + category pill
  ctx.beginPath();
  ctx.arc(68, 72, 7, 0, Math.PI * 2);
  ctx.fillStyle = "#3b82f6";
  ctx.fill();

  ctx.font = `700 22px ${FONT_FAMILY}`;
  ctx.fillStyle = "#cbd5e1";
  ctx.textBaseline = "middle";
  ctx.fillText(data.siteName, 86, 72);

  // Category badge on right
  ctx.font = `700 20px ${FONT_FAMILY}`;
  const badgeText = data.categoryLabel;
  const badgeW = Math.min(280, ctx.measureText(badgeText).width + 36);
  const badgeX = CARD_WIDTH - 64 - badgeW;
  drawRoundedRect(ctx, badgeX, 52, badgeW, 40, 20);
  ctx.fillStyle = "rgba(47, 111, 237, 0.2)";
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(59, 130, 246, 0.55)";
  ctx.stroke();
  ctx.fillStyle = "#7db4ff";
  ctx.textAlign = "center";
  ctx.fillText(fitText(ctx, badgeText, badgeW - 24), badgeX + badgeW / 2, 72);
  ctx.textAlign = "left";

  // 3. Highlight Headline + Max Diff badge
  ctx.font = `800 34px ${FONT_FAMILY}`;
  ctx.fillStyle = "#f1f5f9";
  const headlineMaxW = data.maxDiffText ? 760 : CARD_WIDTH - 128;
  ctx.fillText(fitText(ctx, data.highlightHeadline, headlineMaxW), 60, 128);

  ctx.font = `500 20px ${FONT_FAMILY}`;
  ctx.fillStyle = "#94a3b8";
  ctx.fillText(fitText(ctx, data.highlightSubline, 760), 60, 166);

  if (data.maxDiffText) {
    drawRoundedRect(ctx, CARD_WIDTH - 340, 108, 276, 68, 16);
    ctx.fillStyle = "rgba(234, 179, 68, 0.14)";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(234, 179, 68, 0.55)";
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.font = `600 15px ${FONT_FAMILY}`;
    ctx.fillStyle = "#f5cc76";
    ctx.fillText("比較対象内の最大差額", CARD_WIDTH - 202, 129);
    ctx.font = `800 26px ${FONT_FAMILY}`;
    ctx.fillStyle = "#eab344";
    ctx.fillText(fitText(ctx, data.maxDiffText, 248), CARD_WIDTH - 202, 157);
    ctx.textAlign = "left";
  }

  // Divider
  ctx.strokeStyle = "rgba(56, 75, 107, 0.5)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(60, 198);
  ctx.lineTo(CARD_WIDTH - 60, 198);
  ctx.stroke();

  // Legend
  ctx.font = `600 16px ${FONT_FAMILY}`;
  ctx.fillStyle = "#94a3b8";
  ctx.fillText("実質総額の比較（上位モデル）", 60, 224);

  const legendRight = CARD_WIDTH - 60;
  ctx.textAlign = "right";
  ctx.fillStyle = "#cbd5e1";
  ctx.fillText(fitText(ctx, data.runningLabel, 240), legendRight, 224);
  const runLabelW = Math.min(240, ctx.measureText(data.runningLabel).width);
  drawRoundedRect(ctx, legendRight - runLabelW - 22, 217, 14, 14, 4);
  ctx.fillStyle = "#d99826";
  ctx.fill();

  const upfrontX = legendRight - runLabelW - 44;
  ctx.fillStyle = "#cbd5e1";
  ctx.fillText("本体価格", upfrontX, 224);
  const upLabelW = ctx.measureText("本体価格").width;
  drawRoundedRect(ctx, upfrontX - upLabelW - 22, 217, 14, 14, 4);
  ctx.fillStyle = "#3878e8";
  ctx.fill();
  ctx.textAlign = "left";

  // 4. Ranked bars (up to 4 rows)
  const startY = 250;
  const rowStep = 66;
  const labelColW = 360;
  const barStartX = 60 + labelColW + 18;
  const barMaxW = 470;
  const valueX = barStartX + barMaxW + 20;

  if (data.rows.length === 0) {
    ctx.font = `600 22px ${FONT_FAMILY}`;
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("該当する機種データがありません。", 60, startY + 80);
  } else {
    data.rows.forEach((row, idx) => {
      const y = startY + idx * rowStep;
      const centerY = y + 24;

      // Rank pill
      drawRoundedRect(ctx, 60, y + 7, 46, 34, 17);
      ctx.fillStyle = idx === 0 ? "#eab344" : "#18243b";
      ctx.fill();
      if (idx !== 0) {
        ctx.strokeStyle = "#384b6b";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.textAlign = "center";
      ctx.font = `800 18px ${FONT_FAMILY}`;
      ctx.fillStyle = idx === 0 ? "#0f172a" : "#cbd5e1";
      ctx.fillText(`${row.rank}`, 83, centerY);
      ctx.textAlign = "left";

      // Model name
      ctx.font = idx === 0 ? `700 20px ${FONT_FAMILY}` : `600 19px ${FONT_FAMILY}`;
      ctx.fillStyle = idx === 0 ? "#f1f5f9" : "#cbd5e1";
      ctx.fillText(fitText(ctx, row.label, labelColW - 56), 118, centerY);

      // Bar track
      drawRoundedRect(ctx, barStartX, y + 9, barMaxW, 30, 10);
      ctx.fillStyle = "#0c1322";
      ctx.fill();

      // Bar fill (stacked upfront + running/elec)
      const totalBarW = Math.max(24, Math.round(barMaxW * row.barRatio));
      const upfrontW = Math.max(8, Math.round(totalBarW * row.upfrontShare));
      const runningW = Math.max(0, totalBarW - upfrontW);

      ctx.save();
      drawRoundedRect(ctx, barStartX, y + 9, totalBarW, 30, 10);
      ctx.clip();

      ctx.fillStyle = "#3878e8";
      ctx.fillRect(barStartX, y + 9, upfrontW, 30);

      if (runningW > 0) {
        ctx.fillStyle = "#d99826";
        ctx.fillRect(barStartX + upfrontW, y + 9, runningW, 30);
      }
      ctx.restore();

      // Total cost + diff
      ctx.textAlign = "right";
      ctx.font = `800 23px ${FONT_FAMILY}`;
      ctx.fillStyle = idx === 0 ? "#f5cc76" : "#f1f5f9";
      ctx.fillText(formatYen(row.totalCost), CARD_WIDTH - 60, y + 19);

      ctx.font = `600 14px ${FONT_FAMILY}`;
      ctx.fillStyle = idx === 0 ? "#4adeb2" : "#94a3b8";
      const diffText =
        idx === 0 ? "条件内で最安" : `+${formatYen(row.diffFromBest)}`;
      ctx.fillText(diffText, CARD_WIDTH - 60, y + 40);
      ctx.textAlign = "left";

      // unused var guard
      void valueX;
    });
  }

  // 5. Footer bar: assumptions + source domain + created date
  ctx.strokeStyle = "rgba(56, 75, 107, 0.45)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(60, 526);
  ctx.lineTo(CARD_WIDTH - 60, 526);
  ctx.stroke();

  ctx.font = `500 16px ${FONT_FAMILY}`;
  ctx.fillStyle = "#94a3b8";
  ctx.fillText(
    fitText(ctx, `条件：${data.conditionSummary}`, CARD_WIDTH - 120),
    60,
    552
  );

  ctx.font = `600 17px ${FONT_FAMILY}`;
  ctx.fillStyle = "#7db4ff";
  ctx.fillText(data.domainText, 60, 580);

  ctx.textAlign = "right";
  ctx.font = `500 16px ${FONT_FAMILY}`;
  ctx.fillStyle = "#94a3b8";
  ctx.fillText(
    `参考試算（${data.createdDate}作成）・報酬による順位操作なし`,
    CARD_WIDTH - 60,
    580
  );
  ctx.textAlign = "left";

  return canvas;
}

export async function renderResultCardBlob(
  data: ResultCardData
): Promise<Blob> {
  const canvas = renderResultCardCanvas(data);
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error("PNG画像の生成に失敗しました"));
      }
    }, "image/png");
  });
}
