const assert = require('assert');
const path = require('path');
const fs = require('fs');
const { parse } = require('../../src/functions/email-parser/index');

const sample = fs.readFileSync(path.resolve(__dirname, '../email-samples/tabelog-sample3-label-variant.txt'), 'utf-8');
const result = parse(sample);

assert.strictEqual(result.source, 'tabelog');
assert.ok(result.reservation);
assert.strictEqual(result.reservation.reservationTime, '20:00');
assert.ok(/鈴木/.test(result.reservation.customerName));
assert.strictEqual(result.reservation.numberOfGuests, 3);
assert.ok(/そば/.test(result.reservation.allergies));

console.log('parser_label_variant.test.js OK');
