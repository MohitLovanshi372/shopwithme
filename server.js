const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const crypto = require('crypto');
const path = require('path');

const app = express();
const PORT = 3000;

// Security headers (CSP, nosniff, referrer policy)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; media-src 'self' https:; connect-src 'self';"
  );
  next();
});

app.use(express.json({ limit: '256kb' }));
app.use(express.urlencoded({ extended: false }));

// Session Configuration
app.use(
  session({
    name: 'shopwithme.sid',
    secret: process.env.SESSION_SECRET || 'shopwithme-dev-session-secret-key-2026',
    resave: false,
    saveUninitialized: true,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: false, // Compatible with local & preview proxies
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
    },
  })
);

// Ensure every session has a CSRF token and cart/wishlist initialized
app.use((req, res, next) => {
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(24).toString('hex');
  }
  if (!Array.isArray(req.session.cart)) {
    req.session.cart = [];
  }
  if (!Array.isArray(req.session.wishlist)) {
    req.session.wishlist = [];
  }
  next();
});

// Optional MongoDB / Mongoose Connection with Fast-Fail & In-Memory Fallback
mongoose.set('bufferCommands', false);
let isMongoConnected = false;

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['buyer', 'seller', 'admin'], default: 'buyer' },
    cart: [
      {
        productId: String,
        quantity: { type: Number, default: 1, min: 1 },
      },
    ],
    wishlist: [String],
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    brand: { type: String, required: true, trim: true, maxlength: 60 },
    category: { type: String, required: true, trim: true, lowercase: true },
    price: { type: Number, required: true, min: 1 },
    mrp: { type: Number, required: true, min: 1 },
    rating: { type: Number, default: 4.2, min: 1, max: 5 },
    reviewsCount: { type: Number, default: 24, min: 0 },
    stock: { type: Number, default: 25, min: 0 },
    image: { type: String, required: true },
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    userId: { type: String, default: 'guest' },
    customerName: { type: String, required: true, trim: true },
    customerPhone: { type: String, required: true, trim: true },
    customerAddress: { type: String, required: true, trim: true },
    paymentMethod: { type: String, required: true },
    voucherCode: { type: String, default: '' },
    items: [
      {
        productId: String,
        name: String,
        brand: String,
        price: Number,
        mrp: Number,
        quantity: Number,
        image: String,
      },
    ],
    mrpTotal: Number,
    subtotal: Number,
    voucherDiscount: Number,
    cashback: Number,
    finalAmount: Number,
    status: { type: String, default: 'Out for Delivery' },
    rating: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const UserModel = mongoose.models.User || mongoose.model('User', userSchema);
const ProductModel = mongoose.models.Product || mongoose.model('Product', productSchema);
const OrderModel = mongoose.models.Order || mongoose.model('Order', orderSchema);

if (process.env.MONGODB_URI) {
  mongoose
    .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 2500 })
    .then(() => {
      isMongoConnected = true;
      console.log('Connected to MongoDB');
    })
    .catch(() => {
      isMongoConnected = false;
      console.warn('[ShopWithMe] MongoDB unavailable — running with seeded in-memory persistence');
    });
}

