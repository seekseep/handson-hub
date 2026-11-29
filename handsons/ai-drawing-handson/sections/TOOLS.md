---
docs: true
title: 開発ツール（エディタ / ブラウザ）
sidebar:
  label: 開発ツール
  order: 3
---

# 開発ツール（エディタ / ブラウザ）

ハンズオンを進めるうえで使うエディタとブラウザについてまとめます。

## 必要な環境

- テキストエディタ(VS Code、メモ帳など)
- Webブラウザ(Chrome、Firefox、Safariなど)
- 第3章・第4章では OpenAI の API キー

## VS Code

エディタには [Visual Studio Code](https://code.visualstudio.com/) を推奨します。メモ帳でも進められますが、
VS Code ならファイルの一覧を見ながら編集でき、コードに色も付きます。

**File → Open Folder** から作業用の `works` フォルダを開いて使います。

## ブラウザで開く

作成した `index.html` は、ダブルクリックするか、ブラウザにドラッグアンドドロップして開きます。

画像を読み込む節（第3章の「画像をリクエストに含む」と第4章）は、ファイルを直接開く（アドレスが `file://` で始まる）と
読み込みや送信に失敗します。VS Code の拡張機能 [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) を使うか、
`works` フォルダで次のコマンドを実行して、`http://localhost:8000/` から開いてください。

```bash
python3 -m http.server 8000
```

## ブラウザの開発者ツール

アプリの挙動を確認するときは、ブラウザの開発者ツール（DevTools）を使います。Chrome / Edge / Firefox
いずれでも `F12` または右クリック →「検証」で開けます。

- **Console タブ** — エラーやログを確認できます
- **Network タブ** — OpenAI API へのリクエスト / レスポンスの中身、ステータスコードを確認できます
