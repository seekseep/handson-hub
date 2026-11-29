# JSONの構造を指定する

AIお絵描きハンズオンの 1 節。Structured Outputs で、架空の人物のプロフィールを決まった形の JSON で受け取る。

教材本文は [LECTURE.md](./LECTURE.md) です。

## 構成

```text
03-specify-json-structure/
├── LECTURE.md      教材本文（docs: true → サイトに載る）
├── README.md       このファイル
├── example/        この節を終えたときのファイル（配布 ZIP の元）
│   ├── index.html
│   ├── main.js
│   └── style.css
└── demos/          途中の段階（ZIP には入らない）
    ├── ui/  API を呼ばずに仮のプロフィールを出す段階
    └── plain-json/  JSON の構造を指定せずに呼ぶ段階
```

## 動かす

`example/index.html` をブラウザで開きます。

OpenAI API を呼ぶので、`example/main.js` の `OPENAI_API_KEY` に自分の API キーを入れてから開きます。
キーを入れたファイルはコミットしないでください。
