const express = require('express');
const Order = require('../models/Order');
const { requireLogin, requireBuyer } = require('../lib/security');
const router = express.Router();
router.get('/', requireLogin, requireBuyer, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.currentUser.id }).sort({ createdAt: -1 }).limit(30).lean();
    res.json({ orders: orders.map(o => ({
      id: String(o._id), status: o.status, total: o.total, couponDiscount: o.couponDiscount,
      items: o.items.map(i => ({ name: i.name, quantity: i.quantity, price: i.price })), createdAt: o.createdAt
    })) });
  } catch (err) { next(err); }
});
module.exports = router;
