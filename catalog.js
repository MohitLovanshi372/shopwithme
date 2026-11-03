/* Pure catalog helpers shared by browser and Node tests. No untrusted HTML. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.ShopCatalog = api;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';
  const CATEGORY_LABELS = Object.freeze({
    all: 'All products',
    mobiles: 'Mobiles',
    laptops: 'Laptops',
    electronics: 'Electronics',
    fashion: 'Fashion',
    footwear: 'Footwear',
    watch: 'Watches',
    accessories: 'Accessories',
    home: 'Home & Living',
    beauty: 'Beauty & Care',
    books: 'Books & Stationery',
    toys: 'Toys & Games',
    sports: 'Sports & Fitness',
    grocery: 'Groceries',
    gaming: 'Gaming',
    other: 'Other'
  });
  const CATEGORY_ICONS = Object.freeze({
    all: '✦',
    mobiles: '📱',
    laptops: '💻',
    electronics: '⌨️',
    fashion: '👕',
    footwear: '👟',
    watch: '⌚',
    accessories: '🎧',
    home: '🏠',
    beauty: '🧴',
    books: '📚',
    toys: '🧩',
    sports: '🏸',
    grocery: '🛒',
    gaming: '🎮',
    other: '🎁'
  });
  const PRICE_OPTIONS = Object.freeze({
    all: null,
    under500: [0, 499],
    from500to2000: [500, 2000],
    from2001to10000: [2001, 10000],
    over10000: [10001, Infinity]
  });
  const SORT_OPTIONS = Object.freeze(['featured', 'priceAsc', 'priceDesc', 'nameAsc', 'discountDesc']);
  function discountPercent(product) {
    const price = Number(product.price);
    const mrp = Number(product.mrp);
    if (!Number.isFinite(price) || !Number.isFinite(mrp) || mrp <= 0 || price < 0) return 0;
    return Math.max(0, Math.round((1 - price / mrp) * 100));
  }
  function filterAndSort(products, options = {}) {
    const { query = '', category = 'all', priceRange = 'all', inStockOnly = false, sortBy = 'featured' } = options;
    const term = String(query).trim().toLocaleLowerCase();
    const categoryKey = Object.prototype.hasOwnProperty.call(CATEGORY_LABELS, category) ? category : 'all';
    const bounds = Object.prototype.hasOwnProperty.call(PRICE_OPTIONS, priceRange) ? PRICE_OPTIONS[priceRange] : null;
    const safeSort = SORT_OPTIONS.includes(sortBy) ? sortBy : 'featured';
    const result = products.filter(p => {
      if (!p || typeof p.name !== 'string') return false;
      if (categoryKey !== 'all' && p.category !== categoryKey) return false;
      if (inStockOnly && !(Number(p.stock) > 0)) return false;
      if (bounds && !(Number(p.price) >= bounds[0] && Number(p.price) <= bounds[1])) return false;
      return !term || [p.name, p.brand, p.category, p.description]
        .filter(v => typeof v === 'string')
        .some(v => v.toLocaleLowerCase().includes(term));
    });
    if (safeSort === 'priceAsc') result.sort((a, b) => a.price - b.price);
    if (safeSort === 'priceDesc') result.sort((a, b) => b.price - a.price);
    if (safeSort === 'nameAsc') result.sort((a, b) => a.name.localeCompare(b.name));
    if (safeSort === 'discountDesc') result.sort((a, b) => discountPercent(b) - discountPercent(a));
    return result;
  }
  return { CATEGORY_LABELS, CATEGORY_ICONS, PRICE_OPTIONS, SORT_OPTIONS, discountPercent, filterAndSort };
});
