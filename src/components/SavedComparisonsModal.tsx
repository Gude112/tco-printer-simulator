"use client";

import { ExternalLink, RotateCcw, Trash2, X } from "lucide-react";
import { trackAffiliateClick, type AnalyticsCategory } from "@/lib/analytics";
import { formatYen } from "@/lib/tco";
import type { EarbudsSimulationParams } from "@/types/earbuds";
import type { HumidifierSimulationParams } from "@/types/humidifier";
import type { MicrowaveSimulationParams } from "@/types/microwave";
import type { AirconSimulationParams } from "@/types/aircon";
import type { SavedComparison, SimulationParams } from "@/types/product";
import type { VacuumSimulationParams } from "@/types/vacuum";

function resolveAnalyticsCategory(categorySlug: string): AnalyticsCategory {
  if (categorySlug === "humidifiers") return "humidifiers";
  if (categorySlug === "microwaves") return "microwaves";
  if (categorySlug === "earbuds") return "earbuds";
  if (categorySlug === "vacuums") return "vacuums";
  if (categorySlug === "aircons") return "aircons";
  return "printers";
}

interface SavedComparisonsModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: SavedComparison[];
  onDelete: (id: string) => void;
  onApplyParams?: (params: SimulationParams) => void;
  onApplyHumidifierParams?: (params: HumidifierSimulationParams) => void;
  onApplyMicrowaveParams?: (params: MicrowaveSimulationParams) => void;
  onApplyEarbudsParams?: (params: EarbudsSimulationParams) => void;
  onApplyVacuumParams?: (params: VacuumSimulationParams) => void;
  onApplyAirconParams?: (params: AirconSimulationParams) => void;
  storageMode: "firebase" | "local";
  userEmail: string | null;
}

