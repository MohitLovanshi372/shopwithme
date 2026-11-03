const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { createApp } = require('../server');
const { productInput } = require('../lib/validation');

let app;
before(async () => {
  assert.ok(process.env.MONGODB_URI, 'Set a disposable test MONGODB_URI.');
  assert.ok(process.env.NODE_ENV === 'test', 'NODE_ENV=test is required for integration tests.');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
  await mongoose.connection.dropDatabase();
  app = createApp();
});
after(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});

test('static assets are allowlisted and protected by headers', async () => {
  const index = await request(app).get('/');
  assert.equal(index.status, 200);
  assert.match(index.headers['content-security-policy'], /script-src 'self'/);
  assert.equal(index.headers['x-content-type-options'], 'nosniff');
  assert.equal((await request(app).get('/shop-utils.js')).status, 200);
  assert.equal((await request(app).get('/price-history.js')).status, 200);
  const adminShell = await request(app).get('/admin');
  assert.equal(adminShell.status, 200);
  assert.match(adminShell.text, /Admin Console/);
  assert.equal((await request(app).get('/admin.js')).status, 200);
  assert.equal((await request(app).get('/admin.css')).status, 200);
  assert.doesNotMatch(index.text, /id="adminProductForm"/);
  for (const file of ['/server.js', '/package.json', '/metadata.json', '/.env', '/models/User.js']) {
    assert.equal((await request(app).get(file)).status, 404, file);
  }
});

