#!/bin/bash
# Cloud Functions deployment script

set -e

echo "========================================="
echo "Cloud Functions デプロイスクリプト"
echo "========================================="
echo ""

# Color definitions
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Check gcloud CLI
if ! command -v gcloud &> /dev/null; then
  echo -e "${RED}Error: gcloud CLI がインストールされていません${NC}"
  echo "https://cloud.google.com/sdk/docs/install"
  exit 1
fi

# Get project ID
echo -e "${YELLOW}GCPプロジェクトIDを入力してください:${NC}"
read -p "Project ID: " PROJECT_ID

if [ -z "$PROJECT_ID" ]; then
  echo -e "${RED}Error: プロジェクトIDが入力されていません${NC}"
  exit 1
fi

# Get Spreadsheet ID
echo -e "${YELLOW}Spreadsheet IDを入力してください:${NC}"
read -p "Spreadsheet ID: " SPREADSHEET_ID

if [ -z "$SPREADSHEET_ID" ]; then
  echo -e "${RED}Error: Spreadsheet IDが入力されていません${NC}"
  exit 1
fi

# Set project
echo ""
echo "1. プロジェクトを設定中..."
gcloud config set project $PROJECT_ID

# Enable APIs
echo "2. 必要なAPIを有効化中..."
gcloud services enable cloudfunctions.googleapis.com
gcloud services enable gmail.googleapis.com
gcloud services enable sheets.googleapis.com
gcloud services enable pubsub.googleapis.com
gcloud services enable cloudbuild.googleapis.com
gcloud services enable cloudscheduler.googleapis.com

# Create Pub/Sub topic
echo "3. Pub/Subトピックを作成中..."
gcloud pubsub topics create gmail-notifications || echo "Topic already exists"

# Grant Gmail API permission to publish
echo "4. Gmail API権限を設定中..."
gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member=serviceAccount:gmail-api-push@system.gserviceaccount.com \
  --role=roles/pubsub.publisher

# Deploy Orchestrator function
echo "5. Orchestrator Functionをデプロイ中..."

# Check for required credential files
echo "   認証情報ファイルを確認中..."
if [ ! -f "src/functions/gmail-watcher/gmail-credentials.json" ]; then
  echo -e "${YELLOW}警告: gmail-credentials.json が見つかりません${NC}"
  echo "Gmail API認証が必要です。詳細: docs/setup-guide/manual-draft/03-gmail-api-setup.md"
fi

if [ ! -f "src/functions/gmail-watcher/gmail-token.json" ]; then
  echo -e "${YELLOW}警告: gmail-token.json が見つかりません${NC}"
  echo "Gmail OAuth認証を先に実行してください: cd src/functions/gmail-watcher && node auth.js"
fi

if [ ! -f "src/functions/sheets-writer/credentials.json" ]; then
  echo -e "${YELLOW}警告: sheets-writer/credentials.json が見つかりません${NC}"
  echo "Sheets API認証が必要です。詳細: docs/setup-guide/manual-draft/02-sheets-api-setup.md"
fi

# Install dependencies for all modules
cd src/functions/email-parser
npm install

cd ../gmail-watcher
npm install

cd ../sheets-writer
npm install

cd ../orchestrator
npm install

# Create deployment package with all dependencies
cd ..
DEPLOY_DIR="orchestrator-deploy"
rm -rf $DEPLOY_DIR
mkdir -p $DEPLOY_DIR

# Copy orchestrator code
cp -r orchestrator/* $DEPLOY_DIR/

# Copy dependent modules
cp -r email-parser $DEPLOY_DIR/
cp -r gmail-watcher $DEPLOY_DIR/
cp -r sheets-writer $DEPLOY_DIR/

# Deploy from deployment directory
cd $DEPLOY_DIR

gcloud functions deploy processReservationEmail \
  --gen2 \
  --runtime=nodejs18 \
  --region=asia-northeast1 \
  --source=. \
  --entry-point=processReservationEmail \
  --trigger-topic=gmail-notifications \
  --set-env-vars SPREADSHEET_ID=$SPREADSHEET_ID \
  --max-instances=10 \
  --timeout=540s

# Cleanup
cd ..
rm -rf $DEPLOY_DIR

cd ../../..

# Deploy Gmail Watch Renewal function
echo "6. Gmail Watch Renewal Functionをデプロイ中..."
cd src/functions/gmail-watcher

gcloud functions deploy renewGmailWatch \
  --gen2 \
  --runtime=nodejs18 \
  --region=asia-northeast1 \
  --source=. \
  --entry-point=renewGmailWatch \
  --trigger-http \
  --allow-unauthenticated \
  --set-env-vars GMAIL_PUBSUB_TOPIC=projects/${PROJECT_ID}/topics/gmail-notifications

cd ../../..

# Create Cloud Scheduler job for Gmail watch renewal
echo "7. Cloud Schedulerジョブを作成中（Gmail watch自動更新）..."
gcloud scheduler jobs create http gmail-watch-renewal \
  --location=asia-northeast1 \
  --schedule="0 0 * * 0" \
  --uri="https://asia-northeast1-${PROJECT_ID}.cloudfunctions.net/renewGmailWatch" \
  --http-method=POST \
  --oidc-service-account-email="${PROJECT_ID}@appspot.gserviceaccount.com" \
  || echo "Scheduler job already exists"

echo ""
echo -e "${GREEN}=========================================${NC}"
echo -e "${GREEN}デプロイが完了しました!${NC}"
echo -e "${GREEN}=========================================${NC}"
echo ""
echo "次のステップ:"
echo "1. Gmail OAuth認証を実行:"
echo "   cd src/functions/gmail-watcher"
echo "   node auth.js --get-url"
echo ""
echo "2. Gmail Watchを設定:"
echo "   node setup-watch.js"
echo ""
echo "3. テスト予約メールを送信して動作確認"
echo ""
