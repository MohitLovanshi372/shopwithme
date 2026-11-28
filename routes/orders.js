const express = require('express');
const Order = require('../models/Order');
const { requireLogin } = require('../lib/security');
const router = express.Router();
router.get('/', requireLogin, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.currentUser.id }).sort({ createdAt: -1 }).limit(30).lean();
    res.json({ orders: orders.map(o => ({
      id: String(o._id),
      status: o.status,
      mrpTotal: o.mrpTotal || o.total,
      productDiscount: o.productDiscount || 0,
      subtotal: o.subtotal || o.total,
      total: o.total,
      couponDiscount: o.couponDiscount,
      delivery: o.delivery || null,
      items: o.items.map(i => ({
        name: i.name,
        brand: i.brand || '',
        image: i.image || '',
        quantity: i.quantity,
        price: i.price
      })),
      createdAt: o.createdAt
    })) });
  } catch (err) { next(err); }
});
module.exports = router;

