import { ExternalLink, ShieldCheck, UserRound } from "lucide-react";

interface SiteFooterProps {
  disclaimer: string;
  lastUpdated: string;
}

const CONTACT_X_URL = "https://x.com/kaden_tco_sim";

export function SiteFooter({ disclaimer, lastUpdated }: SiteFooterProps) {
  return (
    <footer className="space-y-4 text-xs leading-relaxed text-slate-600">
      {/* ページ内クイックナビ */}
      <nav
        aria-label="サイト情報・ポリシー一覧"
        className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[11px] font-semibold text-slate-600"
      >
        <a href="#guide" className="hover:text-blue-700 hover:underline">
          選び方・損益分岐点ガイド
        </a>
        <a href="#disclaimer" className="hover:text-blue-700 hover:underline">
          免責事項・PR表記
        </a>
        <a href="#about" className="hover:text-blue-700 hover:underline">
          運営者情報・お問い合わせ
        </a>
        <a href="#privacy" className="hover:text-blue-700 hover:underline">
          プライバシーポリシー
        </a>
      </nav>

      {/* 免責事項・PR表記 */}
      <section
        id="disclaimer"
        aria-labelledby="disclaimer-heading"
        className="rounded-xl border border-slate-200 bg-white p-4"
      >
        <h2
          id="disclaimer-heading"
          className="text-xs font-bold text-slate-900 sm:text-sm"
        >
          計算条件・免責事項・PR表記
        </h2>
        <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600 sm:text-xs">
          {disclaimer}
        </p>
        <p className="mt-2 text-[11px] leading-relaxed text-slate-600 sm:text-xs">
          当サイトは、Amazonアソシエイト・もしもアフィリエイト・楽天アフィリエイト・バリューコマース等のアフィリエイトプログラム（PR）に参加しており、適格販売により紹介料を得る場合があります。なお、ランキングの並び順および試算金額はすべて公開スペックと計算式のみに基づいて自動算出しており、紹介料の有無や料率による順位操作は一切行っていません。
        </p>
        <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600 sm:text-xs">
          試算結果は調査時点（{lastUpdated}
          ）の公開仕様・参考価格に基づく目安値です。最新の販売価格・在庫・仕様・消耗品価格については、必ず各販売店およびメーカー公式サイトをご確認ください。当サイトの情報を利用したことにより生じた損害等について、運営者は一切の責任を負いかねます。
        </p>
      </section>

      {/* 運営者情報・お問い合わせ先 + プライバシーポリシー */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <section
          id="about"
          aria-labelledby="about-heading"
          className="rounded-xl border border-slate-200 bg-white p-4"
        >
          <div className="flex items-center gap-1.5">
            <UserRound className="h-4 w-4 shrink-0 text-blue-600" />
            <h2
              id="about-heading"
              className="text-xs font-bold text-slate-900 sm:text-sm"
            >
              運営者情報・お問い合わせ
            </h2>
          </div>
          <dl className="mt-2.5 space-y-2 text-[11px] sm:text-xs">
            <div>
              <dt className="font-semibold text-slate-800">運営者</dt>
              <dd className="mt-0.5 text-slate-600">
                家電TCO検証ラボ（@kaden_tco_sim）
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-800">サイトの目的</dt>
              <dd className="mt-0.5 text-slate-600">
                本体価格だけでなく、使用年数に応じたインク代・フィルター代・電気代を透明な計算根拠とともに可視化し、使い方に合った納得の家電選びを支援することを目的としています。
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-800">お問い合わせ先</dt>
              <dd className="mt-1">
                <a
                  href={CONTACT_X_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-100"
                >
                  <span>X（@kaden_tco_sim）へ連絡する</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                </a>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  掲載スペックの誤記のご指摘、追加してほしい機種・カテゴリのご要望、その他お問い合わせは上記 X アカウントの DM またはリプライよりご連絡ください。
                </p>
              </dd>
            </div>
          </dl>
        </section>

        <section
          id="privacy"
          aria-labelledby="privacy-heading"
          className="rounded-xl border border-slate-200 bg-white p-4"
        >
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            <h2
              id="privacy-heading"
              className="text-xs font-bold text-slate-900 sm:text-sm"
            >
              プライバシーポリシー
            </h2>
          </div>
          <div className="mt-2.5 space-y-2 text-[11px] leading-relaxed text-slate-600 sm:text-xs">
            <p>
              <span className="font-semibold text-slate-800">
                1. 情報の取得と利用目的：
              </span>
              当サイトの試算機能はログイン不要・個人情報入力不要で利用できます。未ログイン時の「お気に入り比較保存」はお使いのブラウザ内（localStorage）にのみ保存されます。任意でGoogleログインを利用された場合、Firebase
              Authentication を通じて認証情報（メールアドレス・識別ID）を取得し、ご本人が保存した比較条件を
              Cloud Firestore へ同期する目的にのみ利用します。
            </p>
            <p>
              <span className="font-semibold text-slate-800">
                2. データの管理と削除：
              </span>
              保存した比較データは「比較一覧」からいつでも削除できます。法令に基づく場合を除き、取得した情報を第三者へ提供することはありません。
            </p>
            <p>
              <span className="font-semibold text-slate-800">
                3. 外部リンク・Cookie 等：
              </span>
              当サイト内の商品リンク先（Amazon・楽天市場・Yahoo!ショッピング等）での閲覧・購入に伴うCookieや個人情報の取扱いは、各事業者のプライバシーポリシーに準拠します。本ポリシーに関するお問い合わせも上記
              X アカウントにて受け付けています。
            </p>
          </div>
        </section>
      </div>

      <p className="text-center text-[11px] text-slate-400">
        © {lastUpdated.slice(0, 4) || "2026"} 家電TCO検証ラボ（@kaden_tco_sim）
      </p>
    </footer>
  );
}
