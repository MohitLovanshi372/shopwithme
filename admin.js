/* ShopWithMe administrator console. This UI is not an authorization boundary:
   /api/admin/* and product mutations enforce the admin role on the server. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const { CATEGORY_LABELS } = window.ShopCatalog;
  const money = amount => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(amount) || 0);
  const state = { csrf: '', user: null, products: [], orders: [], customers: [], stats: null, importPreview: null };
  const views = Object.freeze({ overview: 'Dashboard overview', products: 'Products & inventory', orders: 'Demo orders', customers: 'Registered customers' });

  function node(tag, className = '', value) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (value !== undefined) n.textContent = String(value);
    return n;
  }
  function cell(row, value, className = '') {
    const td = node('td', className, value);
    row.append(td);
    return td;
  }
  function showMessage(value, error = false) {
    $('adminMessage').textContent = value || '';
    $('adminMessage').classList.toggle('error', error);
  }
  function renderError(error) {
    showMessage(error?.message || 'Unable to complete request.', true);
  }
  async function api(path, options = {}) {
    const method = options.method || 'GET';
    const response = await fetch('/api' + path, {
      credentials: 'same-origin',
      method,
      headers: { ...(options.body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(method === 'GET' ? {} : { 'X-CSRF-Token': state.csrf }) },
      ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw Error(result.error || 'Request failed (' + response.status + ').');
    return result;
  }
  function showLogin() {
    state.user = null;
    state.products = []; state.orders = []; state.customers = [];
    $('adminLogin').hidden = false;
    $('adminDenied').hidden = true;
    $('adminWorkspace').hidden = true;
    $('adminPassword').value = '';
    $('adminLoginError').textContent = '';
    showMessage('');
  }
  function showDenied() {
    $('adminLogin').hidden = true;
    $('adminDenied').hidden = false;
    $('adminWorkspace').hidden = true;
    $('adminPassword').value = '';
  }
  function showConsole(user) {
    $('adminLogin').hidden = true;
    $('adminDenied').hidden = true;
    $('adminWorkspace').hidden = false;
    $('adminIdentity').textContent = user.name;
    openView('overview');
  }
  function openView(view) {
    if (!Object.prototype.hasOwnProperty.call(views, view)) return;
    Object.keys(views).forEach(name => {
      $(name + 'View').classList.toggle('active', name === view);
      $(name + 'View').hidden = name !== view;
    });
    document.querySelectorAll('button[data-view]').forEach(button => {
      const selected = button.dataset.view === view;
      button.classList.toggle('active', selected);
      if (selected) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
    $('viewTitle').textContent = views[view];
    showMessage('');
    window.scrollTo(0, 0);
  }
  async function loadDashboard() {
    const [stats, products, orders, users] = await Promise.all([
      api('/admin/stats'), api('/products'), api('/admin/orders'), api('/admin/users')
    ]);
    state.stats = stats;
    state.products = products.products || [];
    state.orders = orders.orders || [];
    state.customers = users.users || [];
    renderStats(); renderProducts(); renderOrders(); renderCustomers();
  }
  function renderStats() {
    const box = $('adminStats');
    box.replaceChildren();
    for (const [key, label, symbol] of [
      ['users', 'Registered accounts', '♙'],
      ['products', 'Total catalog items', '▦'],
      ['activeProducts', 'Active products', '◈'],
      ['demoOrders', 'Demo orders', '▤']
    ]) {
      const stat = node('article', 'stat-card');
      stat.append(node('span', 'stat-icon', symbol),
        node('strong', '', state.stats?.[key] ?? 0),
        node('span', 'stat-label', label));
      box.appendChild(stat);
    }
  }
  function orderRow(order, recent = false) {
    const tr = node('tr');
    cell(tr, '#' + order.id.slice(-8));
    const who = cell(tr, order.buyerName || 'Buyer');
    who.append(node('span', 'subline', order.buyerEmail || ''));
    if (!recent && order.shippingAddress) {
      const address = order.shippingAddress;
      const detail = node('details', 'delivery-address-details');
      const summary = node('summary', '', 'View delivery address');
      const addressLine = [address.addressLine1, address.addressLine2, address.city,
        address.state, address.pincode].filter(Boolean).join(', ');
      detail.append(summary, node('span', 'subline', addressLine),
        node('span', 'subline', 'Phone: ' + (address.phone || 'Not provided')));
      who.appendChild(detail);
    }
    cell(tr, order.itemCount ?? 0);
    cell(tr, money(order.total));
    const status = cell(tr, '');
    status.appendChild(node('span', 'status-demo', String(order.status || 'placed').replaceAll('_', ' ')));
    if (!recent) {
      status.append(node('span', 'subline', 'Payment: ' + (order.paymentStatus || 'demo')));
      if (order.trackingNumber) status.append(node('span', 'subline',
        (order.courierName || 'Courier') + ' · ' + order.trackingNumber));
      cell(tr, new Date(order.createdAt).toLocaleDateString('en-IN'));
      const actions = cell(tr, '');
      const next = { placed: 'packed', packed: 'shipped', shipped: 'delivered' }[order.status];
      if (next && order.shippingAddress && (order.paymentMethod !== 'razorpay' || order.paymentStatus === 'paid')) {
        const button = node('button', '', 'Mark ' + next);
        button.type = 'button';
        button.setAttribute('aria-label', 'Mark order ' + order.id.slice(-8) + ' as ' + next);
        button.addEventListener('click', async () => {
          let courierName = '', trackingNumber = '';
          if (next === 'shipped') {
            courierName = window.prompt('Enter the actual courier name (not a demo carrier):') || '';
            if (!courierName) return;
            trackingNumber = window.prompt('Enter the actual courier tracking reference / AWB:') || '';
            if (!trackingNumber) return;
          }
          if (!window.confirm('Confirm ' + next + ' for order #' + order.id.slice(-8) + '?')) return;
          button.disabled = true;
          try {
            await api('/admin/orders/' + encodeURIComponent(order.id) + '/fulfillment', {
              method: 'PUT', body: { status: next, courierName, trackingNumber }
            });
            await loadDashboard();
            showMessage('Order updated to ' + next + '.');
          } catch (error) { renderError(error); }
          finally { button.disabled = false; }
        });
        actions.appendChild(button);
      } else {
        actions.appendChild(node('span', 'muted small',
          order.paymentMethod === 'razorpay' && order.paymentStatus !== 'paid' ? 'Awaiting payment' : '—'));
      }
    }
    return tr;
  }
  function renderOrders() {
    for (const [id, list] of [['recentOrders', state.orders.slice(0, 6)], ['adminOrders', state.orders]]) {
      const body = $(id);
      body.replaceChildren();
      if (!list.length) {
        const tr = node('tr');
        const td = cell(tr, 'No demo orders recorded yet.', 'empty-row');
        td.colSpan = id === 'recentOrders' ? 5 : 7;
        body.appendChild(tr);
      } else list.forEach(order => body.appendChild(orderRow(order, id === 'recentOrders')));
    }
  }
  function renderCustomers() {
    const body = $('adminCustomers');
    body.replaceChildren();
    if (!state.customers.length) {
      const tr = node('tr'), td = cell(tr, 'No accounts yet.', 'empty-row');
      td.colSpan = 4; body.append(tr); return;
    }
    for (const person of state.customers) {
      const tr = node('tr');
      cell(tr, person.name);
      cell(tr, person.email);
      cell(tr, person.role === 'admin' ? 'Admin' : 'Buyer');
      cell(tr, new Date(person.createdAt).toLocaleDateString('en-IN'));
      body.append(tr);
    }
  }
  function productRow(p) {
    const tr = node('tr');
    const name = cell(tr, '');
    name.append(node('strong', '', p.name), node('span', 'subline', p.brand));
    cell(tr, CATEGORY_LABELS[p.category] || 'Other');
    cell(tr, money(p.price));
    cell(tr, p.stock, p.stock < 5 ? 'stock-low' : 'stock-ok');
    const actionCell = cell(tr, '');
    const actions = node('div', 'row-actions');
    const edit = node('button', '', 'Edit');
    edit.type = 'button';
    edit.setAttribute('aria-label', 'Edit ' + p.name);
    edit.addEventListener('click', () => beginEdit(p));
    const deactivate = node('button', 'danger', 'Deactivate');
    deactivate.type = 'button';
    deactivate.setAttribute('aria-label', 'Deactivate ' + p.name);
    deactivate.addEventListener('click', async () => {
      if (!window.confirm('Deactivate ' + p.name + '? It will disappear from the buyer store.')) return;
      deactivate.disabled = true;
      try {
        await api('/products/' + encodeURIComponent(p.id), { method: 'DELETE' });
        await loadDashboard();
        showMessage('Product deactivated: ' + p.name);
      } catch (error) { renderError(error); }
      finally { deactivate.disabled = false; }
    });
    actions.append(edit, deactivate);
    actionCell.append(actions);
    return tr;
  }
  function renderProducts() {
    const term = $('adminSearch').value.trim().toLowerCase();
    const category = $('adminCategoryFilter').value;
    const products = state.products.filter(p =>
      (category === 'all' || p.category === category) &&
      [p.name, p.brand].some(value => value.toLowerCase().includes(term))
    );
    $('adminProductCount').textContent = products.length + ' visible / ' + state.products.length + ' active';
    const box = $('adminProducts');
    box.replaceChildren();
    if (!products.length) {
      const tr = node('tr'), td = cell(tr, 'No matching products.', 'empty-row');
      td.colSpan = 5; box.appendChild(tr);
    } else products.forEach(p => box.appendChild(productRow(p)));
  }
  function resetForm() {
    $('adminProductForm').reset();
    $('adminProductId').value = '';
    $('productFormTitle').textContent = 'Add product';
    $('productPhotoFile').value = '';
    $('photoUploadStatus').textContent = 'Only upload images you own or are permitted to use.';
    updatePhotoPreview();
  }
  function showEditor() {
    $('adminEditorPanel').hidden = false;
    $('adminEditorPanel').scrollIntoView({ behavior: 'auto', block: 'start' });
  }
  function closeEditor() {
    $('adminEditorPanel').hidden = true;
    resetForm();
  }
  function beginEdit(p) {
    $('adminProductId').value = p.id;
    $('newProductName').value = p.name;
    $('newProductBrand').value = p.brand;
    $('newProductCategory').value = p.category;
    selectPhoto(p.image || '');
    $('newProductPrice').value = p.price;
    $('newProductMrp').value = p.mrp;
    $('newProductStock').value = p.stock;
    $('newProductDescription').value = p.description || '';
    $('productFormTitle').textContent = 'Edit: ' + p.name;
    showEditor();
  }
  function initCategories() {
    for (const [value, label] of Object.entries(CATEGORY_LABELS)) {
      if (value === 'all') continue;
      for (const id of ['adminCategoryFilter', 'newProductCategory']) {
        const option = node('option', '', label);
        option.value = value;
        $(id).appendChild(option);
      }
    }
  }
  function selectPhoto(value) {
    const select = $('newProductImage');
    if (value && !Array.from(select.options).some(option => option.value === value)) {
      const option = node('option', '', 'Uploaded: ' + value.split('/').pop().slice(0, 16));
      option.value = value;
      select.appendChild(option);
    }
    select.value = value || '';
    updatePhotoPreview();
  }
  function updatePhotoPreview() {
    const img = $('productPhotoPreview'), value = $('newProductImage').value;
    img.hidden = !value;
    if (value) img.src = '/' + value;
    else img.removeAttribute('src');
  }
  async function uploadProductPhoto() {
    const image = $('productPhotoFile').files[0];
    if (!image) return $('photoUploadStatus').textContent = 'Choose a product photo first.';
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(image.type) || image.size > 3 * 1024 * 1024)
      return $('photoUploadStatus').textContent = 'Use a JPEG, PNG or WebP under 3 MB.';
    const form = new FormData();
    form.append('image', image);
    const button = $('uploadPhotoButton');
    button.disabled = true;
    $('photoUploadStatus').textContent = 'Uploading and optimizing photo…';
    try {
      const response = await fetch('/api/admin/product-images', {
        method: 'POST', body: form, credentials: 'same-origin',
        headers: { 'X-CSRF-Token': state.csrf }
      });
      const data = await response.json();
      if (!response.ok) throw Error(data.error || 'Image upload failed.');
      selectPhoto(data.image);
      $('photoUploadStatus').textContent = 'Photo uploaded. Save this product to use it on the buyer website.';
    } catch (error) {
      $('photoUploadStatus').textContent = error.message;
    } finally { button.disabled = false; }
  }
  async function lookupImport() {
    const barcode = $('importBarcode').value.trim();
    if (!/^[0-9]{8,14}$/.test(barcode)) {
      $('importStatus').textContent = 'Enter an 8–14 digit product barcode.';
      return;
    }
    const button = $('lookupBarcodeButton');
    button.disabled = true;
    state.importPreview = null;
    $('importPreviewPanel').hidden = true;
    $('importStatus').textContent = 'Checking Open Food Facts product data…';
    try {
      const result = await api('/admin/import/openfoodfacts/' + barcode);
      state.importPreview = result.product;
      $('importProductName').textContent = result.product.name;
      $('importProductBrand').textContent = result.product.brand;
      $('importProductDescription').textContent = result.product.description;
      $('importSourceLink').href = result.product.sourceUrl;
      $('importPhoto').src = result.product.imageUrl;
      $('importPhoto').hidden = false;
      $('importPreviewPanel').hidden = false;
      $('importStatus').textContent = 'Product found. Verify that you stock this item, then enter your own actual stock, price and MRP.';
    } catch (error) { $('importStatus').textContent = error.message; }
    finally { button.disabled = false; }
  }
  async function importProduct(event) {
    event.preventDefault();
    const item = state.importPreview;
    if (!item || item.barcode !== $('importBarcode').value.trim())
      return $('importStatus').textContent = 'Look up the barcode again before importing.';
    const body = {
      price: Number($('importPrice').value),
      mrp: Number($('importMrp').value),
      stock: Number($('importStock').value)
    };
    if (body.mrp < body.price) return $('importStatus').textContent = 'MRP must not be less than selling price.';
    const button = $('confirmImportButton');
    button.disabled = true;
    $('importStatus').textContent = 'Importing licensed source photo and product details…';
    try {
      const result = await api('/admin/import/openfoodfacts/' + item.barcode, { method: 'POST', body });
      state.importPreview = null;
      $('importPreviewPanel').hidden = true;
      $('importForm').reset();
      await loadDashboard();
      $('adminCategoryFilter').value = 'grocery';
      renderProducts();
      $('importStatus').textContent = 'Imported: ' + result.product.name + '. Your own store price and stock are now used.';
      showMessage('Product with credited source image added to the catalog.');
    } catch (error) { $('importStatus').textContent = error.message; }
    finally { button.disabled = false; }
  }
  async function saveProduct(event) {
    event.preventDefault();
    const submit = $('saveProduct');
    const id = $('adminProductId').value;
    const body = {
      name: $('newProductName').value.trim(),
      brand: $('newProductBrand').value.trim(),
      category: $('newProductCategory').value,
      image: $('newProductImage').value,
      description: $('newProductDescription').value.trim(),
      price: Number($('newProductPrice').value),
      mrp: Number($('newProductMrp').value),
      stock: Number($('newProductStock').value)
    };
    if (body.mrp < body.price) return renderError(Error('MRP cannot be lower than selling price.'));
    submit.disabled = true;
    try {
      await api('/products' + (id ? '/' + encodeURIComponent(id) : ''), {
        method: id ? 'PUT' : 'POST', body
      });
      closeEditor();
      await loadDashboard();
      showMessage(id ? 'Product updated.' : 'New product added.');
    } catch (error) { renderError(error); }
    finally { submit.disabled = false; }
  }
  async function logout() {
    await api('/auth/logout', { method: 'POST' });
    state.csrf = (await api('/auth/csrf')).csrfToken;
    showLogin();
  }
  async function login(event) {
    event.preventDefault();
    const button = $('adminSignIn');
    button.disabled = true;
    $('adminLoginError').textContent = '';
    try {
      const result = await api('/auth/login', { method: 'POST', body: {
        email: $('adminEmail').value.trim(), password: $('adminPassword').value
      } });
      state.csrf = result.csrfToken;
      if (result.user?.role !== 'admin') {
        state.user = result.user;
        return showDenied();
      }
      state.user = result.user;
      showConsole(state.user);
      await loadDashboard();
    } catch (error) { $('adminLoginError').textContent = error.message; }
    finally { button.disabled = false; $('adminPassword').value = ''; }
  }
  async function bootstrap() {
    try {
      state.csrf = (await api('/auth/csrf')).csrfToken;
      const data = await api('/auth/me');
      if (!data.user) return showLogin();
      state.user = data.user;
      if (data.user.role !== 'admin') return showDenied();
      showConsole(data.user);
      await loadDashboard();
    } catch (error) {
      showLogin();
      $('adminLoginError').textContent = 'Cannot load administrator console. ' + error.message;
    }
  }
  initCategories();
  $('adminLoginForm').addEventListener('submit', login);
  $('adminNavigation').addEventListener('click', event => {
    const btn = event.target.closest('button[data-view]');
    if (btn) openView(btn.dataset.view);
  });
  document.querySelectorAll('#overviewView button[data-view]').forEach(btn =>
    btn.addEventListener('click', () => openView(btn.dataset.view))
  );
  $('adminSearch').addEventListener('input', renderProducts);
  $('adminCategoryFilter').addEventListener('change', renderProducts);
  $('newProductButton').addEventListener('click', () => { resetForm(); showEditor(); });
  $('cancelProductEdit').addEventListener('click', closeEditor);
  $('resetProductForm').addEventListener('click', resetForm);
  $('adminProductForm').addEventListener('submit', saveProduct);
  $('newProductImage').addEventListener('change', updatePhotoPreview);
  $('uploadPhotoButton').addEventListener('click', uploadProductPhoto);
  $('lookupBarcodeButton').addEventListener('click', lookupImport);
  $('importForm').addEventListener('submit', importProduct);
  $('adminLogout').addEventListener('click', () => logout().catch(renderError));
  $('adminSwitchAccount').addEventListener('click', async () => {
    try { await logout(); } catch (error) { $('adminLoginError').textContent = error.message; }
  });
  bootstrap();
})();