const mongoose = require('mongoose');
const { createHybridModel, makeOrderDoc } = require('../lib/memory-db');
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: String,
    brand: String,
    image: String,
    quantity: Number,
    price: Number
  }],
  mrpTotal: { type: Number, default: 0 },
  productDiscount: { type: Number, default: 0 },
  subtotal: { type: Number, default: 0 },
  total: { type: Number, required: true, min: 0 },
  couponDiscount: { type: Number, required: true, min: 0 },
  delivery: {
    recipientName: { type: String, default: '' },
    phone: { type: String, default: '' },
    address: { type: String, default: '' },
    cityPin: { type: String, default: '' },
    paymentMethod: { type: String, default: 'UPI / Instant Pay (Demo)' }
  },
  status: { type: String, enum: ['demo'], default: 'demo' }
}, { timestamps: true });
const MongooseOrder = mongoose.models.Order || mongoose.model('Order', schema);
module.exports = createHybridModel(MongooseOrder, 'orders', makeOrderDoc);

