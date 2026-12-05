# handsondo（ハンズ音頭）

seekseep のハンズオン教材をまとめて配信するサイト。Cloudflare Workers（静的アセット）で公開する。

GitHub をコンテンツの DB として使う。各ハンズオンは別のリポジトリで、このリポジトリはそれをサブモジュールで束ねて 1 つのサイトにビルドする。

| 何を | どこに（正本） |
| --- | --- |
| どのハンズオンがあるか | `.gitmodules`（`handsons/<slug>` のサブモジュール） |
| ハンズオンの情報（タイトル・説明・カテゴリ・公開日・公開範囲） | 各リポジトリ直下の `handson.json`（項目は `packages/shared/handson.schema.json`） |
| カテゴリ・難易度・こんな人向け | `handson.json` の `category`（ai / system / game / office）・`level`（1 = 入門 / 2 = 初級 / 3 = 中級）・`audience` |
| 本文・章・講義・画像 | 各リポジトリの `sections/` と `site/` |
| サムネイル（一覧のカード・OGP 画像） | 各リポジトリの `handson.json` の `thumbnail`（リポジトリ内のパス）。無ければこのリポジトリの `thumbnails/<slug>.jpg` |
| 想定の所要時間（カードの下） | 各リポジトリの `handson.json` の `duration`（分）。無ければ LECTURE.md から見積もる（文章 500 字/分 ＋ コード 300 字/分 ＋ コードブロックごとに 1 分 ＋ レクチャーごとに 2 分。1 時間未満は 10 分刻み、それ以上は 30 分刻みで表示） |
| 一覧ページ・共通の設定（ドメイン・広告・GA）・差し込むフッター | このリポジトリの `hub/`・`packages/shared/` |

`handson.json` が無いリポジトリは限定・下書き扱いになり、サイトに出ない。

```
handsondo/
├── .gitmodules                 # ハンズオンの一覧（サブモジュール）
├── handsons/<slug>/            # 各ハンズオンのリポジトリ（中身は書き換えない）
├── thumbnails/<slug>.jpg       # サムネイルの既定（1200x675、genfig の図）。handson.json の thumbnail があればそちらを使う
├── thumbnails/src/             # サムネイルの元（genfig のビルドスクリプトと SVG）
├── packages/shared/            # catalog.mjs（一覧を読む）・広告・共通フッター・handson.schema.json
├── hub/                        # トップページ（Astro）
├── scripts/prepare.mjs         # handsons/<slug> を .build/<slug> に写して設定を当てる
├── scripts/build.mjs           # 全部ビルドして dist/ にまとめる
├── worker/                     # 前に立つ Worker（Google ログイン・公開範囲の判定・学習の記録）と D1 の表
├── admin/                      # 管理アプリ（admin.handsondo.dev、React + HeroUI / HeroUI Pro、別の Worker・同じ D1）
├── packages/auth/              # ログイン（Better Auth）の設定。worker/ と admin/ で共有
└── wrangler.jsonc              # Cloudflare Workers（静的アセット）
```

ビルドのとき、サブモジュールは書き換えずに `.build/<slug>/` に写し、そちらで `site`・広告・フッターを当てて Astro でビルドする。
各ハンズオンは `/<slug>/` で配信する（元の GitHub Pages と同じパス）。

公開範囲（`visibility`）が `public` で `status` が `published` のものだけをビルドする。
`members`（権限を付けたユーザーだけ）・`unlisted`（限定公開 URL）もビルドし、見られる人の判定は Worker（`worker/`）がページを返す前に行う（下の「ログインと公開範囲」）。`draft` もビルドする（管理者だけが見られる。急ぐときは `EXCLUDE_DRAFT=1` で外せる）。
`site/` がまだ無いリポジトリ（VBA シリーズなど）はとばす。

## 使い方

