const express = require('express');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { requireLogin, requireAdmin } = require('../lib/security');
const { idValid, clean } = require('../lib/validation');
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
      status: o.fulfillmentStatus || 'placed',
      paymentStatus: o.paymentStatus || 'demo',
      paymentMethod: o.paymentMethod || 'demo',
      total: o.total,
      trackingNumber: o.trackingNumber || '',
      courierName: o.courierName || '',
      shippingAddress: o.shippingAddress || null,
      itemCount: o.items.reduce((sum, item) => sum + item.quantity, 0),
      createdAt: o.createdAt
    })) });
  } catch (err) { next(err); }
});

const nextStatus = { placed: 'packed', packed: 'shipped', shipped: 'delivered' };
// Tracking is entered by staff after a genuine courier booking; never fabricate an AWB.
router.put('/orders/:id/fulfillment', async (req, res, next) => {
  try {
    if (!idValid(req.params.id)) return res.status(400).json({ error: 'Invalid order ID.' });
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found.' });
    if (!order.shippingAddress) return res.status(409).json({ error: 'Legacy order has no delivery address.' });
    if (order.paymentMethod === 'razorpay' && order.paymentStatus !== 'paid')
      return res.status(409).json({ error: 'Wait for verified captured payment before dispatch.' });
    const status = req.body?.status;
    if (nextStatus[order.fulfillmentStatus] !== status)
      return res.status(409).json({ error: 'Invalid delivery status transition.' });
    const courierName = clean(req.body?.courierName);
    const trackingNumber = clean(req.body?.trackingNumber);
    if (status === 'shipped' && (!/^[A-Za-z0-9 .-]{2,80}$/.test(courierName) ||
        !/^[A-Za-z0-9-]{5,80}$/.test(trackingNumber)))
      return res.status(400).json({ error: 'Enter a courier name and real tracking reference.' });
    const sets = { fulfillmentStatus: status };
    if (status === 'shipped') {
      sets.courierName = courierName;
      sets.trackingNumber = trackingNumber;
    }
    const updated = await Order.findOneAndUpdate(
      { _id: order._id, fulfillmentStatus: order.fulfillmentStatus },
      { $set: sets,
        $push: { statusHistory: { status, at: new Date(), note: status === 'shipped' ? 'Courier tracking entered by admin' : 'Updated by admin' } }
      },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(409).json({ error: 'Order updated elsewhere. Refresh and retry.' });
    return res.json({ id: String(updated._id), status: updated.fulfillmentStatus,
      trackingNumber: updated.trackingNumber, courierName: updated.courierName });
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
