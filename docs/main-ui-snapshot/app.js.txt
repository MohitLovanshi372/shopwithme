/* ==========================================================================
   ShopWithMe — Client Application Controller (Vanilla JS + REST API)
   ========================================================================== */

let csrfToken = '';
let currentUser = '';
let currentRole = 'buyer';
let currentUserEmail = '';
let activeCategory = 'all';

// Catalog, Cart, Wishlist & Orders State
let catalogProducts = [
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
];

// Backward-compatible product lookup map
const productData = {};
function syncProductDataMap() {
  catalogProducts.forEach((p) => {
    productData[p.name] = {
      id: p.id,
      price: p.price,
      mrp: p.mrp,
      brand: p.brand,
      category: p.category,
      image: p.image,
      stock: p.stock,
    };
  });
  // Legacy aliases
  productData['keyboard'] = productData['Tactile USB Keyboard'] || { price: 499, mrp: 799, brand: 'HP' };
  productData['Mobile Cover'] = productData['Shockproof Mobile Cover'] || { price: 299, mrp: 499, brand: 'Spigen' };
  productData['Laptop Accessories'] = productData['ASUS Gaming V16 14th Gen i5 Laptop'] || {
    price: 77999,
    mrp: 86499,
    brand: 'HP',
  };
}
syncProductDataMap();

// Cart items stored as [{ productId, quantity }]
let cart = [];
let wishlist = [];
let ordersList = [];
let supportMessages = [];

function $(id) {
  return document.getElementById(id);
}

function formatINR(amount) {
  return '₹' + Number(amount || 0).toLocaleString('en-IN');
}

function findProduct(identifier) {
  if (!identifier) return null;
  let found = catalogProducts.find(
    (p) => p.id === identifier || p.name.toLowerCase() === String(identifier).toLowerCase()
  );
  if (!found) {
    if (String(identifier).toLowerCase() === 'keyboard') {
      found = catalogProducts.find((p) => p.id === 'prod_keyboard_4');
    } else if (String(identifier).toLowerCase() === 'mobile cover') {
      found = catalogProducts.find((p) => p.id === 'prod_cover_5');
    } else if (String(identifier).toLowerCase() === 'laptop accessories') {
      found = catalogProducts.find((p) => p.id === 'prod_laptop_6');
    }
  }
  return found || null;
}

// Non-blocking Toast Notification (Iframe-safe replacement for window.alert)
function showToast(message) {
  const container = $('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast-item';
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3200);
}

