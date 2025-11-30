# テスト用メールサンプル

このディレクトリには、各予約サイトからの通知メールのサンプルを配置します。

## サンプルファイルの形式

各ファイルは以下の形式で保存してください:

```
{予約サイト名}-sample{連番}.txt
```

例:
- `tabelog-sample1.txt`
- `tabelog-sample2.txt`
- `gurunavi-sample1.txt`

## ファイル内容

実際のメール内容を元にしますが、個人情報は必ず匿名化してください（氏名→イニシャル、電話番号→下4桁以外マスク 等）。実メールの生データをIssue/PRに貼り付けることは禁止です。

### 匿名化テンプレート例

| 項目 | 元データ例 | 匿名化例 |
| --- | --- | --- |
| 氏名 | 佐藤太郎 | 佐藤T / S.T |
| 電話番号 | 090-1234-5678 | ****-****-5678 |
| 予約番号 | ABCD-1234 | ABCD-**** |
| メール | taro@example.com | t***@example.com |

### 注意事項
- ラベルの揺れ（: / ：、全角・半角スペース）をそのまま残すと検証に有益です。
- 実店舗名・URL・予約サイトの識別情報は、必要に応じて一般的な名前に置換してください。

## 使用方法

```javascript
const fs = require('fs');
const parser = require('../../src/functions/email-parser/parsers/tabelog');

const emailContent = fs.readFileSync('./tabelog-sample1.txt', 'utf-8');
const result = parser.parse(emailContent);
console.log(result);
```
