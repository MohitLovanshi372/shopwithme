'use strict';
const SHIPPING_FEE = 59;
const FREE_SHIPPING_FROM = 999;
const ADDRESS_FIELDS = new Set(['fullName', 'phone', 'addressLine1', 'addressLine2', 'city', 'state', 'pincode']);
const trim = v => typeof v === 'string' ? v.trim() : '';
function validateAddress(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.keys(value).some(key => !ADDRESS_FIELDS.has(key))) return null;
  const address = {
    fullName: trim(value.fullName), phone: trim(value.phone),
    addressLine1: trim(value.addressLine1), addressLine2: trim(value.addressLine2),
    city: trim(value.city), state: trim(value.state), pincode: trim(value.pincode)
  };
  if (address.fullName.length < 2 || address.fullName.length > 80 ||
      !/^[6-9][0-9]{9}$/.test(address.phone) ||
      address.addressLine1.length < 8 || address.addressLine1.length > 180 ||
      address.addressLine2.length > 160 ||
      address.city.length < 2 || address.city.length > 80 ||
      address.state.length < 2 || address.state.length > 80 ||
      !/^[1-9][0-9]{5}$/.test(address.pincode)) return null;
  return address;
}
function shippingQuote(subtotalAfterDiscount) {
  if (!Number.isFinite(subtotalAfterDiscount) || subtotalAfterDiscount < 0)
    throw new Error('Invalid cart total.');
  return subtotalAfterDiscount >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
}
function buyerOrderView(order) {
  return {
    id: String(order._id),
    status: order.fulfillmentStatus || 'placed',
    paymentStatus: order.paymentStatus || 'demo',
    paymentMethod: order.paymentMethod || 'demo',
    total: order.total,
    shippingFee: order.shippingFee || 0,
    couponDiscount: order.couponDiscount || 0,
    items: (order.items || []).map(i => ({ name: i.name, quantity: i.quantity, price: i.price })),
    shippingAddress: order.shippingAddress ? {
      fullName: order.shippingAddress.fullName,
      city: order.shippingAddress.city,
      state: order.shippingAddress.state,
      pincode: order.shippingAddress.pincode,
      addressLine1: order.shippingAddress.addressLine1,
      addressLine2: order.shippingAddress.addressLine2
    } : null,
    trackingNumber: order.trackingNumber || '',
    courierName: order.courierName || '',
    statusHistory: (order.statusHistory || []).map(e => ({ status: e.status, at: e.at, note: e.note })),
    createdAt: order.createdAt
  };
}
module.exports = { validateAddress, shippingQuote, buyerOrderView, FREE_SHIPPING_FROM, SHIPPING_FEE };
