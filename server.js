const express = require('express');
const helmet = require('helmet');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const mongoose = require('mongoose');
const path = require('node:path');
const { requireCsrf, loadUser } = require('./lib/security');
const { ensureSeeded } = require('./lib/memory-db');
const { seedProducts } = require('./scripts/seed-products');

const staticAssets = new Set([
  'style.css', 'shop-utils.js', 'catalog.js', 'app.js', 'banner.jpg', '19784636_1200_A.jpg', 'download.jpeg',
  'Screenshot_2025_1128_194841.png', 'Screenshot_2025_1128_195235.png',
  'Screenshot_2025_1128_200458.png', 'Screenshot_2025_1128_201134.png',
  'flagship-smartphone.jpg', 'ultrabook-laptop.jpg', 'running-sneakers.jpg', 'chronograph-watch.jpg'
]);

const DEFAULT_DEV_SECRET = 'shopwithme-development-session-secret-key-2026-ai-studio';

function createApp() {
  const secret =
    process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32
      ? process.env.SESSION_SECRET
      : process.env.NODE_ENV === 'production'
      ? null
      : DEFAULT_DEV_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error('SESSION_SECRET environment variable must contain at least 32 characters.');
  }

  const isMongoConnected = mongoose.connection.readyState === 1;
  if (!isMongoConnected) {
    ensureSeeded();
  }

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(
    helmet({
      frameguard: false,
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          imgSrc: ["'self'", 'data:', 'https:'],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
          frameAncestors: ["'self'", 'https://*.run.app', 'https://*.google.com', 'https://*.ai.studio', '*'],
        },
      },
    })
  );
  app.use(express.json({ limit: '20kb' }));

  const sessionConfig = {
    name: 'shopwithme.sid',
    secret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  };

  if (isMongoConnected) {
    sessionConfig.store = MongoStore.create({
      client: mongoose.connection.getClient(),
      collectionName: 'sessions',
    });
  }

  app.use(session(sessionConfig));
  app.use('/api', requireCsrf, loadUser);
  app.use('/api/auth', require('./routes/auth'));
  app.use('/api/products', require('./routes/products'));
  app.use('/api/cart', require('./routes/cart'));
  app.use('/api/orders', require('./routes/orders'));
  app.use('/api/admin', require('./routes/admin'));
  app.get(['/', '/index.html'], (_req, res) => res.sendFile(path.join(__dirname, 'index.html')));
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
  if (process.env.MONGODB_URI) {
    try {
      await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 3000 });
      await seedProducts().catch(() => {});
      console.log('Connected to MongoDB and verified demo catalog seed.');
    } catch (err) {
      console.warn('MongoDB unavailable (' + err.message + ') — running with seeded in-memory store.');
      ensureSeeded();
    }
  } else {
    ensureSeeded();
    console.log('Running ShopWithMe with seeded in-memory catalog (124 products + demo accounts).');
  }

  const app = createApp();
  const port = 3000;
  app.listen(port, '0.0.0.0', () => console.log('ShopWithMe API available on http://0.0.0.0:' + port));
}

if (require.main === module) {
  start().catch((err) => {
    console.error('Startup failed:', err.message);
    process.exitCode = 1;
  });
}

module.exports = { createApp };
