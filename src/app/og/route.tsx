import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface OgCategoryMeta {
  badge: string;
  headline: string;
  subtitle: string;
  pills: string[];
}

const OG_CATEGORIES: Record<string, OgCategoryMeta> = {
  printers: {
    badge: "プリンター複合機",
    headline: "プリンター実質コスト（TCO）比較",
    subtitle: "本体価格だけでなくインク代・電気代まで含めた実質総額を自動試算",
    pills: ["本体参考価格", "純正インク代", "待機含む電気代"],
  },
  humidifiers: {
    badge: "加湿器",
    headline: "加湿器の実質コスト（TCO）比較",
    subtitle: "スチーム・ハイブリッド・気化・超音波の電気代＋消耗品費を合算比較",
    pills: ["本体参考価格", "運転電気代", "フィルター・洗浄費"],
  },
  microwaves: {
    badge: "電子レンジ・オーブンレンジ",
    headline: "電子レンジ実質コスト（TCO）比較",
    subtitle: "単機能からスチームオーブンまで年間消費電力量ベースの長期総額を比較",
    pills: ["本体参考価格", "年間消費電力量", "使用頻度係数"],
  },
  earbuds: {
    badge: "ワイヤレスイヤホン",
    headline: "ワイヤレスイヤホン実質コスト（TCO）比較",
    subtitle: "バッテリー劣化による買い替え想定台数まで含めた実質総額を自動試算",
    pills: ["本体参考価格", "充電サイクル寿命", "買い替え想定費"],
  },
  vacuums: {
    badge: "掃除機",
    headline: "掃除機の実質コスト（TCO）比較",
    subtitle: "コードレス・紙パック・サイクロンの消耗品費と維持費まで合算比較",
    pills: ["本体参考価格", "紙パック・消耗品", "充電電気代"],
  },
  aircons: {
    badge: "エアコン",
    headline: "エアコン実質コスト（TCO）比較",
    subtitle: "6畳・10畳・14畳の省エネ上位機と標準機を10年分の冷暖房電気代で検証",
    pills: ["本体参考価格", "標準取付工事費", "JIS期間電気代"],
  },
  "air-purifiers": {
    badge: "空気清浄機",
    headline: "空気清浄機の実質コスト（TCO）比較",
    subtitle: "〜20畳・21畳〜の人気モデルを24時間電気代＋フィルター交換費で比較",
    pills: ["本体参考価格", "24時間電気代", "フィルター交換費"],
  },
  diagnosis: {
    badge: "30秒かんたん診断",
    headline: "家電TCOかんたん診断",
    subtitle: "今の家電の隠れコストと買い替え損益分岐点（回収予定年月）を診断",
    pills: ["隠れコスト可視化", "逆転カレンダー", "延命判定あり"],
  },
  compare: {
    badge: "条件別コスト比較",
    headline: "家電トータルコスト条件別比較",
    subtitle: "メーカー公開スペックから算出したテーマ別の実質総額・損益分岐点",
    pills: ["公開スペック基準", "中立評価", "シミュレーター連動"],
  },
};

