import type { Metadata, Viewport } from "next";
import { A8LinkManager } from "@/components/A8LinkManager";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { getRuntimeAnalyticsConfig, getRuntimeSiteUrl } from "@/config/runtime";
import "./globals.css";

export const dynamic = "force-dynamic";

const siteTitle =
  "実質トータルコスト（TCO）シミュレーター｜家庭用・SOHOプリンター複合機";
const siteDescription =
  "本体価格だけでなく、使用年数に応じたインク代・電気代を合算して実質コスパの良いプリンター複合機を透明な計算根拠とともに比較できる無料シミュレーター。";

export function generateMetadata(): Metadata {
  const siteUrl = getRuntimeSiteUrl();
  const { googleSiteVerification } = getRuntimeAnalyticsConfig();
  let metadataBase: URL;
  try {
    metadataBase = new URL(siteUrl);
  } catch {
    metadataBase = new URL("http://localhost:3000");
  }

  return {
    metadataBase,
    title: siteTitle,
    description: siteDescription,
    alternates: {
      canonical: "/",
    },
    ...(googleSiteVerification
      ? {
          verification: {
            google: googleSiteVerification,
          },
        }
      : {}),
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      type: "website",
      locale: "ja_JP",
      siteName: "実質トータルコスト（TCO）シミュレーター",
      title: siteTitle,
      description: siteDescription,
      url: "/",
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: "実質トータルコスト（TCO）シミュレーター — 本体価格＋インク代＋電気代を合算比較",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: siteTitle,
      description: siteDescription,
      images: ["/og-image.png"],
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { gaMeasurementId } = getRuntimeAnalyticsConfig();

  return (
    <html lang="ja">
      <head>
        {/* A8.net Link Manager */}
        <A8LinkManager />
        {/* ここに今後 NAINS AFFILIATE (LinkSwitch) のコードを追加予定 */}
      </head>
      <body className="min-h-screen overflow-x-clip">
        {children}
        <GoogleAnalytics measurementId={gaMeasurementId} />
      </body>
    </html>
  );
}
