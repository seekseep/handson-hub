---
docs: true
title: AIお絵描きハンズオン
---

# AIお絵描きハンズオン

このハンズオンでは、HTML、CSS、JavaScriptを使ったWebアプリケーション開発の基礎から、Canvas APIを使ったお絵描きアプリの実装まで、段階的に学習します。
最後に、描いた絵を OpenAI API に送って採点してもらう機能を作ります。

## このハンズオンで作るもの

先に、第2章で作るお絵描きアプリを触ってみてください。キャンバスの上でドラッグすると線が描け、上の画像をクリックするとキャンバスに置けます。

::preview[第2章を終えたときのお絵描きアプリ]{src="02-drawing/03-put-image" height="560"}

第4章では、このアプリに「評価してもらう」ボタンを足し、描いた絵を OpenAI API に送ってスコアとコメントをもらいます。

### 第1章 Webフロントエンドの基本

HTML、CSS、JavaScriptの基本的な書き方を学びます。「Hello World」を表示するページから始めて、CSS で見た目を変え、最後に JavaScript でボタンを押すと数が増えたり減ったりするカウンターを作ります。

### 第2章 お絵かきアプリ

Canvas API を使って、お絵描きアプリケーションを段階的に作成します。四角形・円・線の描き方を覚えたら、マウスのドラッグで線を描き、色を変えたり消したりできるようにし、用意した画像をキャンバスに置けるようにします。

### 第3章 OpenAI API の利用

ブラウザから直接 OpenAI API を呼び出す方法について学びます。テキストを送って返事を受け取り、画像をリクエストに含め、返ってくる JSON の構造を指定するところまでを、小さなページを 1 つずつ作って試します。

### 第4章 お絵かきの採点

OpenAI API を使って描いた絵を採点する機能を実装します。第2章のお絵描きアプリに、Canvas から画像を取り出して送り、スコアとコメントを受け取って表示する機能を足します。

## 対象者

- プログラミング初心者の方
- Web開発の基礎を学びたい方
- Canvas APIを使った描画を体験したい方

## 必要な環境

- テキストエディタ(VS Code、メモ帳など)
- Webブラウザ(Chrome、Firefox、Safariなど)
- 第3章・第4章では OpenAI の API キー

詳しくは [開発ツール](./sections/TOOLS.md) を参照してください。

## リポジトリのダウンロード

このハンズオンの資料をダウンロードする方法は2つあります。
各節のページからも、その節のファイルを ZIP でダウンロードできます。

### git を使う場合

ターミナル（コマンドプロンプト）を開いて、以下のコマンドを実行してください。

```bash
git clone https://github.com/seekseep/ai-drawing-handson.git
cd ai-drawing-handson
```

### zip でダウンロード

GitHubのリポジトリページから直接ZIPファイルをダウンロードできます。

1. リポジトリページの「Code」ボタンをクリック
2. 「Download ZIP」を選択
3. ダウンロードしたZIPファイルを展開

![ダウンロード方法](./sections/images/download.png)

## ハンズオンの進め方

このハンズオンは4つの章で構成されています。**第1章から順番に進めてください。**

作業フォルダの用意と節の一覧は [進め方](./sections/README.md) にあります。

| 章 | 内容 |
|---|---|
| [第1章 Webフロントエンドの基本](./sections/01-basic/01-hello-world/LECTURE.md) | HTMLの基本 / CSSでの見た目の調整 / JavaScriptでの動的な操作 |
| [第2章 お絵かきアプリ](./sections/02-drawing/01-canvas/LECTURE.md) | Canvas APIの基礎 / マウス操作による描画 / 画像の読み込みと描画 |
| [第3章 OpenAI API の利用](./sections/03-open-ai/01-call-openai-api/LECTURE.md) | API呼び出しの基本 / 画像データの送信 / レスポンス形式の指定 |
| [第4章 お絵かきの採点](./sections/04-scoring/01-get-image-from-canvas/LECTURE.md) | Canvasから画像を取り出して送信する |

## 学習のポイント

- **段階的な学習**: 各セクションは前のセクションの知識を基に構成されています。必ず第1章から順番に進めてください。
- **実際に手を動かす**: コードを読むだけでなく、実際に自分で書いて動かしてみることが重要です。
- **動作確認**: 各ステップでブラウザで動作を確認しながら進めましょう。
- **エラーに慣れる**: エラーが出たら、エラーメッセージを読んで原因を探る練習をしましょう。

## 参考リンク

- [MDN Web Docs](https://developer.mozilla.org/ja/) - Web技術の総合リファレンス
- [HTML要素リファレンス](https://developer.mozilla.org/ja/docs/Web/HTML/Element)
- [CSS リファレンス](https://developer.mozilla.org/ja/docs/Web/CSS/Reference)
- [Canvas API](https://developer.mozilla.org/ja/docs/Web/API/Canvas_API)

## ドキュメントサイト

各節の解説は GitHub Pages でも読めます: <https://seekseep.github.io/ai-drawing-handson/>

サイト上では、各ページにその場で触れるライブプレビューと、前の段階との差分・完成コードが付いています。

## 過去のハンズオン

これまでに作ったハンズオンの一覧は [過去のハンズオン](./sections/PAST-HANDSON.md) にあります。

## ライセンス

このハンズオン資料は学習目的で自由に利用できます。
