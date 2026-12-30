"use client";

import { useEffect, useMemo, useState } from "react";
import { Share2 } from "lucide-react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { AirPurifierCard } from "@/components/AirPurifierCard";
import { AirPurifierForm } from "@/components/AirPurifierForm";
import { Header } from "@/components/Header";
import { MethodologyPolicySection } from "@/components/MethodologyPolicySection";
import { ResultExportBar } from "@/components/ResultExportBar";
import { SavedComparisonsModal } from "@/components/SavedComparisonsModal";
import { CategoryFaqSection } from "@/components/CategoryFaqSection";
import { CrossCategoryLinks } from "@/components/CrossCategoryLinks";
import { SiteFooter } from "@/components/SiteFooter";
import type { AffiliateConfig } from "@/config/affiliate";
import type { FirebasePublicConfig } from "@/config/runtime";
import { buildProductAffiliateLinks } from "@/lib/affiliate";
import {
  AIR_PURIFIER_MODE_LABELS,
  AIR_PURIFIER_ROOM_CLASS_LABELS,
  DEFAULT_AIR_PURIFIER_FILTERS,
  rankAirPurifiersByTco,
} from "@/lib/airPurifierTco";
import { trackShareXClick } from "@/lib/analytics";
import { getFirebaseServices, isFirebaseConfigValid } from "@/lib/firebase";
import { buildAirPurifierXShareUrl } from "@/lib/share";
import {
  deleteComparisonItem,
  loadSavedComparisons,
  saveComparisonItem,
} from "@/lib/storage";
import type {
  AirPurifierCatalog,
  AirPurifierFilters,
  AirPurifierRoomClassFilter,
  AirPurifierSimulationParams,
  AirPurifierTcoBreakdown,
} from "@/types/airPurifier";
import type { SavedComparison } from "@/types/product";

interface AirPurifierSimulatorAppProps {
  catalog: AirPurifierCatalog;
  siteUrl: string;
  affiliateConfig: AffiliateConfig;
  firebaseConfig: FirebasePublicConfig | null;
  initialParams?: AirPurifierSimulationParams;
  initialRoomClass?: AirPurifierRoomClassFilter;
}

