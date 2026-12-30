"use client";

import { useEffect, useMemo, useState } from "react";
import { Share2 } from "lucide-react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { CategoryGuideSection } from "@/components/CategoryGuideSection";
import { CategoryJsonLd } from "@/components/CategoryJsonLd";
import {
  CustomCompareInlineForm,
  type CustomCompareValues,
} from "@/components/CustomCompareInlineForm";
import { DiagnosisPromoBanner } from "@/components/DiagnosisPromoBanner";
import { Header } from "@/components/Header";
import { MicrowaveCard } from "@/components/MicrowaveCard";
import { MicrowaveForm } from "@/components/MicrowaveForm";
import { MethodologyPolicySection } from "@/components/MethodologyPolicySection";
import { MidRankingCompareBanner } from "@/components/MidRankingCompareBanner";
import { MobileConditionDrawer } from "@/components/MobileConditionDrawer";
import { QuickSummaryBox } from "@/components/QuickSummaryBox";
import { TcoConceptBanner } from "@/components/TcoConceptBanner";
import { RelatedCompareLinks } from "@/components/RelatedCompareLinks";
import { ResultExportBar } from "@/components/ResultExportBar";
import { SavedComparisonsModal } from "@/components/SavedComparisonsModal";
import { CategoryFaqSection } from "@/components/CategoryFaqSection";
import { CrossCategoryLinks } from "@/components/CrossCategoryLinks";
import { SiteFooter } from "@/components/SiteFooter";
import type { AffiliateConfig } from "@/config/affiliate";
import type { FirebasePublicConfig } from "@/config/runtime";
import { buildProductAffiliateLinks } from "@/lib/affiliate";
import { trackShareXClick } from "@/lib/analytics";
import { getFirebaseServices, isFirebaseConfigValid } from "@/lib/firebase";
import {
  calculateMicrowaveTco,
  DEFAULT_MICROWAVE_FILTERS,
  rankMicrowavesByTco,
} from "@/lib/microwaveTco";
import { buildMicrowaveXShareUrl } from "@/lib/share";
import { buildMicrowaveSharePageUrl } from "@/lib/shareQuery";
import {
  buildMicrowaveComparisonId,
  deleteComparisonItem,
  loadSavedComparisons,
  saveComparisonItem,
} from "@/lib/storage";
import type {
  MicrowaveCatalog,
  MicrowaveFilters,
  MicrowaveProduct,
  MicrowaveSimulationParams,
  MicrowaveTcoBreakdown,
} from "@/types/microwave";
import type { SavedComparison } from "@/types/product";

interface MicrowaveSimulatorAppProps {
  catalog: MicrowaveCatalog;
  siteUrl: string;
  affiliateConfig: AffiliateConfig;
  firebaseConfig: FirebasePublicConfig | null;
  initialParams?: MicrowaveSimulationParams;
}