// Helper for authenticated/CSRF-protected API calls
async function apiRequest(url, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
    ...(options.headers || {}),
  };
  const response = await fetch(url, {
    credentials: 'same-origin',
    ...options,
    headers,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

// ==========================================================================
// 1. INITIALIZATION & STATE BOOTSTRAP
// ==========================================================================
async function initApp() {
  // Restore persisted theme preference
  const savedTheme = localStorage.getItem('swm_theme');
  if (savedTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    $('mobile')?.classList.add('dark');
  }

  // Restore local fallback cart/wishlist before API hydration
  try {
    const savedCart = JSON.parse(localStorage.getItem('swm_cart') || '[]');
    if (Array.isArray(savedCart) && savedCart.length) cart = savedCart;
    const savedWishlist = JSON.parse(localStorage.getItem('swm_wishlist') || '[]');
    if (Array.isArray(savedWishlist) && savedWishlist.length) wishlist = savedWishlist;
  } catch {
    // ignore storage errors
  }

  try {
    const [sessionData, productsData, ordersData, chatData] = await Promise.all([
      apiRequest('/api/session', { method: 'GET' }),
      apiRequest('/api/products', { method: 'GET' }),
      apiRequest('/api/orders', { method: 'GET' }),
      apiRequest('/api/support/messages', { method: 'GET' }),
    ]);

    csrfToken = sessionData.csrfToken || '';

    if (Array.isArray(productsData.products) && productsData.products.length > 0) {
      catalogProducts = productsData.products;
      syncProductDataMap();
    }

    if (sessionData.user) {
      applyAuthenticatedUser(sessionData.user);
    }

    if (Array.isArray(sessionData.cart) && sessionData.cart.length > 0) {
      cart = sessionData.cart;
    }
    if (Array.isArray(sessionData.wishlist) && sessionData.wishlist.length > 0) {
      wishlist = sessionData.wishlist;
    }
    if (Array.isArray(ordersData.orders)) {
      ordersList = ordersData.orders;
    }
    if (Array.isArray(chatData.messages)) {
      supportMessages = chatData.messages;
    }
  } catch {
    // Offline / static fallback works seamlessly with local state
  }

  renderCatalog();
  updateCartUI();
  updateWishlist();
  renderOrdersUI();
  renderSupportMessages();
  renderAdminDashboard();
}

function persistLocalState() {
  try {
    localStorage.setItem('swm_cart', JSON.stringify(cart));
    localStorage.setItem('swm_wishlist', JSON.stringify(wishlist));
  } catch {
    // ignore storage quota errors
  }
}

// ==========================================================================
// 2. NAVIGATION & MOBILE BOTTOM SHEET
// ==========================================================================
function openTab(tabId) {
  const target = $(tabId);
  if (!target) return;

  document.querySelectorAll('.tab').forEach((section) => {
    section.classList.remove('active');
  });
  target.classList.add('active');

  // Update active state on desktop & mobile nav buttons
  document.querySelectorAll('[data-tab-target]').forEach((btn) => {
    const isMatch = btn.getAttribute('data-tab-target') === tabId;
    btn.classList.toggle('active', isMatch);
  });

  if (tabId === 'admin') {
    renderAdminDashboard();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleMoreSheet() {
  const sheet = $('mobileMoreSheet');
  const btn = $('mobileMoreBtn');
  if (!sheet) return;
  const isHidden = sheet.classList.contains('hidden');
  sheet.classList.toggle('hidden', !isHidden);
  if (btn) btn.setAttribute('aria-expanded', String(isHidden));
}

function closeMoreSheet() {
  const sheet = $('mobileMoreSheet');
  const btn = $('mobileMoreBtn');
  if (sheet) sheet.classList.add('hidden');
  if (btn) btn.setAttribute('aria-expanded', 'false');
}

function openTabFromSheet(tabId) {
  closeMoreSheet();
  openTab(tabId);
}

// ==========================================================================
// 3. AUTHENTICATION (QUICK LOGIN, EMAIL SIGN-IN & REGISTRATION)
// ==========================================================================
function switchAuthMode(mode) {
  $('authTabQuick')?.classList.toggle('active', mode === 'quick');
  $('authTabSignIn')?.classList.toggle('active', mode === 'signin');
  $('authTabRegister')?.classList.toggle('active', mode === 'register');

  $('quickLoginForm')?.classList.toggle('hidden', mode !== 'quick');
  $('emailSignInForm')?.classList.toggle('hidden', mode !== 'signin');
  $('registerForm')?.classList.toggle('hidden', mode !== 'register');
}

function applyAuthenticatedUser(user) {
  currentUser = user.name;
  currentRole = user.role || 'buyer';
  currentUserEmail = user.email || '';

  const roleDisplay =
    currentRole === 'admin' ? 'Administrator' : currentRole === 'seller' ? 'Verified Seller' : 'Buyer';

  if ($('profileName')) $('profileName').textContent = 'Name: ' + currentUser;
  if ($('profileRole')) $('profileRole').textContent = 'Role: ' + roleDisplay;
  if ($('profileEmail')) $('profileEmail').textContent = currentUserEmail || 'Active session';

  if ($('profileAvatarInitials')) {
    const initials = currentUser
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('');
    $('profileAvatarInitials').textContent = initials || 'SW';
  }

  if ($('headerAuthBtn')) {
    $('headerAuthBtn').textContent = currentUser.split(' ')[0] + ' (' + roleDisplay + ')';
    $('headerAuthBtn').onclick = () => openTab('profile');
  }

  if ($('custName') && !$('custName').value) {
    $('custName').value = currentUser;
  }

  // Toggle Seller Quick Panel & Admin indicators
  const isMerchant = currentRole === 'seller' || currentRole === 'admin';
  const sellerPanel = $('sellerPanel');
  if (sellerPanel) {
    sellerPanel.classList.toggle('hidden', !isMerchant);
    sellerPanel.style.display = isMerchant ? 'block' : 'none';
  }

  if ($('adminAccessStatus')) {
    $('adminAccessStatus').textContent = `Signed in as ${currentUser} (${roleDisplay})`;
  }
  if ($('adminQuickUnlockBtn')) {
    $('adminQuickUnlockBtn').classList.toggle('hidden', isMerchant);
  }
}

async function login() {
  const nameInput = $('username');
  const roleSelect = $('role');
  const name = nameInput ? nameInput.value.trim() : '';
  const role = roleSelect ? roleSelect.value : 'buyer';

  if (!name) {
    showToast('Please enter your name to sign in.');
    nameInput?.focus();
    return;
  }

  try {
    const res = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ name, role }),
    });
    applyAuthenticatedUser(res.user);
    if (Array.isArray(res.cart)) cart = res.cart;
    if (Array.isArray(res.wishlist)) wishlist = res.wishlist;
  } catch {
    applyAuthenticatedUser({ name, role, email: `${name.toLowerCase().replace(/\s+/g, '.')}@shopwithme.demo` });
  }

  updateCartUI();
  updateWishlist();
  renderAdminDashboard();
  showToast(`Welcome, ${currentUser}! Signed in as ${currentRole.toUpperCase()}.`);
  openTab('home');
}

async function quickDemoPreset(name, role) {
  if ($('username')) $('username').value = name;
  if ($('role')) $('role').value = role;
  await login();
}

async function submitEmailLogin() {
  const email = $('loginEmail')?.value.trim() || '';
  const password = $('loginPassword')?.value || '';
  if (!email || !password) {
    showToast('Please enter both email and password.');
    return;
  }

  try {
    const res = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    applyAuthenticatedUser(res.user);
    if (Array.isArray(res.cart)) cart = res.cart;
    if (Array.isArray(res.wishlist)) wishlist = res.wishlist;
    updateCartUI();
    updateWishlist();
    renderAdminDashboard();
    showToast(`Signed in as ${res.user.name}`);
    openTab('home');
  } catch (err) {
    showToast(err.message || 'Sign in failed.');
  }
}

async function submitRegistration() {
  const name = $('regName')?.value.trim() || '';
  const email = $('regEmail')?.value.trim() || '';
  const password = $('regPassword')?.value || '';
  const role = $('regRole')?.value || 'buyer';

  try {
    const res = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role }),
    });
    applyAuthenticatedUser(res.user);
    showToast(`Account created for ${res.user.name}!`);
    openTab('home');
  } catch (err) {
    showToast(err.message || 'Could not register account.');
  }
}

function handleAuthAction() {
  openTab('login');
}

// ==========================================================================
// 4. CATALOG RENDERING, SEARCH, CATEGORY FILTER & SORT
// ==========================================================================
function getCategoryLabel(category) {
  const map = {
    watch: 'Watches',
    accessories: 'Audio & Accessories',
    't-shirt': 'Apparel',
    toy: 'Peripherals',
    'mobile cover': 'Mobile Covers',
    'laptop accessories': 'Laptops & Computing',
  };
  return map[category] || category;
}

