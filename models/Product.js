const mongoose = require('mongoose');
const { CATEGORY_LABELS } = require('../catalog');
const { createHybridModel, makeProductDoc } = require('../lib/memory-db');
const allowedCategories = Object.keys(CATEGORY_LABELS).filter(c => c !== 'all');
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  brand: { type: String, required: true, trim: true, maxlength: 60 },
  category: { type: String, enum: allowedCategories, required: true },
  description: { type: String, default: '', maxlength: 500 },
  price: { type: Number, required: true, min: 1, max: 10000000 },
  mrp: { type: Number, required: true, min: 1, max: 10000000 },
  stock: { type: Number, default: 0, min: 0, max: 100000 },
  image: { type: String, default: '' },
  active: { type: Boolean, default: true }
}, { timestamps: true });
const MongooseProduct = mongoose.models.Product || mongoose.model('Product', schema);
module.exports = createHybridModel(MongooseProduct, 'products', makeProductDoc);
