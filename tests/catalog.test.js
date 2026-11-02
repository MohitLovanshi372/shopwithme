const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { filterAndSort, discountPercent, CATEGORY_LABELS } = require('../catalog');
const fixture = Object.freeze([
  { id: '1', name: 'Everyday Watch', brand: 'Orion', category: 'watch', description: 'Smart timepiece', price: 499, mrp: 1000, stock: 3 },
  { id: '2', name: 'Gaming Laptop', brand: 'Aster', category: 'electronics', description: 'Powerful gaming', price: 60000, mrp: 70000, stock: 0 },
  { id: '3', name: 'Wireless Earbuds', brand: 'Wave', category: 'accessories', description: 'Sports audio', price: 2000, mrp: 3000, stock: 8 },
  { id: '4', name: 'Fashion Tee', brand: 'Zephyr', category: 'fashion', description: 'Soft cotton', price: 2001, mrp: 3000, stock: 4 },
  { id: '5', name: 'Phone Cover', brand: 'Casey', category: 'accessories', description: 'Soft protection', price: 500, mrp: 800, stock: 9 }
]);
const ids = list => list.map(p => p.id);
const file = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');

test('category filtering supports all known categories and empty results', () => {
  assert.deepEqual(ids(filterAndSort(fixture, { category: 'accessories' })), ['3', '5']);
  assert.deepEqual(ids(filterAndSort(fixture, { category: 'other' })), []);
  assert.equal(filterAndSort(fixture).length, 5);
  assert.equal(CATEGORY_LABELS.electronics, 'Electronics');
});

test('search matches product, brand, category and description case-insensitively', () => {
  assert.deepEqual(ids(filterAndSort(fixture, { query: '  waVE ' })), ['3']);
  assert.deepEqual(ids(filterAndSort(fixture, { query: 'SOFT' })), ['4', '5']);
  assert.deepEqual(ids(filterAndSort(fixture, { query: '  GAMING ' })), ['2']);
  assert.deepEqual(ids(filterAndSort(fixture, { query: 'NO RESULT' })), []);
});

test('price boundaries are inclusive and non-overlapping', () => {
  assert.deepEqual(ids(filterAndSort(fixture, { priceRange: 'under500' })), ['1']);
  assert.deepEqual(ids(filterAndSort(fixture, { priceRange: 'from500to2000' })), ['3', '5']);
  assert.deepEqual(ids(filterAndSort(fixture, { priceRange: 'from2001to10000' })), ['4']);
  assert.deepEqual(ids(filterAndSort(fixture, { priceRange: 'over10000' })), ['2']);
});

test('stock-only combines correctly with filters and excludes zero stock', () => {
  assert.deepEqual(ids(filterAndSort(fixture, { inStockOnly: true, category: 'electronics' })), []);
  assert.equal(filterAndSort(fixture, { inStockOnly: true }).length, 4);
});

test('sorting works by price, name and discount without mutating originals', () => {
  const original = ids(fixture);
  assert.deepEqual(ids(filterAndSort(fixture, { sortBy: 'priceAsc' })), ['1', '5', '3', '4', '2']);
  assert.deepEqual(ids(filterAndSort(fixture, { sortBy: 'priceDesc' })), ['2', '4', '3', '5', '1']);
  assert.deepEqual(ids(filterAndSort(fixture, { sortBy: 'nameAsc' })), ['1', '4', '2', '5', '3']);
  assert.equal(filterAndSort(fixture, { sortBy: 'discountDesc' })[0].id, '1');
  assert.deepEqual(ids(fixture), original);
});

test('discount calculation handles malformed product values safely', () => {
  assert.equal(discountPercent(fixture[0]), 50);
  assert.equal(discountPercent({ price: 0, mrp: 0 }), 0);
  assert.equal(discountPercent({ price: 99, mrp: 100 }), 1);
});

test('phase 3 markup has desktop search, filters, full detail view and loading state', () => {
  const html = file('index.html');
  const js = file('app.js');
  const css = file('style.css');
  for (const id of ['headerTools', 'headerSearch', 'categoryFilters', 'priceFilter', 'sortSelect', 'stockOnly', 'resultsCount', 'productLoading', 'productDetails', 'detailTitle', 'detailImage', 'detailDescription', 'detailAdd', 'detailWishlist', 'relatedProducts']) {
    assert.ok(html.includes('id="' + id + '"'), 'Missing ' + id);
  }
  assert.match(html, /src="catalog\.js"/);
  assert.match(js, /function renderProductDetails/);
  assert.match(js, /function showSkeleton/);
  assert.match(js, /addToCart\(state\.selectedProductId\)/);
  assert.match(js, /filterAndSort\(state\.products, catalogOptions\(\)\)/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /skeleton-card/);
});
