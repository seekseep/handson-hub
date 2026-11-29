# AGENTS.md - プロジェクト方針

## プロジェクト概要

PeerJS でブラウザ同士を直接つなぎ、2 つの端末でいっしょに絵を描くツールを作る（リアルタイムお絵かきハンズオン）のハンズオン教材。
handson-builder スキルの骨格（`sections/` ＋ Starlight の `site/`）を使っている。

- 作るもの: 02 章で「ボタンを押すと相手の画面の丸が光る」アプリ、04 章でリアルタイムお絵かきツール。
  どちらも Netlify Drop で公開して 2 台の端末で動かす。03 章（仕組みの解説）と 05 章（アプリの設計）はコードの無い章、
  06 章は付録（相手のカーソル・色塗りバトル）
- スタック: 静的ブラウザ（HTML / CSS / JavaScript だけ。ビルド・パッケージ管理なし）。PeerJS は cdnjs から読み込み、
  つなぐ相手を見つけるのは PeerJS Cloud
- 節の形は example 方式。動くコードは各節の `example/`（`index.html`・`style.css`・`main.js`）に置く。
  `::diff` は `::diff{file="example/main.js"}` のように `example/` から書く。解説用の小さなデモは `demos/<name>/`
- 配布 ZIP を展開したときのフォルダ名は、どの節でも `app/`（`site/scripts/build-downloads.mjs`）
- 章の最初で別のアプリを作り始める節（02-connect/01-light・04-drawing/01-canvas・06-extra/02-battle）は、
  前の節と比べないよう `::tree{from="none"}`・`::diff{file="..." from="none"}` と書く（このリポジトリで足した指定。
  `site/scripts/libs/project-diff.mjs`）。この 3 節には「この節を始めるときのファイル」を置かない
- 本文に手で書いた `:::code{filepath=... offset=...}` は、`cd site && pnpm run check-lectures` で `example/` の
  実ファイルとずれていないかを確かめる（デプロイのワークフローでも走る）
- `apps/light`・`apps/draw`・`apps/battle` は完成サンプル。それぞれ 02-connect/06-deploy・04-drawing/08-deploy・
  06-extra/02-battle の `example/` と同じ中身にしておく（`apps/README.md`）

## 用語：章（セクション）と節（レクチャー）

| 用語 | 指すもの | 例 |
|---|---|---|
| **章** | `sections/<NN-section>/` | `01-basics/` |
| **節** | `sections/<NN-section>/<NN-lecture>/` | `01-basics/02-routing/` |

- 節のディレクトリは **その節を終えた時点のプロジェクト** を丸ごと持つ
- 次の節は、前の節のディレクトリをコピーして差分を足して作る（`tools/copy-lecture.sh <前の節> <次の節>`）
- 本文は `LECTURE.md`（`docs: true`）
- 章の直下には README を置かない
- 説明図は `images/` に SVG で置く（`00-thumbnail.svg` を先頭サムネに）。図は genfig で `images/NN-xxx.py` から
  同じ名前の `.svg` を作る

## スキル（サブモジュール）

教材づくりで使うスキルは `.claude/skills/<name>` にサブモジュールで入れている。

| パス | リポジトリ |
|---|---|
| `.claude/skills/genfig` | `seekseep/genfig-skill` |

- clone するときは `git clone --recurse-submodules`、clone 済みなら `git submodule update --init`
- スキルを直すときは、スキルのリポジトリに PR を出してマージし、`git submodule update --remote` で上げてからコミットする

## 本文の書き方（センチネル）

書き方の一覧は handson-builder の `references/conventions.md`。よく使うもの:

- コードの変更は `::diff{file="src/main.js"}` で示す。前の節の同じファイルとの差分を実ファイルから生成する
  （`site/scripts/libs/project-diff.mjs`）。新規ファイルは全行 `+`。本文にコードを手で二重に書かない
  - `::diff` は先頭に「`src/main.js` を変更する」の見出しを自動で付ける（前の節に無ければ「作成する」、
    消したなら「削除する」）。本文に見出しと重なる文は書かない
  - 本文のコマンドが作ったファイルに手で書き足すときは、コマンドの直後のファイルを節の `generated/<file>` に置き、
    `base="generated"` で比べる。コマンドの結果を見せるだけなら `by="command"`
- ページの最後は「この節を終えたときのディレクトリ」見出し → `::tree` → `:::download` ＋ `[...](./project.zip)` → `:::faq`
- 前の節を終えた状態の ZIP は `[...](./start.zip)` で配れる
- よくある質問は `:::faq`、注意は `:::warning` / `:::danger` / `:::notice`
- 「次へ」の見出しやリンクは書かない（Starlight の前へ／次へと重複するため）

## サイト（site/）の開発

パッケージマネージャは **pnpm**（`site/package.json` の `packageManager` で固定）。

```sh
cd site
pnpm install
pnpm run dev      # http://localhost:4321（predev で previews / sync / downloads が走る）
pnpm run build    # 本番ビルド
```

- ZIP・`::tree`・`::diff` は `git ls-files --cached --others --exclude-standard` の結果を使う。
  `.gitignore` 済みのもの（`node_modules/`・`dist/` など）は入らない

## サイトへの公開ルール

- frontmatter に `docs: true` を持つマークダウンだけが `site/scripts/sync-lectures.mjs` に拾われる
- 文章は必ず `sections/` 側に書く。`site/src/content/docs/` は自動生成なので直接編集しない
- 相対リンクは sync スクリプトが自動変換する（他の節 → サイト内 URL、ソースコード → GitHub blob、
  画像 → GitHub raw、`./project.zip` → その節の ZIP、`./start.zip` → 前の節の ZIP）
