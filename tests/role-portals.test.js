const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('buyer and admin portals have distinct HTML and JavaScript', () => {
  const buyer = read('index.html');
  const admin = read('admin.html');
  assert.match(buyer, /src="app\.js"/);
  assert.match(admin, /src="\/admin\.js"/);
  assert.match(admin, /id="adminWorkspace"/);
  assert.match(admin, /id="adminLoginForm"/);
  assert.doesNotMatch(buyer, /id="adminProductForm"/);
  assert.doesNotMatch(buyer, /id="adminNav"/);
  assert.doesNotMatch(buyer, /id="adminMoreNav"/);
  assert.doesNotMatch(buyer, /src="\/admin\.js"/);
  assert.doesNotMatch(admin, /src="app\.js"/);
});

test('buyer can discover products as guest but requires login for account activities', () => {
  const buyer = read('app.js');
  assert.match(buyer, /async function refreshPublicCatalog/);
  assert.match(buyer, /function openBuyerLogin/);
  assert.match(buyer, /!\['home', 'productDetails'\]\.includes\(id\)/);
  assert.match(buyer, /if \(!state\.user\) return openBuyerLogin\(\)/);
  assert.match(buyer, /window\.location\.assign\('\/admin'\)/);
  assert.doesNotMatch(buyer, /function refreshAdmin/);
  assert.doesNotMatch(buyer, /function saveProduct/);
});

test('admin console has a distinct protected workflow and read-only customer/order views', () => {
  const admin = read('admin.js');
  const routes = read('routes/admin.js');
  const security = read('lib/security.js');
  const cart = read('routes/cart.js');
  const orders = read('routes/orders.js');
  assert.match(admin, /result\.user\?\.role !== 'admin'/);
  assert.match(admin, /api\('\/admin\/stats'\)/);
  assert.match(admin, /api\('\/admin\/orders'\)/);
  assert.match(admin, /api\('\/admin\/users'\)/);
  assert.match(routes, /router\.use\(requireLogin, requireAdmin\)/);
  assert.match(security, /const requireBuyer/);
  assert.match(cart, /router\.use\(requireLogin, requireBuyer\)/);
  assert.match(orders, /router\.get\('\/', requireLogin, requireBuyer/);
  assert.doesNotMatch(admin, /innerHTML\s*=/);
});

test('admin assets and login page are explicitly allowlisted without exposing code directories', () => {
  const server = read('server.js');
  assert.match(server, /'admin\.js', 'admin\.css'/);
  assert.match(server, /app\.get\(\['\/admin', '\/admin\/'\]/);
  assert.match(server, /staticAssets\.has\(req\.params\.asset\)/);
});

test('buyer and admin pages have no duplicate DOM ids', () => {
  for (const path of ['index.html', 'admin.html']) {
    const ids = Array.from(read(path).matchAll(/\bid="([^"]+)"/g), m => m[1]);
    assert.equal(ids.length, new Set(ids).size, path);
  }
});
