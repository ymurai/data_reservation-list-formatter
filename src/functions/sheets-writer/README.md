# Sheets Writer

Google Spreadsheetに予約情報を書き込むCloud Function。

## 機能

- 解析済み予約データを指定されたSpreadsheetに追記
- 列構成: 日付 | 時刻 | 氏名 | 人数 | アレルギー | 備考 | ソース

## 環境変数

- `SPREADSHEET_ID`: 書き込み対象のSpreadsheet ID
- `GOOGLE_APPLICATION_CREDENTIALS`: サービスアカウント認証情報のパス

## ローカル開発

```bash
cd src/functions/sheets-writer
npm install
```

## デプロイ

```bash
gcloud functions deploy writeToSheet \
  --runtime nodejs18 \
  --trigger-http \
  --allow-unauthenticated \
  --set-env-vars SPREADSHEET_ID=your-spreadsheet-id
```

## 使用例

```javascript
const { appendReservation } = require('./index');

const reservation = {
  reservationDate: '2025-11-30',
  reservationTime: '18:00',
  customerName: '佐藤様',
  numberOfGuests: 4,
  allergies: 'なし',
  notes: null,
  source: 'tabelog'
};

await appendReservation(reservation, 'your-spreadsheet-id', auth);
```
