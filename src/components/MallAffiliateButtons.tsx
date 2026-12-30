"use client";

import { ExternalLink } from "lucide-react";
import {
  trackAffiliateClick,
  type AnalyticsCategory,
} from "@/lib/analytics";
import type { ResolvedAffiliateLinks } from "@/types/product";

interface MallAffiliateButtonsProps {
  links: ResolvedAffiliateLinks;
  category: AnalyticsCategory;
  productId: string;
  showPrLabel?: boolean;
}

/**
 * Amazon（アンバー＋濃紺文字）・楽天市場（クリムゾン＋白文字）・Yahoo!ショッピング（インディゴ＋白文字）の
 * 均等3列アフィリエイト購入確認ボタン。スマホ幅375pxでも1行で折り返さずタップしやすい高さ（42px以上）を確保。
 */
export function MallAffiliateButtons({
  links,
  category,
  productId,
  showPrLabel = true,
}: MallAffiliateButtonsProps) {
  return (
    <div className="space-y-1.5">
      {showPrLabel && (
        <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
          <span className="rounded bg-pr-badge-bg px-1.5 py-0.5 text-[10px] font-bold text-pr-badge-text">
            PR
          </span>
          <span>各モールの最新価格・在庫を確認（外部サイト）</span>
        </div>
      )}
      <div className="grid grid-cols-3 gap-2">
        <a
          href={links.amazon}
          target="_blank"
          rel="noopener noreferrer sponsored"
          onClick={() =>
            trackAffiliateClick({ category, productId, mall: "amazon" })
          }
          className="inline-flex min-h-[42px] items-center justify-center gap-1 whitespace-nowrap rounded-xl bg-cta-amazon px-2 py-2 text-xs font-extrabold text-cta-amazon-ink shadow-sm transition hover:bg-cta-amazon-hover sm:px-3"
        >
          <span className="sm:hidden">Amazon</span>
          <span className="hidden sm:inline">Amazonで見る</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
        </a>
        <a
          href={links.rakuten}
          target="_blank"
          rel="noopener noreferrer sponsored"
          onClick={() =>
            trackAffiliateClick({ category, productId, mall: "rakuten" })
          }
          className="inline-flex min-h-[42px] items-center justify-center gap-1 whitespace-nowrap rounded-xl bg-cta-rakuten px-2 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-cta-rakuten-hover sm:px-3"
        >
          <span className="sm:hidden">楽天</span>
          <span className="hidden sm:inline">楽天市場で見る</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
        </a>
        <a
          href={links.yahoo}
          target="_blank"
          rel="noopener noreferrer sponsored"
          onClick={() =>
            trackAffiliateClick({ category, productId, mall: "yahoo" })
          }
          className="inline-flex min-h-[42px] items-center justify-center gap-1 whitespace-nowrap rounded-xl bg-cta-yahoo px-2 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-cta-yahoo-hover sm:px-3"
        >
          <span className="sm:hidden">Yahoo!</span>
          <span className="hidden sm:inline">Yahoo!で見る</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
        </a>
      </div>
    </div>
  );
}
