import { getRuntimeAffiliateConfig, type AffiliateConfig } from "@/config/affiliate";

export interface FirebasePublicConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  databaseId?: string;
}

/**
 * Next.js のビルド時インライン置換を回避し、Cloud Run の実行時環境変数を
 * 確実にサーバー側で読み取るためのヘルパー。
 */
export function readRuntimeEnv(key: string): string {
  const env = process.env;
  const val = env[key];
  return typeof val === "string" ? val.trim() : "";
}

export function getRuntimeSiteUrl(): string {
  return (
    readRuntimeEnv("SITE_URL") ||
    readRuntimeEnv("NEXT_PUBLIC_SITE_URL") ||
    "http://localhost:3000"
  );
}

export function getRuntimeFirebaseConfig(): FirebasePublicConfig | null {
  const apiKey = readRuntimeEnv("NEXT_PUBLIC_FIREBASE_API_KEY");
  const authDomain = readRuntimeEnv("NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN");
  const projectId = readRuntimeEnv("NEXT_PUBLIC_FIREBASE_PROJECT_ID");
  const appId = readRuntimeEnv("NEXT_PUBLIC_FIREBASE_APP_ID");

  if (!apiKey || !authDomain || !projectId || !appId) {
    return null;
  }

  const databaseId = readRuntimeEnv("NEXT_PUBLIC_FIREBASE_DATABASE_ID");

  return {
    apiKey,
    authDomain,
    projectId,
    storageBucket: readRuntimeEnv("NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET"),
    messagingSenderId: readRuntimeEnv(
      "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID"
    ),
    appId,
    ...(databaseId ? { databaseId } : {}),
  };
}

export interface AnalyticsPublicConfig {
  gaMeasurementId: string;
  googleSiteVerification: string;
}

const DEFAULT_GA_MEASUREMENT_ID = "G-CH5N1CFV0X";
const DEFAULT_GOOGLE_SITE_VERIFICATION =
  "T6Anqv6_0YX1rcKOvBP5QTv5POopkrI_kTklvxCRx94";

export function getRuntimeAnalyticsConfig(): AnalyticsPublicConfig {
  return {
    gaMeasurementId:
      readRuntimeEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID") ||
      DEFAULT_GA_MEASUREMENT_ID,
    googleSiteVerification:
      readRuntimeEnv("NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION") ||
      DEFAULT_GOOGLE_SITE_VERIFICATION,
  };
}

export function getServerRuntimeConfig(): {
  siteUrl: string;
  affiliateConfig: AffiliateConfig;
  firebaseConfig: FirebasePublicConfig | null;
} {
  return {
    siteUrl: getRuntimeSiteUrl(),
    affiliateConfig: getRuntimeAffiliateConfig(),
    firebaseConfig: getRuntimeFirebaseConfig(),
  };
}
