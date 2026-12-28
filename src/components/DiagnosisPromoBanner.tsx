import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import type { CompareCategorySlug } from "@/types/compare";

interface DiagnosisPromoBannerProps {
  category: CompareCategorySlug;
}

export function DiagnosisPromoBanner({ category }: DiagnosisPromoBannerProps) {
  return (
    <section
      aria-label="隠れコスト診断への案内"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-accent-border/35 bg-accent-soft/45 p-4 shadow-card sm:p-5"
    >
      <div className="min-w-0">
        <p className="inline-flex items-center gap-1 text-[11px] font-bold text-accent-text">
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          30秒・ログイン不要
        </p>
        <h2 className="mt-1 text-sm font-bold text-ink-primary sm:text-base">
          今の家電、実は損してない？ 隠れコスト＆損益分岐診断
        </h2>
        <p className="mt-0.5 text-xs text-ink-secondary">
          細かい型番が分からなくてもOK。今の維持費と「買い替えで元が取れる年月」を正直に判定します。
        </p>
      </div>
      <Link
        href={`/diagnosis?category=${category}`}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-accent-hover sm:text-sm"
      >
        <span>30秒診断を試す</span>
        <ArrowRight className="h-4 w-4 shrink-0" />
      </Link>
    </section>
  );
}
