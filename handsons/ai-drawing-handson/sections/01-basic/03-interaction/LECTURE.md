---
docs: true
title: インタラクション
---

# 1-3 インタラクション

![インタラクション](./images/00-thumbnail.svg)

この節では　JavaScript を使って簡単なカウンターアプリを作ってみましょう。

## ファイルの用意

次のように `index.html` と `main.js` の2つのファイルを作成してください。

```
./works
└── interaction
    ├── index.html
    └── main.js
```

## ステップ1: 数を増やす

ボタンを押すと数が増えていくカウンターアプリを作成します。

### HTML

`index.html` ファイルに以下の内容を書き込んで保存してください。

::diff{file="index.html" in="demos/step-1"}

### JavaScript

次のように `main.js` ファイルに内容を書き込んで保存してください。

::diff{file="main.js" in="demos/step-1"}

### 動作確認

作成した `index.html` ファイルをブラウザで開いて、ボタンをクリックすると数が増えることを確認してください。

::preview[ステップ1のカウンター]{demo="step-1" height="160"}

![カウンターの動作](./images/step-1.gif)

### 要素の取得

`document.getElementById` を使ってHTMLの要素を取得しています。引数には取得したい要素の `id` 属性の値を指定します。

その他にも要素を取得する方法があります。詳しくは以下のドキュメントを参照してください。

- https://developer.mozilla.org/ja/docs/Web/API/Document/getElementById
- https://developer.mozilla.org/ja/docs/Web/API/Document/getElementsByTagName
- https://developer.mozilla.org/ja/docs/Web/API/Document/getElementsByClassName
- https://developer.mozilla.org/ja/docs/Web/API/Document/querySelector
- https://developer.mozilla.org/ja/docs/Web/API/Document/querySelectorAll

さらに簡易的には `document.id` という書き方もあります。

```javascript
const incrementButton = document.incrementButton;
```

ただし、この方法だと変数名と衝突することがあるので注意が必要です。

### イベントハンドラの設定

`addEventListener` メソッドを使って、ボタンがクリックされたときの処理を設定しています。

基本的な記法としては以下のようになります。

```javascript
element.addEventListener('イベント名', イベントハンドラ関数);
```

イベント名にはクリックの場合は `'click'` を指定します。その他に代表的なイベントは以下の通りです。

- `mouseover`: マウスが要素に乗ったとき
- `mouseout`: マウスが要素から離れたとき
- `keydown`: キーが押されたとき
- `keyup`: キーが離されたとき

### テキストの更新

HTMLの要素のテキストを更新するには、`textContent` プロパティを使います。

```javascript
countDisplay.textContent = count;
```

直接HTMLを更新したい場合は、`innerHTML` プロパティを使います。

```javascript
countDisplay.innerHTML = '<b>' + count + '</b>';
```

こうすると、太字で数が表示されます。

[`<b />`](https://developer.mozilla.org/ja/docs/Web/HTML/Element/b) タグは文字を太字にするタグです。

## ステップ2: 数を減らす

数が減るボタンを追加してみましょう。

### HTML

`index.html` ファイルを以下のように書き換えて保存してください。

::diff{file="index.html" in="demos/step-2" from="demos/step-1"}

### JavaScript

`main.js` ファイルを以下のように書き換えて保存してください。

::diff{file="main.js" in="demos/step-2" from="demos/step-1"}

### 動作確認

作成した `index.html` ファイルをブラウザで開いて、数が増えたり減ったりすることを確認してください。

::preview[ステップ2のカウンター]{demo="step-2" height="160"}

![カウンターの動作（増減）](./images/step-2.gif)

## ステップ3: 限度の設定

数が増えるボタンと減るボタンに限度を設定してみましょう。

JavaScriptファイルを以下のように書き換えて保存してください。

::diff{file="main.js" from="demos/step-2"}

### 動作確認

作成した `index.html` ファイルをブラウザで開いて、数が0未満や100超えないことを確認してください。

::preview[ステップ3のカウンター（この節の完成形）]{height="160"}

![カウンターの動作（限度付き）](./images/step-3.gif)

### 応用課題

カウントした数字に応じて文字の大きさと色を変えてください。

[style プロパティの設定](https://developer.mozilla.org/ja/docs/Web/API/CSS_Object_Model/Using_dynamic_styling_information#style_%E3%83%97%E3%83%AD%E3%83%91%E3%83%86%E3%82%A3%E3%81%AE%E8%A8%AD%E5%AE%9A)

## まとめ

今回はJavaScriptを使って簡単なカウンターアプリを作成しました。JavaScriptを使うことで、Webページにインタラクションを追加することができます。

## 章のまとめ

この章ではHTMLとCSSとJavaScriptの基本的な書き方を学びました。

最近は React や Vue.js, Svelte などのフレームワークがよく使われますがこれらも最終的にはHTML、CSS、JavaScriptで動いています。

基本的な技術を学ぶことでWebフロントエンドの理解が深まると思います。

## この節を終えたときのディレクトリ

::tree

:::download
[この節を終えたときのファイル](./project.zip)
:::
