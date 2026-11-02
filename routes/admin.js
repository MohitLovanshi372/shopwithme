const express = require('express');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { requireLogin, requireAdmin } = require('../lib/security');
const router = express.Router();
router.use(requireLogin, requireAdmin);
router.get('/stats', async (_req, res, next) => {
  try {
    const [users, products, activeProducts, demoOrders] = await Promise.all([
      User.countDocuments(), Product.countDocuments(), Product.countDocuments({ active: true }), Order.countDocuments()
    ]);
    res.json({ users, products, activeProducts, demoOrders });
  } catch (err) { next(err); }
});
module.exports = router;
