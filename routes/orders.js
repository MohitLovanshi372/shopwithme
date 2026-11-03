const express = require('express');
const Order = require('../models/Order');
const { requireLogin, requireBuyer } = require('../lib/security');
const { buyerOrderView } = require('../lib/commerce');
const router = express.Router();
router.get('/', requireLogin, requireBuyer, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.currentUser.id }).sort({ createdAt: -1 }).limit(30).lean();
    res.json({ orders: orders.map(buyerOrderView) });
  } catch (err) { next(err); }
});
module.exports = router;