function renderCatalog() {
  const grid = $('productGrid');
  if (!grid) return;

  const query = ($('searchBox')?.value || '').trim().toLowerCase();
  const sortMode = $('sortSelect')?.value || 'featured';

  if ($('clearSearchBtn')) {
    $('clearSearchBtn').classList.toggle('hidden', query.length === 0);
  }

  let filtered = catalogProducts.filter((product) => {
    const matchesCategory = activeCategory === 'all' || product.category.toLowerCase() === activeCategory;
    const searchable = `${product.name} ${product.brand} ${product.category} ${product.description || ''}`.toLowerCase();
    const matchesQuery = !query || searchable.includes(query);
    return matchesCategory && matchesQuery;
  });

  if (sortMode === 'price-asc') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortMode === 'price-desc') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sortMode === 'rating') {
    filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  } else if (sortMode === 'discount') {
    filtered.sort((a, b) => (1 - b.price / b.mrp) - (1 - a.price / a.mrp));
  }

  if ($('productCountLabel')) {
    $('productCountLabel').textContent = `Showing ${filtered.length} of ${catalogProducts.length} curated products`;
  }

  const emptyState = $('emptyCatalogState');
  if (emptyState) {
    emptyState.classList.toggle('hidden', filtered.length > 0);
  }

  grid.textContent = '';

  filtered.forEach((product) => {
    const discountPct = Math.max(0, Math.round((1 - product.price / product.mrp) * 100));
    const isWishlisted = wishlist.includes(product.id) || wishlist.includes(product.name);
    const cartEntry = cart.find((c) => c.productId === product.id);
    const inCartQty = cartEntry ? cartEntry.quantity : 0;

    const article = document.createElement('article');
    article.className = 'product product-card';
    article.dataset.id = product.id;
    article.dataset.name = product.name;
    article.dataset.category = product.category;

    // Media wrapper
    const media = document.createElement('div');
    media.className = 'product-media';

    const img = document.createElement('img');
    img.src = product.image;
    img.alt = product.name;
    img.loading = 'lazy';
    img.referrerPolicy = 'no-referrer';
    img.onerror = function () {
      this.src = '/img/Screenshot_2025_1128_194841.png';
    };

    const wishBtn = document.createElement('button');
    wishBtn.type = 'button';
    wishBtn.className = 'wishlist-icon-btn' + (isWishlisted ? ' active' : '');
    wishBtn.setAttribute('aria-label', `Toggle wishlist for ${product.name}`);
    wishBtn.textContent = isWishlisted ? '♥' : '♡';
    wishBtn.onclick = () => addToWishlist(product.id);

    media.appendChild(img);
    media.appendChild(wishBtn);

    // Body wrapper
    const body = document.createElement('div');
    body.className = 'info product-body';

    const meta = document.createElement('p');
    meta.className = 'product-meta';
    meta.textContent = `${product.brand} · ${getCategoryLabel(product.category)} · ${product.stock > 0 ? product.stock + ' in stock' : 'Out of stock'}`;

    const title = document.createElement('h3');
    title.className = 'product-title';
    title.textContent = product.name;

    const desc = document.createElement('p');
    desc.className = 'product-desc';
    desc.textContent = product.description || `Authentic ${product.brand} product with warranty.`;

    const rating = document.createElement('p');
    rating.className = 'product-rating';
    rating.textContent = `Rating: ★ ${(product.rating || 4.2).toFixed(1)} (${product.reviewsCount || 24} reviews)`;

    const priceLine = document.createElement('p');
    priceLine.className = 'price';
    priceLine.textContent = formatINR(product.price) + ' ';

    const mrpSpan = document.createElement('span');
    mrpSpan.className = 'mrp';
    mrpSpan.textContent = formatINR(product.mrp);

    const offSpan = document.createElement('span');
    offSpan.className = 'off';
    offSpan.textContent = `${discountPct}% OFF`;

    priceLine.appendChild(mrpSpan);
    priceLine.appendChild(offSpan);

    const actions = document.createElement('div');
    actions.className = 'product-actions';

    if (inCartQty > 0) {
      const stepper = document.createElement('div');
      stepper.className = 'qty-stepper';

      const decBtn = document.createElement('button');
      decBtn.type = 'button';
      decBtn.className = 'qty-btn';
      decBtn.setAttribute('aria-label', `Decrease quantity of ${product.name}`);
      decBtn.textContent = '−';
      decBtn.onclick = () => changeCartQuantity(product.id, inCartQty - 1);

      const qtyVal = document.createElement('span');
      qtyVal.className = 'qty-val';
      qtyVal.textContent = `${inCartQty} in cart`;

      const incBtn = document.createElement('button');
      incBtn.type = 'button';
      incBtn.className = 'qty-btn';
      incBtn.setAttribute('aria-label', `Increase quantity of ${product.name}`);
      incBtn.textContent = '+';
      incBtn.onclick = () => changeCartQuantity(product.id, inCartQty + 1);

      stepper.appendChild(decBtn);
      stepper.appendChild(qtyVal);
      stepper.appendChild(incBtn);
      actions.appendChild(stepper);
    } else {
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'btn btn-primary btn-block';
      addBtn.textContent = product.stock > 0 ? 'Add to Cart' : 'Out of Stock';
      addBtn.disabled = product.stock <= 0;
      addBtn.onclick = () => addToCart(product.id);
      actions.appendChild(addBtn);
    }

    body.appendChild(meta);
    body.appendChild(title);
    body.appendChild(desc);
    body.appendChild(rating);
    body.appendChild(priceLine);
    body.appendChild(actions);

    article.appendChild(media);
    article.appendChild(body);
    grid.appendChild(article);
  });
}

function searchProducts() {
  renderCatalog();
}

