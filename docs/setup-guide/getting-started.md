# セットアップ手順

## 概要

このドキュメントでは、予約リスト整形システムのセットアップ手順を説明します。

## 必要なもの

- Googleアカウント
- 予約サイトからのメールを受信できるGmailアドレス
- PC（セットアップ時のみ）
- クレジットカード（GCP登録用、無料枠内では課金されません）

## セットアップ手順

### ステップ1: GCPアカウントの作成

1. [Google Cloud Platform](https://cloud.google.com/)にアクセス
2. 「無料で開始」をクリック
3. Googleアカウントでログイン
4. 必要情報を入力（クレジットカード登録が必要ですが、無料枠内では課金されません）

詳細な手順は[manual-draft/01-gcp-account.md](./manual-draft/01-gcp-account.md)を参照してください。

### ステップ2: Gmail API設定

Gmail APIを使用してメールを自動取得します。

1. Gmail APIを有効化
2. OAuth 2.0認証情報を作成
3. 初回認証を実行
4. Cloud Pub/Subトピックを作成
5. Gmail Watch設定

```bash
cd src/functions/gmail-watcher
npm install

# 認証URL取得
node auth.js --get-url

# ブラウザで認証後、表示されたコードを使用
node auth.js --code YOUR_AUTHORIZATION_CODE

# 認証テスト
node auth.js --test

# Gmail Watch設定
node setup-watch.js
```

**詳細な手順は[manual-draft/03-gmail-api-setup.md](./manual-draft/03-gmail-api-setup.md)を参照してください。**

### ステップ3: Sheets API設定

Google Sheets APIを使用してSpreadsheetに予約情報を書き込みます。

1. Google Sheets APIを有効化
2. サービスアカウントを作成
3. JSON鍵をダウンロード
4. Spreadsheetテンプレートを作成（[sheets-template.md](./sheets-template.md)参照）
5. サービスアカウントに編集権限を付与

```bash
cd src/functions/sheets-writer
npm install
cp .env.example .env

# .envファイルを編集して以下を設定:
# - GOOGLE_APPLICATION_CREDENTIALS=./credentials.json
# - SPREADSHEET_ID=your-spreadsheet-id

# 認証テスト
node auth-sample.js
```

**詳細な手順は[manual-draft/02-sheets-api-setup.md](./manual-draft/02-sheets-api-setup.md)を参照してください。**

### ステップ4: Spreadsheetテンプレート作成

予約リストを管理するSpreadsheetを作成します。

1. Google Driveで新しいSpreadsheetを作成
2. ヘッダー行を設定（予約日、時刻、お名前、人数、アレルギー、備考、ソース）
3. 列の書式設定
4. 条件付き書式（オプション）
5. サービスアカウントと共有

**詳細は[sheets-template.md](./sheets-template.md)を参照してください。**

### ステップ5: デプロイ

Cloud Functionsにシステムをデプロイします。

```bash
# プロジェクトルートで実行
./infrastructure/deploy.sh
```

以下を入力:
- **GCPプロジェクトID**
- **Spreadsheet ID**（URLの`/d/`と`/edit`の間の文字列）

スクリプトが自動的に以下を実行します:
- 必要なAPIの有効化（Cloud Functions、Pub/Sub、Gmail、Sheets）
- Cloud Pub/Subトピック作成
- Cloud Functionsデプロイ
- Cloud Scheduler設定（Gmail Watch自動更新）

### ステップ6: 動作確認

#### 6.1 統合テスト

```bash
node tests/integration/test-flow.js
```

「✅ すべてのテストが成功しました」と表示されることを確認。

#### 6.2 Cloud Functionsログ確認

```bash
gcloud functions logs read processReservationEmail \
  --region=asia-northeast1 \
  --limit=50
```

#### 6.3 実際のメールでテスト

1. 食べログまたはぐるなびでテスト予約を実施
2. 予約確認メールが届くまで待機
3. 数分後、Google Spreadsheetを確認
4. 予約情報が自動追記されていることを確認

#### 6.4 フィルター・印刷確認

1. Spreadsheetで本日の日付でフィルター
2. 印刷プレビューで見やすさを確認
3. 必要に応じて列幅や書式を調整

## トラブルシューティング

### Gmail認証エラー

```bash
cd src/functions/gmail-watcher
node auth.js --get-url
# 再度認証フローを実施
```

### Sheets API認証エラー

- `credentials.json`が正しい場所にあるか確認
- サービスアカウントにSpreadsheetの編集権限があるか確認

### デプロイエラー

```bash
# API有効化確認
gcloud services list --enabled

# ログ確認
gcloud functions logs read processReservationEmail --region=asia-northeast1
```

### Watch期限切れ

Gmail Watchは7日間で期限切れになります。

```bash
# 手動更新
cd src/functions/gmail-watcher
node setup-watch.js

# Cloud Schedulerで自動更新が設定されているか確認
gcloud scheduler jobs list --location=asia-northeast1
```

## 次のステップ

- 実際の予約メールで動作確認
- エラー通知設定（Slack/Email）
- バックアップ設定
- 定期的なメンテナンス計画

## 関連ドキュメント

- [システム構成](../architecture.md)
- [Gmail API統合詳細](../gmail-integration.md)
- [開発者向けガイド](../development.md)

## サポート

問題が発生した場合は、[GitHubのIssues](https://github.com/ymurai/data_reservation-list-formatter/issues)でご質問ください。