export function MicrowaveSimulatorApp({
  catalog,
  siteUrl,
  affiliateConfig,
  firebaseConfig,
  initialParams,
}: MicrowaveSimulatorAppProps) {
  const firebaseEnabled = isFirebaseConfigValid(firebaseConfig);
  const defaultParams = useMemo<MicrowaveSimulationParams>(
    () => ({
      years: catalog.defaultSimulation.years,
      usageFactor: catalog.defaultSimulation.usageFactor,
      electricityRate: catalog.defaultElectricityRate,
    }),
    [catalog]
  );

  const [params, setParams] = useState<MicrowaveSimulationParams>(
    () => initialParams ?? defaultParams
  );
  const [filters, setFilters] = useState<MicrowaveFilters>(
    DEFAULT_MICROWAVE_FILTERS
  );
  const [customModel, setCustomModel] = useState<CustomCompareValues | null>(
    null
  );
  const [hasInteracted, setHasInteracted] = useState(Boolean(initialParams));
  const [savedItems, setSavedItems] = useState<SavedComparison[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [sharePageUrl, setSharePageUrl] = useState<string>(
    `${siteUrl.replace(/\/+$/, "")}/microwaves`
  );

  useEffect(() => {
    if (typeof window !== "undefined") {
      setSharePageUrl(window.location.origin + window.location.pathname);
    }
  }, []);

  useEffect(() => {
    if (!hasInteracted || typeof window === "undefined") return;
    const nextUrl = buildMicrowaveSharePageUrl(
      window.location.pathname,
      params
    );
    window.history.replaceState(null, "", nextUrl);
  }, [params, hasInteracted]);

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
    const base = rankMicrowavesByTco(catalog.products, params, filters);
    if (!customModel) return base;
    const synthetic: MicrowaveProduct = {
      id: "__custom__",
      name: customModel.name,
      brand: "カスタム",
      microwaveType:
        filters.microwaveType === "all" ? "single" : filters.microwaveType,
      capacityL: 20,
      isTwoTier: false,
      upfrontPrice: customModel.upfrontPrice,
      annualKwh: customModel.metric1,
      rangePowerWatts: 1000,
      ovenPowerWatts: null,
      maxOvenTempC: null,
      dimensionsMm: "-",
      weightKg: 12,
      sensorType: "手入力設定",
      maintenanceNote: "ユーザー手入力値による簡易試算",
      bestFor: ["ユーザーが検討中のカスタム比較モデル"],
      cons: ["入力された本体価格・年間消費電力量(kWh)に基づく簡易試算です"],
      specSourceNote: "ユーザー手入力値（ブラウザ内保持）",
    };
    return [...base, calculateMicrowaveTco(synthetic, params)].sort(
      (a, b) => a.totalCost - b.totalCost || a.upfrontCost - b.upfrontCost
    );
  }, [catalog.products, params, filters, customModel]);

  const bestTotalCost = ranked.length > 0 ? ranked[0].totalCost : 0;
  const maxTotalCost =
    ranked.length > 0 ? Math.max(...ranked.map((r) => r.totalCost)) : 0;
  const mobileSummary = `条件：${params.years}年・頻度${params.usageFactor.toFixed(1)}倍・${ranked.length}機種`;

  const xShareUrl = useMemo(() => {
    if (ranked.length === 0) return null;
    return buildMicrowaveXShareUrl({
      params,
      topBreakdown: ranked[0],
      pageUrl: sharePageUrl,
    });
  }, [params, ranked, sharePageUrl]);

  const savedIdSet = useMemo(
    () => new Set(savedItems.map((item) => item.id)),
    [savedItems]
  );

  const handleSave = async (breakdown: MicrowaveTcoBreakdown) => {
    const id = buildMicrowaveComparisonId(
      breakdown.product.id,
      params.years,
      params.usageFactor,
      params.electricityRate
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
        microwaveParams: { ...params },
        paramsSummary: `条件: ${params.years}年間 / 使用頻度係数 ${params.usageFactor.toFixed(1)}倍`,
        consumableLabel: "消耗品費（なし）",
        upfrontCost: breakdown.upfrontCost,
        totalInkCost: 0,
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
        pagePath="/microwaves"
        appName="電子レンジ・オーブンレンジ 実質総額・電気代比較シミュレーター"
        description="単機能レンジ・オーブンレンジ・スチームレンジの人気15機種の7年実質総額を自動比較"
        categoryLabel="電子レンジ"
        dateModified={catalog.lastUpdated}
        items={ranked
          .filter((r) => r.product.id !== "__custom__")
          .map((r) => ({
            name: `${r.product.brand} ${r.product.name}`,
            url: `/microwaves/${r.product.id}`,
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
        activeCategory="microwaves"
        subtitle="本体価格＋年間消費電力量ベースの電気代を合算し、単機能・オーブン・スチームを比較"
      />

      <main className="mx-auto max-w-4xl space-y-6 px-3 pt-4 sm:px-6 sm:pt-6 lg:max-w-6xl">
        <div className="space-y-5 lg:grid lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start lg:gap-6 lg:space-y-0">
          <MobileConditionDrawer summaryText={mobileSummary}>
            <MicrowaveForm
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
            aria-label="電子レンジ実質総額ランキング結果"
            className="space-y-3.5"
          >
            <TcoConceptBanner category="microwaves" years={params.years} />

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
              metric1Label="年間消費電力量（kWh/年・必須）"
              metric1Placeholder="例：60"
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
                  本体価格・{params.years}年分の電気代（年間消費電力量×
                  {params.usageFactor.toFixed(1)}倍）を合算して自動並べ替え
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-3 text-[11px] text-ink-secondary">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm bg-cost-upfront" />
                    本体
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
                    onClick={() => trackShareXClick("microwaves")}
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
                category: "microwaves",
                categoryLabel: catalog.category,
                conditionSummary: `${params.years}年間 / 使用頻度係数${params.usageFactor.toFixed(1)}倍 / 電気代${params.electricityRate}円/kWh`,
                years: params.years,
                pageUrl: sharePageUrl,
                sourceDate: catalog.lastUpdated,
                items: ranked.map((r) => ({
                  brand: r.product.brand,
                  name: r.product.name,
                  upfrontCost: r.upfrontCost,
                  runningCost: 0,
                  runningCostLabel: "定期消耗品",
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
                  条件を緩めるか、絞り込みを解除してください。
                </p>
                <button
                  type="button"
                  onClick={() => setFilters(DEFAULT_MICROWAVE_FILTERS)}
                  className="mt-4 rounded-lg bg-accent px-4 py-2 text-xs font-bold text-white transition hover:bg-accent-hover"
                >
                  絞り込みをすべて解除
                </button>
              </div>
            ) : (
              <div className="space-y-3.5">
                {ranked.map((item, idx) => {
                  const comparisonId = buildMicrowaveComparisonId(
                    item.product.id,
                    params.years,
                    params.usageFactor,
                    params.electricityRate
                  );
                  return (
                    <div key={item.product.id} className="space-y-3.5">
                      <MicrowaveCard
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
                        <MidRankingCompareBanner category="microwaves" />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* 選び方・比較ポイントガイド */}
        <CategoryGuideSection category="microwaves" />

        {/* 30秒隠れコスト診断への導線 */}
        <DiagnosisPromoBanner category="microwaves" />

        {/* 関連する条件別比較記事（内部リンク） */}
        <RelatedCompareLinks category="microwaves" />

        {/* 計算根拠・データ前提・評価の中立性ポリシー */}
        <MethodologyPolicySection category="microwaves" />

        {/* よくある質問（FAQ＋JSON-LD） */}
        <CategoryFaqSection category="microwaves" />

        {/* 他ジャンル回遊リンク */}
        <CrossCategoryLinks currentCategory="microwaves" />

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
        onApplyMicrowaveParams={(next) => {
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