function filterByCategory(category) {
  activeCategory = category;
  document.querySelectorAll('.category-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.category === category);
  });
  renderCatalog();
}

function clearSearch() {
  if ($('searchBox')) $('searchBox').value = '';
  renderCatalog();
}

function resetCatalogFilters() {
  if ($('searchBox')) $('searchBox').value = '';
  if ($('sortSelect')) $('sortSelect').value = 'featured';
  filterByCategory('all');
}

// ==========================================================================
// 5. SHOPPING CART & QUANTITY CONTROLS
// ==========================================================================
async function addToCart(productIdentifier) {
  const product = findProduct(productIdentifier);
  if (!product) {
    showToast('Product not found in catalog.');
    return;
  }

  const existing = cart.find((item) => item.productId === product.id);
  if (existing) {
    existing.quantity = Math.min(product.stock || 99, existing.quantity + 1);
  } else {
    cart.push({ productId: product.id, quantity: 1 });
  }

  persistLocalState();
  renderCatalog();
  updateCartUI();
  showToast(`${product.name} added to cart`);

  try {
    const res = await apiRequest('/api/cart', {
      method: 'POST',
      body: JSON.stringify({ productId: product.id, action: 'add' }),
    });
    if (Array.isArray(res.cart)) {
      cart = res.cart;
      updateCartUI();
      renderCatalog();
    }
  } catch {
    // Keep local cart update
  }
}

async function changeCartQuantity(productId, newQuantity) {
  const product = findProduct(productId);
  if (!product) return;

  const clampedQty = Math.max(0, Math.min(product.stock || 99, newQuantity));
  const idx = cart.findIndex((item) => item.productId === product.id);

  if (clampedQty <= 0) {
    if (idx !== -1) cart.splice(idx, 1);
    showToast(`${product.name} removed from cart`);
  } else if (idx !== -1) {
    cart[idx].quantity = clampedQty;
  } else {
    cart.push({ productId: product.id, quantity: clampedQty });
  }

  persistLocalState();
  renderCatalog();
  updateCartUI();

  try {
    const res = await apiRequest('/api/cart', {
      method: 'POST',
      body: JSON.stringify({ productId: product.id, action: 'set', quantity: clampedQty }),
    });
    if (Array.isArray(res.cart)) {
      cart = res.cart;
      updateCartUI();
      renderCatalog();
    }
  } catch {
    // Keep local cart state
  }
}

function updateNavigationBadges() {
  const totalCartUnits = cart.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
  const totalWishlist = wishlist.length;

  if ($('desktopCartCount')) $('desktopCartCount').textContent = String(totalCartUnits);
  if ($('desktopWishlistCount')) $('desktopWishlistCount').textContent = String(totalWishlist);

  const mobCart = $('mobileCartBadge');
  if (mobCart) {
    mobCart.textContent = String(totalCartUnits);
    mobCart.classList.toggle('hidden', totalCartUnits === 0);
  }

  const mobWish = $('mobileWishlistBadge');
  if (mobWish) {
    mobWish.textContent = String(totalWishlist);
    mobWish.classList.toggle('hidden', totalWishlist === 0);
  }
}

function updateCartUI() {
  updateNavigationBadges();

  const cartList = $('cartList');
  const cartSummary = $('cartSummary');
  const emptyCartState = $('emptyCartState');
  if (!cartList || !cartSummary) return;

  cartList.textContent = '';

  const validItems = cart
    .map((entry) => {
      const id = typeof entry === 'string' ? entry : entry.productId;
      const qty = typeof entry === 'string' ? 1 : Math.max(1, Number(entry.quantity) || 1);
      const product = findProduct(id);
      return product ? { product, quantity: qty } : null;
    })
    .filter(Boolean);

  if (emptyCartState) {
    emptyCartState.classList.toggle('hidden', validItems.length > 0);
  }

  if (validItems.length === 0) {
    cartSummary.textContent = 'Cart is empty. Add items from the catalog to preview pricing.';
    return;
  }

  let subtotal = 0;
  let mrpTotal = 0;
  let totalUnits = 0;

  validItems.forEach(({ product, quantity }) => {
    const lineTotal = product.price * quantity;
    const lineMrp = product.mrp * quantity;
    subtotal += lineTotal;
    mrpTotal += lineMrp;
    totalUnits += quantity;

    const li = document.createElement('li');
    li.className = 'cart-item-row';

    const main = document.createElement('div');
    main.className = 'cart-item-main';

    const img = document.createElement('img');
    img.src = product.image;
    img.alt = product.name;

    const textWrap = document.createElement('div');
    const title = document.createElement('h4');
    title.textContent = product.name;
    const brand = document.createElement('p');
    brand.className = 'small';
    brand.textContent = `Brand: ${product.brand} · ${formatINR(product.price)} each`;
    const subLine = document.createElement('p');
    subLine.className = 'tabular-nums';
    subLine.style.fontWeight = '700';
    subLine.textContent = `Subtotal: ${formatINR(lineTotal)}`;

    textWrap.appendChild(title);
    textWrap.appendChild(brand);
    textWrap.appendChild(subLine);

    main.appendChild(img);
    main.appendChild(textWrap);

    const controls = document.createElement('div');
    controls.className = 'cart-item-controls';

    const stepper = document.createElement('div');
    stepper.className = 'qty-stepper';
    stepper.style.width = 'auto';

    const decBtn = document.createElement('button');
    decBtn.type = 'button';
    decBtn.className = 'qty-btn';
    decBtn.setAttribute('aria-label', `Decrease quantity of ${product.name}`);
    decBtn.textContent = '−';
    decBtn.onclick = () => changeCartQuantity(product.id, quantity - 1);

    const qtySpan = document.createElement('span');
    qtySpan.className = 'qty-val';
    qtySpan.textContent = String(quantity);

    const incBtn = document.createElement('button');
    incBtn.type = 'button';
    incBtn.className = 'qty-btn';
    incBtn.setAttribute('aria-label', `Increase quantity of ${product.name}`);
    incBtn.textContent = '+';
    incBtn.onclick = () => changeCartQuantity(product.id, quantity + 1);

    stepper.appendChild(decBtn);
    stepper.appendChild(qtySpan);
    stepper.appendChild(incBtn);

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'btn btn-danger btn-sm';
    removeBtn.textContent = 'Remove';
    removeBtn.onclick = () => changeCartQuantity(product.id, 0);

    controls.appendChild(stepper);
    controls.appendChild(removeBtn);

    li.appendChild(main);
    li.appendChild(controls);
    cartList.appendChild(li);
  });

  const voucherInput = ($('voucher')?.value || '').trim().toUpperCase();
  let voucherDiscount = 0;
  if (voucherInput === 'SHOP50') {
    voucherDiscount = Math.round(subtotal * 0.5);
  } else if (voucherInput === 'WELCOME10') {
    voucherDiscount = Math.round(subtotal * 0.1);
  }

  const catalogDiscountPct = mrpTotal > 0 ? Math.round((1 - subtotal / mrpTotal) * 100) : 0;
  const cashback = 50;
  const finalPayable = Math.max(0, subtotal - voucherDiscount - cashback);

  cartSummary.textContent = '';

  const rows = [
    { label: `MRP Total (${totalUnits} items)`, value: formatINR(mrpTotal) },
    { label: `Catalog Savings (${catalogDiscountPct}%)`, value: '− ' + formatINR(mrpTotal - subtotal) },
    ...(voucherDiscount > 0
      ? [{ label: `Voucher (${voucherInput})`, value: '− ' + formatINR(voucherDiscount) }]
      : []),
    { label: 'Instant Cashback Offer', value: '− ' + formatINR(cashback) },
    { label: 'Final Payable Amount', value: formatINR(finalPayable), isTotal: true },
  ];

  rows.forEach((r) => {
    const rowDiv = document.createElement('div');
    rowDiv.className = 'summary-line' + (r.isTotal ? ' total' : '');
    const l = document.createElement('span');
    l.textContent = r.label;
    const v = document.createElement('span');
    v.className = 'tabular-nums';
    v.textContent = r.value;
    rowDiv.appendChild(l);
    rowDiv.appendChild(v);
    cartSummary.appendChild(rowDiv);
  });
}