export function SavedComparisonsModal({
  isOpen,
  onClose,
  items,
  onDelete,
  onApplyParams,
  onApplyHumidifierParams,
  onApplyMicrowaveParams,
  onApplyEarbudsParams,
  onApplyVacuumParams,
  onApplyAirconParams,
  storageMode,
  userEmail,
}: SavedComparisonsModalProps) {
  if (!isOpen) return null;

  const minTotal =
    items.length > 0 ? Math.min(...items.map((i) => i.totalCost)) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-canvas/80 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="saved-modal-title"
    >
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl border border-line-subtle bg-surface shadow-2xl sm:rounded-2xl">
        {/* モーダルヘッダー */}
        <div className="flex items-center justify-between border-b border-line-subtle px-4 py-3 sm:px-5">
          <div>
            <h2
              id="saved-modal-title"
              className="text-base font-bold text-ink-primary sm:text-lg"
            >
              保存した試算・比較一覧（{items.length}件）
            </h2>
            <p className="text-[11px] text-ink-muted">
              {storageMode === "firebase" && userEmail
                ? `クラウド保存中（${userEmail}）`
                : "このブラウザ内に保存中（ログイン不要）"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="比較一覧を閉じる"
            className="rounded-lg p-1.5 text-ink-muted transition hover:bg-surface-elevated hover:text-ink-primary"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* コンテンツ */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5">
          {items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line-strong bg-surface-inset px-4 py-10 text-center">
              <p className="text-sm font-semibold text-ink-secondary">
                まだ保存された候補がありません
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                気になる機種の「お気に入り比較に保存」を押すと、ここに横並びで比較できます。
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto pb-2">
              <div className="flex gap-3 sm:grid sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => {
                  const isLowest = item.totalCost === minTotal && items.length > 1;
                  const canReapplyPrinter = Boolean(item.params && onApplyParams);
                  const canReapplyHumidifier = Boolean(
                    item.humidifierParams && onApplyHumidifierParams
                  );
                  const canReapplyMicrowave = Boolean(
                    item.microwaveParams && onApplyMicrowaveParams
                  );
                  const canReapplyEarbuds = Boolean(
                    item.earbudsParams && onApplyEarbudsParams
                  );
                  const canReapplyVacuum = Boolean(
                    item.vacuumParams && onApplyVacuumParams
                  );
                  const canReapplyAircon = Boolean(
                    item.airconParams && onApplyAirconParams
                  );
                  return (
                    <div
                      key={item.id}
                      className={`w-64 shrink-0 rounded-xl border p-3 sm:w-auto ${
                        isLowest
                          ? "border-accent-border bg-accent-soft/40"
                          : "border-line-subtle bg-surface-elevated"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[11px] font-semibold text-ink-muted">
                            {item.brand}
                          </span>
                          <h3 className="truncate text-sm font-bold text-ink-primary">
                            {item.productName}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDelete(item.id)}
                          aria-label={`${item.productName}を削除`}
                          className="rounded-md p-1 text-ink-muted transition hover:bg-tone-neg-bg hover:text-tone-neg-text"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {isLowest && (
                        <span className="mt-1 inline-block rounded-full bg-rank-gold px-2 py-0.5 text-[10px] font-bold text-rank-gold-ink">
                          保存候補の中で最安
                        </span>
                      )}

                      {/* 試算条件 */}
                      <div className="mt-2 rounded-lg border border-line-divider bg-surface-inset px-2.5 py-1.5 text-[11px] text-ink-muted tabular-nums">
                        {item.paramsSummary ? (
                          <p>{item.paramsSummary}</p>
                        ) : item.params ? (
                          <>
                            <p>
                              条件: {item.params.years}年間 / モノクロ
                              {item.params.monthlyMonoPages}枚・カラー
                              {item.params.monthlyColorPages}枚/月
                            </p>
                            <p>電気代単価: {item.params.electricityRate}円/kWh</p>
                          </>
                        ) : null}
                        {item.humidifierParams && (
                          <p>
                            電気代単価: {item.humidifierParams.electricityRate}円/kWh
                          </p>
                        )}
                        {item.microwaveParams && (
                          <p>
                            電気代単価: {item.microwaveParams.electricityRate}円/kWh
                          </p>
                        )}
                        {item.vacuumParams && (
                          <p>
                            電気代単価: {item.vacuumParams.electricityRate}円/kWh
                          </p>
                        )}
                        {item.airconParams && (
                          <p>
                            電気代単価: {item.airconParams.electricityRate}円/kWh
                          </p>
                        )}
                      </div>

                      {/* 金額比較 */}
                      <div className="mt-2.5 border-t border-line-divider pt-2">
                        <p className="text-[11px] text-ink-muted">実質総額</p>
                        <p className="text-xl font-extrabold text-ink-primary tabular-nums">
                          {formatYen(item.totalCost)}
                        </p>
                        <p className="text-[11px] font-medium text-ink-muted tabular-nums">
                          月あたり {formatYen(item.monthlyAverageCost)}
                        </p>
                        <dl className="mt-2 space-y-0.5 text-[11px] text-ink-muted tabular-nums">
                          <div className="flex justify-between">
                            <dt>本体参考価格</dt>
                            <dd className="font-semibold text-ink-primary">
                              {formatYen(item.upfrontCost)}
                            </dd>
                          </div>
                          <div className="flex justify-between">
                            <dt>{item.consumableLabel || "インク代合計"}</dt>
                            <dd className="font-semibold text-ink-primary">
                              {formatYen(item.totalInkCost)}
                            </dd>
                          </div>
                          <div className="flex justify-between">
                            <dt>電気代合計</dt>
                            <dd className="font-semibold text-ink-primary">
                              {formatYen(item.totalElectricityCost)}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      {/* 条件を再現 & PRリンク */}
                      <div className="mt-3 space-y-1.5 border-t border-line-divider pt-2.5">
                        {(canReapplyPrinter ||
                          canReapplyHumidifier ||
                          canReapplyMicrowave ||
                          canReapplyEarbuds ||
                          canReapplyVacuum ||
                          canReapplyAircon) && (
                          <button
                            type="button"
                            onClick={() => {
                              if (item.params && onApplyParams) {
                                onApplyParams(item.params);
                              } else if (
                                item.humidifierParams &&
                                onApplyHumidifierParams
                              ) {
                                onApplyHumidifierParams(item.humidifierParams);
                              } else if (
                                item.microwaveParams &&
                                onApplyMicrowaveParams
                              ) {
                                onApplyMicrowaveParams(item.microwaveParams);
                              } else if (
                                item.earbudsParams &&
                                onApplyEarbudsParams
                              ) {
                                onApplyEarbudsParams(item.earbudsParams);
                              } else if (
                                item.vacuumParams &&
                                onApplyVacuumParams
                              ) {
                                onApplyVacuumParams(item.vacuumParams);
                              } else if (
                                item.airconParams &&
                                onApplyAirconParams
                              ) {
                                onApplyAirconParams(item.airconParams);
                              }
                              onClose();
                            }}
                            className="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-line-strong bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-ink-secondary transition hover:bg-surface-hover hover:text-ink-primary"
                          >
                            <RotateCcw className="h-3 w-3" />
                            この条件で再試算する
                          </button>
                        )}

                        <div
                          className={`grid gap-1 ${
                            item.affiliateLinks.yahoo
                              ? "grid-cols-3"
                              : "grid-cols-2"
                          }`}
                        >
                          <a
                            href={item.affiliateLinks.amazon}
                            target="_blank"
                            rel="noopener noreferrer sponsored"
                            onClick={() =>
                              trackAffiliateClick({
                                category: resolveAnalyticsCategory(
                                  item.categorySlug
                                ),
                                productId: item.productId,
                                mall: "amazon",
                              })
                            }
                            className="inline-flex items-center justify-center gap-0.5 rounded-lg border border-cta-amazon-hover/50 bg-cta-amazon px-1.5 py-1.5 text-[10px] font-bold text-cta-amazon-ink transition hover:bg-cta-amazon-hover"
                          >
                            <span>Amazon</span>
                            <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                          </a>
                          <a
                            href={item.affiliateLinks.rakuten}
                            target="_blank"
                            rel="noopener noreferrer sponsored"
                            onClick={() =>
                              trackAffiliateClick({
                                category: resolveAnalyticsCategory(
                                  item.categorySlug
                                ),
                                productId: item.productId,
                                mall: "rakuten",
                              })
                            }
                            className="inline-flex items-center justify-center gap-0.5 rounded-lg border border-cta-rakuten-hover/60 bg-cta-rakuten px-1.5 py-1.5 text-[10px] font-bold text-white transition hover:bg-cta-rakuten-hover"
                          >
                            <span>楽天</span>
                            <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                          </a>
                          {item.affiliateLinks.yahoo && (
                            <a
                              href={item.affiliateLinks.yahoo}
                              target="_blank"
                              rel="noopener noreferrer sponsored"
                              onClick={() =>
                                trackAffiliateClick({
                                  category: resolveAnalyticsCategory(
                                    item.categorySlug
                                  ),
                                  productId: item.productId,
                                  mall: "yahoo",
                                })
                              }
                              className="inline-flex items-center justify-center gap-0.5 rounded-lg border border-cta-yahoo-hover/60 bg-cta-yahoo px-1.5 py-1.5 text-[10px] font-bold text-white transition hover:bg-cta-yahoo-hover"
                            >
                              <span>Yahoo!</span>
                              <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                            </a>
                          )}
                        </div>
                        <p className="text-center text-[10px] text-ink-faint">
                          ※各リンクはPRを含みます
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* フッター注記 */}
        <div className="border-t border-line-subtle bg-surface-inset px-4 py-2.5 text-[11px] text-ink-muted">
          ※比較金額は保存時の条件に基づく参考値です。商品リンクにはアフィリエイトリンク（PR）が含まれます。
        </div>
      </div>
    </div>
  );
}
