const express = require('express');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { requireLogin, requireAdmin } = require('../lib/security');
const { idValid, clean } = require('../lib/validation');
const multer = require('multer');
const fs = require('node:fs/promises');
const { storeProductImage, downloadImage, mediaPath, MAX_IMAGE_BYTES } = require('../lib/product-media');
const { lookupBarcode } = require('../lib/openfoodfacts');
const { productInput } = require('../lib/validation');
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1, fields: 0 },
  fileFilter: (_req, file, cb) => cb(null, ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype))
});
const router = express.Router();
router.use(requireLogin, requireAdmin);

router.post('/product-images', (req, res, next) => {
  upload.single('image')(req, res, async err => {
    if (err) return res.status(err.code === 'LIMIT_FILE_SIZE' ? 413 : 400)
      .json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'Maximum image size is 3 MB.' : 'Invalid image upload.' });
    if (!req.file?.buffer) return res.status(400).json({ error: 'Select a JPEG, PNG or WebP image.' });
    try {
      const image = await storeProductImage(req.file.buffer);
      return res.status(201).json({ image, url: '/' + image });
    } catch (error) {
      return res.status(error.status || 500).json({ error: error.status ? error.message : 'Could not store image.' });
    }
  });
});
router.get('/import/openfoodfacts/:barcode', async (req, res) => {
  try {
    const item = await lookupBarcode(req.params.barcode);
    return res.json({ product: item, notice: 'Import preview only. Set your own price and verified stock before publishing.' });
  } catch (error) {
    return res.status(error.status || 502).json({ error: error.message });
  }
});
router.post('/import/openfoodfacts/:barcode', async (req, res, next) => {
  try {
    const item = await lookupBarcode(req.params.barcode);
    const existing = await Product.findOne({ sourceBarcode: item.barcode });
    if (existing) return res.status(409).json({ error: 'This barcode has already been imported.' });
    const input = productInput({
      name: item.name, brand: item.brand, category: 'grocery', description: item.description,
      image: '', price: req.body?.price, mrp: req.body?.mrp, stock: req.body?.stock
    });
    if (!input) return res.status(400).json({ error: 'Set a valid selling price, MRP and actual available stock.' });
    let image;
    try { image = await downloadImage(item.imageUrl); }
    catch (_) { return res.status(502).json({ error: 'Product source photo could not be imported.' }); }
    try {
      const product = await Product.create({
        ...input, image, sourceBarcode: item.barcode, sourceUrl: item.sourceUrl,
        imageCredit: item.imageCredit, imageLicense: item.imageLicense,
        priceHistory: [{ previousPrice: null, price: input.price, changedAt: new Date() }]
      });
      return res.status(201).json({ product: { id: String(product._id), name: product.name, image: product.image } });
    } catch (error) {
      const file = mediaPath(image.split('/').pop());
      if (file) await fs.unlink(file).catch(() => {});
      if (error.code === 11000) return res.status(409).json({ error: 'This barcode has already been imported.' });
      throw error;
    }
  } catch (error) {
    if (error.status) return res.status(error.status).json({ error: error.message });
    next(error);
  }
});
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