async function applyVoucherCode() {
  const code = ($('voucher')?.value || '').trim().toUpperCase();
  if (!code) {
    showToast('Enter a voucher code such as SHOP50.');
    return;
  }

  try {
    const res = await apiRequest('/api/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
    if ($('voucherFeedback')) $('voucherFeedback').textContent = res.message;
    updateCartUI();
    showToast(res.message);
  } catch (err) {
    if (code === 'SHOP50' || code === 'WELCOME10') {
      updateCartUI();
      showToast(`Voucher ${code} applied!`);
    } else {
      showToast(err.message || 'Invalid voucher code. Try SHOP50.');
    }
  }
}

function applyQuickVoucher(code) {
  if ($('voucher')) $('voucher').value = code;
  updateCartUI();
  showToast(`Voucher ${code} applied to your cart!`);
  openTab('cart');
}

// ==========================================================================
// 6. WISHLIST SYSTEM
// ==========================================================================
async function addToWishlist(productIdentifier) {
  const product = findProduct(productIdentifier);
  if (!product) return;

  const idx = wishlist.indexOf(product.id);
  const nameIdx = wishlist.indexOf(product.name);

  if (idx === -1 && nameIdx === -1) {
    wishlist.push(product.id);
    showToast(`${product.name} saved to Wishlist`);
  } else {
    if (idx !== -1) wishlist.splice(idx, 1);
    if (nameIdx !== -1) wishlist.splice(nameIdx, 1);
    showToast(`${product.name} removed from Wishlist`);
  }

  persistLocalState();
  renderCatalog();
  updateWishlist();

  try {
    const res = await apiRequest('/api/wishlist/toggle', {
      method: 'POST',
      body: JSON.stringify({ productId: product.id }),
    });
    if (Array.isArray(res.wishlist)) {
      wishlist = res.wishlist;
      updateWishlist();
      renderCatalog();
    }
  } catch {
    // Keep local wishlist state
  }
}

function updateWishlist() {
  updateNavigationBadges();
  const listEl = $('wishlistItems');
  const emptyState = $('emptyWishlistState');
  if (!listEl) return;

  listEl.textContent = '';

  const products = wishlist.map((id) => findProduct(id)).filter(Boolean);

  if (emptyState) {
    emptyState.classList.toggle('hidden', products.length > 0);
  }

  products.forEach((product) => {
    const li = document.createElement('li');
    li.className = 'wishlist-item-card';

    const info = document.createElement('div');
    info.className = 'wishlist-item-info';

    const img = document.createElement('img');
    img.src = product.image;
    img.alt = product.name;

    const textWrap = document.createElement('div');
    const title = document.createElement('h4');
    title.textContent = product.name;
    const price = document.createElement('p');
    price.className = 'small tabular-nums';
    price.textContent = `${product.brand} · ${formatINR(product.price)} (MRP ${formatINR(product.mrp)})`;

    textWrap.appendChild(title);
    textWrap.appendChild(price);
    info.appendChild(img);
    info.appendChild(textWrap);

    const actions = document.createElement('div');
    actions.className = 'wishlist-item-actions';

    const moveBtn = document.createElement('button');
    moveBtn.type = 'button';
    moveBtn.className = 'btn btn-primary btn-sm';
    moveBtn.textContent = 'Move to Cart';
    moveBtn.onclick = () => moveToCart(product.id);

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'btn btn-outline btn-sm';
    removeBtn.textContent = 'Remove';
    removeBtn.onclick = () => addToWishlist(product.id);

    actions.appendChild(moveBtn);
    actions.appendChild(removeBtn);

    li.appendChild(info);
    li.appendChild(actions);
    listEl.appendChild(li);
  });
}

function moveToCart(productIdentifier) {
  const product = findProduct(productIdentifier);
  if (!product) return;

  const idx = wishlist.indexOf(product.id);
  if (idx !== -1) wishlist.splice(idx, 1);
  const nameIdx = wishlist.indexOf(product.name);
  if (nameIdx !== -1) wishlist.splice(nameIdx, 1);

  addToCart(product.id);
  updateWishlist();
}

// ==========================================================================
// 7. DEMO CHECKOUT & ORDER TRACKING
// ==========================================================================
async function checkout() {
  if (cart.length === 0) {
    showToast('Your shopping cart is empty!');
    return;
  }

  const customerName = ($('custName')?.value || '').trim();
  const customerPhone = ($('custPhone')?.value || '').trim();
  const customerAddress = ($('custAddress')?.value || '').trim();
  const paymentMethod = $('payment')?.value || 'Cash on Delivery';
  const voucherCode = ($('voucher')?.value || '').trim().toUpperCase();

  if (!customerName || !customerPhone || !customerAddress) {
    showToast('Please fill in Full Name, Mobile Number, and Delivery Address.');
    return;
  }

  let createdOrder = null;

  try {
    const res = await apiRequest('/api/orders', {
      method: 'POST',
      body: JSON.stringify({
        customerName,
        customerPhone,
        customerAddress,
        paymentMethod,
        voucherCode,
      }),
    });
    createdOrder = res.order;
  } catch {
    // Fallback local order creation
    let mrpTotal = 0;
    let subtotal = 0;
    const orderItems = [];

    cart.forEach((entry) => {
      const id = typeof entry === 'string' ? entry : entry.productId;
      const qty = typeof entry === 'string' ? 1 : Number(entry.quantity) || 1;
      const p = findProduct(id);
      if (p) {
        mrpTotal += p.mrp * qty;
        subtotal += p.price * qty;
        orderItems.push({
          productId: p.id,
          name: p.name,
          brand: p.brand,
          price: p.price,
          mrp: p.mrp,
          quantity: qty,
        });
      }
    });

    const voucherDiscount = voucherCode === 'SHOP50' ? Math.round(subtotal * 0.5) : 0;
    const cashback = 50;
    const finalAmount = Math.max(0, subtotal - voucherDiscount - cashback);

    createdOrder = {
      orderId: 'SWM-' + Math.floor(100000 + Math.random() * 900000),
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
      createdAt: new Date().toISOString(),
    };
  }

  if (createdOrder) {
    ordersList.unshift(createdOrder);
  }

  // Play order success sound safely
  const audio = $('successSound');
  if (audio && typeof audio.play === 'function') {
    audio.play().catch(() => {});
  }

  // Clear cart
  cart = [];
  persistLocalState();
  renderCatalog();
  updateCartUI();
  renderOrdersUI();
  renderAdminDashboard();

  if ($('feedbackMsg')) {
    $('feedbackMsg').textContent = 'Tap stars above to rate your shopping experience';
  }

  showToast(`Demo Order ${createdOrder.orderId} confirmed!`);
  openTab('orders');
}

function renderOrdersUI() {
  const statusContainer = $('orderStatus');
  const historySection = $('orderHistorySection');
  const historyList = $('orderHistoryList');
  if (!statusContainer) return;

  if (ordersList.length === 0) {
    statusContainer.textContent = 'No orders yet. Place a demo order from your cart to see live order tracking.';
    if (historySection) historySection.classList.add('hidden');
    return;
  }

  const latest = ordersList[0];
  statusContainer.textContent = '';

  const title = document.createElement('p');
  title.style.fontWeight = '700';
  title.style.fontSize = '1.05rem';
  title.textContent = `Order Confirmed · #${latest.orderId} (Demo Order)`;

  const recipient = document.createElement('p');
  recipient.className = 'small';
  recipient.textContent = `Recipient: ${latest.customerName} · Phone: ${latest.customerPhone} · Address: ${latest.customerAddress}`;

  const stepsGrid = document.createElement('div');
  stepsGrid.className = 'tracking-steps';
  ['1. Order Confirmed', '2. Packed at Warehouse', '3. Shipped in Transit', '4. Out for Delivery'].forEach((label) => {
    const step = document.createElement('div');
    step.className = 'tracking-step completed';
    step.textContent = label;
    stepsGrid.appendChild(step);
  });

  const summary = document.createElement('p');
  summary.className = 'tabular-nums';
  summary.textContent = `Items: ${latest.items?.length || 1} · MRP: ${formatINR(latest.mrpTotal)} · Cashback: ${formatINR(latest.cashback)} · Payment: ${latest.paymentMethod} · Final Paid: ${formatINR(latest.finalAmount)}`;

  const rec = document.createElement('p');
  rec.className = 'small';
  rec.style.marginTop = '8px';
  rec.textContent = 'Recommended Next: Smart Watch · Wireless Earbuds · Fashion T-Shirt';

  statusContainer.appendChild(title);
  statusContainer.appendChild(recipient);
  statusContainer.appendChild(stepsGrid);
  statusContainer.appendChild(summary);
  statusContainer.appendChild(rec);

  if (historySection && historyList) {
    historySection.classList.toggle('hidden', ordersList.length <= 1);
    historyList.textContent = '';
    ordersList.slice(1).forEach((ord) => {
      const card = document.createElement('div');
      card.className = 'surface-card';
      const h = document.createElement('h4');
      h.textContent = `Order #${ord.orderId} — ${formatINR(ord.finalAmount)} (${ord.paymentMethod})`;
      const p = document.createElement('p');
      p.className = 'small';
      p.textContent = `Delivered to ${ord.customerName}, ${ord.customerAddress}`;
      card.appendChild(h);
      card.appendChild(p);
      historyList.appendChild(card);
    });
  }
}

async function giveStar(n) {
  const stars = Math.max(1, Math.min(5, Number(n) || 5));
  if ($('feedbackMsg')) {
    $('feedbackMsg').textContent = `Thank you for giving a ${stars} ★ rating!`;
  }
  showToast(`Thank you for your ${stars}-star rating!`);

  if (ordersList[0]) {
    try {
      await apiRequest(`/api/orders/${ordersList[0].orderId}/rate`, {
        method: 'POST',
        body: JSON.stringify({ rating: stars }),
      });
    } catch {
      // Ignore offline error
    }
  }
}

// ==========================================================================
// 8. CUSTOMER SUPPORT CHAT
// ==========================================================================
function renderSupportMessages() {
  const chatBox = $('chatBox');
  if (!chatBox) return;
  chatBox.textContent = '';

  if (supportMessages.length === 0) {
    supportMessages.push({
      sender: 'support',
      text: 'Welcome to ShopWithMe Support! Ask us about orders, voucher SHOP50, or seller tools.',
    });
  }

  supportMessages.forEach((m) => {
    const bubble = document.createElement('p');
    bubble.className = 'chat-bubble ' + (m.sender === 'user' ? 'user' : 'support');
    bubble.textContent = (m.sender === 'user' ? 'You: ' : 'Support: ') + m.text;
    chatBox.appendChild(bubble);
  });

  chatBox.scrollTop = chatBox.scrollHeight;
}

async function sendMsg() {
  const msgInput = $('msg');
  const text = (msgInput?.value || '').trim();
  if (!text) return;

  msgInput.value = '';
  supportMessages.push({ sender: 'user', text });
  renderSupportMessages();

  try {
    const res = await apiRequest('/api/support/messages', {
      method: 'POST',
      body: JSON.stringify({ text }),
    });
    if (Array.isArray(res.messages)) {
      supportMessages = res.messages;
      renderSupportMessages();
    }
  } catch {
    setTimeout(() => {
      supportMessages.push({
        sender: 'support',
        text: 'Your order is protected by ShopWithMe Buyer Assurance and will be dispatched promptly.',
      });
      renderSupportMessages();
    }, 450);
  }
}

function sendQuickSupport(questionText) {
  if ($('msg')) {
    $('msg').value = questionText;
    sendMsg();
  }
}

// ==========================================================================
// 9. SELLER UPLOAD & ADMIN DASHBOARD CRUD
// ==========================================================================
async function uploadProduct() {
  const name = ($('newProductName')?.value || '').trim();
  const brand = ($('newProductBrand')?.value || 'Seller Brand').trim();
  const price = Math.max(1, Number($('newProductPrice')?.value) || 999);
  const mrp = Math.round(price * 1.3);
  const category = $('newProductCategory')?.value || 'watch';

  if (!name) {
    showToast('Please enter a product name.');
    $('newProductName')?.focus();
    return;
  }

  await createOrUpdateCatalogProduct({
    name,
    brand,
    category,
    price,
    mrp,
    stock: 25,
    image: '/img/Screenshot_2025_1128_194841.png',
    description: `Curated ${name} by ${brand} with verified quality assurance.`,
  });

  if ($('newProductName')) $('newProductName').value = '';
  if ($('newProductBrand')) $('newProductBrand').value = '';
  if ($('newProductPrice')) $('newProductPrice').value = '';
}

async function submitAdminProductForm() {
  const editId = ($('adminEditProductId')?.value || '').trim();
  const name = ($('adminProdName')?.value || '').trim();
  const brand = ($('adminProdBrand')?.value || '').trim();
  const category = $('adminProdCategory')?.value || 'accessories';
  const price = Math.max(1, Number($('adminProdPrice')?.value) || 999);
  const mrp = Math.max(price, Number($('adminProdMrp')?.value) || price);
  const stock = Math.max(0, Number($('adminProdStock')?.value ?? 20));
  const image = $('adminProdImage')?.value || '/img/Screenshot_2025_1128_194841.png';
  const description = ($('adminProdDesc')?.value || '').trim();

  if (!name || !brand) {
    showToast('Please provide both product title and brand.');
    return;
  }

  await createOrUpdateCatalogProduct(
    { name, brand, category, price, mrp, stock, image, description },
    editId || null
  );
  resetAdminForm();
}

async function createOrUpdateCatalogProduct(payload, editId = null) {
  try {
    if (editId) {
      const res = await apiRequest(`/api/products/${editId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      if (Array.isArray(res.products)) catalogProducts = res.products;
      showToast(`Updated "${payload.name}"`);
    } else {
      const res = await apiRequest('/api/products', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (Array.isArray(res.products)) catalogProducts = res.products;
      showToast(`Added "${payload.name}" to catalog`);
    }
  } catch {
    // Local fallback if user hasn't switched to Admin session yet
    if (editId) {
      const idx = catalogProducts.findIndex((p) => p.id === editId);
      if (idx !== -1) {
        catalogProducts[idx] = { ...catalogProducts[idx], ...payload };
      }
      showToast(`Updated "${payload.name}" in catalog`);
    } else {
      const newProd = {
        id: 'prod_' + Date.now(),
        rating: 4.3,
        reviewsCount: 14,
        ...payload,
      };
      catalogProducts.unshift(newProd);
      showToast(`Added "${payload.name}" to catalog`);
    }
  }

  syncProductDataMap();
  renderCatalog();
  renderAdminDashboard();
}

function populateAdminEditForm(productId) {
  const product = findProduct(productId);
  if (!product) return;

  if ($('adminEditProductId')) $('adminEditProductId').value = product.id;
  if ($('adminProdName')) $('adminProdName').value = product.name;
  if ($('adminProdBrand')) $('adminProdBrand').value = product.brand;
  if ($('adminProdCategory')) $('adminProdCategory').value = product.category;
  if ($('adminProdPrice')) $('adminProdPrice').value = String(product.price);
  if ($('adminProdMrp')) $('adminProdMrp').value = String(product.mrp);
  if ($('adminProdStock')) $('adminProdStock').value = String(product.stock ?? 25);
  if ($('adminProdImage')) $('adminProdImage').value = product.image;
  if ($('adminProdDesc')) $('adminProdDesc').value = product.description || '';

  if ($('adminFormHeading')) $('adminFormHeading').textContent = `Edit Product: ${product.name}`;
  if ($('adminSubmitBtn')) $('adminSubmitBtn').textContent = 'Update Product';
  $('adminCancelEditBtn')?.classList.remove('hidden');
  $('adminProdName')?.focus();
}

function resetAdminForm() {
  if ($('adminEditProductId')) $('adminEditProductId').value = '';
  $('adminProductForm')?.reset();
  if ($('adminFormHeading')) $('adminFormHeading').textContent = 'Add New Product';
  if ($('adminSubmitBtn')) $('adminSubmitBtn').textContent = 'Save Product';
  $('adminCancelEditBtn')?.classList.add('hidden');
}

async function deleteCatalogProduct(productId) {
  const product = findProduct(productId);
  if (!product) return;

  try {
    const res = await apiRequest(`/api/products/${product.id}`, {
      method: 'DELETE',
    });
    if (Array.isArray(res.products)) catalogProducts = res.products;
  } catch {
    catalogProducts = catalogProducts.filter((p) => p.id !== product.id);
  }

  syncProductDataMap();
  renderCatalog();
  renderAdminDashboard();
  showToast(`Deleted "${product.name}" from inventory`);
}

function renderAdminDashboard() {
  const totalProducts = catalogProducts.length;
  const totalStock = catalogProducts.reduce((sum, p) => sum + (Number(p.stock) || 0), 0);
  const totalOrders = ordersList.length;
  const totalRevenue = ordersList.reduce((sum, o) => sum + (Number(o.finalAmount) || 0), 0);

  if ($('statTotalProducts')) $('statTotalProducts').textContent = String(totalProducts);
  if ($('statTotalStock')) $('statTotalStock').textContent = String(totalStock);
  if ($('statTotalOrders')) $('statTotalOrders').textContent = String(totalOrders);
  if ($('statTotalRevenue')) $('statTotalRevenue').textContent = formatINR(totalRevenue);

  const tbody = $('adminInventoryTableBody');
  if (!tbody) return;
  tbody.textContent = '';

  catalogProducts.forEach((product) => {
    const tr = document.createElement('tr');

    const prodTd = document.createElement('td');
    const prodCell = document.createElement('div');
    prodCell.className = 'table-prod-cell';
    const img = document.createElement('img');
    img.src = product.image;
    img.alt = product.name;
    const infoDiv = document.createElement('div');
    const nameStrong = document.createElement('strong');
    nameStrong.textContent = product.name;
    const brandSub = document.createElement('p');
    brandSub.className = 'small';
    brandSub.textContent = product.brand;
    infoDiv.appendChild(nameStrong);
    infoDiv.appendChild(brandSub);
    prodCell.appendChild(img);
    prodCell.appendChild(infoDiv);
    prodTd.appendChild(prodCell);

    const catTd = document.createElement('td');
    catTd.textContent = getCategoryLabel(product.category);

    const priceTd = document.createElement('td');
    priceTd.className = 'tabular-nums';
    priceTd.textContent = `${formatINR(product.price)} / ${formatINR(product.mrp)}`;

    const stockTd = document.createElement('td');
    stockTd.className = 'tabular-nums';
    stockTd.textContent = `${product.stock ?? 0} units`;

    const actionsTd = document.createElement('td');
    const actionWrap = document.createElement('div');
    actionWrap.className = 'table-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn-outline btn-sm';
    editBtn.textContent = 'Edit';
    editBtn.onclick = () => populateAdminEditForm(product.id);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-danger btn-sm';
    delBtn.textContent = 'Delete';
    delBtn.onclick = () => deleteCatalogProduct(product.id);

    actionWrap.appendChild(editBtn);
    actionWrap.appendChild(delBtn);
    actionsTd.appendChild(actionWrap);

    tr.appendChild(prodTd);
    tr.appendChild(catTd);
    tr.appendChild(priceTd);
    tr.appendChild(stockTd);
    tr.appendChild(actionsTd);
    tbody.appendChild(tr);
  });
}

// ==========================================================================
// 10. LIGHT / DARK THEME TOGGLE
// ==========================================================================
function toggleDark() {
  const htmlEl = document.documentElement;
  const mob = $('mobile');
  const isCurrentlyDark = htmlEl.getAttribute('data-theme') === 'dark' || mob?.classList.contains('dark');
  const nextTheme = isCurrentlyDark ? 'light' : 'dark';

  htmlEl.setAttribute('data-theme', nextTheme);
  if (mob) {
    mob.classList.toggle('dark', nextTheme === 'dark');
  }
  try {
    localStorage.setItem('swm_theme', nextTheme);
  } catch {
    // ignore storage errors
  }
}

// Initialize on DOMContentLoaded
document.addEventListener('DOMContentLoaded', initApp);
