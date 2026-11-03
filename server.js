const express = require('express');
const helmet = require('helmet');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const mongoose = require('mongoose');
const path = require('node:path');
const { mediaPath } = require('./lib/product-media');
const { requireCsrf, loadUser } = require('./lib/security');

const staticAssets = new Set([
  'style.css', 'shop-utils.js', 'catalog.js', 'price-history.js', 'app.js', 'admin.js', 'admin.css', 'banner.jpg', '19784636_1200_A.jpg', 'download.jpeg',
  'Screenshot_2025_1128_194841.png', 'Screenshot_2025_1128_195235.png',
  'Screenshot_2025_1128_200458.png', 'Screenshot_2025_1128_201134.png'
]);

function createApp() {
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
    throw new Error('SESSION_SECRET environment variable must contain at least 32 characters.');
  }
  if (mongoose.connection.readyState !== 1) throw new Error('Connect MongoDB before creating the app.');
  const app = express();
  app.disable('x-powered-by');
  if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1);
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"], scriptSrc: ["'self'", 'https://checkout.razorpay.com'], styleSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https://*.razorpay.com', 'https://images.openfoodfacts.org'],
        connectSrc: ["'self'", 'https://api.razorpay.com', 'https://checkout.razorpay.com'],
        frameSrc: ['https://api.razorpay.com', 'https://checkout.razorpay.com'],
        objectSrc: ["'none'"], baseUri: ["'self'"],
        formAction: ["'self'", 'https://api.razorpay.com'], frameAncestors: ["'none'"]
      }
    }
  }));
  // Razorpay signs raw webhook bytes. Never parse JSON or demand session CSRF first.
  app.post('/api/payments/webhook', express.raw({ type: 'application/json', limit: '64kb' }),
    require('./routes/payments').webhook);
  app.use(express.json({ limit: '20kb' }));
  app.use(session({
    name: 'shopwithme.sid',
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ client: mongoose.connection.getClient(), collectionName: 'sessions' }),
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000
    }
  }));
  app.use('/api', requireCsrf, loadUser);
  app.use('/api/auth', require('./routes/auth'));
  app.use('/api/products', require('./routes/products'));
  app.use('/api/cart', require('./routes/cart'));
  app.use('/api/orders', require('./routes/orders'));
  app.use('/api/admin', require('./routes/admin'));
  app.use('/api/payments', require('./routes/payments').router);
  app.get(['/','/index.html'], (_req, res) => res.sendFile(path.join(__dirname, 'index.html')));
  // The public admin login shell contains no privileged data; every admin API is role-protected.
  app.get(['/admin', '/admin/'], (_req, res) => res.sendFile(path.join(__dirname, 'admin.html')));
  // Only generated, opaque WebP names can be served; no directory browsing or traversal.
  app.get('/uploads/:filename', (req, res) => {
    const file = mediaPath(req.params.filename);
    if (!file) return res.sendStatus(404);
    return res.type('webp').sendFile(file, { headers: { 'Cache-Control': 'public, max-age=604800, immutable' } }, error => {
      if (error && !res.headersSent) res.sendStatus(error.status === 404 ? 404 : 500);
    });
  });
  app.get('/:asset', (req, res) => {
    if (!staticAssets.has(req.params.asset)) return res.sendStatus(404);
    return res.sendFile(path.join(__dirname, req.params.asset));
  });
  app.use((_req, res) => res.status(404).json({ error: 'Not found.' }));
  app.use((err, req, res, _next) => {
    if (process.env.NODE_ENV !== 'production') console.error(err);
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request is too large.' });
    return res.status(500).json({ error: 'Internal server error.' });
  });
  return app;
}
async function start() {
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in the environment.');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  const app = createApp();
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => console.log('ShopWithMe API available on port ' + port));
}
if (require.main === module) {
  start().catch(err => { console.error('Startup failed:', err.message); process.exitCode = 1; });
}
module.exports = { createApp };
