# キキトレ (`Kikitore`) — 公式PR・サポートサイト

iOSアプリ「キキトレ」の公式プロモーションページ（LP）、リアル音声デモ、サポート、プライバシーポリシー、利用規約（サブスクリプション）、および収録素材ライセンス・学術出典を公開する静的サイトです。

## GitHub Pages 公開URL（公開元：`main` ブランチ `/docs`）

| App Store Connect 項目 | 公開URL |
| --- | --- |
| **マーケティングURL（PRページ）** | https://ki-84.github.io/kikitore-support/ |
| **サポートURL** | https://ki-84.github.io/kikitore-support/support/ |
| **プライバシーポリシーURL** | https://ki-84.github.io/kikitore-support/privacy/ |
| **利用規約URL（サブスク必須）** | https://ki-84.github.io/kikitore-support/terms/ |
| **収録素材ライセンス・学術出典** | https://ki-84.github.io/kikitore-support/sources/ |

## ローカル確認＆整合性チェック

外部パッケージ不要（Python 3 標準ライブラリのみ）でチェック・プレビューできます。

```sh
python3 scripts/check_site.py
python3 -m http.server 8765 --bind 127.0.0.1 --directory docs
```

http://127.0.0.1:8765/ を開いて PC・スマホ表示やリアル音声デモを確認してください。

## GitHub Pages の有効化手順（初回のみ）

1. GitHub リポジトリ（`https://github.com/ki-84/kikitore-support`）の **Settings → Pages** を開く
2. **Source** を `Deploy from a branch`、**Branch** を `main` / `/docs` に設定して **Save**
3. 1〜2分後に `https://ki-84.github.io/kikitore-support/` が公開されます
