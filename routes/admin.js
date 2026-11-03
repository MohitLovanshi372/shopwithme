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
// Read-only operational views. Route-level middleware above requires an admin session.
router.get('/orders', async (_req, res, next) => {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 }).limit(50)
      .populate('user', 'name email').lean();
    return res.json({ orders: orders.map(o => ({
      id: String(o._id),
      buyerName: o.user?.name || 'Deleted account',
      buyerEmail: o.user?.email || '',
      status: o.status,
      total: o.total,
      itemCount: o.items.reduce((sum, item) => sum + item.quantity, 0),
      createdAt: o.createdAt
    })) });
  } catch (err) { next(err); }
});
router.get('/users', async (_req, res, next) => {
  try {
    const users = await User.find({}).select('name email role createdAt')
      .sort({ createdAt: -1 }).limit(50).lean();
    return res.json({ users: users.map(u => ({
      id: String(u._id), name: u.name, email: u.email, role: u.role, createdAt: u.createdAt
    })) });
  } catch (err) { next(err); }
});
module.exports = router;
