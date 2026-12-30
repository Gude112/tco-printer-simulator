import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { CROSS_CATEGORY_LINKS } from "@/data/categorySeoContent";

export function CategoryHubStrip() {
  return (
    <section
      aria-label="全7カテゴリ総合案内"
      className="rounded-2xl border border-line-subtle bg-surface p-3.5 shadow-card sm:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-bold text-ink-primary sm:text-sm">
          <Compass className="h-4 w-4 shrink-0 text-accent-text" />
          <span>全7カテゴリ・145機種の隠れコストを比較</span>
        </p>
        <div className="flex items-center gap-2 text-[11px] font-semibold">
          <Link
            href="/diagnosis"
            className="text-accent-text transition hover:underline"
          >
            30秒かんたん診断 →
          </Link>
          <Link
            href="/compare"
            className="text-ink-secondary transition hover:text-accent-text hover:underline"
          >
            条件別比較記事（13本）→
          </Link>
        </div>
      </div>

      <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-7">
        {CROSS_CATEGORY_LINKS.map((cat) => (
          <Link
            key={cat.id}
            href={cat.href}
            className="group flex flex-col justify-between rounded-xl border border-line-subtle bg-surface-elevated px-2.5 py-2 transition hover:border-accent-border/60 hover:bg-surface-hover"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-bold text-ink-primary">
                {cat.label}
              </span>
              <ArrowRight className="h-3 w-3 shrink-0 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-accent-text" />
            </div>
            <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-ink-muted">
              {cat.hook}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
