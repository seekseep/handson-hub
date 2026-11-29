---
docs: true
title: Canvasから画像を取り出して送信する
---

# 4-1 Canvasから画像を取り出して送信する

![Canvasから画像を取り出して送信する](./images/00-thumbnail.svg)

Canvasに描画した内容を画像として取り出し、OpenAI APIに送信する方法を学びます。

## ファイルの用意

次のように `index.html`、`style.css`、`main.js`、そして画像ファイル（`dog.png`、`bird.png`、`fish.png`）を用意してください。

```
./works
└── get-image-from-canvas
    ├── index.html
    ├── style.css
    ├── main.js
    └── assets
        ├── dog.png
        ├── bird.png
        └── fish.png
```

ファイルの準備方法は以下のいずれかを選んでください:

1. **[画像をキャンバスに描く](../../02-drawing/03-put-image/LECTURE.md) を終えたときのファイルをダウンロードする**
   - 次のボタンからダウンロードし、解凍してできる `put-image` フォルダの名前を `get-image-from-canvas` に変えて、このセクションで必要な機能を追加していきます
   - 画像ファイルも `assets` フォルダに入っています

2. **前の節で作成した自分のファイルを使用する**
   - [画像をキャンバスに描く](../../02-drawing/03-put-image/LECTURE.md) の手順で作成した自分のファイルを `./works/get-image-from-canvas/` にコピーして使用できます

:::download
[画像をキャンバスに描くを終えたときのファイル](./start.zip)
:::

:::notice
画像を置いたキャンバスは、`index.html` をダブルクリックで開く（アドレスが `file://` で始まる）と画像として取り出せません（ブラウザが安全のために止めます）。
VS Code の Live Server か `python3 -m http.server 8000` のような簡易サーバーから開いてください（[開発ツール](../../TOOLS.md)）。
:::

## 何を作るか

前のステップまでの知識を組み合わせて、Canvasに描いた絵をOpenAI APIに送信し、評価を受け取る完全な機能を実装します。

## 実装手順

### 1. HTMLファイルを修正する

用意したHTMLファイルに、評価ボタンと結果表示エリアを追加します。

**変更点:**
- 「評価してもらう」ボタンを追加
- 評価結果を表示するエリア（`#result`）を追加

::diff{file="index.html"}

### 2. JavaScriptファイルを修正する

用意したJavaScriptファイルに、評価機能を追加します。

**追加した機能:**
- `OPENAI_API_KEY`: APIキーの定数を追加
- `evaluateButton`: 評価ボタンの要素を取得
- `scoreElement` / `commentElement`: 評価結果を表示する要素を取得
- **Canvasから画像を取得**: `canvas.toDataURL('image/png')` でBase64形式の画像データを取得
- **JSON構造を指定**: `response_format` で `score` と `comment` を持つJSONを要求
- **結果を表示**: 受け取った `score` と `comment` を画面に表示

::diff{file="main.js"}

### コードの説明

#### Canvasから画像を取り出す

```javascript
const imageDataUrl = canvas.toDataURL('image/png');
```

`canvas.toDataURL('image/png')` メソッドを使うと、Canvasの内容をBase64エンコードされたPNG画像として取得できます。これをそのままOpenAI APIの `image_url.url` に渡すことができます。

#### JSON構造の指定

```javascript
response_format: {
  type: 'json_schema',
  json_schema: {
    name: 'image_evaluation',
    strict: true,
    schema: {
      type: 'object',
      properties: {
        score: {
          type: 'number',
          description: '絵の評価スコア (0-100)'
        },
        comment: {
          type: 'string',
          description: '評価コメント'
        }
      },
      required: ['score', 'comment'],
      additionalProperties: false
    }
  }
}
```

OpenAI APIの Structured Outputs 機能を使って、レスポンスのJSON構造を指定します。これにより、必ず `score`（数値）と `comment`（文字列）を含むJSONが返されます。

#### 評価結果の表示

```javascript
scoreElement.textContent = result.score;
commentElement.textContent = result.comment;
```

APIから返された評価結果を画面に表示します。

## 動作確認

1. `OPENAI_API_KEY`を実際のAPIキーに置き換える
2. ブラウザでHTMLファイルを開く
3. Canvasに絵を描くか、サンプル画像をクリックして配置
4. 「評価してもらう」ボタンをクリック
5. 評価結果（スコアとコメント）が画面に表示されることを確認

この節のプレビューは API キーが必要なので、サイト上には置いていません。

## まとめ

このセクションで学んだ内容を統合することで、ブラウザベースのお絵描き評価アプリケーションを作成できます。

- `canvas.toDataURL()` でCanvasの内容をBase64画像として取得
- OpenAI APIにBase64画像を送信
- Structured Outputsで構造化されたJSON（score/comment）を取得
- 画面に評価結果を表示

## この節を終えたときのディレクトリ

::tree

:::download
[この節を終えたときのファイル](./project.zip)
:::
