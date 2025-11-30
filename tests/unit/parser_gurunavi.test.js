const assert = require('assert');
const path = require('path');
const fs = require('fs');
const { parse } = require('../../src/functions/email-parser/index');

const sample = fs.readFileSync(path.resolve(__dirname, '../email-samples/gurunavi-sample1.txt'), 'utf-8');
const result = parse(sample);

assert.strictEqual(result.source, 'gurunavi');
assert.ok(result.reservation);
assert.strictEqual(result.reservation.reservationTime, '19:30');
assert.ok(/田中/.test(result.reservation.customerName));
assert.strictEqual(result.reservation.numberOfGuests, 2);
assert.strictEqual(result.reservation.allergies, '卵');

console.log('parser_gurunavi.test.js OK');
