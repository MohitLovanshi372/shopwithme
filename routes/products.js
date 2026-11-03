const express = require('express');
const Product = require('../models/Product');
const { idValid, productInput } = require('../lib/validation');
const { requireLogin, requireAdmin } = require('../lib/security');
const router = express.Router();
const output = p => ({ id: String(p._id), name: p.name, brand: p.brand, category: p.category, description: p.description, price: p.price, mrp: p.mrp, stock: p.stock, image: p.image, imageCredit: p.imageCredit || '', imageLicense: p.imageLicense || '', sourceUrl: p.sourceUrl || '', active: p.active });
router.get('/', async (_req, res, next) => {
  try {
    const products = await Product.find({ active: true }).sort({ createdAt: -1 }).limit(400).lean();
    res.json({ products: products.map(output) });
  } catch (err) { next(err); }
});
// Public read-only history. Existing seeded products have no historical prices until updates occur.
router.get('/:id/price-history', async (req, res, next) => {
  try {
    if (!idValid(req.params.id)) return res.status(400).json({ error: 'Invalid product ID.' });
    const product = await Product.findOne({ _id: req.params.id, active: true })
      .select('price priceHistory').lean();
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    const changes = (product.priceHistory || []).map(entry => ({
      previousPrice: entry.previousPrice ?? null,
      price: entry.price,
      changedAt: entry.changedAt
    })).sort((a, b) => new Date(a.changedAt) - new Date(b.changedAt));
    return res.json({
      productId: String(product._id),
      currentPrice: product.price,
      timezone: 'Asia/Kolkata',
      changes
    });
  } catch (err) { next(err); }
});
router.post('/', requireLogin, requireAdmin, async (req, res, next) => {
  try {
    const input = productInput(req.body);
    if (!input) return res.status(400).json({ error: 'Invalid product fields.' });
    const p = await Product.create({ ...input, priceHistory: [{ previousPrice: null, price: input.price, changedAt: new Date() }] });
    return res.status(201).json({ product: output(p) });
  } catch (err) { next(err); }
});
router.put('/:id', requireLogin, requireAdmin, async (req, res, next) => {
  try {
    if (!idValid(req.params.id)) return res.status(400).json({ error: 'Invalid product ID.' });
    const input = productInput(req.body);
    if (!input) return res.status(400).json({ error: 'Invalid product fields.' });
    const before = await Product.findOne({ _id: req.params.id, active: true }).select('price image').lean();
    if (!before) return res.status(404).json({ error: 'Product not found.' });
    const changed = before.price !== input.price;
    // A single MongoDB update persists the price and its audit entry atomically.
    // The price predicate also guards against two concurrent conflicting price edits.
    const updates = { $set: { ...input } };
    // Photo credits describe the actual current image, not a previously imported photo.
    if (before.image !== input.image) {
      updates.$set.imageCredit = '';
      updates.$set.imageLicense = '';
    }
    if (changed) {
      updates.$push = { priceHistory: { $each: [{
        previousPrice: before.price, price: input.price, changedAt: new Date()
      }], $slice: -180 } };
    }
    const p = await Product.findOneAndUpdate(
      { _id: req.params.id, active: true, price: before.price },
      updates, { new: true, runValidators: true }
    );
    if (!p) return res.status(409).json({ error: 'Product changed during editing. Refresh and retry.' });
    return res.json({ product: output(p) });
  } catch (err) { next(err); }
});
router.delete('/:id', requireLogin, requireAdmin, async (req, res, next) => {
  try {
    if (!idValid(req.params.id)) return res.status(400).json({ error: 'Invalid product ID.' });
    const p = await Product.findOneAndUpdate({ _id: req.params.id, active: true }, { $set: { active: false } });
    if (!p) return res.status(404).json({ error: 'Product not found.' });
    return res.json({ ok: true });
  } catch (err) { next(err); }
});
module.exports = router;
