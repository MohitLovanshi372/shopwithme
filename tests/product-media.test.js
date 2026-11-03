const { test } = require('node:test');
const assert = require('node:assert/strict');
const sharp = require('sharp');
const { Readable } = require('node:stream');
const fs = require('node:fs/promises');
const { lookupBarcode } = require('../lib/openfoodfacts');
const { storeProductImage, mediaPath, isApprovedOpenFoodFactsImage, downloadImage } = require('../lib/product-media');
const { productInput } = require('../lib/validation');

const product = {
  name: 'Test Grocery Photo', brand: 'Sample Brand', category: 'grocery',
  description: 'Photo import test', price: 199, mrp: 249, stock: 2, image: ''
};
test('product validation accepts only generated local image paths and legacy approved images', () => {
  assert.ok(productInput(product));
  assert.ok(productInput({ ...product, image: 'uploads/p-' + 'a'.repeat(32) + '.webp' }));
  for (const image of [
    'uploads/../../server.js', '/uploads/p-' + 'a'.repeat(32) + '.webp',
    'uploads/p-x.webp', 'https://example.org/a.webp', '<svg></svg>'
  ]) assert.equal(productInput({ ...product, image }), null, image);
});
test('image bytes must decode as real photo, not spoofed image or an oversized file', async () => {
  await assert.rejects(storeProductImage(Buffer.from('<script>alert(1)</script>')), /valid JPEG, PNG or WebP/);
  await assert.rejects(storeProductImage(Buffer.alloc(3 * 1024 * 1024 + 1)), /less than 3 MB/);
});
test('PNG photo is converted to optimized WebP and stored under opaque path', async () => {
  const png = await sharp({ create: {
    width: 128, height: 128, channels: 3, background: { r: 13, g: 55, b: 99 }
  } }).png().toBuffer();
  const image = await storeProductImage(png);
  try {
    assert.match(image, /^uploads\/p-[a-f0-9]{32}\.webp$/);
    const stored = await fs.readFile(mediaPath(image.split('/').pop()));
    const metadata = await sharp(stored).metadata();
    assert.equal(metadata.format, 'webp');
    assert.equal(metadata.width, 128);
    assert.ok(stored.length < 3 * 1024 * 1024);
  } finally { await fs.unlink(mediaPath(image.split('/').pop())); }
});
test('barcode source returns real listing metadata, approved image, attribution and no inferred stock/price', async () => {
  let calls = 0;
  const source = await lookupBarcode('3017620422003', async url => {
    calls++;
    assert.match(url, /^https:\/\/world\.openfoodfacts\.org\/api\/v2\/product\/3017620422003\.json\?/);
    return { ok: true, json: async () => ({ status: 1, product: {
      product_name: 'Sample Grocery', brands: 'Example Brand',
      quantity: '400 g',
      image_front_url: 'https://images.openfoodfacts.org/images/products/example/front.jpg'
    } }) };
  });
  assert.equal(calls, 1);
  assert.equal(source.name, 'Sample Grocery');
  assert.equal(source.category, 'grocery');
  assert.equal(source.imageCredit, 'Open Food Facts contributors');
  assert.equal(source.imageLicense, 'CC BY-SA 4.0');
  assert.ok(!Object.hasOwn(source, 'price'));
  assert.ok(!Object.hasOwn(source, 'stock'));
  await assert.rejects(lookupBarcode('etc/passwd'), /barcode/);
});
test('remote photo host is tightly restricted to Open Food Facts', async () => {
  const ok = 'https://images.openfoodfacts.org/images/products/301/762/front.jpg';
  assert.equal(isApprovedOpenFoodFactsImage(ok), true);
  for (const bad of [
    'https://images.openfoodfacts.org.evil.net/a.jpg',
    'http://images.openfoodfacts.org/a.jpg',
    'https://localhost/a.jpg',
    'file:///tmp/example.jpg',
    'https://images.openfoodfacts.org@localhost/a.jpg'
  ]) assert.equal(isApprovedOpenFoodFactsImage(bad), false);
  await assert.rejects(downloadImage('https://example.org/photo.jpg'), /not approved/);

  const png = await sharp({ create: {
    width: 100, height: 100, channels: 3, background: { r: 100, g: 130, b: 180 }
  } }).png().toBuffer();
  const imported = await downloadImage(ok, async (url, options) => {
    assert.equal(url, ok);
    assert.equal(options.redirect, 'error');
    return {
      ok: true,
      headers: { get: key => key === 'content-length' ? String(png.length) : null },
      body: Readable.from([png])
    };
  });
  try { assert.match(imported, /^uploads\/p-[a-f0-9]{32}\.webp$/); }
  finally { await fs.unlink(mediaPath(imported.split('/').pop())); }
});
