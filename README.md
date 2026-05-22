# ごはん計算くん

子供・大人・当日追加人数から、必要な炊き上がりご飯量と米の合数を計算するスマホ向けアプリです。

## 使い方

```bash
npm install
npm run dev
```

ブラウザで `http://localhost:3000` を開きます。

スマホで同じWi-Fiから確認する場合は、PCのIPアドレスを使って `http://PCのIPアドレス:3000` を開きます。

## 確認

```bash
npm test
npm run build
```

## Vercelで公開する手順

公開すると、PCなしでスマホだけで使えます。

1. GitHubにこのプロジェクトをアップロードします。
2. Vercelにログインします。
3. Vercelで `Add New...` → `Project` を選びます。
4. GitHubのこのプロジェクトを選びます。
5. Framework Preset が `Next.js` になっていることを確認します。
6. Build Command は `npm run build` のままでOKです。
7. Deploy を押します。
8. 公開された `https://...vercel.app` のURLをスマホで開きます。
9. iPhoneはSafariの共有ボタンから「ホーム画面に追加」、AndroidはChromeのメニューから「アプリをインストール」または「ホーム画面に追加」を選びます。

一度開いた後は、PWAとしてホーム画面から起動できます。サービスワーカーにより、通信がない場所でも計算画面を使えます。

## 主な機能

- 人数の直接入力と `+` / `-` ボタン操作
- 必要なご飯量、合数、5%余裕、10%余裕、おすすめ合数の表示
- 子供・大人・当日追加・1合あたり炊き上がり量の設定変更
- 入力内容の `localStorage` 保存
- URLクエリパラメータへの反映
- LINEに貼りやすい計算結果テキストの共有
- PWA用 `manifest.json` とサービスワーカー
- iPhone / Android のホーム画面追加対応
