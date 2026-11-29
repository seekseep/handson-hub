# 画像をキャンバスに描く

AIお絵描きハンズオンの 1 節。前の節のお絵描きアプリに、画像をクリックするとキャンバスに描く機能を足す。

教材本文は [LECTURE.md](./LECTURE.md) です。

## 構成

```text
03-put-image/
├── LECTURE.md      教材本文（docs: true → サイトに載る）
├── README.md       このファイル
├── images/         本文で使う画面写真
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
# http://localhost:8000/sections/02-drawing/03-put-image/example/
```
