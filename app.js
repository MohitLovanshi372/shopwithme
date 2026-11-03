(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const { formatINR } = window.ShopUtils;
  const { filterAndSort, discountPercent, CATEGORY_LABELS, CATEGORY_ICONS } = window.ShopCatalog;
  const PAGE_SIZE = 16;
  const tabs = new Set(['home', 'productDetails', 'wishlist', 'cart', 'orders', 'chat', 'profile', 'admin']);
  const state = { user: null, csrf: '', products: [], cart: [], summary: null, orders: [], wishlist: new Set(), category: 'all', selectedProductId: null, visibleLimit: PAGE_SIZE, filteredCount: 0 };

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
  function signedIn() {
    $('login').hidden = true;
    $('workspace').hidden = false;
    $('adminNav').hidden = state.user.role !== 'admin';
    $('adminMoreNav').hidden = state.user.role !== 'admin';
    $('headerTools').hidden = false;
    $('profileName').textContent = 'Name: ' + state.user.name;
    $('profileRole').textContent = 'Role: ' + state.user.role + ' · ' + state.user.email;
    loadWishlist();
    renderCounts();
    openTab('home');
  }
  function signedOut() {
    state.user = null; state.products = []; state.cart = []; state.orders = []; state.wishlist.clear();
    $('workspace').hidden = true;
    $('headerTools').hidden = true;
    state.selectedProductId = null;
    resetCatalogFilters();
    closeMobileMore();
    $('login').hidden = false;
    $('authError').textContent = '';
    $('password').value = '';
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
  }
  async function refreshAll() {
    showSkeleton(true);
    try {
      const result = await api('/products');
      state.products = result.products;
      state.wishlist = new Set([...state.wishlist].filter(id => state.products.some(p => p.id === id)));
      saveWishlist();
      await Promise.all([refreshCart(), refreshOrders()]);
      renderProducts();
      renderWishlist();
      if (state.user.role === 'admin') await refreshAdmin();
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
    if (!state.user || !tabs.has(id) || (id === 'admin' && state.user.role !== 'admin')) return;
    document.querySelectorAll('.tab').forEach(tab => tab.classList.toggle('active', tab.id === id));
    document.querySelectorAll('.nav-button').forEach(link => {
      const selected = link.dataset.tab === (id === 'productDetails' ? 'home' : id);
      link.classList.toggle('active', selected);
      if (selected) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
    });
    closeMobileMore();
    $('mobileMoreToggle').classList.toggle('active', ['chat', 'profile', 'admin'].includes(id));
    if (id === 'cart') renderCart();
    if (id === 'orders') renderOrders();
    if (id === 'wishlist') renderWishlist();
    if (id === 'admin') refreshAdmin().catch(showError);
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
    const adminSelect = $('newProductCategory');
    adminSelect.replaceChildren();
    for (const [id, label] of Object.entries(CATEGORY_LABELS)) {
      const chip = node('button', 'category-chip' + (id === 'all' ? ' active' : ''), (CATEGORY_ICONS[id] || '✦') + ' ' + (id === 'all' ? 'All' : label));
      chip.type = 'button';
      chip.dataset.category = id;
      chip.setAttribute('aria-pressed', String(id === 'all'));
      box.appendChild(chip);
      if (id !== 'all') {
        const option = node('option', '', label);
        option.value = id;
        adminSelect.appendChild(option);
      }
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
    body.appendChild(node('p', 'helper', p.stock > 0 ? p.stock + ' available' : 'Out of stock'));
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
    renderProductDetails();
    openTab('productDetails');
  }
  function renderProductDetails() {
    const p = state.products.find(item => item.id === state.selectedProductId);
    if (!p) { if (state.user) openTab('home'); return; }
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
  function toggleWishlist(id) {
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
    const item = state.cart.find(i => i.productId === id);
    if (item && item.quantity >= 99) throw Error('Maximum quantity is 99.');
    await setQuantity(id, (item?.quantity || 0) + 1);
  }
  function renderCart() {
    const box = $('cartList'); box.replaceChildren();
    if (!state.cart.length) box.appendChild(node('p', 'empty-state', 'Your cart is empty. Add something from the shop.'));
    for (const item of state.cart) {
      const row = node('div', 'list-item'), info = node('div'), actions = node('div', 'item-actions');
      info.append(node('strong', '', item.name), node('p', 'muted', formatINR(item.price) + ' each'));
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
    for (const [label, amount] of [
      ['MRP (' + totals.itemCount + ' items)', totals.mrpTotal],
      ['Product discount', -totals.productDiscount],
      ['Subtotal', totals.subtotal],
      ['Coupon', -totals.couponDiscount],
      ['Demo total', totals.total]
    ]) {
      const line = node('div', 'summary-row' + (label === 'Demo total' ? ' total' : ''));
      line.append(node('span', '', label), node('strong', '', formatINR(amount)));
      summary.appendChild(line);
    }
    $('voucherHelp').textContent = totals.couponApplied ? 'SHOP50 applied successfully.' : 'SHOP50 gives ₹50 off (up to the subtotal).';
    $('checkoutForm').querySelector('button').disabled = !state.cart.length;
  }
  async function demoCheckout(e) {
    e.preventDefault();
    if (!state.cart.length) return;
    await api('/cart/demo-checkout', { method: 'POST', body: { coupon: $('voucher').value.trim() } });
    $('voucher').value = '';
    await Promise.all([refreshCart(), refreshOrders()]);
    openTab('orders');
  }
  async function refreshOrders() {
    const data = await api('/orders');
    state.orders = data.orders;
    renderOrders();
  }
  function renderOrders() {
    const box = $('orderStatus'); box.replaceChildren();
    box.appendChild(node('p', 'muted', 'Demo orders only. No real payment or shipment takes place.'));
    if (!state.orders.length) box.appendChild(node('p', '', 'No demo orders yet.'));
    for (const order of state.orders) {
      const row = node('div', 'list-item'), info = node('div');
      info.append(node('strong', '', 'Demo order ' + order.id.slice(-6)), node('p', 'muted', order.items.length + ' products · ' + new Date(order.createdAt).toLocaleDateString()));
      row.append(info, node('strong', '', formatINR(order.total))); box.appendChild(row);
    }
  }
  async function refreshAdmin() {
    if (state.user.role !== 'admin') return;
    const result = await api('/admin/stats');
    const box = $('adminStats'); box.replaceChildren();
    for (const [key, label] of [['users', 'Users'], ['products', 'Total products'], ['activeProducts', 'Active products'], ['demoOrders', 'Demo orders']]) {
      const item = node('div', 'panel');
      item.append(node('strong', 'stat-number', result[key]), node('p', 'muted', label)); box.appendChild(item);
    }
    renderAdminProducts();
  }
  function fillAdminForm(p) {
    $('adminProductId').value = p.id;
    $('newProductName').value = p.name;
    $('newProductBrand').value = p.brand;
    $('newProductCategory').value = p.category;
    $('newProductImage').value = p.image;
    $('newProductPrice').value = p.price;
    $('newProductMrp').value = p.mrp;
    $('newProductStock').value = p.stock;
    $('newProductDescription').value = p.description || '';
    $('productFormTitle').textContent = 'Edit product';
    $('adminProductForm').scrollIntoView({ behavior: 'smooth' });
  }
  function resetAdminForm() {
    $('adminProductForm').reset();
    $('adminProductId').value = '';
    $('productFormTitle').textContent = 'Create product';
  }
  function renderAdminProducts() {
    const box = $('adminProducts'); box.replaceChildren();
    if (!state.products.length) box.appendChild(node('p', 'empty-state', 'No products yet. Create your first item.'));
    for (const p of state.products) {
      const row = node('div', 'list-item'), info = node('div'), actions = node('div', 'item-actions');
      info.append(node('strong', '', p.name), node('p', 'muted', formatINR(p.price) + ' · Stock ' + p.stock));
      actions.append(btn('Edit', () => fillAdminForm(p)), btn('Deactivate', async () => {
        if (!window.confirm('Deactivate ' + p.name + '?')) return;
        await api('/products/' + p.id, { method: 'DELETE' });
        await reloadProducts();
      }));
      row.append(info, actions); box.appendChild(row);
    }
  }
  async function reloadProducts() {
    showSkeleton(true);
    try {
      state.products = (await api('/products')).products;
      renderProducts(); renderAdminProducts(); await refreshCart(); await refreshAdmin();
      if (state.selectedProductId) renderProductDetails();
    } finally { showSkeleton(false); }
  }
  async function saveProduct(e) {
    e.preventDefault();
    if (state.user.role !== 'admin') throw Error('Admin only.');
    const body = {
      name: $('newProductName').value.trim(), brand: $('newProductBrand').value.trim(),
      category: $('newProductCategory').value, image: $('newProductImage').value,
      description: $('newProductDescription').value.trim(),
      price: Number($('newProductPrice').value), mrp: Number($('newProductMrp').value),
      stock: Number($('newProductStock').value)
    };
    const id = $('adminProductId').value;
    await api('/products' + (id ? '/' + id : ''), { method: id ? 'PUT' : 'POST', body });
    resetAdminForm(); await reloadProducts();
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
    if (state.user) openTab('home');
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
  $('detailAdd').addEventListener('click', () => {
    if (state.selectedProductId) addToCart(state.selectedProductId).catch(showError);
  });
  $('detailWishlist').addEventListener('click', () => {
    if (state.selectedProductId) toggleWishlist(state.selectedProductId);
  });
  $('voucher').addEventListener('input', () => refreshCart().catch(showError));
  $('checkoutForm').addEventListener('submit', e => demoCheckout(e).catch(showError));
  $('adminProductForm').addEventListener('submit', e => saveProduct(e).catch(showError));
  $('cancelProductEdit').addEventListener('click', resetAdminForm);
  $('chatForm').addEventListener('submit', sendMessage);
  $('darkToggle').addEventListener('click', darkToggle);
  document.querySelectorAll('.nav-button[data-tab]').forEach(n => n.addEventListener('click', () => openTab(n.dataset.tab)));
  $('mobileMoreToggle').addEventListener('click', toggleMobileMore);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMobileMore();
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
      if (data.user) { state.user = data.user; signedIn(); await refreshAll(); }
      else signedOut();
    } catch (err) { $('authError').textContent = 'Cannot reach server. ' + err.message; }
  })();
})();
