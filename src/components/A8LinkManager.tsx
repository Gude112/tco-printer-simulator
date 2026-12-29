"use client";

import Script from "next/script";

declare global {
  interface Window {
    a8linkmgr?: (config: { config_id: string }) => void;
  }
}

const A8_LINK_MANAGER_CONFIG_ID = "FVeSyC6VBDl8HSfPmqfI";

export function A8LinkManager() {
  return (
    <>
      {/* A8.net Link Manager */}
      <Script
        src="https://statics.8me.jp/a8link/a8linkmgr.js"
        strategy="afterInteractive"
        onLoad={() => {
          if (typeof window.a8linkmgr === "function") {
            window.a8linkmgr({ config_id: A8_LINK_MANAGER_CONFIG_ID });
          }
        }}
      />
      {/* ここに今後 NAINS AFFILIATE (LinkSwitch) のコードを追加予定 */}
    </>
  );
}
