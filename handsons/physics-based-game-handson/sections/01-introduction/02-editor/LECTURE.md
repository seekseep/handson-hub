---
docs: true
title: エディタ
---

# 02 エディタ

![エディタ](./images/00-thumbnail.svg)

コードを書くためのエディタを用意します。この教材では無料の **Visual Studio Code（VS Code）** を
おすすめします。すでに使い慣れたエディタがあれば、それでも構いません。

## インストール

1. [VS Code の公式サイト](https://code.visualstudio.com/) を開く
2. お使いの OS（Windows / macOS / Linux）のインストーラをダウンロードする
3. インストーラを実行して、案内どおりに進める

起動できたら、この教材用のフォルダを 1 つ作り、VS Code の「フォルダーを開く」でそのフォルダを
開いておきましょう。以降はこのフォルダの中にファイルを作っていきます。

## 拡張機能を 2 つ入れる

VS Code の左側の四角が重なったアイコン（拡張機能）から、次の 2 つを入れると快適です。

### 日本語化（Japanese Language Pack）

メニューなどを日本語にする拡張です。拡張機能の検索で **「Japanese Language Pack for VS Code」**
を探してインストールし、案内に従って再起動すると、画面が日本語になります。英語のままでも進め
られるので、好みで大丈夫です。

- 拡張機能ページ: <https://marketplace.visualstudio.com/items?itemName=MS-CEINTL.vscode-language-pack-ja>

### Live Server

**HTML をローカルサーバー付きでプレビューする**拡張です。検索で **「Live Server」**（作者:
Ritwick Dey）を探してインストールします。

- 拡張機能ページ: <https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer>

この教材では、途中から**画像や音**を読み込みます。HTML ファイルをダブルクリックで開く
（アドレスが `file://...` になる）と、ブラウザの制限で画像や音の読み込みに失敗します。
Live Server を使うと `http://localhost:...` で開けるので、この問題を避けられます。

使い方は簡単です。

1. `index.html` を VS Code で開く
2. 右クリック →「Open with Live Server」を選ぶ（または右下の「Go Live」）
3. ブラウザが開き、ファイルを保存するたびに自動で更新される

> 各節の「この節を始めるときのファイル」「この節を終えたときのファイル」から ZIP をダウンロードしたときも、展開したフォルダの `index.html` を
> Live Server で開けば、その状態をすぐ動かせます。
