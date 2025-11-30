# Cloud Functions deployment configuration
# デプロイ設定

## 必要な環境変数

### Orchestrator
```bash
SPREADSHEET_ID=your-spreadsheet-id-here
GMAIL_CREDENTIALS_PATH=./gmail-credentials.json
GMAIL_TOKEN_PATH=./gmail-token.json
```

### Gmail Watcher
```bash
GMAIL_PUBSUB_TOPIC=projects/your-project-id/topics/gmail-notifications
```

## デプロイコマンド

### 自動デプロイ（推奨）

```bash
./infrastructure/deploy.sh
```

プロジェクトIDとSpreadsheet IDを入力するだけで自動セットアップされます。

### 手動デプロイ

#### 1. Orchestrator

```bash
# すべてのモジュールの依存関係をインストール
cd src/functions/email-parser
npm install

cd ../gmail-watcher
npm install

cd ../sheets-writer
npm install

cd ../orchestrator
npm install

# デプロイパッケージを作成
cd ..
DEPLOY_DIR="orchestrator-deploy"
rm -rf $DEPLOY_DIR
mkdir -p $DEPLOY_DIR

# orchestratorと依存モジュールをコピー
cp -r orchestrator/* $DEPLOY_DIR/
cp -r email-parser $DEPLOY_DIR/
cp -r gmail-watcher $DEPLOY_DIR/
cp -r sheets-writer $DEPLOY_DIR/

# デプロイ
cd $DEPLOY_DIR
gcloud functions deploy processReservationEmail \
  --gen2 \
  --runtime=nodejs18 \
  --region=asia-northeast1 \
  --source=. \
  --entry-point=processReservationEmail \
  --trigger-topic=gmail-notifications \
  --set-env-vars SPREADSHEET_ID=your-spreadsheet-id \
  --max-instances=10 \
  --timeout=540s

# クリーンアップ
cd ..
rm -rf $DEPLOY_DIR
```

#### 2. Gmail Watch Renewal（定期実行）

```bash
# まずHTTPトリガー版をデプロイ
cd src/functions/gmail-watcher

gcloud functions deploy renewGmailWatch \
  --gen2 \
  --runtime=nodejs18 \
  --region=asia-northeast1 \
  --source=. \
  --entry-point=renewGmailWatch \
  --trigger-http \
  --allow-unauthenticated \
  --set-env-vars GMAIL_PUBSUB_TOPIC=projects/your-project-id/topics/gmail-notifications

# Cloud Schedulerで週1回実行
gcloud scheduler jobs create http gmail-watch-renewal \
  --location=asia-northeast1 \
  --schedule="0 0 * * 0" \
  --uri="https://asia-northeast1-your-project-id.cloudfunctions.net/renewGmailWatch" \
  --http-method=POST
```

## デプロイ後の確認

### 1. Functionsが正常にデプロイされたか

```bash
gcloud functions list --region=asia-northeast1
```

### 2. Pub/Subトピックが存在するか

```bash
gcloud pubsub topics list
```

### 3. Cloud Schedulerジョブが設定されているか

```bash
gcloud scheduler jobs list --location=asia-northeast1
```

## 更新デプロイ

コードを更新した場合:

```bash
# 更新したディレクトリで
gcloud functions deploy FUNCTION_NAME \
  --gen2 \
  --runtime=nodejs18 \
  --region=asia-northeast1 \
  --source=.
```

## ロールバック

以前のバージョンに戻す:

```bash
gcloud functions deploy FUNCTION_NAME \
  --gen2 \
  --runtime=nodejs18 \
  --region=asia-northeast1 \
  --source=. \
  --revision-suffix=rollback
```

## トラブルシューティング

### デプロイエラー: "API not enabled"
```bash
gcloud services enable cloudfunctions.googleapis.com
gcloud services enable cloudbuild.googleapis.com
```

### デプロイエラー: "Permission denied"
- IAM権限を確認
- Cloud Functions Developer権限が必要

### 関数が実行されない
```bash
# ログ確認
gcloud functions logs read processReservationEmail \
  --region=asia-northeast1 \
  --limit=50
```

## 関連ドキュメント

- [Cloud Functions Documentation](https://cloud.google.com/functions/docs)
- [Pub/Sub Triggers](https://cloud.google.com/functions/docs/calling/pubsub)
- [Cloud Scheduler](https://cloud.google.com/scheduler/docs)
