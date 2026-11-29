---
docs: true
title: 結果にスコアを表示
---

# 05 結果にスコアを表示

![結果にスコアを表示](./images/00-thumbnail.svg)

前の [04 ブタを倒してスコアを足す](../04-score/LECTURE.md) で、スコアがつきました。この節では、
クリア画面とゲームオーバー画面にも最終スコアを表示します。ゲームの結果を伝える「結果画面」の
完成です。

> **今回さわる `game/`:** `scenes/game-scene.js`・`scenes/clear-scene.js`・`scenes/gameover-scene.js` を書き換え

前の節を終えていない人は、ここから始められます。

:::download
[この節を始めるときのファイル](./start.zip)
:::

## 結果画面にスコアを渡す

シーンを切り替えるとき、2つ目の引数で好きなデータを渡せます。ここでスコアを渡します。
`GameScene` の、クリアへ進む所とゲームオーバーへ進む所を書き換えます。

::diff{file="example/scenes/game-scene.js"}

- `this.scene.start('Clear', { score: this.score })` … クリア画面へ進むとき、いまのスコアを一緒に渡します。

## 結果画面で受け取って表示する

受け取り側の `create` は `create(data)` と書くと、渡されたデータを受け取れます。
`ClearScene` にスコアの表示を足します。

::diff{file="example/scenes/clear-scene.js"}

- `create(data)` … シーンを始めるときに渡されたデータ（`{ score }`）を受け取ります。
- `data.score || 0` … スコアが渡されていればその値、無ければ 0 を使います。

`GameOverScene` にも同じようにスコアの表示を足します（見出しの文字が「ゲームオーバー」になるだけです）。

::diff{file="example/scenes/gameover-scene.js"}

## 動かす

クリアしても、鳥を撃ち切って負けても、結果画面に最終スコアが出るようになりました。
これで「パチンコで飛ばして標的を倒し、スコアを競う」ゲームの中身が完成です。
次の章から、画像や音をつけて仕上げていきます。

::preview[このステップの完成イメージ（実際に触って動かせます）]

## この節を終えたときのディレクトリ

::tree

:::download
[この節を終えたときのファイル](./project.zip)
:::
