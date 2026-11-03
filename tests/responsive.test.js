const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('responsive storefront defines mobile, tablet and desktop layouts', () => {
  const css = read('style.css');
  assert.match(css, /@media \(max-width: 1100px\)/);
  assert.match(css, /@media \(max-width: 800px\)/);
  assert.match(css, /@media \(max-width: 560px\)/);
  assert.match(css, /@media \(max-width: 360px\)/);
  assert.match(css, /grid-template-columns:\s*repeat\(5,minmax\(0,1fr\)\)/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /safe-area-inset-bottom/);
});

test('accessible mobile More menu includes support and profile', () => {
  const html = read('index.html');
  assert.match(html, /id="mobileMoreToggle"/);
  assert.match(html, /aria-expanded="false"/);
  assert.match(html, /id="mobileMoreMenu" hidden/);
  assert.doesNotMatch(html, /id="adminMoreNav"/);
  assert.match(html, /id="headerAccountButton"/);
  assert.match(html, /id="loginClose"/);
  assert.match(html, /<meta name="viewport"/);
});

test('mobile menu is keyboard dismissible with no embedded admin links', () => {
  const js = read('app.js');
  assert.match(js, /function closeMobileMore/);
  assert.match(js, /event\.key === 'Escape'/);
  assert.match(js, /function openBuyerLogin/);
  assert.match(js, /window\.location\.assign\('\/admin'\)/);
  assert.doesNotMatch(js, /refreshAdmin\(/);
});
