---
docs: true
title: OpenAI API を呼び出す
---

# 3-1 OpenAI API を呼び出す

![OpenAI API を呼び出す](./images/00-thumbnail.svg)

ブラウザから直接OpenAI APIを呼び出す基本的な実装を学びます。

:::danger
本番環境では、APIキーをブラウザに直接埋め込むことは絶対に避けてください。この実装は学習目的のみです。
:::

## ファイルの用意

次のように `index.html` と `main.js` の2つのファイルを作成してください。

```
./works
└── call-openai-api
    ├── index.html
    └── main.js
```

## 何を作るか

OpenAI APIのChat Completions エンドポイントを使って、ユーザーが入力したテキストメッセージを送信し、AIからの応答を画面に表示するシンプルなチャットインターフェースを作成します。

## 実装の流れ

このセクションでは、2段階に分けて実装します:

1. **[第1段階: UIの実装](#第1段階-uiの実装)** - APIキーなしでUIの動作確認
2. **[第2段階: OpenAI API統合](#第2段階-openai-api統合)** - 実際のAPIを呼び出す

---

## 第1段階: UIの実装

まず、OpenAI APIを使わずにUIの基本構造を作ります。

### 1. HTMLファイルを作成する

::diff{file="index.html" in="demos/ui"}

#### HTMLの構成要素

- `textarea#messageInput`: ユーザーがメッセージを入力するエリア
- `button#sendButton`: メッセージを送信するボタン
- `div#result`: ユーザーとAIのメッセージを表示するエリア

### 2. JavaScriptファイルを作成する

::diff{file="main.js" in="demos/ui"}

#### コードの説明

1. **DOM要素の取得**: テキストエリア、ボタン、結果表示エリアを取得
2. **appendResult関数**: 結果エリアに新しいメッセージを追加する関数
3. **イベントリスナー**:
   - ユーザーの入力を取得して表示
   - 仮のAIメッセージを表示（まだAPIは呼び出していない）

### 動作確認

ブラウザでHTMLファイルを開き、以下を確認します:

1. テキストエリアに文字を入力できる
2. 送信ボタンをクリックすると、入力したメッセージが表示される
3. 仮のAIメッセージ「仮のメッセージ」が表示される

::preview[第1段階: APIを呼ばずに仮のメッセージを出す]{demo="ui" height="320"}

---

## 第2段階: OpenAI API統合

第1段階で作成したUIに、実際のOpenAI APIを統合します。

### 1. HTMLファイル

HTMLは第1段階と同じです（変更なし）。

### 2. JavaScriptファイルを更新する

::diff{file="main.js" from="demos/ui"}

#### 第1段階からの変更点

1. **APIキーの追加**: `OPENAI_API_KEY`定数を追加
2. **fetch APIでリクエスト送信**:
   - エンドポイント: `https://api.openai.com/v1/chat/completions`
   - メソッド: POST
   - AuthorizationヘッダーにAPIキーを設定
3. **リクエストボディ**:
   - `model`: 使用するモデル（`gpt-6-luna`）
   - `messages`: ユーザーが入力したメッセージを送信
4. **レスポンスの処理**: 仮のメッセージの代わりに、APIからの実際の返答を表示

:::notice
OpenAI のモデルは、新しいものが出ると古いものが使えなくなることがあります。`model` に書いたモデルでエラーが返るときは、
[モデルの一覧](https://developers.openai.com/api/docs/models) と [廃止予定の一覧](https://developers.openai.com/api/docs/deprecations) で、いま使えるモデルを確かめてください。
:::

### 動作確認

1. `OPENAI_API_KEY`を実際のAPIキーに置き換える
2. ブラウザでHTMLファイルを開く
3. テキストエリアにメッセージを入力して送信
4. AIからの実際の返答が表示されることを確認

:::warning
API キーを書き込んだファイルを、GitHub など人の見られる場所に置かないでください。この節のプレビューは API キーが必要なので、サイト上には置いていません。
:::

## この節を終えたときのディレクトリ

::tree

:::download
[この節を終えたときのファイル](./project.zip)
:::
