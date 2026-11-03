(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const { formatINR } = window.ShopUtils;
  const { filterAndSort, discountPercent, CATEGORY_LABELS, CATEGORY_ICONS } = window.ShopCatalog;
  const PAGE_SIZE = 16;
  const { buildPriceTimeline } = window.ShopPriceHistory;
  const tabs = new Set(['home', 'productDetails', 'wishlist', 'cart', 'orders', 'chat', 'profile']);
  const state = { user: null, csrf: '', products: [], cart: [], summary: null, orders: [], wishlist: new Set(), category: 'all', selectedProductId: null, visibleLimit: PAGE_SIZE, filteredCount: 0, priceHistory: null, checkoutToken: null };

  function node(tag, className = '', text) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text !== undefined) n.textContent = String(text);
    return n;
  }
  function btn(label, onClick, className = '') {
    const b = node('button', className, label);
    b.type = 'button';
    b.addEventListener('click', () => Promise.resolve(onClick()).catch(showError));
    return b;
  }
  function showError(e) {
    window.alert(e?.message || 'Something went wrong. Please retry.');
  }
  async function api(path, options = {}) {
    const { body, method = 'GET' } = options;
    const response = await fetch('/api' + path, {
      method, credentials: 'same-origin',
      headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(method !== 'GET' ? { 'X-CSRF-Token': state.csrf } : {}) },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {})
    });
    const json = await response.json();
    if (!response.ok) throw Error(json.error || ('Request failed: ' + response.status));
    return json;
  }
  function wishlistKey() { return 'shopwithme.wishlist.' + state.user.id; }
  function loadWishlist() {
    let values = [];
    try { values = JSON.parse(localStorage.getItem(wishlistKey()) || '[]'); } catch (_) { /* reset invalid storage */ }
    state.wishlist = new Set(Array.isArray(values) ? values.filter(v => typeof v === 'string').slice(0, 200) : []);
  }
  function saveWishlist() {
    try { localStorage.setItem(wishlistKey(), JSON.stringify([...state.wishlist])); } catch (_) { /* private browsing */ }
  }
  function openBuyerLogin() {
    if (state.user) return openTab('profile');
    $('login').hidden = false;
    $('authError').textContent = '';
    $('email').focus();
  }
  function closeBuyerLogin() {
    $('login').hidden = true;
    $('authError').textContent = '';
  }
  function signedIn() {
    if (state.user?.role !== 'buyer') {
      window.location.assign('/admin');
      return;
    }
    closeBuyerLogin();
    $('workspace').hidden = false;
    $('headerTools').hidden = false;
    $('headerAccountButton').textContent = '👤 My account';
    $('headerAccountButton').setAttribute('aria-label', 'Open buyer profile');
    $('profileName').textContent = 'Name: ' + state.user.name;
    $('profileRole').textContent = 'Buyer · ' + state.user.email;
    loadWishlist();
    if (!$('deliverName').value) $('deliverName').value = state.user.name;
    renderCounts();
    openTab('home');
  }
  function signedOut() {
    state.user = null; state.cart = []; state.orders = []; state.summary = null; state.wishlist.clear(); state.checkoutToken = null;
    $('workspace').hidden = false;
    $('headerTools').hidden = false;
    $('headerAccountButton').textContent = '👤 Sign in';
    $('headerAccountButton').setAttribute('aria-label', 'Sign in to buyer account');
    state.selectedProductId = null;
    state.priceHistory = null;
    resetCatalogFilters();
    closeMobileMore();
    closeBuyerLogin();
    $('password').value = '';
    renderCounts();
    openTab('home');
  }
  function authMode() {
    const register = $('authMode').value === 'register';
    $('registerNameRow').hidden = !register;
    $('username').required = register;
    $('password').autocomplete = register ? 'new-password' : 'current-password';
    $('authSubmit').textContent = register ? 'Create buyer account' : 'Sign in';
    $('authError').textContent = '';
  }
  async function submitAuth(event) {
    event.preventDefault();
    const mode = $('authMode').value;
    const body = { email: $('email').value.trim(), password: $('password').value };
    if (mode === 'register') body.name = $('username').value.trim();
    $('authSubmit').disabled = true;
    try {
      const result = await api('/auth/' + (mode === 'register' ? 'register' : 'login'), { method: 'POST', body });
      state.user = result.user; state.csrf = result.csrfToken;
      $('password').value = '';
      if (state.user.role !== 'buyer') { window.location.assign('/admin'); return; }
      signedIn();
      await refreshAll();
    } catch (err) { $('authError').textContent = err.message; }
    finally { $('authSubmit').disabled = false; }
  }
  async function signOut() {
    await api('/auth/logout', { method: 'POST' });
    signedOut();
    const r = await api('/auth/csrf');
    state.csrf = r.csrfToken;
    await refreshPublicCatalog();
  }
  async function refreshAll() {
    showSkeleton(true);
    try {
      const result = await api('/products');
      state.products = result.products;
      state.wishlist = new Set([...state.wishlist].filter(id => state.products.some(p => p.id === id)));
      saveWishlist();
      await Promise.all([refreshCart(), refreshOrders(), refreshGatewayConfig()]);
      renderProducts();
      renderWishlist();
      // Buyer portal never fetches administrator data.
    } finally { showSkeleton(false); }
  }
  async function refreshPublicCatalog() {
    showSkeleton(true);
    try {
      state.products = (await api('/products')).products || [];
      renderProducts();
    } finally { showSkeleton(false); }
  }
  function closeMobileMore() {
    $('mobileMoreMenu').hidden = true;
    $('mobileMoreToggle').setAttribute('aria-expanded', 'false');
  }
  function toggleMobileMore() {
    const willOpen = $('mobileMoreMenu').hidden;
    $('mobileMoreMenu').hidden = !willOpen;
    $('mobileMoreToggle').setAttribute('aria-expanded', String(willOpen));
  }
  function openTab(id) {
    if (!tabs.has(id)) return;
    if (!state.user && !['home', 'productDetails'].includes(id)) return openBuyerLogin();
    document.querySelectorAll('.tab').forEach(tab => tab.classList.toggle('active', tab.id === id));
    document.querySelectorAll('.nav-button').forEach(link => {
      const selected = link.dataset.tab === (id === 'productDetails' ? 'home' : id);
      link.classList.toggle('active', selected);
      if (selected) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
    });
    closeMobileMore();
    $('mobileMoreToggle').classList.toggle('active', ['chat', 'profile'].includes(id));
    if (id === 'cart') renderCart();
    if (id === 'orders') renderOrders();
    if (id === 'wishlist') renderWishlist();
    window.scrollTo(0, 0);
  }
  function renderCounts() {
    $('wishCount').textContent = String(state.wishlist.size);
    $('cartCount').textContent = String(state.cart.reduce((sum, i) => sum + i.quantity, 0));
  }
  function showSkeleton(loading) {
    $('productLoading').hidden = !loading;
    $('productGrid').hidden = loading;
    $('productGrid').setAttribute('aria-busy', String(loading));
    $('loadMoreProducts').hidden = loading || state.filteredCount <= state.visibleLimit;
    if (loading) {
      $('searchEmpty').hidden = true;
      $('resultsCount').textContent = 'Loading products…';
    }
  }
  function catalogOptions() {
    return {
      query: $('searchBox').value,
      category: state.category,
      priceRange: $('priceFilter').value,
      inStockOnly: $('stockOnly').checked,
      sortBy: $('sortSelect').value
    };
  }
  function resetCatalogFilters() {
    state.category = 'all';
    state.visibleLimit = PAGE_SIZE;
    $('searchBox').value = '';
    $('headerSearch').value = '';
    $('priceFilter').value = 'all';
    $('sortSelect').value = 'featured';
    $('stockOnly').checked = false;
    updateCategoryChips();
  }
  function setupCategoryControls() {
    const box = $('categoryFilters');
    box.replaceChildren();
    for (const [id, label] of Object.entries(CATEGORY_LABELS)) {
      const chip = node('button', 'category-chip' + (id === 'all' ? ' active' : ''), (CATEGORY_ICONS[id] || '✦') + ' ' + (id === 'all' ? 'All' : label));
      chip.type = 'button';
      chip.dataset.category = id;
      chip.setAttribute('aria-pressed', String(id === 'all'));
      box.appendChild(chip);
    }
  }
  function makePlaceholder(category) {
    const box = node('div', 'product-placeholder');
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', (CATEGORY_LABELS[category] || 'Product') + ' illustration placeholder');
    box.append(node('span', 'placeholder-icon', CATEGORY_ICONS[category] || '🛍️'));
    box.append(node('small', 'placeholder-label', CATEGORY_LABELS[category] || 'Product'));
    return box;
  }
  function updateCategoryChips() {
    $('categoryFilters').querySelectorAll('[data-category]').forEach(chip => {
      const selected = chip.dataset.category === state.category;
      chip.classList.toggle('active', selected);
      chip.setAttribute('aria-pressed', String(selected));
    });
  }
  function makeProductCard(p) {
    const card = node('article', 'product-card'), media = node('div', 'product-image');
    if (p.image) {
      const img = node('img'); img.src = '/' + p.image; img.alt = p.name;
      img.loading = 'lazy'; img.decoding = 'async'; media.appendChild(img);
    } else media.appendChild(makePlaceholder(p.category));
    const body = node('div', 'product-body');
    body.append(node('p', 'muted', p.brand + ' · ' + (CATEGORY_LABELS[p.category] || 'Other')));
    body.appendChild(node('h3', '', p.name));
    const price = node('p', 'price', formatINR(p.price) + ' ');
    price.appendChild(node('span', 'mrp', formatINR(p.mrp)));
    body.appendChild(price);
    body.appendChild(node('p', 'off', discountPercent(p) + '% off MRP'));
    body.appendChild(node('p', p.stock === 0 ? 'stock-out' : p.stock <= 5 ? 'stock-low' : 'helper',
      p.stock === 0 ? 'Out of stock' : p.stock <= 5 ? 'Only ' + p.stock + ' left' : 'In stock · ' + p.stock + ' available'));
    const details = btn('View details →', () => openProduct(p.id), 'product-view');
    details.setAttribute('aria-label', 'View details for ' + p.name);
    body.appendChild(details);
    const actions = node('div', 'product-actions');
    const add = btn('Add to cart', () => addToCart(p.id), 'btn-primary');
    add.disabled = p.stock < 1;
    actions.appendChild(add);
    const wish = btn(state.wishlist.has(p.id) ? '♥' : '♡', () => toggleWishlist(p.id), 'wishlist-action');
    wish.setAttribute('aria-pressed', String(state.wishlist.has(p.id)));
    wish.setAttribute('aria-label', (state.wishlist.has(p.id) ? 'Remove from wishlist: ' : 'Add to wishlist: ') + p.name);
    actions.appendChild(wish);
    body.appendChild(actions);
    card.append(media, body);
    return card;
  }
  function renderProducts() {
    const grid = $('productGrid');
    grid.replaceChildren();
    const visible = filterAndSort(state.products, catalogOptions());
    const page = visible.slice(0, state.visibleLimit);
    const total = state.products.length;
    state.filteredCount = visible.length;
    $('resultsCount').textContent = 'Showing ' + page.length + ' of ' + visible.length +
      (visible.length === total ? ' products' : ' matching products (' + total + ' total)');
    $('searchEmpty').hidden = visible.length > 0;
    $('loadMoreProducts').hidden = $('productGrid').hidden || page.length >= visible.length;
    const fragment = document.createDocumentFragment();
    page.forEach(p => fragment.appendChild(makeProductCard(p)));
    grid.appendChild(fragment);
  }
  function openProduct(id) {
    if (!state.products.some(p => p.id === id)) return;
    state.selectedProductId = id;
    state.priceHistory = null;
    $('priceHistoryChart').hidden = true;
    $('priceHistoryTable').hidden = true;
    $('priceHistoryStatus').textContent = 'Loading recorded prices…';
    renderProductDetails();
    openTab('productDetails');
    loadProductPriceHistory(id).catch(error => {
      if (state.selectedProductId === id) {
        $('priceHistoryStatus').textContent = 'Could not load price history. ' + error.message;
      }
    });
  }
  function renderProductDetails() {
    const p = state.products.find(item => item.id === state.selectedProductId);
    if (!p) { openTab('home'); return; }
    $('detailBreadcrumbName').textContent = p.name;
    $('detailCategory').textContent = CATEGORY_LABELS[p.category] || 'COLLECTION';
    $('detailTitle').textContent = p.name;
    $('detailBrand').textContent = 'By ' + p.brand;
    $('detailPrice').textContent = formatINR(p.price);
    $('detailMrp').textContent = formatINR(p.mrp);
    $('detailDiscount').textContent = discountPercent(p) + '% OFF';
    $('detailStock').textContent = p.stock > 0 ? p.stock + ' in stock' : 'Currently out of stock';
    $('detailStock').classList.toggle('sold-out', p.stock < 1);
    $('detailDescription').textContent = p.description || 'Discover the ' + p.name + ' from ' + p.brand + '. Explore our product range and save your favorites.';
    const credited = typeof p.sourceUrl === 'string' && /^https:\/\/world\.openfoodfacts\.org\/product\/[0-9]{8,14}$/.test(p.sourceUrl);
    $('detailSourceCredit').hidden = !credited;
    if (credited) {
      $('detailSourceLink').href = p.sourceUrl;
      $('detailSourceLicense').textContent = p.imageCredit ?
        ' · Photograph: ' + p.imageCredit + ' (' + (p.imageLicense || 'CC BY-SA 4.0') + ')' :
        ' · Product source details';
    }

    const image = $('detailImage');
    image.hidden = !p.image;
    $('detailPlaceholder').hidden = Boolean(p.image);
    $('detailPlaceholder').textContent = CATEGORY_ICONS[p.category] || '🛍️';
    $('detailPlaceholder').setAttribute('aria-label', (CATEGORY_LABELS[p.category] || 'Product') + ' placeholder');
    if (p.image) { image.src = '/' + p.image; image.alt = p.name; }
    else { image.removeAttribute('src'); image.alt = ''; }
    $('detailAdd').disabled = p.stock < 1;
    $('detailWishlist').textContent = state.wishlist.has(p.id) ? '♥ Saved to wishlist' : '♡ Save to wishlist';
    $('detailWishlist').setAttribute('aria-pressed', String(state.wishlist.has(p.id)));
    const related = $('relatedProducts');
    related.replaceChildren();
    const suggestions = state.products.filter(item => item.id !== p.id && item.category === p.category);
    if (suggestions.length < 4) suggestions.push(...state.products.filter(item => item.id !== p.id && item.category !== p.category).slice(0, 4 - suggestions.length));
    suggestions.slice(0, 4).forEach(item => related.appendChild(makeProductCard(item)));
  }

  async function loadProductPriceHistory(id) {
    const result = await api('/products/' + encodeURIComponent(id) + '/price-history');
    if (state.selectedProductId !== id) return;
    state.priceHistory = result.changes || [];
    renderPriceHistory();
  }
  function priceSvgNode(tag, attributes = {}, content) {
    const item = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attributes)) item.setAttribute(key, String(value));
    if (content !== undefined) item.textContent = String(content);
    return item;
  }
  function drawPriceHistoryGraph(points) {
    const chart = $('priceHistoryChart');
    chart.replaceChildren();
    const width = 720, height = 260;
    const left = 73, right = 18, top = 24, bottom = 52;
    const chartWidth = width - left - right, chartHeight = height - top - bottom;
    const prices = points.map(p => p.price);
    const min = Math.min(...prices), max = Math.max(...prices);
    const pad = Math.max(5, (max - min) * .18, min * .015);
    const low = Math.max(0, min - pad), high = max + pad;
    const yAt = value => top + ((high - value) / (high - low)) * chartHeight;
    const xAt = index => left + (points.length === 1 ? chartWidth / 2 : index / (points.length - 1) * chartWidth);
    const svg = priceSvgNode('svg', {
      viewBox: '0 0 ' + width + ' ' + height,
      role: 'img',
      'aria-labelledby': 'historyGraphTitle',
      preserveAspectRatio: 'xMidYMid meet'
    });
    svg.appendChild(priceSvgNode('title', { id: 'historyGraphTitle' }, 'Daily recorded product price in Indian rupees, IST'));
    for (let i = 0; i <= 3; i++) {
      const value = low + (high - low) * i / 3;
      const y = yAt(value);
      svg.appendChild(priceSvgNode('line', { x1: left, x2: width - right, y1: y, y2: y, class: 'history-grid-line' }));
      svg.appendChild(priceSvgNode('text', { x: left - 9, y: y + 4, class: 'history-axis-text', 'text-anchor': 'end' }, formatINR(Math.round(value))));
    }
    const plotPoints = points.map((point, index) => xAt(index) + ',' + yAt(point.price)).join(' ');
    if (points.length > 1) {
      svg.appendChild(priceSvgNode('polyline', { points: plotPoints, class: 'history-price-line' }));
    }
    const tickEvery = Math.max(1, Math.ceil(points.length / 6));
    points.forEach((point, index) => {
      const x = xAt(index), y = yAt(point.price);
      const circle = priceSvgNode('circle', { cx: x, cy: y, r: points.length > 16 && index !== points.length - 1 ? 2.8 : 4, class: 'history-price-dot' });
      circle.appendChild(priceSvgNode('title', {}, point.day + ': ' + formatINR(point.price)));
      svg.appendChild(circle);
      if (index % tickEvery === 0 || index === points.length - 1) {
        const date = new Date(point.day + 'T00:00:00Z');
        const label = new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', day: 'numeric', month: 'short' }).format(date);
        svg.appendChild(priceSvgNode('text', {
          x, y: height - 20, class: 'history-axis-text', 'text-anchor': 'middle'
        }, label));
      }
    });
    chart.appendChild(svg);
    chart.hidden = false;
  }
  function renderPriceHistory() {
    if (!state.priceHistory) return;
    const period = Number($('priceHistoryRange').value);
    const data = buildPriceTimeline(state.priceHistory, new Date(), period);
    const chart = $('priceHistoryChart'), table = $('priceHistoryTable');
    chart.hidden = true; table.hidden = true;
    chart.replaceChildren();
    const rows = $('priceHistoryChanges'); rows.replaceChildren();
    if (!data.points.length) {
      $('priceHistoryStatus').textContent = 'No recorded price history yet. Graph will appear after an administrator makes a genuine price change. Earlier prices are not guessed.';
      return;
    }
    drawPriceHistoryGraph(data.points);
    $('priceHistoryStatus').textContent = 'Daily closing price based on recorded changes. Unchanged days carry forward the last known price; no data before tracking began.';
    if (!data.changes.length) return;
    for (const change of data.changes) {
      const tr = node('tr');
      const date = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }).format(new Date(change.changedAt));
      const priceDiff = (change.difference > 0 ? '+' : '−') + formatINR(Math.abs(change.difference));
      for (const value of [date, formatINR(change.oldPrice), formatINR(change.newPrice)]) {
        tr.appendChild(node('td', '', value));
      }
      const indicator = node('td', change.direction === 'up' ? 'history-rise' : 'history-fall', (change.direction === 'up' ? '↑ ' : '↓ ') + priceDiff);
      tr.appendChild(indicator);
      rows.appendChild(tr);
    }
    table.hidden = false;
  }
  function toggleWishlist(id) {
    if (!state.user) return openBuyerLogin();
    if (state.wishlist.has(id)) state.wishlist.delete(id); else state.wishlist.add(id);
    saveWishlist(); renderWishlist(); renderProducts(); renderCounts();
    if (state.selectedProductId === id) renderProductDetails();
  }
  function renderWishlist() {
    const box = $('wishlistItems'); box.replaceChildren();
    if (!state.wishlist.size) return box.appendChild(node('p', 'empty-state', 'Nothing saved yet. Tap ♡ on a product.'));
    for (const id of state.wishlist) {
      const p = state.products.find(item => item.id === id);
      if (!p) continue;
      const row = node('div', 'list-item'), info = node('div'), actions = node('div', 'item-actions');
      info.append(node('strong', '', p.name), node('p', 'muted', formatINR(p.price)));
      const move = btn('Move to cart', async () => {
        await addToCart(id);
        state.wishlist.delete(id); saveWishlist(); renderWishlist(); renderProducts(); renderCounts();
      }, 'btn-primary');
      move.disabled = p.stock < 1;
      actions.append(move, btn('Remove', () => toggleWishlist(id)));
      row.append(info, actions); box.appendChild(row);
    }
  }
  async function refreshCart() {
    const data = await api('/cart?coupon=' + encodeURIComponent($('voucher').value.trim()));
    state.cart = data.items; state.summary = data.summary;
    renderCart(); renderCounts();
  }
  async function setQuantity(id, quantity) {
    if (quantity < 1) await api('/cart/' + encodeURIComponent(id), { method: 'DELETE' });
    else await api('/cart/' + encodeURIComponent(id), { method: 'PUT', body: { quantity } });
    await refreshCart();
  }
  async function addToCart(id) {
    if (!state.user) return openBuyerLogin();
    const item = state.cart.find(i => i.productId === id);
    if (item && item.quantity >= 99) throw Error('Maximum quantity is 99.');
    await setQuantity(id, (item?.quantity || 0) + 1);
  }
  function renderCart() {
    const box = $('cartList'); box.replaceChildren();
    if (!state.cart.length) box.appendChild(node('p', 'empty-state', 'Your cart is empty. Add something from the shop.'));
    for (const item of state.cart) {
      const row = node('div', 'list-item'), info = node('div'), actions = node('div', 'item-actions');
      info.append(node('strong', '', item.name), node('p', 'muted',
        formatINR(item.price) + ' each · ' + item.stock + ' available'));
      if (item.quantity > item.stock) info.appendChild(node('p', 'stock-out', 'Quantity exceeds available stock.'));
      const minus = btn('−', () => setQuantity(item.productId, item.quantity - 1));
      minus.setAttribute('aria-label', 'Decrease ' + item.name);
      const plus = btn('+', () => setQuantity(item.productId, item.quantity + 1));
      plus.disabled = item.quantity >= item.stock || item.quantity >= 99;
      plus.setAttribute('aria-label', 'Increase ' + item.name);
      actions.append(minus, node('span', 'quantity', item.quantity), plus, btn('Remove', () => setQuantity(item.productId, 0)));
      row.append(info, actions); box.appendChild(row);
    }
    const totals = state.summary;
    const summary = $('cartSummary'); summary.replaceChildren();
    if (!totals) return;
    const shippingFee = totals.total >= 999 ? 0 : 59;
    for (const [label, amount] of [
      ['MRP (' + totals.itemCount + ' items)', totals.mrpTotal],
      ['Product discount', -totals.productDiscount],
      ['Subtotal', totals.subtotal],
      ['Coupon', -totals.couponDiscount],
      ['Delivery fee', shippingFee],
      ['Amount at checkout', totals.total + shippingFee]
    ]) {
      const line = node('div', 'summary-row' + (label === 'Amount at checkout' ? ' total' : ''));
      line.append(node('span', '', label), node('strong', '', formatINR(amount)));
      summary.appendChild(line);
    }
    $('voucherHelp').textContent = totals.couponApplied ?
      'SHOP50 applied. Delivery is free on payable products of ₹999 or more.' :
      'SHOP50 gives ₹50 off. Delivery: ₹59 or free for product total ₹999+.';
    $('checkoutButton').disabled = !state.cart.length || state.cart.some(i => i.quantity > i.stock);
  }
  async function refreshGatewayConfig() {
    const selected = $('checkoutMethod');
    const option = selected.querySelector('option[value="razorpay"]');
    try {
      const config = await api('/payments/config');
      option.disabled = !config.enabled;
      option.textContent = config.enabled ?
        'UPI / scan QR with Razorpay (' + config.mode + ' mode)' :
        'UPI / QR — merchant gateway not configured';
      $('paymentGatewayNote').textContent = config.enabled ?
        'Razorpay handles UPI Intent (mobile) and eligible desktop QR payments. The order is confirmed only after server-side captured-payment verification.' :
        'Real UPI/QR payments are disabled until a verified merchant gateway is configured. Demo and COD simulation do not transfer money.';
    } catch (error) {
      option.disabled = true;
      selected.value = 'demo';
    }
  }
  function shippingAddress() {
    return {
      fullName: $('deliverName').value.trim(),
      phone: $('deliverPhone').value.trim(),
      addressLine1: $('deliverLine1').value.trim(),
      addressLine2: $('deliverLine2').value.trim(),
      city: $('deliverCity').value.trim(),
      state: $('deliverState').value.trim(),
      pincode: $('deliverPincode').value.trim()
    };
  }
  function loadCheckoutScript() {
    if (window.Razorpay) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => window.Razorpay ? resolve() : reject(Error('Payment checkout failed to load.'));
      script.onerror = () => reject(Error('Payment provider is unavailable. Your order is pending payment.'));
      document.head.appendChild(script);
    });
  }
  async function payUsingGateway(gateway, shopOrderId) {
    await loadCheckoutScript();
    return new Promise(resolve => {
      const checkout = new window.Razorpay({
        key: gateway.keyId,
        order_id: gateway.orderId,
        amount: gateway.amount,
        currency: gateway.currency,
        name: 'ShopWithMe',
        description: 'Online store purchase',
        handler: async payment => {
          try {
            const verified = await api('/payments/verify', {
              method: 'POST',
              body: {
                shopOrderId,
                razorpay_order_id: payment.razorpay_order_id,
                razorpay_payment_id: payment.razorpay_payment_id,
                razorpay_signature: payment.razorpay_signature
              }
            });
            if (!verified.verified) throw Error('The transaction is not confirmed.');
            $('checkoutStatus').textContent = 'Captured payment verified. Your order is confirmed.';
            state.checkoutToken = null;
            await Promise.all([refreshCart(), refreshOrders()]);
            openTab('orders');
            resolve(true);
          } catch (error) {
            $('checkoutStatus').textContent = error.message + ' Check your payment status before trying again.';
            resolve(false);
          }
        },
        modal: { ondismiss: () => {
          $('checkoutStatus').textContent = 'Payment window closed. Order is awaiting verified payment. Do not pay twice without checking Orders.';
          resolve(false);
        } }
      });
      checkout.on('payment.failed', () => {
        $('checkoutStatus').textContent = 'Payment was not confirmed. Check your Orders and gateway payment status.';
        resolve(false);
      });
      checkout.open();
    });
  }
  async function placeCheckout(event) {
    event.preventDefault();
    if (!state.cart.length) return;
    const button = $('checkoutButton'), status = $('checkoutStatus');
    button.disabled = true;
    status.textContent = 'Checking stock and submitting order…';
    if (!state.checkoutToken) state.checkoutToken = crypto.randomUUID();
    try {
      const result = await api('/cart/checkout', {
        method: 'POST',
        body: {
          checkoutToken: state.checkoutToken,
          address: shippingAddress(),
          paymentMethod: $('checkoutMethod').value,
          coupon: $('voucher').value.trim()
        }
      });
      await Promise.all([refreshCart(), refreshOrders()]);
      if (result.gateway) {
        status.textContent = 'Order created. Complete payment through the secure Razorpay window.';
        await payUsingGateway(result.gateway, result.order.id);
        return;
      }
      state.checkoutToken = null;
      $('voucher').value = '';
      status.textContent = 'Demo order created. No real payment or courier booking has occurred.';
      await refreshOrders();
      openTab('orders');
    } catch (error) {
      status.textContent = error.message + ' If checkout was already submitted, check your Orders before retrying.';
      await refreshCart().catch(() => {});
    } finally {
      button.disabled = !state.cart.length || state.cart.some(item => item.quantity > item.stock);
    }
  }
  async function refreshOrders() {
    const data = await api('/orders');
    state.orders = data.orders;
    renderOrders();
  }
  function renderOrders() {
    const box = $('orderStatus'); box.replaceChildren();
    box.appendChild(node('p', 'muted', 'ShopWithMe records payment and delivery stages. Shipping is staff-managed; courier pickup and delivery estimates are not automated.'));
    if (!state.orders.length) box.appendChild(node('p', '', 'No orders placed yet.'));
    for (const order of state.orders) {
      const card = node('article', 'order-tracking-card');
      const title = node('div', 'order-tracking-head');
      title.append(node('strong', '', 'Order #' + order.id.slice(-8)), node('strong', '', formatINR(order.total)));
      card.appendChild(title);
      const payment = order.paymentStatus === 'paid' ? 'Paid — verified' :
        order.paymentStatus === 'pending' && order.paymentMethod === 'razorpay' ? 'Awaiting verified online payment' :
        order.paymentMethod === 'cod_demo' ? 'COD simulation' : 'Demo (no money charged)';
      card.append(
        node('p', 'muted', order.items.length + ' different products · ' + new Date(order.createdAt).toLocaleDateString('en-IN')),
        node('p', '', 'Payment: ' + payment),
        node('p', 'order-stage', 'Delivery stage: ' + String(order.status).replaceAll('_', ' '))
      );
      if (order.shippingAddress) {
        card.appendChild(node('p', 'muted',
          'Deliver to: ' + order.shippingAddress.fullName + ' · ' +
          order.shippingAddress.city + ', ' + order.shippingAddress.state + ' ' + order.shippingAddress.pincode));
      }
      if (order.trackingNumber && order.courierName) {
        card.appendChild(node('p', 'tracking-ref', 'Courier: ' + order.courierName + ' · Tracking: ' + order.trackingNumber));
      } else {
        card.appendChild(node('p', 'muted', 'Courier tracking not yet provided.'));
      }
      if (order.statusHistory?.length) {
        const events = node('ol', 'delivery-timeline');
        for (const event of order.statusHistory) {
          const li = node('li', '',
            String(event.status).replaceAll('_', ' ') + ' · ' +
            new Date(event.at).toLocaleString('en-IN') + (event.note ? ' · ' + event.note : ''));
          events.appendChild(li);
        }
        card.appendChild(events);
      }
      if (order.paymentMethod === 'razorpay' && order.paymentStatus === 'pending') {
        const feedback = node('p', 'muted', 'Payment is still pending. Do not initiate a second unrelated order.');
        const retry = btn('Continue UPI / scan QR payment', async () => {
          retry.disabled = true;
          try {
            const details = await api('/orders/' + encodeURIComponent(order.id) + '/pay');
            const paid = await payUsingGateway(details.gateway, details.shopOrderId);
            if (!paid) feedback.textContent = 'Payment not confirmed. Check bank and order status before attempting again.';
          } catch (error) { feedback.textContent = error.message; }
          finally { retry.disabled = false; }
        }, 'btn-primary');
        card.append(retry, feedback);
      }
      box.appendChild(card);
    }
  }
  function sendMessage(e) {
    e.preventDefault();
    const input = $('msg'), message = input.value.trim();
    if (!message) return;
    $('chatBox').append(node('p', '', 'You: ' + message), node('p', 'muted', 'Demo support: This chat is not connected to a real agent.'));
    input.value = '';
  }
  function darkToggle() {
    const dark = document.body.classList.toggle('dark');
    $('darkToggle').textContent = dark ? '☀️' : '🌙';
    $('darkToggle').setAttribute('aria-pressed', String(dark));
  }
  $('authForm').addEventListener('submit', e => submitAuth(e).catch(showError));
  $('authMode').addEventListener('change', authMode);
  $('logoutButton').addEventListener('click', () => signOut().catch(showError));
  $('searchBox').addEventListener('input', () => {
    state.visibleLimit = PAGE_SIZE;
    $('headerSearch').value = $('searchBox').value;
    renderProducts();
  });
  $('headerSearch').addEventListener('input', () => {
    state.visibleLimit = PAGE_SIZE;
    $('searchBox').value = $('headerSearch').value;
    openTab('home');
    renderProducts();
  });
  document.querySelectorAll('[data-header-tab]').forEach(item =>
    item.addEventListener('click', () => openTab(item.dataset.headerTab))
  );
  $('categoryFilters').addEventListener('click', event => {
    const chip = event.target.closest('button[data-category]');
    if (!chip || !$('categoryFilters').contains(chip)) return;
    state.category = chip.dataset.category;
    state.visibleLimit = PAGE_SIZE;
    updateCategoryChips();
    renderProducts();
  });
  for (const id of ['priceFilter', 'sortSelect', 'stockOnly']) {
    $(id).addEventListener('change', () => {
      state.visibleLimit = PAGE_SIZE;
      renderProducts();
    });
  }
  $('loadMoreProducts').addEventListener('click', () => {
    state.visibleLimit += PAGE_SIZE;
    renderProducts();
  });
  $('clearFilters').addEventListener('click', () => { resetCatalogFilters(); renderProducts(); });
  $('detailBack').addEventListener('click', () => openTab('home'));
  $('priceHistoryRange').addEventListener('change', renderPriceHistory);
  $('detailAdd').addEventListener('click', () => {
    if (state.selectedProductId) addToCart(state.selectedProductId).catch(showError);
  });
  $('detailWishlist').addEventListener('click', () => {
    if (state.selectedProductId) toggleWishlist(state.selectedProductId);
  });
  $('voucher').addEventListener('input', () => refreshCart().catch(showError));
  $('checkoutForm').addEventListener('submit', placeCheckout);
  $('chatForm').addEventListener('submit', sendMessage);
  $('darkToggle').addEventListener('click', darkToggle);
  $('headerAccountButton').addEventListener('click', () => state.user ? openTab('profile') : openBuyerLogin());
  $('loginClose').addEventListener('click', closeBuyerLogin);
  $('login').addEventListener('click', event => { if (event.target === $('login')) closeBuyerLogin(); });
  document.querySelectorAll('.nav-button[data-tab]').forEach(n => n.addEventListener('click', () => openTab(n.dataset.tab)));
  $('mobileMoreToggle').addEventListener('click', toggleMobileMore);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') { closeMobileMore(); closeBuyerLogin(); }
  });
  document.addEventListener('click', event => {
    if (!$('navBar').contains(event.target)) closeMobileMore();
  });
  document.querySelectorAll('[data-rating]').forEach(n => n.addEventListener('click', () => {
    $('feedbackMsg').textContent = 'Thanks for the demo feedback!';
  }));
  setupCategoryControls();
  authMode();
  (async () => {
    try {
      state.csrf = (await api('/auth/csrf')).csrfToken;
      const data = await api('/auth/me');
      if (data.user?.role === 'admin') { window.location.assign('/admin'); return; }
      if (data.user?.role === 'buyer') { state.user = data.user; signedIn(); await refreshAll(); }
      else { signedOut(); await refreshPublicCatalog(); }
    } catch (err) { $('authError').textContent = 'Cannot reach server. ' + err.message; }
  })();
})();
