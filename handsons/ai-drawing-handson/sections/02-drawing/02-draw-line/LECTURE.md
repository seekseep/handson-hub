---
docs: true
title: マウスで線を描く
---

# 2-2 マウスで線を描く

![マウスで線を描く](./images/00-thumbnail.svg)

このセクションでは、段階的にお絵描きアプリケーションを作成していきます。

## ファイルの用意

次のように `index.html`、`style.css`、`main.js` の3つのファイルを作成してください。

```
./works
└── draw-line
    ├── index.html
    ├── style.css
    └── main.js
```

## ステップ1: マウスを動かすと線が描かれる

### 何を作るか

マウスカーソルが動いた軌跡に沿って線が描かれる基本的な機能を実装します。

### 実装手順

::diff{file="index.html" in="demos/step-1"}

::diff{file="style.css" in="demos/step-1"}

::diff{file="main.js" in="demos/step-1"}

### 動作確認

ブラウザでHTMLファイルを開き、キャンバス上でマウスを動かすと線が描かれることを確認しましょう。

::preview[ステップ1: マウスを動かすと線が描かれる]{demo="step-1" height="360"}

![マウスで線を描く（常に描画）](./images/step-1.gif)

### 課題

この実装では、マウスを動かすだけで線が描かれてしまいます。次のステップでは、マウスをクリックしている間だけ線が描かれるように改善します。

---

## ステップ2: ドラッグで線を描く

### 何を作るか

ステップ1のコードを拡張して、マウスボタンを押している間だけ線が描かれるようにします。

### 実装手順

ステップ1で作成した `main.js` を以下のように修正します。

**変更点:**
- `drawing` 変数を追加して、描画中かどうかを管理
- `mousedown` イベントで描画を開始
- `mousemove` イベントで描画中のみ線を描く
- `mouseup` と `mouseleave` イベントで描画を終了

::diff{file="main.js" in="demos/step-2" from="demos/step-1"}

### 動作確認

ブラウザでHTMLファイルを開き、マウスボタンを押しながらドラッグすると線が描かれることを確認しましょう。

::preview[ステップ2: ドラッグで線を描く]{demo="step-2" height="360"}

![マウスで線を描く（ドラッグ時のみ）](./images/step-2.gif)

---

## ステップ3: 追加の機能

### 何を作るか

ステップ2のコードに以下の機能を追加します:
- キャンバスをクリアする機能
- 線の色を変更する機能

### 実装手順

ステップ2の `index.html` に、消去ボタンと色選択機能を追加します。

::diff{file="index.html" from="demos/step-2"}

ステップ2の `main.js` に、以下の機能を追加します。

**変更点:**
- `clearButton` と `colorInput` 要素を取得
- `clearButton` のクリックイベントでキャンバスをクリア
- `mousemove` イベント内で `colorInput` の値を取得して線の色に適用

::diff{file="main.js" from="demos/step-2"}

### 動作確認

1. 色選択で異なる色を選んで線を描けることを確認
2. 消すボタンでキャンバスがクリアされることを確認

::preview[ステップ3: 色を変えたり消したりできる（この節の完成形）]{height="380"}

## この節を終えたときのディレクトリ

::tree

:::download
[この節を終えたときのファイル](./project.zip)
:::
