import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildAffiliateClickPayload,
  isLocalHostname,
  trackAffiliateClick,
  trackPageView,
  trackShareXClick,
} from "@/lib/analytics";

describe("GA4 analytics helper", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("localhost / ループバックアドレスを正しく判定する", () => {
    expect(isLocalHostname("localhost")).toBe(true);
    expect(isLocalHostname("127.0.0.1")).toBe(true);
    expect(isLocalHostname("::1")).toBe(true);
    expect(isLocalHostname("[::1]")).toBe(true);
    expect(isLocalHostname("devbox.local")).toBe(true);
    expect(isLocalHostname("tco-printer-simulator.cloud.run")).toBe(false);
  });

  it("affiliate_click のパラメータが期待通りのキーを持つ", () => {
    expect(
      buildAffiliateClickPayload({
        category: "printers",
        productId: "canon-g3390",
        mall: "amazon",
      })
    ).toEqual({
      category: "printers",
      product_id: "canon-g3390",
      mall: "amazon",
    });
  });

  it("localhost では gtag を呼び出さない", () => {
    const gtag = vi.fn();
    vi.stubGlobal("window", {
      location: {
        hostname: "localhost",
        href: "http://localhost:3000/",
      },
      gtag,
    });
    vi.stubGlobal("document", { title: "Local Test" });

    trackPageView("/");
    trackAffiliateClick({
      category: "printers",
      productId: "canon-g3390",
      mall: "amazon",
    });
    trackShareXClick("printers");

    expect(gtag).not.toHaveBeenCalled();
  });

  it("本番ドメインでは page_view / affiliate_click / share_x_click を送信する", () => {
    const gtag = vi.fn();
    vi.stubGlobal("window", {
      location: {
        hostname: "tco-printer-simulator.cloud.run",
        href: "https://tco-printer-simulator.cloud.run/humidifiers",
      },
      gtag,
    });
    vi.stubGlobal("document", { title: "加湿器 TCO" });

    trackPageView("/humidifiers");
    trackAffiliateClick({
      category: "humidifiers",
      productId: "cado-stem-700ih",
      mall: "rakuten",
    });
    trackShareXClick("humidifiers");

    expect(gtag).toHaveBeenCalledTimes(3);
    expect(gtag).toHaveBeenNthCalledWith(1, "event", "page_view", {
      page_path: "/humidifiers",
      page_location: "https://tco-printer-simulator.cloud.run/humidifiers",
      page_title: "加湿器 TCO",
    });
    expect(gtag).toHaveBeenNthCalledWith(2, "event", "affiliate_click", {
      category: "humidifiers",
      product_id: "cado-stem-700ih",
      mall: "rakuten",
    });
    expect(gtag).toHaveBeenNthCalledWith(3, "event", "share_x_click", {
      category: "humidifiers",
    });
  });
});
