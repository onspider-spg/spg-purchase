/**
 * Version 1.0.0 | 20 MAR 2026 | Siam Palette Group
 * ═══════════════════════════════════════════
 * SPG — Purchase
 * app_purchase.js — Router + State + Tab Bar + Utilities
 * ═══════════════════════════════════════════
 */

const App = (() => {
  // ═══ STATE ═══
  const S = {
    session: null, config: {},
    role: 'store', sidebarRole: 'store', permissions: [],
    stores: [], suppliers: [],
    // Suppliers
    _suppLoaded: false, _suppLoading: false,
    // Products / Catalog
    products: [], _prodsLoaded: false, _prodsLoading: false,
    productSearch: '', productFilter: 'all',
    selectedSupplier: null,
    // Cart
    cart: [],
    headerNote: '',
    lastOrderId: null, lastOrderTotal: 0, lastOrderCount: 0,
    // Orders
    orders: [], _ordersLoaded: false, _ordersLoading: false,
    currentOrder: null,
    // Receive
    receiveList: [], _rcvLoaded: false,
    // Invoice
    invoiceReview: null,
    // Stock
    stock: [], _stockLoaded: false,
    // Notifications
    notifications: [],
    // Profile
    profile: null,
    // ─── Warehouse State ───
    whDashboard: null, _whDashLoaded: false,
    whIncoming: [], _whIncomingLoaded: false,
    whPickList: [], _whPickLoaded: false,
    whCurrentPick: null,
    whInvoices: [], _whInvLoaded: false,
    whCurrentInvoice: null,
    whCurrentInvoiceDetail: null,
    whStock: [], _whStockLoaded: false,
    whTransfers: [], _whTransLoaded: false,
  };

  const appEl = () => document.getElementById('app');
  let currentRoute = '';
  let currentParams = {};
  let _fromPopstate = false;
  let _shellMounted = false;
  let _shellType = ''; // 'store' or 'warehouse'

  // ─── ROUTES ───
  const ROUTES = {
    'loading':       { render: () => Scr.renderLoading(),       title: 'Loading...' },
    'no-token':      { render: () => Scr.renderNoToken(),       title: 'Login Required' },
    'invalid-token': { render: () => Scr.renderInvalidToken(),  title: 'Session Expired' },
    'blocked':       { render: () => Scr.renderBlocked(),       title: 'Access Denied' },
    // Home = Supplier Select (v3 entry point)
    'home':          { render: () => Scr.renderSuppliers(),     title: '\u0e2a\u0e31\u0e48\u0e07\u0e02\u0e2d\u0e07', tab: 'catalog', onLoad: () => loadSuppliers() },
    'catalog':       { render: () => Scr.renderCatalog(),       title: 'Catalog',         tab: 'catalog', onLoad: () => loadCatalog() },
    'product':       { render: (p) => Scr.renderProduct(p),     title: 'Product Detail',  tab: 'catalog', onLoad: (p) => loadProduct(p.id) },
    'cart':          { render: () => Scr.renderCart(),           title: 'Cart',            tab: 'catalog' },
    'confirmed':     { render: () => Scr.renderConfirmed(),     title: 'Request Submitted', tab: 'orders' },
    // Orders
    'orders':        { render: () => Scr.renderOrders(),        title: 'My Orders',       tab: 'orders', onLoad: () => loadOrders() },
    'order-detail':  { render: (p) => Scr.renderOrderDetail(p), title: 'Track Order',    tab: 'orders', onLoad: (p) => loadOrderDetail(p.id) },
    'po-view':       { render: (p) => Scr.renderPOView(p),      title: 'PO View',        tab: 'orders', onLoad: (p) => loadPOView(p.id) },
    // Invoice
    'invoice':       { render: (p) => Scr.renderInvoice(p),     title: 'Invoice Capture', tab: 'invoice', onLoad: () => Scr.fillInvoice() },
    'invoice-review':{ render: (p) => Scr.renderInvoiceReview(p),title: 'AI Review',      tab: 'invoice', onLoad: (p) => loadInvoiceReview(p.id) },
    // Receive
    'receive':       { render: () => Scr.renderReceive(),       title: 'Receive Goods',   tab: 'receive', onLoad: () => loadReceive() },
    'receive-check': { render: (p) => Scr.renderReceiveCheck(p),title: 'Check Items',     tab: 'receive', onLoad: (p) => loadReceiveCheck(p.id) },
    // Stock
    'stock':         { render: () => Scr.renderStock(),         title: 'Stock Overview',  tab: 'stock', onLoad: () => loadStock() },
    // Notifications + Profile
    'notifications': { render: () => Scr.renderNotifications(), title: 'Notifications' },
    'profile':       { render: () => Scr.renderProfile(),       title: 'Profile' },
    // ─── Warehouse Routes ───
    'wh-home':            { render: () => WScr.renderWhDashboard(),       title: 'Dashboard',         sidebar: 'dashboard', onLoad: () => loadWhDashboard() },
    'wh-incoming':        { render: () => WScr.renderWhIncoming(),        title: 'Incoming Orders',   sidebar: 'incoming',  onLoad: () => loadWhIncoming() },
    'wh-pick-list':       { render: () => WScr.renderWhPickList(),        title: 'Pick & Pack',       sidebar: 'pick',      onLoad: () => loadWhPickList() },
    'wh-pick-detail':     { render: (p) => WScr.renderWhPickDetail(p),    title: 'Pick Detail',       sidebar: 'pick',      onLoad: (p) => loadWhPickDetail(p.id) },
    'wh-invoice-gen':     { render: (p) => WScr.renderWhInvoiceGen(p),    title: 'Generate Invoice',  sidebar: 'invoice-gen', onLoad: (p) => loadWhInvoiceGen(p.id) },
    'wh-invoice-preview': { render: (p) => WScr.renderWhInvoicePreview(p),title: 'Invoice Preview',   sidebar: 'invoices',  onLoad: (p) => loadWhInvoiceGen(p.id) },
    'wh-invoices':        { render: () => WScr.renderWhInvoices(),        title: 'Invoice List',      sidebar: 'invoices',  onLoad: () => loadWhInvoices() },
    'wh-invoice-detail':  { render: (p) => WScr.renderWhInvoiceDetail(p), title: 'Invoice Detail',    sidebar: 'invoices',  onLoad: (p) => loadWhInvoiceDetail(p.id) },
    'wh-stock':           { render: () => WScr.renderWhStock(),           title: 'Stock Overview',    sidebar: 'stock',     onLoad: () => loadWhStock() },
    'wh-transfers':       { render: () => WScr.renderWhTransfers(),       title: 'Transfer Records',  sidebar: 'transfers', onLoad: () => loadWhTransfers() },
    'wh-notifications':   { render: () => WScr.renderWhNotifications(),   title: 'Notifications' },
    'wh-profile':         { render: () => WScr.renderWhProfile(),         title: 'Profile' },
  };

  // ─── NAVIGATE ───
  function go(route, params = {}, replace = false) {
    const def = ROUTES[route];
    if (!def) return;
    currentRoute = route;
    currentParams = params;

    const storeScreens = ['home','catalog','product','cart','confirmed','orders','order-detail','po-view',
      'receive','receive-check','invoice','invoice-review','stock','notifications','profile'];
    const whScreens = ['wh-home','wh-incoming','wh-pick-list','wh-pick-detail','wh-invoice-gen','wh-invoice-preview',
      'wh-invoices','wh-invoice-detail','wh-stock','wh-transfers','wh-notifications','wh-profile'];
    const isAuth = (storeScreens.includes(route) || whScreens.includes(route)) && S.session;

    if (isAuth) {
      const isWh = whScreens.includes(route);
      if (!_shellMounted || _shellType !== (isWh ? 'warehouse' : 'store')) {
        isWh ? mountWarehouseShell() : mountShell();
      }
      const main = document.querySelector('.shell-main');
      if (main) main.innerHTML = def.render(params);
      isWh ? updateSidebar() : updateTabBar();
    } else {
      _shellMounted = false;
      _shellType = '';
      appEl().innerHTML = def.render(params);
    }

    if (def.onLoad) setTimeout(() => def.onLoad(params), 20);
    window.scrollTo(0, 0);
    const ct = appEl().querySelector('.content');
    if (ct) ct.scrollTop = 0;

    const hash = params.id ? '#' + route + '/' + params.id : '#' + route;
    if (_fromPopstate) { _fromPopstate = false; }
    else if (replace) { history.replaceState({ route, params }, '', hash); }
    else { history.pushState({ route, params }, '', hash); }
  }

  // ─── STORE SHELL (mount once) ───
  function mountShell() {
    const s = S.session || {};
    const initials = getInitials(s.display_name);
    appEl().innerHTML = `<div class="shell">
      <div class="topbar">
        <div class="topbar-logo" onclick="App.go('home')" style="display:flex;align-items:center;gap:6px">
          <div style="width:22px;height:22px;border-radius:50%;background:var(--acc);display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:900;color:#fff">SPG</div>
          <span>\u0e2a\u0e31\u0e48\u0e07\u0e02\u0e2d\u0e07</span>
        </div>
        <div class="topbar-right">
          <div class="topbar-icon" onclick="App.go('notifications')" title="Notifications">\ud83d\udd14</div>
          <div class="topbar-avatar" onclick="App.go('profile')">${esc(initials)}</div>
        </div>
      </div>
      <div class="shell-main"></div>
      <nav class="tab-bar" id="tab-bar">
        <div class="tab-item" data-tab="catalog" onclick="App.go('home')"><span class="tab-icon">\ud83c\udfea</span>Catalog</div>
        <div class="tab-item" data-tab="orders" onclick="App.go('orders')"><span class="tab-icon">\ud83d\udccb</span>Orders</div>
        <div class="tab-item" data-tab="invoice" onclick="App.go('invoice')"><span class="tab-icon">\ud83d\udcf8</span>Invoice</div>
        <div class="tab-item" data-tab="receive" onclick="App.go('receive')"><span class="tab-icon">\ud83d\udce6</span>Receive</div>
        <div class="tab-item" data-tab="stock" onclick="App.go('stock')"><span class="tab-icon">\ud83d\udcca</span>Stock</div>
      </nav>
    </div>`;
    _shellMounted = true;
    _shellType = 'store';
  }

  function updateTabBar() {
    const def = ROUTES[currentRoute];
    const activeTab = def?.tab || '';
    document.querySelectorAll('.tab-item').forEach(el => {
      el.classList.toggle('active', el.dataset.tab === activeTab);
    });
  }

  // ─── WAREHOUSE SHELL (sidebar navigation) ───
  function mountWarehouseShell() {
    const s = S.session || {};
    const initials = getInitials(s.display_name);
    appEl().innerHTML = `<div class="shell">
      <div class="topbar">
        <div class="wh-hamburger" onclick="App.toggleWhSidebar()">\u2630</div>
        <div class="topbar-logo" onclick="App.go('wh-home')" style="display:flex;align-items:center;gap:6px">
          <div style="width:22px;height:22px;border-radius:50%;background:var(--acc);display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:900;color:#fff">SPG</div>
          <span style="color:var(--acc)">Purchase</span>
        </div>
        <div class="topbar-right">
          <div class="topbar-icon" onclick="App.go('wh-notifications')" title="Notifications">\ud83d\udd14</div>
          <div class="topbar-avatar" onclick="App.go('wh-profile')">${esc(initials)}</div>
        </div>
      </div>
      <div class="shell-main"></div>
      <div class="wh-sb-overlay" id="wh-sb-overlay" onclick="App.closeWhSidebar()"></div>
      <div class="wh-sidebar" id="wh-sidebar">
        <div class="wh-sb-header">
          <div class="topbar-avatar" style="width:32px;height:32px;font-size:11px">${esc(initials)}</div>
          <div><div style="font-size:12px;font-weight:700">${esc(s.display_name || 'Warehouse Team')}</div><div style="font-size:9px;color:var(--t3)">${esc(s.position_id ? s.position_name : 'Warehouse Staff')}</div></div>
        </div>
        <div class="wh-sb-menu">
          <div class="wh-sb-sec">OVERVIEW</div>
          <div class="wh-sb-item" data-sb="dashboard" onclick="App.go('wh-home');App.closeWhSidebar()"><span class="wh-sb-ic">\ud83d\udcca</span>Dashboard</div>
          <div class="wh-sb-sec">ORDERS</div>
          <div class="wh-sb-item" data-sb="incoming" onclick="App.go('wh-incoming');App.closeWhSidebar()"><span class="wh-sb-ic">\ud83d\udce5</span>Incoming Orders</div>
          <div class="wh-sb-sec">PICK & PACK</div>
          <div class="wh-sb-item" data-sb="pick" onclick="App.go('wh-pick-list');App.closeWhSidebar()"><span class="wh-sb-ic">\ud83d\udce6</span>Pick List</div>
          <div class="wh-sb-sec">INVOICE</div>
          <div class="wh-sb-item" data-sb="invoices" onclick="App.go('wh-invoices');App.closeWhSidebar()"><span class="wh-sb-ic">\ud83e\uddfe</span>Invoice List</div>
          <div class="wh-sb-item" data-sb="invoice-gen" onclick="App.go('wh-invoice-gen');App.closeWhSidebar()"><span class="wh-sb-ic">\u2728</span>Generate Invoice</div>
          <div class="wh-sb-sec">STOCK</div>
          <div class="wh-sb-item" data-sb="stock" onclick="App.go('wh-stock');App.closeWhSidebar()"><span class="wh-sb-ic">\ud83d\udcca</span>Stock Overview</div>
          <div class="wh-sb-sec">TRANSFER</div>
          <div class="wh-sb-item" data-sb="transfers" onclick="App.go('wh-transfers');App.closeWhSidebar()"><span class="wh-sb-ic">\ud83d\ude9b</span>Transfer Records</div>
        </div>
        <div class="wh-sb-footer">
          <a onclick="location.href='${API.HOME_URL}'">\u2190 Back to SPG Home</a>
          <a class="danger" onclick="API.logout()">Logout</a>
        </div>
      </div>
    </div>`;
    _shellMounted = true;
    _shellType = 'warehouse';
  }

  function updateSidebar() {
    const def = ROUTES[currentRoute];
    const activeSb = def?.sidebar || '';
    document.querySelectorAll('.wh-sb-item').forEach(el => {
      el.classList.toggle('active', el.dataset.sb === activeSb);
    });
  }

  function toggleWhSidebar() {
    document.getElementById('wh-sb-overlay')?.classList.toggle('open');
    document.getElementById('wh-sidebar')?.classList.toggle('open');
  }
  function closeWhSidebar() {
    document.getElementById('wh-sb-overlay')?.classList.remove('open');
    document.getElementById('wh-sidebar')?.classList.remove('open');
  }

  // ═══ DATA LOADERS ═══

  async function loadSuppliers() {
    if (S._suppLoaded) { Scr.fillSuppliers(); return; }
    if (S._suppLoading) return;
    S._suppLoading = true;
    try {
      const resp = await API.getSuppliers();
      if (resp.success) { S.suppliers = resp.data; S._suppLoaded = true; }
    } finally { S._suppLoading = false; }
    Scr.fillSuppliers();
  }

  async function loadCatalog() {
    if (S._prodsLoaded) { Scr.fillCatalog(); return; }
    if (S._prodsLoading) return;
    S._prodsLoading = true;
    try {
      const params = {};
      if (S.selectedSupplier) params.supplier_id = S.selectedSupplier;
      const resp = await API.getProducts(params);
      if (resp.success) { S.products = resp.data || []; S._prodsLoaded = true; }
    } finally { S._prodsLoading = false; }
    Scr.fillCatalog();
  }

  async function loadProduct(productId) {
    if (!productId) return;
    try {
      const resp = await API.getProductDetail(productId);
      if (resp.success) Scr.fillProduct(resp.data);
      else toast(resp.message || 'Product not found', 'error');
    } catch (e) { toast('Network error', 'error'); }
  }

  async function loadOrders(force) {
    if (S._ordersLoaded && !force) { Scr.fillOrders(); return; }
    if (S._ordersLoading) return;
    S._ordersLoading = true;
    try {
      const resp = await API.getOrders({ limit: '200' });
      if (resp.success) { S.orders = resp.data; S._ordersLoaded = true; }
    } finally { S._ordersLoading = false; }
    Scr.fillOrders();
  }

  async function loadOrderDetail(orderId) {
    if (!orderId) return;
    try {
      const resp = await API.getOrderDetail(orderId);
      if (resp.success) { S.currentOrder = resp.data; Scr.fillOrderDetail(); }
      else toast(resp.message || 'Order not found', 'error');
    } catch (e) { toast('Network error', 'error'); }
  }

  async function loadPOView(orderId) {
    if (!orderId) return;
    try {
      const resp = await API.getOrderDetail(orderId);
      if (resp.success) { S.currentOrder = resp.data; Scr.fillPOView(); }
      else toast(resp.message || 'PO not found', 'error');
    } catch (e) { toast('Network error', 'error'); }
  }

  async function loadReceive() {
    try {
      const resp = await API.getReceiveList();
      if (resp.success) { S.receiveList = resp.data; S._rcvLoaded = true; }
    } catch (e) { console.error('Receive load:', e); }
    Scr.fillReceive();
  }

  async function loadReceiveCheck(orderId) {
    if (!orderId) return;
    try {
      const resp = await API.getOrderDetail(orderId);
      if (resp.success) { S.currentOrder = resp.data; Scr.fillReceiveCheck(); }
    } catch (e) { toast('Network error', 'error'); }
  }

  async function loadInvoice(orderId) {
    if (!orderId) { Scr.fillInvoice(); return; }
    try {
      const resp = await API.getOrderDetail(orderId);
      if (resp.success) { S.currentOrder = resp.data; Scr.fillInvoice(); }
    } catch (e) { toast('Network error', 'error'); }
  }

  async function loadInvoiceReview(invoiceId) {
    if (!invoiceId) return;
    try {
      const resp = await API.getInvoiceReview(invoiceId);
      if (resp.success) { S.invoiceReview = resp.data; Scr.fillInvoiceReview(); }
      else toast(resp.message || 'Review not found', 'error');
    } catch (e) { toast('Network error', 'error'); }
  }

  async function loadStock() {
    try {
      const resp = await API.getStock();
      if (resp.success) { S.stock = resp.data; S._stockLoaded = true; }
    } catch (e) { console.error('Stock load:', e); }
    Scr.fillStock();
  }

  // ═══ WAREHOUSE DATA LOADERS ═══

  async function loadWhDashboard() {
    try {
      const resp = await API.getWhDashboard();
      if (resp.success) { S.whDashboard = resp.data; S._whDashLoaded = true; }
    } catch (e) { console.error('WH Dashboard:', e); }
    WScr.fillWhDashboard();
  }

  async function loadWhIncoming(force) {
    if (S._whIncomingLoaded && !force) { WScr.fillWhIncoming(); return; }
    try {
      const resp = await API.getWhIncoming();
      if (resp.success) { S.whIncoming = resp.data || []; S._whIncomingLoaded = true; }
    } catch (e) { console.error('WH Incoming:', e); }
    WScr.fillWhIncoming();
  }

  async function loadWhPickList() {
    try {
      const resp = await API.getWhPickList();
      if (resp.success) { S.whPickList = resp.data || []; S._whPickLoaded = true; }
    } catch (e) { console.error('WH Pick List:', e); }
    WScr.fillWhPickList();
  }

  async function loadWhPickDetail(orderId) {
    if (!orderId) return;
    try {
      const resp = await API.getWhPickDetail(orderId);
      if (resp.success) { S.whCurrentPick = resp.data; WScr.fillWhPickDetail(); }
      else toast(resp.message || 'Pick detail not found', 'error');
    } catch (e) { toast('Network error', 'error'); }
  }

  async function loadWhInvoiceGen(orderId) {
    if (!orderId) return;
    try {
      const resp = await API.getWhInvoiceData(orderId);
      if (resp.success) { S.whCurrentInvoice = resp.data; WScr.fillWhInvoiceGen(); WScr.fillWhInvoicePreview(); }
      else toast(resp.message || 'Invoice data not found', 'error');
    } catch (e) { toast('Network error', 'error'); }
  }

  async function loadWhInvoices() {
    try {
      const resp = await API.getWhInvoices();
      if (resp.success) { S.whInvoices = resp.data || []; S._whInvLoaded = true; }
    } catch (e) { console.error('WH Invoices:', e); }
    WScr.fillWhInvoices();
  }

  async function loadWhInvoiceDetail(invoiceId) {
    if (!invoiceId) return;
    try {
      const resp = await API.getWhInvoiceDetail(invoiceId);
      if (resp.success) { S.whCurrentInvoiceDetail = resp.data; WScr.fillWhInvoiceDetail(); }
      else toast(resp.message || 'Invoice not found', 'error');
    } catch (e) { toast('Network error', 'error'); }
  }

  async function loadWhStock() {
    try {
      const resp = await API.getWhStock();
      if (resp.success) { S.whStock = resp.data || []; S._whStockLoaded = true; }
    } catch (e) { console.error('WH Stock:', e); }
    WScr.fillWhStock();
  }

  async function loadWhTransfers() {
    try {
      const resp = await API.getWhTransfers();
      if (resp.success) { S.whTransfers = resp.data || []; S._whTransLoaded = true; }
    } catch (e) { console.error('WH Transfers:', e); }
    WScr.fillWhTransfers();
  }

  // ═══ CART ═══

  function getCartItem(pid) { return S.cart.find(c => c.product_id === pid); }

  function addToCart(product, qty = 1) {
    const idx = S.cart.findIndex(c => c.product_id === product.product_id);
    if (idx >= 0) {
      S.cart[idx].qty += qty;
    } else {
      S.cart.push({
        product_id: product.product_id,
        product_name: product.product_name,
        unit: product.unit || '',
        price: product.price || 0,
        qty,
        supplier_id: product.supplier_id || S.selectedSupplier,
        supplier_name: product.supplier_name || '',
      });
    }
  }

  function setCartQty(pid, qty) {
    const idx = S.cart.findIndex(c => c.product_id === pid);
    if (qty <= 0) {
      if (idx >= 0) S.cart.splice(idx, 1);
    } else if (idx >= 0) {
      S.cart[idx].qty = qty;
    }
  }

  function clearCart() { S.cart = []; S.headerNote = ''; }

  function getCartTotal() {
    return S.cart.reduce((sum, c) => sum + (c.price * c.qty), 0);
  }

  function getCartCount() { return S.cart.length; }

  function selectSupplier(supplierId) {
    S.selectedSupplier = supplierId;
    S._prodsLoaded = false; // force reload products for this supplier
    go('catalog');
  }

  function refreshCurrent() {
    const { route, params } = parseHash(location.hash);
    go(route || 'home', params);
  }

  // ═══ CART BADGE ═══
  function updateCartBadge() {
    const badge = document.getElementById('cart-badge');
    if (badge) badge.textContent = getCartCount();
  }

  // ═══ TOAST / DIALOG / PROFILE ═══
  function toast(msg, type = 'success') {
    const wrap = document.getElementById('toast-wrap');
    if (!wrap) return;
    const t = document.createElement('div');
    t.className = 'toast-item toast-' + type;
    t.textContent = msg;
    wrap.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateY(-10px)'; setTimeout(() => t.remove(), 300); }, 3000);
  }

  function showDialog(html) { document.getElementById('dialog-root').innerHTML = `<div class="popup-overlay show" onclick="if(event.target===this)App.closeDialog()">${html}</div>`; }
  function closeDialog() { document.getElementById('dialog-root').innerHTML = ''; }

  function showProfilePopup() {
    const s = S.session; if (!s) return;
    const initials = getInitials(s.display_name);
    const roleLabel = s.position_id ? s.position_name : s.tier_id;
    showDialog(`<div class="popup-sheet" style="width:340px">
      <div class="popup-header"><div class="popup-title">Profile</div><button class="popup-close" onclick="App.closeDialog()">✕</button></div>
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:18px">
        <div class="topbar-avatar" style="width:48px;height:48px;font-size:18px">${esc(initials)}</div>
        <div><div style="font-size:16px;font-weight:700">${esc(s.display_name)}</div><div style="font-size:12px;color:var(--t3)">${esc(s.full_name || s.display_name)}</div></div>
      </div>
      <div style="background:var(--bg3);border-radius:var(--rd);padding:14px;font-size:13px;margin-bottom:20px">
        <div style="display:flex;justify-content:space-between;padding:5px 0"><span style="color:var(--t3)">Store</span><span style="font-weight:600">${esc(getStoreName(s.store_id))}</span></div>
        <div style="display:flex;justify-content:space-between;padding:5px 0"><span style="color:var(--t3)">${s.position_id ? 'Position' : 'Tier'}</span><span style="font-weight:600">${esc(roleLabel)}</span></div>
        <div style="display:flex;justify-content:space-between;padding:5px 0"><span style="color:var(--t3)">Role</span><span style="font-weight:600">Store Staff</span></div>
      </div>
      <button class="btn btn-primary btn-full" style="margin-bottom:10px" onclick="App.closeDialog();location.href='${API.HOME_URL}'">View Full Profile</button>
      <button class="btn btn-outline btn-full" style="color:var(--red);border-color:var(--red)" onclick="App.closeDialog();API.logout()">Log out</button>
    </div>`);
  }

  // ═══ HELPERS ═══
  function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }
  const _escEl = document.createElement('div');
  function esc(str) { if (str == null) return ''; _escEl.textContent = String(str); return _escEl.innerHTML; }
  function getInitials(name) {
    if (!name) return '?';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return parts[0].substring(0, 2).toUpperCase();
  }
  function sydneyNow() { return new Date(new Date().toLocaleString('en-US', { timeZone: 'Australia/Sydney' })); }
  function fmtDate(d) { if (typeof d === 'string') return d; return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function todaySydney() { return fmtDate(sydneyNow()); }
  function fmtDateAU(str) { if (!str) return ''; const d = new Date(str.includes('T') ? str : str + 'T00:00:00'); return isNaN(d) ? '' : d.toLocaleDateString('en-AU', { day: '2-digit', month: 'short' }); }
  function fmtCurrency(n) { return '$' + Number(n || 0).toFixed(2); }
  function getStoreName(id) { if (!id) return ''; if (id === 'ALL') return 'All Stores'; const s = S.stores.find(s => s.store_id === id); return s ? s.store_name : id; }

  // ═══ PERMISSION CHECK ═══
  function hasPerm(fnId) {
    const tl = S.session?.position_id ? (S.session?.position_level || 99) : parseInt((S.session?.tier_id || 'T9').replace('T', ''));
    if (tl <= 2) return true;
    if (S.permissions.includes(fnId)) return true;
    return false;
  }

  // ═══ SESSION MONITOR ═══
  let _sessionTimer = null;
  function startSessionMonitor() {
    if (_sessionTimer) clearInterval(_sessionTimer);
    _sessionTimer = setInterval(() => {
      const exp = S.session?.expires_at; if (!exp) return;
      const rem = new Date(exp).getTime() - Date.now();
      if (rem <= 0) { stopSessionMonitor(); API.clearToken(); go('invalid-token', {}, true); toast('Session expired', 'error'); }
      else if (rem <= 10 * 60000 && rem > 9.5 * 60000) { toast('Session expires in ' + Math.round(rem / 60000) + ' min', 'warning'); }
    }, 30000);
  }
  function stopSessionMonitor() { if (_sessionTimer) { clearInterval(_sessionTimer); _sessionTimer = null; } }

  // ═══ INIT ═══
  async function init() {
    const savedHash = location.hash;
    go('loading', {}, true);
    const urlParams = new URLSearchParams(location.search);
    const urlToken = urlParams.get('token');
    if (urlToken) { API.setToken(urlToken); history.replaceState(null, '', location.pathname + location.hash); }
    const token = API.getToken();
    if (!token) { go('no-token', {}, true); return; }
    try {
      const resp = await API.initBundle();
      if (!resp.success) { API.clearToken(); go('invalid-token', {}, true); return; }
      S.session = resp.session;
      S.config = resp.config || {};
      S.permissions = resp.permissions || [];
      S.stores = resp.stores || [];
      S.suppliers = resp.suppliers || [];
      if (resp.suppliers?.length) S._suppLoaded = true;
      if (resp.session.access_level === 'no_access') { go('blocked', {}, true); return; }
      // Detect role (use position_level when available, fall back to tier parsing)
      S.role = (resp.session.role === 'warehouse' || resp.session.role === 'wh') ? 'warehouse' : 'store';
      const tl = resp.session.position_id ? (resp.session.position_level || 99) : parseInt((resp.session.tier_id || 'T9').replace('T', ''));
      S.sidebarRole = tl <= 2 ? 'admin' : S.role;
      const homeRoute = S.role === 'warehouse' ? 'wh-home' : 'home';
      const { route: hr, params: hp } = parseHash(savedHash);
      if (hr && ROUTES[hr] && !['loading', 'no-token', 'invalid-token', 'blocked'].includes(hr)) go(hr, hp, true);
      else go(homeRoute, {}, true);
      startSessionMonitor();
    } catch (err) { console.error('Init error:', err); go('invalid-token', {}, true); }
  }

  function parseHash(hash) {
    const clean = (hash || '').replace(/^#/, ''); if (!clean) return { route: '', params: {} };
    const idx = clean.indexOf('/'); if (idx === -1) return { route: clean, params: {} };
    return { route: clean.substring(0, idx), params: { id: decodeURIComponent(clean.substring(idx + 1)) } };
  }

  window.addEventListener('popstate', (e) => { if (e.state?.route && ROUTES[e.state.route]) { _fromPopstate = true; go(e.state.route, e.state.params || {}); } });
  document.addEventListener('DOMContentLoaded', init);

  return {
    S, go, toast, showDialog, closeDialog, esc, debounce, fmtCurrency, fmtDateAU, hasPerm,
    refreshCurrent, updateCartBadge,
    selectSupplier, addToCart, setCartQty, clearCart, getCartItem, getCartTotal, getCartCount,
    loadOrders, loadSuppliers, loadCatalog, loadStock,
    getStoreName, getInitials, sydneyNow, fmtDate, todaySydney,
    // Warehouse
    toggleWhSidebar, closeWhSidebar,
  };
})();