```sh
git clone --recurse-submodules https://github.com/seekseep/handsondo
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

- 今ある 27 本の分は [genfig](https://github.com/seekseep/genfig-skill) で作り、`thumbnails/<slug>.jpg` に置いてある（1200x675、16:9）。
  元の図は `thumbnails/src/build.py`（1 本 = 絵文字 2〜3 個と矢印）で、作り直すときは:

  ```sh
  cd thumbnails/src
  GENFIG_DIR=~/.claude/skills/genfig python3 build.py [slug ...]   # <slug>.svg を作る
  node render.mjs [slug ...]                                       # ../<slug>.jpg に書き出す（Playwright）
  ```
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
| `HUB_NAME` | サイト名（既定: ハンズ音頭） |
| `ADSENSE_CLIENT` | AdSense のパブリッシャー ID（`ca-pub-...`）。空のあいだは広告タグと ads.txt を出さない |
| `ADSENSE_SLOT_FOOTER` | 記事下・一覧下の広告ユニットのスロット ID。空なら自動広告だけ |
| `GA_MEASUREMENT_ID` | GA4 の測定 ID（`G-...`）。空なら出さない |
| `AD_DELAY_MONTHS` | 公開から何か月たったら広告を出すか（既定: 1） |

## ログインと公開範囲

dist/ の前に Worker（`worker/src/index.ts`）が立ち、すべてのリクエストを先に受ける（`wrangler.jsonc` の `run_worker_first`）。
ログインは [Better Auth](https://www.better-auth.com/) を Worker で動かし、Google アカウントだけ。データは Cloudflare D1（`worker/migrations/`）。

| 公開範囲（handson.json の `visibility`） | 見られる人 |
| --- | --- |
| `public` | 誰でも。Worker は D1 を読まずにそのまま返す（速さ・SEO・広告は今までどおり） |
| `members` | 管理画面で閲覧権限を付けたメールアドレスで Google ログインした人・限定公開 URL を開いた人 |
| `unlisted` | 同上（一覧・sitemap に出さず、URL で配る想定） |
| `status: draft` | 管理者だけ（ほかの人には 404） |

- 登録はだれでもできる（Google でログインするだけ）。見られる範囲は上の表で絞る
- 閲覧権限はメールアドレスに付ける。まだ登録していない人にも先に付けておける（その Google アカウントでログインした時点で見られる）
- 限定公開 URL（`/s/<token>`）は期限つき。既定 30 日、発行するときに 7 日・90 日・無期限も選べる。開いた人はログインしなくても見られる。取り消すとすぐ見られなくなる
- 限定のページには `X-Robots-Tag: noindex` を付け、広告・sitemap・トップの一覧には出さない。HTML にも `<meta name="robots" content="noindex">` を入れ、GA は入れない。OGP 画像は既定の画像
- 管理者（`ADMIN_EMAILS` のメールでログインした人）には、マイページ（`/me/`）に非公開（限定・下書き）のハンズオンの一覧が出る。ここから開ける
- 管理画面は別のアプリ（下の「管理アプリ」）。学習者サイトからはリンクしない
- アカウントの画面（ログイン・ログアウト）は `/login/`、ログイン中のユーザーは `/api/me`（JSON）

### 管理アプリ（admin/）

学習者サイトとは別の Worker（`handsondo-admin`）で、`https://admin.handsondo.dev` に出す。D1 は学習者サイトと同じ `handsondo` を使う（表の定義は `worker/migrations` だけが持つ）。

- 画面は React + HeroUI と HeroUI Pro（`admin/src/`）、API は `admin/worker/index.ts`（`/api/*`）。枠は Pro の AppLayout・Sidebar・Navbar、ダッシュボードは KPI、一覧は DataGrid
- 入れる人は **Cloudflare Access** で絞る（横山さんの Cloudflare アカウントのメールだけ）。学習者サイトの Google ログインとは別で、管理アプリはそのログインを使わない
- Worker は Access が付けるトークン（`Cf-Access-Jwt-Assertion`）の署名・AUD・期限を確かめる（`admin/worker/access.ts`）。`workers_dev: false`・`preview_urls: false` で Access を通らない入口を作らない
- ダッシュボード（登録ユーザー・学習中の人・メモ・有効な URL）、ハンズオンごとの閲覧権限の付け外し・限定公開 URL の発行と取り消し・学習者、ユーザーの一覧と検索

