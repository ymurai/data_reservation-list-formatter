# システム構成

## 概要

このシステムは、GCP(Google Cloud Platform)上で動作する予約リスト整形システムです。予約メールを解析し、Google Spreadsheetに自動書き込みすることで、厨房スタッフが直接印刷・編集できる環境を提供します。

## アーキテクチャ図

```
[予約サイト] 
    ↓ (メール通知)
[Gmail]
    ↓ (Gmail Push通知 via Pub/Sub)
[Cloud Functions: Orchestrator]
    ↓ (メール取得)
[Gmail Watcher: メール検索・取得]
    ↓ (本文抽出)
[Email Parser: 解析]
    ↓ (構造化データ)
[Sheets Writer: 書き込み]
    ↓
[Google Spreadsheet]
    ↓ (開く・印刷)
[厨房スタッフ]
```

## コンポーネント

### 1. Orchestrator (processReservationEmail)
- **技術**: Cloud Functions Gen2 (Node.js 18)
- **トリガー**: Cloud Pub/Sub（`gmail-notifications`トピック）
- **役割**: 全体のフロー制御
  - Gmail Watchからの通知を受信
  - gmail-watcherでメール取得
  - email-parserで解析
  - sheets-writerでSpreadsheetに書き込み

### 2. Gmail Watcher
- **技術**: Node.jsモジュール（Orchestratorから呼び出し）
- **役割**: Gmail API統合
  - OAuth 2.0認証
  - メール検索・取得
  - 予約メール判定
  - Gmail Watch設定・更新

### 3. Email Parser
- **技術**: Node.jsモジュール（Orchestratorから呼び出し）
- **役割**: メール本文を解析し、構造化データに変換
  - 予約日時の抽出
  - 顧客情報の抽出（氏名、人数）
  - アレルギー・備考の抽出

### 4. Sheets Writer
- **技術**: Node.jsモジュール（Orchestratorから呼び出し）
- **役割**: 解析した予約情報をSpreadsheetに追記
  - サービスアカウント認証
  - Google Sheets API経由で行を追加
  - 書き込み先: 指定されたSpreadsheetの「予約台帳」シート

### 3. Google Spreadsheet (予約台帳)
- **技術**: Google Sheets
- **役割**: 
  - 予約リストの一覧表示（日付・時刻・氏名・人数・アレルギー・備考）
  - 手動での予約追加・編集・削除
  - フィルター・ソート機能で本日分を抽出
  - 印刷範囲設定・PDF出力
- **利点**: 
  - 権限管理とリアルタイム共有が標準機能
  - モバイルからもアクセス可能
  - 印刷レイアウトの柔軟なカスタマイズ

## GCP無料枠での運用

- Cloud Functions: 月200万リクエスト
- Google Sheets API: 無料枠（1プロジェクトあたり300リクエスト/分/ユーザー）
- Gmail API: 無料枠（1日10億クォータユニット）

→ 小規模店舗であれば無料枠内で十分運用可能

## セキュリティ

- Gmail API認証: OAuth 2.0
- Google Sheets API認証: サービスアカウント or OAuth 2.0
- HTTPS通信のみ
- Spreadsheet共有権限で閲覧・編集を制御

## 運用モデルと責任分離

本プロジェクトは「汎用的な予約メール整形ソースコード」を公開する形を取り、実際のデプロイ・メール受信設定・データ保持期間の方針決定は各店舗側の責任範囲とします。

### データフロー上の個人情報位置づけ
1. 予約サイト → 通知メール（氏名・人数・アレルギー）
2. Gmail受信（店舗運用環境）
3. Cloud Functions解析（一時的に本文を処理）
4. Google Sheets書き込み（予約台帳として保存）
5. スタッフがSpreadsheet開く → 印刷

### 個人情報削除・保持ポリシー例（店舗側で調整）
- Spreadsheet上での保持期間は店舗判断（例: 30日後に古い行を削除）
- 不要な予約は手動で行削除
- シート全体の閲覧権限を適切に設定（店舗スタッフのみ）

### カスタマイズポイント
- Spreadsheetテンプレート（列構成・フィルター・条件付き書式）
- 複数店舗運用時はシートを分ける or Spreadsheetを分ける
- 解析失敗時の通知（Slack/Emailなど）

### リスク低減策
- パーサーログに本文全体を出力しない（要修正時は匿名化サンプルを利用）
- エラーハンドリングで個人情報を例外に含めない
- GitHub Issueに実データを貼り付けない運用ルール

より詳細なポリシー例は `docs/privacy.md` を参照してください。
