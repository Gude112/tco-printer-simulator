import { describe, expect, it } from "vitest";
import catalogJson from "@/data/printers.json";
import {
  getRuntimeAffiliateConfig,
  type AffiliateConfig,
} from "@/config/affiliate";
import {
  buildAmazonSearchUrl,
  buildProductAffiliateLinks,
  buildRakutenSearchUrl,
  buildYahooSearchUrl,
} from "@/lib/affiliate";
import type { PrinterCatalog } from "@/types/product";

const catalog = catalogJson as PrinterCatalog;

const emptyConfig: AffiliateConfig = {
  amazon: {
    mode: "direct",
    associateTag: "",
    moshimo: { a_id: "", p_id: "170", pc_id: "185", pl_id: "4062" },
  },
  rakuten: {
    mode: "moshimo",
    affiliateId: "",
    moshimo: { a_id: "", p_id: "54", pc_id: "54", pl_id: "616" },
  },
  yahoo: {
    mode: "moshimo",
    moshimo: { a_id: "", p_id: "1225", pc_id: "1925", pl_id: "18502" },
    valuecommerce: { sid: "", pid: "" },
  },
};

describe("アフィリエイトリンク一括生成 (src/lib/affiliate.ts)", () => {
  it("ID未設定時は全6機種×3モールが各モールの通常の型番検索URLへフォールバックし、example.comを含まない", () => {
    for (const product of catalog.products) {
      const links = buildProductAffiliateLinks(product, emptyConfig);
      expect(links.amazon).toMatch(/^https:\/\/www\.amazon\.co\.jp\/s\?k=/);
      expect(links.rakuten).toMatch(
        /^https:\/\/search\.rakuten\.co\.jp\/search\/mall\//
      );
      expect(links.yahoo).toMatch(
        /^https:\/\/shopping\.yahoo\.co\.jp\/search\?p=/
      );
      expect(links.amazon).not.toContain("example.com");
      expect(links.rakuten).not.toContain("example.com");
      expect(links.yahoo).not.toContain("example.com");
    }
  });

  it("Amazon直提携タグを設定すると全6機種のAmazonURLにtagが一括付与される", () => {
    const config: AffiliateConfig = {
      ...emptyConfig,
      amazon: {
        ...emptyConfig.amazon,
        mode: "direct",
        associateTag: "myprinter-22",
      },
    };
    const url = buildAmazonSearchUrl("Canon G3390", config);
    expect(url).toBe(
      "https://www.amazon.co.jp/s?k=Canon%20G3390&tag=myprinter-22"
    );
  });

  it("もしもアフィリエイトのモール別4パラメータ（a_id/p_id/pc_id/pl_id）が3モール個別に反映される", () => {
    const moshimoAllConfig: AffiliateConfig = {
      amazon: {
        mode: "moshimo",
        associateTag: "",
        moshimo: { a_id: "1111111", p_id: "170", pc_id: "185", pl_id: "4062" },
      },
      rakuten: {
        mode: "moshimo",
        affiliateId: "",
        moshimo: { a_id: "2222222", p_id: "54", pc_id: "54", pl_id: "616" },
      },
      yahoo: {
        mode: "moshimo",
        moshimo: { a_id: "3333333", p_id: "1225", pc_id: "1925", pl_id: "18502" },
        valuecommerce: { sid: "", pid: "" },
      },
    };

    const product = catalog.products.find((p) => p.id === "canon-g3390")!;
    const links = buildProductAffiliateLinks(product, moshimoAllConfig);

    const amazonUrl = new URL(links.amazon);
    expect(amazonUrl.origin + amazonUrl.pathname).toBe(
      "https://af.moshimo.com/af/c/click"
    );
    expect(amazonUrl.searchParams.get("a_id")).toBe("1111111");
    expect(amazonUrl.searchParams.get("p_id")).toBe("170");
    expect(amazonUrl.searchParams.get("pc_id")).toBe("185");
    expect(amazonUrl.searchParams.get("pl_id")).toBe("4062");
    expect(amazonUrl.searchParams.get("url")).toBe(
      "https://www.amazon.co.jp/s?k=Canon%20G3390"
    );

    const rakutenUrl = new URL(links.rakuten);
    expect(rakutenUrl.searchParams.get("a_id")).toBe("2222222");
    expect(rakutenUrl.searchParams.get("p_id")).toBe("54");
    expect(rakutenUrl.searchParams.get("pc_id")).toBe("54");
    expect(rakutenUrl.searchParams.get("pl_id")).toBe("616");
    expect(rakutenUrl.searchParams.get("url")).toBe(
      "https://search.rakuten.co.jp/search/mall/Canon%20G3390/"
    );

    const yahooUrl = new URL(links.yahoo);
    expect(yahooUrl.searchParams.get("a_id")).toBe("3333333");
    expect(yahooUrl.searchParams.get("p_id")).toBe("1225");
    expect(yahooUrl.searchParams.get("pc_id")).toBe("1925");
    expect(yahooUrl.searchParams.get("pl_id")).toBe("18502");
    expect(yahooUrl.searchParams.get("url")).toBe(
      "https://shopping.yahoo.co.jp/search?p=Canon%20G3390"
    );
  });

  it("楽天直提携とバリューコマース（Yahoo!）方式のURLも正しく生成される", () => {
    const config: AffiliateConfig = {
      ...emptyConfig,
      rakuten: {
        ...emptyConfig.rakuten,
        mode: "direct",
        affiliateId: "rakuten-abc.123",
      },
      yahoo: {
        ...emptyConfig.yahoo,
        mode: "valuecommerce",
        valuecommerce: { sid: "9999999", pid: "888888888" },
      },
    };

    const rakutenUrl = buildRakutenSearchUrl("Brother MFC-J7110CDW", config);
    expect(rakutenUrl).toBe(
      `https://hb.afl.rakuten.co.jp/hgc/rakuten-abc.123/?pc=${encodeURIComponent(
        "https://search.rakuten.co.jp/search/mall/Brother%20MFC-J7110CDW/"
      )}`
    );

    const yahooUrl = new URL(
      buildYahooSearchUrl("Brother MFC-J7110CDW", config)
    );
    expect(yahooUrl.origin + yahooUrl.pathname).toBe(
      "https://ck.jp.ap.valuecommerce.com/servlet/referral"
    );
    expect(yahooUrl.searchParams.get("sid")).toBe("9999999");
    expect(yahooUrl.searchParams.get("pid")).toBe("888888888");
    expect(yahooUrl.searchParams.get("vc_url")).toBe(
      "https://shopping.yahoo.co.jp/search?p=Brother%20MFC-J7110CDW"
    );
  });

  it("商品側に個別URLが設定されている場合は自動生成より優先される", () => {
    const links = buildProductAffiliateLinks(
      {
        brand: "Canon",
        name: "G3390",
        searchKeyword: "Canon G3390",
        affiliateLinks: {
          amazon: "https://amzn.to/custom-override",
        },
      },
      emptyConfig
    );

    expect(links.amazon).toBe("https://amzn.to/custom-override");
    expect(links.rakuten).toBe(
      "https://search.rakuten.co.jp/search/mall/Canon%20G3390/"
    );
    expect(links.yahoo).toBe(
      "https://shopping.yahoo.co.jp/search?p=Canon%20G3390"
    );
  });

  it("Cloud Run 実行時環境変数から getRuntimeAffiliateConfig() がモール別IDを動的に読み取れる", () => {
    const runtimeCfg = getRuntimeAffiliateConfig({
      NEXT_PUBLIC_AMAZON_AFFILIATE_MODE: "direct",
      NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG: "cloudrun-22",
      NEXT_PUBLIC_RAKUTEN_AFFILIATE_MODE: "moshimo",
      NEXT_PUBLIC_MOSHIMO_RAKUTEN_A_ID: "4444444",
      NEXT_PUBLIC_YAHOO_AFFILIATE_MODE: "valuecommerce",
      NEXT_PUBLIC_VC_YAHOO_SID: "1234567",
      NEXT_PUBLIC_VC_YAHOO_PID: "765432100",
    });

    const product = catalog.products.find((p) => p.id === "canon-g3390")!;
    const links = buildProductAffiliateLinks(product, runtimeCfg);

    expect(links.amazon).toBe(
      "https://www.amazon.co.jp/s?k=Canon%20G3390&tag=cloudrun-22"
    );
    expect(links.rakuten).toContain("https://af.moshimo.com/af/c/click?");
    expect(links.rakuten).toContain("a_id=4444444");
    expect(links.yahoo).toContain(
      "https://ck.jp.ap.valuecommerce.com/servlet/referral?"
    );
    expect(links.yahoo).toContain("sid=1234567");
    expect(links.yahoo).toContain("pid=765432100");
  });

  it("getRakutenAffiliateUrl とデフォルト設定で全プリンターの楽天リンクが直提携形式になる", async () => {
    const { DEFAULT_RAKUTEN_AFFILIATE_ID, getRakutenAffiliateUrl } =
      await import("@/config/affiliate");
    const url = getRakutenAffiliateUrl("MFC-J7110CDW");
    const expectedSearch =
      "https://search.rakuten.co.jp/search/mall/MFC-J7110CDW/";
    expect(url).toBe(
      `https://hb.afl.rakuten.co.jp/hgc/${DEFAULT_RAKUTEN_AFFILIATE_ID}/?pc=${encodeURIComponent(expectedSearch)}`
    );

    const defaultCfg = getRuntimeAffiliateConfig({});
    expect(defaultCfg.rakuten.mode).toBe("direct");
    expect(defaultCfg.rakuten.affiliateId).toBe(
      "5b9ec8d0.c365af34.5b9ec8d1.8d42e04b"
    );

    for (const product of catalog.products) {
      const links = buildProductAffiliateLinks(product, defaultCfg);
      expect(links.rakuten).toMatch(
        /^https:\/\/hb\.afl\.rakuten\.co\.jp\/hgc\/5b9ec8d0\.c365af34\.5b9ec8d1\.8d42e04b\/\?pc=/
      );
    }
  });
});