HeroUI Pro（`@heroui-pro/react`）は有料ライセンスのパッケージで、`pnpm install` のときに postinstall が HeroUI のサーバーから本体をダウンロードする。そのため入れる前に認証が要る（トークンはリポジトリに置かない）:

- 手元の機械: 一度だけ `npx heroui-pro login`（ブラウザで GitHub ログイン。資格は OS のキーチェーンに入る）→ `pnpm install`。確認は `npx heroui-pro status`
- CI・別の機械で対話できないとき: [HeroUI のダッシュボード](https://heroui.pro/dashboard) で CI/CD トークンを作り、環境変数 `HEROUI_AUTH_TOKEN` に入れてから `pnpm install`
- postinstall を動かすため `pnpm-workspace.yaml` の `allowBuilds` に `@heroui-pro/react`（と CLI がキーチェーンを読む `@zowe/secrets-for-zowe-sdk`）を入れてある。ログインせずに入れると中身が空のままになり、`admin` の build が失敗する

手元には Access が無いので、localhost からだけ `.env.development` の `ACCESS_DEV_EMAIL` の人として通す。D1 は学習者サイトと同じローカルの置き場（`.wrangler/state`）を使う:

```sh
pnpm exec dotenvx set ACCESS_DEV_EMAIL 'you@example.com' -f .env.development   # 最初に一度
pnpm run dev:admin    # http://localhost:5174
```

#### 初回の公開（1 回だけ）

1. Cloudflare の Zero Trust を開く（初めてならチーム名を決める。チームのドメインは `<チーム名>.cloudflareaccess.com`）
2. ログインの方法（Settings → Authentication）は「One-time PIN」（メールに届くコードで入る）
3. Access → Applications → Add → Self-hosted。ドメインは `admin.handsondo.dev`、ポリシーは Allow・Include「Emails」に横山さんの Cloudflare アカウントのメールだけ
4. アプリの Overview にある「Application Audience (AUD) Tag」とチームのドメインを `admin/wrangler.jsonc` の `ACCESS_AUD`・`ACCESS_TEAM_DOMAIN` に書いて commit
5. `pnpm run deploy:admin`（Worker `handsondo-admin` とカスタムドメイン admin.handsondo.dev ができる）

Access のアプリを先に作ってからデプロイする（順番を逆にすると、デプロイからアプリを作るまでの間 API が 401 を返すだけで、中は見えない）。

### 学習機能

各ハンズオンのページに `hub/public/_hub/learn.js` を差し込む（`packages/shared/hub.mjs`）。ページの HTML はだれにでも同じで、ログインしている人にだけブラウザで表示を足す。

- ページを開くたびに `POST /api/progress` を 1 回呼び、見たページと最後に見たページを D1 に記録する（ハンズオンのトップを開いただけでは「続きから」の行き先は変えない）
- サイドバーの見たページに ✓、ハンズオンのトップに進み具合と「前回の続き」
- ページの下にメモ欄（本人だけ、入力が止まって 1 秒で `PUT /api/notes`）。ログインしていない人には「ログインするとメモを残せる」案内
- 全ページを見たら自動で完了にする
- マイページ `/me/`: 学習中のハンズオン（最近見た順・進み具合・続きから）と、書いたメモの一覧
- アカウントの削除 `/me/delete/`: マイページの下から入る確認の画面 → 本人のデータ（user・session・account・page_views・enrollments・notes）を消してログアウト。管理者が付けた閲覧権限（grants）は残す（worker/src/account.ts）
- 全ページ数とページのタイトルは、ビルドした `dist/<slug>/` から `worker/generated/catalog.json` に書き出す
- ページは `/<slug>/...` のパスで識別する。ページの場所を変えると記録とメモが切れるので、変えるときは D1 の `page_views`・`enrollments`・`notes` のパスを UPDATE でつなぎ直す

### 初回の準備（1 回だけ）

1. D1 を作る: `pnpm exec wrangler d1 create handsondo` → 出てきた `database_id` を `wrangler.jsonc` に書く
2. 表を作る: `pnpm run db:migrate`
3. Google Cloud Console で本番用の OAuth クライアント（ウェブ アプリケーション）を作る。承認済みのリダイレクト URI は `https://handsondo.dev/api/auth/callback/google`。同意画面は「本番環境」に公開する
4. `wrangler.jsonc` の `vars.HUB_SITE` が `https://handsondo.dev` になっていることを確かめる
5. シークレットを入れる（下の「シークレット（dotenvx）」の `.env.production` を作ってから）: `pnpm run secrets:push`

### シークレット（dotenvx）

シークレットは [dotenvx](https://dotenvx.com/) で暗号化した `.env.development`（手元）と `.env.production`（本番）に置き、リポジトリに commit する。
復号する秘密鍵は 1Password（Personal 保管庫の「dotenvx (028 89C)」が開発用、「dotenvx (036 1CD)」が本番用。タグ `dotenvx`）に置き、`dotenvx run` のたびに 1Password CLI（`op`）で読む。ファイルの `.env.keys` は使わない（作ったときも **commit しない**。.gitignore 済み）。

使う PC の準備（1 回だけ）:

1. 1Password 8 を入れてサインインし、設定 → 開発者 →「1Password CLI と連携」をオンにする
2. `brew install --cask 1password-cli`
3. dotenvx は「どの 1Password の項目が鍵か」を PC ごとに覚えるので、新しい PC では一度だけ鍵を `.env.keys` に書いて 1Password に移し直す:

   ```sh
   printf 'DOTENV_PRIVATE_KEY_DEVELOPMENT=%s\nDOTENV_PRIVATE_KEY_PRODUCTION=%s\n' \
     "$(op item get 'dotenvx (028 89C)' --vault Personal --fields password --reveal)" \
     "$(op item get 'dotenvx (036 1CD)' --vault Personal --fields password --reveal)" > .env.keys
   pnpm exec dotenvx 1password up -f .env.development   # .env.keys から消え、1Password に新しい項目ができる
   pnpm exec dotenvx 1password up -f .env.production
   ```

   1Password に同じ鍵の項目が増えるが、どれを残しても復号できる（古いほうは消してよい。ただしその項目を覚えている PC では使えなくなる）。

鍵を新しく作ったとき（`dotenvx set` で新しい env ファイルを作ったときなど）は、`pnpm exec dotenvx 1password up -f <ファイル>` で `.env.keys` から 1Password に移す。

| 名前 | 内容 |
| --- | --- |
| `HUB_SITE` | `.env.development` だけ `http://localhost:8787`（本番は wrangler.jsonc の値） |
| `ACCESS_DEV_EMAIL` | `.env.development` だけ。手元の管理アプリ（localhost）で管理者として扱うメール |
| `BETTER_AUTH_SECRET` | `openssl rand -base64 32` で作る。手元と本番で別の値 |
| `GOOGLE_CLIENT_ID`・`GOOGLE_CLIENT_SECRET` | 開発用・本番用の OAuth クライアント（開発用のリダイレクト URI は `http://localhost:8787/api/auth/callback/google`、本番用は `https://handsondo.dev/api/auth/callback/google`） |
| `ADMIN_EMAILS` | 管理者のメール（カンマ区切り）。学習者サイトで下書きを見られる人・管理画面へのリンクが出る人（管理アプリに入れる人は Cloudflare Access で決める） |
| `TURNSTILE_SITE_KEY` | お問い合わせフォームの Cloudflare Turnstile のサイトキー（公開してよい値）。`.env.production` に入れてビルドする。空のあいだはフォームを出さず、横山企画のサイトのお問い合わせへ案内する |
| `TURNSTILE_SECRET_KEY`・`RESEND_API_KEY` | お問い合わせ（`/api/contact`）用の任意のシークレット。横山企画のサイト（yokoyamakikaku.work）と同じく、Turnstile で確かめて Resend で info@yokoyamakikaku.work に送る。Turnstile のウィジェットのホスト名に `handsondo.dev` を入れる。`.env.production` に入っていれば `pnpm run secrets:push` が入れる |
| `ADSENSE_CLIENT`・`GA_MEASUREMENT_ID` など | `.env.production` に。ビルドのときに読む（`pnpm run deploy` が dotenvx 経由でビルドする） |

```sh
pnpm exec dotenvx set GOOGLE_CLIENT_ID 'xxxx.apps.googleusercontent.com' -f .env.development   # 足す・変える（暗号化して書く）
pnpm exec dotenvx get -f .env.development                                                      # 中身を見る（1Password の解除が要る）
pnpm run secrets:push                                                                          # .env.production の値を Cloudflare に入れる
```

手元の `wrangler dev` は `dotenvx run` で環境変数に入れた値を、`wrangler.jsonc` の `secrets.required` に挙げた名前だけ読む（`.dev.vars` は使わない）。

### 手元で Worker を動かす

`.env.development` があり、1Password で鍵を読める状態なら（上の「使う PC の準備」）、

```sh
pnpm exec wrangler d1 migrations apply handsondo --local
pnpm run build        # dist/ と worker/generated/catalog.json を作る（Worker だけなら node scripts/worker-catalog.mjs）
pnpm run dev:worker   # http://localhost:8787
```

OAuth クライアントは開発用と本番用の 2 つに分ける。開発用のリダイレクト URI は `http://localhost:8787/api/auth/callback/google`、本番用は `<公開 URL>/api/auth/callback/google`。開発用の値は `.env.development`、本番用の値は `.env.production` に入れる（どちらも dotenvx で暗号化）（D1 も手元はローカル、本番は Cloudflare のものに自然に分かれる）。

## 広告を出すページ

- 広告を出すのは **各ハンズオンのページだけ**。トップページなど hub のページには出さない（AdSense の所有確認の meta だけ置く）
- 各ハンズオンは `handson.json` の `publishedAt`（公開日）から **1 か月たってから** 広告が出る。公開範囲が `public` のものだけ
  - ビルドの時点で 1 か月たっていれば AdSense のスクリプトをそのまま入れる
  - まだなら、ブラウザで日付を見て 1 か月たっていたら読み込む。ビルドし直さなくても、その日から広告が出る
- **いちばん新しいハンズオン**（公開日が最新のもの）には、1 か月たっても出さない。次のハンズオンを公開してデプロイすると、前のものに出るようになる
- 今ある 15 本の `publishedAt` は、元リポジトリの最初のコミットの日にしてある

## デプロイ（当分は手元から手動）

初回だけ Cloudflare にログインする:

```sh
pnpm install
pnpm exec wrangler login
```

デプロイするたびに:

```sh
pnpm run deploy   # = .env.production の値でビルドして wrangler deploy（ADSENSE_CLIENT などは .env.production に）
```

本番のドメインは `handsondo.dev`（Cloudflare で取得済み）。`wrangler.jsonc` の `routes` に入れてあるので、デプロイでそのドメインに出る。

あとで自動にするときは、Cloudflare の Workers Builds でこのリポジトリをつなぎ、
Build command に `pnpm run build`、Deploy command に `npx wrangler deploy` を入れる。
