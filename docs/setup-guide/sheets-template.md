# Spreadsheet template setup guide

## Overview
このガイドでは、予約リストを管理するためのGoogle Spreadsheetのテンプレート設定方法を説明します。

## Spreadsheet structure

### Sheet name
**必須**: シート名は `予約台帳` にしてください（Cloud Functionからのアクセスに使用）

英語版の場合は、Cloud Function側のコードを変更する必要があります。

### Header row (1行目)

| A列 | B列 | C列 | D列 | E列 | F列 | G列 |
|-----|-----|-----|-----|-----|-----|-----|
| 予約日 | 時刻 | お名前 | 人数 | アレルギー | 備考 | ソース |

英語版:

| A | B | C | D | E | F | G |
|---|---|---|---|---|---|---|
| Date | Time | Name | Guests | Allergies | Notes | Source |

## Setup steps

### 1. Create new Spreadsheet
1. Google Driveにアクセス
2. 「新規」→「Google スプレッドシート」→「空白のスプレッドシート」
3. ファイル名を設定(例: `レストラン予約リスト`)

### 2. Set up headers
1. 1行目に上記のヘッダーを入力
2. ヘッダー行の書式設定:
   - 太字: セル選択 → `⌘+B` (Mac) or `Ctrl+B` (Windows)
   - 背景色: 薄い青またはグレー
   - 固定: 表示 → 固定 → 1行

### 3. Column formatting

#### A列: 予約日 (Date)
- 書式 → 数字 → カスタム数値形式 → `yyyy-mm-dd`
- 幅: 100px

#### B列: 時刻 (Time)
- 書式 → 数字 → カスタム数値形式 → `hh:mm`
- 幅: 70px

#### C列: お名前 (Name)
- 書式 → 数字 → 書式なしテキスト
- 幅: 120px

#### D列: 人数 (Guests)
- 書式 → 数字 → 数値
- 幅: 60px

#### E列: アレルギー (Allergies)
- 書式 → 数字 → 書式なしテキスト
- 幅: 150px

#### F列: 備考 (Notes)
- 書式 → 数字 → 書式なしテキスト
- 幅: 200px

#### G列: ソース (Source)
- 書式 → 数字 → 書式なしテキスト
- 幅: 100px

### 4. Conditional formatting (optional)

今日の予約をハイライト:
1. データ範囲を選択 (A2:G)
2. 書式 → 条件付き書式
3. 条件: `カスタム数式` → `=A2=TODAY()`
4. 書式スタイル: 背景色を薄い黄色
5. 完了

過去の予約をグレーアウト:
1. データ範囲を選択 (A2:G)
2. 書式 → 条件付き書式
3. 条件: `カスタム数式` → `=A2<TODAY()`
4. 書式スタイル: テキスト色をグレー、背景色を薄いグレー
5. 完了

### 5. Filter and sort
1. ヘッダー行を選択 (A1:G1)
2. データ → フィルタを作成
3. デフォルトソート: A列(予約日)で昇順

### 6. Print settings

厨房での印刷用に最適化:
1. ファイル → 印刷設定
2. 用紙サイズ: A4
3. 印刷の向き: 横
4. スケール: ページに合わせる
5. ヘッダーとフッター: オフ
6. グリッド線: 表示
7. 繰り返し行: 1行目(ヘッダー)

### 7. Share with service account

⚠️ **重要**: Cloud Functionからアクセスするには、サービスアカウントに権限を付与する必要があります。

1. スプレッドシートの「共有」ボタンをクリック
2. サービスアカウントのメールアドレスを入力  
   例: `reservation-app@your-project.iam.gserviceaccount.com`
3. 権限: **編集者** を選択
4. 「送信」

詳細は `/docs/setup-guide/manual-draft/02-sheets-api-setup.md` を参照。

## Usage example

Cloud Functionが自動的に以下のような行を追加します:

| 予約日 | 時刻 | お名前 | 人数 | アレルギー | 備考 | ソース |
|--------|------|--------|------|------------|------|--------|
| 2024-12-20 | 18:00 | 佐藤 | 4 | なし | 窓際希望 | tabelog |
| 2024-12-20 | 19:30 | 田中 | 2 | 乳製品 |  | gurunavi |
| 2024-12-21 | 18:30 | 山田 | 6 | 卵 | 誕生日ケーキ | tabelog |

手動で編集・メモ追加も可能です。

## Backup recommendation

定期的なバックアップ推奨:
1. ファイル → コピーを作成
2. バックアップ用フォルダに保存
3. 月次または週次で実施

## Troubleshooting

### Cloud Functionからアクセスできない
- サービスアカウントに編集権限があるか確認
- SPREADSHEET_IDが正しいか確認

### 日付が正しく表示されない
- A列の書式が `yyyy-mm-dd` になっているか確認
- Cloud Functionが送信しているデータ形式を確認

### 文字化けする
- ブラウザの文字コードがUTF-8か確認
- データに特殊文字が含まれていないか確認

## Related documentation

- `/docs/setup-guide/manual-draft/02-sheets-api-setup.md` - API設定手順
- `/src/functions/sheets-writer/README.md` - Cloud Function実装
- `/docs/architecture.md` - システム全体構成
