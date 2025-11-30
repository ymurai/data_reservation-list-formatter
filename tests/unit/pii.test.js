const assert = require('assert');
const { redactPII, redactObject } = require('../../src/functions/email-parser/pii');

// Email masking
assert.strictEqual(redactPII('mail: taro@example.com'), 'mail: ***@***');

// Phone masking
assert.strictEqual(redactPII('tel: 090-1234-5678'), 'tel: ****-****-5678');
assert.strictEqual(redactPII('tel: 0312345678'), 'tel: ****-****-5678');

// Name line masking (labeled)
const nameIn = 'お名前：佐藤太郎 様\n予約者: 山田花子';
const nameOut = redactPII(nameIn);
assert.ok(/お名前：\*\*\*\s?様/.test(nameOut));
assert.ok(/予約者: \*\*\*/.test(nameOut));

// Reservation id masking
assert.strictEqual(redactPII('予約番号: ABCD-1234'), '予約番号: ****');

// Object masking
const obj = { email: 'foo@bar.com', tel: '03-1234-5678', nested: { name: '予約者: 田中' } };
const red = redactObject(obj);
assert.strictEqual(red.email, '***@***');
assert.strictEqual(red.tel, '****-****-5678');
assert.ok(/\*\*\*/.test(red.nested.name));

console.log('pii.test.js OK');
