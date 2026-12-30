"use client";

import { useEffect, useMemo, useState } from "react";
import { Share2 } from "lucide-react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { AirconCard } from "@/components/AirconCard";
import { AirconForm } from "@/components/AirconForm";
import { CategoryGuideSection } from "@/components/CategoryGuideSection";
import { CategoryJsonLd } from "@/components/CategoryJsonLd";
import {
  CustomCompareInlineForm,
  type CustomCompareValues,
} from "@/components/CustomCompareInlineForm";
import { Header } from "@/components/Header";
import { MethodologyPolicySection } from "@/components/MethodologyPolicySection";
import { MidRankingCompareBanner } from "@/components/MidRankingCompareBanner";
import { MobileConditionDrawer } from "@/components/MobileConditionDrawer";
import { QuickSummaryBox } from "@/components/QuickSummaryBox";
import { TcoConceptBanner } from "@/components/TcoConceptBanner";
import { ResultExportBar } from "@/components/ResultExportBar";
import { SavedComparisonsModal } from "@/components/SavedComparisonsModal";
import { CategoryFaqSection } from "@/components/CategoryFaqSection";
import { CrossCategoryLinks } from "@/components/CrossCategoryLinks";
import { SiteFooter } from "@/components/SiteFooter";
import type { AffiliateConfig } from "@/config/affiliate";
import type { FirebasePublicConfig } from "@/config/runtime";
import { buildProductAffiliateLinks } from "@/lib/affiliate";
import {
  calculateAirconTco,
  DEFAULT_AIRCON_FILTERS,
  rankAirconsByTco,
} from "@/lib/airconTco";
import { trackShareXClick } from "@/lib/analytics";
import { getFirebaseServices, isFirebaseConfigValid } from "@/lib/firebase";
import { buildAirconXShareUrl } from "@/lib/share";
import { buildAirconSharePageUrl } from "@/lib/shareQuery";
import {
  buildAirconComparisonId,
  deleteComparisonItem,
  loadSavedComparisons,
  saveComparisonItem,
} from "@/lib/storage";
import type {
  AirconCatalog,
  AirconFilters,
  AirconProduct,
  AirconRoomSizeFilter,
  AirconSimulationParams,
  AirconTcoBreakdown,
} from "@/types/aircon";
import type { SavedComparison } from "@/types/product";

interface AirconSimulatorAppProps {
  catalog: AirconCatalog;
  siteUrl: string;
  affiliateConfig: AffiliateConfig;
  firebaseConfig: FirebasePublicConfig | null;
  initialParams?: AirconSimulationParams;
  initialRoomSize?: AirconRoomSizeFilter;
}

