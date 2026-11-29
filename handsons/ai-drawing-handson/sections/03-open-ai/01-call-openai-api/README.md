# OpenAI API を呼び出す

AIお絵描きハンズオンの 1 節。入力したメッセージを OpenAI API（Chat Completions）に送り、返事を表示する。

教材本文は [LECTURE.md](./LECTURE.md) です。

## 構成

```text
01-call-openai-api/
├── LECTURE.md      教材本文（docs: true → サイトに載る）
├── README.md       このファイル
├── example/        この節を終えたときのファイル（配布 ZIP の元）
│   ├── index.html
│   └── main.js
└── demos/          途中の段階（ZIP には入らない）
    └── ui/  API を呼ばずに仮のメッセージを出す段階
```

## 動かす

`example/index.html` をブラウザで開きます。

OpenAI API を呼ぶので、`example/main.js` の `OPENAI_API_KEY` に自分の API キーを入れてから開きます。
キーを入れたファイルはコミットしないでください。
