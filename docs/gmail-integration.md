# Gmail API統合 - 実装完了

## 実装内容

### 1. Gmail Watcher (`src/functions/gmail-watcher/`)
- Gmail Push通知の受信
- OAuth 2.0認証
- メール取得・検索機能
- 予約メール判定ロジック
- Gmail Watch自動更新機能

**主要ファイル:**
- `index.js` - Gmail API統合メイン処理
- `auth.js` - OAuth認証フロー
- `setup-watch.js` - Gmail Watch設定スクリプト
- `renew-watch.js` - Watch自動更新用Cloud Function

### 2. Orchestrator (`src/functions/orchestrator/`)
- Gmail → Parser → Sheets の統合制御
- Pub/Subトリガー処理
- エラーハンドリング

**フロー:**
```
Gmail Push通知 (Pub/Sub)
    ↓
Orchestrator起動
    ↓
Gmail APIでメール取得
    ↓
予約メール判定
    ↓
email-parserで解析
    ↓
sheets-writerでSpreadsheet書き込み
    ↓
完了
```

### 3. Sheets Writer完成
- `index.js`の認証部分を実装
- auth-sample.jsとの統合完了

### 4. デプロイ自動化
- `infrastructure/deploy.sh` - ワンコマンドデプロイ
- `infrastructure/DEPLOYMENT.md` - 詳細手順

### 5. セットアップマニュアル
- `docs/setup-guide/manual-draft/03-gmail-api-setup.md` - Gmail API設定手順
- OAuth同意画面、認証フロー、Pub/Sub設定を網羅

### 6. 統合テスト
- `tests/integration/test-flow.js`
- 全コンポーネントの動作確認

## セットアップ手順

### ステップ1: Gmail API設定
```bash
cd src/functions/gmail-watcher
npm install

# 認証URL取得
node auth.js --get-url
# ブラウザで認証 → コード取得

# トークン取得
node auth.js --code YOUR_CODE

# 認証テスト
node auth.js --test
```

### ステップ2: Sheets API設定
```bash
cd src/functions/sheets-writer
npm install

# .envファイル設定
cp .env.example .env
# SPREADSHEET_IDとGOOGLE_APPLICATION_CREDENTIALSを設定

# 認証テスト
node auth-sample.js
```

### ステップ3: Pub/Sub設定
```bash
# トピック作成
gcloud pubsub topics create gmail-notifications

# Gmail APIに権限付与
gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
  --member=serviceAccount:gmail-api-push@system.gserviceaccount.com \
  --role=roles/pubsub.publisher
```

### ステップ4: Gmail Watch設定
```bash
cd src/functions/gmail-watcher

# .envにGMAIL_PUBSUB_TOPICを設定
echo 'GMAIL_PUBSUB_TOPIC=projects/YOUR_PROJECT_ID/topics/gmail-notifications' >> .env

# Watch設定
node setup-watch.js
```

### ステップ5: デプロイ
```bash
# プロジェクトルートで実行
./infrastructure/deploy.sh
```

プロジェクトIDとSpreadsheet IDを入力すると自動デプロイされます。

### ステップ6: 統合テスト
```bash
# ローカルテスト
node tests/integration/test-flow.js

# 実際のメールで確認
# 1. テスト予約メールを送信
# 2. Cloud Functionsログ確認
gcloud functions logs read processReservationEmail --region=asia-northeast1 --limit=50

# 3. Spreadsheet確認
```

## 実装済み機能

✅ Gmail API統合
✅ OAuth 2.0認証
✅ Gmail Push通知（Pub/Sub）
✅ Gmail Watch自動更新（Cloud Scheduler）
✅ 予約メール判定
✅ email-parser統合
✅ sheets-writer統合
✅ Orchestrator実装
✅ デプロイ自動化
✅ 統合テスト
✅ セットアップマニュアル

## トラブルシューティング

### Gmail認証エラー
```bash
# トークン再取得
cd src/functions/gmail-watcher
node auth.js --get-url
```

### Watch期限切れ
```bash
# 手動で再設定
node setup-watch.js

# Cloud Schedulerで自動更新を確認
gcloud scheduler jobs list --location=asia-northeast1
```

### デプロイエラー
```bash
# API有効化確認
gcloud services list --enabled

# ログ確認
gcloud functions logs read processReservationEmail --region=asia-northeast1
```

## 次のステップ

実際の運用に向けた残りタスク:
- [ ] 本番環境でのOAuth認証設定
- [ ] 実際のSpreadsheet作成と権限設定
- [ ] テスト予約メールでの動作確認
- [ ] エラー通知設定（Slack/Email）
- [ ] モニタリング設定
