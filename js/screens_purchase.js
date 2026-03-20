/**
 * Version 2.0.0 | 20 MAR 2026 | Siam Palette Group
 * ═══════════════════════════════════════════
 * SPG — Purchase
 * screens_purchase.js — Store Staff Screens (v3)
 * Bottom Tab Bar · Supplier-First Flow
 * ═══════════════════════════════════════════
 */

const Scr = (() => {
  const e = App.esc;

  // ═══ AUTH SCREENS ═══

  function renderLoading() {
    return `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;gap:16px">
      <div class="spinner"></div>
      <div style="font-size:var(--fs-sm);color:var(--t3)">Loading Purchase...</div>
    </div>`;
  }

  function renderNoToken() {
    return `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;gap:16px;text-align:center;padding:24px">
      <div style="font-size:48px">\ud83d\udd12</div>
      <div style="font-size:var(--fs-h2);font-weight:700">Login Required</div>
      <div style="font-size:var(--fs-sm);color:var(--t3)">Please login from SPG Home first</div>
      <a href="${API.HOME_URL}" class="btn btn-primary" style="margin-top:8px">Go to SPG Home</a>
    </div>`;
  }

  function renderInvalidToken() {
    return `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;gap:16px;text-align:center;padding:24px">
      <div style="font-size:48px">\u23f0</div>
      <div style="font-size:var(--fs-h2);font-weight:700">Session Expired</div>
      <div style="font-size:var(--fs-sm);color:var(--t3)">Your session has expired. Please login again.</div>
      <a href="${API.LOGOUT_URL}" class="btn btn-primary" style="margin-top:8px">Login Again</a>
    </div>`;
  }

  function renderBlocked() {
    return `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;gap:16px;text-align:center;padding:24px">
      <div style="font-size:48px">\ud83d\udeab</div>
      <div style="font-size:var(--fs-h2);font-weight:700">Access Denied</div>
      <div style="font-size:var(--fs-sm);color:var(--t3)">You don't have permission to access this module.</div>
      <a href="${API.HOME_URL}" class="btn btn-outline" style="margin-top:8px">Back to Home</a>
    </div>`;
  }

  // ═══ HELPERS ═══

  function statusClass(s) {
    if (!s) return 'draft';
    const l = s.toLowerCase();
    if (l === 'pending') return 'pending';
    if (l === 'approved') return 'approved';
    if (l === 'dispatched' || l === 'in transit') return 'dispatched';
    if (l === 'delivered' || l === 'completed' || l === 'received') return 'delivered';
    if (l === 'cancelled' || l === 'rejected') return 'cancelled';
    return 'draft';
  }

  function stsLabel(s) {
    if (!s) return '';
    const l = s.toLowerCase();
    if (l === 'pending') return 'Pending';
    if (l === 'approved') return 'Approved';
    if (l === 'dispatched' || l === 'in transit') return 'Dispatched';
    if (l === 'delivered' || l === 'completed') return 'Completed';
    if (l === 'received') return 'Received';
    if (l === 'cancelled') return 'Cancelled';
    if (l === 'rejected') return 'Rejected';
    return s;
  }

  function supplierIcon(s) {
    return s?.logo || s?.icon || '\ud83c\udfed';
  }

  function supplierBg(s) {
    const icons = { '\ud83c\uddf9\ud83c\udded': '#fef2f2', '\ud83c\uddef\ud83c\uddf5': '#faf5ff', '\ud83c\uddee\ud83c\uddf9': '#fffbeb', '\ud83d\uded2': '#f0fdf4' };
    return icons[supplierIcon(s)] || '#eff6ff';
  }

  // ═══ S0: SUPPLIER SELECT (Entry Point) ═══

  function renderSuppliers() {
    const count = App.getCartCount();
    return `<div class="toolbar">
      <div class="toolbar-title">\u0e2a\u0e31\u0e48\u0e07\u0e02\u0e2d\u0e07</div>
      <div class="topbar-right">
        <span style="font-size:16px;cursor:pointer;position:relative" onclick="App.go('cart')">\ud83d\uded2${count > 0 ? `<span style="position:absolute;top:-4px;right:-6px;background:var(--red);color:#fff;font-size:8px;width:14px;height:14px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700">${count}</span>` : ''}</span>
      </div>
    </div>
    <div class="content" id="supp-content">
      <div class="skel-card skel"></div><div class="skel-card skel"></div><div class="skel-card skel"></div>
    </div>`;
  }

  function fillSuppliers() {
    const ct = document.getElementById('supp-content');
    if (!ct) return;
    const list = App.S.suppliers || [];
    if (!list.length) {
      ct.innerHTML = `<div class="empty"><div class="empty-icon">\ud83c\udfed</div><div class="empty-title">No Suppliers</div><div class="empty-desc">No suppliers available yet.</div></div>`;
      return;
    }
    const regular = list.filter(s => !s.is_self_buy);
    const selfBuy = list.filter(s => s.is_self_buy);

    ct.innerHTML = `
      <div style="font-size:14px;font-weight:800;margin-bottom:2px">\u0e40\u0e25\u0e37\u0e2d\u0e01 Supplier</div>
      <div style="font-size:var(--fs-xs);color:var(--t3);margin-bottom:var(--sp-sm)">\u0e40\u0e25\u0e37\u0e2d\u0e01 supplier \u0e17\u0e35\u0e48\u0e15\u0e49\u0e2d\u0e07\u0e01\u0e32\u0e23\u0e2a\u0e31\u0e48\u0e07\u0e02\u0e2d\u0e07\u0e01\u0e48\u0e2d\u0e19</div>
      <input type="text" class="search-input" placeholder="\ud83d\udd0d \u0e04\u0e49\u0e19\u0e2b\u0e32 supplier..." oninput="Scr.filterSuppliers(this.value)" style="margin-bottom:var(--sp-sm)">
      <div id="supp-list">
        <div style="font-size:9px;font-weight:600;color:var(--t3);text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px">Suppliers \u0e17\u0e35\u0e48\u0e43\u0e0a\u0e49\u0e1b\u0e23\u0e30\u0e08\u0e33</div>
        ${renderSupplierCards(regular)}
        ${selfBuy.length ? `
          <div style="font-size:9px;font-weight:600;color:var(--t3);text-transform:uppercase;letter-spacing:.5px;margin:var(--sp-sm) 0 6px">Retail / Self-Buy</div>
          ${renderSelfBuyCards(selfBuy)}
        ` : ''}
      </div>
      <div class="note-box info" style="margin-top:var(--sp-sm)">\ud83d\udca1 <b>\u0e2a\u0e31\u0e48\u0e07\u0e2b\u0e25\u0e32\u0e22 supplier?</b> \u0e2a\u0e31\u0e48\u0e07\u0e17\u0e35\u0e25\u0e30 supplier \u2192 \u0e41\u0e15\u0e48\u0e25\u0e30 supplier \u0e08\u0e30\u0e2a\u0e23\u0e49\u0e32\u0e07 Request \u0e41\u0e22\u0e01</div>
    `;
  }

  function renderSupplierCards(list) {
    return list.map(s => {
      const ic = supplierIcon(s);
      const bg = supplierBg(s);
      const sel = App.S.selectedSupplier === s.supplier_id;
      return `<div class="sup-card${sel ? ' sel' : ''}" onclick="App.selectSupplier('${e(s.supplier_id)}')">
        <div class="sup-ic" style="background:${bg}">${ic}</div>
        <div class="sup-info">
          <div class="sup-nm">${e(s.supplier_name)}</div>
          <div class="sup-meta">${s.lead_time ? 'Lead: ' + e(s.lead_time) + ' \u00b7 ' : ''}${s.product_count || 0} items${s.categories ? ' \u00b7 ' + e(s.categories) : ''}</div>
        </div>
        <div class="sup-cnt">${s.product_count || 0} \u2192</div>
      </div>`;
    }).join('');
  }

  function renderSelfBuyCards(list) {
    return list.map(s => {
      const ic = supplierIcon(s);
      return `<div class="sup-card" style="border-style:dashed" onclick="App.selectSupplier('${e(s.supplier_id)}')">
        <div class="sup-ic" style="background:#f0fdf4">${ic}</div>
        <div class="sup-info">
          <div class="sup-nm" style="color:var(--orange)">${e(s.supplier_name)}</div>
          <div class="sup-meta">Self-buy \u00b7 \u0e08\u0e30\u0e16\u0e39\u0e01 flag \u0e40\u0e1b\u0e47\u0e19 self-buy \u0e2d\u0e31\u0e15\u0e42\u0e19\u0e21\u0e31\u0e15\u0e34</div>
        </div>
        <div style="font-size:9px;color:var(--orange);font-weight:600">Self-Buy</div>
      </div>`;
    }).join('');
  }

  function filterSuppliers(q) {
    const el = document.getElementById('supp-list');
    if (!el) return;
    const list = App.S.suppliers || [];
    if (!q) { fillSuppliers(); return; }
    const ql = q.toLowerCase();
    const filtered = list.filter(s =>
      (s.supplier_name || '').toLowerCase().includes(ql) ||
      (s.categories || '').toLowerCase().includes(ql)
    );
    el.innerHTML = renderSupplierCards(filtered);
  }

  // ═══ S1: CATALOG (filtered by Supplier) ═══

  function renderCatalog() {
    const supp = (App.S.suppliers || []).find(s => s.supplier_id === App.S.selectedSupplier);
    const suppName = supp ? e(supp.supplier_name) : 'Catalog';
    const suppIc = supp ? supplierIcon(supp) : '\ud83c\udfed';
    const count = App.getCartCount();
    return `<div class="toolbar">
      <button class="toolbar-back" onclick="App.go('home')">\u2190</button>
      <div class="toolbar-title">${suppName}</div>
      <div class="topbar-right">
        <span style="font-size:16px;cursor:pointer;position:relative" onclick="App.go('cart')">\ud83d\uded2${count > 0 ? `<span style="position:absolute;top:-4px;right:-6px;background:var(--red);color:#fff;font-size:8px;width:14px;height:14px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700" id="cart-badge">${count}</span>` : ''}</span>
      </div>
    </div>
    <div style="flex-shrink:0;background:var(--bg);padding:var(--sp-sm) var(--sp-lg)">
      ${supp ? `<div class="sup-badge">
        <span style="font-size:14px">${suppIc}</span>
        <div style="flex:1"><div style="font-size:10px;font-weight:700;color:var(--acc)">${suppName}</div><div style="font-size:8px;color:var(--t3)">${supp.product_count || 0} items${supp.lead_time ? ' \u00b7 Lead: ' + e(supp.lead_time) : ''}</div></div>
        <span style="font-size:9px;color:var(--acc);cursor:pointer;font-weight:600" onclick="App.go('home')">\u0e40\u0e1b\u0e25\u0e35\u0e48\u0e22\u0e19</span>
      </div>` : ''}
      <input type="text" class="search-input" placeholder="\ud83d\udd0d Search products..." oninput="Scr.searchProducts(this.value)" style="margin-bottom:6px" id="cat-search">
      <div class="cat-chips" id="cat-chips-wrap"></div>
      <div style="font-size:var(--fs-xs);color:var(--t3)" id="cat-count"></div>
    </div>
    <div class="content" id="cat-content" style="padding-bottom:60px">
      <div class="skel-card skel"></div><div class="skel-card skel"></div>
    </div>
    <div class="float-bar" id="cat-cart-bar" style="display:none">
      <div style="flex:1"><div style="font-size:var(--fs-xs);color:var(--t3)">Cart${supp ? ' (' + suppName + ')' : ''}</div><div style="font-size:13px;font-weight:800;color:var(--acc)" id="cart-summary">0 items</div></div>
      <button class="btn btn-primary" style="padding:8px 16px;border-radius:var(--rd-pill)" onclick="App.go('cart')">View Cart \u2192</button>
    </div>`;
  }

  function fillCatalog() {
    const catWrap = document.getElementById('cat-chips-wrap');
    if (catWrap) {
      const cats = extractCategories(App.S.products || []);
      catWrap.innerHTML = `<span class="cat-chip${App.S.productFilter === 'all' ? ' active' : ''}" onclick="Scr.filterCat('all')">All</span>` +
        cats.map(c => `<span class="cat-chip${App.S.productFilter === c ? ' active' : ''}" onclick="Scr.filterCat('${e(c)}')">${e(c)}</span>`).join('');
    }
    renderProductGrid();
    updateCartBar();
  }

  function extractCategories(products) {
    const set = new Set();
    products.forEach(p => { if (p.category) set.add(p.category); });
    return [...set].sort();
  }

  function renderProductGrid() {
    const ct = document.getElementById('cat-content');
    if (!ct) return;
    let list = App.S.products || [];
    if (App.S.productFilter !== 'all') list = list.filter(p => p.category === App.S.productFilter);
    if (App.S.productSearch) {
      const q = App.S.productSearch.toLowerCase();
      list = list.filter(p => (p.product_name || '').toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q));
    }
    const countEl = document.getElementById('cat-count');
    if (countEl) {
      const suppName = (App.S.suppliers || []).find(s => s.supplier_id === App.S.selectedSupplier)?.supplier_name || '';
      countEl.textContent = `${list.length} products from ${suppName}`;
    }
    if (!list.length) {
      ct.innerHTML = `<div class="empty"><div class="empty-icon">\ud83d\udce6</div><div class="empty-title">No Products</div><div class="empty-desc">Try a different category or search</div></div>`;
      return;
    }
    ct.innerHTML = `<div class="product-grid">${list.map(p => {
      const oos = (p.stock ?? 999) <= 0;
      const low = !oos && (p.stock ?? 999) <= (p.min_stock || 5);
      const inCart = App.getCartItem(p.product_id);
      return `<div class="pcard" onclick="App.go('product',{id:'${e(p.product_id)}'})">
        <div class="pcard-img${oos ? ' style=background:var(--red-bg)' : ''}">${e(p.icon || '\ud83d\udce6')}${oos ? '<span class="oos">OUT</span>' : ''}</div>
        <div class="pcard-body">
          <div class="pcard-name">${e(p.product_name)}</div>
          <div class="pcard-sku">${e(p.sku || '')}</div>
          <div class="pcard-price"${oos ? ' style="color:var(--t4)"' : ''}>$${Number(p.price || 0).toFixed(2)}</div>
          <div class="pcard-stock" style="color:var(--${oos ? 'red' : low ? 'orange' : 'green'})">${oos ? 'Out of stock' : low ? 'Low: ' + p.stock : 'In stock: ' + (p.stock ?? '')}</div>
        </div>
        ${oos
          ? `<button class="pcard-btn dis" disabled onclick="event.stopPropagation()">Out of stock</button>`
          : `<button class="pcard-btn" onclick="event.stopPropagation();Scr.quickAdd('${e(p.product_id)}')">${inCart ? '\u2713 In cart (' + inCart.qty + ')' : '+ Add to Cart'}</button>`
        }
      </div>`;
    }).join('')}</div>`;
  }

  function quickAdd(productId) {
    const p = (App.S.products || []).find(x => x.product_id === productId);
    if (!p || (p.stock ?? 999) <= 0) return;
    const existing = App.getCartItem(productId);
    if (existing) App.setCartQty(productId, existing.qty + 1);
    else App.addToCart(p, 1);
    renderProductGrid();
    updateCartBar();
    App.updateCartBadge();
    App.toast(`${p.product_name} added`, 'success');
  }

  function updateCartBar() {
    const bar = document.getElementById('cat-cart-bar');
    const sum = document.getElementById('cart-summary');
    if (!bar || !sum) return;
    const count = App.getCartCount();
    if (count > 0) {
      bar.style.display = 'flex';
      sum.textContent = `${count} items \u00b7 ${App.fmtCurrency(App.getCartTotal())}`;
    } else {
      bar.style.display = 'none';
    }
  }

  function searchProducts(q) { App.S.productSearch = q; renderProductGrid(); }

  function filterCat(cat) {
    App.S.productFilter = cat;
    const catWrap = document.getElementById('cat-chips-wrap');
    if (catWrap) {
      const cats = extractCategories(App.S.products || []);
      catWrap.innerHTML = `<span class="cat-chip${cat === 'all' ? ' active' : ''}" onclick="Scr.filterCat('all')">All</span>` +
        cats.map(c => `<span class="cat-chip${cat === c ? ' active' : ''}" onclick="Scr.filterCat('${e(c)}')">${e(c)}</span>`).join('');
    }
    renderProductGrid();
  }

  // ═══ S2: PRODUCT DETAIL ═══

  let _pdProduct = null;

  function renderProduct(p) {
    return `<div class="toolbar">
      <button class="toolbar-back" onclick="App.go('catalog')">\u2190</button>
      <div class="toolbar-title">Product Detail</div>
    </div>
    <div class="content" id="pd-content">
      <div class="skel" style="height:160px;margin-bottom:var(--sp-sm)"></div>
      <div class="skel-card skel"></div>
    </div>`;
  }

  function fillProduct(data) {
    _pdProduct = data;
    const ct = document.getElementById('pd-content');
    if (!ct || !data) return;
    const p = data;
    const oos = (p.stock ?? 999) <= 0;
    const inCart = App.getCartItem(p.product_id);
    const qty = inCart ? inCart.qty : (p.min_order || 1);
    const suppName = (App.S.suppliers || []).find(s => s.supplier_id === p.supplier_id)?.supplier_name || p.supplier_name || '';

    ct.innerHTML = `
      <div style="height:150px;background:var(--bg3);border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:52px;margin-bottom:var(--sp-sm)">${e(p.icon || '\ud83d\udce6')}</div>
      <div style="background:var(--bg);border:1px solid var(--bd);border-radius:var(--rd-lg);padding:14px 16px;margin-bottom:var(--sp-sm)">
        <div style="font-size:15px;font-weight:800;margin-bottom:2px">${e(p.product_name)}</div>
        <div style="font-size:var(--fs-xs);color:var(--t3);margin-bottom:6px">SKU: ${e(p.sku || '')} \u00b7 Supplier: <b style="color:var(--acc)">${e(suppName)}</b></div>
        <div style="font-size:22px;font-weight:800;color:var(--acc)">$${Number(p.price || 0).toFixed(2)} <span style="font-size:var(--fs-xs);color:var(--t3);font-weight:400">/ ${e(p.unit || 'Unit')}</span></div>
        <div style="font-size:var(--fs-xs);color:var(--${oos ? 'red' : 'green'});font-weight:500;margin-top:2px">${oos ? '\u2717 Out of stock' : '\u2713 In stock: ' + (p.stock ?? '') + ' ' + e(p.unit || '')}</div>
      </div>
      <div style="background:var(--bg);border:1px solid var(--bd);border-radius:var(--rd-lg);padding:14px 16px;margin-bottom:var(--sp-sm)">
        <div style="font-size:var(--fs-sm);font-weight:700;margin-bottom:4px">Details</div>
        <div class="pd-info-row"><span style="color:var(--t3)">Unit</span><span>${e(p.unit || '-')}</span></div>
        <div class="pd-info-row"><span style="color:var(--t3)">Pack Size</span><span>${e(p.pack_size || '-')}</span></div>
        <div class="pd-info-row"><span style="color:var(--t3)">Lead Time</span><span>${e(p.lead_time || '-')}</span></div>
        <div class="pd-info-row"><span style="color:var(--t3)">Last Order</span><span>${p.last_ordered ? App.fmtDateAU(p.last_ordered) : '-'}</span></div>
        <div class="pd-info-row" style="border:none"><span style="color:var(--t3)">Origin</span><span>${e(p.origin || '-')}</span></div>
      </div>
      ${oos ? '' : `<div style="display:flex;gap:var(--sp-sm);align-items:center;margin-top:var(--sp-md)">
        <div class="qty-wrap">
          <button class="qty-btn" onclick="Scr.pdQty(-1)">\u2212</button>
          <span class="qty-val" id="pd-qty">${qty}</span>
          <button class="qty-btn" onclick="Scr.pdQty(1)">+</button>
        </div>
        <button class="btn btn-primary" style="flex:1;padding:10px;border-radius:var(--rd-lg);font-size:13px" onclick="Scr.pdAddToCart()" id="pd-add-btn">\ud83d\uded2 ${inCart ? 'Update' : 'Add to Cart'}</button>
      </div>`}
    `;
  }

  function pdQty(delta) {
    if (!_pdProduct) return;
    const el = document.getElementById('pd-qty');
    if (!el) return;
    const min = _pdProduct.min_order || 1;
    let qty = parseInt(el.textContent) + delta;
    if (qty < min) qty = min;
    el.textContent = qty;
  }

  function pdAddToCart() {
    if (!_pdProduct) return;
    const el = document.getElementById('pd-qty');
    const qty = el ? parseInt(el.textContent) : 1;
    const existing = App.getCartItem(_pdProduct.product_id);
    if (existing) App.setCartQty(_pdProduct.product_id, qty);
    else App.addToCart(_pdProduct, qty);
    App.toast(`${_pdProduct.product_name} \u00b7 ${qty} ${_pdProduct.unit || ''} added`, 'success');
    const btn = document.getElementById('pd-add-btn');
    if (btn) btn.textContent = `\ud83d\uded2 Update`;
  }

  // ═══ S3: CART (scoped to supplier) ═══

  function renderCart() {
    const cart = App.S.cart || [];
    if (!cart.length) {
      return `<div class="toolbar">
        <button class="toolbar-back" onclick="App.go('catalog')">\u2190</button>
        <div class="toolbar-title">Cart</div>
      </div>
      <div class="content">
        <div class="empty"><div class="empty-icon">\ud83d\uded2</div><div class="empty-title">Cart is Empty</div><div class="empty-desc">Add products from the catalog</div>
        <button class="btn btn-primary" style="margin-top:var(--sp-md)" onclick="App.go('home')">Browse Catalog</button></div>
      </div>`;
    }
    const supp = (App.S.suppliers || []).find(s => s.supplier_id === App.S.selectedSupplier);
    const suppName = supp ? e(supp.supplier_name) : '';
    const suppIc = supp ? supplierIcon(supp) : '';
    const subtotal = App.getCartTotal();
    const gst = subtotal * 0.1;
    const total = subtotal + gst;
    const totalPcs = cart.reduce((s, c) => s + c.qty, 0);

    return `<div class="toolbar">
      <button class="toolbar-back" onclick="App.go('catalog')">\u2190</button>
      <div class="toolbar-title">Cart</div>
      <div class="topbar-right"><span style="font-size:var(--fs-xs);color:var(--red);cursor:pointer;font-weight:600" onclick="Scr.clearCartConfirm()">Clear All</span></div>
    </div>
    <div class="content" id="cart-content" style="padding-bottom:60px">
      ${suppName ? `<div style="display:flex;align-items:center;gap:6px;padding:5px 8px;background:var(--acc2);border-radius:var(--rd);margin-bottom:var(--sp-sm);font-size:10px;font-weight:600;color:var(--acc)">${suppIc} ${suppName} \u00b7 ${cart.length} items</div>` : ''}
      <div style="background:var(--bg);border-radius:var(--rd-lg);border:1px solid var(--bd2);overflow:hidden;margin-bottom:var(--sp-sm)">
        ${cart.map((c, i) => `
          <div style="display:flex;align-items:center;gap:8px;padding:8px 10px;${i < cart.length - 1 ? 'border-bottom:1px solid var(--bd2)' : ''}">
            <span style="font-size:16px">${e(c.icon || '\ud83d\udce6')}</span>
            <div style="flex:1;min-width:0">
              <div style="font-size:var(--fs-sm);font-weight:600">${e(c.product_name)}</div>
              <div style="font-size:var(--fs-xs);color:var(--t3)">${App.fmtCurrency(c.price)} \u00d7 ${c.qty}</div>
            </div>
            <div style="font-weight:700;font-size:var(--fs-sm)">${App.fmtCurrency(c.price * c.qty)}</div>
            <div class="cart-qty">
              <button onclick="Scr.cartQty('${e(c.product_id)}',-1)">\u2212</button>
              <span class="v">${c.qty}</span>
              <button onclick="Scr.cartQty('${e(c.product_id)}',1)">+</button>
            </div>
          </div>
        `).join('')}
      </div>
      <div style="background:var(--bg);border:1px solid var(--bd2);border-radius:var(--rd);padding:10px 14px;margin-bottom:var(--sp-sm)">
        <div style="font-size:var(--fs-xs);font-weight:600;color:var(--t3);margin-bottom:3px">Note (optional)</div>
        <textarea class="inp" style="height:36px;resize:none;font-size:var(--fs-xs)" placeholder="e.g. \u0e15\u0e49\u0e2d\u0e07\u0e01\u0e32\u0e23\u0e14\u0e48\u0e27\u0e19, \u0e2a\u0e48\u0e07\u0e01\u0e48\u0e2d\u0e19 Friday" oninput="App.S.headerNote=this.value">${e(App.S.headerNote)}</textarea>
      </div>
      <div class="totals-box">
        <div class="totals-row"><span>Subtotal (${cart.length} items, ${totalPcs} pcs)</span><span style="font-weight:600">${App.fmtCurrency(subtotal)}</span></div>
        <div class="totals-row" style="color:var(--t3)"><span>GST (10%)</span><span>${App.fmtCurrency(gst)}</span></div>
        <div class="totals-divider"></div>
        <div class="totals-total"><span>Total</span><span style="color:var(--acc)">${App.fmtCurrency(total)}</span></div>
      </div>
      <div class="note-box info">\ud83d\udccc Request \u0e19\u0e35\u0e49\u0e08\u0e30\u0e2a\u0e48\u0e07\u0e43\u0e2b\u0e49 Purchase Officer \u0e15\u0e23\u0e27\u0e08\u0e2a\u0e2d\u0e1a\u0e01\u0e48\u0e2d\u0e19\u0e2a\u0e23\u0e49\u0e32\u0e07 PO \u0e43\u0e2b\u0e49 ${suppName}</div>
    </div>
    <div class="float-bar">
      <button class="btn btn-primary btn-full" style="padding:10px;border-radius:var(--rd-lg);font-size:13px" onclick="Scr.submitOrder()">Submit Request \u2192</button>
    </div>`;
  }

  function cartQty(pid, delta) {
    const item = App.getCartItem(pid);
    if (!item) return;
    App.setCartQty(pid, item.qty + delta <= 0 ? 0 : item.qty + delta);
    const main = document.querySelector('.shell-main');
    if (main) main.innerHTML = renderCart();
  }

  function clearCartConfirm() {
    App.showDialog(`<div class="popup-sheet" style="width:320px;text-align:center">
      <div style="font-size:36px;margin-bottom:8px">\ud83d\uddd1\ufe0f</div>
      <div style="font-size:15px;font-weight:700;margin-bottom:4px">Clear Cart?</div>
      <div style="font-size:var(--fs-sm);color:var(--t3);margin-bottom:var(--sp-md)">\u0e25\u0e1a\u0e2a\u0e34\u0e19\u0e04\u0e49\u0e32\u0e17\u0e31\u0e49\u0e07\u0e2b\u0e21\u0e14\u0e2d\u0e2d\u0e01\u0e08\u0e32\u0e01\u0e15\u0e30\u0e01\u0e23\u0e49\u0e32</div>
      <div style="display:flex;gap:8px">
        <button class="btn btn-outline" style="flex:1" onclick="App.closeDialog()">Cancel</button>
        <button class="btn btn-danger" style="flex:1" onclick="App.clearCart();App.closeDialog();App.go('cart')">Clear All</button>
      </div>
    </div>`);
  }

  async function submitOrder() {
    const cart = App.S.cart || [];
    if (!cart.length) return;
    try {
      const resp = await API.createOrder({
        items: cart.map(c => ({ product_id: c.product_id, qty: c.qty, price: c.price, supplier_id: c.supplier_id })),
        note: App.S.headerNote,
      });
      if (resp.success) {
        App.S.lastOrderId = resp.data?.order_id || '';
        App.S.lastOrderTotal = App.getCartTotal() * 1.1;
        App.S.lastOrderCount = cart.length;
        App.S.lastOrderPcs = cart.reduce((s, c) => s + c.qty, 0);
        App.S.lastSupplierName = (App.S.suppliers || []).find(s => s.supplier_id === App.S.selectedSupplier)?.supplier_name || '';
        App.clearCart();
        App.S._ordersLoaded = false;
        App.go('confirmed', {}, true);
      } else {
        App.toast(resp.message || 'Submit failed', 'error');
      }
    } catch (err) { App.toast('Network error', 'error'); }
  }

  // ═══ S4: ORDER CONFIRMED ═══

  function renderConfirmed() {
    const orderId = App.S.lastOrderId || 'REQ-XXXX';
    const total = App.S.lastOrderTotal || 0;
    const count = App.S.lastOrderCount || 0;
    const pcs = App.S.lastOrderPcs || 0;
    const suppName = App.S.lastSupplierName || '';
    const storeName = App.getStoreName(App.S.session?.store_id);

    return `<div class="content">
      <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px 20px;min-height:70vh">
        <div style="width:48px;height:48px;background:var(--green-bg);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:24px;margin-bottom:10px">\u2713</div>
        <div style="font-size:18px;font-weight:800;margin-bottom:2px">Request Submitted!</div>
        <div style="font-size:var(--fs-sm);color:var(--t3);margin-bottom:14px">Waiting for Purchase Officer review</div>
        <div style="background:var(--bg);border:1px solid var(--bd2);border-radius:var(--rd-lg);padding:12px 16px;width:100%;margin-bottom:14px">
          <div style="font-size:var(--fs-xs);color:var(--t3)">Request Number</div>
          <div style="font-size:20px;font-weight:800;color:var(--acc)">${e(orderId)}</div>
          <div style="height:1px;background:var(--bd2);margin:8px 0"></div>
          <div style="display:flex;justify-content:space-between;font-size:var(--fs-xs);margin-bottom:2px"><span style="color:var(--t3)">Store</span><span>${e(storeName)}</span></div>
          ${suppName ? `<div style="display:flex;justify-content:space-between;font-size:var(--fs-xs);margin-bottom:2px"><span style="color:var(--t3)">Supplier</span><span style="font-weight:600;color:var(--acc)">${e(suppName)}</span></div>` : ''}
          <div style="display:flex;justify-content:space-between;font-size:var(--fs-xs);margin-bottom:2px"><span style="color:var(--t3)">Items</span><span>${count} items (${pcs} pcs)</span></div>
          <div style="display:flex;justify-content:space-between;font-size:var(--fs-xs)"><span style="color:var(--t3)">Total (inc GST)</span><span style="font-weight:700;color:var(--acc)">${App.fmtCurrency(total)}</span></div>
        </div>
        <button class="btn btn-primary" style="width:100%;padding:9px;border-radius:var(--rd-lg);margin-bottom:6px" onclick="App.go('order-detail',{id:'${e(orderId)}'})">View Request Detail</button>
        <button class="btn btn-outline" style="width:100%;padding:9px;border-radius:var(--rd-lg)" onclick="App.go('home')">\u0e2a\u0e31\u0e48\u0e07 Supplier \u0e2d\u0e37\u0e48\u0e19</button>
      </div>
    </div>`;
  }

  // ═══ S5: MY ORDERS ═══

  let _orderFilter = 'all';

  function renderOrders() {
    return `<div class="toolbar"><div class="toolbar-title">My Orders</div></div>
    <div class="content" id="orders-content"><div class="skel-card skel"></div><div class="skel-card skel"></div></div>`;
  }

  function fillOrders() {
    const ct = document.getElementById('orders-content');
    if (!ct) return;
    const all = App.S.orders || [];
    if (!all.length) {
      ct.innerHTML = `<div class="empty"><div class="empty-icon">\ud83d\udccb</div><div class="empty-title">No Orders Yet</div><div class="empty-desc">Your purchase orders will appear here</div></div>`;
      return;
    }
    const counts = {
      pending: all.filter(o => (o.status || '').toLowerCase() === 'pending').length,
      approved: all.filter(o => (o.status || '').toLowerCase() === 'approved').length,
      dispatched: all.filter(o => { const s = (o.status || '').toLowerCase(); return s === 'dispatched' || s === 'in transit'; }).length,
      completed: all.filter(o => { const s = (o.status || '').toLowerCase(); return s === 'completed' || s === 'delivered' || s === 'received'; }).length,
    };

    let filtered = all;
    if (_orderFilter === 'pending') filtered = all.filter(o => (o.status || '').toLowerCase() === 'pending');
    else if (_orderFilter === 'approved') filtered = all.filter(o => (o.status || '').toLowerCase() === 'approved');
    else if (_orderFilter === 'dispatched') filtered = all.filter(o => { const s = (o.status || '').toLowerCase(); return s === 'dispatched' || s === 'in transit'; });
    else if (_orderFilter === 'completed') filtered = all.filter(o => { const s = (o.status || '').toLowerCase(); return s === 'completed' || s === 'delivered' || s === 'received'; });

    ct.innerHTML = `
      <div class="filter-chips">
        <span class="filter-chip${_orderFilter === 'all' ? ' active' : ''}" onclick="Scr.filterOrders('all')">All</span>
        <span class="filter-chip${_orderFilter === 'pending' ? ' active' : ''}" onclick="Scr.filterOrders('pending')">Pending${counts.pending ? ' (' + counts.pending + ')' : ''}</span>
        <span class="filter-chip${_orderFilter === 'approved' ? ' active' : ''}" onclick="Scr.filterOrders('approved')">Approved${counts.approved ? ' (' + counts.approved + ')' : ''}</span>
        <span class="filter-chip${_orderFilter === 'dispatched' ? ' active' : ''}" onclick="Scr.filterOrders('dispatched')">Dispatched${counts.dispatched ? ' (' + counts.dispatched + ')' : ''}</span>
        <span class="filter-chip${_orderFilter === 'completed' ? ' active' : ''}" onclick="Scr.filterOrders('completed')">Completed${counts.completed ? ' (' + counts.completed + ')' : ''}</span>
      </div>
      ${filtered.length ? filtered.map(o => {
        const st = (o.status || '').toLowerCase();
        const isDispatched = st === 'dispatched' || st === 'in transit';
        return `<div class="act-card" style="cursor:pointer" onclick="App.go('order-detail',{id:'${e(o.order_id)}'})">
          <div style="display:flex;justify-content:space-between;margin-bottom:3px">
            <span style="font-size:12px;font-weight:700">${e(o.order_id)}</span>
            <span class="sts sts-${statusClass(o.status)}">${stsLabel(o.status)}</span>
          </div>
          <div style="display:flex;align-items:center;gap:4px;font-size:9px;color:var(--t3);margin-bottom:3px">${e(o.supplier_icon || '')} ${e(o.supplier_names || o.supplier_name || '')} \u00b7 ${App.fmtDateAU(o.created_at)}</div>
          <div style="display:flex;justify-content:space-between;font-size:10px"><span>${o.item_count || 0} items</span><span style="font-weight:700;color:var(--acc)">${App.fmtCurrency(o.total)}</span></div>
          ${isDispatched ? `<div style="font-size:9px;color:var(--blue);margin-top:2px">\ud83d\ude9a Dispatched \u2014 tap to receive</div>` : ''}
        </div>`;
      }).join('') : `<div class="empty" style="padding:20px"><div class="empty-desc">No orders in this filter</div></div>`}
    `;
  }

  function filterOrders(f) { _orderFilter = f; fillOrders(); }

  // ═══ S6: TRACK ORDER (Order Detail) ═══

  function renderOrderDetail(p) {
    return `<div class="toolbar">
      <button class="toolbar-back" onclick="App.go('orders')">\u2190</button>
      <div class="toolbar-title">Track Order</div>
    </div>
    <div class="content" id="od-content">
      <div class="skel-card skel"></div><div class="skel-card skel"></div>
    </div>`;
  }

  function fillOrderDetail() {
    const ct = document.getElementById('od-content');
    if (!ct) return;
    const data = App.S.currentOrder;
    if (!data) return;
    const o = data.order || data;
    const items = data.items || [];
    const tracking = data.tracking || [];
    const subtotal = items.reduce((s, i) => s + (i.price || 0) * (i.qty_ordered || i.qty || 0), 0);
    const gst = subtotal * 0.1;
    const total = o.total || (subtotal + gst);

    // Progress bar: 4 steps — Ordered, Approved, Dispatched, Received
    const st = (o.status || '').toLowerCase();
    const steps = ['ordered', 'approved', 'dispatched', 'received'];
    const stepLabels = ['Ordered', 'Approved', 'Dispatched', 'Received'];
    let activeIdx = 0;
    if (st === 'approved') activeIdx = 1;
    else if (st === 'dispatched' || st === 'in transit') activeIdx = 2;
    else if (st === 'completed' || st === 'delivered' || st === 'received') activeIdx = 3;

    const progressBar = `<div style="display:flex;gap:3px;margin:8px 0 4px">${steps.map((_, i) =>
      `<div style="flex:1;height:3px;border-radius:2px;background:${i <= activeIdx ? 'var(--green)' : 'var(--bd2)'}"></div>`
    ).join('')}</div>
    <div style="display:flex;justify-content:space-between;font-size:8px;color:var(--t3)">${stepLabels.map((label, i) =>
      `<span${i === activeIdx ? ' style="color:var(--blue);font-weight:600"' : ''}>${label}</span>`
    ).join('')}</div>`;

    ct.innerHTML = `
      <div style="background:var(--bg);border:1px solid var(--bd);border-radius:var(--rd-lg);padding:14px 16px;margin-bottom:var(--sp-sm)">
        <div style="display:flex;justify-content:space-between;margin-bottom:4px">
          <div><div style="font-size:14px;font-weight:800">${e(o.order_id)}</div><div style="font-size:9px;color:var(--t3)">${e(o.supplier_icon || '')} ${e(o.supplier_name || '')} \u00b7 ${e(App.getStoreName(o.store_id))}</div></div>
          <span class="sts sts-${statusClass(o.status)}">${stsLabel(o.status)}</span>
        </div>
        ${progressBar}
      </div>

      ${tracking.length ? `<div style="background:var(--bg);border:1px solid var(--bd);border-radius:var(--rd-lg);padding:14px 16px;margin-bottom:var(--sp-sm)">
        <div style="font-size:var(--fs-sm);font-weight:700;margin-bottom:6px">Timeline</div>
        <div class="timeline">${tracking.map(t => `
          <div class="tl-item ${t.state || 'wait'}"><div class="tl-title">${e(t.title)}</div><div class="tl-desc">${e(t.desc || '')}</div></div>
        `).join('')}</div>
      </div>` : ''}

      ${o.po_id ? `<div style="background:var(--blue-bg);border:1px solid var(--blue-bg);border-radius:var(--rd-lg);padding:12px 16px;margin-bottom:var(--sp-sm);cursor:pointer" onclick="App.go('po-view',{id:'${e(o.order_id)}'})">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div><div style="font-size:10px;font-weight:700;color:var(--blue)">\ud83d\udccb PO \u0e17\u0e35\u0e48\u0e40\u0e01\u0e35\u0e48\u0e22\u0e27\u0e02\u0e49\u0e2d\u0e07</div><div style="font-size:12px;font-weight:800">${e(o.po_id)}</div></div>
          <span class="sts sts-dispatched">See Only</span>
        </div>
        <div style="font-size:9px;color:var(--t3);margin-top:2px">${e(o.supplier_name || '')} \u00b7 ${App.fmtCurrency(total)} inc GST</div>
      </div>` : ''}

      <div style="background:var(--bg);border:1px solid var(--bd);border-radius:var(--rd-lg);padding:14px 16px;margin-bottom:var(--sp-sm)">
        <div style="font-size:var(--fs-sm);font-weight:700;margin-bottom:6px">Items (${items.length})</div>
        ${items.map(i => `
          <div class="ir">
            <div class="ir-icon">${e(i.icon || '\ud83d\udce6')}</div>
            <div class="ir-info">
              <div class="ir-name">${e(i.product_name)}</div>
              <div class="ir-sub">${App.fmtCurrency(i.price)} \u00d7 ${i.qty_ordered || i.qty || 0}</div>
            </div>
            <div class="ir-val" style="font-size:var(--fs-sm);font-weight:700">${App.fmtCurrency((i.price || 0) * (i.qty_ordered || i.qty || 0))}</div>
          </div>
        `).join('')}
      </div>

      <div class="totals-box">
        <div class="totals-row"><span>Subtotal</span><span>${App.fmtCurrency(subtotal)}</span></div>
        <div class="totals-row" style="color:var(--t3)"><span>GST (10%)</span><span>${App.fmtCurrency(gst)}</span></div>
        <div class="totals-divider"></div>
        <div class="totals-total"><span>Total</span><span style="color:var(--acc)">${App.fmtCurrency(total)}</span></div>
      </div>
    `;
  }

  // ═══ S7: RECEIVE LIST ═══

  function renderReceive() {
    return `<div class="toolbar"><div class="toolbar-title">Receive Goods</div></div>
    <div class="content" id="rcv-content">
      <div class="skel-card skel"></div><div class="skel-card skel"></div>
    </div>`;
  }

  function fillReceive() {
    const ct = document.getElementById('rcv-content');
    if (!ct) return;
    const list = App.S.receiveList || [];
    const toRcv = list.filter(o => o.status !== 'Checked' && o.status !== 'Received');
    const done = list.filter(o => o.status === 'Checked' || o.status === 'Received');

    ct.innerHTML = `
      <div class="note-box info" style="margin-bottom:var(--sp-sm)">Tap an order to check items and confirm delivery.</div>
      <div style="font-size:10px;font-weight:600;color:var(--t3);margin:var(--sp-sm) 0 6px">Ready to Receive</div>
      ${toRcv.length ? toRcv.map(o => `
        <div class="act-card" style="border:1.5px solid var(--blue);cursor:pointer" onclick="App.go('receive-check',{id:'${e(o.order_id || o.po_id)}'})">
          <div style="display:flex;justify-content:space-between;margin-bottom:3px">
            <span style="font-size:12px;font-weight:700">${e(o.order_id || o.po_id)}</span>
            <span class="sts sts-dispatched">${stsLabel(o.status)}</span>
          </div>
          <div style="font-size:9px;color:var(--t3);margin-bottom:4px">${e(o.supplier_icon || '')} ${e(o.supplier_name)} \u00b7 Dispatched: ${App.fmtDateAU(o.dispatched_at || o.expected_date || '')}</div>
          <div style="display:flex;justify-content:space-between;font-size:10px;margin-bottom:6px"><span>${o.item_count || 0} items</span><span style="font-weight:700;color:var(--acc)">${App.fmtCurrency(o.total)}</span></div>
          <button class="btn btn-primary" style="width:100%;padding:8px;border-radius:var(--rd);font-size:var(--fs-sm)" onclick="event.stopPropagation();App.go('receive-check',{id:'${e(o.order_id || o.po_id)}'})">Start Checking \u2192</button>
        </div>
      `).join('') : `<div class="empty" style="padding:16px"><div class="empty-desc">No dispatched orders waiting</div></div>`}
      ${done.length ? `
        <div style="font-size:10px;font-weight:600;color:var(--t3);margin:var(--sp-md) 0 6px">Previously Received</div>
        ${done.map(o => `
          <div class="act-card" style="opacity:.6;cursor:pointer" onclick="App.go('order-detail',{id:'${e(o.order_id || o.po_id)}'})">
            <div style="display:flex;justify-content:space-between;margin-bottom:3px">
              <span style="font-size:12px;font-weight:700">${e(o.order_id || o.po_id)}</span>
              <span class="sts sts-delivered">Received</span>
            </div>
            <div style="font-size:9px;color:var(--t3)">${e(o.supplier_icon || '')} ${e(o.supplier_name)} \u00b7 ${App.fmtDateAU(o.received_at || '')} \u00b7 ${App.fmtCurrency(o.total)}</div>
          </div>
        `).join('')}
      ` : ''}
    `;
  }

  // ═══ S8: CHECK ITEMS ═══

  let _checkItems = [];

  function renderReceiveCheck(p) {
    return `<div class="toolbar">
      <button class="toolbar-back" onclick="App.go('receive')">\u2190</button>
      <div class="toolbar-title">Check Items</div>
    </div>
    <div class="content" id="ck-content">
      <div class="skel-card skel"></div><div class="skel-card skel"></div>
    </div>`;
  }

  function fillReceiveCheck() {
    const ct = document.getElementById('ck-content');
    if (!ct) return;
    const data = App.S.currentOrder;
    if (!data) return;
    const o = data.order || data;
    const items = data.items || [];
    _checkItems = items.map(i => ({
      ...i,
      received_qty: i.received_qty ?? (i.qty_ordered || i.qty || 0),
    }));
    renderCheckContent(ct, o);
  }

  function renderCheckContent(ct, o) {
    if (!ct) ct = document.getElementById('ck-content');
    if (!ct) return;

    ct.innerHTML = `
      <div class="note-box warn" style="margin-bottom:var(--sp-sm)">Enter actual qty. Red = short delivery.</div>
      <div style="background:var(--bg);border-radius:var(--rd-lg);border:1px solid var(--bd2);overflow:hidden;margin-bottom:var(--sp-sm)">
        ${_checkItems.map((it, idx) => {
          const ordered = it.qty_ordered || it.qty || 0;
          const rcvd = it.received_qty ?? ordered;
          const isShort = rcvd < ordered;
          return `<div style="padding:8px 10px;display:flex;align-items:center;gap:8px;${idx < _checkItems.length - 1 ? 'border-bottom:1px solid var(--bd2);' : ''}${isShort ? 'background:var(--red-bg)' : ''}">
            <span style="font-size:14px">${isShort ? '\u26a0\ufe0f' : '\u2705'}</span>
            <div style="flex:1;min-width:0">
              <div style="font-size:var(--fs-sm);font-weight:600${isShort ? ';color:var(--red)' : ''}">${e(it.product_name)}</div>
              <div style="font-size:var(--fs-xs);color:${isShort ? 'var(--red)' : 'var(--t3)'}">Ordered: ${ordered}${isShort ? ' \u2014 SHORT!' : ''}</div>
            </div>
            <div style="text-align:right">
              <div style="font-size:var(--fs-xs);color:${isShort ? 'var(--red)' : 'var(--t3)'}">Received</div>
              <input type="number" value="${rcvd}" min="0" max="${ordered}" style="width:42px;padding:3px 4px;border:1px solid ${isShort ? 'var(--red)' : 'var(--green)'};border-radius:4px;font-size:var(--fs-sm);text-align:center;${isShort ? 'color:var(--red)' : ''}" onchange="Scr.updateCheckQty(${idx},this.value)">
            </div>
          </div>`;
        }).join('')}
      </div>
      ${renderCheckSummary()}
      <div style="height:60px"></div>
      <div class="float-bar">
        <button class="btn btn-primary" style="width:100%;padding:12px;border-radius:var(--rd-lg);font-size:var(--fs-body);background:var(--green)" onclick="Scr.confirmReceiveAll()">\u2713 Confirm Received</button>
      </div>
    `;
  }

  function renderCheckSummary() {
    let totalRcvd = 0, totalShort = 0;
    const shortItems = [];
    _checkItems.forEach(it => {
      const ordered = it.qty_ordered || it.qty || 0;
      const rcvd = it.received_qty ?? ordered;
      totalRcvd += rcvd;
      if (rcvd < ordered) {
        totalShort += (ordered - rcvd);
        shortItems.push(it.product_name);
      }
    });
    return `<div style="background:var(--bg);border:1px solid var(--bd2);border-radius:var(--rd);padding:8px 10px">
      <div style="display:flex;justify-content:space-between;font-size:10px;margin-bottom:2px"><span style="color:var(--green)">Received</span><span style="color:var(--green);font-weight:600">${totalRcvd} pcs</span></div>
      ${totalShort > 0 ? `<div style="display:flex;justify-content:space-between;font-size:10px"><span style="color:var(--red)">Short</span><span style="color:var(--red);font-weight:600">${totalShort} pcs (${shortItems.join(', ')})</span></div>` : ''}
    </div>`;
  }

  function updateCheckQty(idx, val) {
    if (!_checkItems[idx]) return;
    _checkItems[idx].received_qty = parseInt(val, 10) || 0;
    const data = App.S.currentOrder;
    const o = data ? (data.order || data) : {};
    renderCheckContent(null, o);
  }

  async function confirmReceiveAll() {
    try {
      const data = App.S.currentOrder;
      const o = data ? (data.order || data) : {};
      const body = {
        order_id: o.order_id || o.po_id,
        items: _checkItems.map(i => ({
          product_id: i.product_id,
          status: (i.received_qty ?? 0) < (i.qty_ordered || i.qty || 0) ? 'issue' : 'ok',
          received_qty: i.received_qty,
        }))
      };
      const resp = await API.confirmReceive(body);
      if (resp.success) {
        App.toast('\u0e23\u0e31\u0e1a\u0e02\u0e2d\u0e07\u0e40\u0e23\u0e35\u0e22\u0e1a\u0e23\u0e49\u0e2d\u0e22!', 'success');
        App.S._rcvLoaded = false;
        App.go('receive');
      } else {
        App.toast(resp.message || 'Error confirming', 'error');
      }
    } catch (err) { App.toast('Network error', 'error'); }
  }

  // ═══ S9: INVOICE CAPTURE ═══

  let _invoicePhotos = [];
  let _invoiceSupplier = null;

  function renderInvoice(p) {
    return `<div class="toolbar">
      <div class="toolbar-title">\ud83d\udcf8 Invoice Capture</div>
    </div>
    <div class="content" id="inv-content">
      <div class="skel-card skel"></div>
    </div>`;
  }

  function fillInvoice() {
    const ct = document.getElementById('inv-content');
    if (!ct) return;
    const supps = App.S.suppliers || [];

    ct.innerHTML = `
      <div class="note-box info" style="margin-bottom:var(--sp-sm)">\u0e16\u0e48\u0e32\u0e22\u0e23\u0e39\u0e1b invoice \u0e08\u0e32\u0e01 supplier \u2192 AI \u0e08\u0e30 extract \u0e23\u0e32\u0e04\u0e32\u0e2d\u0e31\u0e15\u0e42\u0e19\u0e21\u0e31\u0e15\u0e34</div>

      <div style="background:var(--bg);border:1px solid var(--bd2);border-radius:var(--rd-lg);padding:10px 14px;margin-bottom:var(--sp-sm)">
        <div style="font-size:10px;font-weight:600;color:var(--t3);margin-bottom:6px">1. \u0e40\u0e25\u0e37\u0e2d\u0e01 Supplier</div>
        <div class="filter-chips" id="inv-supp-chips">
          ${supps.map(s => `<span class="filter-chip${_invoiceSupplier === s.supplier_id ? ' active' : ''}" onclick="Scr.selectInvSupplier('${e(s.supplier_id)}')">${supplierIcon(s)} ${e(s.supplier_name)}</span>`).join('')}
        </div>
      </div>

      <div style="background:var(--bg);border:1px solid var(--bd2);border-radius:var(--rd-lg);padding:10px 14px;margin-bottom:var(--sp-sm)">
        <div style="font-size:10px;font-weight:600;color:var(--t3);margin-bottom:8px">2. \u0e16\u0e48\u0e32\u0e22\u0e23\u0e39\u0e1b Invoice</div>
        <div class="cap-area" onclick="Scr.captureInvoicePhoto()">
          <div class="cap-icon">\ud83d\udcf7</div>
          <div style="font-size:12px;font-weight:700">\u0e01\u0e14\u0e40\u0e1e\u0e37\u0e48\u0e2d\u0e16\u0e48\u0e32\u0e22\u0e23\u0e39\u0e1b</div>
          <div style="font-size:var(--fs-xs);color:var(--t3);margin-top:2px">\u0e2b\u0e23\u0e37\u0e2d\u0e40\u0e25\u0e37\u0e2d\u0e01\u0e08\u0e32\u0e01 Gallery</div>
        </div>
        ${_invoicePhotos.length ? `<div style="display:flex;gap:6px;margin-top:8px">${_invoicePhotos.map((_, i) => `<div style="flex:1;height:50px;background:var(--bg3);border-radius:6px;border:1px solid var(--bd2);display:flex;align-items:center;justify-content:center;font-size:8px;color:var(--t3)">img ${i + 1}</div>`).join('')}<div style="flex:1;height:50px;background:var(--bg3);border-radius:6px;border:1px dashed var(--bd);display:flex;align-items:center;justify-content:center;font-size:14px;color:var(--t4);cursor:pointer" onclick="Scr.captureInvoicePhoto()">+</div></div>` : ''}
      </div>

      <div style="background:var(--bg3);border:1px solid var(--bd2);border-radius:var(--rd-lg);padding:10px 14px;margin-bottom:var(--sp-sm)">
        <div style="font-size:10px;font-weight:600;margin-bottom:4px">\ud83d\udccc Tips \u0e16\u0e48\u0e32\u0e22\u0e23\u0e39\u0e1b</div>
        <div style="font-size:9px;color:var(--t2);line-height:1.6">
          \u2022 \u0e27\u0e32\u0e07\u0e23\u0e32\u0e1a \u0e44\u0e21\u0e48\u0e1e\u0e31\u0e1a\u0e07\u0e2d \u0e44\u0e21\u0e48\u0e21\u0e35\u0e40\u0e07\u0e32<br>
          \u2022 \u0e16\u0e48\u0e32\u0e22\u0e17\u0e31\u0e49\u0e07\u0e2b\u0e19\u0e49\u0e32 \u0e43\u0e2b\u0e49\u0e40\u0e2b\u0e47\u0e19\u0e0a\u0e37\u0e48\u0e2d supplier + \u0e23\u0e32\u0e22\u0e01\u0e32\u0e23 + \u0e23\u0e32\u0e04\u0e32<br>
          \u2022 \u0e16\u0e49\u0e32\u0e21\u0e35\u0e2b\u0e25\u0e32\u0e22\u0e2b\u0e19\u0e49\u0e32 \u0e16\u0e48\u0e32\u0e22\u0e17\u0e35\u0e25\u0e30\u0e2b\u0e19\u0e49\u0e32
        </div>
      </div>

      <button class="btn btn-primary" style="width:100%;padding:10px;border-radius:var(--rd-lg);font-size:13px;${!_invoiceSupplier || !_invoicePhotos.length ? 'opacity:.5;pointer-events:none' : ''}" onclick="Scr.aiScanInvoice()">\ud83e\udd16 \u0e2a\u0e48\u0e07\u0e43\u0e2b\u0e49 AI \u0e27\u0e34\u0e40\u0e04\u0e23\u0e32\u0e30\u0e2b\u0e4c \u2192</button>
    `;
  }

  function selectInvSupplier(id) {
    _invoiceSupplier = id;
    fillInvoice();
  }

  function captureInvoicePhoto() {
    _invoicePhotos.push({ id: Date.now(), name: 'invoice_' + (_invoicePhotos.length + 1) + '.jpg' });
    fillInvoice();
    App.toast('\ud83d\udcf8 Photo captured!', 'success');
  }

  function aiScanInvoice() {
    if (!_invoiceSupplier || !_invoicePhotos.length) return;
    App.toast('\ud83e\udd16 AI scanning...', 'info');
    setTimeout(() => {
      App.go('invoice-review', { id: _invoiceSupplier || '' });
    }, 800);
  }

  // ═══ S10: OCR REVIEW ═══

  function renderInvoiceReview(p) {
    return `<div class="toolbar">
      <button class="toolbar-back" onclick="App.go('invoice')">\u2190</button>
      <div class="toolbar-title">AI Result \u2014 Review</div>
    </div>
    <div class="content" id="air-content">
      <div class="skel-card skel"></div><div class="skel-card skel"></div>
    </div>`;
  }

  function fillInvoiceReview() {
    const ct = document.getElementById('air-content');
    if (!ct) return;
    const data = App.S.invoiceReview;
    if (!data) return;

    const info = data.invoice_info || {};
    const matches = data.matches || [];
    const invTotal = data.invoice_total || 0;
    const gst = data.gst || invTotal * 0.1;
    const grandTotal = invTotal + gst;
    const confidence = data.confidence || 0;
    const suppName = info.supplier || '';
    const invoiceNo = info.invoice_no || '';

    ct.innerHTML = `
      <div style="display:flex;align-items:center;gap:6px;padding:6px 10px;background:var(--acc2);border-radius:var(--rd);margin-bottom:var(--sp-sm);font-size:10px;font-weight:600;color:var(--acc)">
        ${e(suppName)} \u00b7 Invoice #${e(invoiceNo)}
      </div>

      <div class="note-box ok" style="margin-bottom:var(--sp-sm)">\ud83e\udd16 AI extracted ${matches.length} items \u00b7 Confidence: ${confidence}% \u00b7 <b>\u0e01\u0e23\u0e38\u0e13\u0e32\u0e15\u0e23\u0e27\u0e08\u0e2a\u0e2d\u0e1a</b></div>

      <div style="background:var(--bg);border-radius:var(--rd-lg);border:1px solid var(--bd2);overflow:hidden;margin-bottom:var(--sp-sm)">
        <div style="padding:5px 10px;font-size:9px;font-weight:600;background:var(--bg3);border-bottom:1px solid var(--bd2);display:flex">
          <span style="flex:1">Item</span><span style="width:40px;text-align:right">Qty</span><span style="width:50px;text-align:right">Price</span><span style="width:50px;text-align:right">vs Master</span>
        </div>
        ${matches.map(m => {
          const conf = m.confidence_level || 'green';
          const hasPriceChange = m.master_price && m.price !== m.master_price;
          const priceDiff = hasPriceChange ? ((m.price - m.master_price) / m.master_price * 100).toFixed(1) : 0;
          const notFound = m.status === 'not_found';
          return `<div class="ocr-row"${notFound ? ' style="background:var(--red-bg)"' : hasPriceChange ? ' style="background:var(--orange-bg)"' : ''}>
            <span class="ocr-conf ocr-${conf}"></span>
            <div style="flex:1;font-weight:500;${notFound ? 'color:var(--red)' : ''}">${e(m.product_name || '??? (\u0e44\u0e21\u0e48\u0e1e\u0e1a\u0e43\u0e19\u0e23\u0e30\u0e1a\u0e1a)')}</div>
            <div style="width:40px;text-align:right">\u00d7${m.qty || 0}</div>
            <div style="width:50px;text-align:right;font-weight:700;${hasPriceChange ? 'color:var(--orange)' : ''}">${App.fmtCurrency(m.price)}</div>
            <div style="width:50px;text-align:right;font-size:9px;${notFound ? 'color:var(--red)' : hasPriceChange ? 'color:var(--red);font-weight:600' : 'color:var(--green);font-weight:600'}">${notFound ? 'Not found' : hasPriceChange ? '\u2191 ' + App.fmtCurrency(m.master_price) + '<br>+' + priceDiff + '%' : '= ' + App.fmtCurrency(m.price)}</div>
          </div>`;
        }).join('')}
      </div>

      <div style="background:var(--bg);border:1px solid var(--bd2);border-radius:var(--rd);padding:8px 10px;margin-bottom:var(--sp-sm)">
        <div style="display:flex;justify-content:space-between;font-size:10px"><span style="color:var(--t3)">Invoice Total (AI)</span><span style="font-weight:700">${App.fmtCurrency(invTotal)}</span></div>
        <div style="display:flex;justify-content:space-between;font-size:10px"><span style="color:var(--t3)">GST</span><span>${App.fmtCurrency(gst)}</span></div>
        <div style="height:1px;background:var(--bd2);margin:4px 0"></div>
        <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:800"><span>Total</span><span style="color:var(--acc)">${App.fmtCurrency(grandTotal)}</span></div>
      </div>

      <div style="display:flex;gap:8px;margin-top:var(--sp-sm)">
        <button class="btn btn-outline" style="flex:1;padding:9px;border-radius:var(--rd)" onclick="App.go('invoice')">\u0e41\u0e01\u0e49\u0e44\u0e02</button>
        <button class="btn btn-primary" style="flex:1;padding:9px;border-radius:var(--rd)" onclick="Scr.submitInvoiceReview()">\u2713 \u0e22\u0e37\u0e19\u0e22\u0e31\u0e19\u0e2a\u0e48\u0e07</button>
      </div>
    `;
  }

  async function submitInvoiceReview() {
    try {
      const data = App.S.invoiceReview;
      const resp = await API.uploadInvoice({ invoice_id: data?.invoice_id, confirmed: true });
      if (resp.success) {
        App.toast('\u0e2a\u0e48\u0e07\u0e02\u0e49\u0e2d\u0e21\u0e39\u0e25\u0e40\u0e23\u0e35\u0e22\u0e1a\u0e23\u0e49\u0e2d\u0e22!', 'success');
        _invoicePhotos = [];
        _invoiceSupplier = null;
        App.go('receive');
      } else {
        App.toast(resp.message || 'Error submitting', 'error');
      }
    } catch (err) { App.toast('Network error', 'error'); }
  }

  // ═══ S11: STOCK OVERVIEW ═══

  let _stockFilter = 'all';

  function renderStock() {
    return `<div class="toolbar"><div class="toolbar-title">Store Stock</div></div>
    <div class="content" id="stock-content"><div class="skel-card skel"></div></div>`;
  }

  function fillStock() {
    const ct = document.getElementById('stock-content');
    if (!ct) return;
    const list = App.S.stock || [];
    if (!list.length) {
      ct.innerHTML = `<div class="empty"><div class="empty-icon">\ud83d\udcca</div><div class="empty-title">No Stock Data</div><div class="empty-desc">Stock information will appear here</div></div>`;
      return;
    }
    ct.innerHTML = `
      <input type="text" class="search-input" placeholder="\ud83d\udd0d Search..." oninput="Scr.searchStock(this.value)" style="margin-bottom:6px">
      <div class="filter-chips" style="margin-bottom:var(--sp-sm)">
        <span class="filter-chip${_stockFilter === 'all' ? ' active' : ''}" onclick="Scr.filterStockLevel('all')">All</span>
        <span class="filter-chip${_stockFilter === 'low' ? ' active' : ''}" style="${_stockFilter === 'low' ? '' : 'color:var(--orange)'}" onclick="Scr.filterStockLevel('low')">\u26a0 Low</span>
        <span class="filter-chip${_stockFilter === 'out' ? ' active' : ''}" style="${_stockFilter === 'out' ? '' : 'color:var(--red)'}" onclick="Scr.filterStockLevel('out')">\u2717 Out</span>
        <span class="filter-chip${_stockFilter === 'ok' ? ' active' : ''}" style="${_stockFilter === 'ok' ? '' : 'color:var(--green)'}" onclick="Scr.filterStockLevel('ok')">\u2713 OK</span>
      </div>
      <div id="stock-list">${renderStockRows(filterStockData(list))}</div>
      <div class="note-box warn" style="margin-top:var(--sp-sm)">See low/out items? Go to Catalog tab to order more.</div>
    `;
  }

  function filterStockData(list) {
    if (_stockFilter === 'low') return list.filter(s => s.qty > 0 && s.qty <= (s.min_qty || 5));
    if (_stockFilter === 'out') return list.filter(s => s.qty <= 0);
    if (_stockFilter === 'ok') return list.filter(s => s.qty > (s.min_qty || 5));
    return list;
  }

  function renderStockRows(list) {
    if (!list.length) return `<div class="empty" style="padding:16px"><div class="empty-desc">No items in this filter</div></div>`;
    return `<div style="background:var(--bg);border-radius:var(--rd-lg);border:1px solid var(--bd2);overflow:hidden">${list.map(s => {
      const level = s.qty <= 0 ? 'red' : s.qty <= (s.min_qty || 5) ? 'orange' : 'green';
      const label = s.qty <= 0 ? 'Out' : s.qty <= (s.min_qty || 5) ? 'Low' : 'OK';
      return `<div class="sb">
        <div class="sb-bar" style="background:var(--${level})"></div>
        <div class="sb-info"><div class="sb-nm">${e(s.product_name)}</div><div class="sb-mn">Min: ${s.min_qty || 5} \u00b7 <span style="color:var(--t4)">${e(s.supplier_name || '')}</span></div></div>
        <div class="sb-qty"><div class="sb-n" style="color:var(--${level})">${s.qty}</div><div class="sb-st" style="color:var(--${level})">${label}</div></div>
      </div>`;
    }).join('')}</div>`;
  }

  let _stockSearch = '';

  function searchStock(q) {
    _stockSearch = q;
    const el = document.getElementById('stock-list');
    if (!el) return;
    let list = App.S.stock || [];
    if (q) {
      const ql = q.toLowerCase();
      list = list.filter(s => (s.product_name || '').toLowerCase().includes(ql));
    }
    el.innerHTML = renderStockRows(filterStockData(list));
  }

  function filterStockLevel(f) {
    _stockFilter = f;
    const el = document.getElementById('stock-list');
    if (!el) return;
    let list = App.S.stock || [];
    if (_stockSearch) {
      const ql = _stockSearch.toLowerCase();
      list = list.filter(s => (s.product_name || '').toLowerCase().includes(ql));
    }
    // Re-render chips
    const chips = document.querySelector('.filter-chips');
    if (chips) {
      chips.innerHTML = `
        <span class="filter-chip${f === 'all' ? ' active' : ''}" onclick="Scr.filterStockLevel('all')">All</span>
        <span class="filter-chip${f === 'low' ? ' active' : ''}" style="${f === 'low' ? '' : 'color:var(--orange)'}" onclick="Scr.filterStockLevel('low')">\u26a0 Low</span>
        <span class="filter-chip${f === 'out' ? ' active' : ''}" style="${f === 'out' ? '' : 'color:var(--red)'}" onclick="Scr.filterStockLevel('out')">\u2717 Out</span>
        <span class="filter-chip${f === 'ok' ? ' active' : ''}" style="${f === 'ok' ? '' : 'color:var(--green)'}" onclick="Scr.filterStockLevel('ok')">\u2713 OK</span>
      `;
    }
    el.innerHTML = renderStockRows(filterStockData(list));
  }

  // ═══ S12: PO VIEW (See Only) ═══

  function renderPOView(p) {
    return `<div class="toolbar">
      <button class="toolbar-back" onclick="App.go('order-detail',{id:'${e(p?.id || '')}'})">\u2190</button>
      <div class="toolbar-title">PO View</div>
      <span class="sts sts-dispatched" style="font-size:9px;margin-left:auto">See Only</span>
    </div>
    <div class="content" id="po-content">
      <div class="skel-card skel"></div>
    </div>`;
  }

  function fillPOView() {
    const ct = document.getElementById('po-content');
    if (!ct) return;
    const data = App.S.currentOrder;
    if (!data) return;
    const o = data.order || data;
    const items = data.items || [];
    const subtotal = items.reduce((s, i) => s + (i.price || 0) * (i.qty_ordered || i.qty || 0), 0);
    const gst = subtotal * 0.1;
    const total = o.total || (subtotal + gst);

    ct.innerHTML = `
      <div style="background:var(--bg);border:1px solid var(--blue-bg);border-radius:var(--rd-lg);padding:14px 16px;margin-bottom:var(--sp-sm)">
        <div style="font-size:14px;font-weight:800;margin-bottom:6px">${e(o.po_id || o.order_id)}</div>
        <div class="pd-info-row"><span style="color:var(--t3)">Supplier</span><span>${e(o.supplier_name || '')}</span></div>
        <div class="pd-info-row"><span style="color:var(--t3)">Created</span><span>${App.fmtDateAU(o.po_created_at || o.created_at)}</span></div>
        <div class="pd-info-row"><span style="color:var(--t3)">Status</span><span class="sts sts-${statusClass(o.status)}">${stsLabel(o.status)}</span></div>
        <div class="pd-info-row" style="border:none"><span style="color:var(--t3)">\u0e08\u0e32\u0e01 Request</span><span style="color:var(--acc);font-weight:600">${e(o.order_id || '')}</span></div>
      </div>

      <div style="background:var(--bg);border-radius:var(--rd-lg);border:1px solid var(--bd2);overflow:hidden;margin-bottom:var(--sp-sm)">
        <div style="padding:6px 10px;font-size:var(--fs-sm);font-weight:700;border-bottom:1px solid var(--bd2)">Items</div>
        ${items.map(i => `<div style="padding:5px 10px;display:flex;justify-content:space-between;border-bottom:1px solid var(--bd2);font-size:10px">
          <span>${e(i.product_name)} \u00d7 ${i.qty_ordered || i.qty || 0}</span>
          <span>${App.fmtCurrency((i.price || 0) * (i.qty_ordered || i.qty || 0))}</span>
        </div>`).join('')}
        <div style="padding:8px 10px;background:var(--bg3)">
          <div style="display:flex;justify-content:space-between;font-size:10px"><span style="color:var(--t3)">Subtotal</span><span>${App.fmtCurrency(subtotal)}</span></div>
          <div style="display:flex;justify-content:space-between;font-size:10px"><span style="color:var(--t3)">GST 10%</span><span>${App.fmtCurrency(gst)}</span></div>
          <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:800;margin-top:3px"><span>Total</span><span style="color:var(--acc)">${App.fmtCurrency(total)}</span></div>
        </div>
      </div>

      <div class="note-box info">\ud83d\udccb \u0e19\u0e35\u0e48\u0e04\u0e37\u0e2d PO \u0e17\u0e35\u0e48 Purchase Officer \u0e2a\u0e23\u0e49\u0e32\u0e07\u0e08\u0e32\u0e01 Request \u0e02\u0e2d\u0e07\u0e04\u0e38\u0e13 \u2014 \u0e14\u0e39\u0e44\u0e14\u0e49\u0e2d\u0e22\u0e48\u0e32\u0e07\u0e40\u0e14\u0e35\u0e22\u0e27</div>
    `;
  }

  // ═══ S13: NOTIFICATIONS ═══

  function renderNotifications() {
    const notifs = App.S.notifications || [];
    const borderColors = {
      dispatched: 'var(--blue)',
      approved: 'var(--green)',
      price_alert: 'var(--orange)',
      low_stock: 'var(--red)',
      invoice: 'var(--acc)',
    };

    return `<div class="toolbar">
      <button class="toolbar-back" onclick="history.back()">\u2190</button>
      <div class="toolbar-title">Notifications</div>
    </div>
    <div class="content">
      ${notifs.length ? notifs.map(n => {
        const bc = borderColors[n.type] || 'var(--bd)';
        return `<div class="act-card" style="border-left:3px solid ${bc};cursor:pointer" onclick="${n.link ? `App.go('${e(n.link.route)}',{id:'${e(n.link.id || '')}'})` : ''}">
          <div style="font-size:var(--fs-sm);font-weight:600">${e(n.icon || '')} ${e(n.title)}</div>
          <div style="font-size:var(--fs-xs);color:var(--t3)">${e(n.message)}</div>
          <div style="font-size:8px;color:var(--t4);margin-top:2px">${App.fmtDateAU(n.created_at)}${n.time ? ' \u00b7 ' + e(n.time) : ''}</div>
        </div>`;
      }).join('') : `<div class="empty"><div class="empty-icon">\ud83d\udd14</div><div class="empty-title">No Notifications</div><div class="empty-desc">You're all caught up!</div></div>`}
    </div>`;
  }

  // ═══ S14: PROFILE ═══

  function renderProfile() {
    const s = App.S.session || {};
    const initials = App.getInitials(s.display_name);
    const storeName = App.getStoreName(s.store_id);

    return `<div class="toolbar"><div class="toolbar-title">Profile</div></div>
    <div class="content">
      <div style="text-align:center;padding:14px 0">
        <div style="width:52px;height:52px;border-radius:50%;background:var(--acc2);color:var(--acc);font-size:20px;font-weight:800;display:flex;align-items:center;justify-content:center;margin:0 auto 8px">${e(initials)}</div>
        <div style="font-size:15px;font-weight:700">${e(s.display_name)}</div>
        <div style="font-size:var(--fs-xs);color:var(--t3)">Store Staff \u00b7 ${e(storeName)}</div>
      </div>

      <div style="background:var(--bg);border:1px solid var(--bd2);border-radius:var(--rd-lg);padding:12px 16px;margin-bottom:var(--sp-sm)">
        <div style="font-size:var(--fs-sm);font-weight:700;margin-bottom:8px">Account</div>
        <div class="pd-info-row"><span style="color:var(--t3)">Email</span><span>${e(s.email || s.full_name || '')}</span></div>
        <div class="pd-info-row"><span style="color:var(--t3)">Store</span><span>${e(storeName)}</span></div>
        <div class="pd-info-row"><span style="color:var(--t3)">${s.position_id ? 'Position' : 'Role'}</span><span>${s.position_id ? e(s.position_name) : 'Store Staff (' + e(s.tier_id || '') + ')'}</span></div>
        <div class="pd-info-row" style="border:none"><span style="color:var(--t3)">Language</span><span>English</span></div>
      </div>

      <div style="background:var(--bg);border:1px solid var(--bd2);border-radius:var(--rd-lg);padding:12px 16px;margin-bottom:var(--sp-md)">
        <div style="font-size:var(--fs-sm);font-weight:700;margin-bottom:8px">This Month</div>
        <div class="pd-info-row"><span style="color:var(--t3)">Orders Placed</span><span style="font-weight:600">${App.S.profile?.orders_count ?? '\u2014'}</span></div>
        <div class="pd-info-row"><span style="color:var(--t3)">Total Ordered</span><span style="font-weight:600">${App.S.profile?.total_ordered ? App.fmtCurrency(App.S.profile.total_ordered) : '\u2014'}</span></div>
        <div class="pd-info-row"><span style="color:var(--t3)">Invoices Captured</span><span style="font-weight:600">${App.S.profile?.invoices_count ?? '\u2014'}</span></div>
        <div class="pd-info-row" style="border:none"><span style="color:var(--t3)">Outstanding</span><span style="font-weight:600;color:var(--orange)">${App.S.profile?.outstanding ? App.fmtCurrency(App.S.profile.outstanding) : '\u2014'}</span></div>
      </div>

      <button class="btn btn-outline" style="width:100%;padding:9px;border-radius:var(--rd);color:var(--red);border-color:var(--red)" onclick="API.logout()">Logout</button>
    </div>`;
  }

  // ═══ EXPORTS ═══
  return {
    renderLoading, renderNoToken, renderInvalidToken, renderBlocked,
    renderSuppliers, fillSuppliers, filterSuppliers,
    renderCatalog, fillCatalog, searchProducts, filterCat, quickAdd,
    renderProduct, fillProduct, pdQty, pdAddToCart,
    renderCart, cartQty, clearCartConfirm, submitOrder,
    renderConfirmed,
    renderOrders, fillOrders, filterOrders,
    renderOrderDetail, fillOrderDetail,
    renderReceive, fillReceive,
    renderReceiveCheck, fillReceiveCheck, updateCheckQty, confirmReceiveAll,
    renderInvoice, fillInvoice, selectInvSupplier, captureInvoicePhoto, aiScanInvoice,
    renderInvoiceReview, fillInvoiceReview, submitInvoiceReview,
    renderStock, fillStock, searchStock, filterStockLevel,
    renderPOView, fillPOView,
    renderNotifications,
    renderProfile,
  };
})();
