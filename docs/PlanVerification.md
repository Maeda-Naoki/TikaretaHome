# 料金・機能変更時の照合手順

1. Stripe の本番 Prices を読み取り専用で確認する。下表の lookup key ごとに有効な価格、JPY、請求周期を記録し、Tikareta の `src/lib/stripe/server.ts`、`e2e/stripe-live/helpers/stripe-client.ts`、特商法表記と比較する。スタブやテスト環境だけでは本番確認済みとしない。
2. 割引額は月額 × 12 − 年額、割引率は割引額 ÷ (月額 × 12) で再計算する。表示は整数％に四捨五入する。差異があれば公開前に原因を確認し、表示修正のために課金設定を変更しない。
3. Tikareta の登録画面、診断画面、各機能のページと API のプラン判定を照合する。Google と LINE（設定時）、Free の今週の統計、招待者への特典（初回課金成立後）、シェアカード（Free は緑、Standard 以上は5色）、Pro 限定のパターン・トレンド分析を確認する。商品定義だけでは提供中とせず、ストアから実際に使えるか確認する。追加テンプレート・カスタムコピーは検討中。
4. 両言語で Tikareta のプラン選択・比較・解約画面、診断、ストア、docs/BUSINESS_MODEL.md と docs/FEATURES.md を更新する。公式サイトの src/data/pricing.ts、features.ts、translations の FAQ・料金・機能・ロードマップを照合する。公式サイトで `pnpm build`、`pnpm test`、`pnpm test:e2e` を実行する。
5. 公開後は日本語と英語のトップ・料金ページで月払いと年払いを切り替え、登録ボタンから検証用アカウントで進む。アプリのプラン選択と Stripe Checkout でプラン名・税込金額・周期・無料期間（月払い7日、年払いなし）と初回請求額を4通り確認する。購入やトライアルを確定せず、日時・環境・言語・照合結果を Issue に記録する。

| プラン | 月額キー | 年額キー | 月額 | 年額 | 年間差額 | 割引率 |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Standard | standard_monthly | standard_annual | ¥300 | ¥2,400 | ¥1,200 | 約33% |
| Pro | pro_monthly | pro_annual | ¥500 | ¥4,800 | ¥1,200 | 20% |
