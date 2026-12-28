export interface MoshimoMallConfig {
  a_id: string;
  p_id: string;
  pc_id: string;
  pl_id: string;
}

export type AmazonAffiliateMode = "direct" | "moshimo" | "search_only";
export type RakutenAffiliateMode = "moshimo" | "direct" | "search_only";
export type YahooAffiliateMode = "moshimo" | "valuecommerce" | "search_only";

export interface AffiliateConfig {
  amazon: {
    mode: AmazonAffiliateMode;
    /** Amazonアソシエイト直提携タグ（例: "yourtag-22"） */
    associateTag: string;
    /** もしもアフィリエイト（Amazon用）の4パラメータ */
    moshimo: MoshimoMallConfig;
  };
  rakuten: {
    mode: RakutenAffiliateMode;
    /** 楽天アフィリエイト直提携ID（hb.afl.rakuten.co.jp/hgc/{ID}/ の部分） */
    affiliateId: string;
    /** もしもアフィリエイト（楽天用）の4パラメータ */
    moshimo: MoshimoMallConfig;
  };
  yahoo: {
    mode: YahooAffiliateMode;
    /** もしもアフィリエイト（Yahoo!ショッピング用）の4パラメータ */
    moshimo: MoshimoMallConfig;
    /** バリューコマース（Yahoo!ショッピング用）の sid / pid */
    valuecommerce: {
      sid: string;
      pid: string;
    };
  };
}

function readMode<T extends string>(
  raw: string | undefined,
  allowed: readonly T[],
  fallback: T
): T {
  const trimmed = raw?.trim();
  if (trimmed && (allowed as readonly string[]).includes(trimmed)) {
    return trimmed as T;
  }
  return fallback;
}

function readDynamicEnv(
  env: Record<string, string | undefined>,
  key: string,
  fallback = ""
): string {
  const value = env[key];
  return typeof value === "string" ? value.trim() : fallback;
}

/**
 * 実行時（Cloud Run環境変数）からアフィリエイト設定を読み取る。
 * Server Component から呼び出すことで、Docker再ビルドなしで環境変数変更を即時反映できる。
 */
export function getRuntimeAffiliateConfig(
  env: Record<string, string | undefined> = process.env
): AffiliateConfig {
  return {
    amazon: {
      mode: readMode(
        readDynamicEnv(env, "NEXT_PUBLIC_AMAZON_AFFILIATE_MODE"),
        ["direct", "moshimo", "search_only"] as const,
        "direct"
      ),
      associateTag: readDynamicEnv(env, "NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG"),
      moshimo: {
        a_id: readDynamicEnv(env, "NEXT_PUBLIC_MOSHIMO_AMAZON_A_ID"),
        p_id: readDynamicEnv(env, "NEXT_PUBLIC_MOSHIMO_AMAZON_P_ID", "170"),
        pc_id: readDynamicEnv(env, "NEXT_PUBLIC_MOSHIMO_AMAZON_PC_ID", "185"),
        pl_id: readDynamicEnv(env, "NEXT_PUBLIC_MOSHIMO_AMAZON_PL_ID", "4062"),
      },
    },
    rakuten: {
      mode: readMode(
        readDynamicEnv(env, "NEXT_PUBLIC_RAKUTEN_AFFILIATE_MODE"),
        ["moshimo", "direct", "search_only"] as const,
        "moshimo"
      ),
      affiliateId: readDynamicEnv(env, "NEXT_PUBLIC_RAKUTEN_AFFILIATE_ID"),
      moshimo: {
        a_id: readDynamicEnv(env, "NEXT_PUBLIC_MOSHIMO_RAKUTEN_A_ID"),
        p_id: readDynamicEnv(env, "NEXT_PUBLIC_MOSHIMO_RAKUTEN_P_ID", "54"),
        pc_id: readDynamicEnv(env, "NEXT_PUBLIC_MOSHIMO_RAKUTEN_PC_ID", "54"),
        pl_id: readDynamicEnv(env, "NEXT_PUBLIC_MOSHIMO_RAKUTEN_PL_ID", "616"),
      },
    },
    yahoo: {
      mode: readMode(
        readDynamicEnv(env, "NEXT_PUBLIC_YAHOO_AFFILIATE_MODE"),
        ["moshimo", "valuecommerce", "search_only"] as const,
        "moshimo"
      ),
      moshimo: {
        a_id: readDynamicEnv(env, "NEXT_PUBLIC_MOSHIMO_YAHOO_A_ID"),
        p_id: readDynamicEnv(env, "NEXT_PUBLIC_MOSHIMO_YAHOO_P_ID", "1225"),
        pc_id: readDynamicEnv(env, "NEXT_PUBLIC_MOSHIMO_YAHOO_PC_ID", "1925"),
        pl_id: readDynamicEnv(env, "NEXT_PUBLIC_MOSHIMO_YAHOO_PL_ID", "18502"),
      },
      valuecommerce: {
        sid: readDynamicEnv(env, "NEXT_PUBLIC_VC_YAHOO_SID"),
        pid: readDynamicEnv(env, "NEXT_PUBLIC_VC_YAHOO_PID"),
      },
    },
  };
}

/**
 * デフォルト設定（テストやローカルフォールバック用）。
 * 本番の Cloud Run では getRuntimeAffiliateConfig() が環境変数を実行時読み取りします。
 */
export const AFFILIATE_CONFIG: AffiliateConfig = getRuntimeAffiliateConfig();
