const express = require('express');
const Product = require('../models/Product');
const User = require('../models/User');
const Order = require('../models/Order');
const { idValid, validQuantity } = require('../lib/validation');
const { requireLogin, requireBuyer } = require('../lib/security');
const { getCartSummary } = require('../shop-utils');
const crypto = require('node:crypto');
const { validateAddress, shippingQuote, buyerOrderView } = require('../lib/commerce');
const { paymentConfig, createGatewayOrder } = require('../lib/payment-gateway');
const router = express.Router();
router.use(requireLogin, requireBuyer);
async function cartData(user) {
  const ids = user.cart.map(line => line.product);
  const catalog = await Product.find({ _id: { $in: ids }, active: true }).lean();
  const lookup = new Map(catalog.map(p => [String(p._id), p]));
  const items = [];
  for (const line of user.cart) {
    const p = lookup.get(String(line.product));
    if (p) items.push({ productId: String(p._id), name: p.name, brand: p.brand, image: p.image, price: p.price, mrp: p.mrp, stock: p.stock, quantity: line.quantity });
  }
  return items;
}
function totals(items, coupon) {
  return getCartSummary(items.map(p => ({ id: p.productId, quantity: p.quantity })), items.map(p => ({ id: p.productId, price: p.price, mrp: p.mrp })), coupon);
}
router.get('/', async (req, res, next) => {
  try {
    const items = await cartData(req.currentUser);
    res.json({ items, summary: totals(items, typeof req.query.coupon === 'string' ? req.query.coupon : '') });
  } catch (err) { next(err); }
});
router.put('/:id', async (req, res, next) => {
  try {
    const id = req.params.id, quantity = req.body?.quantity;
    if (!idValid(id) || !validQuantity(quantity)) return res.status(400).json({ error: 'Invalid product ID or quantity.' });
    const product = await Product.findOne({ _id: id, active: true });
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    if (product.stock < quantity) return res.status(409).json({ error: 'Insufficient stock.' });
    const user = await User.findById(req.currentUser.id);
    const item = user.cart.find(line => String(line.product) === id);
    if (item) item.quantity = quantity;
    else user.cart.push({ product: id, quantity });
    await user.save();
    const items = await cartData(user);
    return res.json({ items, summary: totals(items, '') });
  } catch (err) { next(err); }
});
router.delete('/:id', async (req, res, next) => {
  try {
    if (!idValid(req.params.id)) return res.status(400).json({ error: 'Invalid product ID.' });
    const user = await User.findById(req.currentUser.id);
    user.cart = user.cart.filter(line => String(line.product) !== req.params.id);
    await user.save();
    const items = await cartData(user);
    return res.json({ items, summary: totals(items, '') });
  } catch (err) { next(err); }
});
router.post('/demo-checkout', async (req, res, next) => {
  try {
    const coupon = typeof req.body?.coupon === 'string' ? req.body.coupon.slice(0, 20) : '';
    const user = await User.findById(req.currentUser.id);
    const items = await cartData(user);
    if (!items.length) return res.status(400).json({ error: 'Cart is empty.' });
    if (items.some(p => p.stock < p.quantity)) return res.status(409).json({ error: 'Stock changed. Update your cart.' });
    const summary = totals(items, coupon);
    const order = await Order.create({
      user: user.id,
      items: items.map(p => ({ product: p.productId, name: p.name, quantity: p.quantity, price: p.price })),
      total: summary.total, couponDiscount: summary.couponDiscount
    });
    user.cart = [];
    await user.save();
    return res.status(201).json({ order: { id: String(order._id), status: 'demo', total: order.total }, demo: true });
  } catch (err) { next(err); }
});

