# handson-hub

seekseep のハンズオン教材をまとめて配信するサイト。Cloudflare Workers（静的アセット）で公開する。

- トップページ（一覧・カテゴリ）: `hub/`（Astro）
- 各ハンズオン: `handsons/<slug>/`（handson-builder 形式の Starlight サイトをそのままコピーしたもの）。`/<slug>/` で配信する
- 共通の設定（ドメイン・広告・GA）と、各ハンズオンに差し込むヘッダー/フッター: `packages/shared/`

各ハンズオンは元のリポジトリから **1 回だけコピーして取り込んだ** もの。サブモジュールではなく、元のリポジトリへの追従もしない。
以後の修正はこのリポジトリの `handsons/<slug>/` で行う。取り込み元のコミットは `hub/src/data/handsons.json` の `importedCommit` に残している。

## 使い方

```sh
pnpm install
pnpm run build          # 全ハンズオン + hub をビルドして dist/ にまとめる（2 分ほど）
node scripts/build.mjs url-generator-handson   # 1 本だけ作り直す（hub も作り直す）
pnpm run dev            # トップページだけ開発サーバーで見る
cd handsons/<slug>/site && pnpm dev   # 1 本のハンズオンを開発サーバーで見る
```

## 設定（環境変数）

`packages/shared/config.mjs` で読む。Cloudflare のビルド環境変数に入れる。

| 変数 | 内容 |
| --- | --- |
| `HUB_SITE` | 公開 URL（例: `https://example.com`）。canonical・sitemap・OGP に使う |
| `HUB_NAME` | サイト名（既定: ハンズオン教材まとめ） |
| `ADSENSE_CLIENT` | AdSense のパブリッシャー ID（`ca-pub-...`）。空のあいだは広告タグと ads.txt を出さない |
| `ADSENSE_SLOT_FOOTER` | 記事下・一覧下の広告ユニットのスロット ID。空なら自動広告だけ |
| `GA_MEASUREMENT_ID` | GA4 の測定 ID（`G-...`）。空なら出さない |
| `AD_DELAY_DAYS` | 公開から何日たったら広告を出すか（既定: 7） |

## 広告を出すページ

- 広告を出すのは **各ハンズオンのページだけ**。トップページなど hub のページには出さない（AdSense の所有確認の meta だけ置く）
- 各ハンズオンは `hub/src/data/handsons.json` の `publishedAt`（公開日）から **7 日たってから** 広告が出る
  - ビルドの時点で 7 日たっていれば AdSense のスクリプトをそのまま入れる
  - まだなら、ブラウザで日付を見て 7 日たっていたら読み込む。ビルドし直さなくても、その日から広告が出る
- 今ある 15 本の `publishedAt` は、元リポジトリの最初のコミットの日にしてある。新しく取り込んだハンズオンは取り込んだ日が入るので、実際の公開日に直す

## 新しいハンズオンを足す

handson-builder 形式（`site/astro.config.mjs` がある）のリポジトリをローカルに clone して:

```sh
node scripts/import-handson.mjs ../path/to/new-handson
```

`handsons/<slug>/` にコピーし、`astro.config.mjs` に共通の差し込み（`site`・`head`・`components`）を足し、`hub/src/data/handsons.json` に追記する。
追記されたエントリの `category`（`ai` / `web` / `backend` / `security` / `infra` / `game` / `office`）は手で入れる。

## デプロイ（当分は手元から手動）

初回だけ Cloudflare にログインする:

```sh
pnpm install
pnpm exec wrangler login
```

デプロイするたびに（環境変数は `.env` などに入れて読み込んでおく）:

```sh
export HUB_SITE=https://<取ったドメイン>
export ADSENSE_CLIENT=ca-pub-...      # AdSense の審査に通ってから
pnpm run deploy                       # = pnpm run build && wrangler deploy
```

最初のデプロイで `handson-hub.<アカウント>.workers.dev` に出る。カスタムドメインは、
Cloudflare で取ったあと `wrangler.jsonc` の `routes` のコメントを外してドメインを入れ、もう一度デプロイする。

あとで自動にするときは、Cloudflare の Workers Builds でこのリポジトリをつなぎ、
Build command に `pnpm run build`、Deploy command に `npx wrangler deploy` を入れる。
