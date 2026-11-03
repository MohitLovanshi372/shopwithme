'use strict';
const express = require('express');
const Order = require('../models/Order');
const { requireLogin, requireBuyer } = require('../lib/security');
const { buyerOrderView } = require('../lib/commerce');
const gateway = require('../lib/payment-gateway');
const router = express.Router();

async function markCaptured(order, paymentId) {
  if (order.paymentStatus === 'paid') return order.gatewayPaymentId === paymentId ? order : null;
  if (order.paymentStatus !== 'pending' || order.fulfillmentStatus !== 'awaiting_payment') {
    if (order.fulfillmentStatus === 'cancelled') {
      await Order.updateOne({ _id: order._id, paymentStatus: 'pending' },
        { $set: { paymentStatus: 'refund_required', gatewayPaymentId: paymentId } });
    }
    return null;
  }
  const updated = await Order.findOneAndUpdate(
    { _id: order._id, paymentStatus: 'pending', fulfillmentStatus: 'awaiting_payment' },
    {
      $set: { paymentStatus: 'paid', gatewayPaymentId: paymentId, fulfillmentStatus: 'placed' },
      $push: { statusHistory: { status: 'placed', at: new Date(), note: 'Gateway payment captured and verified' } }
    }, { new: true }
  );
  if (updated) return updated;
  const latest = await Order.findById(order._id);
  return latest?.paymentStatus === 'paid' && latest.gatewayPaymentId === paymentId ? latest : null;
}
router.get('/config', (_req, res) => {
  const cfg = gateway.paymentConfig();
  res.json({ enabled: Boolean(cfg), mode: cfg?.mode || 'unconfigured', methods: ['UPI Intent', 'UPI QR', 'other gateway-supported methods'] });
});
router.post('/verify', requireLogin, requireBuyer, async (req, res, next) => {
  try {
    const { shopOrderId, razorpay_order_id: gatewayOrderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body || {};
    if (!shopOrderId || !gatewayOrderId || !paymentId || !signature) return res.status(400).json({ error: 'Incomplete payment details.' });
    if (typeof shopOrderId !== 'string' || !/^[a-f0-9]{24}$/i.test(shopOrderId))
      return res.status(400).json({ error: 'Invalid shop order identifier.' });
    const order = await Order.findOne({
      _id: shopOrderId,
      user: req.currentUser.id,
      gatewayOrderId, paymentMethod: 'razorpay'
    });
    if (!order) return res.status(404).json({ error: 'Payment order not found.' });
    if (order.paymentStatus === 'paid' && order.gatewayPaymentId === paymentId)
      return res.json({ order: buyerOrderView(order), verified: true });
    const verified = await gateway.verifyCapturedPayment({
      orderId: order.gatewayOrderId, paymentId, signature, total: order.total
    });
    if (!verified) return res.status(409).json({ error: 'Payment has not been verified as captured. Check your transaction status.' });
    const paid = await markCaptured(order, paymentId);
    if (!paid) return res.status(409).json({ error: 'Order could not be confirmed. Contact the store before retrying payment.' });
    return res.json({ verified: true, order: buyerOrderView(paid) });
  } catch (error) { next(error); }
});

async function webhook(req, res, next) {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!gateway.paymentConfig() || !secret)
      return res.status(503).json({ error: 'Payment webhooks are not configured.' });
    if (!gateway.webhookSignatureValid(req.body, req.get('X-Razorpay-Signature'), secret))
      return res.status(403).json({ error: 'Invalid webhook signature.' });
    const payload = JSON.parse(req.body.toString('utf8'));
    if (payload.event !== 'payment.captured') return res.json({ received: true });
    const payment = payload.payload?.payment?.entity;
    if (!payment || payment.status !== 'captured' || payment.currency !== 'INR' ||
        !/^pay_[A-Za-z0-9]+$/.test(payment.id || '') ||
        !/^order_[A-Za-z0-9]+$/.test(payment.order_id || ''))
      return res.status(400).json({ error: 'Invalid payment notification.' });
    const order = await Order.findOne({ gatewayOrderId: payment.order_id, paymentMethod: 'razorpay' });
    if (!order) return res.json({ received: true });
    if (payment.amount !== order.total * 100) return res.status(409).json({ error: 'Payment amount mismatch.' });
    const updated = await markCaptured(order, payment.id);
    if (!updated) return res.status(409).json({ error: 'Payment requires merchant review.' });
    return res.json({ received: true });
  } catch (error) { next(error); }
}
module.exports = { router, webhook, markCaptured };
