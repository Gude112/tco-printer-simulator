import type { Metadata, Viewport } from "next";
import { A8LinkManager } from "@/components/A8LinkManager";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { getRuntimeAnalyticsConfig, getRuntimeSiteUrl } from "@/config/runtime";
import "./globals.css";

export const dynamic = "force-dynamic";

const siteTitle =
  "プリンター実質コスト（TCO）比較シミュレーター｜本体＋インク代・電気代を試算｜家電TCO検証ラボ";
const siteDescription =
  "家庭用・SOHO向けプリンター複合機を、本体価格だけでなくインク代・電気代まで含めた実質総額（TCO）で自動比較。印刷枚数や使用年数に合わせて本当に安い1台がわかります。";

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
      siteName: "家電TCO検証ラボ",
      title: siteTitle,
      description: siteDescription,
      url: "/",
      images: [
        {
          url: "/og?category=printers",
          width: 1200,
          height: 630,
          alt: siteTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: siteTitle,
      description: siteDescription,
      images: ["/og?category=printers"],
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

  const themeInitScript = `(function(){try{if(localStorage.getItem("tco-theme")==="dark"){document.documentElement.classList.add("dark");}}catch(e){}})();`;

  return (
    <html lang="ja" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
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
