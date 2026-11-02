const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const publicAssets = new Set([
  'style.css', 'shop-utils.js', 'app.js',
  'banner.jpg', '19784636_1200_A.jpg', 'download.jpeg',
  'Screenshot_2025_1128_194841.png', 'Screenshot_2025_1128_195235.png',
  'Screenshot_2025_1128_200458.png', 'Screenshot_2025_1128_201134.png'
]);

app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
  });
  next();
});

app.get(['/', '/index.html'], (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});
app.get('/:asset', (req, res) => {
  const { asset } = req.params;
  if (!publicAssets.has(asset)) return res.sendStatus(404);
  return res.sendFile(path.join(__dirname, asset));
});
app.use((_req, res) => res.sendStatus(404));

if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log('ShopWithMe demo running on port ' + PORT);
  });
}
module.exports = app;
