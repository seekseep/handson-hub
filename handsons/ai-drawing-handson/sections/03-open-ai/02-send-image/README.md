# 画像をリクエストに含む

AIお絵描きハンズオンの 1 節。クリックした画像を OpenAI API に送り、画像の説明を表示する。

教材本文は [LECTURE.md](./LECTURE.md) です。

## 構成

```text
02-send-image/
├── LECTURE.md      教材本文（docs: true → サイトに載る）
├── README.md       このファイル
├── example/        この節を終えたときのファイル（配布 ZIP の元）
│   ├── assets
│   ├── index.html
│   ├── main.js
│   └── style.css
└── demos/          途中の段階（ZIP には入らない）
    └── ui/  API を呼ばずに仮のコメントを出す段階
```

## 動かす

`example/index.html` をブラウザで開きます。
画像を読み込むので、`file://` ではなく簡易サーバーから開いてください。

```sh
python3 -m http.server 8000
# http://localhost:8000/sections/03-open-ai/02-send-image/example/
```

OpenAI API を呼ぶので、`example/main.js` の `OPENAI_API_KEY` に自分の API キーを入れてから開きます。
キーを入れたファイルはコミットしないでください。