export function AirconSimulatorApp({
  catalog,
  siteUrl,
  affiliateConfig,
  firebaseConfig,
  initialParams,
  initialRoomSize,
}: AirconSimulatorAppProps) {
  const firebaseEnabled = isFirebaseConfigValid(firebaseConfig);
  const defaultParams = useMemo<AirconSimulationParams>(
    () => ({
      years: catalog.defaultSimulation.years,
      usageFactor: catalog.defaultSimulation.usageFactor,
      electricityRate: catalog.defaultElectricityRate,
      includeInstallFee: catalog.defaultSimulation.includeInstallFee,
      installFeeAmount: catalog.defaultSimulation.installFeeAmount,
    }),
    [catalog]
  );

  const [params, setParams] = useState<AirconSimulationParams>(
    () => initialParams ?? defaultParams
  );
  const [filters, setFilters] = useState<AirconFilters>(() => ({
    ...DEFAULT_AIRCON_FILTERS,
    ...(initialRoomSize !== undefined ? { roomSize: initialRoomSize } : {}),
  }));
  const [customModel, setCustomModel] = useState<CustomCompareValues | null>(
    null
  );
  const [hasInteracted, setHasInteracted] = useState(
    Boolean(initialParams || initialRoomSize)
  );
  const [savedItems, setSavedItems] = useState<SavedComparison[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [sharePageUrl, setSharePageUrl] = useState<string>(
    `${siteUrl.replace(/\/+$/, "")}/aircons`
  );

  useEffect(() => {
    if (typeof window !== "undefined") {
      setSharePageUrl(window.location.origin + window.location.pathname);
    }
  }, []);

  useEffect(() => {
    if (!hasInteracted || typeof window === "undefined") return;
    const nextUrl = buildAirconSharePageUrl(
      window.location.pathname,
      params,
      filters.roomSize
    );
    window.history.replaceState(null, "", nextUrl);
  }, [params, filters.roomSize, hasInteracted]);

  useEffect(() => {
    const services = getFirebaseServices(firebaseConfig);
    if (!services) {
      loadSavedComparisons(null, null, catalog.categorySlug).then(setSavedItems);
      return;
    }

    const unsubscribe = onAuthStateChanged(services.auth, async (nextUser) => {
      setUser(nextUser);
      const loaded = await loadSavedComparisons(
        nextUser?.uid ?? null,
        firebaseConfig,
        catalog.categorySlug
      );
      setSavedItems(loaded);
    });

    return () => unsubscribe();
  }, [firebaseConfig, catalog.categorySlug]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const handleSignIn = async (): Promise<User | null> => {
    const services = getFirebaseServices(firebaseConfig);
    if (!services) return null;
    try {
      const result = await signInWithPopup(
        services.auth,
        services.googleProvider
      );
      setUser(result.user);
      const loaded = await loadSavedComparisons(
        result.user.uid,
        firebaseConfig,
        catalog.categorySlug
      );
      setSavedItems(loaded);
      showToast("Googleアカウントでログインしました");
      return result.user;
    } catch {
      showToast("ログインがキャンセルされました");
      return null;
    }
  };

  const handleSignOut = async () => {
    const services = getFirebaseServices(firebaseConfig);
    if (!services) return;
    await signOut(services.auth);
    setUser(null);
    const localItems = await loadSavedComparisons(
      null,
      firebaseConfig,
      catalog.categorySlug
    );
    setSavedItems(localItems);
    showToast("ログアウトしました");
  };

  const ranked = useMemo(() => {
    const base = rankAirconsByTco(catalog.products, params, filters);
    if (!customModel) return base;
    const targetRoomSize = filters.roomSize === "all" ? 6 : filters.roomSize;
    const synthetic: AirconProduct = {
      id: "__custom__",
      name: customModel.name,
      brand: "カスタム",
      roomSizeTatami: targetRoomSize,
      rankInSize: 0,
      modelYear: 2026,
      voltage: targetRoomSize >= 14 ? "200V" : "100V",
      plugType: "-",
      upfrontPrice: customModel.upfrontPrice,
      annualKwh: customModel.metric1,
      apf: 5.8,
      energyAchievementPct: 100,
      hasAutoClean: false,
      bestFor: ["ユーザーが検討中のカスタム比較モデル"],
      cons: ["入力された本体価格・期間消費電力量(kWh/年)に基づく簡易試算です"],
      specSourceNote: "ユーザー手入力値（ブラウザ内保持）",
    };
    return [...base, calculateAirconTco(synthetic, params)].sort(
      (a, b) => a.totalCost - b.totalCost || a.upfrontCost - b.upfrontCost
    );
  }, [catalog.products, params, filters, customModel]);

  const bestTotalCost = ranked.length > 0 ? ranked[0].totalCost : 0;
  const maxTotalCost =
    ranked.length > 0 ? Math.max(...ranked.map((r) => r.totalCost)) : 0;
  const mobileSummary = `条件：${filters.roomSize === "all" ? "全畳数" : `${filters.roomSize}畳`}・${params.years}年・${ranked.length}機種`;

  const xShareUrl = useMemo(() => {
    if (ranked.length === 0) return null;
    return buildAirconXShareUrl({
      params,
      topBreakdown: ranked[0],
      pageUrl: sharePageUrl,
      roomSize: filters.roomSize,
    });
  }, [params, filters.roomSize, ranked, sharePageUrl]);

  const savedIdSet = useMemo(
    () => new Set(savedItems.map((item) => item.id)),
    [savedItems]
  );

  const handleSave = async (breakdown: AirconTcoBreakdown) => {
    const id = buildAirconComparisonId(
      breakdown.product.id,
      params.years,
      params.usageFactor,
      params.electricityRate,
      params.includeInstallFee
    );

    if (savedIdSet.has(id)) {
      setIsModalOpen(true);
      return;
    }

    setSavingId(breakdown.product.id);
    try {
      let targetUid = user?.uid ?? null;
      if (firebaseEnabled && !targetUid) {
        const loggedInUser = await handleSignIn();
        if (!loggedInUser) {
          return;
        }
        targetUid = loggedInUser.uid;
      }

      const newItem: SavedComparison = {
        id,
        createdAt: new Date().toISOString(),
        categorySlug: catalog.categorySlug,
        productId: breakdown.product.id,
        productName: breakdown.product.name,
        brand: breakdown.product.brand,
        airconParams: { ...params },
        paramsSummary: `条件: ${params.years}年間 / 頻度${params.usageFactor.toFixed(1)}倍 / ${params.electricityRate}円/kWh / 工事費${params.includeInstallFee ? "込" : "別"}`,
        consumableLabel: "標準工事費",
        upfrontCost: breakdown.upfrontCost,
        totalInkCost: breakdown.installCost,
        totalElectricityCost: breakdown.totalElectricityCost,
        totalCost: breakdown.totalCost,
        monthlyAverageCost: breakdown.monthlyAverageCost,
        affiliateLinks: buildProductAffiliateLinks(
          breakdown.product,
          affiliateConfig
        ),
        specSourceNote: breakdown.product.specSourceNote,
      };

      const nextList = await saveComparisonItem(
        newItem,
        targetUid,
        firebaseConfig,
        catalog.categorySlug
      );
      setSavedItems(nextList);
      showToast(`${breakdown.product.name} を比較一覧に保存しました`);
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    const nextList = await deleteComparisonItem(
      id,
      user?.uid ?? null,
      firebaseConfig,
      catalog.categorySlug
    );
    setSavedItems(nextList);
    showToast("保存した候補を削除しました");
  };

  return (
    <div className="min-h-screen pb-12">
      <CategoryJsonLd
        siteUrl={siteUrl}
        pagePath="/aircons"
        appName="エアコン 実質総額・10年冷暖房電気代比較シミュレーター"
        description="6畳・10畳・14畳の人気エアコン30機種の10年実質総額を本体＋工事費＋電気代で自動比較"
        categoryLabel="エアコン"
        dateModified={catalog.lastUpdated}
        items={ranked
          .filter((r) => r.product.id !== "__custom__")
          .map((r) => ({
            name: `${r.product.brand} ${r.product.name}`,
            url: `/aircons/${r.product.id}`,
          }))}
      />

      <Header
        categoryName={catalog.category}
        lastUpdated={catalog.lastUpdated}
        savedCount={savedItems.length}
        onOpenSaved={() => setIsModalOpen(true)}
        firebaseEnabled={firebaseEnabled}
        userEmail={user?.email ?? null}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        activeCategory="aircons"
        subtitle="6畳・10畳・14畳の人気定番各10機種（計30機種）を、本体価格＋標準工事費＋10年電気代で比較"
      />

      <main className="mx-auto max-w-4xl space-y-6 px-3 pt-4 sm:px-6 sm:pt-6 lg:max-w-6xl">
        <div className="space-y-5 lg:grid lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start lg:gap-6 lg:space-y-0">
          <MobileConditionDrawer summaryText={mobileSummary}>
            <AirconForm
              params={params}
              defaultParams={defaultParams}
              filters={filters}
              onParamsChange={(next) => {
                setHasInteracted(true);
                setParams(next);
              }}
              onFiltersChange={(next) => {
                setHasInteracted(true);
                setFilters(next);
              }}
              matchedCount={ranked.length}
              totalCount={catalog.products.length}
              isLoggedIn={Boolean(user)}
            />
          </MobileConditionDrawer>

          <section
            aria-label="エアコン実質総額ランキング結果"
            className="space-y-3.5"
          >
            <TcoConceptBanner category="aircons" years={params.years} />

            {ranked.length > 0 && (
              <QuickSummaryBox
                years={params.years}
                count={ranked.length}
                topName={`${ranked[0].product.brand} ${ranked[0].product.name}`}
                topTotalCost={bestTotalCost}
                maxTotalCost={maxTotalCost}
              />
            )}

            <CustomCompareInlineForm
              metric1Label="JIS期間消費電力量（kWh/年・必須）"
              metric1Placeholder="例：717"
              metric1Step={1}
              activeCustom={customModel}
              onApply={(vals) => {
                setCustomModel(vals);
                showToast(`「${vals.name}」を比較ランキングへ追加しました`);
              }}
              onClear={() => setCustomModel(null)}
            />

            <div className="flex flex-wrap items-end justify-between gap-2 px-0.5">
              <div>
                <h2 className="text-base font-bold text-ink-primary sm:text-lg">
                  実質総額が安い順ランキング（{ranked.length}機種）
                </h2>
                <p className="text-xs text-ink-muted">
                  本体価格
                  {params.includeInstallFee
                    ? `＋工事費（¥${params.installFeeAmount.toLocaleString("ja-JP")}）`
                    : ""}
                  ＋{params.years}年間の電気代（頻度
                  {params.usageFactor.toFixed(1)}倍・{params.electricityRate}
                  円/kWh）
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-3 text-[11px] text-ink-secondary">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm bg-cost-upfront" />
                    本体参考
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm bg-cost-ink" />
                    工事費
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm bg-cost-electricity" />
                    電気代
                  </span>
                </div>

                {xShareUrl && (
                  <a
                    href={xShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackShareXClick("aircons")}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface-elevated px-3 py-1.5 text-xs font-bold text-ink-primary shadow-sm transition hover:bg-surface-hover"
                  >
                    <Share2 className="h-3.5 w-3.5 shrink-0 text-accent-text" />
                    <span>試算結果をXでシェア</span>
                  </a>
                )}
              </div>
            </div>

            <ResultExportBar
              context={{
                category: "aircons",
                categoryLabel: catalog.category,
                conditionSummary: `${params.years}年間 / 頻度${params.usageFactor.toFixed(1)}倍 / ${params.electricityRate}円/kWh / 工事費${params.includeInstallFee ? `¥${params.installFeeAmount.toLocaleString("ja-JP")}込` : "別"}`,
                years: params.years,
                pageUrl: sharePageUrl,
                sourceDate: catalog.lastUpdated,
                items: ranked.map((r) => ({
                  brand: r.product.brand,
                  name: r.product.name,
                  upfrontCost: r.upfrontCost,
                  runningCost: r.installCost,
                  runningCostLabel: "標準工事費",
                  electricityCost: r.totalElectricityCost,
                  hasElectricity: true,
                  totalCost: r.totalCost,
                })),
              }}
              onNotify={showToast}
            />

            {ranked.length === 0 ? (
              <div className="rounded-2xl border border-line-subtle bg-surface p-8 text-center shadow-card">
                <p className="text-sm font-bold text-ink-primary">
                  現在の絞り込み条件に一致する機種がありません
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  条件を緩めるか、畳数を変更してください。
                </p>
                <button
                  type="button"
                  onClick={() => setFilters(DEFAULT_AIRCON_FILTERS)}
                  className="mt-4 rounded-lg bg-accent px-4 py-2 text-xs font-bold text-white transition hover:bg-accent-hover"
                >
                  絞り込みをリセット
                </button>
              </div>
            ) : (
              <div className="space-y-3.5">
                {ranked.map((item, idx) => {
                  const comparisonId = buildAirconComparisonId(
                    item.product.id,
                    params.years,
                    params.usageFactor,
                    params.electricityRate,
                    params.includeInstallFee
                  );
                  return (
                    <div key={item.product.id} className="space-y-3.5">
                      <AirconCard
                        rank={idx + 1}
                        breakdown={item}
                        bestTotalCost={bestTotalCost}
                        maxTotalCost={maxTotalCost}
                        params={params}
                        affiliateConfig={affiliateConfig}
                        lastUpdated={catalog.lastUpdated}
                        isSaved={savedIdSet.has(comparisonId)}
                        isSaving={savingId === item.product.id}
                        isCustom={item.product.id === "__custom__"}
                        onSave={handleSave}
                      />
                      {idx === 4 && ranked.length > 5 && (
                        <MidRankingCompareBanner category="aircons" />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* 選び方・省エネガイド */}
        <CategoryGuideSection category="aircons" />

        {/* 計算根拠・データ前提・評価の中立性ポリシー */}
        <MethodologyPolicySection />

        {/* よくある質問（FAQ＋JSON-LD） */}
        <CategoryFaqSection category="aircons" />

        {/* 他ジャンル回遊リンク */}
        <CrossCategoryLinks currentCategory="aircons" />

        {/* 運営者情報・お問い合わせ・プライバシーポリシー・免責事項・PR表記 */}
        <SiteFooter
          disclaimer={catalog.disclaimer}
          lastUpdated={catalog.lastUpdated}
        />
      </main>

      <SavedComparisonsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        items={savedItems}
        onDelete={handleDelete}
        onApplyAirconParams={(next) => {
          setParams(next);
          showToast("保存時の条件をシミュレーターに反映しました");
        }}
        storageMode={firebaseEnabled && user ? "firebase" : "local"}
        userEmail={user?.email ?? null}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-full border border-line-strong bg-surface-elevated px-4 py-2 text-xs font-semibold text-ink-primary shadow-xl"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
