const assert = require('assert');
const path = require('path');
const fs = require('fs');
const { parse } = require('../../src/functions/email-parser/index');

const sample = fs.readFileSync(path.resolve(__dirname, '../email-samples/tabelog-sample2.txt'), 'utf-8');
const result = parse(sample);

assert.strictEqual(result.source, 'tabelog');
assert.ok(result.reservation);
assert.strictEqual(result.reservation.reservationTime, '19:30');
assert.ok(/佐藤/.test(result.reservation.customerName));
assert.strictEqual(result.reservation.numberOfGuests, 2);
assert.strictEqual(result.reservation.allergies, 'なし');

console.log('parser_tabelog_fullwidth.test.js OK');
