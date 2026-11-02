const mongoose = require('mongoose');
const cartLine = new mongoose.Schema({ product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true }, quantity: { type: Number, min: 1, max: 99, required: true } }, { _id: false });
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  email: { type: String, required: true, trim: true, lowercase: true, unique: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['buyer', 'admin'], default: 'buyer' },
  cart: { type: [cartLine], default: [] }
}, { timestamps: true });
module.exports = mongoose.model('User', schema);
