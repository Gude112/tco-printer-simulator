import {
  AFFILIATE_CONFIG,
  type AffiliateConfig,
  type MoshimoMallConfig,
} from "@/config/affiliate";
import type { PrinterProduct, ResolvedAffiliateLinks } from "@/types/product";

function hasCompleteMoshimoConfig(cfg: MoshimoMallConfig): boolean {
  return Boolean(
    cfg.a_id.trim() && cfg.p_id.trim() && cfg.pc_id.trim() && cfg.pl_id.trim()
  );
}

function wrapWithMoshimo(targetUrl: string, cfg: MoshimoMallConfig): string {
  const params = new URLSearchParams({
    a_id: cfg.a_id.trim(),
    p_id: cfg.p_id.trim(),
    pc_id: cfg.pc_id.trim(),
    pl_id: cfg.pl_id.trim(),
    url: targetUrl,
  });
  return `https://af.moshimo.com/af/c/click?${params.toString()}`;
}

export function buildAmazonSearchUrl(
  keyword: string,
  config: AffiliateConfig = AFFILIATE_CONFIG
): string {
  const trimmed = keyword.trim();
  const baseSearchUrl = `https://www.amazon.co.jp/s?k=${encodeURIComponent(trimmed)}`;

  if (config.amazon.mode === "direct") {
    const tag = config.amazon.associateTag.trim();
    if (tag) {
      return `${baseSearchUrl}&tag=${encodeURIComponent(tag)}`;
    }
    return baseSearchUrl;
  }

  if (
    config.amazon.mode === "moshimo" &&
    hasCompleteMoshimoConfig(config.amazon.moshimo)
  ) {
    return wrapWithMoshimo(baseSearchUrl, config.amazon.moshimo);
  }

  return baseSearchUrl;
}

export function buildRakutenSearchUrl(
  keyword: string,
  config: AffiliateConfig = AFFILIATE_CONFIG
): string {
  const trimmed = keyword.trim();
  const baseSearchUrl = `https://search.rakuten.co.jp/search/mall/${encodeURIComponent(trimmed)}/`;

  if (
    config.rakuten.mode === "moshimo" &&
    hasCompleteMoshimoConfig(config.rakuten.moshimo)
  ) {
    return wrapWithMoshimo(baseSearchUrl, config.rakuten.moshimo);
  }

  if (config.rakuten.mode === "direct") {
    const affiliateId = config.rakuten.affiliateId.trim();
    if (affiliateId) {
      return `https://hb.afl.rakuten.co.jp/hgc/${encodeURIComponent(affiliateId)}/?pc=${encodeURIComponent(baseSearchUrl)}`;
    }
  }

  return baseSearchUrl;
}

export function buildYahooSearchUrl(
  keyword: string,
  config: AffiliateConfig = AFFILIATE_CONFIG
): string {
  const trimmed = keyword.trim();
  const baseSearchUrl = `https://shopping.yahoo.co.jp/search?p=${encodeURIComponent(trimmed)}`;

  if (
    config.yahoo.mode === "moshimo" &&
    hasCompleteMoshimoConfig(config.yahoo.moshimo)
  ) {
    return wrapWithMoshimo(baseSearchUrl, config.yahoo.moshimo);
  }

  if (config.yahoo.mode === "valuecommerce") {
    const sid = config.yahoo.valuecommerce.sid.trim();
    const pid = config.yahoo.valuecommerce.pid.trim();
    if (sid && pid) {
      const params = new URLSearchParams({
        sid,
        pid,
        vc_url: baseSearchUrl,
      });
      return `https://ck.jp.ap.valuecommerce.com/servlet/referral?${params.toString()}`;
    }
  }

  return baseSearchUrl;
}

export function getProductSearchKeyword(
  product: Pick<PrinterProduct, "brand" | "name" | "searchKeyword">
): string {
  if (product.searchKeyword && product.searchKeyword.trim()) {
    return product.searchKeyword.trim();
  }
  return `${product.brand} ${product.name}`.trim();
}

/**
 * 商品データからAmazon・楽天・Yahoo!ショッピングのリンクを一括生成する。
 * 商品JSONに個別URL（affiliateLinks）が明示されている場合はそれを優先し、
 * 未指定の場合は searchKeyword と AFFILIATE_CONFIG から自動生成する。
 */
export function buildProductAffiliateLinks(
  product: Pick<
    PrinterProduct,
    "brand" | "name" | "searchKeyword" | "affiliateLinks"
  >,
  config: AffiliateConfig = AFFILIATE_CONFIG
): ResolvedAffiliateLinks {
  const keyword = getProductSearchKeyword(product);
  const overrides = product.affiliateLinks;

  return {
    amazon: overrides?.amazon?.trim() || buildAmazonSearchUrl(keyword, config),
    rakuten:
      overrides?.rakuten?.trim() || buildRakutenSearchUrl(keyword, config),
    yahoo: overrides?.yahoo?.trim() || buildYahooSearchUrl(keyword, config),
  };
}
