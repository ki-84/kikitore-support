# キキトレ (`Kikitore` / `English by Ear`) — 公式PR・サポートサイト（34言語対応）

iOSアプリ「キキトレ（English by Ear）」の公式プロモーションページ（LP）、リアル音声デモ、サポート、プライバシーポリシー、利用規約（サブスクリプション）、および収録素材ライセンス・学術出典を公開する34言語対応の静的サイトです。

## 多言語対応（世界34言語・RTL対応）

- アプリ本体（v1.1.0）と同じ全34言語（`ja`, `en`, `ko`, `zh-Hans`, `zh-Hant`, `es`, `fr`, `de`, `pt-BR`, `pt-PT`, `it`, `vi`, `th`, `id`, `ar`, `hi`, `ru`, `tr`, `pl`, `nl`, `sv`, `da`, `fi`, `nb`, `cs`, `sk`, `hu`, `ro`, `hr`, `uk`, `el`, `he`, `ms`, `ca`）に対応しています。
- ブラウザ言語の自動検出（`navigator.languages`）、ヘッダーの言語スイッチャー、`?lang=<code>` クエリパラメータ、およびアラビア語・ヘブライ語の RTL レイアウトに対応しています。
- 各言語辞書は `docs/assets/i18n/<lang>.json` に分割配置され、必要な1言語のみをオンデマンドで読み込みます。

## GitHub Pages 公開URL（公開元：`main` ブランチ `/docs`）

| App Store Connect 項目 | 公開URL |
| --- | --- |
| **マーケティングURL（PRページ）** | https://ki-84.github.io/kikitore-support/ |
| **サポートURL** | https://ki-84.github.io/kikitore-support/support/ |
| **プライバシーポリシーURL** | https://ki-84.github.io/kikitore-support/privacy/ |
| **利用規約URL（サブスク必須）** | https://ki-84.github.io/kikitore-support/terms/ |
| **収録素材ライセンス・学術出典** | https://ki-84.github.io/kikitore-support/sources/ |

## ローカル確認＆整合性チェック

外部パッケージ不要（Python 3 標準ライブラリのみ）で全ページ・全34言語辞書の整合性をチェック・プレビューできます。

```sh
python3 scripts/check_site.py
python3 -m http.server 8765 --bind 127.0.0.1 --directory docs
```

`http://127.0.0.1:8765/`（または `?lang=en`, `?lang=ko`, `?lang=ar` 等）を開いて PC・スマホ表示やリアル音声デモを確認してください。
