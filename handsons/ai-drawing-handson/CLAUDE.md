# CLAUDE.md

このリポジトリ（AIお絵描きハンズオンの教材）で作業するときの決まり。

## 必ず守ること

- 返答は日本語で書く（コード・コマンド・識別子は英語のままでよい）
- commit・PR に `Co-Authored-By` や「Generated with Claude Code」を付けない
- 秘密情報（API キー・アクセスキー・`.env` / `.dev.vars` の実値など）はコミットしない。
  `git add -A` / `git add .` は使わず、何を add するか確かめる
- OpenAI API を呼ぶ例（第3章・第4章の `main.js`）の API キーは、プレースホルダ `'YOUR_API_KEY_HERE'` のままにする。
  動作確認で本物のキーを入れたら、コミットの前に必ず戻す
- 章ごとにブランチを切って PR を作る

## 読むもの

- `.claude/AGENTS.md` … プロジェクト方針（節のディレクトリの形、本文のセンチネル、サイトの開発）
- 元にした handson-builder スキル（`seekseep/handson-builder`）の `references/conventions.md` … センチネルの書き方の一覧

## 新しいライブラリ・API を使う前に

記憶で書かず、公式のドキュメントを読む。版は `npm view <pkg> version` で最新を確かめてから入れる。
OpenAI のモデル名・エンドポイントは変わりやすいので、直す前に <https://developers.openai.com/api/docs/deprecations> と
API リファレンスを読む。
