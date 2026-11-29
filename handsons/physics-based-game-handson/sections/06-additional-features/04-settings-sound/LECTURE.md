---
docs: true
title: 設定で音を切り替える
---

# 04 設定で音を切り替える

![設定で音を切り替える](./images/00-thumbnail.svg)

スタート画面に「効果音」「BGM」の ON/OFF ボタンを付け、その設定に従って音を鳴らす／鳴らさない
を切り替えます。設定はブラウザの `localStorage` に保存して、次に開いたときも覚えているようにします。

- 保存キー: 効果音 = `suika-sfx`、BGM = `suika-bgm`
- 値は `'on'` / `'off'`。**未設定なら ON 扱い**（`!== 'off'` で判定）

> **今回さわる `game/`:** `scenes/start-scene.js` と `scenes/game-scene.js` を書き換え

前の節を終えていない人は、ここから始められます。

:::download
[この節を始めるときのファイル](./start.zip)
:::

## スタート画面にトグルを付ける

`scenes/start-scene.js` のタイトルとスタートボタンの位置を少し上げ、下に 2 つのトグルを置きます。

::diff{file="example/scenes/start-scene.js"}

トグル 1 個分の作りは同じなので、`makeToggle(x, y, ラベル, キー)` というメソッドにまとめます。

- `localStorage.getItem(key)` … 保存された値を読みます。未保存なら `null` なので `!== 'off'` は真
  ＝ ON 扱い。
- `render()` … 今の状態に合わせて文字（ON/OFF）と色を描き直す小さな関数。
- クリックすると値を反転させて保存し、`render()` で見た目を更新します。

## ゲーム側で設定を読む

`scenes/game-scene.js` の `create()` の先頭付近で、設定を読み取っておきます。

::diff{file="example/scenes/game-scene.js"}

あとは、音を鳴らしている 3 か所を、フラグで囲むだけです。

> `loadFlag` のような共通関数は作らず、`localStorage.getItem(key) !== 'off'` をそのまま各所に
> 書いています。短い判定なので、まとめるより読んだままのほうが分かりやすいためです。

## 動かす

スタート画面で効果音・BGM を OFF にしてから始めると、その音が鳴りません。ページを開き直しても
設定が残っていることも確認してください。

::preview[このステップの完成イメージ（実際に触って動かせます）]

## この節を終えたときのディレクトリ

::tree

:::download
[この節を終えたときのファイル](./project.zip)
:::
