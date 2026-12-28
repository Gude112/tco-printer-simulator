import Link from "next/link";
import { ArrowRight, FileBarChart2 } from "lucide-react";
import {
  COMPARE_CATEGORY_LABELS,
  getComparePagesByCategory,
} from "@/lib/compare";
import type { CompareCategorySlug } from "@/types/compare";

interface RelatedCompareLinksProps {
  category: CompareCategorySlug;
}

export function RelatedCompareLinks({ category }: RelatedCompareLinksProps) {
  const pages = getComparePagesByCategory(category);
  if (pages.length === 0) return null;

  return (
    <section
      aria-labelledby="related-compare-heading"
      className="rounded-2xl border border-line-subtle bg-surface p-4 shadow-card sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileBarChart2 className="h-4 w-4 shrink-0 text-accent-text" />
          <h2
            id="related-compare-heading"
            className="text-sm font-bold text-ink-primary sm:text-base"
          >
            {COMPARE_CATEGORY_LABELS[category]}の条件別比較記事
          </h2>
        </div>
        <Link
          href="/compare"
          className="inline-flex items-center gap-1 text-xs font-semibold text-accent-text transition hover:underline"
        >
          <span>全13本の比較一覧</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {pages.map((page) => (
          <li key={page.slug}>
            <Link
              href={`/compare/${page.slug}`}
              className="group flex h-full flex-col justify-between rounded-xl border border-line-subtle bg-surface-elevated p-3 transition hover:border-accent-border/60 hover:bg-surface-hover"
            >
              <div>
                <span className="inline-block rounded bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold text-accent-text">
                  {page.badgeLabel}
                </span>
                <p className="mt-1.5 text-xs font-bold leading-snug text-ink-primary group-hover:text-accent-text">
                  {page.title}
                </p>
              </div>
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-ink-muted group-hover:text-accent-text">
                比較結果を見る
                <ArrowRight className="h-3 w-3" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
