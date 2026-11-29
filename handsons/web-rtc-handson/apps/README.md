# apps

教材のゴールになる完成サンプルです。どれも `index.html` を開けば動きます（教材サイトそのものは [`site/`](../site/)、教材の本文は [`sections/`](../sections/)）。

- **完成サンプル**: [`light/`](./light/)（ボタンで光る）と [`draw/`](./draw/)（リアルタイムお絵かき） — それぞれ [`02-connect/06-deploy`](../sections/02-connect/06-deploy/example/) と [`04-drawing/08-deploy`](../sections/04-drawing/08-deploy/example/) の `example/` と同じ中身です。
- **付録サンプル**: [`battle/`](./battle/)（色塗りバトル） — 同じ仕組みで作った 2 人対戦ゲーム。[`06-extra/02-battle`](../sections/06-extra/02-battle/example/) の `example/` と同じ中身です。

教材サイトは `cd site && pnpm install && pnpm dev` で手元に立ち上がります。`main` への push で GitHub Actions（[.github/workflows/deploy-docs.yml](../.github/workflows/deploy-docs.yml)）が https://seekseep.github.io/web-rtc-handson/ にデプロイします。
