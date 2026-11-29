---
docs: true
title: スイカゲーム風ハンズオン
---

# スイカゲーム風ハンズオン

Phaser 3 + Matter.js で「スイカゲーム風（同じように落として、ぶつかると大きく合体するパズル）」を
少しずつ作っていく教材です。手を動かしてコードを組み立てながら進めます。

Phaser 本体は CDN（cdnjs）から読み込みます。

## 進め方

教材は 2 階層で整理されています。

- **章（セクション）** — テーマで束ねた親ディレクトリ（`sections/02-basic/` など）
- **節（レクチャー）** — 1 回分の作業単位＝1 つの動く状態（`sections/02-basic/01-ball/` など）

各節の `example/` がその節を終えた時点のゲームです。節の進め方は `LECTURE.md` に書いてあります。
章の一覧と動かし方は [はじめに](./sections/README.md) を見てください。

- 各節の頭の「この節を始めるときのファイル」で、前の節を終えた状態から始められます
- 各節の最後の「この節を終えたときのディレクトリ」で、その節で変えたファイルと行を確かめられます
- ZIP を展開したフォルダ名はどの節でも `game/` です。前の `game/` に上書きすれば続きから進められます

## 素材のライセンス

- フルーツ画像: [Twemoji](https://github.com/twitter/twemoji) — グラフィックは CC-BY 4.0
- 効果音: [Kenney Interface Sounds](https://kenney.nl) — CC0 1.0
- BGM: 本教材用に自作したループ曲 — CC0 1.0

## 構成

- **教材**: [`sections/`](./sections/README.md) — 章・節ごとの本文（`LECTURE.md`）と、その節の完成コード（`example/`）。
- **教材サイト**: [`site/`](./site/) — Astro + Starlight 製。`README.md` と `sections/` から静的サイトを生成します。
- **完成コード一覧**: [`assets/examples/`](https://github.com/seekseep/physics-based-game-handson/tree/main/assets/examples) — 各段階の完成コードだけを並べた素の一覧（教材の元ネタ）。

## 開発

```sh
cd site
pnpm install
pnpm run dev
```

`pnpm run build` で `site/dist/` に静的サイトを出力します。`main` への push で GitHub Actions（[.github/workflows/deploy-docs.yml](https://github.com/seekseep/physics-based-game-handson/blob/main/.github/workflows/deploy-docs.yml)）が GitHub Pages にデプロイします。

## 公開先

https://seekseep.github.io/physics-based-game-handson/
