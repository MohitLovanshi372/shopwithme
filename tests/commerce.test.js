const { test } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { validateAddress, shippingQuote } = require('../lib/commerce');
const gateway = require('../lib/payment-gateway');

const address = {
  fullName: 'Example Buyer', phone: '9876543210',
  addressLine1: '12 Example Road, Sample Nagar', addressLine2: 'Near park',
  city: 'Indore', state: 'Madhya Pradesh', pincode: '452001'
};
test('Indian shipping address needs complete delivery details', () => {
  assert.deepEqual(validateAddress(address), address);
  assert.equal(validateAddress({ ...address, pincode: '000000' }), null);
  assert.equal(validateAddress({ ...address, phone: '12345' }), null);
  assert.equal(validateAddress({ ...address, addressLine1: 'abc' }), null);
  assert.equal(validateAddress({ ...address, isAdmin: true }), null);
  assert.equal(validateAddress({}), null);
});
test('shipping is transparent and free only from eligible amount', () => {
  assert.equal(shippingQuote(100), 59);
  assert.equal(shippingQuote(998), 59);
  assert.equal(shippingQuote(999), 0);
  assert.equal(shippingQuote(3000), 0);
  assert.throws(() => shippingQuote(-1));
});
test('gateway HMAC verification rejects fake signatures', () => {
  const secret = 'test-secret-not-live';
  const order = 'order_Mock123', payment = 'pay_Mock123';
  const signature = crypto.createHmac('sha256', secret).update(order + '|' + payment).digest('hex');
  assert.equal(gateway.checkoutSignatureValid(order, payment, signature, secret), true);
  assert.equal(gateway.checkoutSignatureValid(order, payment, '0'.repeat(64), secret), false);
  const body = Buffer.from(JSON.stringify({ event: 'payment.captured' }));
  const webhookSignature = crypto.createHmac('sha256', secret).update(body).digest('hex');
  assert.equal(gateway.webhookSignatureValid(body, webhookSignature, secret), true);
  assert.equal(gateway.webhookSignatureValid(Buffer.from('other'), webhookSignature, secret), false);
});
test('gateway defaults disabled without merchant credentials', () => {
  const old = { id: process.env.RAZORPAY_KEY_ID, secret: process.env.RAZORPAY_KEY_SECRET, flag: process.env.ENABLE_LIVE_PAYMENTS };
  try {
    delete process.env.RAZORPAY_KEY_ID;
    delete process.env.RAZORPAY_KEY_SECRET;
    assert.equal(gateway.paymentConfig(), null);
    process.env.RAZORPAY_KEY_ID = 'rzp_live_mockid';
    process.env.RAZORPAY_KEY_SECRET = 'mock-live-secret';
    process.env.ENABLE_LIVE_PAYMENTS = 'false';
    assert.equal(gateway.paymentConfig(), null);
  } finally {
    if (old.id === undefined) delete process.env.RAZORPAY_KEY_ID; else process.env.RAZORPAY_KEY_ID = old.id;
    if (old.secret === undefined) delete process.env.RAZORPAY_KEY_SECRET; else process.env.RAZORPAY_KEY_SECRET = old.secret;
    if (old.flag === undefined) delete process.env.ENABLE_LIVE_PAYMENTS; else process.env.ENABLE_LIVE_PAYMENTS = old.flag;
  }
});
test('server-side captured status, amount and order must all match', async () => {
  const old = { id: process.env.RAZORPAY_KEY_ID, secret: process.env.RAZORPAY_KEY_SECRET };
  process.env.RAZORPAY_KEY_ID = 'rzp_test_mockid';
  process.env.RAZORPAY_KEY_SECRET = 'mock-secret';
  const orderId = 'order_Example123', paymentId = 'pay_Example123', total = 1299;
  const signature = crypto.createHmac('sha256', 'mock-secret').update(orderId + '|' + paymentId).digest('hex');
  let requests = 0;
  const response = (body) => async (url, options) => {
    requests++;
    assert.ok(url.startsWith('https://api.razorpay.com/v1/payments/'));
    assert.match(options.headers.Authorization, /^Basic /);
    return { ok: true, json: async () => body };
  };
  try {
    const params = { orderId, paymentId, signature, total };
    assert.equal(await gateway.verifyCapturedPayment(params, response({
      status: 'captured', order_id: orderId, amount: 129900, currency: 'INR'
    })), true);
    assert.equal(await gateway.verifyCapturedPayment(params, response({
      status: 'authorized', order_id: orderId, amount: 129900, currency: 'INR'
    })), false);
    assert.equal(await gateway.verifyCapturedPayment(params, response({
      status: 'captured', order_id: orderId, amount: 129800, currency: 'INR'
    })), false);
    assert.equal(await gateway.verifyCapturedPayment({ ...params, signature: '0'.repeat(64) }, response({})), false);
    assert.equal(requests, 3);
  } finally {
    if (old.id === undefined) delete process.env.RAZORPAY_KEY_ID; else process.env.RAZORPAY_KEY_ID = old.id;
    if (old.secret === undefined) delete process.env.RAZORPAY_KEY_SECRET; else process.env.RAZORPAY_KEY_SECRET = old.secret;
  }
});
