import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import type { SimulatorCategory } from "@/components/Header";
import { getComparePagesByCategory } from "@/lib/compare";
import type { CompareCategorySlug } from "@/types/compare";

const COMPARE_CATEGORIES = new Set<string>([
  "printers",
  "humidifiers",
  "microwaves",
  "earbuds",
  "vacuums",
]);

interface MidRankingCompareBannerProps {
  category: SimulatorCategory;
}

export function MidRankingCompareBanner({
  category,
}: MidRankingCompareBannerProps) {
  const articles = COMPARE_CATEGORIES.has(category)
    ? getComparePagesByCategory(category as CompareCategorySlug).slice(0, 2)
    : [];

  return (
    <aside
      aria-label="関連する条件別比較・診断ガイド"
      className="rounded-xl border border-accent-border/35 bg-surface-elevated p-3.5 shadow-card"
    >
      <p className="flex items-center gap-1.5 text-xs font-bold text-accent-text">
        <BookOpen className="h-3.5 w-3.5 shrink-0" />
        <span>
          {articles.length > 0
            ? "選び方で迷ったら：関連する条件別コスト比較記事"
            : "今の家電から買い替えると何ヶ月で元が取れる？"}
        </span>
      </p>

      {articles.length > 0 ? (
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {articles.map((article) => (
            <Link
              key={article.slug}
              href={`/compare/${article.slug}`}
              className="group flex items-center justify-between gap-2 rounded-lg border border-line-subtle bg-surface px-3 py-2 text-xs font-semibold text-ink-primary transition hover:border-accent-border/60 hover:bg-surface-hover"
            >
              <span className="line-clamp-2">{article.title}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-accent-text" />
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-ink-secondary">
            現在の維持費（電気代・消耗品）から買い替え損益分岐点を30秒で試算できます。
          </p>
          <Link
            href="/diagnosis"
            className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-white transition hover:bg-accent-hover"
          >
            <span>30秒かんたん診断へ</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </aside>
  );
}
