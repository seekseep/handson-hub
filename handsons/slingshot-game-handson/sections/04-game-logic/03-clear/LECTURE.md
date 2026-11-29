---
docs: true
title: 全ブタを倒したらクリア
---

# 03 全ブタを倒したらクリア

![全ブタを倒したらクリア](./images/00-thumbnail.svg)

前の [02 当たったブタを消す](../02-hit-pig/LECTURE.md) で、ブタを消せるようになりました。
この節では、ブタを全部倒したら「クリア画面」へ進むようにします。勝ちの条件です。

> **今回さわる `game/`:** `scenes/game-scene.js` を書き換え、`scenes/clear-scene.js` を追加、`index.html` と `main.js` に登録

前の節を終えていない人は、ここから始められます。

:::download
[この節を始めるときのファイル](./start.zip)
:::

## 残りのブタを数える

残りの数を覚えておきます。0 になったらクリアです。
`update` の書き換え（下の「倒すたびに減らし、0 でクリアへ」）も、下の差分に入っています。

::diff{file="example/scenes/game-scene.js"}

- `this.pigsLeft` … 残りのブタの数。最初は置いた数（`pigPositions.length`）です。
- `this.cleared` … もうクリアしたかどうかの印。クリア画面へ二重に進まないために使います。

## 倒すたびに減らし、0 でクリアへ

ブタを消すたびに残りを1つ減らします。0 になったらクリア画面へ進みます。

- `this.pigsLeft -= 1` … ブタを1匹消すたびに残りを減らします。
- `if (!this.cleared && this.pigsLeft <= 0)` … まだクリアしておらず、残りが 0 になったら実行します。
- `this.cleared = true` … 印を立てて、次のフレームでもう一度クリアに進まないようにします。
- `this.scene.start('Clear')` … クリア画面へ切り替えます。

## クリア画面のシーン

::diff{file="example/scenes/clear-scene.js"}

登録も忘れずに。作ったファイルは 2 か所に足します。

まず `index.html` の読み込みです。`main.js` より**前**に置きます。`main.js` が起動する時点で
`ClearScene` が用意されていないと、`ClearScene is not defined` で止まります。

::diff{file="example/index.html"}

つぎに `main.js` の `scene` 配列に `ClearScene` を加えます。

::diff{file="example/main.js"}

## 動かす

ブタを3匹とも倒すと「クリア！」の画面になります。鳥を撃ち切って倒しきれなければ、
これまでどおりゲームオーバーです。これで勝ち負けがそろいました。次の節で、スコアを足します。

::preview[このステップの完成イメージ（実際に触って動かせます）]

## この節を終えたときのディレクトリ

::tree

:::download
[この節を終えたときのファイル](./project.zip)
:::
