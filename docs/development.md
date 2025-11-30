# 開発者向けガイド

## 開発環境のセットアップ

### 必要なツール

- Node.js (v18以上)
- npm または yarn
- Google Cloud SDK

### インストール

```bash
# リポジトリのクローン
git clone https://github.com/ymurai/data_reservation-list-formatter.git
cd data_reservation-list-formatter

# 各Cloud Functionの依存関係をインストール
cd src/functions/email-parser
npm install

cd ../gmail-watcher
npm install

cd ../sheets-writer
npm install

cd ../orchestrator
npm install
```

### ローカル開発

```bash
# 各コンポーネントのテスト実行
cd src/functions/email-parser
npm test

cd ../gmail-watcher
npm test

cd ../sheets-writer
npm test
```

## テスト

```bash
# email-parserのユニットテスト
cd src/functions/email-parser
npm test

# 統合テスト
cd tests/integration
npm install
node test-flow.js
```

## デプロイ

```bash
# ワンコマンドデプロイ（推奨）
cd infrastructure
./deploy.sh

# 個別デプロイの場合
# まず依存関係をインストール
cd src/functions/email-parser && npm install
cd ../gmail-watcher && npm install
cd ../sheets-writer && npm install
cd ../orchestrator && npm install

# デプロイパッケージを作成（orchestratorディレクトリから実行）
cd ..
DEPLOY_DIR="orchestrator-deploy"
rm -rf $DEPLOY_DIR
mkdir -p $DEPLOY_DIR
cp -r orchestrator/* $DEPLOY_DIR/
cp -r email-parser gmail-watcher sheets-writer $DEPLOY_DIR/

# デプロイ
cd $DEPLOY_DIR
gcloud functions deploy processReservationEmail \
  --gen2 \
  --runtime=nodejs18 \
  --region=asia-northeast1 \
  --source=. \
  --entry-point=processReservationEmail \
  --trigger-topic=gmail-notifications \
  --set-env-vars SPREADSHEET_ID=YOUR_SPREADSHEET_ID \
  --max-instances=10 \
  --timeout=540s
```

## コーディング規約

- ESLint設定に従う
- コミットメッセージは日本語OK
- プルリクエストは機能単位で作成

## トラブルシューティング

### よくある問題

1. **Gmail API認証エラー**
   - `credentials.json`と`token.json`の確認
   - OAuth同意画面の設定確認
   - スコープ設定: `https://www.googleapis.com/auth/gmail.readonly`

2. **Sheets API認証エラー**
   - サービスアカウントの権限確認
   - SpreadsheetへのIAM設定確認（編集者権限付与）
   - `GOOGLE_APPLICATION_CREDENTIALS`環境変数の設定確認

3. **Pub/Sub接続エラー**
   - トピック存在確認: `gcloud pubsub topics list`
   - IAMポリシー確認: Gmail API Push用サービスアカウントに発行権限
