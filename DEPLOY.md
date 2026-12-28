# Cloud Run 本番デプロイ & Firebase / ASP連携ガイド

本アプリは **Cloud Run の実行時環境変数を動的読み込み** する構成になっているため、最初に環境変数なしで公開したあと、Cloud Run の管理画面から環境変数を追加・保存するだけで **再ビルドやコード変更なし** に以下を順次有効化できます。

- 本番URLによる OGP / X Card（`NEXT_PUBLIC_SITE_URL`）
- Googleログイン＋Firestore同期（`NEXT_PUBLIC_FIREBASE_*`）
- Amazon / 楽天 / Yahoo!ショッピングのアフィリエイトID（全6機種×3モールへ一括反映）

---

## Step 1. まずはそのまま Cloud Run へ公開（環境変数なしOK）

ID未設定の状態でも、全機能（TCO計算・絞り込み・`localStorage` 比較保存・実モール型番検索リンク・PR表記・Xシェア）が動作します。

### 方法A：GitHub連携で Cloud Run へデプロイ（`gcloud` 不要・おすすめ）
1. 本フォルダを GitHub リポジトリへプッシュする（`.gitignore` / `.dockerignore` 設定済み）。
2. Google Cloud コンソールで **Cloud Run → サービスを作成** を開く。
3. **「リポジトリから継続的にデプロイ」** を選択し、GitHub リポジトリを接続。
4. ビルドタイプで **「Dockerfile」** を選択（リポジトリ直下の `Dockerfile` を自動検出）。
5. 以下の推奨設定で作成：
   - リージョン: `asia-northeast1`（東京）
   - 認証: **「未認証の呼び出しを許可」**（公開Webアプリのため）
   - ポート: `8080`
   - メモリ / CPU: `512 MiB` / `1 vCPU`（最小インスタンス `0` で無料枠・低コスト運用）
   - ヘルスチェック（任意）: `GET /api/health`
6. 発行されたURL（例：`https://tco-printer-xxxx.asia-northeast1.run.app`）を控える。

### 方法B：`gcloud` CLI でデプロイする場合
```bash
gcloud run deploy tco-printer-simulator \
  --source . \
  --region asia-northeast1 \
  --allow-unauthenticated \
  --port 8080 \
  --memory 512Mi \
  --min-instances 0
```

---

## Step 2. 公開URL確定後：OGP（Xシェアカード）を本番URLへ切り替え

Cloud Run コンソールの **「新しいリビジョンの編集とデプロイ」→「変数とシークレット」** で以下を追加してデプロイします（再ビルド不要）。

| 環境変数名 | 設定値の例 | 用途 |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://あなたのCloudRunドメイン` | `og:image`・`twitter:image` の絶対URL解決 |

> 確認ポイント：公開後、ブラウザで `https://あなたのドメイン/og-image.png` が表示されることと、X（旧Twitter）の投稿作成画面にURLを貼って1200×630のカードが出ることを確認してください。

---

## Step 3. Firebase（Googleログイン＋Firestore比較保存）を有効化

未設定時は自動でブラウザ内 `localStorage` 保存として動作します。クラウド同期を有効にする手順は以下の通りです。

1. Firebase コンソールでプロジェクトを作成し、Webアプリを追加して設定値6つを取得する。
2. **Authentication → Sign-in method** で **「Google」** を有効化する。
3. **Authentication → Settings → 承認済みドメイン** に、Cloud Run の公開ドメイン（独自ドメイン利用時はそれも）を追加する。
4. **Firestore Database** を本番モードで作成する（リージョン：`asia-northeast1` 推奨）。
5. **Firestore → ルール** に本リポジトリの `firestore.rules` の内容を貼り付けて公開する（ログイン本人の `users/{uid}/comparisons/*` のみ読み書き許可）。
6. Cloud Run の環境変数に以下の6項目を追加してリビジョン更新する：

| 環境変数名 | 必須 | 説明 |
| --- | --- | --- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | 必須 | Firebase Web API Key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | 必須 | `xxx.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | 必須 | Firebase Project ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | 必須 | Firebase App ID |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | 任意 | `xxx.firebasestorage.app` |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | 任意 | Messaging Sender ID |

---

## Step 4. ASP審査通過後：アフィリエイトIDを一括反映

公開したサイトで各ASP（Amazonアソシエイト／もしもアフィリエイト／楽天アフィリエイト／バリューコマース）の提携承認が下りたら、Cloud Run の環境変数へIDを追加するだけで **全6機種×3モール（計18本）が一括でアフィリエイトリンク化** されます。

### 1. Amazon
- **Amazonアソシエイト直提携を使う場合**（初期モード）
  - `NEXT_PUBLIC_AMAZON_AFFILIATE_MODE=direct`
  - `NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG=あなたのタグ-22`
- **もしもアフィリエイト（Amazon）を使う場合**
  - `NEXT_PUBLIC_AMAZON_AFFILIATE_MODE=moshimo`
  - `NEXT_PUBLIC_MOSHIMO_AMAZON_A_ID=発行されたa_id`
  - `NEXT_PUBLIC_MOSHIMO_AMAZON_P_ID=170`（管理画面の値と異なる場合は上書き）
  - `NEXT_PUBLIC_MOSHIMO_AMAZON_PC_ID=185`
  - `NEXT_PUBLIC_MOSHIMO_AMAZON_PL_ID=4062`

### 2. 楽天市場
- **もしもアフィリエイト（楽天）を使う場合**（初期モード）
  - `NEXT_PUBLIC_RAKUTEN_AFFILIATE_MODE=moshimo`
  - `NEXT_PUBLIC_MOSHIMO_RAKUTEN_A_ID=発行されたa_id`
  - `NEXT_PUBLIC_MOSHIMO_RAKUTEN_P_ID=54`
  - `NEXT_PUBLIC_MOSHIMO_RAKUTEN_PC_ID=54`
  - `NEXT_PUBLIC_MOSHIMO_RAKUTEN_PL_ID=616`
- **楽天アフィリエイト直提携を使う場合**
  - `NEXT_PUBLIC_RAKUTEN_AFFILIATE_MODE=direct`
  - `NEXT_PUBLIC_RAKUTEN_AFFILIATE_ID=発行されたhgc配下のID`

### 3. Yahoo!ショッピング
- **もしもアフィリエイト（Yahoo!）を使う場合**（初期モード）
  - `NEXT_PUBLIC_YAHOO_AFFILIATE_MODE=moshimo`
  - `NEXT_PUBLIC_MOSHIMO_YAHOO_A_ID=発行されたa_id`
  - `NEXT_PUBLIC_MOSHIMO_YAHOO_P_ID=1225`
  - `NEXT_PUBLIC_MOSHIMO_YAHOO_PC_ID=1925`
  - `NEXT_PUBLIC_MOSHIMO_YAHOO_PL_ID=18502`
- **バリューコマースを使う場合**
  - `NEXT_PUBLIC_YAHOO_AFFILIATE_MODE=valuecommerce`
  - `NEXT_PUBLIC_VC_YAHOO_SID=発行されたsid`
  - `NEXT_PUBLIC_VC_YAHOO_PID=発行されたpid`

---

## ローカル検証手順（standalone）
```powershell
npm test
npm run typecheck
npm run build
Copy-Item -Path .next\static -Destination .next\standalone\.next\static -Recurse -Force
Copy-Item -Path public -Destination .next\standalone\public -Recurse -Force
node .next/standalone/server.js
```