export function AirPurifierSimulatorApp({
  catalog,
  siteUrl,
  affiliateConfig,
  firebaseConfig,
  initialParams,
  initialRoomClass,
}: AirPurifierSimulatorAppProps) {
  const firebaseEnabled = isFirebaseConfigValid(firebaseConfig);
  const defaultParams = useMemo<AirPurifierSimulationParams>(
    () => ({
      years: catalog.defaultSimulation.years,
      mode: catalog.defaultSimulation.mode,
      dailyHours: catalog.defaultSimulation.dailyHours,
      electricityRate: catalog.defaultElectricityRate,
    }),
    [catalog]
  );

  const [params, setParams] = useState<AirPurifierSimulationParams>(
    () => initialParams ?? defaultParams
  );
  const [filters, setFilters] = useState<AirPurifierFilters>(() => ({
    ...DEFAULT_AIR_PURIFIER_FILTERS,
    ...(initialRoomClass !== undefined ? { roomClass: initialRoomClass } : {}),
  }));
  const [savedItems, setSavedItems] = useState<SavedComparison[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [sharePageUrl, setSharePageUrl] = useState<string>(
    `${siteUrl.replace(/\/+$/, "")}/air-purifiers`
  );

  useEffect(() => {
    if (typeof window !== "undefined") {
      setSharePageUrl(window.location.origin + window.location.pathname);
    }
  }, []);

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

  const ranked = useMemo(
    () => rankAirPurifiersByTco(catalog.products, params, filters),
    [catalog.products, params, filters]
  );

  const bestTotalCost = ranked.length > 0 ? ranked[0].totalCost : 0;
  const maxTotalCost =
    ranked.length > 0 ? Math.max(...ranked.map((r) => r.totalCost)) : 0;

  const conditionSummary = `${AIR_PURIFIER_ROOM_CLASS_LABELS[filters.roomClass]} / ${params.years}年 / 1日${params.dailyHours}h / ${AIR_PURIFIER_MODE_LABELS[params.mode]} / 電気代${params.electricityRate}円/kWh`;

  const xShareUrl = useMemo(() => {
    if (ranked.length === 0) return null;
    return buildAirPurifierXShareUrl({
      params,
      topBreakdown: ranked[0],
      pageUrl: sharePageUrl,
      roomClass: filters.roomClass,
    });
  }, [params, filters.roomClass, ranked, sharePageUrl]);

  const savedIdSet = useMemo(
    () => new Set(savedItems.map((item) => item.id)),
    [savedItems]
  );

  const buildSaveId = (productId: string) =>
    `air-purifier:${productId}:${params.years}y:${params.dailyHours}h:${params.mode}:${params.electricityRate}`;

  const handleSave = async (breakdown: AirPurifierTcoBreakdown) => {
    const id = buildSaveId(breakdown.product.id);
    if (savedIdSet.has(id)) {
      setIsModalOpen(true);
      return;
    }
    setSavingId(id);
    try {
      const item: SavedComparison = {
        id,
        createdAt: new Date().toISOString(),
        categorySlug: catalog.categorySlug,
        productId: breakdown.product.id,
        productName: breakdown.product.name,
        brand: breakdown.product.brand,
        paramsSummary: `条件: ${conditionSummary}`,
        consumableLabel: "消耗品（フィルター等）",
        upfrontCost: breakdown.upfrontCost,
        totalInkCost: breakdown.totalConsumableCost,
        totalElectricityCost: breakdown.totalElectricityCost,
        totalCost: breakdown.totalCost,
        monthlyAverageCost: breakdown.monthlyAverageCost,
        affiliateLinks: buildProductAffiliateLinks(
          breakdown.product,
          affiliateConfig
        ),
        specSourceNote: breakdown.product.specSourceNote,
      };
      const updated = await saveComparisonItem(
        item,
        user?.uid ?? null,
        firebaseConfig,
        catalog.categorySlug
      );
      setSavedItems(updated);
      showToast("比較結果を保存しました");
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteSaved = async (id: string) => {
    const updated = await deleteComparisonItem(
      id,
      user?.uid ?? null,
      firebaseConfig,
      catalog.categorySlug
    );
    setSavedItems(updated);
    showToast("保存した比較結果を削除しました");
  };

  return (
    <div className="min-h-screen pb-12">
      <Header
        categoryName="空気清浄機"
        lastUpdated={catalog.lastUpdated}
        savedCount={savedItems.length}
        onOpenSaved={() => setIsModalOpen(true)}
        firebaseEnabled={firebaseEnabled}
        userEmail={user?.email ?? null}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        activeCategory="air-purifiers"
        subtitle="本体＋フィルター交換代＋電気代を合算し、〜20畳・21畳〜の人気各10機種を比較"
      />

      <main className="mx-auto max-w-4xl space-y-6 px-3 pt-5 sm:px-6 lg:max-w-6xl">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[340px_1fr] lg:items-start">
          <div className="lg:sticky lg:top-4">
            <AirPurifierForm
              params={params}
              onChangeParams={setParams}
              filters={filters}
              onChangeFilters={setFilters}
              onReset={() => {
                setParams(defaultParams);
                setFilters(DEFAULT_AIR_PURIFIER_FILTERS);
              }}
            />
          </div>

          <section aria-label="空気清浄機の実質総額ランキング" className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line-subtle bg-surface px-3.5 py-2.5 shadow-card">
              <div>
                <p className="text-xs font-bold text-ink-primary sm:text-sm">
                  実質総額ランキング（{ranked.length}機種表示中）
                </p>
                <p className="text-[11px] text-ink-muted">{conditionSummary}</p>
              </div>
              {xShareUrl && (
                <a
                  href={xShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackShareXClick("air-purifiers")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface-elevated px-3 py-1.5 text-xs font-bold text-ink-primary transition hover:bg-surface-hover"
                >
                  <Share2 className="h-3.5 w-3.5 text-accent-text" />
                  <span>試算結果をXでシェア</span>
                </a>
              )}
            </div>

            {ranked.length > 0 && (
              <ResultExportBar
                context={{
                  category: "air-purifiers",
                  categoryLabel: "空気清浄機",
                  conditionSummary,
                  years: params.years,
                  pageUrl: sharePageUrl,
                  sourceDate: catalog.lastUpdated,
                  items: ranked.slice(0, 4).map((r) => ({
                    brand: r.product.brand,
                    name: r.product.name,
                    upfrontCost: r.upfrontCost,
                    runningCost: r.totalConsumableCost,
                    runningCostLabel: "消耗品",
                    electricityCost: r.totalElectricityCost,
                    hasElectricity: true,
                    totalCost: r.totalCost,
                  })),
                }}
                onNotify={showToast}
              />
            )}

            {ranked.length === 0 ? (
              <div className="rounded-2xl border border-line-subtle bg-surface p-8 text-center text-sm text-ink-secondary shadow-card">
                該当する条件の空気清浄機がありません。絞り込み条件を緩和してください。
              </div>
            ) : (
              <div className="space-y-3">
                {ranked.map((item, idx) => {
                  const id = buildSaveId(item.product.id);
                  return (
                    <AirPurifierCard
                      key={item.product.id}
                      breakdown={item}
                      rank={idx + 1}
                      years={params.years}
                      bestTotalCost={bestTotalCost}
                      maxTotalCost={maxTotalCost}
                      affiliateConfig={affiliateConfig}
                      isSaved={savedIdSet.has(id)}
                      isSaving={savingId === id}
                      onSave={handleSave}
                    />
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* 選び方ガイド */}
        <section
          id="guide"
          aria-labelledby="air-purifier-guide-heading"
          className="rounded-2xl border border-line-subtle bg-surface p-4 shadow-card sm:p-6"
        >
          <h2
            id="air-purifier-guide-heading"
            className="text-sm font-bold text-ink-primary sm:text-base"
          >
            空気清浄機の選び方・実質コストのチェックポイント
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 text-xs leading-relaxed text-ink-secondary sm:grid-cols-3 sm:text-sm">
            <div className="rounded-xl border border-line-subtle bg-surface-inset p-3">
              <h3 className="font-bold text-ink-primary">
                1. 新基準（2026）と旧基準の畳数に注意
              </h3>
              <p className="mt-1">
                2026年発売モデルから適用床面積の算定基準がJEM1467:2026へ更新され、同程度の能力でも旧モデルより畳数表記が小さくなっています。当サイトでは「〜20畳（寝室・個室）」と「21畳〜（リビング・LDK）」に分けて比較しています。
              </p>
            </div>
            <div className="rounded-xl border border-line-subtle bg-surface-inset p-3">
              <h3 className="font-bold text-ink-primary">
                2. フィルター寿命（2年 vs 10年 / 不要）
              </h3>
              <p className="mt-1">
                本体価格が安くても、交換目安が2年程度のモデル（約¥2,200〜2,500/年）は5年〜10年で維持費が積み上がります。一方、交換不要のTPA式（Airdog等）は初期費用が高いため、使用年数が長いほど有利になります。
              </p>
            </div>
            <div className="rounded-xl border border-line-subtle bg-surface-inset p-3">
              <h3 className="font-bold text-ink-primary">
                3. 空気清浄専用 vs 加湿・ヒーター兼用
              </h3>
              <p className="mt-1">
                加湿機能付きはタンク給水やトレー掃除の手間がかかりますが、冬場の乾燥対策を1台にまとめられます。温冷ファンヒーター兼用（Dyson等）は温風使用時の電気代（最大1,400W）が高くなりやすい点も考慮して選びましょう。
              </p>
            </div>
          </div>
        </section>

        <MethodologyPolicySection />

        {/* よくある質問（FAQ＋JSON-LD） */}
        <CategoryFaqSection category="air-purifiers" />

        {/* 他ジャンル回遊リンク */}
        <CrossCategoryLinks currentCategory="air-purifiers" />

        <SiteFooter
          disclaimer={catalog.disclaimer}
          lastUpdated={catalog.lastUpdated}
        />
      </main>

      <SavedComparisonsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        items={savedItems}
        onDelete={handleDeleteSaved}
        storageMode={firebaseEnabled && user ? "firebase" : "local"}
        userEmail={user?.email ?? null}
      />

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 rounded-xl border border-line-strong bg-surface-elevated px-4 py-2.5 text-xs font-bold text-ink-primary shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
