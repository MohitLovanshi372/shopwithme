const express = require('express');
const Product = require('../models/Product');
const { idValid, productInput } = require('../lib/validation');
const { requireLogin, requireAdmin } = require('../lib/security');
const router = express.Router();
const output = p => ({ id: String(p._id), name: p.name, brand: p.brand, category: p.category, description: p.description, price: p.price, mrp: p.mrp, stock: p.stock, image: p.image, active: p.active });
router.get('/', async (_req, res, next) => {
  try {
    const products = await Product.find({ active: true }).sort({ createdAt: -1 }).limit(200).lean();
    res.json({ products: products.map(output) });
  } catch (err) { next(err); }
});
router.post('/', requireLogin, requireAdmin, async (req, res, next) => {
  try {
    const input = productInput(req.body);
    if (!input) return res.status(400).json({ error: 'Invalid product fields.' });
    const p = await Product.create(input);
    return res.status(201).json({ product: output(p) });
  } catch (err) { next(err); }
});
router.put('/:id', requireLogin, requireAdmin, async (req, res, next) => {
  try {
    if (!idValid(req.params.id)) return res.status(400).json({ error: 'Invalid product ID.' });
    const input = productInput(req.body);
    if (!input) return res.status(400).json({ error: 'Invalid product fields.' });
    const p = await Product.findOneAndUpdate({ _id: req.params.id, active: true }, { $set: input }, { new: true, runValidators: true });
    if (!p) return res.status(404).json({ error: 'Product not found.' });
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
