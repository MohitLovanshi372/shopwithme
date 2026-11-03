const mongoose = require('mongoose');
const shippingAddress = new mongoose.Schema({
  fullName: { type: String, maxlength: 80, required: true },
  phone: { type: String, match: /^[6-9][0-9]{9}$/ , required: true },
  addressLine1: { type: String, maxlength: 180, required: true },
  addressLine2: { type: String, maxlength: 160, default: '' },
  city: { type: String, maxlength: 80, required: true },
  state: { type: String, maxlength: 80, required: true },
  pincode: { type: String, match: /^[1-9][0-9]{5}$/, required: true }
}, { _id: false });
const progressEntry = new mongoose.Schema({
  status: { type: String, required: true },
  at: { type: Date, default: Date.now },
  note: { type: String, default: '', maxlength: 200 }
}, { _id: false });
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: String, quantity: Number, price: Number
  }],
  total: { type: Number, required: true, min: 0 },
  couponDiscount: { type: Number, required: true, min: 0 },
  shippingFee: { type: Number, default: 0, min: 0 },
  shippingAddress: { type: shippingAddress, default: undefined },
  paymentMethod: { type: String, enum: ['demo', 'cod_demo', 'razorpay'], default: 'demo' },
  paymentStatus: { type: String, enum: ['demo', 'pending', 'paid', 'failed', 'refund_required'], default: 'demo' },
  fulfillmentStatus: { type: String, enum: ['awaiting_payment', 'placed', 'packed', 'shipped', 'delivered', 'cancelled'], default: 'placed' },
  trackingNumber: { type: String, maxlength: 80, default: '' },
  courierName: { type: String, maxlength: 80, default: '' },
  statusHistory: { type: [progressEntry], default: [] },
  checkoutToken: { type: String, default: undefined },
  gatewayOrderId: { type: String, default: undefined },
  gatewayPaymentId: { type: String, default: undefined },
  // Legacy demo orders remain readable. New orders use the fields above.
  status: { type: String, enum: ['demo'], default: 'demo' }
}, { timestamps: true });
schema.index({ user: 1, checkoutToken: 1 }, { unique: true, partialFilterExpression: { checkoutToken: { $type: 'string' } } });
schema.index({ gatewayOrderId: 1 }, { unique: true, partialFilterExpression: { gatewayOrderId: { $type: 'string' } } });
module.exports = mongoose.model('Order', schema);