test('auth roles, admin CRUD, per-user persistent cart, CSRF and demo receipts', async () => {
  const buyer = request.agent(app);
  const csrf = (await buyer.get('/api/auth/csrf')).body.csrfToken;
  assert.match(csrf, /^[a-f0-9]{64}$/);
  assert.equal((await buyer.post('/api/auth/register').send({ name: 'Wrong', email: 'wrong@test.example', password: 'VeryStrongPassword2026!' })).status, 403);

  const registered = await buyer.post('/api/auth/register').set('X-CSRF-Token', csrf).send({
    name: 'Buyer One', email: 'buyer1@test.example', password: 'VeryStrongPassword2026!', role: 'admin'
  });
  assert.equal(registered.status, 201, JSON.stringify(registered.body));
  assert.equal(registered.body.user.role, 'buyer');
  let buyerToken = registered.body.csrfToken;
  assert.equal((await buyer.get('/api/auth/me')).body.user.email, 'buyer1@test.example');
  assert.equal((await buyer.get('/api/admin/stats')).status, 403);
  assert.equal((await buyer.get('/api/admin/orders')).status, 403);
  assert.equal((await buyer.get('/api/admin/users')).status, 403);

  const payload = { name: 'Test Watch', brand: 'Demo', category: 'watch', price: 100, mrp: 150, stock: 5, description: 'Great', image: '' };
  assert.equal((await buyer.post('/api/products').set('X-CSRF-Token', buyerToken).send(payload)).status, 403);

  const pw = await bcrypt.hash('TestAdminPassword2026!', 12);
  await User.create({ name: 'Admin', email: 'admin@test.example', passwordHash: pw, role: 'admin' });
  const admin = request.agent(app);
  const adminCsrf = (await admin.get('/api/auth/csrf')).body.csrfToken;
  const loggedAdmin = await admin.post('/api/auth/login').set('X-CSRF-Token', adminCsrf).send({ email: 'admin@test.example', password: 'TestAdminPassword2026!' });
  assert.equal(loggedAdmin.status, 200, JSON.stringify(loggedAdmin.body));
  const adminToken = loggedAdmin.body.csrfToken;
  const added = await admin.post('/api/products').set('X-CSRF-Token', adminToken).send(payload);
  assert.equal(added.status, 201, JSON.stringify(added.body));
  const id = added.body.product.id;
  const update = await admin.put('/api/products/' + id).set('X-CSRF-Token', adminToken).send({ ...payload, stock: 8 });
  assert.equal(update.status, 200, JSON.stringify(update.body));
  assert.equal(update.body.product.stock, 8);
  const stats = await admin.get('/api/admin/stats');
  assert.equal(stats.status, 200);
  assert.equal(stats.body.activeProducts, 1);
  assert.equal((await admin.get('/api/cart')).status, 403);
  assert.equal((await admin.get('/api/orders')).status, 403);
  const customers = await admin.get('/api/admin/users');
  assert.equal(customers.status, 200);
  assert.ok(customers.body.users.some(u => u.email === 'buyer1@test.example' && u.role === 'buyer'));
  assert.equal(JSON.stringify(customers.body).includes('passwordHash'), false);
  assert.equal((await admin.put('/api/products/' + id).send(payload)).status, 403);
  assert.equal((await admin.post('/api/products').set('X-CSRF-Token', adminToken).send({ ...payload, image: 'https://bad.example/img.png' })).status, 400);

  const cartWrite = await buyer.put('/api/cart/' + id).set('X-CSRF-Token', buyerToken).send({ quantity: 2 });
  assert.equal(cartWrite.status, 200, JSON.stringify(cartWrite.body));
  assert.equal(cartWrite.body.summary.subtotal, 200);
  assert.equal((await buyer.get('/api/cart?coupon=SHOP50')).body.summary.total, 150);
  assert.equal((await buyer.put('/api/cart/' + id).set('X-CSRF-Token', buyerToken).send({ quantity: 999 })).status, 400);

  const second = request.agent(app);
  const secondCsrf = (await second.get('/api/auth/csrf')).body.csrfToken;
  assert.equal((await second.post('/api/auth/register').set('X-CSRF-Token', secondCsrf).send({
    name: 'Buyer Two', email: 'buyer2@test.example', password: 'SecureBuyerPassword2026!'
  })).status, 201);
  assert.equal((await second.get('/api/cart')).body.items.length, 0);

  assert.equal((await buyer.post('/api/auth/logout').set('X-CSRF-Token', buyerToken)).status, 200);
  assert.equal((await buyer.get('/api/cart')).status, 401);
  const afterLogoutCsrf = (await buyer.get('/api/auth/csrf')).body.csrfToken;
  const relogged = await buyer.post('/api/auth/login').set('X-CSRF-Token', afterLogoutCsrf).send({ email: 'buyer1@test.example', password: 'VeryStrongPassword2026!' });
  assert.equal(relogged.status, 200);
  buyerToken = relogged.body.csrfToken;
  assert.equal((await buyer.get('/api/cart')).body.items[0].quantity, 2);

  const checked = await buyer.post('/api/cart/demo-checkout').set('X-CSRF-Token', buyerToken).send({ coupon: 'SHOP50' });
  assert.equal(checked.status, 201, JSON.stringify(checked.body));
  assert.equal(checked.body.order.total, 150);
  assert.equal((await buyer.get('/api/cart')).body.items.length, 0);
  assert.equal((await buyer.get('/api/orders')).body.orders.length, 1);
  assert.equal((await second.get('/api/orders')).body.orders.length, 0);
  const adminOrders = await admin.get('/api/admin/orders');
  assert.equal(adminOrders.status, 200);
  assert.equal(adminOrders.body.orders.length, 1);
  assert.equal(adminOrders.body.orders[0].buyerEmail, 'buyer1@test.example');
  // Only genuine admin selling-price edits create audit entries.
  const originalHistory = await request(app).get('/api/products/' + id + '/price-history');
  assert.equal(originalHistory.status, 200);
  assert.equal(originalHistory.body.currentPrice, 100);
  assert.equal(originalHistory.body.timezone, 'Asia/Kolkata');
  assert.equal(originalHistory.body.changes.length, 1, 'Stock-only update must not create price entry.');
  assert.equal(originalHistory.body.changes[0].previousPrice, null);
  assert.equal(originalHistory.body.changes[0].price, 100);
  assert.equal((await request(app).get('/api/products/invalid/price-history')).status, 400);

  const raised = await admin.put('/api/products/' + id).set('X-CSRF-Token', adminToken)
    .send({ ...payload, price: 130, stock: 8 });
  assert.equal(raised.status, 200, JSON.stringify(raised.body));
  const afterRise = await buyer.get('/api/products/' + id + '/price-history');
  assert.equal(afterRise.status, 200);
  assert.equal(afterRise.body.changes.length, 2);
  assert.equal(afterRise.body.changes[1].previousPrice, 100);
  assert.equal(afterRise.body.changes[1].price, 130);
  assert.ok(Number.isFinite(Date.parse(afterRise.body.changes[1].changedAt)));

  const unchanged = await admin.put('/api/products/' + id).set('X-CSRF-Token', adminToken)
    .send({ ...payload, price: 130, stock: 10 });
  assert.equal(unchanged.status, 200);
  assert.equal((await request(app).get('/api/products/' + id + '/price-history')).body.changes.length, 2);

  const lowered = await admin.put('/api/products/' + id).set('X-CSRF-Token', adminToken)
    .send({ ...payload, price: 120, stock: 10 });
  assert.equal(lowered.status, 200);
  const afterFall = await request(app).get('/api/products/' + id + '/price-history');
  assert.equal(afterFall.body.changes.length, 3);
  assert.equal(afterFall.body.changes[2].previousPrice, 130);
  assert.equal(afterFall.body.changes[2].price, 120);
  assert.equal(afterFall.body.currentPrice, 120);
  assert.equal((await buyer.put('/api/products/' + id).set('X-CSRF-Token', buyerToken)
    .send({ ...payload, price: 145 })).status, 403);

  assert.equal((await admin.delete('/api/products/' + id).set('X-CSRF-Token', adminToken)).status, 200);
  assert.equal((await request(app).get('/api/products')).body.products.length, 0);
  assert.equal((await request(app).get('/api/products/' + id + '/price-history')).status, 404);
});

