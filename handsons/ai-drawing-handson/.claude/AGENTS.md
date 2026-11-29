# AGENTS.md - プロジェクト方針

## プロジェクト概要

AIお絵描きハンズオンの教材。HTML・CSS・JavaScript の基本から、Canvas でお絵描きアプリを作り、
ブラウザから OpenAI API を呼んで、描いた絵を採点してもらうところまでを進める。
handson-builder スキルの骨格（`sections/` ＋ Starlight の `site/`）を使っている。

- 対象: プログラミング初心者。テキストエディタとブラウザだけで進める
- スタック: 静的ブラウザ（ビルド・パッケージ管理なし。ライブラリも使わない）。`index.html` をブラウザで開くだけで動く
- 章の構成:
  - 第1章 `01-basic` … Hello World / CSS で装飾 / カウンター（JavaScript のイベント）
  - 第2章 `02-drawing` … Canvas の基本 / マウスで線を描く / 画像をキャンバスに描く
  - 第3章 `03-open-ai` … Chat Completions を呼ぶ / 画像を送る / Structured Outputs で JSON の構造を指定する
  - 第4章 `04-scoring` … Canvas から画像を取り出して送り、絵を採点してもらう
- 初心者が上から読める素朴な書き方（`getElementById`・`addEventListener`・`fetch`）だけで書く。
  ES モジュール・ライブラリ・フレームワークは使わない

## 節（レクチャー）の形

| 用語 | 指すもの | 例 |
|---|---|---|
| **章** | `sections/<NN-section>/` | `02-drawing/` |
| **節** | `sections/<NN-section>/<NN-lecture>/` | `02-drawing/02-draw-line/` |

- example 方式。`example/` に **その節を終えたときのファイル** を置く（`index.html`・`main.js`・`style.css`、画像を使う節は `assets/`）
- 1 つの節の中で段階を踏んで作る節（カウンター・線を描く・第3章の各節）は、途中の段階を
  `demos/<name>/`（`step-1`・`step-2`・`ui`・`plain-json` など）に置く。最後の段階が `example/`
- 本文は `LECTURE.md`（`docs: true`）。章の直下には README を置かない
- 学習者は節ごとに `works/<節の名前>/`（`works/draw-line/` など）を作って進める。
  そのため配布 ZIP の中のフォルダ名も節の名前から番号を除いたもの（`site/scripts/libs/lectures.mjs` の `ZIP_ROOT_PER_LECTURE`）
- 前の節のファイルを引き継ぐのは、お絵かきアプリの 3 節（`02-drawing/02-draw-line` → `02-drawing/03-put-image` →
  `04-scoring/01-get-image-from-canvas`）だけ。「前の節」は `site/scripts/libs/lectures.mjs` の `PREVIOUS_LECTURES` に書く。
  表に無い節は前の節を持たない（`::diff` は全部の行が `+`、`::tree` は印なし）
- 画面写真・GIF は節の `images/` に置く

## スキル（サブモジュール）

教材づくりで使うスキルは `.claude/skills/<name>` にサブモジュールで入れている。

| パス | リポジトリ |
|---|---|
| `.claude/skills/genfig` | `seekseep/genfig-skill` |

- clone するときは `git clone --recurse-submodules`、clone 済みなら `git submodule update --init`
- スキルを直すときは、スキルのリポジトリに PR を出してマージし、`git submodule update --remote` で上げてからコミットする

## 本文の書き方（センチネル）

書き方の一覧は handson-builder の `references/conventions.md`。よく使うもの:

- コードは `::diff{file="main.js"}` で示す。前の節（無ければ全部の行が `+`）の同じファイルとの差分を実ファイルから生成する
  （`site/scripts/libs/project-diff.mjs`）。本文にコードを手で二重に書かない
  - 節の中の途中の段階は `::diff{file="main.js" in="demos/step-1"}`（その段階のファイル）と
    `::diff{file="main.js" in="demos/step-2" from="demos/step-1"}`（前の段階との差分）で出す。最後の段階は
    `::diff{file="main.js" from="demos/step-2"}`
  - `::diff` は先頭に「`main.js` を作成する／変更する」の見出しを自動で付ける。本文に同じ見出しを書かない
- 動かして見せるところは `::preview`（`example/`）と `::preview{demo="step-1"}`（途中の段階）
- **OpenAI API を呼ぶ `example/` / `demos/` には `::preview` を置かない**（キーが無いと動かず、押すとリクエストが飛ぶため）。
  API を呼ばない段階（`demos/ui`）だけプレビューする
- 画像を配る節は `::assets`（`example/assets/` を ZIP にする）
- ページの最後は「この節を終えたときのディレクトリ」見出し → `::tree` → `:::download` ＋ `[...](./project.zip)`
- 前の節のファイルを引き継ぐ節は、冒頭に `:::download` ＋ `[...](./start.zip)` を置く
- よくある質問は `:::faq`、注意は `:::warning` / `:::danger` / `:::notice`
- 「次へ」の見出しやリンクは書かない（Starlight の前へ／次へと重複するため）

## OpenAI API

- 第3章・第4章の例はブラウザから `https://api.openai.com/v1/chat/completions` を直接呼ぶ。
  API キーは `main.js` の `OPENAI_API_KEY` に学習者が書く。リポジトリではプレースホルダ `'YOUR_API_KEY_HERE'` のままにし、本物のキーはコミットしない
- モデルは `gpt-6-luna`（`gpt-4o-mini` が 2027-01-14 に止まるため、deprecations のページが勧める後継に替えた）。
  変えるときは公式のドキュメント（<https://developers.openai.com/api/docs/deprecations>・API リファレンス）を読んでから

## サイト（site/）の開発

パッケージマネージャは **pnpm**（`site/package.json` の `packageManager` で固定）。

```sh
cd site
pnpm install
pnpm run dev      # http://localhost:4321（predev で previews / sync / downloads が走る）
pnpm run build    # 本番ビルド
```

- 配布 ZIP・`::tree`・`::diff` は作業ツリーの `example/`（と `demos/`）を読む。改行は `.gitattributes` で LF にそろえている
  （Windows で CRLF になると差分が全行になるため）

## サイトへの公開ルール

- frontmatter に `docs: true` を持つマークダウンだけが `site/scripts/sync-lectures.mjs` に拾われる
- 文章は必ず `sections/` 側に書く。`site/src/content/docs/` は自動生成なので直接編集しない
- 相対リンクは sync スクリプトが自動変換する（他の節 → サイト内 URL、ソースコード → GitHub blob、
  画像 → GitHub raw、`./project.zip` → その節の ZIP、`./start.zip` → 前の節の ZIP）
