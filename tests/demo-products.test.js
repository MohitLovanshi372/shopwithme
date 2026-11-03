const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { productInput } = require('../lib/validation');
const items = require('../data/demo-products');
const { CATEGORY_LABELS, CATEGORY_ICONS, filterAndSort } = require('../catalog');
const { seedProducts } = require('../scripts/seed-products');

test('244 illustrated demo product entries with complete fields and no duplicates', () => {
  assert.equal(items.length, 244);
  const signatures = new Set();
  for (const p of items) {
    assert.ok(productInput(p), 'API validation rejects ' + p.name);
    assert.ok(p.description.length > 10);
    assert.ok(p.price > 0 && p.mrp >= p.price);
    assert.ok(p.stock >= 0);
    assert.ok(p.image === '' || p.image.endsWith('.png') || p.image.endsWith('.jpg') || p.image.endsWith('.jpeg'));
    const key = (p.name + '/' + p.brand).toLowerCase();
    assert.ok(!signatures.has(key), 'Duplicate ' + key);
    signatures.add(key);
  }
});

test('every category is represented and has a display label and icon', () => {
  const categories = Object.keys(CATEGORY_LABELS).filter(k => k !== 'all');
  assert.equal(categories.length, 15);
  for (const id of categories) {
    assert.ok(CATEGORY_ICONS[id], 'Missing icon for ' + id);
    assert.ok(items.filter(p => p.category === id).length >= 3, 'Too few items in ' + id);
  }
});

test('all expanded categories work with search, price and stock filters', () => {
  const mobile = filterAndSort(items, { category: 'mobiles' });
  assert.equal(mobile.length, 18);
  assert.ok(mobile.some(p => p.stock === 0));
  assert.equal(filterAndSort(items, { category: 'mobiles', inStockOnly: true }).length, mobile.filter(p => p.stock > 0).length);
  assert.ok(filterAndSort(items, { query: 'python' }).some(p => p.category === 'books'));
  assert.ok(filterAndSort(items, { category: 'gaming', sortBy: 'priceAsc' }).length >= 5);
  assert.ok(filterAndSort(items, { priceRange: 'under500' }).every(p => p.price <= 499));
});

test('first six listings retain original photographs; new listings use no misleading photos', () => {
  assert.equal(items.slice(0, 6).filter(p => p.image).length, 6);
  assert.ok(items.slice(6).every(p => !p.image));
});

test('bulk seed is repeatable and preserves edits to existing rows', { skip: !process.env.MONGODB_URI || process.env.NODE_ENV !== 'test' }, async () => {
  const connection = await mongoose.createConnection(process.env.MONGODB_URI, {
    dbName: 'shopwithme_phase4_seed_test',
    serverSelectionTimeoutMS: 15000
  }).asPromise();
  try {
    await connection.dropDatabase();
    const TestProduct = connection.model('SeedProduct', Product.schema);
    const first = await seedProducts(TestProduct);
    assert.equal(first.inserted, 244);
    assert.equal(await TestProduct.countDocuments(), 244);
    const second = await seedProducts(TestProduct);
    assert.equal(second.inserted, 0);
    const original = items[0];
    await TestProduct.updateOne({ name: original.name, brand: original.brand }, { $set: { price: 1123 } });
    await seedProducts(TestProduct);
    const preserved = await TestProduct.findOne({ name: original.name, brand: original.brand }).lean();
    assert.equal(preserved.price, 1123, 'Seed overwrote an existing edit');
    assert.equal(await TestProduct.countDocuments(), 244);
  } finally {
    await connection.dropDatabase();
    await connection.close();
  }
});

test('catalog markup and code expose pagination, category and placeholder controls', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  const js = fs.readFileSync(path.join(__dirname, '../app.js'), 'utf8');
  assert.match(html, /id="loadMoreProducts"/);
  assert.match(js, /function setupCategoryControls/);
  assert.match(js, /function makePlaceholder/);
  assert.match(js, /visible\.slice\(0, state\.visibleLimit\)/);
  assert.match(js, /state\.visibleLimit \+= PAGE_SIZE/);
});


test('40 newly appended products expand all 15 categories without disturbing earlier listings', () => {
  const newItems = items.slice(84, 124);
  assert.equal(newItems.length, 40);
  assert.equal(items[83].name, 'Reusable Shopping Tote');
  const expected = {
    mobiles: 3, laptops: 3, electronics: 3, fashion: 3, footwear: 3,
    watch: 3, accessories: 3, home: 3, beauty: 3, books: 3,
    toys: 2, sports: 2, grocery: 2, gaming: 2, other: 2
  };
  const actual = {};
  for (const p of newItems) {
    assert.equal(p.image, '');
    assert.ok(productInput(p), 'Invalid new product: ' + p.name);
    actual[p.category] = (actual[p.category] || 0) + 1;
  }
  assert.deepEqual(actual, expected);
  assert.ok(filterAndSort(items, { query: 'Travel Light Ultrabook' }).some(p => p.category === 'laptops'));
  assert.ok(filterAndSort(items, { category: 'beauty', sortBy: 'priceAsc' }).length >= 8);
});

test('120 additional products extend catalog to 244 with 8 new items in each of 15 categories', () => {
  const added = items.slice(124);
  assert.equal(added.length, 120);
  assert.equal(items[123].name, 'Reusable Writing Notebook Set');
  const counts = {};
  for (const p of added) {
    counts[p.category] = (counts[p.category] || 0) + 1;
    assert.equal(p.image, '');
    assert.ok(productInput(p));
    assert.ok(p.stock >= 0);
  }
  const allCategories = Object.keys(CATEGORY_LABELS).filter(k => k !== 'all');
  assert.equal(allCategories.length, 15);
  for (const c of allCategories) assert.equal(counts[c], 8, c);
  assert.equal(filterAndSort(items, { category: 'mobiles' }).length, 18);
  assert.ok(added.some(p => p.stock === 0), 'Out-of-stock behavior can be tested');
});
