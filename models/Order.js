const mongoose = require('mongoose');
const { createHybridModel, makeOrderDoc } = require('../lib/memory-db');
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  items: [{ product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' }, name: String, quantity: Number, price: Number }],
  total: { type: Number, required: true, min: 0 },
  couponDiscount: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['demo'], default: 'demo' }
}, { timestamps: true });
const MongooseOrder = mongoose.models.Order || mongoose.model('Order', schema);
module.exports = createHybridModel(MongooseOrder, 'orders', makeOrderDoc);
