# App Store Connect 申請設定メモ（キキトレ）

| 項目 | 設定URL |
| --- | --- |
| マーケティングURL（日本語） | https://ki-84.github.io/kikitore-support/ |
| サポートURL（日本語） | https://ki-84.github.io/kikitore-support/support/ |
| プライバシーポリシーURL（日本語） | https://ki-84.github.io/kikitore-support/privacy/ |
| 利用規約URL（アプリ内Paywall・説明文） | https://ki-84.github.io/kikitore-support/terms/ |

## 日本の App Store 向けの課金設定

アプリのダウンロード価格は無料です。以下の2商品を同じ「キキトレ Pro」サブスクリプショングループに追加します。どちらも全コースを利用できるため、同じサービスレベルを指定します。

| 商品ID | 自動更新期間 | 日本の料金 | 初回お試しオファー |
| --- | --- | --- | --- |
| `com.kikitore.pro.monthly` | 1か月 | 480円 | 無料トライアル・3日間 |
| `com.kikitore.pro.yearly` | 1年 | 4,800円 | 無料トライアル・3日間 |

初回のお試しオファーは同じサブスクリプショングループで一人1回です。初回の自動更新サブスクリプションは、アプリのバージョンと一緒に審査に追加します。

## App Review 審査メモ記載例

- ログイン・アカウント作成不要で即利用可能です。
- LV.1 初級ストーリーの最初の 3 レッスンを無料でそのまま体験できます。
- 収録動画（2レンジ連続ドラマ／映画）はすべてアプリ内にオフライン同梱しており、Public Domain（VOA Learning English Level 1 & 2 / NASA）、CC BY 3.0（Blender Foundation *Tears of Steel*）、CC BY 4.0（Netflix Open Content *Meridian* / Blender Foundation *Cosmos Laundromat*・*Sprite Fright*）の商用利用許可素材のみを使用しています（帰属・改変表記はアプリ内「記録・設定」および公式サイト `/sources/` に明記）。
- マイクおよび Apple オンデバイス音声認識（`SFSpeechRecognizer(en-US)`）による判定は 100% 端末内で完結し、音声データを外部サーバーへ送信しません。
- ホームから Pro のレッスンをタップし、月額または年額プランを選びます。StoreKit 2 の購入が完了すると全コースが利用でき、「Pro・全コース解放」がホームに表示されます。課金画面に期間・価格・自動更新・復元ボタン・利用規約・プライバシーポリシーへのリンクがあり、初回無料体験は対象のアカウントに表示されます。
