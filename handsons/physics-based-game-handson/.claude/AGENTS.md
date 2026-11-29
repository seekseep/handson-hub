# AGENTS.md - プロジェクト方針

## プロジェクト概要

スイカゲーム風ハンズオンの教材。Phaser 3 + Matter.js で「スイカゲーム風」の物理パズルを段階的に作る。
handson-builder スキルの骨格（`sections/` ＋ Starlight の `site/`）を使っている。

- 作るもの: 上から落としたフルーツが箱にたまり、同じものどうしがぶつかると大きく合体する落ち物パズル。
  ボールの表示から始め、合体・スコア・ゲームオーバー・シーン分け、最後に画像・効果音・BGM・設定を足す
- スタック: 静的ブラウザ（ビルド・パッケージ管理なし）。Phaser 3（物理は Matter.js）を CDN（cdnjs）から読み込む
- 節の形は example 方式。動くコードは各節の `example/`（`index.html`・`main.js`。02-11 でシーンを分けてからは `scenes/` も）に置く。
  `::diff` は `::diff{file="example/main.js"}` のように `example/` から書く
- 配布 ZIP を展開したときのフォルダ名は、どの節でも `game/`（`site/scripts/build-downloads.mjs`）。
  前の節の `game/` に上書きして展開すれば、そのまま続きから進められる
- 画像・音を足す節は `example/assets/` を持ち、素材だけの ZIP（ルートは `assets/`）も出す。本文では `::assets` で配り、
  「解凍してできる `assets/` を `game/` の中に置く」と書く
- 解説の章（03・05）は本文だけで、節の `example/` は無い（ZIP も `::tree` も無い）。動かして見せるものは各節の `demos/<name>/` に置き、
  `::preview{demo="<name>"}` で出す
- 姉妹編は `seekseep/slingshot-game-handson`（同じ Phaser 3 + Matter.js で作る、アングリーバード風のパチンコ物理ゲーム）
- `assets/examples/` は教材を作る前の元ネタ（各段階の完成コードの古い写し）。サイトのビルドには使っておらず、
  節の正本は `sections/<sec>/<lec>/example/`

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

- コードの変更は `::diff{file="example/main.js"}` で示す。前の節の同じファイルとの差分を実ファイルから生成する
  （`site/scripts/libs/project-diff.mjs`）。新規ファイルは全行 `+`。本文にコードを手で二重に書かない
  - `::diff` は先頭に「`main.js` を変更する」の見出しを自動で付ける（前の節に無ければ「作成する」、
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
