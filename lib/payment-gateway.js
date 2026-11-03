'use strict';
const crypto = require('node:crypto');
const API = 'https://api.razorpay.com/v1';
function paymentConfig() {
  const keyId = process.env.RAZORPAY_KEY_ID || '';
  const secret = process.env.RAZORPAY_KEY_SECRET || '';
  if (!keyId || !secret) return null;
  const isTest = keyId.startsWith('rzp_test_');
  const isLive = keyId.startsWith('rzp_live_');
  if (!isTest && !(isLive && process.env.ENABLE_LIVE_PAYMENTS === 'true')) return null;
  return { keyId, secret, mode: isTest ? 'test' : 'live' };
}
function equalHex(actual, expected) {
  if (typeof actual !== 'string' || !/^[a-f0-9]{64}$/.test(actual)) return false;
  const a = Buffer.from(actual, 'hex'), b = Buffer.from(expected, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function checkoutSignatureValid(orderId, paymentId, signature, secret) {
  if (typeof orderId !== 'string' || typeof paymentId !== 'string' || !secret) return false;
  const expected = crypto.createHmac('sha256', secret).update(orderId + '|' + paymentId).digest('hex');
  return equalHex(signature, expected);
}
function webhookSignatureValid(rawBody, signature, secret) {
  if (!Buffer.isBuffer(rawBody) || !secret) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  return equalHex(signature, expected);
}
async function requestRazorpay(path, options = {}, fetchImpl = fetch) {
  const cfg = paymentConfig();
  if (!cfg) throw Error('Payment gateway is not configured for this environment.');
  const response = await fetchImpl(API + path, {
    method: options.method || 'GET',
    headers: {
      Authorization: 'Basic ' + Buffer.from(cfg.keyId + ':' + cfg.secret).toString('base64'),
      'Content-Type': 'application/json'
    },
    ...(options.body ? { body: JSON.stringify(options.body) } : {}),
    signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw Error('Payment gateway request failed (' + response.status + ').');
  return response.json();
}
async function createGatewayOrder(amountInRupees, receipt, fetchImpl = fetch) {
  if (!Number.isSafeInteger(amountInRupees) || amountInRupees < 1 || amountInRupees > 10000000)
    throw Error('Invalid payable amount.');
  const amount = amountInRupees * 100;
  const data = await requestRazorpay('/orders', {
    method: 'POST',
    body: { amount, currency: 'INR', receipt: String(receipt).slice(0, 40) }
  }, fetchImpl);
  if (!/^order_[A-Za-z0-9]+$/.test(data.id || '') || data.amount !== amount || data.currency !== 'INR')
    throw Error('Invalid gateway order response.');
  return { orderId: data.id, amount, currency: 'INR', keyId: paymentConfig().keyId };
}
async function verifyCapturedPayment({ orderId, paymentId, signature, total }, fetchImpl = fetch) {
  const cfg = paymentConfig();
  if (!cfg || !/^order_[A-Za-z0-9]+$/.test(orderId || '') ||
      !/^pay_[A-Za-z0-9]+$/.test(paymentId || '') ||
      !checkoutSignatureValid(orderId, paymentId, signature, cfg.secret)) return false;
  const payment = await requestRazorpay('/payments/' + encodeURIComponent(paymentId), {}, fetchImpl);
  return payment.status === 'captured' && payment.order_id === orderId &&
    payment.currency === 'INR' && payment.amount === total * 100;
}
module.exports = {
  paymentConfig, createGatewayOrder, verifyCapturedPayment,
  checkoutSignatureValid, webhookSignatureValid
};
