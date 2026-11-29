# Canvasから画像を取り出して送信する

AIお絵描きハンズオンの 1 節。お絵描きアプリに、描いた絵を OpenAI API に送って採点してもらう機能を足す。

教材本文は [LECTURE.md](./LECTURE.md) です。

## 構成

```text
01-get-image-from-canvas/
├── LECTURE.md      教材本文（docs: true → サイトに載る）
├── README.md       このファイル
└── example/        この節を終えたときのファイル（配布 ZIP の元）
    ├── assets
    ├── index.html
    ├── main.js
    └── style.css
```

## 動かす

`example/index.html` をブラウザで開きます。
画像を読み込むので、`file://` ではなく簡易サーバーから開いてください。

```sh
python3 -m http.server 8000
# http://localhost:8000/sections/04-scoring/01-get-image-from-canvas/example/
```

OpenAI API を呼ぶので、`example/main.js` の `OPENAI_API_KEY` に自分の API キーを入れてから開きます。
キーを入れたファイルはコミットしないでください。