test('product validation rejects injection-like fields and bad values', () => {
  const valid = { name: 'Watch', brand: 'Brand', category: 'watch', price: 20, mrp: 30, stock: 1, image: '' };
  assert.ok(productInput(valid));
  assert.equal(productInput({ ...valid, role: 'admin' }), null);
  assert.equal(productInput({ ...valid, price: -1 }), null);
  assert.equal(productInput({ ...valid, mrp: 5 }), null);
  assert.equal(productInput({ ...valid, image: '../server.js' }), null);
});


test('stock-reserving checkout, delivery address, admin courier progression and idempotency', async () => {
  const buyer = request.agent(app);
  const csrf = (await buyer.get('/api/auth/csrf')).body.csrfToken;
  const registered = await buyer.post('/api/auth/register').set('X-CSRF-Token', csrf).send({
    name: 'Shipping Buyer', email: 'shipping@test.example', password: 'StrongBuyerPassword2026!'
  });
  assert.equal(registered.status, 201);
  const buyerToken = registered.body.csrfToken;

  await User.create({
    name: 'Shipping Admin', email: 'fulfillment@test.example',
    passwordHash: await bcrypt.hash('StrongAdminPassword2026!', 12), role: 'admin'
  });
  const admin = request.agent(app);
  const adminCsrf = (await admin.get('/api/auth/csrf')).body.csrfToken;
  const loggedAdmin = await admin.post('/api/auth/login').set('X-CSRF-Token', adminCsrf).send({
    email: 'fulfillment@test.example', password: 'StrongAdminPassword2026!'
  });
  assert.equal(loggedAdmin.status, 200);
  const adminToken = loggedAdmin.body.csrfToken;

  const product = { name: 'Stock Test Smartphone', brand: 'SWM Test', category: 'mobiles',
    description: 'Integration test product', image: '', price: 1250, mrp: 1500, stock: 3 };
  const created = await admin.post('/api/products').set('X-CSRF-Token', adminToken).send(product);
  assert.equal(created.status, 201);
  const id = created.body.product.id;
  const address = { fullName: 'Shipping Buyer', phone: '9876543210',
    addressLine1: '12 Example Street, Demo Area', addressLine2: '',
    city: 'Indore', state: 'Madhya Pradesh', pincode: '452001' };

  assert.equal((await buyer.put('/api/cart/' + id).set('X-CSRF-Token', buyerToken).send({ quantity: 2 })).status, 200);
  const config = await request(app).get('/api/payments/config');
  assert.equal(config.status, 200);
  assert.equal(config.body.enabled, false);

  const firstToken = '11111111-1111-4111-8111-111111111111';
  const checkout = { checkoutToken: firstToken, address, paymentMethod: 'demo', coupon: '' };
  assert.equal((await buyer.post('/api/cart/checkout').set('X-CSRF-Token', buyerToken)
    .send({ ...checkout, address: { ...address, pincode: 'invalid' } })).status, 400);
  assert.equal((await buyer.post('/api/cart/checkout').set('X-CSRF-Token', buyerToken)
    .send({ ...checkout, paymentMethod: 'razorpay' })).status, 503);
  assert.equal((await request(app).get('/api/products')).body.products.find(p => p.id === id).stock, 3);

  const placed = await buyer.post('/api/cart/checkout').set('X-CSRF-Token', buyerToken).send(checkout);
  assert.equal(placed.status, 201, JSON.stringify(placed.body));
  assert.equal(placed.body.order.total, 2500);
  assert.equal(placed.body.order.shippingFee, 0);
  assert.equal(placed.body.order.status, 'placed');
  assert.equal(placed.body.order.shippingAddress.pincode, '452001');
  assert.equal((await request(app).get('/api/products')).body.products.find(p => p.id === id).stock, 1);
  assert.equal((await buyer.get('/api/cart')).body.items.length, 0);

  const duplicate = await buyer.post('/api/cart/checkout').set('X-CSRF-Token', buyerToken).send(checkout);
  assert.equal(duplicate.status, 200);
  assert.equal(duplicate.body.order.id, placed.body.order.id);
  assert.equal((await request(app).get('/api/products')).body.products.find(p => p.id === id).stock, 1);

  const buyerOrders = await buyer.get('/api/orders');
  assert.ok(buyerOrders.body.orders.some(o => o.id === placed.body.order.id));
  assert.equal((await buyer.put('/api/admin/orders/' + placed.body.order.id + '/fulfillment')
    .set('X-CSRF-Token', buyerToken).send({ status: 'packed' })).status, 403);

  const packed = await admin.put('/api/admin/orders/' + placed.body.order.id + '/fulfillment')
    .set('X-CSRF-Token', adminToken).send({ status: 'packed' });
  assert.equal(packed.status, 200, JSON.stringify(packed.body));
  const badShipped = await admin.put('/api/admin/orders/' + placed.body.order.id + '/fulfillment')
    .set('X-CSRF-Token', adminToken).send({ status: 'shipped', courierName: 'Example Courier' });
  assert.equal(badShipped.status, 400);
  const shipped = await admin.put('/api/admin/orders/' + placed.body.order.id + '/fulfillment')
    .set('X-CSRF-Token', adminToken).send({ status: 'shipped', courierName: 'Example Courier', trackingNumber: 'TEST123456' });
  assert.equal(shipped.status, 200, JSON.stringify(shipped.body));
  const delivered = await admin.put('/api/admin/orders/' + placed.body.order.id + '/fulfillment')
    .set('X-CSRF-Token', adminToken).send({ status: 'delivered' });
  assert.equal(delivered.status, 200);
  assert.equal(delivered.body.status, 'delivered');
  assert.equal((await admin.put('/api/admin/orders/' + placed.body.order.id + '/fulfillment')
    .set('X-CSRF-Token', adminToken).send({ status: 'packed' })).status, 409);

  const tracking = (await buyer.get('/api/orders')).body.orders.find(o => o.id === placed.body.order.id);
  assert.equal(tracking.trackingNumber, 'TEST123456');
  assert.equal(tracking.status, 'delivered');
  assert.ok(tracking.statusHistory.map(e => e.status).includes('shipped'));
  assert.equal((await admin.get('/api/admin/orders')).body.orders.find(o => o.id === placed.body.order.id).status, 'delivered');

  assert.equal((await buyer.put('/api/cart/' + id).set('X-CSRF-Token', buyerToken).send({ quantity: 2 })).status, 409);
  assert.equal((await buyer.put('/api/cart/' + id).set('X-CSRF-Token', buyerToken).send({ quantity: 1 })).status, 200);
  const final = await buyer.post('/api/cart/checkout').set('X-CSRF-Token', buyerToken).send({
    ...checkout, checkoutToken: '22222222-2222-4222-8222-222222222222'
  });
  assert.equal(final.status, 201);
  assert.equal((await request(app).get('/api/products')).body.products.find(p => p.id === id).stock, 0);
  assert.equal((await buyer.put('/api/cart/' + id).set('X-CSRF-Token', buyerToken).send({ quantity: 1 })).status, 409);
});


