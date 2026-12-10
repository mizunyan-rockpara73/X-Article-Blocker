# X Article Blocker (X-AB)

X（Twitter）のタイムライン上に表示される、ポスト本文のない「記事（X Articles）」カード単体の投稿を自動的に非表示にするChrome拡張機能です。
グレーアウトではなくタイムラインのセル単位で非表示にするため、余白やノイズを残さずタイムラインをスッキリ保つことができます。

<img width="1200" height="675" alt="3052ebde-c784-4c7e-afa1-6acfd10ecefa" src="https://github.com/user-attachments/assets/b2c4843a-9d75-485d-bd1b-ad1a5876e945" />

## 主な機能

* **本文なし「記事」ポストの自動非表示**
  * ポスト本文が空で「記事」カードのみが貼られた投稿を検知し、タイムラインから自動で非表示にします。
 <img width="1200" height="675" alt="bffce3fc-087f-444f-ab4a-2c81424bbfc8" src="https://github.com/user-attachments/assets/e5764bd2-8031-4058-b6e5-15c1e7791088" />

* **全「記事」ポストの一括非表示オプション**
  * 一言だけ本文を添えた記事ポストもまとめて隠したい場合、設定画面から「本文ありの記事もすべて隠す」をオンに切り替えられます。
* **除外アカウント（ホワイトリスト）機能**
  * 公式アカウントやフォロー中のメディアなど、記事ポストを表示したいアカウントIDを登録してブロック対象から除外できます。
* **リアルタイム設定変更＆非表示カウンター**
  * ブラウザ右上の拡張機能アイコンから、現在のタブで非表示にした件数の確認や、機能のON / OFF・ホワイトリスト編集がリロード不要で行えます。

## インストール方法（デベロッパーモード）

1. 本リポジトリのファイルをダウンロード（`Code` > `Download ZIP`）し、任意のフォルダに解凍します。
2. Chrome（またはEdgeなどのChromium系ブラウザ）のアドレスバーに `chrome://extensions/` と入力して開きます。
3. 画面右上の **「デベロッパーモード」** をオンにします。
4. 左上の **「パッケージ化されていない拡張機能を読み込む」** をクリックし、解凍したフォルダ（`manifest.json` が入っているフォルダ）を選択します。
5. X（`https://x.com`）を開くと、タイムライン上の対象ポストが自動的に非表示になります。

## ファイル構成

```text
x-article-blocker/
├── manifest.json   # 拡張機能の設定ファイル（Manifest V3）
├── content.js      # タイムライン監視・記事ポスト検知＆非表示スクリプト
├── popup.html      # 設定ポップアップ画面のHTML
└── popup.js        # 設定の保存・同期・非表示件数取得処理
```

## 動作環境

* Google Chrome / Microsoft Edge（Manifest V3 対応ブラウザ）
* 対象サイト：`https://x.com/*`、`https://twitter.com/*`

## ライセンス・クレジット

* License: MIT License
* Built with Gemini
