# Tikareta おさんぽ図鑑の投稿手順

[素材一覧](../public/walking-types/manifest.json) はアプリの `DogTypeId` で引く。配信先はサイトの `/walking-types/manifest.json`。画像ファイル名はこの JSON からの相対パス。アプリに取り込む場合はディレクトリごと同じ版を使う。番号や配列位置をキーにしない。

1. `nameJa` または `nameEn` で探し、フィードには `posts.feed.filename`（1080×1350）、ストーリーズには `posts.story.filename`（1080×1920）を選ぶ。投稿は日本語。切り抜きや自動拡大はオフにする。
2. 投稿の代替テキストには `postAlt` を貼る。入力欄がない場合は本文にもタイプ名・一言・診断案内を書く。`image` と `alt` はイラスト単体のSVGを利用するための項目。サイトはフィード用PNGのイラスト部分を表示し、隣の見出しと内容が重なるので空の alt を使う。
3. 投稿本文やリンクスタンプに診断先を設定する。画像下部の矢印自体は押せない。スタンプは文字やイラストに重ねず、投稿画面で確認する。

## 診断への誘導と集計

[5問の簡易診断](https://tikareta-home.luckyretriever.app/#quiz) へのリンクに下記のように計測パラメータを付ける。投稿前に診断が表示されることを確認する。

```text
https://tikareta-home.luckyretriever.app/?utm_source=instagram&utm_medium=social&utm_campaign=walking_types&utm_content=shade-hunter_story#quiz
```

最後の値は一覧の `posts[形式].utm_content` を使い、媒体名は投稿先に合わせる。フィードで直接リンクできない場合はプロフィールのリンク集でタイプごとに項目を分ける。共通リンクから投稿を推定しない。

同一媒体・形式・集計期間（例として投稿後7日間）で次の列を記録する。

| 投稿日 | 投稿ID | 媒体 | utm_content | リーチ | 保存数 | 保存率 | 簡易診断への遷移数 |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| | | | | | | | |

保存率は SNS 管理画面の保存数合計 ÷ リーチ合計 × 100。リーチ 0 や保存数が取得できない形式は集計対象外。遷移数は簡易診断を入口とするセッション数を上記 UTM で絞り、タイプ別に集計する。計測環境が未対応なら欠測とし、リンクタップや診断完了とは区別する。個人情報や回答を URL に入れない。

## 編集と書き出し

- [copy.mjs](../scripts/walking-types/copy.mjs) に正式名、掲載順、一言を保存。アプリの [types.ts](https://github.com/Maeda-Naoki/Tikareta/blob/HEAD/src/lib/diagnosis/types.ts) の定義（確認時の Git blob `75884e927c1497e3a704a7d1d80ab40081a4f56a`）に準拠。日本語は `nameJa`、英語はサイトの簡易診断と同じ表示名（`src/data/quiz.ts`）を使用。
- 一言は改行を含めず38文字以内で入力する。[quote.mjs](../scripts/walking-types/quote.mjs) で改行位置を選び、書き出し時に実際の描画幅を確認する。左右64pxの余白を確保し、48pxで収まらない場合は2行に分ける。2行にも収まらない場合はエラーに表示されたタイプの原稿を短くする。原稿エラー時は既存の投稿画像を上書きしない。
- [art.mjs](../scripts/walking-types/art.mjs) の各 ID で絵の説明、背景色、シルエット、アイコンを編集する。SVG は単体でもベクター編集可能。再生成で上書きされるので変更は原画コードにも反映する。
- 投稿用の完成PNGを差し替えるときは、タイプIDと形式に対応する既存のファイル名で保存する。サイトではフィード用PNGの上端から350〜1070pxの範囲を表示するため、その範囲にイラストが収まることを確認する。
- リポジトリ直下で Node.js 24 と pnpm を使用し、`pnpm install --frozen-lockfile` → `pnpm social` → `pnpm test`。`pnpm social` は完成PNGのサイズを検証し、SVGと一覧を書き出す。変更した素材と一覧を一緒にコミットする。
- [export.mjs](../scripts/walking-types/export.mjs) の `poster` は共通テンプレート。テンプレートから書き出す場合は `pnpm social --render-posters` を実行すると、完成PNGも上書きする。その際は Google Fonts の固定コミットから TTF を取得して SHA-256 を照合する。プロキシが必要なら `NODE_USE_ENV_PROXY=1` を指定する。オフラインでは同じファイルを `scripts/.fonts/ZenKakuGothicNew-Black.ttf` に置く。
- `pnpm test` はファイル名、寸法、一覧の SHA-256 を照合する。`pnpm social:check` は完成PNGを読み込み、SVGと一覧をメモリ上で再生成して保存済みの版と比較する。どちらも CI で実行する。
- 確認時は各 PNG をブラウザーで幅360px、高さ自動、等倍で表示する。幅360pxでは一言は16px、診断案内は14px。実機の SNS 操作領域は媒体やバージョンで異なるため、投稿前にも確認する。

## 制作と利用範囲

- ゴールデンレトリバーのシルエットを14タイプの行動に合わせてSVGで描いた。小物、背景、投稿の一言、レイアウトは #166 で Tikareta 向けに制作。公式 SNS、サイト、アプリでの複製・編集・掲載を想定。名称はプロジェクト既存のもの。第三者への商標利用許諾や素材の再配布ライセンスは設定していない。
- 文字は [Zen Kaku Gothic New Black](https://github.com/google/fonts/tree/main/ofl/zenkakugothicnew) を使用。[SIL Open Font License 1.1](../public/fonts/Zen-Kaku-Gothic-New-OFL.txt) により商用画像にも利用可能。投稿 PNG はラスタライズ済みでフォントファイルを含まない。フォント自体を配布する場合は著作権表示とライセンスを同梱する。