test('admin photo upload and source-grocery import protect roles, image files and real price/stock inputs', async () => {
  const sharp = require('sharp');
  const fs = require('node:fs/promises');
  const { Readable } = require('node:stream');
  const { mediaPath } = require('../lib/product-media');
  const admin = request.agent(app);
  const buyer = request.agent(app);
  const passwordHash = await bcrypt.hash('AdminProductPhotoPassword2026!', 12);
  await User.create({ name: 'Media Admin', email: 'media-admin@test.example', passwordHash, role: 'admin' });
  const aCsrf = (await admin.get('/api/auth/csrf')).body.csrfToken;
  const login = await admin.post('/api/auth/login').set('X-CSRF-Token', aCsrf).send({
    email: 'media-admin@test.example', password: 'AdminProductPhotoPassword2026!'
  });
  assert.equal(login.status, 200);
  const adminToken = login.body.csrfToken;
  const bCsrf = (await buyer.get('/api/auth/csrf')).body.csrfToken;
  const registered = await buyer.post('/api/auth/register').set('X-CSRF-Token', bCsrf).send({
    name: 'Photo Buyer', email: 'media-buyer@test.example', password: 'SecurePhotoBuyerPassword2026!'
  });
  assert.equal(registered.status, 201);
  const buyerToken = registered.body.csrfToken;
  const photo = await sharp({ create: { width: 140, height: 140, channels: 3,
    background: { r: 39, g: 76, b: 120 } } }).png().toBuffer();
  const cleaned = [];
  try {
    assert.equal((await buyer.post('/api/admin/product-images').set('X-CSRF-Token', buyerToken)
      .attach('image', photo, { filename: 'photo.png', contentType: 'image/png' })).status, 403);
    assert.equal((await admin.post('/api/admin/product-images')
      .attach('image', photo, { filename: 'photo.png', contentType: 'image/png' })).status, 403);
    const invalid = await admin.post('/api/admin/product-images').set('X-CSRF-Token', adminToken)
      .attach('image', Buffer.from('<script>alert(1)</script>'), { filename: 'fake.png', contentType: 'image/png' });
    assert.equal(invalid.status, 400);
    const uploaded = await admin.post('/api/admin/product-images').set('X-CSRF-Token', adminToken)
      .attach('image', photo, { filename: 'own-photo.png', contentType: 'image/png' });
    assert.equal(uploaded.status, 201, JSON.stringify(uploaded.body));
    assert.match(uploaded.body.image, /^uploads\/p-[a-f0-9]{32}\.webp$/);
    cleaned.push(uploaded.body.image.split('/').pop());
    const picture = await request(app).get('/' + uploaded.body.image);
    assert.equal(picture.status, 200);
    assert.match(picture.headers['content-type'], /image\/webp/);
    assert.equal((await request(app).get('/uploads/invalid.png')).status, 404);
    const payload = { name: 'Product with Own Photo', brand: 'SWM', category: 'home',
      price: 299, mrp: 349, stock: 2, description: 'Real owned image sample', image: uploaded.body.image };
    const created = await admin.post('/api/products').set('X-CSRF-Token', adminToken).send(payload);
    assert.equal(created.status, 201, JSON.stringify(created.body));
    assert.equal(created.body.product.image, uploaded.body.image);

    const barcode = '3017620422003';
    const originalFetch = global.fetch;
    global.fetch = async url => {
      if (String(url).startsWith('https://world.openfoodfacts.org/api/v2/product/')) {
        return { ok: true, json: async () => ({ status: 1, product: {
          product_name: 'Real Grocery Source Test', brands: 'Example Brand', quantity: '400 g',
          image_front_url: 'https://images.openfoodfacts.org/images/products/301/762/example.jpg'
        } }) };
      }
      if (String(url).startsWith('https://images.openfoodfacts.org/')) {
        return { ok: true,
          headers: { get: () => String(photo.length) },
          body: Readable.from([photo]) };
      }
      throw Error('Unexpected outbound network URL: ' + url);
    };
    try {
      const preview = await admin.get('/api/admin/import/openfoodfacts/' + barcode);
      assert.equal(preview.status, 200, JSON.stringify(preview.body));
      assert.equal(preview.body.product.name, 'Real Grocery Source Test');
      assert.equal(preview.body.product.imageLicense, 'CC BY-SA 4.0');
      assert.equal((await buyer.get('/api/admin/import/openfoodfacts/' + barcode)).status, 403);
      const missingStock = await admin.post('/api/admin/import/openfoodfacts/' + barcode)
        .set('X-CSRF-Token', adminToken).send({ price: 200, mrp: 250 });
      assert.equal(missingStock.status, 400);
      const imported = await admin.post('/api/admin/import/openfoodfacts/' + barcode)
        .set('X-CSRF-Token', adminToken).send({ price: 200, mrp: 250, stock: 0 });
      assert.equal(imported.status, 201, JSON.stringify(imported.body));
      cleaned.push(imported.body.product.image.split('/').pop());
      const saved = (await request(app).get('/api/products')).body.products
        .find(p => p.id === imported.body.product.id);
      assert.equal(saved.price, 200);
      assert.equal(saved.stock, 0);
      assert.equal(saved.imageCredit, 'Open Food Facts contributors');
      assert.equal(saved.imageLicense, 'CC BY-SA 4.0');
      assert.equal(saved.sourceUrl, 'https://world.openfoodfacts.org/product/' + barcode);
      assert.equal((await admin.post('/api/admin/import/openfoodfacts/' + barcode)
        .set('X-CSRF-Token', adminToken).send({ price: 210, mrp: 250, stock: 1 })).status, 409);
    } finally { global.fetch = originalFetch; }
  } finally {
    for (const name of cleaned) await fs.unlink(mediaPath(name)).catch(() => {});
  }
});
