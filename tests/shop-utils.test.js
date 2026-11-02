const { test } = require('node:test');
const assert = require('node:assert/strict');
const { getCartSummary, formatINR } = require('../shop-utils');

const products = [
  { id: 'watch', price: 1999, mrp: 2499 },
  { id: 'cover', price: 40, mrp: 60 }
];

test('empty cart always costs zero, including with a coupon', () => {
  assert.deepEqual(getCartSummary([], products, 'SHOP50'), {
    itemCount: 0, mrpTotal: 0, subtotal: 0, productDiscount: 0,
    couponDiscount: 0, total: 0, couponApplied: false
  });
});

test('quantities, MRP discount and subtotal are calculated consistently', () => {
  const value = getCartSummary([{ id: 'watch', quantity: 2 }, { id: 'cover', quantity: 1 }], products);
  assert.equal(value.itemCount, 3);
  assert.equal(value.mrpTotal, 5058);
  assert.equal(value.subtotal, 4038);
  assert.equal(value.productDiscount, 1020);
  assert.equal(value.total, 4038);
});

test('SHOP50 removes a fixed ₹50 only, case-insensitively', () => {
  const result = getCartSummary([{ id: 'watch', quantity: 1 }], products, ' shop50 ');
  assert.equal(result.couponDiscount, 50);
  assert.equal(result.total, 1949);
  assert.equal(result.couponApplied, true);
});

test('coupon never makes a payable amount negative', () => {
  const result = getCartSummary([{ id: 'cover', quantity: 1 }], products, 'SHOP50');
  assert.equal(result.couponDiscount, 40);
  assert.equal(result.total, 0);
});

test('invalid coupon does not change the amount', () => {
  const result = getCartSummary([{ id: 'cover', quantity: 2 }], products, 'NOTVALID');
  assert.equal(result.couponDiscount, 0);
  assert.equal(result.total, 80);
});

test('invalid quantities and prices are rejected', () => {
  assert.throws(() => getCartSummary([{ id: 'watch', quantity: 0 }], products), RangeError);
  assert.throws(() => getCartSummary([{ id: 'watch', quantity: 100 }], products), RangeError);
  assert.throws(() => getCartSummary([{ id: 'watch', quantity: 1.5 }], products), RangeError);
  assert.throws(() => getCartSummary([{ id: 'watch', quantity: 1 }], [{ id: 'watch', price: 300, mrp: 200 }]), RangeError);
});

test('rupee formatter uses Indian grouping', () => {
  assert.equal(formatINR(12345), '₹12,345');
});
