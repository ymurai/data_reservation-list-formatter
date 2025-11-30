# Orchestrator

メール受信から解析、Spreadsheet書き込みまでを統合するCloud Function。

## 機能

- Gmail API経由でメール取得
- email-parserで予約情報解析
- sheets-writerでSpreadsheet書き込み
- エラーハンドリングと再試行

## 処理フロー

```
[Gmail Pub/Sub通知]
    ↓
[Orchestrator起動]
    ↓
[Gmail APIでメール取得]
    ↓
[予約メールかチェック]
    ↓
[email-parserで解析]
    ↓
[sheets-writerで書き込み]
    ↓
[完了（メールを既読に）]
```

## 環境変数

- `SPREADSHEET_ID`: 書き込み対象のSpreadsheet ID
- `GMAIL_CREDENTIALS_PATH`: Gmail OAuth認証情報
- `GMAIL_TOKEN_PATH`: Gmailトークン
- `GOOGLE_APPLICATION_CREDENTIALS`: Sheets API認証情報

## デプロイ

orchestrator単体ではなく、依存モジュール（email-parser、gmail-watcher、sheets-writer）も含めてデプロイする必要があります。

```bash
# 自動デプロイスクリプト（推奨）
cd infrastructure
./deploy.sh
```

詳細は`infrastructure/DEPLOYMENT.md`を参照してください。

## 手動テスト

HTTP経由で手動トリガー可能:

```bash
curl -X POST https://REGION-PROJECT_ID.cloudfunctions.net/processReservationEmailHTTP
```

## 関連ドキュメント

- `/src/functions/gmail-watcher/README.md`
- `/src/functions/email-parser/README.md`
- `/src/functions/sheets-writer/README.md`