// Seeded In-Memory Datastore (preserves all original ShopWithMe products and images)
const memoryStore = {
  users: [
    {
      id: 'usr_admin_1',
      name: 'Mohit Lovanshi',
      email: 'admin@shopwithme.demo',
      passwordHash: bcrypt.hashSync('admin123', 10),
      role: 'admin',
      cart: [],
      wishlist: ['prod_watch_1'],
    },
    {
      id: 'usr_buyer_1',
      name: 'Aarav Sharma',
      email: 'buyer@shopwithme.demo',
      passwordHash: bcrypt.hashSync('buyer123', 10),
      role: 'buyer',
      cart: [{ productId: 'prod_watch_1', quantity: 1 }],
      wishlist: ['prod_earbuds_2'],
    },
  ],
  products: [
    {
      id: 'prod_watch_1',
      name: 'Smart Watch',
      brand: 'Firebolt',
      category: 'watch',
      price: 1999,
      mrp: 2499,
      rating: 4.2,
      reviewsCount: 148,
      stock: 32,
      image: '/img/Screenshot_2025_1128_194841.png',
      description: 'AMOLED display fitness smartwatch with heart-rate tracking, Bluetooth calling, and 7-day battery life.',
    },
    {
      id: 'prod_earbuds_2',
      name: 'Wireless Earbuds',
      brand: 'Boat',
      category: 'accessories',
      price: 1499,
      mrp: 1999,
      rating: 4.4,
      reviewsCount: 312,
      stock: 45,
      image: '/img/Screenshot_2025_1128_195235.png',
      description: 'True wireless earbuds with environmental noise cancellation, deep bass drivers, and Type-C fast charge.',
    },
    {
      id: 'prod_tshirt_3',
      name: 'Fashion T-Shirt',
      brand: 'Puma',
      category: 't-shirt',
      price: 699,
      mrp: 999,
      rating: 4.1,
      reviewsCount: 89,
      stock: 50,
      image: '/img/19784636_1200_A.jpg',
      description: 'Breathable 100% combed cotton crew-neck tee with athletic fit and durable colour-fast finish.',
    },
    {
      id: 'prod_keyboard_4',
      name: 'Tactile USB Keyboard',
      brand: 'HP',
      category: 'toy',
      price: 499,
      mrp: 799,
      rating: 4.3,
      reviewsCount: 64,
      stock: 19,
      image: '/img/download.jpeg',
      description: 'Full-size spill-resistant keyboard with low-profile silent keys and plug-and-play USB connectivity.',
    },
    {
      id: 'prod_cover_5',
      name: 'Shockproof Mobile Cover',
      brand: 'Spigen',
      category: 'mobile cover',
      price: 299,
      mrp: 499,
      rating: 4.0,
      reviewsCount: 53,
      stock: 74,
      image: '/img/Screenshot_2025_1128_200458.png',
      description: 'Matte armoured bumper case with raised camera bezel protection and precision tactile buttons.',
    },
    {
      id: 'prod_laptop_6',
      name: 'ASUS Gaming V16 14th Gen i5 Laptop',
      brand: 'HP / ASUS',
      category: 'laptop accessories',
      price: 77999,
      mrp: 86499,
      rating: 4.5,
      reviewsCount: 41,
      stock: 8,
      image: '/img/Screenshot_2025_1128_201134.png',
      description: '14th Gen Intel Core i5 high-refresh gaming & creator laptop with dedicated graphics and dual-fan cooling.',
    },
  ],
  orders: [],
  supportMessages: [
    {
      id: 'msg_welcome',
      sender: 'support',
      text: 'Welcome to ShopWithMe Support! Ask us about orders, voucher SHOP50, delivery timelines, or seller onboarding.',
      timestamp: new Date().toISOString(),
    },
  ],
};

// Security Helpers & Middlewares
function sanitizeString(value, maxLen = 200) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function verifyCsrf(req, res, next) {
  const token = req.headers['x-csrf-token'] || req.body?._csrf;
  if (!token || token !== req.session.csrfToken) {
    return res.status(403).json({ error: 'Invalid or missing CSRF security token. Please refresh the page.' });
  }
  next();
}

function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Authentication required. Please sign in first.' });
  }
  next();
}

function requireAdminOrSeller(req, res, next) {
  if (!req.session.userId || !['admin', 'seller'].includes(req.session.userRole)) {
    return res.status(403).json({ error: 'Admin or Seller privileges required for this action.' });
  }
  next();
}

function getActiveUser(req) {
  if (!req.session.userId) return null;
  return memoryStore.users.find((u) => u.id === req.session.userId) || null;
}

// ==========================================
// REST API ROUTES
// ==========================================

// 1. Session & CSRF Bootstrap
app.get('/api/session', (req, res) => {
  const user = getActiveUser(req);
  const cart = user ? user.cart : req.session.cart;
  const wishlist = user ? user.wishlist : req.session.wishlist;

  res.json({
    csrfToken: req.session.csrfToken,
    storageMode: isMongoConnected ? 'mongodb' : 'memory-persisted',
    user: user
      ? {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        }
      : null,
    cart,
    wishlist,
  });
});

