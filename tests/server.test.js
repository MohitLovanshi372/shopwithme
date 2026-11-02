const { test } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../server');

test('server serves storefront and public assets but blocks source/config files', async (t) => {
  const server = app.listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await new Promise(resolve => server.once('listening', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;

  const page = await fetch(base + '/');
  assert.equal(page.status, 200);
  assert.match(await page.text(), /ShopWithMe/);
  assert.match(page.headers.get('content-security-policy'), /script-src 'self'/);
  assert.equal(page.headers.get('x-content-type-options'), 'nosniff');

  const publicJS = await fetch(base + '/shop-utils.js');
  assert.equal(publicJS.status, 200);

  for (const secretPath of ['/server.js', '/package.json', '/metadata.json', '/tests/server.test.js', '/.git/config']) {
    const response = await fetch(base + secretPath);
    assert.equal(response.status, 404, secretPath + ' must be unavailable');
  }
});
