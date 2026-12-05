# タヌキのマスコット

ハンズ音頭のマスコット（法被と鉢巻のタヌキ）の素材と使い方。ブランド全体のルールは `../README.md`。
素材は ChatGPT で作り、Google Drive の「AI生成画像共有 / ハンズ音頭 / たぬき」に置いたものを、ここに写している（2026-12-05 時点で 10 種。最終的に 30 種ほどにする）。

![一覧](contact-sheet.png)

## キャラクターの方針

- 本物のタヌキに近い四足歩行の骨格。人間のような腕を足さない
- 赤い法被と紅白の鉢巻。焦げ茶色の太い輪郭線。フラットでシンプル
- 口を開けない。控えめで少しとぼけた表情
- 背景透過 PNG、1 ポーズ 1 ファイル

## 使い方のルール（子ども向けに見せないために）

タヌキは**意味のある場面だけ**に出す。飾りとしては置かない。

| する | しない |
| --- | --- |
| エラー・空の状態・完了など、ユーザーに何かを伝える場面に添える | トップのヒーロー、ハンズオンのカード、ヘッダー、フッターに置く |
| 1 画面に 1 匹まで | 同じ画面に何匹も並べる |
| 言葉が主役。絵は文の左（スマホは上）に、言葉より小さく | 絵に吹き出しでセリフをしゃべらせる。文章をキャラクターの口調にする |
| 大きさは 64〜136px（表示の幅） | ハンズオンの本文（Starlight）、OGP、サムネイルに入れる |
| `alt=""`（飾り）。意味は隣の文で伝える | 絵だけで状況を伝える |
| ダークモードでもそのまま（地の色に重ねてよい） | 色を塗り替える、反転・回転する、影を足す |

文章は今のまま（です・ます調、落ち着いて）。タヌキを入れても文言は変えない。

## 場面と絵の対応

場面の正本は `manifest.json` の `scenes`。今の案:

| 場面 | 絵 | 置く所 |
| --- | --- | --- |
| ページが見つかりません（404） | 09 curious 首をかしげる | `hub/src/pages/404.astro` |
| 検索で 0 件 | 09 curious（小） | `hub/src/pages/index.astro` の `.empty` |
| マイページの「学習中」がまだ無い | 05 walking 歩き出す（小）＋「ハンズオンを探す」 | `worker/src/learn.ts` |
| 限定公開で閲覧権限が無い（403） | 07 sitting おすわり | `worker/src/index.ts` |
| 限定公開 URL が使えない | 16 looking-back 振り返る | `worker/src/index.ts` |
| ログインできなかった（500） | 08 resting 伏せて休む | `worker/src/index.ts` |
| アカウントを削除した後 | 15 bowing おじぎ | `worker/src/account.ts` |
| お問い合わせを送った後 | 15 bowing（小） | `hub/src/pages/about.astro` |
| ハンズオンを最後まで見た（完了） | 02 front（仮。04-brand の演出がそろったら差し替え） | `hub/public/_hub/learn.js` |

## ファイル

```
brand/mascot/
├── README.md          # この文書
├── manifest.json      # ポーズの一覧（id・番号・グループ・ファイル・ポーズ名・意味・場面・状態）
├── build.py           # Web 用に書き出す
├── contact-sheet.png  # 一覧の画像（build.py が作る）
└── src/               # 元の PNG（Drive と同じフォルダ分け・ファイル名。手を加えない）
    ├── 01-basic/      # 基本ポーズ
    ├── 02-reactions/  # 感情・リアクション
    ├── 03-learning/   # 学習・技術関連
    └── 04-brand/      # ハンズ音頭固有の演出
```

書き出し先は `hub/public/mascot/<id>.webp`（長い辺 384px）と `<id>-192.webp`（192px）。透明な余白は切ってある。
Worker の画面（マイページ・エラー）も同じ URL `/mascot/<id>.webp` で読む。

## 画像を足すとき

1. Drive から PNG を落とし、同じフォルダ分け・同じファイル名で `src/<グループ>/` に置く
2. `manifest.json` の `poses` に 1 行足す

   ```json
   { "id": "thinking", "no": 10, "group": "reactions", "file": "tanuki-10-thinking.png",
     "pose": "考える", "meaning": "考え中・読み込み中", "scenes": [], "status": "ok" }
   ```

   - `id` は英小文字とハイフン。URL とコードで使う名前なので、付けたら変えない
   - `scenes` は使う場面（`manifest.json` の `scenes` のキー）。まだ決めていなければ空
   - `status` は `ok` か `fix`（方針に合わず作り直し待ち。書き出さない）。`note` に理由を書く
3. `python3 brand/mascot/build.py` を実行する（Pillow が要る）。manifest.json に無い画像があると知らせる
4. `src/`・`manifest.json`・`contact-sheet.png`・`hub/public/mascot/` をコミットする

## 素材の状態（2026-12-05）

- 届いている: 01・02・03・05・06・07・08（基本）、09・15・16（リアクション）
- まだ無い: 04、10〜14、`03-learning`・`04-brand` は空
- 06 running は口を開けているので `fix`（作り直し待ち）
