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
| 扇 + 題名 | 扇は handsondo.dev へ | 扇はトップ（/）へ |
| 検索 | Starlight の検索 | 進み具合（@handsondo/shared が差し替え） |
| ハンズオン一覧 | handsondo.dev へ | / へ |
| マイページ・進み具合・メモ・続きから | 出さない。「ハンズ音頭で記録する」で同じページを handsondo.dev で開く | 出す |
| 広告 | 出さない | 出す（@handsondo/shared） |
| canonical・sitemap | handsondo.dev の URL | handsondo.dev の URL |

- 「同じページを開く」と canonical は、リポジトリ直下の `handson.json` が `visibility: public` かつ `status: published` のときだけ。そうでなければハンズ音頭のトップへ案内し、canonical は元のまま。
- 差し替えるのは Starlight の `SiteTitle` と `SocialIcons`。教材の側で同じものを差し替えていても、こちらが勝つ。
- 扇の SVG は handsondo の `brand/assets/mark-color.svg`・`mark-reverse.svg` の写し（このパッケージだけを取ってきても動くように）。ブランドを直したら写し直す。
