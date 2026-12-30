import { Award } from "lucide-react";

interface RankBadgeProps {
  rank: number;
}

/**
 * 1位（ゴールド）・2位（シルバー）・3位（ブロンズ）・4位以降（ニュートラル）で
 * 視覚的に差別化する共通順位バッジ。
 */
export function RankBadge({ rank }: RankBadgeProps) {
  if (rank === 1) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rank-gold px-2.5 py-0.5 text-xs font-extrabold text-rank-gold-ink shadow-sm">
        <Award className="h-3.5 w-3.5 shrink-0" />
        1位 最安
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rank-silver px-2.5 py-0.5 text-xs font-extrabold text-rank-silver-ink shadow-sm">
        <Award className="h-3.5 w-3.5 shrink-0" />
        2位
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rank-bronze px-2.5 py-0.5 text-xs font-extrabold text-rank-bronze-ink shadow-sm">
        <Award className="h-3.5 w-3.5 shrink-0" />
        3位
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-line-strong bg-surface-elevated px-2.5 py-0.5 text-xs font-bold text-ink-secondary">
      {rank}位
    </span>
  );
}