async function restoreStock(reserved) {
  for (const item of reserved) {
    await Product.updateOne({ _id: item.productId }, { $inc: { stock: item.quantity } });
  }
}
async function reserveStock(items) {
  const reserved = [];
  try {
    for (const item of items) {
      const result = await Product.findOneAndUpdate({
        _id: item.productId, active: true, stock: { $gte: item.quantity }
      }, { $inc: { stock: -item.quantity } }, { new: true });
      if (!result) {
        const error = Error('An item is out of stock. Refresh your cart.');
        error.status = 409;
        throw error;
      }
      reserved.push(item);
    }
    return reserved;
  } catch (error) {
    await restoreStock(reserved);
    throw error;
  }
}
// Checkout uses database prices only; client-supplied amounts and "paid" flags are ignored.
// This is a prototype reservation flow. A production multi-item checkout should run in
// MongoDB replica-set transactions with reservation TTL and background reconciliation.
router.post('/checkout', async (req, res, next) => {
  try {
    const address = validateAddress(req.body?.address);
    const method = req.body?.paymentMethod;
    const token = req.body?.checkoutToken;
    const coupon = typeof req.body?.coupon === 'string' ? req.body.coupon.slice(0, 20) : '';
    if (!address) return res.status(400).json({ error: 'Enter a valid Indian delivery address and phone number.' });
    if (!['demo', 'cod_demo', 'razorpay'].includes(method))
      return res.status(400).json({ error: 'Unsupported checkout method.' });
    if (typeof token !== 'string' || !/^[a-f0-9-]{36}$/i.test(token))
      return res.status(400).json({ error: 'Missing checkout request identifier.' });
    if (method === 'razorpay' && !paymentConfig())
      return res.status(503).json({ error: 'UPI/QR checkout is not configured. Use demo checkout only.' });

    const found = await Order.findOne({ user: req.currentUser.id, checkoutToken: token });
    if (found) {
      return res.json({
        order: buyerOrderView(found), demo: found.paymentMethod !== 'razorpay',
        ...(found.paymentMethod === 'razorpay' ? {
          gateway: { keyId: paymentConfig()?.keyId, orderId: found.gatewayOrderId, amount: found.total * 100, currency: 'INR' }
        } : {})
      });
    }
    const user = await User.findById(req.currentUser.id);
    const items = await cartData(user);
    if (!items.length) return res.status(400).json({ error: 'Your cart is empty.' });
    if (items.length > 60) return res.status(400).json({ error: 'Cart contains too many different items.' });
    if (items.some(item => item.quantity > item.stock))
      return res.status(409).json({ error: 'Stock quantity changed. Review your cart before checkout.' });
    const summary = totals(items, coupon);
    const fee = shippingQuote(summary.total);
    const total = summary.total + fee;
    let gateway = null;
    if (method === 'razorpay') {
      try {
        gateway = await createGatewayOrder(total, 'swm_' + crypto.randomBytes(10).toString('hex'));
      } catch (error) {
        return res.status(502).json({ error: 'Unable to initialize payment with the gateway. No order was placed.' });
      }
    }
    const reserved = await reserveStock(items);
    let order;
    try {
      order = await Order.create({
        user: user._id, checkoutToken: token,
        items: items.map(item => ({ product: item.productId, name: item.name, quantity: item.quantity, price: item.price })),
        total, couponDiscount: summary.couponDiscount, shippingFee: fee,
        shippingAddress: address, paymentMethod: method,
        paymentStatus: method === 'razorpay' ? 'pending' : method === 'cod_demo' ? 'pending' : 'demo',
        fulfillmentStatus: method === 'razorpay' ? 'awaiting_payment' : 'placed',
        gatewayOrderId: gateway?.orderId,
        statusHistory: [{
          status: method === 'razorpay' ? 'awaiting_payment' : 'placed',
          at: new Date(),
          note: method === 'razorpay' ? 'Awaiting verified gateway payment' : 'Demo order — no real delivery'
        }]
      });
    } catch (error) {
      await restoreStock(reserved);
      if (error?.code === 11000) {
        const existing = await Order.findOne({ user: req.currentUser.id, checkoutToken: token });
        if (existing) return res.json({
          order: buyerOrderView(existing), demo: existing.paymentMethod !== 'razorpay',
          ...(existing.paymentMethod === 'razorpay' && paymentConfig() ? {
            gateway: { keyId: paymentConfig().keyId, orderId: existing.gatewayOrderId,
              amount: existing.total * 100, currency: 'INR' }
          } : {})
        });
      }
      throw error;
    }
    // Order exists and stock is reserved; do not roll back after this point.
    await User.updateOne({ _id: user._id }, { $set: { cart: [] } });
    return res.status(201).json({
      order: buyerOrderView(order), demo: method !== 'razorpay',
      ...(gateway ? { gateway } : {})
    });
  } catch (error) {
    if (error.status === 409) return res.status(409).json({ error: error.message });
    next(error);
  }
});

module.exports = router;
