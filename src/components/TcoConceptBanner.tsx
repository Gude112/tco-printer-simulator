import type { SimulatorCategory } from "@/components/Header";

interface TcoConceptBannerProps {
  category: SimulatorCategory;
  years: number;
}

interface ConceptCopy {
  upfrontLabel: string;
  runningLabel: (years: number) => string;
}

const CONCEPT_COPY: Record<SimulatorCategory, ConceptCopy> = {
  printers: {
    upfrontLabel: "本体価格",
    runningLabel: (y) => `インク代＋電気代（${y}年分）`,
  },
  humidifiers: {
    upfrontLabel: "本体価格",
    runningLabel: (y) => `消耗品・フィルター＋電気代（${y}年分）`,
  },
  microwaves: {
    upfrontLabel: "本体価格",
    runningLabel: (y) => `電気代（${y}年分）`,
  },
  earbuds: {
    upfrontLabel: "1台目本体",
    runningLabel: (y) => `劣化による買い替え想定（${y}年分）`,
  },
  vacuums: {
    upfrontLabel: "本体価格",
    runningLabel: (y) => `消耗品・フィルター＋電気代（${y}年分）`,
  },
  aircons: {
    upfrontLabel: "本体価格＋工事費",
    runningLabel: (y) => `${y}年電気代`,
  },
  "air-purifiers": {
    upfrontLabel: "本体価格",
    runningLabel: (y) => `消耗品・フィルター＋電気代（${y}年分）`,
  },
};

/**
 * 冒頭の「3秒でわかる！実質総額（TCO）とは？」軽量インラインSVG図解バナー。
 * スマホ幅でも1〜2行のコンパクトな高さに収め、ファーストビューのランキング1位を邪魔しない。
 */
export function TcoConceptBanner({ category, years }: TcoConceptBannerProps) {
  const copy = CONCEPT_COPY[category];

  return (
    <div
      aria-label="実質総額（TCO）の計算イメージ"
      className="rounded-xl border border-line-subtle bg-surface px-3 py-2 shadow-card sm:px-4 sm:py-2.5"
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[11px] sm:text-xs">
        <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-accent-soft px-2 py-0.5 text-[10px] font-bold text-accent-text sm:text-[11px]">
          3秒でわかるTCO
        </span>

        <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
          {/* 本体価格 */}
          <span className="inline-flex items-center gap-1 rounded-lg border border-cost-upfront-border bg-cost-upfront-bg px-2 py-0.5 font-bold text-cost-upfront-text">
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="shrink-0"
            >
              <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
              <line x1="7" y1="7" x2="7.01" y2="7" />
            </svg>
            <span>{copy.upfrontLabel}</span>
          </span>

          <span className="font-extrabold text-ink-muted" aria-hidden="true">
            ＋
          </span>

          {/* 維持費・電気代 */}
          <span className="inline-flex items-center gap-1 rounded-lg border border-cost-ink-border bg-cost-ink-bg px-2 py-0.5 font-bold text-cost-ink-text">
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="shrink-0"
            >
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
            <span>{copy.runningLabel(years)}</span>
          </span>

          <span className="font-extrabold text-ink-muted" aria-hidden="true">
            ＝
          </span>

          {/* 本当の実質総額（TCO） */}
          <span className="inline-flex items-center gap-1 rounded-lg border border-accent-border/40 bg-accent-soft px-2 py-0.5 font-extrabold text-accent-text">
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect x="4" y="2" width="16" height="20" rx="2" />
              <line x1="8" y1="6" x2="16" y2="6" />
              <line x1="8" y1="11" x2="16" y2="11" />
              <line x1="8" y1="16" x2="12" y2="16" />
            </svg>
            <span>本当の実質総額（TCO）</span>
          </span>
        </div>
      </div>
    </div>
  );
}