// 2. Authentication: Register
app.post('/api/auth/register', verifyCsrf, async (req, res) => {
  try {
    const name = sanitizeString(req.body.name, 80);
    const email = sanitizeString(req.body.email, 120).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const requestedRole = sanitizeString(req.body.role, 20).toLowerCase();
    const role = ['buyer', 'seller', 'admin'].includes(requestedRole) ? requestedRole : 'buyer';

    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const existing = memoryStore.users.find((u) => u.email === email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists. Please log in.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = {
      id: 'usr_' + crypto.randomBytes(6).toString('hex'),
      name,
      email,
      passwordHash,
      role,
      cart: Array.isArray(req.session.cart) && req.session.cart.length ? [...req.session.cart] : [],
      wishlist: Array.isArray(req.session.wishlist) && req.session.wishlist.length ? [...req.session.wishlist] : [],
    };

    memoryStore.users.push(newUser);
    if (isMongoConnected) {
      await UserModel.create(newUser).catch(() => {});
    }

    req.session.userId = newUser.id;
    req.session.userRole = newUser.role;

    res.status(201).json({
      user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role },
      cart: newUser.cart,
      wishlist: newUser.wishlist,
    });
  } catch (err) {
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
});

// 3. Authentication: Login (Supports email+password AND quick name+role login for backward compatibility)
app.post('/api/auth/login', verifyCsrf, async (req, res) => {
  try {
    const email = sanitizeString(req.body.email, 120).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const quickName = sanitizeString(req.body.name, 80);
    const quickRole = sanitizeString(req.body.role, 20).toLowerCase();

    // Mode A: Quick Name + Role Login (Preserves original ShopWithMe 1-step login flow)
    if (quickName && !email) {
      const role = ['buyer', 'seller', 'admin'].includes(quickRole) ? quickRole : 'buyer';
      const syntheticEmail = `${quickName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'user'}.${role}@shopwithme.demo`;
      let user = memoryStore.users.find((u) => u.email === syntheticEmail);
      if (!user) {
        user = {
          id: 'usr_' + crypto.randomBytes(6).toString('hex'),
          name: quickName,
          email: syntheticEmail,
          passwordHash: bcrypt.hashSync('demo123', 10),
          role,
          cart: Array.isArray(req.session.cart) ? [...req.session.cart] : [],
          wishlist: Array.isArray(req.session.wishlist) ? [...req.session.wishlist] : [],
        };
        memoryStore.users.push(user);
      } else {
        user.name = quickName;
        user.role = role;
      }

      req.session.userId = user.id;
      req.session.userRole = user.role;

      return res.json({
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
        cart: user.cart,
        wishlist: user.wishlist,
      });
    }

    // Mode B: Standard Email + Password Login
    if (!email || !password) {
      return res.status(400).json({ error: 'Please provide both email and password.' });
    }

    const user = memoryStore.users.find((u) => u.email === email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Merge guest cart items if user had empty cart
    if (user.cart.length === 0 && Array.isArray(req.session.cart) && req.session.cart.length > 0) {
      user.cart = [...req.session.cart];
    }

    req.session.userId = user.id;
    req.session.userRole = user.role;

    res.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      cart: user.cart,
      wishlist: user.wishlist,
    });
  } catch (err) {
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

// 4. Authentication: Logout
app.post('/api/auth/logout', verifyCsrf, (req, res) => {
  req.session.userId = null;
  req.session.userRole = null;
  res.json({ ok: true });
});

// 5. Products: List & Filter
app.get('/api/products', (req, res) => {
  res.json({ products: memoryStore.products });
});

// 6. Products: Create (Admin / Seller)
app.post('/api/products', verifyCsrf, requireAdminOrSeller, (req, res) => {
  const name = sanitizeString(req.body.name, 120);
  const brand = sanitizeString(req.body.brand || 'Seller Brand', 60);
  const category = sanitizeString(req.body.category || 'accessories', 40).toLowerCase();
  const price = Math.max(1, Math.round(Number(req.body.price) || 999));
  const mrp = Math.max(price, Math.round(Number(req.body.mrp) || Math.round(price * 1.3)));
  const stock = Math.max(0, Math.round(Number(req.body.stock ?? 20)));
  const image = sanitizeString(req.body.image || '/img/Screenshot_2025_1128_194841.png', 300);
  const description = sanitizeString(
    req.body.description || `Quality ${name} curated by ${brand} with verified quality assurance.`,
    300
  );

  if (!name) {
    return res.status(400).json({ error: 'Product name is required.' });
  }

  const newProduct = {
    id: 'prod_' + crypto.randomBytes(5).toString('hex'),
    name,
    brand,
    category,
    price,
    mrp,
    rating: 4.3,
    reviewsCount: 12,
    stock,
    image,
    description,
  };

  memoryStore.products.unshift(newProduct);
  if (isMongoConnected) {
    ProductModel.create(newProduct).catch(() => {});
  }

  res.status(201).json({ product: newProduct, products: memoryStore.products });
});

// 7. Products: Update (Admin / Seller)
app.put('/api/products/:id', verifyCsrf, requireAdminOrSeller, (req, res) => {
  const idx = memoryStore.products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  const current = memoryStore.products[idx];
  const name = sanitizeString(req.body.name ?? current.name, 120);
  const brand = sanitizeString(req.body.brand ?? current.brand, 60);
  const category = sanitizeString(req.body.category ?? current.category, 40).toLowerCase();
  const price = Math.max(1, Math.round(Number(req.body.price ?? current.price)));
  const mrp = Math.max(price, Math.round(Number(req.body.mrp ?? current.mrp)));
  const stock = Math.max(0, Math.round(Number(req.body.stock ?? current.stock)));
  const description = sanitizeString(req.body.description ?? current.description, 300);
  const image = sanitizeString(req.body.image ?? current.image, 300);

  memoryStore.products[idx] = {
    ...current,
    name: name || current.name,
    brand: brand || current.brand,
    category: category || current.category,
    price,
    mrp,
    stock,
    description,
    image: image || current.image,
  };

  res.json({ product: memoryStore.products[idx], products: memoryStore.products });
});

// 8. Products: Delete (Admin / Seller)
app.delete('/api/products/:id', verifyCsrf, requireAdminOrSeller, (req, res) => {
  const idx = memoryStore.products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  memoryStore.products.splice(idx, 1);
  res.json({ products: memoryStore.products });
});

// 9. Persistent Shopping Cart API
app.post('/api/cart', verifyCsrf, (req, res) => {
  const { productId, action, quantity } = req.body;
  const product = memoryStore.products.find((p) => p.id === productId || p.name === productId);
  if (!product) {
    return res.status(404).json({ error: 'Product not found in catalog.' });
  }

  const user = getActiveUser(req);
  const targetCart = user ? user.cart : req.session.cart;
  const existingItem = targetCart.find((item) => item.productId === product.id);

  if (action === 'remove') {
    const idx = targetCart.findIndex((item) => item.productId === product.id);
    if (idx !== -1) targetCart.splice(idx, 1);
  } else if (action === 'set') {
    const newQty = Math.max(0, Math.min(99, Math.round(Number(quantity) || 0)));
    if (newQty <= 0) {
      const idx = targetCart.findIndex((item) => item.productId === product.id);
      if (idx !== -1) targetCart.splice(idx, 1);
    } else if (existingItem) {
      existingItem.quantity = Math.min(product.stock || 99, newQty);
    } else {
      targetCart.push({ productId: product.id, quantity: Math.min(product.stock || 99, newQty) });
    }
  } else {
    // Default: increment by 1
    if (existingItem) {
      existingItem.quantity = Math.min(product.stock || 99, existingItem.quantity + 1);
    } else {
      targetCart.push({ productId: product.id, quantity: 1 });
    }
  }

  res.json({ cart: targetCart });
});

// 10. Wishlist Toggle API
app.post('/api/wishlist/toggle', verifyCsrf, (req, res) => {
  const { productId } = req.body;
  const product = memoryStore.products.find((p) => p.id === productId || p.name === productId);
  if (!product) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  const user = getActiveUser(req);
  const targetWishlist = user ? user.wishlist : req.session.wishlist;
  const idx = targetWishlist.indexOf(product.id);
  let added = false;

  if (idx === -1) {
    targetWishlist.push(product.id);
    added = true;
  } else {
    targetWishlist.splice(idx, 1);
  }

  res.json({ wishlist: targetWishlist, added, product });
});

// 11. Coupon Validation API
app.post('/api/coupons/validate', verifyCsrf, (req, res) => {
  const code = sanitizeString(req.body.code, 30).toUpperCase();
  if (code === 'SHOP50') {
    return res.json({
      valid: true,
      code: 'SHOP50',
      discountPercent: 50,
      message: 'SHOP50 applied: 50% instant voucher discount + ₹50 cashback!',
    });
  }
  if (code === 'WELCOME10') {
    return res.json({
      valid: true,
      code: 'WELCOME10',
      discountPercent: 10,
      message: 'WELCOME10 applied: 10% instant discount + ₹50 cashback!',
    });
  }
  return res.status(400).json({
    valid: false,
    error: 'Invalid voucher code. Try SHOP50 for 50% off!',
  });
});

// 12. Orders & Demo Checkout API
app.get('/api/orders', (req, res) => {
  const user = getActiveUser(req);
  if (user && user.role === 'admin') {
    return res.json({ orders: memoryStore.orders });
  }
  const userId = user ? user.id : req.session.id;
  const orders = memoryStore.orders.filter((o) => o.userId === userId);
  res.json({ orders });
});

app.post('/api/orders', verifyCsrf, (req, res) => {
  const user = getActiveUser(req);
  const targetCart = user ? user.cart : req.session.cart;

  if (!targetCart || targetCart.length === 0) {
    return res.status(400).json({ error: 'Your shopping cart is empty.' });
  }

  const customerName = sanitizeString(req.body.customerName, 80);
  const customerPhone = sanitizeString(req.body.customerPhone, 25);
  const customerAddress = sanitizeString(req.body.customerAddress, 250);
  const paymentMethod = sanitizeString(req.body.paymentMethod || 'Cash on Delivery', 40);
  const voucherCode = sanitizeString(req.body.voucherCode, 30).toUpperCase();

  if (!customerName || !customerPhone || !customerAddress) {
    return res.status(400).json({ error: 'Please complete all delivery details (Full Name, Phone, and Address).' });
  }

  let mrpTotal = 0;
  let subtotal = 0;
  const orderItems = [];

  for (const cartItem of targetCart) {
    const product = memoryStore.products.find((p) => p.id === cartItem.productId);
    if (!product) continue;
    const qty = Math.max(1, Number(cartItem.quantity) || 1);
    mrpTotal += product.mrp * qty;
    subtotal += product.price * qty;
    orderItems.push({
      productId: product.id,
      name: product.name,
      brand: product.brand,
      price: product.price,
      mrp: product.mrp,
      quantity: qty,
      image: product.image,
    });
    product.stock = Math.max(0, product.stock - qty);
  }

  let voucherDiscount = 0;
  if (voucherCode === 'SHOP50') {
    voucherDiscount = Math.round(subtotal * 0.5);
  } else if (voucherCode === 'WELCOME10') {
    voucherDiscount = Math.round(subtotal * 0.1);
  }

  const cashback = 50;
  const finalAmount = Math.max(0, subtotal - voucherDiscount - cashback);

  const newOrder = {
    orderId: 'SWM-' + Math.floor(100000 + Math.random() * 900000),
    userId: user ? user.id : req.session.id,
    customerName,
    customerPhone,
    customerAddress,
    paymentMethod,
    voucherCode: voucherDiscount > 0 ? voucherCode : '',
    items: orderItems,
    mrpTotal,
    subtotal,
    voucherDiscount,
    cashback,
    finalAmount,
    status: 'Out for Delivery',
    rating: 0,
    createdAt: new Date().toISOString(),
  };

  memoryStore.orders.unshift(newOrder);
  if (isMongoConnected) {
    OrderModel.create(newOrder).catch(() => {});
  }

  // Clear cart
  targetCart.splice(0, targetCart.length);

  res.status(201).json({ order: newOrder, cart: [] });
});

app.post('/api/orders/:orderId/rate', verifyCsrf, (req, res) => {
  const rating = Math.max(1, Math.min(5, Math.round(Number(req.body.rating) || 5)));
  const order = memoryStore.orders.find((o) => o.orderId === req.params.orderId);
  if (order) {
    order.rating = rating;
  }
  res.json({ ok: true, rating, orderId: req.params.orderId });
});

// 13. Admin Statistics API
app.get('/api/admin/stats', requireAdminOrSeller, (req, res) => {
  const totalProducts = memoryStore.products.length;
  const totalStockUnits = memoryStore.products.reduce((sum, p) => sum + (p.stock || 0), 0);
  const lowStockCount = memoryStore.products.filter((p) => (p.stock || 0) <= 10).length;
  const inventoryValue = memoryStore.products.reduce((sum, p) => sum + p.price * (p.stock || 0), 0);
  const totalOrders = memoryStore.orders.length;
  const totalRevenue = memoryStore.orders.reduce((sum, o) => sum + (o.finalAmount || 0), 0);
  const registeredUsers = memoryStore.users.length;

  res.json({
    stats: {
      totalProducts,
      totalStockUnits,
      lowStockCount,
      inventoryValue,
      totalOrders,
      totalRevenue,
      registeredUsers,
    },
    recentOrders: memoryStore.orders.slice(0, 10),
  });
});

// 14. Customer Support Chat API
app.get('/api/support/messages', (req, res) => {
  res.json({ messages: memoryStore.supportMessages });
});

app.post('/api/support/messages', verifyCsrf, (req, res) => {
  const text = sanitizeString(req.body.text, 400);
  if (!text) {
    return res.status(400).json({ error: 'Message cannot be empty.' });
  }

  const user = getActiveUser(req);
  const userMsg = {
    id: 'msg_' + crypto.randomBytes(4).toString('hex'),
    sender: 'user',
    senderName: user ? user.name : 'Guest Shopper',
    text,
    timestamp: new Date().toISOString(),
  };
  memoryStore.supportMessages.push(userMsg);

  const lower = text.toLowerCase();
  let replyText =
    'Your order is protected by ShopWithMe Buyer Assurance and is scheduled for fast demo dispatch.';
  if (lower.includes('voucher') || lower.includes('coupon') || lower.includes('discount') || lower.includes('shop50')) {
    replyText = 'Use code SHOP50 at checkout for 50% off your cart subtotal plus ₹50 instant cashback!';
  } else if (lower.includes('return') || lower.includes('refund')) {
    replyText = 'All demo orders include a 7-day hassle-free replacement and return window.';
  } else if (lower.includes('seller') || lower.includes('admin') || lower.includes('upload')) {
    replyText = 'Sign in with a Seller or Admin account to add, edit, or manage products in the Admin Dashboard.';
  }

  const botMsg = {
    id: 'msg_' + crypto.randomBytes(4).toString('hex'),
    sender: 'support',
    senderName: 'ShopWithMe Support',
    text: replyText,
    timestamp: new Date().toISOString(),
  };
  memoryStore.supportMessages.push(botMsg);

  res.status(201).json({ userMsg, botMsg, messages: memoryStore.supportMessages });
});

// Additional Auth Compatibility Endpoints (/api/auth/csrf & /api/auth/me)
app.get('/api/auth/csrf', (req, res) => {
  res.json({ csrfToken: req.session.csrfToken });
});

app.get('/api/auth/me', (req, res) => {
  const user = getActiveUser(req);
  res.json({
    user: user
      ? { id: user.id, name: user.name, email: user.email, role: user.role }
      : null,
  });
});

// Strict Public Asset Allowlist (Blocks /server.js, /package.json, /metadata.json, /tests/*, /.git/*)
const PUBLIC_FILES = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/style.css', 'style.css'],
  ['/app.js', 'app.js'],
  ['/shop-utils.js', 'shop-utils.js'],
  ['/banner.jpg', 'banner.jpg'],
  ['/19784636_1200_A.jpg', '19784636_1200_A.jpg'],
  ['/download.jpeg', 'download.jpeg'],
  ['/Screenshot_2025_1128_194841.png', 'Screenshot_2025_1128_194841.png'],
  ['/Screenshot_2025_1128_195235.png', 'Screenshot_2025_1128_195235.png'],
  ['/Screenshot_2025_1128_200458.png', 'Screenshot_2025_1128_200458.png'],
  ['/Screenshot_2025_1128_201134.png', 'Screenshot_2025_1128_201134.png'],
  ['/img/banner.jpg', 'banner.jpg'],
  ['/img/19784636_1200_A.jpg', '19784636_1200_A.jpg'],
  ['/img/download.jpeg', 'download.jpeg'],
  ['/img/Screenshot_2025_1128_194841.png', 'Screenshot_2025_1128_194841.png'],
  ['/img/Screenshot_2025_1128_195235.png', 'Screenshot_2025_1128_195235.png'],
  ['/img/Screenshot_2025_1128_200458.png', 'Screenshot_2025_1128_200458.png'],
  ['/img/Screenshot_2025_1128_201134.png', 'Screenshot_2025_1128_201134.png'],
]);

app.get('*', (req, res) => {
  const file = PUBLIC_FILES.get(req.path);
  if (!file) {
    return res.status(404).send('Not Found');
  }
  return res.sendFile(path.join(__dirname, file));
});

if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ShopWithMe server running on http://0.0.0.0:${PORT}`);
  });
}

module.exports = app;
