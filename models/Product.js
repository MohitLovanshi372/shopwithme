const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  brand: { type: String, required: true, trim: true, maxlength: 60 },
  category: { type: String, enum: ['watch', 'accessories', 'fashion', 'electronics', 'other'], required: true },
  description: { type: String, default: '', maxlength: 500 },
  price: { type: Number, required: true, min: 1, max: 10000000 },
  mrp: { type: Number, required: true, min: 1, max: 10000000 },
  stock: { type: Number, default: 0, min: 0, max: 100000 },
  image: { type: String, default: '' },
  active: { type: Boolean, default: true }
}, { timestamps: true });
module.exports = mongoose.model('Product', schema);
