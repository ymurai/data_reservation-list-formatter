const assert = require('assert');
const { isReservationEmail } = require('../../src/functions/gmail-watcher/index');

const cases = [
  {
    name: '一般通知メール（予約ワードなし）',
    email: {
      subject: '【重要】システムメンテナンスのお知らせ',
      from: 'no-reply@example.com',
      body: '平素よりご利用ありがとうございます。定期メンテナンスを実施します。'
    }
  },
  {
    name: '曖昧な件名（予約ワードのみ・ブランド名なし）',
    email: {
      subject: 'ご予約の確認',
      from: 'info@some-service.com',
      body: 'ご予約に関するご案内です。' // 「食べログ」「ぐるなび」なし
    }
  },
  {
    name: '英語メール（ブランド名なし）',
    email: {
      subject: 'Reservation Confirmed',
      from: 'noreply@another-service.com',
      body: 'Your table is booked.'
    }
  },
  {
    name: '社内通知（予約語句はあるがブランド名なし）',
    email: {
      subject: '予約のリマインド: 明日の会議室',
      from: 'office-admin@corp.example.com',
      body: '明日の会議室予約についてのリマインドです。'
    }
  }
];

for (const c of cases) {
  const result = isReservationEmail(c.email);
  assert.strictEqual(result, false, `${c.name} はfalseであるべき`);
}

console.log('reservation_detection_negative.test.js OK');
