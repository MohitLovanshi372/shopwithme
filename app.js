(function initShop() {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const { getCartSummary, formatINR } = window.ShopUtils;
  const products = [
    { id: 'smart-watch', name: 'Smart Watch', brand: 'Firebolt', category: 'watch', price: 1999, mrp: 2499, image: 'Screenshot_2025_1128_194841.png' },
    { id: 'earbuds', name: 'Wireless Earbuds', brand: 'Boat', category: 'accessories', price: 1499, mrp: 1999, image: 'Screenshot_2025_1128_195235.png' },
    { id: 'tshirt', name: 'Fashion T-Shirt', brand: 'Puma', category: 'fashion', price: 699, mrp: 999, image: '19784636_1200_A.jpg' },
    { id: 'keyboard', name: 'Keyboard', brand: 'HP', category: 'electronics', price: 499, mrp: 799, image: 'download.jpeg' },
    { id: 'mobile-cover', name: 'Mobile Cover', brand: 'Spigen', category: 'accessories', price: 299, mrp: 499, image: 'Screenshot_2025_1128_200458.png' },
    { id: 'laptop', name: 'ASUS Gaming V16 Laptop', brand: 'ASUS', category: 'electronics', price: 77999, mrp: 86499, image: 'Screenshot_2025_1128_201134.png' }
  ];
  const originalProducts = products.length;
  const cart = [];
  const wishlist = new Set();
  const orders = [];
  let user = '';
  let role = '';
  let sellerCounter = 0;
  let orderCounter = 0;
  const allowedTabs = new Set(['home', 'wishlist', 'cart', 'orders', 'chat', 'profile']);

  function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = String(value);
    return node;
  }
  function button(label, handler, className) {
    const node = element('button', className || '', label);
    node.type = 'button';
    node.addEventListener('click', handler);
    return node;
  }
  function getProduct(id) {
    return products.find(product => product.id === id);
  }
  function getTotals() {
    return getCartSummary(cart, products, $('voucher').value);
  }
  function updateCounts() {
    $('wishCount').textContent = String(wishlist.size);
    $('cartCount').textContent = String(cart.reduce((sum, line) => sum + line.quantity, 0));
  }
  function openTab(id) {
    if (!user || !allowedTabs.has(id)) return;
    document.querySelectorAll('.tab').forEach(tab => tab.classList.toggle('active', tab.id === id));
    document.querySelectorAll('.nav-button').forEach(link => {
      const selected = link.dataset.tab === id;
      link.classList.toggle('active', selected);
      if (selected) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    if (id === 'wishlist') renderWishlist();
    if (id === 'cart') renderCart();
    if (id === 'orders') renderOrders();
    window.scrollTo(0, 0);
  }
  function login(event) {
    event.preventDefault();
    const name = $('username').value.trim();
    const selectedRole = $('role').value;
    if (!name || name.length > 60 || !['buyer', 'seller'].includes(selectedRole)) {
      window.alert('Enter a name (up to 60 characters) and choose a valid demo role.');
      return;
    }
    user = name;
    role = selectedRole;
    $('profileName').textContent = 'Name: ' + name;
    $('profileRole').textContent = 'Demo role: ' + (role === 'buyer' ? 'Buyer' : 'Seller');
    $('login').hidden = true;
    $('workspace').hidden = false;
    $('sellerPanel').hidden = role !== 'seller';
    updateCounts();
    renderProducts();
    openTab('home');
  }
  function logout() {
    user = '';
    role = '';
    products.splice(originalProducts);
    cart.length = 0;
    wishlist.clear();
    orders.length = 0;
    $('checkoutForm').reset();
    $('sellerForm').reset();
    $('searchBox').value = '';
    $('voucher').value = '';
    $('chatBox').replaceChildren();
    $('feedbackBox').hidden = true;
    $('loginForm').reset();
    $('login').hidden = false;
    $('workspace').hidden = true;
  }
  function addToCart(id) {
    if (!user) return false;
    const product = getProduct(id);
    if (!product) return false;
    const line = cart.find(item => item.id === id);
    if (line) {
      if (line.quantity >= 99) {
        window.alert('Maximum quantity is 99 per product.');
        return false;
      }
      line.quantity += 1;
    } else {
      cart.push({ id, quantity: 1 });
    }
    updateCounts();
    renderCart();
    renderProducts();
    return true;
  }
  function updateQuantity(id, adjustment) {
    const index = cart.findIndex(line => line.id === id);
    if (index < 0) return;
    const next = cart[index].quantity + adjustment;
    if (next <= 0) cart.splice(index, 1);
    else if (next <= 99) cart[index].quantity = next;
    updateCounts();
    renderCart();
  }
  function removeFromCart(id) {
    const index = cart.findIndex(line => line.id === id);
    if (index >= 0) cart.splice(index, 1);
    updateCounts();
    renderCart();
  }
  function toggleWishlist(id) {
    if (!getProduct(id)) return;
    if (wishlist.has(id)) wishlist.delete(id);
    else wishlist.add(id);
    updateCounts();
    renderWishlist();
    renderProducts();
  }
  function moveToCart(id) {
    if (!getProduct(id)) return;
    if (!addToCart(id)) return;
    wishlist.delete(id);
    updateCounts();
    renderWishlist();
    renderProducts();
  }
  function renderProducts() {
    const grid = $('productGrid');
    grid.replaceChildren();
    const term = $('searchBox').value.trim().toLowerCase();
    const visible = products.filter(product =>
      [product.name, product.brand, product.category].some(value => value.toLowerCase().includes(term))
    );
    $('searchEmpty').hidden = visible.length > 0;
    for (const product of visible) {
      const card = element('article', 'product-card');
      const media = element('div', 'product-image');
      if (product.image) {
        const image = element('img');
        image.src = product.image;
        image.alt = product.name;
        image.loading = 'lazy';
        media.appendChild(image);
      } else {
        media.appendChild(element('div', 'product-placeholder', '🛍️'));
      }
      const body = element('div', 'product-body');
      body.appendChild(element('p', 'muted', product.brand + ' · ' + product.category));
      body.appendChild(element('h3', '', product.name));
      const priceLine = element('p', 'price', formatINR(product.price) + ' ');
      const mrp = element('span', 'mrp', formatINR(product.mrp));
      priceLine.appendChild(mrp);
      body.appendChild(priceLine);
      const off = Math.round((1 - product.price / product.mrp) * 100);
      body.appendChild(element('p', 'off', off + '% off MRP'));
      const actions = element('div', 'product-actions');
      actions.appendChild(button('Add to cart', () => addToCart(product.id), 'btn-primary'));
      const wishButton = button(wishlist.has(product.id) ? '♥' : '♡', () => toggleWishlist(product.id), 'wishlist-action');
      wishButton.setAttribute('aria-label', (wishlist.has(product.id) ? 'Remove from wishlist: ' : 'Add to wishlist: ') + product.name);
      wishButton.setAttribute('aria-pressed', wishlist.has(product.id) ? 'true' : 'false');
      actions.appendChild(wishButton);
      body.appendChild(actions);
      card.append(media, body);
      grid.appendChild(card);
    }
  }
  function renderWishlist() {
    const container = $('wishlistItems');
    container.replaceChildren();
    if (wishlist.size === 0) {
      container.appendChild(element('p', 'empty-state', 'Your wishlist is empty. Tap ♡ on a product to save it.'));
      return;
    }
    for (const id of wishlist) {
      const product = getProduct(id);
      if (!product) continue;
      const item = element('div', 'list-item');
      const info = element('div');
      info.appendChild(element('strong', '', product.name));
      info.appendChild(element('p', 'muted', formatINR(product.price)));
      const actions = element('div', 'item-actions');
      actions.appendChild(button('Move to cart', () => moveToCart(id), 'btn-primary'));
      actions.appendChild(button('Remove', () => toggleWishlist(id)));
      item.append(info, actions);
      container.appendChild(item);
    }
  }
  function renderCart() {
    const container = $('cartList');
    container.replaceChildren();
    if (!cart.length) {
      container.appendChild(element('p', 'empty-state', 'Your cart is empty. Add something from the shop.'));
    } else {
      for (const line of cart) {
        const product = getProduct(line.id);
        if (!product) continue;
        const item = element('div', 'list-item');
        const info = element('div');
        info.appendChild(element('strong', '', product.name));
        info.appendChild(element('p', 'muted', formatINR(product.price) + ' each'));
        const actions = element('div', 'item-actions');
        const less = button('−', () => updateQuantity(product.id, -1));
        less.setAttribute('aria-label', 'Decrease quantity of ' + product.name);
        const more = button('+', () => updateQuantity(product.id, 1));
        more.setAttribute('aria-label', 'Increase quantity of ' + product.name);
        actions.append(less, element('span', 'quantity', line.quantity), more);
        actions.appendChild(button('Remove', () => removeFromCart(product.id)));
        item.append(info, actions);
        container.appendChild(item);
      }
    }
    renderSummary();
    updateCounts();
  }
  function renderSummary() {
    const summary = $('cartSummary');
    summary.replaceChildren();
    const totals = getTotals();
    function row(label, amount, extra) {
      const wrapper = element('div', 'summary-row' + (extra ? ' ' + extra : ''));
      wrapper.append(element('span', '', label), element('strong', '', formatINR(amount)));
      summary.appendChild(wrapper);
    }
    row('MRP (' + totals.itemCount + ' items)', totals.mrpTotal);
    row('Product discount', -totals.productDiscount);
    row('Subtotal', totals.subtotal);
    row('Coupon', -totals.couponDiscount);
    row('Demo total', totals.total, 'total');
    const code = $('voucher').value.trim();
    const help = $('voucherHelp');
    if (!code) help.textContent = 'SHOP50 gives ₹50 off your demo cart.';
    else if (totals.couponApplied) help.textContent = 'SHOP50 applied: ' + formatINR(totals.couponDiscount) + ' off.';
    else if (code.toUpperCase() === 'SHOP50') help.textContent = 'Add a product to use SHOP50.';
    else help.textContent = 'Coupon not recognized. Try SHOP50.';
  }
  function checkout(event) {
    event.preventDefault();
    if (!user || cart.length === 0) {
      window.alert('Your cart is empty.');
      return;
    }
    const name = $('custName').value.trim();
    const phone = $('custPhone').value.trim();
    const address = $('custAddress').value.trim();
    if (!name || !/^[0-9]{10}$/.test(phone) || !address || $('payment').value !== 'Cash on Delivery (demo)') {
      window.alert('Enter a name, a 10-digit number and an address to try demo checkout.');
      return;
    }
    const totals = getTotals();
    orderCounter += 1;
    orders.unshift({
      id: 'DEMO-' + String(orderCounter).padStart(4, '0'),
      items: totals.itemCount,
      total: totals.total,
      coupon: totals.couponDiscount
    });
    cart.length = 0;
    $('checkoutForm').reset();
    $('voucher').value = '';
    $('feedbackBox').hidden = false;
    $('feedbackMsg').textContent = 'Select a star to rate this demo.';
    updateCounts();
    renderCart();
    renderOrders();
    openTab('orders');
  }
  function renderOrders() {
    const status = $('orderStatus');
    status.replaceChildren();
    if (!orders.length) {
      status.textContent = 'No demo orders yet.';
      return;
    }
    status.appendChild(element('p', 'helper', 'Demo only. No payment was processed, no order was sent to a seller, and no delivery is scheduled.'));
    for (const order of orders) {
      const item = element('div', 'list-item');
      const info = element('div');
      info.appendChild(element('strong', '', order.id));
      info.appendChild(element('p', 'muted', order.items + ' items · Coupon ' + formatINR(order.coupon)));
      item.append(info, element('strong', '', formatINR(order.total)));
      status.appendChild(item);
    }
  }
  function uploadProduct(event) {
    event.preventDefault();
    if (!user || role !== 'seller') {
      window.alert('Seller preview is available in seller demo mode only.');
      return;
    }
    const name = $('newProductName').value.trim();
    const category = $('newProductCategory').value;
    const price = Number($('newProductPrice').value);
    const mrp = Number($('newProductMrp').value);
    if (!name || name.length > 70 || !['accessories', 'watch', 'fashion', 'electronics', 'other'].includes(category) ||
        !Number.isSafeInteger(price) || !Number.isSafeInteger(mrp) || price < 1 || mrp < price || mrp > 10000000) {
      window.alert('Use a valid product name and whole-number prices. MRP must be at least the selling price.');
      return;
    }
    if (products.some(product => product.name.toLowerCase() === name.toLowerCase())) {
      window.alert('This product name already exists.');
      return;
    }
    sellerCounter += 1;
    products.push({ id: 'seller-' + sellerCounter, name, brand: 'Demo seller', category, price, mrp, image: '' });
    $('sellerForm').reset();
    $('searchBox').value = '';
    renderProducts();
    window.alert('Product added for this demo session only.');
  }
  function sendMessage(event) {
    event.preventDefault();
    const input = $('msg');
    const text = input.value.trim();
    if (!text) return;
    const box = $('chatBox');
    box.appendChild(element('p', '', 'You: ' + text));
    box.appendChild(element('p', 'muted', 'Demo assistant: This chat is a preview. Please do not share personal or payment details.'));
    input.value = '';
    box.scrollTop = box.scrollHeight;
  }
  function toggleDark() {
    const dark = document.body.classList.toggle('dark');
    $('darkToggle').textContent = dark ? '☀️' : '🌙';
    $('darkToggle').setAttribute('aria-pressed', dark ? 'true' : 'false');
  }

  $('loginForm').addEventListener('submit', login);
  $('sellerForm').addEventListener('submit', uploadProduct);
  $('checkoutForm').addEventListener('submit', checkout);
  $('chatForm').addEventListener('submit', sendMessage);
  $('darkToggle').addEventListener('click', toggleDark);
  $('logoutButton').addEventListener('click', logout);
  $('searchBox').addEventListener('input', renderProducts);
  $('voucher').addEventListener('input', renderSummary);
  document.querySelectorAll('.nav-button').forEach(node => {
    node.addEventListener('click', () => openTab(node.dataset.tab));
  });
  document.querySelectorAll('[data-rating]').forEach(node => {
    node.addEventListener('click', () => {
      $('feedbackMsg').textContent = 'Thanks for rating this demo ' + node.dataset.rating + '/5!';
    });
  });
  updateCounts();
  renderProducts();
})();