function clampText(raw: string | null, maxLen: number): string {
  if (!raw) return "";
  const cleaned = raw.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1)}…`;
}

async function loadJapaneseFont(text: string): Promise<ArrayBuffer | null> {
  try {
    const uniqueChars = Array.from(new Set(text)).join("").slice(0, 260);
    const cssUrl = `https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@700&text=${encodeURIComponent(
      uniqueChars
    )}`;
    const cssRes = await fetch(cssUrl, {
      headers: {
        // Request TTF format supported directly by Satori
        "User-Agent":
          "Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; de-at) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1",
      },
      signal: AbortSignal.timeout(3000),
    });
    if (!cssRes.ok) return null;
    const css = await cssRes.text();
    const match = css.match(
      /src:\s*url\((https:\/\/[^)]+\.(?:ttf|otf|woff))\)\s*format/i
    );
    if (!match?.[1]) return null;
    const fontRes = await fetch(match[1], {
      signal: AbortSignal.timeout(3000),
    });
    if (!fontRes.ok) return null;
    return await fontRes.arrayBuffer();
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const categoryKey = searchParams.get("category") ?? "printers";
  const meta = OG_CATEGORIES[categoryKey] ?? OG_CATEGORIES.printers;

  const customTitle = clampText(searchParams.get("title"), 44);
  const condText = clampText(searchParams.get("cond"), 64);
  const topModel = clampText(searchParams.get("top"), 38);
  const totalText = clampText(searchParams.get("total"), 24);
  const subText = clampText(searchParams.get("sub"), 48);

  const isSharedResult = Boolean(topModel && totalText);

  const allText = [
    "家電TCO検証ラボ",
    meta.badge,
    customTitle || meta.headline,
    meta.subtitle,
    ...meta.pills,
    "試算条件の最安モデル",
    "実質総額（目安）",
    condText,
    topModel,
    totalText,
    subText,
    "tco-printer-simulator.cloud.run",
  ].join("");

  const fontData = await loadJapaneseFont(allText);

  const response = new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "52px 60px",
          background:
            "linear-gradient(135deg, #0b1120 0%, #111c33 55%, #162440 100%)",
          color: "#f8fafc",
          fontFamily: fontData ? "NotoSansJP, sans-serif" : "sans-serif",
        }}
      >
        {/* Top Row: Brand & Category Badge */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "16px",
                height: "16px",
                borderRadius: "9999px",
                background: "#3b82f6",
              }}
            />
            <span
              style={{
                fontSize: "26px",
                fontWeight: 700,
                color: "#cbd5e1",
                letterSpacing: "0.02em",
              }}
            >
              家電TCO検証ラボ
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 24px",
              borderRadius: "9999px",
              border: "2px solid rgba(59, 130, 246, 0.55)",
              background: "rgba(37, 99, 235, 0.22)",
              color: "#93c5fd",
              fontSize: "24px",
              fontWeight: 700,
            }}
          >
            {meta.badge}
          </div>
        </div>

        {/* Center Content */}
        {isSharedResult ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              padding: "34px 40px",
              borderRadius: "24px",
              border: "2px solid rgba(148, 163, 184, 0.24)",
              background: "rgba(15, 23, 42, 0.72)",
            }}
          >
            {condText ? (
              <div
                style={{
                  fontSize: "22px",
                  color: "#93c5fd",
                  fontWeight: 700,
                }}
              >
                {condText}
              </div>
            ) : null}

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "8px",
              }}
            >
              <div style={{ fontSize: "22px", color: "#94a3b8" }}>
                試算条件の最安モデル
              </div>
              <div
                style={{
                  fontSize: "42px",
                  fontWeight: 700,
                  color: "#ffffff",
                  lineHeight: 1.25,
                }}
              >
                {topModel}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: "20px",
                marginTop: "6px",
              }}
            >
              <span
                style={{
                  fontSize: "62px",
                  fontWeight: 700,
                  color: "#fbbf24",
                  lineHeight: 1.1,
                }}
              >
                {totalText}
              </span>
              {subText ? (
                <span style={{ fontSize: "24px", color: "#cbd5e1" }}>
                  {subText}
                </span>
              ) : null}
            </div>
          </div>
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "24px",
            }}
          >
            <div
              style={{
                fontSize: "52px",
                fontWeight: 700,
                color: "#ffffff",
                lineHeight: 1.25,
              }}
            >
              {customTitle || meta.headline}
            </div>
            <div
              style={{
                fontSize: "26px",
                color: "#cbd5e1",
                lineHeight: 1.45,
              }}
            >
              {meta.subtitle}
            </div>
            <div style={{ display: "flex", gap: "14px", marginTop: "6px" }}>
              {meta.pills.map((pill) => (
                <div
                  key={pill}
                  style={{
                    display: "flex",
                    padding: "10px 22px",
                    borderRadius: "12px",
                    border: "1px solid rgba(148, 163, 184, 0.3)",
                    background: "rgba(30, 41, 59, 0.85)",
                    color: "#e2e8f0",
                    fontSize: "21px",
                    fontWeight: 700,
                  }}
                >
                  {pill}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(148, 163, 184, 0.22)",
            paddingTop: "20px",
            fontSize: "22px",
            color: "#94a3b8",
          }}
        >
          <span>本体価格＋維持費のトータルコストを透明な計算式で検証</span>
          <span style={{ color: "#60a5fa", fontWeight: 700 }}>
            tco-printer-simulator.cloud.run
          </span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      ...(fontData
        ? {
            fonts: [
              {
                name: "NotoSansJP",
                data: fontData,
                style: "normal",
                weight: 700,
              },
            ],
          }
        : {}),
    }
  );

  response.headers.set(
    "Cache-Control",
    "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800"
  );
  return response;
}
