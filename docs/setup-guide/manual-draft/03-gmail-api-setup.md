# 第3章: Gmail API設定

## 3.1 Gmail APIとは

Gmail APIを使用すると、プログラムから自動的にメールを読み取ることができます。本システムでは、予約サイトからの通知メールを自動で検出して解析するために利用します。

## 3.2 APIの有効化

### ステップ1: Gmail APIを有効化

1. [GCPコンソール](https://console.cloud.google.com/)にアクセス
2. 左上のナビゲーションメニュー → 「APIとサービス」 → 「ライブラリ」
3. 検索ボックスに「Gmail API」と入力
4. 「Gmail API」をクリック
5. 「有効にする」ボタンをクリック

![Gmail API有効化](images/03-01-enable-gmail-api.png)

## 3.3 OAuth 2.0認証情報の作成

### ステップ2: OAuth同意画面の設定

1. GCPコンソール → 「APIとサービス」 → 「OAuth同意画面」
2. ユーザータイプで「外部」を選択（個人利用の場合）
3. 「作成」をクリック
4. 以下を入力:
   - アプリ名: `予約リスト整形システム`（任意）
   - ユーザーサポートメール: あなたのメールアドレス
   - デベロッパーの連絡先情報: あなたのメールアドレス
5. 「保存して次へ」をクリック

![OAuth同意画面](images/03-02-oauth-consent.png)

### ステップ3: スコープの追加

1. 「スコープを追加または削除」をクリック
2. 以下のスコープを検索して追加:
   - `https://www.googleapis.com/auth/gmail.readonly`（メール読み取り）
   - `https://www.googleapis.com/auth/gmail.modify`（ラベル変更用）
3. 「更新」→「保存して次へ」

### ステップ4: テストユーザーの追加

1. 「テストユーザーを追加」をクリック
2. あなたのGmailアドレスを入力
3. 「追加」→「保存して次へ」

### ステップ5: OAuth 2.0クライアントIDの作成

1. GCPコンソール → 「APIとサービス」 → 「認証情報」
2. 「認証情報を作成」 → 「OAuth クライアント ID」を選択
3. アプリケーションの種類: 「デスクトップアプリ」を選択
4. 名前: `Gmail Watcher Desktop`（任意）
5. 「作成」をクリック

![OAuth クライアントID作成](images/03-03-create-oauth-client.png)

### ステップ6: 認証情報のダウンロード

1. 作成されたクライアントIDの右側にある「ダウンロード」アイコンをクリック
2. JSONファイルがダウンロードされます
3. ファイル名を`gmail-credentials.json`に変更
4. 以下の場所に配置:

```
src/functions/gmail-watcher/gmail-credentials.json
```

**重要**: このファイルは`.gitignore`に含まれており、GitHubにアップロードされません。

> 注意
> - `gmail-credentials.json` はGCPコンソールで発行されたJSONをそのまま配置します。内容を自作・編集する必要はありません。
> - 認証後に生成される `gmail-token.json` も自動作成されるファイルです（`node auth.js --code ...`実行時）。レポジトリには含めません。

## 3.4 OAuth認証の実行

### ステップ7: 初回認証

ターミナルで以下を実行:

```bash
cd src/functions/gmail-watcher
npm install

# 認証URLを取得
node auth.js --get-url
```

表示されたURLをコピーしてブラウザで開きます。

> ヒント（macOS）
> 以下で認証URLを自動でブラウザ起動できます。
>
> ```bash
> open "$(node auth.js --get-url | tail -1)"
> ```

### ステップ8: Googleアカウントで認証

1. ブラウザでURLを開く
2. Gmailアカウントでログイン
3. 「このアプリは確認されていません」という警告が表示される場合:
   - 「詳細」をクリック
   - 「予約リスト整形システム（安全ではないページ）に移動」をクリック
4. アクセス権限の確認画面で「許可」をクリック
5. 認証コードが表示されるのでコピー

![認証フロー](images/03-04-oauth-flow.png)

### ステップ9: トークンの取得

ターミナルに戻り、以下を実行:

```bash
node auth.js --code YOUR_AUTHORIZATION_CODE
```

「✅ Authorization successful! Token saved.」と表示されれば成功です。

> ヒント（macOS）
> 認可コードをコピー済みであれば、クリップボードから直接渡せます。
>
> ```bash
> node auth.js --code "$(pbpaste)"
> ```

### ステップ10: 認証テスト

```bash
node auth.js --test
```

「✅ Authorization test successful!」と表示され、Gmailアドレスが表示されれば完了です。

## 3.5 Cloud Pub/Subの設定

Gmail Push通知を受け取るためのPub/Subトピックを作成します。

### ステップ11: Pub/Sub APIの有効化

1. GCPコンソール → 「APIとサービス」 → 「ライブラリ」
2. 「Cloud Pub/Sub API」を検索して有効化

### ステップ12: トピックの作成

GCP Cloud Shellまたはローカルで以下を実行:

```bash
# プロジェクトIDを設定
export PROJECT_ID=your-project-id

# トピック作成
gcloud pubsub topics create gmail-notifications

# Gmail APIにパブリッシャー権限を付与
gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member=serviceAccount:gmail-api-push@system.gserviceaccount.com \
  --role=roles/pubsub.publisher
```

### ステップ13: Gmail Watchの設定

```bash
cd src/functions/gmail-watcher

# .envファイルを作成
cp .env.example .env

# .envファイルを編集してPub/Subトピックを設定
# GMAIL_PUBSUB_TOPIC=projects/YOUR_PROJECT_ID/topics/gmail-notifications

# Watch設定を実行
node setup-watch.js
```

「✅ Gmail watch setup successful」と表示されれば成功です。

**重要**: Gmail Watchは7日間で期限切れになります。Cloud Schedulerで定期的に再設定する必要があります（後述）。

## 3.6 環境変数の設定

`src/functions/gmail-watcher/.env`ファイルに以下を設定:

```bash
GMAIL_CREDENTIALS_PATH=./gmail-credentials.json
GMAIL_TOKEN_PATH=./gmail-token.json
GMAIL_PUBSUB_TOPIC=projects/your-project-id/topics/gmail-notifications
GCP_PROJECT_ID=your-project-id
GCP_REGION=asia-northeast1
```

## トラブルシューティング

### エラー: "This app isn't verified"
- テストユーザーに自分のメールアドレスが追加されているか確認
- 「詳細」→「安全ではないページに移動」で続行可能

### エラー: "API has not been used in project"
- Gmail APIが有効化されているか確認
- 数分待ってから再試行

### エラー: "Invalid grant"
- トークンが期限切れです
- `node auth.js --get-url`から再認証してください
  
   再認証の前に古いトークンを削除すると確実です。
  
   ```bash
   rm src/functions/gmail-watcher/gmail-token.json
   node src/functions/gmail-watcher/auth.js --get-url
   ```
  
   その後、ステップ8〜9を再実施してください。

### エラー: "Permission denied on Pub/Sub topic"
- gmail-api-push@system.gserviceaccount.comにパブリッシャー権限があるか確認
- IAMで権限を確認

## 次のステップ

Gmail API設定が完了しました。次は以下を実施します:

1. Cloud Functionsのデプロイ
2. メール受信時の自動処理設定
3. 動作確認

詳細は第4章で説明します。
