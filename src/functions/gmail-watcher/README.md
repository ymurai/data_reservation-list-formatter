# Gmail Watcher

Gmail APIを使用して予約メールを監視するCloud Function。

## 機能

- Gmail Push通知の設定と受信
- 予約サイトからのメール検出（食べログ、ぐるなび）
- OAuth 2.0認証
- Cloud Pub/Sub連携

## セットアップ

### 1. Gmail APIの有効化

GCPコンソールで以下を実施:

1. Gmail APIを有効化
2. OAuth 2.0クライアントIDを作成
   - アプリケーションの種類: デスクトップアプリ
   - JSONをダウンロードして`gmail-credentials.json`として保存

### 2. OAuth認証

```bash
cd src/functions/gmail-watcher
npm install

# 認証URLを取得
node auth.js --get-url

# ブラウザでURLを開き、認証後に表示されるコードをコピー
node auth.js --code YOUR_AUTHORIZATION_CODE

# 認証テスト
node auth.js --test
```

### 3. Pub/Subトピックの作成

```bash
# トピック作成
gcloud pubsub topics create gmail-notifications

# サービスアカウントに権限付与
gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
  --member=serviceAccount:gmail-api-push@system.gserviceaccount.com \
  --role=roles/pubsub.publisher
```

### 4. Gmail Watchの設定

```bash
# watch設定（有効期限7日間）
node setup-watch.js

# 定期的に再設定が必要（Cloud Schedulerで自動化推奨）
```

## 環境変数

`.env.example`を`.env`にコピーして設定:

- `GMAIL_CREDENTIALS_PATH`: OAuth認証情報JSONパス
- `GMAIL_TOKEN_PATH`: トークン保存先パス
- `GMAIL_PUBSUB_TOPIC`: Pub/SubトピックURL

## デプロイ

```bash
gcloud functions deploy processGmailNotification \
  --runtime nodejs18 \
  --trigger-topic gmail-notifications \
  --set-env-vars GMAIL_CREDENTIALS_PATH=./gmail-credentials.json,GMAIL_TOKEN_PATH=./gmail-token.json \
  --region asia-northeast1
```

## 使用例

### メール一覧取得

```javascript
const { authorize, listEmails, getEmailContent } = require('./index');

const auth = await authorize();
const messages = await listEmails(auth, 'from:tabelog');

for (const msg of messages) {
  const email = await getEmailContent(auth, msg.id);
  console.log(email.subject, email.from);
}
```

### 予約メール判定

```javascript
const { isReservationEmail } = require('./index');

const email = {
  subject: '【食べログ】ご予約受付のお知らせ',
  from: 'noreply@tabelog.com',
  body: '...'
};

if (isReservationEmail(email)) {
  console.log('This is a reservation email!');
}
```

## トラブルシューティング

### "Token file not found"
- OAuth認証が未完了です
- `node auth.js --get-url`から認証フローを実施してください

### "API has not been used in project"
- Gmail APIが有効化されていません
- GCPコンソールでAPIを有効化してください

### "Invalid grant"
- トークンが期限切れです
- `node auth.js --get-url`で再認証してください

### Watch期限切れ
- Gmail Watchは7日間で期限切れになります
- Cloud Schedulerで定期的に再設定してください

## 関連ドキュメント

- [Gmail API Push Notifications](https://developers.google.com/gmail/api/guides/push)
- [OAuth 2.0 for Desktop Apps](https://developers.google.com/identity/protocols/oauth2/native-app)
- `/docs/setup-guide/manual-draft/03-gmail-api-setup.md`
