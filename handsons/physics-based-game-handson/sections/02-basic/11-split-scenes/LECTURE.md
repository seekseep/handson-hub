---
docs: true
title: シーンごとにファイルを分ける
---

# 11 シーンごとにファイルを分ける

![シーンごとにファイルを分ける](./images/00-thumbnail.svg)

`main.js` が長くなってきました。この節では**挙動を一切変えず**、コードをシーンごとの
ファイルに分けて整理します（いわゆるリファクタリングの回です）。この先の実装章は、
この分割された形を土台に進めます。

> **今回さわる `game/`:** `main.js` を書き換え / `scenes/start-scene.js`・`scenes/game-scene.js`・`scenes/gameover-scene.js` を追加 / `index.html` を書き換え

前の節を終えていない人は、ここから始められます。

:::download
[この節を始めるときのファイル](./start.zip)
:::

## どう分けるか

シーンのクラスを 3 つのファイルに切り出し、`main.js` にはゲームの起動だけを残します。
これまで育ててきた `game/` は、この節から `scenes/` フォルダが加わってこうなります。

```text
game/
├─ index.html
├─ main.js            起動のみ（new Phaser.Game）
└─ scenes/
   ├─ start-scene.js    StartScene
   ├─ game-scene.js     GameScene
   └─ gameover-scene.js GameOverScene
```

ビルドツールは使いません。**複数の `<script>` を順番に読み込むだけ**の素直なやり方にします。
（`import` / `export` は使いません。各ファイルはクラスを定義するだけで、全部が同じ場所で
つながります。）

## 読み込む順番が大事

`index.html` の `<script>` に、分けたファイルを**順番に**足します。`main.js` は `StartScene` などの
クラスを使うので、**シーンを先に、`main.js` を最後に**読み込みます。

::diff{file="example/index.html"}

`defer` を付けたスクリプトは**書いた順に**実行されます。もし `main.js` を先に読み込むと、
まだ `StartScene` が定義されておらずエラーになります。

## 各ファイルの中身

中身は前の節（10）と同じコードを、そのまま該当ファイルへ移すだけです。

- `scenes/start-scene.js` … `class StartScene extends Phaser.Scene { ... }`
- `scenes/game-scene.js` … `class GameScene extends Phaser.Scene { ... }`（`create` と `update`）
- `scenes/gameover-scene.js` … `class GameOverScene extends Phaser.Scene { ... }`

::diff{file="example/scenes/start-scene.js"}

::diff{file="example/scenes/game-scene.js"}

::diff{file="example/scenes/gameover-scene.js"}

`main.js` は起動だけになります。

::diff{file="example/main.js"}

## 動かす

見た目も操作も 10 とまったく同じです。動きが変わっていないのに、ファイルが役割ごとに分かれて
読みやすくなりました。これで基本編は完了です。

> ここで一度、[03. 解説1 — ゲームの仕組み](../../03-game-engine/01-canvas/LECTURE.md) を読むと、ここまで書いてきた
> 物理・Canvas・シーンの理解が固まります。

::preview[このステップの完成イメージ（実際に触って動かせます）]

## この節を終えたときのディレクトリ

::tree

:::download
[この節を終えたときのファイル](./project.zip)
:::
