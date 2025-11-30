# 第2章: Google Sheets API設定

## 2.1 Google Sheets APIとは

Google Sheets APIを使用すると、プログラムから自動的にSpreadsheetへ書き込みができます。本システムでは、解析した予約情報を自動でSpreadsheetに追記するために利用します。

## 2.2 APIの有効化

### ステップ1: GCPコンソールでAPIを有効化

1. [GCPコンソール](https://console.cloud.google.com/)にアクセス
2. 左上のナビゲーションメニュー → 「APIとサービス」 → 「ライブラリ」をクリック
3. 検索ボックスに「Google Sheets API」と入力
4. 「Google Sheets API」をクリック
5. 「有効にする」ボタンをクリック

![Sheets API有効化](images/02-01-enable-sheets-api.png)

### ステップ2: Gmail APIも有効化

同様の手順で「Gmail API」も有効化してください（メール受信に必要）。

## 2.3 サービスアカウントの作成

サービスアカウントは、プログラムがGoogleサービスにアクセスするための専用アカウントです。

### ステップ3: サービスアカウントを作成

1. GCPコンソール → 「APIとサービス」 → 「認証情報」
2. 「認証情報を作成」 → 「サービスアカウント」を選択
3. 以下を入力:
   - サービスアカウント名: `reservation-writer`（任意）
   - サービスアカウントID: 自動生成されるものでOK
   - 説明: 「予約情報をSpreadsheetに書き込むアカウント」
4. 「作成して続行」をクリック

![サービスアカウント作成](images/02-02-create-service-account.png)

### ステップ4: 権限を付与（スキップ可）

この画面ではとくに権限を付与せず、「続行」→「完了」をクリックします。

## 2.4 認証鍵のダウンロード

### ステップ5: JSON鍵を作成

1. 作成したサービスアカウントの一覧から、`reservation-writer`の行をクリック
2. 「キー」タブをクリック
3. 「鍵を追加」 → 「新しい鍵を作成」
4. キーのタイプで「JSON」を選択
5. 「作成」をクリック

![JSON鍵作成](images/02-03-create-json-key.png)

JSON形式のファイルが自動でダウンロードされます。このファイルは**絶対に公開しないでください**。

### ファイルの保存場所

ダウンロードしたJSONファイルを以下に配置してください:

```
src/functions/sheets-writer/credentials.json
```

**重要**: このファイルは `.gitignore` に含まれており、GitHubにアップロードされません。

> 注意
> - `credentials.json` はサービスアカウント作成時にダウンロードしたJSONをそのまま配置します。内容を自作・編集する必要はありません。

## 2.5 Spreadsheetへのアクセス権限設定

### ステップ6: サービスアカウントのメールアドレスをコピー

1. GCPコンソール → 「APIとサービス」 → 「認証情報」 → サービスアカウント一覧
2. `reservation-writer` のメールアドレスをコピー
   - 形式: `reservation-writer@プロジェクトID.iam.gserviceaccount.com`

### ステップ7: Spreadsheetに編集権限を付与

1. Google Driveで予約台帳用のSpreadsheetを開く
2. 右上の「共有」ボタンをクリック
3. コピーしたサービスアカウントのメールアドレスを貼り付け
4. 権限を「編集者」に設定
5. 「送信」をクリック（通知メールは不要）

![Spreadsheet共有](images/02-04-share-spreadsheet.png)

**これで、プログラムからSpreadsheetへ書き込む準備が整いました。**

## 2.6 環境変数の設定

`src/functions/sheets-writer/.env` ファイルを作成し、以下を記入:

```bash
SPREADSHEET_ID=あなたのSpreadsheet ID
GOOGLE_APPLICATION_CREDENTIALS=./credentials.json
```

SpreadsheetのIDは、URLの `/d/` と `/edit` の間の文字列です。

例: `https://docs.google.com/spreadsheets/d/1AbC2DeF3GhI4JkL5MnO6PqR7StU8VwX/edit`  
→ ID = `1AbC2DeF3GhI4JkL5MnO6PqR7StU8VwX`

## 2.7 動作確認

ターミナルで以下を実行して、認証が正しく設定されているか確認できます:

```bash
cd src/functions/sheets-writer
npm install
node test-auth.js
```

「Authentication successful!」と表示されれば成功です。

## トラブルシューティング

### エラー: "The caller does not have permission"
- Spreadsheetにサービスアカウントの編集権限が付与されているか確認
- メールアドレスのコピーミスがないか確認

### エラー: "credentials.json not found"
- ファイルが正しい場所に配置されているか確認
- パスが正しいか確認

### エラー: "API has not been used in project"
- Google Sheets APIが有効化されているか確認
- 数分待ってから再試行（APIの有効化に時間がかかる場合あり）
