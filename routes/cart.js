const express = require('express');
const Product = require('../models/Product');
const User = require('../models/User');
const Order = require('../models/Order');
const { idValid, validQuantity } = require('../lib/validation');
const { requireLogin, requireBuyer } = require('../lib/security');
const { getCartSummary } = require('../shop-utils');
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
module.exports = router;
