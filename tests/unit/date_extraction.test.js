const assert = require('assert');
const { extractDate } = require('../../src/functions/email-parser/extract');

// YYYY年MM月DD日 format
assert.strictEqual(extractDate('2025年11月30日 18:00'), '2025-11-30');
assert.strictEqual(extractDate('日時: 2025年12月01日 19:30'), '2025-12-01');

// YYYY-MM-DD format
assert.strictEqual(extractDate('2025-11-30 18:00'), '2025-11-30');

// YYYY/MM/DD format
assert.strictEqual(extractDate('2025/12/01 19:30'), '2025-12-01');

// Padding check
assert.strictEqual(extractDate('2025年1月5日'), '2025-01-05');

// Not found
assert.strictEqual(extractDate('予約者: 山田'), null);

console.log('date_extraction.test.js OK');
