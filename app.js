(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const { formatINR } = window.ShopUtils;
  const { filterAndSort, discountPercent, CATEGORY_LABELS, CATEGORY_ICONS } = window.ShopCatalog;
  const PAGE_SIZE = 16;
  const tabs = new Set(['home', 'productDetails', 'wishlist', 'cart', 'orders', 'chat', 'profile', 'admin']);
  const BADGE_PALETTE = ['badge-violet', 'badge-rose', 'badge-emerald', 'badge-amber', 'badge-sky', 'badge-indigo'];
  const ORDER_STAGES = [
    { icon: '✓', label: 'Confirmed', sub: 'Order verified' },
    { icon: '📦', label: 'Packed', sub: 'Quality checked' },
    { icon: '🚚', label: 'Shipped', sub: 'In transit hub' },
    { icon: '🏠', label: 'Out for Delivery', sub: 'Arriving soon' }
  ];

  const state = {
    user: null,
    csrf: '',
    authToken: '',
    products: [],
    cart: [],
    summary: null,
    orders: [],
    orderStages: {},
    customReviews: {},
    wishlist: new Set(),
    category: 'all',
    selectedProductId: null,
    visibleLimit: PAGE_SIZE,
    filteredCount: 0
  };

  try {
    state.authToken = sessionStorage.getItem('shopwithme.authToken') || '';
    state.customReviews = JSON.parse(localStorage.getItem('shopwithme.reviews.v1') || '{}') || {};
    state.orderStages = JSON.parse(localStorage.getItem('shopwithme.orderStages.v1') || '{}') || {};
  } catch (_) { /* ignore storage restrictions */ }

  function saveAuthToken(token) {
    state.authToken = token || '';
    try {
      if (state.authToken) sessionStorage.setItem('shopwithme.authToken', state.authToken);
      else sessionStorage.removeItem('shopwithme.authToken');
    } catch (_) { /* ignore storage errors */ }
  }

  function saveCustomReviews() {
    try {
      localStorage.setItem('shopwithme.reviews.v1', JSON.stringify(state.customReviews));
    } catch (_) { /* ignore storage errors */ }
  }

  function saveOrderStages() {
    try {
      localStorage.setItem('shopwithme.orderStages.v1', JSON.stringify(state.orderStages));
    } catch (_) { /* ignore storage errors */ }
  }

  let toastTimer = null;
  function showToast(message, isError = false) {
    const banner = $('toastBanner');
    if (!banner) return;
    banner.textContent = message;
    banner.classList.toggle('error', Boolean(isError));
    banner.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      banner.hidden = true;
    }, 3600);
  }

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
    const msg = e?.message || 'Something went wrong. Please retry.';
    if (!state.user && $('authError')) {
      $('authError').textContent = msg;
    }
    showToast(msg, true);
  }

  async function api(path, options = {}) {
    const { body, method = 'GET' } = options;
    const response = await fetch('/api' + path, {
      method,
      credentials: 'same-origin',
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(method !== 'GET' ? { 'X-CSRF-Token': state.csrf } : {}),
        ...(state.authToken ? { 'X-Auth-Token': state.authToken } : {})
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {})
    });
    const json = await response.json();
    if (!response.ok) throw Error(json.error || ('Request failed: ' + response.status));
    return json;
  }

  function hashString(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function getProductReviews(p) {
    const h = hashString(p.name + ':' + p.brand);
    const defaultList = [
      {
        author: ['Ananya Verma', 'Rohan Mehta', 'Priya Nair', 'Vikram Aditya', 'Sneha Kulkarni'][h % 5],
        rating: 5,
        title: 'Impressive quality and value for the price',
        comment: 'Genuine ' + p.brand + ' build and finish. Exactly as described in the catalog and works flawlessly for daily use.',
        date: 'Verified Buyer · 3 days ago'
      },
      {
        author: ['Karthik Iyer', 'Meera Joshi', 'Siddharth Rao', 'Neha Kapoor', 'Arjun Malhotra'][(h >> 3) % 5],
        rating: (h % 3 === 0) ? 4 : 5,
        title: 'Highly recommended in ' + (CATEGORY_LABELS[p.category] || 'this category'),
        comment: 'Packaging was neat and the ' + p.name + ' exceeded expectations. Great discount off the MRP too.',
        date: 'Verified Buyer · 1 week ago'
      }
    ];
    const userAdded = Array.isArray(state.customReviews[p.id]) ? state.customReviews[p.id] : [];
    return [...userAdded, ...defaultList];
  }

  function getProductRatingMeta(p) {
    const h = hashString(p.name + p.brand);
    const baseRating = Number((4.2 + (h % 8) * 0.1).toFixed(1));
    const baseCount = 24 + (h % 290);
    const userAdded = Array.isArray(state.customReviews[p.id]) ? state.customReviews[p.id] : [];
    if (!userAdded.length) {
      return { rating: baseRating.toFixed(1), count: baseCount };
    }
    const addedSum = userAdded.reduce((acc, r) => acc + Number(r.rating || 5), 0);
    const totalCount = baseCount + userAdded.length;
    const avg = ((baseRating * baseCount + addedSum) / totalCount).toFixed(1);
    return { rating: avg, count: totalCount };
  }

  function categoryBadgeClass(category) {
    const keys = Object.keys(CATEGORY_LABELS);
    const idx = Math.max(0, keys.indexOf(category));
    return BADGE_PALETTE[idx % BADGE_PALETTE.length];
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

  function prefillDeliveryForm() {
    if (!state.user) return;
    if ($('custName') && !$('custName').value) $('custName').value = state.user.name || 'Aarav Sharma';
    if ($('custPhone') && !$('custPhone').value) $('custPhone').value = '+91 98765 43210';
    if ($('custAddress') && !$('custAddress').value) $('custAddress').value = '42 MG Road, Indiranagar';
    if ($('custCityPin') && !$('custCityPin').value) $('custCityPin').value = 'Bengaluru · 560038';
  }

  function signedIn() {
    $('login').hidden = true;
    $('workspace').hidden = false;
    $('adminNav').hidden = state.user.role !== 'admin';
    $('adminMoreNav').hidden = state.user.role !== 'admin';
    $('headerTools').hidden = false;
    $('profileName').textContent = 'Name: ' + state.user.name;
    $('profileRole').textContent = 'Role: ' + state.user.role + ' · ' + state.user.email;
    if ($('headerUserChip')) {
      $('headerUserChip').textContent = state.user.name.split(' ')[0];
    }
    prefillDeliveryForm();
    loadWishlist();
    renderCounts();
    openTab('home');
  }

  function signedOut() {
    state.user = null; state.products = []; state.cart = []; state.orders = []; state.wishlist.clear();
    saveAuthToken('');
    $('workspace').hidden = true;
    $('headerTools').hidden = true;
    state.selectedProductId = null;
    resetCatalogFilters();
    closeMobileMore();
    $('login').hidden = false;
    $('authError').textContent = '';
    $('password').value = '';
  }

  function setAuthMode(modeValue) {
    $('authMode').value = modeValue === 'register' ? 'register' : 'login';
    authMode();
  }

  function authMode() {
    const register = $('authMode').value === 'register';
    $('registerNameRow').hidden = !register;
    $('username').required = register;
    $('password').autocomplete = register ? 'new-password' : 'current-password';
    $('authSubmit').textContent = register ? 'Create buyer account' : 'Sign in to ShopWithMe';
    if ($('authHeading')) $('authHeading').textContent = register ? 'Create your account' : 'Welcome back';
    if ($('authSubheading')) {
      $('authSubheading').textContent = register
        ? 'Register a new buyer profile to save your shopping cart, wishlist, and order history.'
        : 'Sign in to access your saved cart, wishlist, and order history, or create a new buyer account in seconds.';
    }
    if ($('authTabLogin')) {
      $('authTabLogin').classList.toggle('active', !register);
      $('authTabLogin').setAttribute('aria-selected', String(!register));
    }
    if ($('authTabRegister')) {
      $('authTabRegister').classList.toggle('active', register);
      $('authTabRegister').setAttribute('aria-selected', String(register));
    }
    $('authError').textContent = '';
  }

  async function loginWithCredentials(mode, body) {
    $('authSubmit').disabled = true;
    $('authError').textContent = '';
    try {
      if (!state.csrf) {
        const csrfRes = await api('/auth/csrf');
        state.csrf = csrfRes.csrfToken;
      }
      const result = await api('/auth/' + (mode === 'register' ? 'register' : 'login'), { method: 'POST', body });
      state.user = result.user;
      state.csrf = result.csrfToken || state.csrf;
      if (result.authToken) saveAuthToken(result.authToken);
      $('password').value = '';
      signedIn();
      showToast(mode === 'register' ? 'Account created! Welcome, ' + state.user.name + '.' : 'Signed in as ' + state.user.name + '.');
      await refreshAll();
    } catch (err) {
      $('authError').textContent = err.message;
    } finally {
      $('authSubmit').disabled = false;
    }
  }

  async function submitAuth(event) {
    event.preventDefault();
    const mode = $('authMode').value;
    const email = $('email').value.trim();
    const password = $('password').value;
    const name = $('username').value.trim();
    if (mode === 'register' && name.length < 2) {
      $('authError').textContent = 'Please enter your full name (at least 2 characters).';
      $('username').focus();
      return;
    }
    if (!email || !email.includes('@')) {
      $('authError').textContent = 'Please enter a valid email address.';
      $('email').focus();
      return;
    }
    if (!password || password.length < 6) {
      $('authError').textContent = 'Password must be at least 6 characters long.';
      $('password').focus();
      return;
    }
    const body = { email, password };
    if (mode === 'register') body.name = name;
    await loginWithCredentials(mode, body);
  }

  async function signOut() {
    try {
      await api('/auth/logout', { method: 'POST' });
    } finally {
      signedOut();
      const r = await api('/auth/csrf');
      state.csrf = r.csrfToken;
      showToast('Signed out of your account.');
    }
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
    if (id === 'cart') {
      prefillDeliveryForm();
      renderCart();
    }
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
    let idx = 0;
    for (const [id, label] of Object.entries(CATEGORY_LABELS)) {
      const chip = node('button', 'category-chip' + (id === 'all' ? ' active' : ''));
      chip.type = 'button';
      chip.dataset.category = id;
      chip.setAttribute('aria-pressed', String(id === 'all'));
      const badgeClass = BADGE_PALETTE[idx % BADGE_PALETTE.length];
      const iconBadge = node('span', 'badge-icon ' + badgeClass, CATEGORY_ICONS[id] || '✦');
      iconBadge.setAttribute('aria-hidden', 'true');
      const labelSpan = node('span', '', id === 'all' ? 'All' : label);
      chip.append(iconBadge, labelSpan);
      box.appendChild(chip);
      if (id !== 'all') {
        const option = node('option', '', label);
        option.value = id;
        adminSelect.appendChild(option);
      }
      idx++;
    }
  }

  function resolveImageUrl(image) {
    if (!image) return '';
    if (/^https?:\/\//i.test(image) || image.startsWith('/')) return image;
    return '/' + image;
  }

  function makeThumb(p) {
    const wrap = node('div', 'list-item-thumb');
    if (p && p.image) {
      const img = node('img');
      img.src = resolveImageUrl(p.image);
      img.alt = p.name || 'Product';
      img.loading = 'lazy';
      img.addEventListener('error', () => {
        wrap.replaceChildren(node('span', 'badge-icon ' + categoryBadgeClass(p.category), CATEGORY_ICONS[p.category] || '🛍️'));
      });
      wrap.appendChild(img);
    } else {
      wrap.appendChild(node('span', 'badge-icon ' + categoryBadgeClass(p?.category), CATEGORY_ICONS[p?.category] || '🛍️'));
    }
    return wrap;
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
      const img = node('img');
      img.src = resolveImageUrl(p.image);
      img.alt = p.name;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.addEventListener('error', () => {
        media.replaceChildren(makePlaceholder(p.category));
      });
      media.appendChild(img);
    } else {
      media.appendChild(makePlaceholder(p.category));
    }

    const disc = discountPercent(p);
    const overlays = node('div', 'card-floating-badges');
    if (disc > 0) {
      overlays.appendChild(node('span', 'card-badge-discount', '−' + disc + '%'));
    }
    if (p.stock === 0) {
      overlays.appendChild(node('span', 'card-badge-stock sold-out', 'Sold Out'));
    } else if (p.stock <= 8) {
      overlays.appendChild(node('span', 'card-badge-stock low', 'Only ' + p.stock + ' left'));
    }
    media.appendChild(overlays);
    media.addEventListener('click', () => openProduct(p.id));

    const body = node('div', 'product-body');
    const metaTop = node('div', 'product-meta-top');
    const catPill = node('span', 'product-cat-pill');
    const catIcon = node('span', 'badge-icon ' + categoryBadgeClass(p.category), CATEGORY_ICONS[p.category] || '✦');
    catIcon.setAttribute('aria-hidden', 'true');
    catPill.append(catIcon, node('span', '', p.brand + ' · ' + (CATEGORY_LABELS[p.category] || 'Other')));
    metaTop.appendChild(catPill);
    body.appendChild(metaTop);

    const titleEl = node('h3', '', p.name);
    titleEl.addEventListener('click', () => openProduct(p.id));
    body.appendChild(titleEl);

    const ratingMeta = getProductRatingMeta(p);
    const ratingRow = node('div', 'product-rating-row');
    ratingRow.append(
      node('span', 'star-badge', '★ ' + ratingMeta.rating),
      node('span', 'review-count', '(' + ratingMeta.count + ' reviews)')
    );
    body.appendChild(ratingRow);

    const price = node('p', 'price', formatINR(p.price) + ' ');
    price.appendChild(node('span', 'mrp', formatINR(p.mrp)));
    body.appendChild(price);
    body.appendChild(node('p', 'off', disc + '% off MRP · ' + (p.stock > 0 ? p.stock + ' in stock' : 'Out of stock')));

    const details = btn('View details →', () => openProduct(p.id), 'product-view');
    details.setAttribute('aria-label', 'View details for ' + p.name);
    body.appendChild(details);

    const actions = node('div', 'product-actions');
    const add = btn('🛒 Add to cart', () => addToCart(p.id), 'btn-primary');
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

  function renderProductReviews(p) {
    const ratingMeta = getProductRatingMeta(p);
    const ratingBar = $('detailRatingBar');
    if (ratingBar) {
      ratingBar.replaceChildren(
        node('span', 'star-badge large', '★ ' + ratingMeta.rating + ' / 5.0'),
        node('span', 'muted', ratingMeta.count + ' verified customer ratings')
      );
    }
    const summaryBox = $('detailReviewsSummary');
    if (summaryBox) {
      summaryBox.replaceChildren(
        node('strong', 'reviews-big-score', '★ ' + ratingMeta.rating),
        node('span', 'muted', 'Based on ' + ratingMeta.count + ' ratings')
      );
    }
    const listBox = $('detailReviewsList');
    if (!listBox) return;
    listBox.replaceChildren();
    const reviews = getProductReviews(p);
    for (const r of reviews) {
      const item = node('article', 'review-item');
      const top = node('div', 'review-item-top');
      const authorGroup = node('div', 'review-author-group');
      const avatar = node('span', 'badge-icon badge-violet', (r.author || 'S')[0].toUpperCase());
      authorGroup.append(avatar, node('strong', '', r.author), node('span', 'review-verified-pill', r.date || 'Verified Buyer'));
      const starsText = '★'.repeat(Math.max(1, Math.min(5, Number(r.rating) || 5))) + '☆'.repeat(5 - Math.max(1, Math.min(5, Number(r.rating) || 5)));
      top.append(authorGroup, node('span', 'review-stars', starsText));
      item.append(top, node('h4', 'review-title', r.title), node('p', 'review-body', r.comment));
      listBox.appendChild(item);
    }
  }

  function renderProductDetails() {
    const p = state.products.find(item => item.id === state.selectedProductId);
    if (!p) { if (state.user) openTab('home'); return; }
    $('detailBreadcrumbName').textContent = p.name;
    $('detailCategory').textContent = (CATEGORY_ICONS[p.category] || '✦') + ' ' + (CATEGORY_LABELS[p.category] || 'COLLECTION');
    $('detailTitle').textContent = p.name;
    $('detailBrand').textContent = 'By ' + p.brand;
    $('detailPrice').textContent = formatINR(p.price);
    $('detailMrp').textContent = formatINR(p.mrp);
    $('detailDiscount').textContent = discountPercent(p) + '% OFF';
    $('detailStock').textContent = p.stock > 0 ? '✓ ' + p.stock + ' units in stock — ready for dispatch' : 'Currently out of stock';
    $('detailStock').classList.toggle('sold-out', p.stock < 1);
    $('detailDescription').textContent = p.description || 'Discover the ' + p.name + ' from ' + p.brand + '. Explore our product range and save your favorites.';
    const image = $('detailImage');
    image.hidden = !p.image;
    $('detailPlaceholder').hidden = Boolean(p.image);
    $('detailPlaceholder').textContent = CATEGORY_ICONS[p.category] || '🛍️';
    $('detailPlaceholder').setAttribute('aria-label', (CATEGORY_LABELS[p.category] || 'Product') + ' placeholder');
    if (p.image) {
      image.src = resolveImageUrl(p.image);
      image.alt = p.name;
      image.onerror = () => {
        image.hidden = true;
        $('detailPlaceholder').hidden = false;
      };
    } else {
      image.removeAttribute('src');
      image.alt = '';
    }
    $('detailAdd').disabled = p.stock < 1;
    $('detailWishlist').textContent = state.wishlist.has(p.id) ? '♥ Saved to wishlist' : '♡ Save to wishlist';
    $('detailWishlist').setAttribute('aria-pressed', String(state.wishlist.has(p.id)));
    renderProductReviews(p);
    const related = $('relatedProducts');
    related.replaceChildren();
    const suggestions = state.products.filter(item => item.id !== p.id && item.category === p.category);
    if (suggestions.length < 4) suggestions.push(...state.products.filter(item => item.id !== p.id && item.category !== p.category).slice(0, 4 - suggestions.length));
    suggestions.slice(0, 4).forEach(item => related.appendChild(makeProductCard(item)));
  }

  function submitProductReview(e) {
    e.preventDefault();
    const p = state.products.find(item => item.id === state.selectedProductId);
    if (!p) return;
    const rating = Number($('reviewRating').value) || 5;
    const title = $('reviewTitle').value.trim();
    const comment = $('reviewComment').value.trim();
    if (!title || !comment) {
      showToast('Please enter both a headline and review comment.', true);
      return;
    }
    if (!Array.isArray(state.customReviews[p.id])) state.customReviews[p.id] = [];
    state.customReviews[p.id].unshift({
      author: state.user?.name || 'Verified Shopper',
      rating,
      title,
      comment,
      date: 'Verified Buyer · Just now'
    });
    saveCustomReviews();
    $('reviewForm').reset();
    renderProductReviews(p);
    renderProducts();
    showToast('Thank you! Your review for ' + p.name + ' was posted.');
  }

  function toggleWishlist(id) {
    const added = !state.wishlist.has(id);
    if (!added) state.wishlist.delete(id); else state.wishlist.add(id);
    saveWishlist(); renderWishlist(); renderProducts(); renderCounts();
    if (state.selectedProductId === id) renderProductDetails();
    const prod = state.products.find(p => p.id === id);
    if (prod) showToast(added ? 'Saved "' + prod.name + '" to your wishlist.' : 'Removed "' + prod.name + '" from wishlist.');
  }

  function renderWishlist() {
    const box = $('wishlistItems'); box.replaceChildren();
    if (!state.wishlist.size) return box.appendChild(node('p', 'empty-state', 'Nothing saved yet. Tap ♡ on any product card to save it here.'));
    for (const id of state.wishlist) {
      const p = state.products.find(item => item.id === id);
      if (!p) continue;
      const row = node('div', 'list-item'), left = node('div', 'list-item-main'), info = node('div'), actions = node('div', 'item-actions');
      const ratingMeta = getProductRatingMeta(p);
      info.append(
        node('strong', '', p.name),
        node('p', 'muted', p.brand + ' · ' + formatINR(p.price) + ' · ★ ' + ratingMeta.rating)
      );
      left.append(makeThumb(p), info);
      const move = btn('🛒 Move to cart', async () => {
        await addToCart(id);
        state.wishlist.delete(id); saveWishlist(); renderWishlist(); renderProducts(); renderCounts();
      }, 'btn-primary');
      move.disabled = p.stock < 1;
      actions.append(move, btn('View', () => openProduct(id)), btn('Remove', () => toggleWishlist(id)));
      row.append(left, actions); box.appendChild(row);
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
    const prod = state.products.find(p => p.id === id);
    if (prod) showToast('Added "' + prod.name + '" to your cart.');
  }

  function renderCart() {
    const box = $('cartList'); box.replaceChildren();
    if (!state.cart.length) box.appendChild(node('p', 'empty-state', 'Your cart is empty. Browse the catalog and add items to begin checkout.'));
    for (const item of state.cart) {
      const prod = state.products.find(p => p.id === item.productId) || item;
      const row = node('div', 'list-item'), left = node('div', 'list-item-main'), info = node('div'), actions = node('div', 'item-actions');
      info.append(
        node('strong', '', item.name),
        node('p', 'muted', formatINR(item.price) + ' each · Subtotal ' + formatINR(item.price * item.quantity))
      );
      left.append(makeThumb(prod), info);
      const minus = btn('−', () => setQuantity(item.productId, item.quantity - 1));
      minus.setAttribute('aria-label', 'Decrease ' + item.name);
      const plus = btn('+', () => setQuantity(item.productId, item.quantity + 1));
      plus.disabled = item.quantity >= item.stock || item.quantity >= 99;
      plus.setAttribute('aria-label', 'Increase ' + item.name);
      actions.append(minus, node('span', 'quantity', item.quantity), plus, btn('Remove', () => setQuantity(item.productId, 0)));
      row.append(left, actions); box.appendChild(row);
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
    $('voucherHelp').textContent = totals.couponApplied ? '✓ SHOP50 applied — ₹50 saved on this order.' : 'SHOP50 gives ₹50 off (up to the subtotal).';
    const submitBtn = $('checkoutForm').querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = !state.cart.length;
  }

  async function demoCheckout(e) {
    e.preventDefault();
    if (!state.cart.length) return;
    const delivery = {
      recipientName: ($('custName')?.value || '').trim() || state.user?.name || 'Valued Shopper',
      phone: ($('custPhone')?.value || '').trim() || '+91 98765 43210',
      address: ($('custAddress')?.value || '').trim() || '42 MG Road, Indiranagar',
      cityPin: ($('custCityPin')?.value || '').trim() || 'Bengaluru · 560038',
      paymentMethod: $('paymentMethod')?.value || 'UPI / Instant Pay (Demo)'
    };
    const res = await api('/cart/demo-checkout', {
      method: 'POST',
      body: { coupon: $('voucher').value.trim(), delivery }
    });
    if (res?.order?.id) {
      state.orderStages[res.order.id] = 1;
      saveOrderStages();
    }
    $('voucher').value = '';
    await Promise.all([refreshCart(), refreshOrders()]);
    showToast('Order placed! View your live tracking timeline and receipt.');
    openTab('orders');
  }

  async function refreshOrders() {
    const data = await api('/orders');
    state.orders = data.orders;
    renderOrders();
  }

  function renderOrders() {
    const box = $('orderStatus'); box.replaceChildren();
    if ($('feedbackBox')) {
      $('feedbackBox').hidden = !state.orders.length;
    }
    if (!state.orders.length) {
      const empty = node('div', 'panel empty-state');
      empty.append(
        node('p', '', 'No demo orders yet.'),
        node('p', 'muted', 'Add products to your cart and complete the delivery checkout form to see your visual order tracker and invoice.')
      );
      box.appendChild(empty);
      return;
    }

    for (const order of state.orders) {
      const card = node('article', 'panel order-invoice-card');
      const currentStage = typeof state.orderStages[order.id] === 'number' ? state.orderStages[order.id] : 2;

      // Top Header Row
      const head = node('div', 'order-card-header');
      const leftHead = node('div', 'order-id-group');
      const badge = node('span', 'badge-icon badge-amber', '📦');
      const titleWrap = node('div');
      titleWrap.append(
        node('strong', 'order-number-title', 'Demo order #' + order.id.slice(-6).toUpperCase()),
        node('p', 'muted', 'Placed on ' + new Date(order.createdAt).toLocaleString() + ' · ' + order.items.length + ' item(s)')
      );
      leftHead.append(badge, titleWrap);

      const rightHead = node('div', 'order-header-meta');
      const payMethod = order.delivery?.paymentMethod || 'UPI / Instant Pay (Demo)';
      rightHead.append(
        node('span', 'order-payment-pill', '💳 ' + payMethod),
        node('strong', 'order-total-badge', formatINR(order.total))
      );
      head.append(leftHead, rightHead);
      card.appendChild(head);

      // 4-Stage Visual Order Tracker
      const trackerWrap = node('div', 'order-tracker-wrap');
      const trackerHeader = node('div', 'order-tracker-topline');
      trackerHeader.append(
        node('span', 'eyebrow', 'LIVE FULFILLMENT PIPELINE (DEMO)'),
        btn(
          currentStage < 3 ? 'Advance tracking stage →' : '↺ Reset tracking stage',
          () => {
            state.orderStages[order.id] = currentStage < 3 ? currentStage + 1 : 0;
            saveOrderStages();
            renderOrders();
          },
          'advance-stage-btn'
        )
      );
      trackerWrap.appendChild(trackerHeader);

      const stepsGrid = node('div', 'order-steps-grid');
      ORDER_STAGES.forEach((st, idx) => {
        const step = node('div', 'order-step' + (idx <= currentStage ? ' completed' : '') + (idx === currentStage ? ' current' : ''));
        const dot = node('span', 'order-step-icon', st.icon);
        const textWrap = node('div');
        textWrap.append(node('strong', '', st.label), node('small', '', st.sub));
        step.append(dot, textWrap);
        stepsGrid.appendChild(step);
      });
      trackerWrap.appendChild(stepsGrid);
      card.appendChild(trackerWrap);

      // Delivery Address & Invoice Breakdown Grid
      const bodyGrid = node('div', 'order-details-grid');

      const itemsCol = node('div', 'order-items-col');
      itemsCol.appendChild(node('h4', '', 'Ordered items'));
      for (const line of order.items) {
        const matchedProd = state.products.find(p => p.name === line.name) || line;
        const itemRow = node('div', 'order-line-item');
        const itemLeft = node('div', 'list-item-main');
        const itemInfo = node('div');
        itemInfo.append(
          node('strong', '', line.name),
          node('p', 'muted', 'Qty: ' + line.quantity + ' × ' + formatINR(line.price))
        );
        itemLeft.append(makeThumb(matchedProd), itemInfo);
        itemRow.append(itemLeft, node('strong', '', formatINR(line.price * line.quantity)));
        itemsCol.appendChild(itemRow);
      }

      const metaCol = node('div', 'order-meta-col');
      const addrBox = node('div', 'order-address-box');
      addrBox.appendChild(node('h4', '', '🚚 Delivery destination'));
      const d = order.delivery || {};
      addrBox.append(
        node('strong', '', d.recipientName || state.user?.name || 'Valued Shopper'),
        node('p', 'muted', (d.address || '42 MG Road, Indiranagar') + ', ' + (d.cityPin || 'Bengaluru · 560038')),
        node('p', 'helper', 'Phone: ' + (d.phone || '+91 98765 43210'))
      );

      const invBox = node('div', 'order-invoice-box');
      invBox.appendChild(node('h4', '', '🧾 Invoice summary'));
      const subtotalVal = order.subtotal || (order.total + (order.couponDiscount || 0));
      const invoiceRows = [
        ['Items subtotal', formatINR(subtotalVal)],
        ['Coupon savings', '−' + formatINR(order.couponDiscount || 0)],
        ['Delivery fee', 'FREE'],
        ['Total amount (Demo)', formatINR(order.total)]
      ];
      for (const [k, v] of invoiceRows) {
        const r = node('div', 'summary-row' + (k.startsWith('Total') ? ' total' : ''));
        r.append(node('span', '', k), node('strong', '', v));
        invBox.appendChild(r);
      }

      metaCol.append(addrBox, invBox);
      bodyGrid.append(itemsCol, metaCol);
      card.appendChild(bodyGrid);

      box.appendChild(card);
    }
  }

  async function refreshAdmin() {
    if (state.user.role !== 'admin') return;
    const result = await api('/admin/stats');
    const box = $('adminStats'); box.replaceChildren();
    const statSpecs = [
      ['users', 'Registered Users', '👤', 'badge-violet'],
      ['products', 'Total Catalog Items', '🛍️', 'badge-rose'],
      ['activeProducts', 'Active Storefront Listings', '✓', 'badge-emerald'],
      ['demoOrders', 'Placed Demo Orders', '📦', 'badge-amber']
    ];
    for (const [key, label, icon, badgeClass] of statSpecs) {
      const item = node('div', 'panel stat-card');
      const iconNode = node('span', 'badge-icon ' + badgeClass, icon);
      item.append(iconNode, node('strong', 'stat-number', result[key]), node('p', 'muted', label));
      box.appendChild(item);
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
    $('productFormTitle').textContent = 'Edit product: ' + p.name;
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
      const row = node('div', 'list-item'), left = node('div', 'list-item-main'), info = node('div'), actions = node('div', 'item-actions');
      info.append(node('strong', '', p.name), node('p', 'muted', p.brand + ' · ' + formatINR(p.price) + ' · Stock ' + p.stock));
      left.append(makeThumb(p), info);
      actions.append(btn('Edit', () => fillAdminForm(p)), btn('Deactivate', async () => {
        await api('/products/' + p.id, { method: 'DELETE' });
        showToast('Deactivated ' + p.name + '.');
        await reloadProducts();
      }));
      row.append(left, actions); box.appendChild(row);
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
    resetAdminForm();
    showToast(id ? 'Product updated.' : 'Product created.');
    await reloadProducts();
  }

  function buildSupportReply(message) {
    const q = message.toLowerCase();
    if (q.includes('shop50') || q.includes('coupon') || q.includes('discount')) {
      return 'Use code SHOP50 in the Cart tab to get an instant ₹50 discount on your order subtotal!';
    }
    if (q.includes('order') || q.includes('track') || q.includes('delivery')) {
      return 'Open the Orders tab to view your 4-stage visual order status tracker (Confirmed → Packed → Shipped → Out for Delivery) and itemized invoice.';
    }
    if (q.includes('admin') || q.includes('inventory')) {
      return 'Sign in with the 1-click Demo Admin account on the login screen to access the Admin Dashboard, view store metrics, and create or edit products.';
    }
    if (q.includes('cart') || q.includes('account') || q.includes('save')) {
      return 'Your shopping cart is persisted to your user account on the server, and your wishlist is saved per account on your device.';
    }
    return 'Demo support assistant: Thanks for reaching out! You can filter 124 products by category, apply coupon SHOP50 in your cart, or track orders in the Orders tab.';
  }

  function appendChatMessage(message) {
    const box = $('chatBox');
    const userBubble = node('div', 'chat-bubble user', 'You: ' + message);
    const botBubble = node('div', 'chat-bubble bot muted', buildSupportReply(message));
    box.append(userBubble, botBubble);
    box.scrollTop = box.scrollHeight;
  }

  function sendMessage(e) {
    e.preventDefault();
    const input = $('msg'), message = input.value.trim();
    if (!message) return;
    appendChatMessage(message);
    input.value = '';
  }

  function darkToggle() {
    const dark = document.body.classList.toggle('dark');
    $('darkToggle').textContent = dark ? '☀️' : '🌙';
    $('darkToggle').setAttribute('aria-pressed', String(dark));
  }

  $('authForm').addEventListener('submit', e => submitAuth(e).catch(showError));
  $('authMode').addEventListener('change', authMode);
  document.querySelectorAll('[data-auth-mode]').forEach(tabBtn => {
    tabBtn.addEventListener('click', () => setAuthMode(tabBtn.dataset.authMode));
  });
  if ($('togglePassword')) {
    $('togglePassword').addEventListener('click', () => {
      const pw = $('password');
      const showing = pw.type === 'text';
      pw.type = showing ? 'password' : 'text';
      $('togglePassword').textContent = showing ? 'Show' : 'Hide';
      $('togglePassword').setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
    });
  }
  if ($('demoBuyerBtn')) {
    $('demoBuyerBtn').addEventListener('click', () => {
      setAuthMode('login');
      $('email').value = 'buyer@shopwithme.demo';
      $('password').value = 'BuyerPassword2026!';
      loginWithCredentials('login', {
        email: 'buyer@shopwithme.demo',
        password: 'BuyerPassword2026!'
      }).catch(showError);
    });
  }
  if ($('demoAdminBtn')) {
    $('demoAdminBtn').addEventListener('click', () => {
      setAuthMode('login');
      $('email').value = 'admin@shopwithme.demo';
      $('password').value = 'AdminPassword2026!';
      loginWithCredentials('login', {
        email: 'admin@shopwithme.demo',
        password: 'AdminPassword2026!'
      }).catch(showError);
    });
  }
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
  if ($('reviewForm')) {
    $('reviewForm').addEventListener('submit', submitProductReview);
  }
  $('voucher').addEventListener('input', () => refreshCart().catch(showError));
  if ($('applyShop50Btn')) {
    $('applyShop50Btn').addEventListener('click', () => {
      $('voucher').value = 'SHOP50';
      refreshCart().then(() => showToast('Applied coupon code SHOP50.')).catch(showError);
    });
  }
  if ($('fillSampleAddress')) {
    $('fillSampleAddress').addEventListener('click', () => {
      $('custName').value = state.user?.name || 'Aarav Sharma';
      $('custPhone').value = '+91 98765 43210';
      $('custAddress').value = 'Flat 402, Skylark Residency, 100 Feet Road, Indiranagar';
      $('custCityPin').value = 'Bengaluru · 560038';
      showToast('Filled sample delivery address.');
    });
  }
  $('checkoutForm').addEventListener('submit', e => demoCheckout(e).catch(showError));
  $('adminProductForm').addEventListener('submit', e => saveProduct(e).catch(showError));
  $('cancelProductEdit').addEventListener('click', resetAdminForm);
  $('chatForm').addEventListener('submit', sendMessage);
  document.querySelectorAll('[data-chat-topic]').forEach(chip => {
    chip.addEventListener('click', () => appendChatMessage(chip.dataset.chatTopic));
  });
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
    $('feedbackMsg').textContent = 'Thanks for your ' + n.dataset.rating + '-star feedback on ShopWithMe!';
    showToast('Thank you for rating ShopWithMe ' + n.dataset.rating + ' stars!');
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
