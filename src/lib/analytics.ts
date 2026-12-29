export type AnalyticsCategory =
  | "printers"
  | "humidifiers"
  | "microwaves"
  | "earbuds"
  | "vacuums"
  | "aircons"
  | "air-purifiers";
export type AnalyticsMall = "amazon" | "rakuten" | "yahoo";

export interface AffiliateClickEventParams {
  category: AnalyticsCategory;
  productId: string;
  mall: AnalyticsMall;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function isLocalHostname(hostname: string): boolean {
  const normalized = hostname.trim().toLowerCase();
  return (
    normalized === "localhost" ||
    normalized === "127.0.0.1" ||
    normalized === "::1" ||
    normalized === "[::1]" ||
    normalized.endsWith(".local")
  );
}

export function shouldEnableAnalytics(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  return !isLocalHostname(window.location.hostname);
}

function sendGtagEvent(
  eventName: string,
  params: Record<string, string>
): void {
  if (!shouldEnableAnalytics() || typeof window.gtag !== "function") {
    return;
  }
  window.gtag("event", eventName, params);
}

export function trackPageView(pagePath: string): void {
  if (!shouldEnableAnalytics() || typeof window.gtag !== "function") {
    return;
  }
  window.gtag("event", "page_view", {
    page_path: pagePath,
    page_location: window.location.href,
    page_title: document.title,
  });
}

export function buildAffiliateClickPayload(
  params: AffiliateClickEventParams
): Record<string, string> {
  return {
    category: params.category,
    product_id: params.productId,
    mall: params.mall,
  };
}

export function trackAffiliateClick(params: AffiliateClickEventParams): void {
  sendGtagEvent("affiliate_click", buildAffiliateClickPayload(params));
}

export function trackShareXClick(category: AnalyticsCategory): void {
  sendGtagEvent("share_x_click", { category });
}

export type CopyExportFormat = "markdown" | "citation";

export function trackCopyExport(
  category: AnalyticsCategory,
  format: CopyExportFormat
): void {
  sendGtagEvent("copy_export", { category, format });
}

export function trackDownloadResultCard(category: AnalyticsCategory): void {
  sendGtagEvent("download_result_card", { category });
}

export function trackDiagnosisStart(category: AnalyticsCategory): void {
  sendGtagEvent("diagnosis_start", { category });
}

export function trackDiagnosisComplete(
  category: AnalyticsCategory,
  verdict: string
): void {
  sendGtagEvent("diagnosis_complete", { category, verdict });
}

export function trackDiagnosisCtaClick(
  category: AnalyticsCategory,
  target: string
): void {
  sendGtagEvent("diagnosis_cta_click", { category, target });
}
