"use client";

import { Sparkles } from "lucide-react";
import { formatYen } from "@/lib/tco";

interface QuickSummaryBoxProps {
  years: number;
  count: number;
  topName: string;
  topTotalCost: number;
  maxTotalCost: number;
  secondaryHighlight?: string;
}

export function QuickSummaryBox({
  years,
  count,
  topName,
  topTotalCost,
  maxTotalCost,
  secondaryHighlight,
}: QuickSummaryBoxProps) {
  if (count === 0) return null;
  const maxDiff = Math.max(0, maxTotalCost - topTotalCost);

  return (
    <section
      aria-label="3秒でわかる試算結論"
      className="rounded-xl border border-accent-border/40 bg-accent-soft/30 px-3.5 py-3 text-xs leading-relaxed text-ink-secondary shadow-card sm:px-4"
    >
      <p className="flex items-center gap-1.5 font-bold text-accent-text">
        <Sparkles className="h-3.5 w-3.5 shrink-0" />
        <span>3秒でわかる結論（{count}機種・{years}年間試算）</span>
      </p>
      <p className="mt-1 text-ink-primary">
        現在の条件で最も実質総額が安いのは{" "}
        <strong className="font-extrabold">{topName}</strong>（
        <strong className="font-extrabold tabular-nums">
          {formatYen(topTotalCost)}
        </strong>
        ）です。
        {maxDiff > 0 && (
          <>
            最も高い機種とは{" "}
            <strong className="font-bold text-tone-pos-text tabular-nums">
              最大{formatYen(maxDiff)}差
            </strong>
            がつきます。
          </>
        )}
      </p>
      {secondaryHighlight && (
        <p className="mt-0.5 text-[11px] text-ink-muted">{secondaryHighlight}</p>
      )}
    </section>
  );
}
