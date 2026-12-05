# @handsondo/starlight

各ハンズオン（handson-builder 形式の Starlight）のグローバルヘッダー。
GitHub Pages 版とハンズ音頭（handsondo.dev）版で同じ部品を使い、ビルドのときの環境変数で出し分ける。

## 入れ方（各ハンズオンの site/）

```jsonc
// site/package.json
"dependencies": {
  "@handsondo/starlight": "github:seekseep/handsondo#path:/packages/starlight"
}
```

```js
// site/astro.config.mjs
import handsondo from '@handsondo/starlight';

starlight({
  plugins: [handsondo()],
  // ...
});
```

ハンズ音頭のビルド（scripts/prepare.mjs）は、まだ入っていない教材にはこれを自動で足し、依存をワークスペースのものに替える。

## 出し分け

| | GitHub Pages 版（既定） | ハンズ音頭版（`HANDSONDO_BUILD=1`） |
|---|---|---|
| 扇 + 題名 | 扇は handsondo.dev へ（一覧へ戻る入口。「ハンズオン一覧」のリンクは置かない） | 扇はトップ（/）へ |
| 検索 | Starlight の検索 | 進み具合（@handsondo/shared が差し替え） |
| マイページ・進み具合・メモ・続きから | 出さない。「ハンズ音頭で記録する」で同じページを handsondo.dev で開く | 出す |
| 広告 | 出さない | 出す（@handsondo/shared） |
| canonical・sitemap | handsondo.dev の URL | handsondo.dev の URL |

- 「同じページを開く」と canonical は、リポジトリ直下の `handson.json` が `visibility: public` かつ `status: published` のときだけ。そうでなければハンズ音頭のトップへ案内し、canonical は元のまま。
- 差し替えるのは Starlight の `SiteTitle` と `SocialIcons`。教材の側で同じものを差し替えていても、こちらが勝つ。
- 扇の SVG は handsondo の `brand/assets/mark-color.svg`・`mark-reverse.svg` の写し（このパッケージだけを取ってきても動くように）。ブランドを直したら写し直す。

## レイアウト（両方の版で同じ、styles.css）

- プライマリーの色（Starlight の accent）をハンズ音頭の朱にする（ライト/ダークで brand/tokens/tokens.css の値）

- 本文の最大幅を 56rem に広げる（Starlight の既定は 45rem）。サイドナビゲーションを閉じたときは 64rem
- 左のサイドナビゲーションの一番下に「ハンズオン一覧」のボタンを固定で出す（ハンズ音頭版は /、Pages 版は handsondo.dev）。ヘッダーには一覧のリンクを置かない
- 左のサイドナビゲーションを、題名の左のボタンで開閉できる（画面が広いときだけ）。状態は localStorage（`handsondo-sidebar`）に覚え、描画の前に戻す
- ヘッダーのテーマの切り替えと、教材の OS／環境の切り替えはアイコンだけにする。押すとブラウザの一覧が名前つきで開く。OS・環境は選んでいるものを絵文字で出す（macos 🍎・windows 🪟・linux 🐧・excel 📗・sheets 📊。ほかの値は元のアイコン）
