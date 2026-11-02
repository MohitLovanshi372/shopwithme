const ShopUtils = (function createShopUtils() {
  function getCartSummary(cart, products, couponCode = '') {
    const catalog = new Map(products.map(item => [item.id, item]));
    let mrpTotal = 0;
    let subtotal = 0;
    let itemCount = 0;
    for (const line of cart) {
      const product = catalog.get(line.id);
      if (!product) continue;
      if (!Number.isSafeInteger(line.quantity) || line.quantity < 1 || line.quantity > 99) {
        throw new RangeError('Invalid cart quantity');
      }
      if (!Number.isSafeInteger(product.price) || !Number.isSafeInteger(product.mrp) ||
          product.price < 0 || product.mrp < product.price) {
        throw new RangeError('Invalid product price');
      }
      subtotal += product.price * line.quantity;
      mrpTotal += product.mrp * line.quantity;
      itemCount += line.quantity;
    }
    const productDiscount = mrpTotal - subtotal;
    const couponApplied = couponCode.trim().toUpperCase() === 'SHOP50' && subtotal > 0;
    const couponDiscount = couponApplied ? Math.min(50, subtotal) : 0;
    return {
      itemCount,
      mrpTotal,
      subtotal,
      productDiscount,
      couponDiscount,
      total: Math.max(0, subtotal - couponDiscount),
      couponApplied
    };
  }
  function formatINR(value) {
    return '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(value);
  }
  return { getCartSummary, formatINR };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = ShopUtils;
if (typeof window !== 'undefined') window.ShopUtils = ShopUtils;
