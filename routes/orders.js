const express = require('express');
const Order = require('../models/Order');
const { requireLogin, requireBuyer } = require('../lib/security');
const { buyerOrderView } = require('../lib/commerce');
const { idValid } = require('../lib/validation');
const { paymentConfig } = require('../lib/payment-gateway');
const router = express.Router();
router.get('/', requireLogin, requireBuyer, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.currentUser.id }).sort({ createdAt: -1 }).limit(30).lean();
    res.json({ orders: orders.map(buyerOrderView) });
  } catch (err) { next(err); }
});

router.get('/:id/pay', requireLogin, requireBuyer, async (req, res, next) => {
  try {
    if (!idValid(req.params.id)) return res.status(400).json({ error: 'Invalid order ID.' });
    const order = await Order.findOne({ _id: req.params.id, user: req.currentUser.id });
    if (!order) return res.status(404).json({ error: 'Order not found.' });
    if (order.paymentMethod !== 'razorpay' || order.paymentStatus !== 'pending' ||
        order.fulfillmentStatus !== 'awaiting_payment' || !order.gatewayOrderId)
      return res.status(409).json({ error: 'This order is not awaiting online payment.' });
    const cfg = paymentConfig();
    if (!cfg) return res.status(503).json({ error: 'Online gateway is not currently configured.' });
    return res.json({
      gateway: { keyId: cfg.keyId, orderId: order.gatewayOrderId,
        amount: order.total * 100, currency: 'INR' },
      shopOrderId: String(order._id)
    });
  } catch (error) { next(error); }
});

module.exports = router;
