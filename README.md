# handson-hub

seekseep のハンズオン教材をまとめて配信するサイト。Cloudflare Workers（静的アセット）で公開する。

GitHub をコンテンツの DB として使う。各ハンズオンは別のリポジトリで、このリポジトリはそれをサブモジュールで束ねて 1 つのサイトにビルドする。

| 何を | どこに（正本） |
| --- | --- |
| どのハンズオンがあるか | `.gitmodules`（`handsons/<slug>` のサブモジュール） |
| ハンズオンの情報（タイトル・説明・カテゴリ・公開日・公開範囲） | 各リポジトリ直下の `handson.json`（項目は `packages/shared/handson.schema.json`） |
| 本文・章・講義・画像 | 各リポジトリの `sections/` と `site/` |
| サムネイル（一覧のカード・OGP 画像） | 各リポジトリの `handson.json` の `thumbnail`（リポジトリ内のパス）。無ければこのリポジトリの `thumbnails/<slug>.jpg` |
| 一覧ページ・共通の設定（ドメイン・広告・GA）・差し込むフッター | このリポジトリの `hub/`・`packages/shared/` |

`handson.json` が無いリポジトリは限定・下書き扱いになり、サイトに出ない。

```
handson-hub/
├── .gitmodules                 # ハンズオンの一覧（サブモジュール）
├── handsons/<slug>/            # 各ハンズオンのリポジトリ（中身は書き換えない）
├── thumbnails/<slug>.jpg       # サムネイルの既定（1200x675）。handson.json の thumbnail があればそちらを使う
├── packages/shared/            # catalog.mjs（一覧を読む）・広告・共通フッター・handson.schema.json
├── hub/                        # トップページ（Astro）
├── scripts/prepare.mjs         # handsons/<slug> を .build/<slug> に写して設定を当てる
├── scripts/build.mjs           # 全部ビルドして dist/ にまとめる
└── wrangler.jsonc              # Cloudflare Workers（静的アセット）
```

ビルドのとき、サブモジュールは書き換えずに `.build/<slug>/` に写し、そちらで `site`・広告・フッターを当てて Astro でビルドする。
各ハンズオンは `/<slug>/` で配信する（元の GitHub Pages と同じパス）。

公開範囲（`visibility`）が `public` で `status` が `published` のものだけをビルドする。
`members`（権限を付けたユーザーだけ）・`unlisted`（限定公開 URL）は、ログインで見せる仕組み（Worker）ができるまで `INCLUDE_PRIVATE=1` のときだけビルドする。
`site/` がまだ無いリポジトリ（VBA シリーズなど）はとばす。

## 使い方

```sh
git clone --recurse-submodules https://github.com/seekseep/handson-hub
# clone 済みなら: git submodule update --init
pnpm install
pnpm run build          # 全ハンズオン + hub をビルドして dist/ にまとめる（2 分ほど）
node scripts/build.mjs url-generator-handson   # 1 本だけ作り直す（hub も作り直す）
pnpm run dev            # トップページだけ開発サーバーで見る
cd handsons/<slug>/site && pnpm install && pnpm dev   # 1 本のハンズオンを開発サーバーで見る
```

各ハンズオンを最新にする:

```sh
git submodule update --remote          # 全部、各リポジトリの main の最新に
git add handsons && git commit -m "ハンズオンを最新にする"
```

### private のリポジトリ

VBA シリーズなど private のリポジトリもサブモジュールに入っている。
手元では自分の GitHub の認証で取ってくるので、`gh auth setup-git` をしておけばそのまま `git submodule update --init` できる。

あとでビルドを自動にするときは、private のリポジトリを読めるトークンを渡す:

- GitHub の fine-grained personal access token（対象: handson のリポジトリ、権限: Contents の Read-only だけ）を作る
- ビルド環境のシークレット（例: `GH_TOKEN`）に入れ、ビルドの最初に
  `git config --global url."https://x-access-token:${GH_TOKEN}@github.com/".insteadOf "https://github.com/"` してから `git submodule update --init`

## サムネイル

一覧のカードと、各ハンズオンのページの OGP 画像（`og:image`・`twitter:image`）に使う。hub が `/thumbnails/<slug>.<拡張子>` に出す。

- 今ある 27 本の分は Figma の AI 画像生成で作り、`thumbnails/<slug>.jpg` に置いてある（1200x675、16:9）
- 差し替えるときは、そのハンズオンのリポジトリに画像を置き、`handson.json` に `"thumbnail": "thumbnail.jpg"` のようにパスを書く（jpg・png・webp）。こちらが優先される
- どちらも無ければ画像なしのカードになる

## 新しいハンズオンを足す

```sh
git submodule add https://github.com/seekseep/<slug> handsons/<slug>
```

そのリポジトリの直下に `handson.json` を置く（項目は `packages/shared/handson.schema.json`、例は他のハンズオンのもの）。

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
- 各ハンズオンは `handson.json` の `publishedAt`（公開日）から **7 日たってから** 広告が出る。公開範囲が `public` のものだけ
  - ビルドの時点で 7 日たっていれば AdSense のスクリプトをそのまま入れる
  - まだなら、ブラウザで日付を見て 7 日たっていたら読み込む。ビルドし直さなくても、その日から広告が出る
- 今ある 15 本の `publishedAt` は、元リポジトリの最初のコミットの日にしてある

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
