# 概要
再生しているYouTubeコンテンツを自身のウェブページでリアルタイムに同期して再生できます。<br>
同期する動画はYouTubeによって紐づけられたジャンルごとにフィルターすることができます。

サーバーをCloudflare Workersで済ませているため、常時サーバーを起動する必要はありません。<br>
Chrome拡張機能 → サーバー → 視聴用ページ となっています。

# セットアップガイド

## 全体構成

* **`Server/`**：Cloudflare Workers(Durable Objects ＋ WebSocketサーバー)
* **`Extension/`**：配信者（ホスト）用 Chrome拡張機能
* **`Viewer/index.html`**：視聴用ページ

---

## 1. サーバーのデプロイ（Cloudflare Workers）

### 前提条件

[Node.js](https://nodejs.org/)と[Cloudflareアカウント](https://dash.cloudflare.com/)が必要です。

### 手順

1. `Server` ディレクトリに移動し、依存関係をインストールします。
```bash
cd server
npm install
```

2. Cloudflareへログインします。
```bash
npx wrangler login
# ブラウザに飛ぶので認証する
```

3. `Server/src/index.js` 内の`YOUR_PASSWORD`を任意の文字列に変更します。
```javascript
// Server/src/index.js 12行目
this.SECRET_TOKEN = "YOUR_PASSWORD";

// 例:
// this.SECRET_TOKEN = "SuitoShizuku_YouTube_Together_PassWord_2026_07_25";

```


4. Workersへデプロイします。
```bash
npx wrangler deploy

```


デプロイ完了時に表示される WebSocket URL（例: `wss://sync-server.your-name.workers.dev`）と設定したパスワードをメモしておきます。

---

## 2. 配信者側の設定（Chrome拡張機能）

1. `Extension/content.js` の接続先URLを、手順1で発行されたWorkersのURLに書き換えます。
```javascript
// Extension/content.js 1行目
const WS_URL = "wss://youtube-together-host.example.com";
// 自分のWorkersのWebSocket URLを指定する。

```


2. Chromeを開き、アドレスバーに `chrome://extensions` を入力して開きます。
3. 右上の **「デベロッパーモード」** をオンにします。
4. 左上の **「パッケージ化されていない拡張機能を読み込む」** を押し、このリポジトリの`Extension` フォルダを選択します。
5. 拡張機能のアイコンをクリックし、`src/index.js` で設定した パスワード を入力します。

---

## 3. 視聴者用のWebページ設定（`index.html`）

1. `Viewer/index.html` 内の接続先URLを手順1のWorkersのURLに書き換えます。
```javascript
// Viewer/index.html 113行目
const WS_URL = "wss://youtube-together-host.example.com";
// 自分のWorkersのWebSocket URLを指定する。

```


2. `Viewer/index.html` を Cloudflare Pages や GitHub Pages などの何らかの手段で公開します。

---

## 4. 使い方・動作確認

1. **配信者：** ChromeでYouTubeを開き、動画を再生します。拡張機能のポップアップで「全体同期機能」がオンになっていることを確認します。
2. **視聴者：** 公開された`Viewer/index.html` をブラウザで開き、「視聴を開始」ボタンを押します。
3. 配信者のYouTube操作（再生・一時停止・シーク・動画変更）に合わせて、視聴者の画面が自動追従することを確認してください。