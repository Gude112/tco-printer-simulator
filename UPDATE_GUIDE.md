# 定期データ更新ガイド（`UPDATE_GUIDE.md`）

当サイトは有料APIやスクレイピングを使わず、ローカルJSONファイル（`src/data/*.json`）で価格・スペックを管理しています。
月1回（または四半期ごと）に以下の手順で更新することで、コストゼロ・規約準拠のまま最新に近い参考価格を維持できます。

## 対象ファイル
- `src/data/printers.json`（プリンター複合機）
- `src/data/humidifiers.json`（加湿器）
- `src/data/microwaves.json`（電子レンジ）
- `src/data/earbuds.json`（ワイヤレスイヤホン）
- `src/data/vacuums.json`（コードレス掃除機）
- `src/data/aircons.json`（エアコン：6畳・10畳・14畳）
- 連動チェック対象：`src/data/comparePages.json`（参照IDと `lastUpdated`）

---

## 更新手順

### 1. 相場・廃盤・消耗品価格の確認
各カテゴリについて、以下を確認します。
1. **本体参考価格（`upfrontPrice`）**：価格.com の売れ筋ランキング・最安相場を確認し、現在の実売相場から大きくズレている機種を洗い出す。
2. **廃盤・後継機種**：メーカー公式サイトで生産終了（廃盤）や後継機発売がないか確認する。
   - ※既存機種を削除する場合は、`src/data/comparePages.json` の `productIds` に参照が残っていないか必ず確認する。
3. **消耗品・ランニングコスト**：メーカー公式仕様でインク単価（`monoCostPerPage` / `colorCostPerPage`）、年間消耗品費（`annualConsumableCost`）、消費電力（W / kWh）、希望小売価格の変更がないか確認する。
4. **最終更新日（`lastUpdated`）**：更新を実施したカタログの `lastUpdated` を `YYYY-MM-DD` 形式で当日の日付に更新する。
   - サイト上では自動的に **`〇年〇月時点の参考価格`** としてヘッダーやフッターに反映されます。
   - `comparePages.json` の `lastUpdated` も必要に応じて更新する。

### 2. 差分レポートを先に確認してから反映する
JSONファイルを直接書き換える前に、必ず以下の一覧を **差分の表形式** で確認・承認してから反映します。
- カテゴリ / 機種ID / 機種名
- 変更項目（`upfrontPrice`、`annualConsumableCost`、廃盤など）
- 変更前 → 変更後（差額）
- 参照元メモ（`specSourceNote`）

### 3. 検証コマンドを実行する
変更を反映したら、リポジトリ直下で以下を実行し、すべてエラー0件であることを確認します。

```bash
npm run validate:data
npm test
npm run typecheck
npm run build
```

- `npm run validate:data`：全5カタログ＋`comparePages.json` のJSON構文、`lastUpdated` 日付形式、ID重複、必須項目の抜け、`upfrontPrice > 0`、`productIds` 参照整合性を一括チェックします。

### 4. デプロイ・Git反映
検証がすべて通ったら、Cloud Run へデプロイし、Git へコミット・プッシュします（手順は `GEMINI.md` の Starter Tier `--no-build` 規定に従う）。

---

## Antigravity への定期依頼テンプレート（コピペ用）

```text
UPDATE_GUIDE.md の手順に沿って、src/data/*.json の定期データ更新を行ってください。

1. 価格.comの売れ筋・最安相場から各機種の upfrontPrice を確認する
2. メーカー公式で廃盤・後継機種・消耗品価格・スペックの変更がないか確認する
3. いきなりJSONを書き換えず、まずは変更点がある機種を「差分一覧表（変更前 → 変更後・出典）」で報告し、承認後に反映する
4. 反映時は該当カタログの lastUpdated（YYYY-MM-DD）も更新する
5. npm run validate:data、npm test、npm run typecheck、npm run build をすべて通過させてから報告する
```
