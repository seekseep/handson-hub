# AGENTS.md - プロジェクト方針

## プロジェクト概要

Phaser 3 + Matter.js で「パチンコ物理ゲーム（アングリーバード風）」を段階的に作るハンズオン（パチンコ物理ゲーム ハンズオン）の教材。
handson-builder スキルの骨格（`sections/` ＋ Starlight の `site/`）を使っている。

- 作るもの: 鳥をパチンコで飛ばし、積んだ箱を崩して標的（ブタ）を倒すブラウザゲーム。白黒の図形で物理と操作を作り
  （02 章）、ゲームのルール（標的・残弾・クリア・スコア）を足し（04 章）、最後に画像・効果音・BGM で装飾する（06 章）。
  03 章・05 章は本文と動くデモ（`demos/`）で読み方・仕組みを説明する節で、ゲームのコードは持たない
- スタック: 静的ブラウザ（ビルド・パッケージ管理なし）。Phaser 3 は CDN（cdnjs）から読む。画像・音を使う節は
  Live Server などの簡易サーバーで開く
- 節の形は example 方式。動くコードは各節の `example/`（`index.html`・`main.js`・`scenes/`・`assets/`）に置く。
  `::diff` は `::diff{file="example/scenes/game-scene.js"}` のように `example/` から書く
- 配布 ZIP を展開したときのフォルダ名は、どの節でも `game/`（`site/scripts/build-downloads.mjs`）。
  `example/assets/` を持つ節は素材だけの `<sec>-<lec>-assets.zip`（ルートは `assets/`）も出し、本文の `::assets` で配る
- 本文の `::preview` は `example/`（または `demos/<name>/`）をサイトの中で動かして見せる（`site/scripts/build-previews.mjs`）。
  `::codeview{path="demos/<name>"}` はデモのコードを見せる
- 姉妹編: スイカゲーム風パズル ハンズオン（`seekseep/physics-based-game-handson`）
- ルートの `assets/examples/` は、各節の `example/` と同じ完成コードを通し番号（`01-bird` … `20-settings-sound`）で
  並べた一覧。サイトのビルドには使っていない。節の `example/` を直したら、ここも同じに直す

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
