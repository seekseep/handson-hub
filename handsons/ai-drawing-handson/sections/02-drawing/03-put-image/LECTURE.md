---
docs: true
title: 画像をキャンバスに描く
---

# 2-3 画像をキャンバスに描く

![画像をキャンバスに描く](./images/00-thumbnail.svg)

すでにある画像を直接キャンバスに描くこともできます。このセクションでは、前のステップで作成したお絵描きアプリに画像挿入機能を追加します。

## ファイルの用意

次のように `index.html`、`style.css`、`main.js`、そして画像ファイル（`dog.png`、`bird.png`、`fish.png`）を用意してください。
`index.html`、`style.css`、`main.js` は前の節の `draw-line` フォルダからコピーします。

```
./works
└── put-image
    ├── index.html
    ├── style.css
    ├── main.js
    └── assets
        ├── dog.png
        ├── bird.png
        └── fish.png
```

前の節を終えていない人は、ここから始められます。解凍してできる `draw-line` フォルダの名前を `put-image` に変えてください。

:::download
[この節を始めるときのファイル](./start.zip)
:::

画像ファイルは、次のボタンからダウンロードするか、自分で用意した画像を使用してください。

::assets[画像をダウンロード]

## 何を作るか

前のステップ（マウスで線を描く）のコードを拡張して、以下の機能を追加します:
- 画像をクリックするとキャンバスに描画される機能

::preview[この節の完成形（画像をクリックするとキャンバスに描かれます）]{height="560"}

## 実装手順

### 1. index.htmlを修正する

前のステップの `index.html` に、画像要素を追加します。

**変更点:**
- 画像要素（犬、鳥、魚）を追加
- クリック可能なサムネイル画像として表示

::diff{file="index.html"}

### 2. style.cssを修正する

前のステップの `style.css` に、画像のスタイルを追加します。

**変更点:**
- `img` 要素のスタイルを追加して、画像のサイズを調整

::diff{file="style.css"}

### 3. main.jsを修正する

前のステップの `main.js` に、画像描画機能を追加します。

**変更点:**
- `dogImage`、`birdImage`、`fishImage` 要素を取得
- 各画像のクリックイベントで `ctx.drawImage()` を使用してキャンバスに描画

::diff{file="main.js"}

## 動作確認

1. ブラウザでHTMLファイルを開く
2. 画像（犬、鳥、魚）をクリックするとキャンバスに描画されることを確認
3. 描画された画像の上から線を描けることを確認
4. 消すボタンでキャンバスがクリアされることを確認

![お絵描きアプリの動作](./images/demo.gif)

## `ctx.drawImage()` について

`ctx.drawImage()` メソッドは、画像をキャンバスに描画するためのメソッドです。

```javascript
ctx.drawImage(image, x, y, width, height);
```

- `image`: 描画する画像要素
- `x`, `y`: キャンバス上の描画開始位置
- `width`, `height`: 描画する画像のサイズ

## 応用課題

### 線の太さ

ペンの太さを変更する機能を追加してください。

#### ヒント

- https://developer.mozilla.org/ja/docs/Web/HTML/Reference/Elements/input/range
- https://developer.mozilla.org/ja/docs/Web/API/CanvasRenderingContext2D/lineWidth

### スタンプ

クリックした場所に絵文字を配置する機能を追加してください。

#### ヒント

- https://developer.mozilla.org/ja/docs/Web/HTML/Reference/Elements/select
- https://developer.mozilla.org/ja/docs/Web/API/CanvasRenderingContext2D/fillText

## この節を終えたときのディレクトリ

::tree

:::download
[この節を終えたときのファイル](./project.zip)
:::
