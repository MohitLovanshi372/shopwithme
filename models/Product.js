const mongoose = require('mongoose');
const { CATEGORY_LABELS } = require('../catalog');
const allowedCategories = Object.keys(CATEGORY_LABELS).filter(c => c !== 'all');
// Embedded, bounded audit trail. Recorded only on genuine price updates.
const priceChangeSchema = new mongoose.Schema({
  previousPrice: { type: Number, default: null, min: 1, max: 10000000 },
  price: { type: Number, required: true, min: 1, max: 10000000 },
  changedAt: { type: Date, required: true }
}, { _id: false });
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  brand: { type: String, required: true, trim: true, maxlength: 60 },
  category: { type: String, enum: allowedCategories, required: true },
  description: { type: String, default: '', maxlength: 500 },
  price: { type: Number, required: true, min: 1, max: 10000000 },
  priceHistory: { type: [priceChangeSchema], default: [] },
  mrp: { type: Number, required: true, min: 1, max: 10000000 },
  stock: { type: Number, default: 0, min: 0, max: 100000 },
  image: { type: String, default: '' },
  sourceBarcode: { type: String, default: undefined },
  sourceUrl: { type: String, default: '' },
  imageCredit: { type: String, default: '' },
  imageLicense: { type: String, default: '' },
  active: { type: Boolean, default: true }
}, { timestamps: true });
schema.index({ sourceBarcode: 1 }, {
  unique: true, partialFilterExpression: { sourceBarcode: { $type: 'string' } }
});
module.exports = mongoose.model('Product', schema);
