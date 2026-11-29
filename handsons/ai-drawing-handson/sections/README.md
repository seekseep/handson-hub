---
docs: true
title: 進め方
sidebar:
  label: 進め方
  order: 0
---

# 進め方

HTML、CSS、JavaScript の基本から始めて、Canvas でお絵描きアプリを作り、最後に OpenAI API で描いた絵を採点してもらいます。
ビルドもインストールも要りません。テキストエディタとブラウザがあれば進められます。

## 教材の形

教材は 2 階層になっています。

- **章（セクション）** — テーマで束ねたまとまり（`01-basic/` など）
- **節（レクチャー）** — 1 回分の作業単位（`01-basic/01-hello-world/` など）

各節の `example/` に、その節を終えたときの完成したファイルが入っています。途中の段階がある節は `demos/` にも段階ごとのファイルがあります。
サイト上では、各ページにその場で触れるプレビューと、前の段階との差分・完成コードが付いているので、
**自分で書いてみる → うまくいかなければ完成コードを見る** という順で進めてください。
各節の最後から、その節を終えたときのファイルを ZIP でダウンロードできます。

## ハンズオンの練習

自分の作業用のフォルダをパソコン上に用意してください。

```
/works
```

`works` ディレクトリの中に `test.txt` というファイルを作ってください。
この資料では今の `works` ディレクトリの中を次のように表現します。

```
/works
└── test.txt
```

各節では、この `works` フォルダの中に節ごとのフォルダ（`hello-world`、`styling` など）を作り、その中にファイルを作成していきます。

## セットアップ

- [開発ツール](./TOOLS.md)

## 章の一覧

### 第1章 Webフロントエンドの基本

この章ではWebのフロントエンドの基本としてHTML、CSS、JavaScriptの基本的な書き方を学びます。

1. [Hello World](./01-basic/01-hello-world/LECTURE.md)
2. [装飾](./01-basic/02-styling/LECTURE.md)
3. [インタラクション](./01-basic/03-interaction/LECTURE.md)

### 第2章 お絵かきアプリ

JavaScript でお絵かきアプリを作ります。

1. [Canvas の基本的な使い方](./02-drawing/01-canvas/LECTURE.md)
2. [マウスで線を描く](./02-drawing/02-draw-line/LECTURE.md)
3. [画像をキャンバスに描く](./02-drawing/03-put-image/LECTURE.md)

### 第3章 OpenAI API の利用

この章ではブラウザから直接OpenAI APIを呼び出す方法について学びます。

:::warning
本番環境ではブラウザから直接APIキーを使用することは推奨されません。このハンズオンは学習目的のためのものです。
:::

1. [OpenAI API を呼び出す](./03-open-ai/01-call-openai-api/LECTURE.md)
2. [画像をリクエストに含む](./03-open-ai/02-send-image/LECTURE.md)
3. [JSONの構造を指定する](./03-open-ai/03-specify-json-structure/LECTURE.md)

### 第4章 お絵かきの採点

この章ではOpenAI APIを使って描いた絵を採点する機能を実装します。

1. [Canvasから画像を取り出して送信する](./04-scoring/01-get-image-from-canvas/LECTURE.md)
