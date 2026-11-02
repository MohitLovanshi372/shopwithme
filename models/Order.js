const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  items: [{ product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' }, name: String, quantity: Number, price: Number }],
  total: { type: Number, required: true, min: 0 },
  couponDiscount: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['demo'], default: 'demo' }
}, { timestamps: true });
module.exports = mongoose.model('Order', schema);
