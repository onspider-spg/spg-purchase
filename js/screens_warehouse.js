/**
 * Version 1.0.0 | 20 MAR 2026 | Siam Palette Group
 * ═══════════════════════════════════════════
 * SPG — Purchase
 * screens_warehouse.js — Warehouse Staff Screens (W1-W12)
 * ═══════════════════════════════════════════
 * W1  Dashboard
 * W2  Incoming Orders
 * W3  Pick & Pack List
 * W4  Pick & Pack Detail (editable)
 * W5  Invoice Generation
 * W6  Invoice Preview
 * W7  Invoice List
 * W8  Invoice Detail
 * W9  Stock Overview
 * W10 Transfer Records
 * W11 Notifications
 * W12 Profile
 */

const WScr = (() => {
  const e = (s) => App.esc(s);
  const fc = (n) => App.fmtCurrency(n);
  const fd = (s) => App.fmtDateAU(s);
  const S = () => App.S;

  // ─── Helpers ───
  function toolbar(title, sub, extra = '') {
    return `<div class="toolbar"><div style="flex:1"><div class="toolbar-title">${e(title)}</div>${sub ? `<div style="font-size:10px;color:var(--t3)">${sub}</div>` : ''}</div>${extra}</div>`;
  }

  function skel(n = 3) {
    return '<div class="content"><div class="skel skel-card"></div>'.repeat(1) +
      '<div class="skel skel-card"></div>'.repeat(n - 1) + '</div>';
  }

  function stsBadge(status) {
    const map = {
      'new': ['sts-pending', 'New'],
      'pending': ['sts-pending', 'Pending'],
      'in_progress': ['sts-dispatched', 'In Progress'],
      'completed': ['sts-approved', 'Completed'],
      'packed': ['sts-pending', 'Packed'],
      'in_transit': ['sts-dispatched', 'In Transit'],
      'delivered': ['sts-approved', 'Delivered'],
      'confirmed': ['sts-approved', 'Confirmed'],
      'draft': ['sts-draft', 'Draft'],
      'sent': ['sts-dispatched', 'Sent'],
      'received': ['sts-approved', 'Received OK'],
      'issue': ['sts-cancelled', 'Issue Reported'],
      'credit_note': ['', 'Credit Note'],
      'critical': ['', 'Critical'],
      'low': ['sts-pending', 'Low'],
      'out': ['', 'Out of Stock'],
      'ok': ['sts-approved', 'OK'],
    };
    const [cls, label] = map[status] || ['sts-draft', status];
    if (status === 'critical' || status === 'out') return `<span class="sts" style="background:var(--red-bg);color:var(--red)">${label}</span>`;
    if (status === 'issue') return `<span class="sts" style="background:var(--red-bg);color:var(--red)">${label}</span>`;
    if (status === 'credit_note') return `<span class="sts" style="background:var(--acc2);color:var(--acc)">${label}</span>`;
    return `<span class="sts ${cls}">${label}</span>`;
  }

  function borderColor(status) {
    const map = { new: 'var(--orange)', pending: 'var(--orange)', in_progress: 'var(--blue)', completed: 'var(--green)', packed: 'var(--orange)', in_transit: 'var(--blue)', delivered: 'var(--green)', confirmed: 'var(--green)', sent: 'var(--blue)', received: 'var(--green)', issue: 'var(--red)', draft: 'var(--t4)' };
    return map[status] || 'var(--bd)';
  }

  // ═══════════════════════════════════════════
  // W1: DASHBOARD
  // ═══════════════════════════════════════════
  function renderWhDashboard() {
    const s = S().session || {};
    const today = App.todaySydney();
    const todayFmt = new Date(today).toLocaleDateString('en-AU', { day: '2-digit', month: 'short', year: 'numeric' });
    return toolbar('Dashboard', `Welcome \u00b7 ${e(s.display_name || 'Warehouse Staff')} \u00b7 ${todayFmt}`) +
      `<div class="content" id="wh-dash-content">
        <div class="sum-row">
          <div class="sum-card"><div class="sum-label">Incoming Orders</div><div class="sum-val" style="color:var(--orange)" id="wd-incoming">-</div><div class="sum-sub">\u0e23\u0e2d\u0e08\u0e31\u0e14\u0e02\u0e2d\u0e07</div></div>
          <div class="sum-card"><div class="sum-label">Pick & Pack Today</div><div class="sum-val" style="color:var(--blue)" id="wd-pick">-</div><div class="sum-sub">\u0e15\u0e49\u0e2d\u0e07\u0e08\u0e31\u0e14\u0e27\u0e31\u0e19\u0e19\u0e35\u0e49</div></div>
        </div>
        <div class="sum-row">
          <div class="sum-card"><div class="sum-label">Invoices Sent</div><div class="sum-val" style="color:var(--green)" id="wd-invoices">-</div><div class="sum-sub">\u0e2a\u0e31\u0e1b\u0e14\u0e32\u0e2b\u0e4c\u0e19\u0e35\u0e49</div></div>
          <div class="sum-card"><div class="sum-label">Stock Alerts</div><div class="sum-val" style="color:var(--red)" id="wd-alerts">-</div><div class="sum-sub">\u0e2a\u0e34\u0e19\u0e04\u0e49\u0e32\u0e43\u0e01\u0e25\u0e49\u0e2b\u0e21\u0e14</div></div>
        </div>
        <div class="sec-title">\ud83d\udce6 Today's Pick Schedule</div>
        <div id="wd-schedule"><div class="skel skel-card"></div><div class="skel skel-card"></div></div>
        <div class="sec-title">\u26a1 Quick Actions</div>
        <div class="qa-card" onclick="App.go('wh-pick-list')">
          <div class="qa-icon" style="background:var(--blue-bg)">\ud83d\udce6</div>
          <div class="qa-info"><div class="qa-title">Start Pick & Pack</div><div class="qa-desc">Orders to pick today</div></div>
          <div class="qa-arrow">\u203a</div>
        </div>
        <div class="qa-card" onclick="App.go('wh-stock')">
          <div class="qa-icon" style="background:var(--green-bg)">\ud83d\udcca</div>
          <div class="qa-info"><div class="qa-title">View Stock</div><div class="qa-desc">Check inventory levels</div></div>
          <div class="qa-arrow">\u203a</div>
        </div>
        <div class="qa-card" onclick="App.go('wh-invoices')">
          <div class="qa-icon" style="background:var(--acc2)">\ud83e\uddfe</div>
          <div class="qa-info"><div class="qa-title">Invoice List</div><div class="qa-desc">Manage warehouse invoices</div></div>
          <div class="qa-arrow">\u203a</div>
        </div>
      </div>`;
  }

  function fillWhDashboard() {
    const d = S().whDashboard;
    if (!d) return;
    const el = (id) => document.getElementById(id);
    if (el('wd-incoming')) el('wd-incoming').textContent = d.incoming_count || 0;
    if (el('wd-pick')) el('wd-pick').textContent = d.pick_today || 0;
    if (el('wd-invoices')) el('wd-invoices').textContent = d.invoices_sent || 0;
    if (el('wd-alerts')) el('wd-alerts').textContent = d.stock_alerts || 0;

    const schedEl = el('wd-schedule');
    if (!schedEl) return;
    const items = d.schedule || [];
    if (!items.length) {
      schedEl.innerHTML = '<div class="empty"><div class="empty-icon">\u2705</div><div class="empty-title">No picks today</div></div>';
      return;
    }
    schedEl.innerHTML = items.map(it => {
      const pct = it.total_items ? Math.round((it.picked_items / it.total_items) * 100) : 0;
      const barColor = pct >= 100 ? 'var(--green)' : pct > 0 ? 'var(--orange)' : 'var(--bd)';
      return `<div class="act-card" onclick="App.go('wh-pick-detail',{id:'${e(it.order_id)}'})">
        <div class="act-top">
          <span style="font-size:11px;font-weight:700">\ud83c\udfea ${e(it.store_name)}</span>
          ${stsBadge(it.status)}
        </div>
        <div style="font-size:9px;color:var(--t3)">${e(it.order_id)} \u00b7 ${it.total_items} items${it.pick_by ? ' \u00b7 Pick by ' + e(it.pick_by) : ''}</div>
        <div class="progress-bar" style="margin:4px 0 2px"><div class="progress-fill" style="width:${pct}%;background:${barColor}"></div></div>
        <div style="font-size:8px;color:var(--t3)">${it.picked_items || 0}/${it.total_items} items picked${pct >= 100 ? ' \u2705' : ''}</div>
      </div>`;
    }).join('');
  }

  // ═══════════════════════════════════════════
  // W2: INCOMING ORDERS
  // ═══════════════════════════════════════════
  let _whIncomingFilter = 'all';

  function renderWhIncoming() {
    _whIncomingFilter = 'all';
    return toolbar('Incoming Orders', 'Orders \u0e08\u0e32\u0e01 PO Officer \u00b7 \u0e23\u0e2d\u0e08\u0e31\u0e14\u0e02\u0e2d\u0e07') +
      `<div class="content">
        <div class="filter-chips" id="wh-inc-chips">
          <span class="filter-chip active" onclick="WScr.filterWhIncoming('all')">All</span>
          <span class="filter-chip" onclick="WScr.filterWhIncoming('new')">New</span>
          <span class="filter-chip" onclick="WScr.filterWhIncoming('in_progress')">In Progress</span>
          <span class="filter-chip" onclick="WScr.filterWhIncoming('completed')">Completed</span>
        </div>
        <div id="wh-inc-list"><div class="skel skel-card"></div><div class="skel skel-card"></div><div class="skel skel-card"></div></div>
      </div>`;
  }

  function fillWhIncoming() {
    const list = S().whIncoming || [];
    const el = document.getElementById('wh-inc-list');
    if (!el) return;
    const filtered = _whIncomingFilter === 'all' ? list : list.filter(o => o.status === _whIncomingFilter);

    // Update chip counts
    const chips = document.getElementById('wh-inc-chips');
    if (chips) {
      const counts = { all: list.length, new: 0, in_progress: 0, completed: 0 };
      list.forEach(o => { if (counts[o.status] !== undefined) counts[o.status]++; });
      chips.innerHTML = ['all', 'new', 'in_progress', 'completed'].map(f => {
        const label = { all: 'All', new: 'New', in_progress: 'In Progress', completed: 'Completed' }[f];
        return `<span class="filter-chip${_whIncomingFilter === f ? ' active' : ''}" onclick="WScr.filterWhIncoming('${f}')">${label} (${counts[f]})</span>`;
      }).join('');
    }

    if (!filtered.length) {
      el.innerHTML = '<div class="empty"><div class="empty-icon">\ud83d\udce5</div><div class="empty-title">No orders</div></div>';
      return;
    }
    el.innerHTML = filtered.map(o => {
      const pct = o.total_items ? Math.round((o.picked_items || 0) / o.total_items * 100) : 0;
      const showProgress = o.status === 'in_progress';
      const action = o.status === 'new' ? `<div style="font-size:9px;color:var(--blue);margin-top:2px">\u2192 Start Pick & Pack</div>` :
                     o.status === 'in_progress' ? `<div class="progress-bar" style="margin:4px 0 2px"><div class="progress-fill" style="width:${pct}%;background:var(--blue)"></div></div>` : '';
      return `<div class="act-card" style="border-left:3px solid ${borderColor(o.status)};cursor:pointer" onclick="App.go('wh-pick-detail',{id:'${e(o.order_id)}'})">
        <div class="act-top">
          <span class="act-id">${e(o.order_id)}</span>
          ${stsBadge(o.status)}
        </div>
        <div style="font-size:11px;font-weight:600">\ud83c\udfea ${e(o.store_name)}</div>
        <div class="act-meta">${o.total_items} items \u00b7 ${o.status === 'completed' ? 'Completed: ' : 'Requested: '}${fd(o.requested_date)}</div>
        ${action}
      </div>`;
    }).join('');
  }

  function filterWhIncoming(f) {
    _whIncomingFilter = f;
    fillWhIncoming();
  }

  // ═══════════════════════════════════════════
  // W3: PICK & PACK LIST
  // ═══════════════════════════════════════════
  function renderWhPickList() {
    return toolbar('Pick & Pack', "Today's Pick List \u00b7 " + App.todaySydney()) +
      `<div class="content">
        <div class="sum-row" id="wh-pick-summary">
          <div class="sum-card"><div class="sum-label">Total Orders</div><div class="sum-val" style="color:var(--blue)" id="wp-orders">-</div></div>
          <div class="sum-card"><div class="sum-label">Total Items</div><div class="sum-val" style="color:var(--acc)" id="wp-items">-</div></div>
        </div>
        <div id="wh-pick-list"><div class="skel skel-card"></div><div class="skel skel-card"></div></div>
      </div>`;
  }

  function fillWhPickList() {
    const list = S().whPickList || [];
    const orderEl = document.getElementById('wp-orders');
    const itemEl = document.getElementById('wp-items');
    if (orderEl) orderEl.textContent = list.length;
    if (itemEl) itemEl.textContent = list.reduce((s, p) => s + (p.total_items || 0), 0);

    const el = document.getElementById('wh-pick-list');
    if (!el) return;
    if (!list.length) {
      el.innerHTML = '<div class="empty"><div class="empty-icon">\u2705</div><div class="empty-title">No picks today</div><div class="empty-desc">\u0e44\u0e21\u0e48\u0e21\u0e35\u0e2d\u0e2d\u0e40\u0e14\u0e2d\u0e23\u0e4c\u0e17\u0e35\u0e48\u0e15\u0e49\u0e2d\u0e07\u0e08\u0e31\u0e14\u0e27\u0e31\u0e19\u0e19\u0e35\u0e49</div></div>';
      return;
    }
    el.innerHTML = list.map(p => {
      const pct = p.total_items ? Math.round((p.picked_items || 0) / p.total_items * 100) : 0;
      const barColor = pct >= 100 ? 'var(--green)' : pct > 0 ? 'var(--orange)' : 'var(--bd)';
      let btnHtml = '';
      if (pct >= 100) btnHtml = `<button class="btn btn-green btn-full" style="margin-top:6px" onclick="event.stopPropagation();App.go('wh-invoice-gen',{id:'${e(p.order_id)}'})">\ud83e\uddfe Generate Invoice</button>`;
      else if (pct > 0) btnHtml = `<button class="btn btn-full" style="margin-top:6px;background:var(--blue);color:#fff" onclick="event.stopPropagation();App.go('wh-pick-detail',{id:'${e(p.order_id)}'})">Continue Picking \u2192</button>`;
      else btnHtml = `<button class="btn btn-primary btn-full" style="margin-top:6px" onclick="event.stopPropagation();App.go('wh-pick-detail',{id:'${e(p.order_id)}'})">Start Picking</button>`;

      return `<div class="act-card" style="cursor:pointer" onclick="App.go('wh-pick-detail',{id:'${e(p.order_id)}'})">
        <div class="act-top">
          <div style="font-size:11px;font-weight:700">\ud83c\udfea ${e(p.store_name)}</div>
          ${stsBadge(p.status)}
        </div>
        <div style="font-size:9px;color:var(--t3)">${p.order_count || 1} order \u00b7 ${p.total_items} items</div>
        <div class="progress-bar" style="margin:4px 0 2px"><div class="progress-fill" style="width:${pct}%;background:${barColor}"></div></div>
        <div style="display:flex;justify-content:space-between;font-size:8px;color:var(--t3)">
          <span>${p.picked_items || 0}/${p.total_items} items${pct >= 100 ? ' \u2705' : ''}</span><span>${pct}%</span>
        </div>
        ${btnHtml}
      </div>`;
    }).join('');
  }

  // ═══════════════════════════════════════════
  // W4: PICK & PACK DETAIL (Editable)
  // ═══════════════════════════════════════════
  function renderWhPickDetail(params) {
    return toolbar('Pick & Pack', 'Loading...', `<button class="toolbar-back" onclick="App.go('wh-pick-list')">\u2190</button>`) +
      `<div class="content" id="wh-pick-detail" style="padding-bottom:70px">
        <div class="skel skel-card"></div><div class="skel skel-card"></div><div class="skel skel-card"></div>
      </div>
      <div class="float-bar" id="wh-pick-bar" style="display:none">
        <div style="flex:1;font-size:10px"><b id="wpd-count">0/0</b> items picked</div>
        <button class="btn btn-green" onclick="WScr.completePick()" id="wpd-complete">Complete Pick & Pack \u2705</button>
      </div>`;
  }

  function fillWhPickDetail() {
    const order = S().whCurrentPick;
    if (!order) return;
    const items = order.items || [];

    // Update toolbar subtitle
    const toolbarEl = document.querySelector('.toolbar');
    if (toolbarEl) {
      const sub = toolbarEl.querySelector('div[style*="color:var(--t3)"]');
      if (sub) sub.textContent = `${order.order_id} \u00b7 ${order.store_name} \u00b7 ${items.length} items`;
    }

    const el = document.getElementById('wh-pick-detail');
    if (!el) return;

    el.innerHTML = `<div class="note-box info">\ud83d\udce6 \u0e01\u0e23\u0e38\u0e13\u0e32\u0e40\u0e0a\u0e47\u0e04\u0e08\u0e33\u0e19\u0e27\u0e19\u0e2a\u0e34\u0e19\u0e04\u0e49\u0e32\u0e17\u0e35\u0e48\u0e2b\u0e22\u0e34\u0e1a\u0e44\u0e14\u0e49\u0e08\u0e23\u0e34\u0e07 \u0e41\u0e25\u0e49\u0e27\u0e01\u0e23\u0e2d\u0e01\u0e08\u0e33\u0e19\u0e27\u0e19\u0e43\u0e19\u0e0a\u0e48\u0e2d\u0e07 Picked</div>
    ${items.map((it, i) => {
      const picked = it.picked_qty != null ? it.picked_qty : '';
      const ordered = it.ordered_qty || 0;
      const isDone = picked !== '' && Number(picked) === ordered;
      const isPartial = picked !== '' && Number(picked) > 0 && Number(picked) < ordered;
      const isOut = picked !== '' && Number(picked) === 0;
      let ckClass = '', ckIcon = '', cardBorder = '', inputClass = 'inp', stsHtml = '';
      if (isDone) { ckClass = 'checked'; ckIcon = '\u2713'; stsHtml = stsBadge('ok'); }
      else if (isPartial) { ckClass = 'issue'; ckIcon = '!'; cardBorder = 'border-color:var(--orange);'; inputClass = 'inp'; stsHtml = `<span class="sts sts-pending">Partial \u26a0\ufe0f</span>`; }
      else if (isOut) { ckClass = 'issue'; ckIcon = '\u2715'; cardBorder = 'border-color:var(--red);'; stsHtml = stsBadge('out'); }

      return `<div class="act-card" style="padding:8px;${cardBorder}">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
          <div class="ck-box ${ckClass}">${ckIcon}</div>
          <div style="flex:1;min-width:0">
            <div style="font-size:10px;font-weight:600;line-height:1.3;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical">${e(it.product_name)}</div>
            <div style="font-size:8px;color:var(--t3)">Shelf: ${e(it.shelf_location || '-')} \u00b7 SKU: ${e(it.sku || '-')}</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;font-size:9px">
          <span>Ordered: <b>${ordered}</b></span>
          <span>Picked: <input type="number" class="${inputClass}" value="${picked}" placeholder="0" min="0" max="${ordered}" style="width:50px;padding:3px 6px;font-size:10px;text-align:center" onchange="WScr.updatePickQty(${i},this.value)"></span>
          ${stsHtml}
        </div>
        ${(isPartial || isOut) ? `<input type="text" class="inp" value="${e(it.note || '')}" placeholder="Add note..." style="margin-top:4px;font-size:9px;padding:4px 8px" onchange="WScr.updatePickNote(${i},this.value)">` : `<input type="text" class="inp" value="${e(it.note || '')}" placeholder="Add note..." style="margin-top:4px;font-size:9px;padding:4px 8px;display:${it.note ? 'block' : 'none'}" onchange="WScr.updatePickNote(${i},this.value)">`}
      </div>`;
    }).join('')}`;

    // Show floating bar
    const bar = document.getElementById('wh-pick-bar');
    if (bar) bar.style.display = 'flex';
    _updatePickCount();
  }

  function _updatePickCount() {
    const order = S().whCurrentPick;
    if (!order) return;
    const items = order.items || [];
    const picked = items.filter(it => it.picked_qty != null && it.picked_qty !== '').length;
    const total = items.length;
    const countEl = document.getElementById('wpd-count');
    if (countEl) countEl.innerHTML = `<b>${picked}/${total}</b>`;
  }

  function updatePickQty(index, val) {
    const order = S().whCurrentPick;
    if (!order || !order.items[index]) return;
    order.items[index].picked_qty = val === '' ? null : parseInt(val) || 0;
    fillWhPickDetail();
  }

  function updatePickNote(index, val) {
    const order = S().whCurrentPick;
    if (!order || !order.items[index]) return;
    order.items[index].note = val;
  }

  async function completePick() {
    const order = S().whCurrentPick;
    if (!order) return;
    const items = order.items || [];
    const unpicked = items.filter(it => it.picked_qty == null || it.picked_qty === '');
    if (unpicked.length > 0) {
      App.toast(`\u0e22\u0e31\u0e07\u0e21\u0e35 ${unpicked.length} \u0e23\u0e32\u0e22\u0e01\u0e32\u0e23\u0e17\u0e35\u0e48\u0e22\u0e31\u0e07\u0e44\u0e21\u0e48\u0e44\u0e14\u0e49\u0e01\u0e23\u0e2d\u0e01\u0e08\u0e33\u0e19\u0e27\u0e19`, 'warning');
      return;
    }
    App.showDialog(`<div class="popup-sheet" style="width:340px">
      <div class="popup-header"><div class="popup-title">Confirm Complete</div><button class="popup-close" onclick="App.closeDialog()">\u2715</button></div>
      <p style="font-size:12px;margin-bottom:16px">\u0e22\u0e37\u0e19\u0e22\u0e31\u0e19 Complete Pick & Pack \u0e2a\u0e33\u0e2b\u0e23\u0e31\u0e1a ${e(order.order_id)} ?</p>
      <div style="display:flex;gap:8px">
        <button class="btn btn-outline" style="flex:1" onclick="App.closeDialog()">Cancel</button>
        <button class="btn btn-green" style="flex:1" onclick="WScr._doCompletePick()">Complete \u2705</button>
      </div>
    </div>`);
  }

  async function _doCompletePick() {
    App.closeDialog();
    const order = S().whCurrentPick;
    if (!order) return;
    try {
      const body = {
        order_id: order.order_id,
        items: order.items.map(it => ({ product_id: it.product_id, picked_qty: it.picked_qty || 0, note: it.note || '' })),
      };
      const resp = await API.completePick(body);
      if (resp.success) {
        App.toast('Pick & Pack completed!', 'success');
        App.go('wh-invoice-gen', { id: order.order_id });
      } else {
        App.toast(resp.message || 'Error completing pick', 'error');
      }
    } catch (err) {
      App.toast('Network error', 'error');
    }
  }

  // ═══════════════════════════════════════════
  // W5: INVOICE GENERATION
  // ═══════════════════════════════════════════
  function renderWhInvoiceGen(params) {
    return toolbar('Generate Invoice', 'Loading...', `<button class="toolbar-back" onclick="App.go('wh-pick-list')">\u2190</button>`) +
      `<div class="content" id="wh-inv-gen">
        <div class="skel skel-card"></div><div class="skel skel-card"></div>
      </div>`;
  }

  function fillWhInvoiceGen() {
    const inv = S().whCurrentInvoice;
    if (!inv) return;
    const items = inv.items || [];
    const subtotal = items.reduce((s, it) => s + (it.qty * it.unit_price), 0);
    const gst = subtotal * 0.1;
    const total = subtotal + gst;

    // Update toolbar subtitle
    const toolbarEl = document.querySelector('.toolbar');
    if (toolbarEl) {
      const sub = toolbarEl.querySelector('div[style*="color:var(--t3)"]');
      if (sub) sub.textContent = `\u0e08\u0e32\u0e01 Pick & Pack ${inv.order_id || ''} \u00b7 ${inv.store_name || ''}`;
    }

    const el = document.getElementById('wh-inv-gen');
    if (!el) return;
    el.innerHTML = `
      <div class="note-box ok">\u2705 Pick & Pack completed \u2014 \u0e1e\u0e23\u0e49\u0e2d\u0e21\u0e2a\u0e23\u0e49\u0e32\u0e07 Invoice</div>
      <div class="act-card">
        <div style="font-size:9px;color:var(--t3);margin-bottom:4px">INVOICE DETAILS</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;font-size:10px">
          <div><span style="color:var(--t3)">Invoice #:</span> <b>${e(inv.invoice_id || 'Auto')}</b></div>
          <div><span style="color:var(--t3)">Date:</span> ${fd(inv.date || App.todaySydney())}</div>
          <div><span style="color:var(--t3)">To:</span> ${e(inv.store_name)}</div>
          <div><span style="color:var(--t3)">PO Ref:</span> ${e(inv.order_id)}</div>
        </div>
      </div>

      <div class="sec-title">Items</div>
      <div class="act-card" style="padding:6px 8px">
        <div style="display:flex;justify-content:space-between;font-size:9px;font-weight:700;color:var(--t3);padding-bottom:4px;border-bottom:1px solid var(--bd2);margin-bottom:4px">
          <span>Product</span><span>Subtotal</span>
        </div>
        ${items.map(it => `<div style="display:flex;justify-content:space-between;font-size:10px;padding:3px 0;border-bottom:1px solid var(--bd2)">
          <div><div style="font-weight:600">${e(it.product_name)}</div><div style="font-size:8px;color:var(--t3)">${it.qty} \u00d7 ${fc(it.unit_price)}</div></div>
          <div style="font-weight:700">${fc(it.qty * it.unit_price)}</div>
        </div>`).join('')}
      </div>

      <div class="totals-box">
        <div class="totals-row"><span>Subtotal</span><b>${fc(subtotal)}</b></div>
        <div class="totals-row"><span>GST (10%)</span><b>${fc(gst)}</b></div>
        <div class="totals-divider"></div>
        <div class="totals-total"><span>Total</span><span>${fc(total)}</span></div>
      </div>

      <div style="display:flex;gap:6px;margin-top:8px">
        <button class="btn btn-outline" style="flex:1" onclick="App.go('wh-invoice-preview',{id:'${e(inv.order_id)}'})">Preview Invoice</button>
        <button class="btn btn-green" style="flex:1" onclick="WScr.generateAndSend()">\ud83d\udce4 Generate & Send</button>
      </div>`;
  }

  async function generateAndSend() {
    const inv = S().whCurrentInvoice;
    if (!inv) return;
    App.showDialog(`<div class="popup-sheet" style="width:340px">
      <div class="popup-header"><div class="popup-title">Send Invoice?</div><button class="popup-close" onclick="App.closeDialog()">\u2715</button></div>
      <p style="font-size:12px;margin-bottom:16px">\u0e2a\u0e23\u0e49\u0e32\u0e07\u0e41\u0e25\u0e30\u0e2a\u0e48\u0e07 Invoice \u0e44\u0e1b\u0e17\u0e35\u0e48 ${e(inv.store_name)} ?</p>
      <div style="display:flex;gap:8px">
        <button class="btn btn-outline" style="flex:1" onclick="App.closeDialog()">Cancel</button>
        <button class="btn btn-green" style="flex:1" onclick="WScr._doGenerateAndSend()">\ud83d\udce4 Send</button>
      </div>
    </div>`);
  }

  async function _doGenerateAndSend() {
    App.closeDialog();
    const inv = S().whCurrentInvoice;
    if (!inv) return;
    try {
      const resp = await API.sendWhInvoice({ order_id: inv.order_id });
      if (resp.success) {
        App.toast('Invoice sent to store!', 'success');
        App.go('wh-invoices');
      } else {
        App.toast(resp.message || 'Error sending invoice', 'error');
      }
    } catch (err) {
      App.toast('Network error', 'error');
    }
  }

  // ═══════════════════════════════════════════
  // W6: INVOICE PREVIEW
  // ═══════════════════════════════════════════
  function renderWhInvoicePreview(params) {
    return toolbar('Invoice Preview', 'Loading...', `<button class="toolbar-back" onclick="history.back()">\u2190</button>`) +
      `<div class="content" id="wh-inv-preview">
        <div class="skel skel-card" style="height:200px"></div>
      </div>`;
  }

  function fillWhInvoicePreview() {
    const inv = S().whCurrentInvoice;
    if (!inv) return;
    const items = inv.items || [];
    const subtotal = items.reduce((s, it) => s + (it.qty * it.unit_price), 0);
    const gst = subtotal * 0.1;
    const total = subtotal + gst;
    const s = S().session || {};

    // Update toolbar subtitle
    const toolbarEl = document.querySelector('.toolbar');
    if (toolbarEl) {
      const sub = toolbarEl.querySelector('div[style*="color:var(--t3)"]');
      if (sub) sub.textContent = `${inv.invoice_id || 'Draft'} \u00b7 Ready to send`;
    }

    const el = document.getElementById('wh-inv-preview');
    if (!el) return;
    el.innerHTML = `
      <div class="act-card" style="padding:14px;border:2px solid var(--t1)">
        <div style="text-align:center;margin-bottom:10px;padding-bottom:8px;border-bottom:2px solid var(--t1)">
          <div style="font-size:14px;font-weight:900;letter-spacing:1px">SPG WAREHOUSE</div>
          <div style="font-size:9px;color:var(--t3)">TAX INVOICE</div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:9px;margin-bottom:10px">
          <div><div style="font-size:8px;color:var(--t3)">INVOICE #</div><b>${e(inv.invoice_id || 'Auto')}</b></div>
          <div><div style="font-size:8px;color:var(--t3)">DATE</div><b>${fd(inv.date || App.todaySydney())}</b></div>
          <div><div style="font-size:8px;color:var(--t3)">FROM</div><b>SPG Warehouse HQ</b></div>
          <div><div style="font-size:8px;color:var(--t3)">TO</div><b>${e(inv.store_name)}</b></div>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:9px;margin-bottom:8px">
          <thead><tr style="border-bottom:1.5px solid var(--t1)">
            <th style="text-align:left;padding:3px 4px;font-size:8px">Item</th>
            <th style="text-align:center;padding:3px 4px;font-size:8px">Qty</th>
            <th style="text-align:right;padding:3px 4px;font-size:8px">Price</th>
            <th style="text-align:right;padding:3px 4px;font-size:8px">Amount</th>
          </tr></thead>
          <tbody>
            ${items.map(it => `<tr style="border-bottom:1px solid var(--bd2)">
              <td style="padding:3px 4px">${e(it.product_name)}</td>
              <td style="text-align:center;padding:3px 4px">${it.qty}</td>
              <td style="text-align:right;padding:3px 4px">${fc(it.unit_price)}</td>
              <td style="text-align:right;padding:3px 4px;font-weight:600">${fc(it.qty * it.unit_price)}</td>
            </tr>`).join('')}
          </tbody>
        </table>
        <div style="text-align:right;font-size:9px;border-top:1.5px solid var(--t1);padding-top:6px">
          <div style="margin-bottom:2px">Subtotal: <b>${fc(subtotal)}</b></div>
          <div style="margin-bottom:2px">GST 10%: <b>${fc(gst)}</b></div>
          <div style="font-size:13px;font-weight:900;margin-top:4px;padding-top:4px;border-top:2px solid var(--t1)">GRAND TOTAL: ${fc(total)}</div>
        </div>
      </div>

      <div style="display:flex;gap:6px;margin-top:8px">
        <button class="btn btn-outline" style="flex:1">\ud83d\udda8\ufe0f Print</button>
        <button class="btn btn-green" style="flex:1" onclick="WScr.generateAndSend()">\ud83d\udce4 Send to Store</button>
      </div>
      <button class="btn btn-outline btn-full" style="margin-top:4px" onclick="history.back()">\u270f\ufe0f Edit</button>`;
  }

  // ═══════════════════════════════════════════
  // W7: INVOICE LIST
  // ═══════════════════════════════════════════
  let _whInvFilter = 'all';

  function renderWhInvoices() {
    _whInvFilter = 'all';
    return toolbar('Invoice List', 'All warehouse invoices') +
      `<div class="content">
        <div class="filter-chips" id="wh-inv-chips">
          <span class="filter-chip active" onclick="WScr.filterWhInvoices('all')">All</span>
          <span class="filter-chip" onclick="WScr.filterWhInvoices('sent')">Sent</span>
          <span class="filter-chip" onclick="WScr.filterWhInvoices('received')">Received</span>
          <span class="filter-chip" onclick="WScr.filterWhInvoices('issue')">Issues</span>
        </div>
        <div id="wh-inv-list"><div class="skel skel-card"></div><div class="skel skel-card"></div></div>
      </div>`;
  }

  function fillWhInvoices() {
    const list = S().whInvoices || [];
    const el = document.getElementById('wh-inv-list');
    if (!el) return;
    const filtered = _whInvFilter === 'all' ? list : list.filter(inv => inv.status === _whInvFilter);

    // Update chip counts
    const chips = document.getElementById('wh-inv-chips');
    if (chips) {
      const counts = { all: list.length, draft: 0, sent: 0, received: 0, issue: 0 };
      list.forEach(inv => { if (counts[inv.status] !== undefined) counts[inv.status]++; });
      chips.innerHTML = [
        ['all', 'All'], ['draft', 'Draft'], ['sent', 'Sent'], ['received', 'Received'], ['issue', 'Issues']
      ].map(([f, label]) => {
        return `<span class="filter-chip${_whInvFilter === f ? ' active' : ''}" onclick="WScr.filterWhInvoices('${f}')">${label} (${counts[f]})</span>`;
      }).join('');
    }

    if (!filtered.length) {
      el.innerHTML = '<div class="empty"><div class="empty-icon">\ud83e\uddfe</div><div class="empty-title">No invoices</div></div>';
      return;
    }
    el.innerHTML = filtered.map(inv => {
      const hasIssue = inv.status === 'issue';
      return `<div class="act-card" style="cursor:pointer;${hasIssue ? 'border-left:3px solid var(--red)' : ''}" onclick="App.go('wh-invoice-detail',{id:'${e(inv.invoice_id)}'})">
        <div class="act-top">
          <span class="act-id">${e(inv.invoice_id)}</span>
          ${stsBadge(inv.status)}
        </div>
        <div style="font-size:10px;font-weight:600">${e(inv.store_name)}</div>
        <div class="act-meta">${fd(inv.date)} \u00b7 ${inv.item_count || 0} items \u00b7 ${fc(inv.total)}</div>
        ${hasIssue && inv.issue_text ? `<div style="font-size:9px;color:var(--red);margin-top:2px">\u26a0\ufe0f ${e(inv.issue_text)}</div>` : ''}
      </div>`;
    }).join('');
  }

  function filterWhInvoices(f) {
    _whInvFilter = f;
    fillWhInvoices();
  }

  // ═══════════════════════════════════════════
  // W8: INVOICE DETAIL
  // ═══════════════════════════════════════════
  function renderWhInvoiceDetail(params) {
    return toolbar('Invoice Detail', 'Loading...', `<button class="toolbar-back" onclick="App.go('wh-invoices')">\u2190</button>`) +
      `<div class="content" id="wh-inv-detail">
        <div class="skel skel-card"></div><div class="skel skel-card" style="height:120px"></div>
      </div>`;
  }

  function fillWhInvoiceDetail() {
    const inv = S().whCurrentInvoiceDetail;
    if (!inv) return;

    // Update toolbar subtitle
    const toolbarEl = document.querySelector('.toolbar');
    if (toolbarEl) {
      const sub = toolbarEl.querySelector('div[style*="color:var(--t3)"]');
      if (sub) sub.textContent = `${inv.invoice_id} \u00b7 ${inv.store_name}`;
    }

    const el = document.getElementById('wh-inv-detail');
    if (!el) return;

    const timeline = inv.timeline || [];
    const hasIssue = inv.status === 'issue';
    const creditNote = inv.credit_note;

    el.innerHTML = `
      <div class="act-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
          <span style="font-size:12px;font-weight:800">${e(inv.invoice_id)}</span>
          ${stsBadge(inv.status)}
        </div>
        <div style="font-size:10px;color:var(--t3)">Date: ${fd(inv.date)} \u00b7 PO Ref: ${e(inv.order_id || '-')}</div>
        <div style="font-size:10px;font-weight:600;margin-top:2px">${e(inv.store_name)} \u00b7 ${inv.item_count || 0} items \u00b7 ${fc(inv.total)}</div>
      </div>

      ${timeline.length ? `<div class="sec-title">Status Timeline</div>
      <div class="timeline">
        ${timeline.map(t => `<div class="tl-item ${t.status}"><div class="tl-title">${e(t.title)}</div><div class="tl-desc">${e(t.description)}</div></div>`).join('')}
      </div>` : ''}

      ${hasIssue && inv.issue ? `<div class="note-box" style="background:var(--red-bg);border:1px solid #fca5a5;color:var(--red);margin-top:8px">
        <div style="font-weight:700;margin-bottom:4px">\u26a0\ufe0f Issue Reported by Store</div>
        <div style="margin-bottom:4px">${e(inv.issue.description)}</div>
        ${inv.issue.items ? inv.issue.items.map(it => `<div style="padding:4px 8px;background:rgba(255,255,255,.5);border-radius:4px;margin-bottom:3px">
          <div style="font-weight:600">${e(it.product_name)} \u00d7 ${it.qty}</div>
          <div style="font-size:9px">${e(it.reason)}</div>
        </div>`).join('') : ''}
      </div>` : ''}

      ${creditNote ? `<div class="act-card" style="border-color:var(--acc);background:var(--acc2)">
        <div style="font-size:9px;font-weight:700;color:var(--acc);margin-bottom:4px">CREDIT NOTE ${creditNote.status === 'pending' ? '(Pending)' : ''}</div>
        <div style="font-size:10px">CN #: <b>${e(creditNote.cn_id)}</b></div>
        <div style="font-size:10px">Items: ${e(creditNote.items_desc)}</div>
        <div style="font-size:10px">Amount: <b style="color:var(--red)">${fc(-Math.abs(creditNote.amount))}</b></div>
      </div>` : ''}

      <div style="display:flex;gap:6px;margin-top:8px">
        ${hasIssue ? `<button class="btn btn-primary" style="flex:1" onclick="App.toast('Credit note feature coming soon','info')">Issue Credit Note</button>` : ''}
        <button class="btn btn-outline" style="flex:1" onclick="App.go('wh-invoice-preview',{id:'${e(inv.order_id || inv.invoice_id)}'})">View Invoice</button>
      </div>`;
  }

  // ═══════════════════════════════════════════
  // W9: STOCK OVERVIEW
  // ═══════════════════════════════════════════
  let _whStockSearch = '';
  let _whStockCat = 'all';

  function renderWhStock() {
    _whStockSearch = '';
    _whStockCat = 'all';
    return toolbar('Stock Overview', 'Warehouse inventory levels') +
      `<div class="content">
        <input type="text" class="search-input" placeholder="\ud83d\udd0d \u0e04\u0e49\u0e19\u0e2b\u0e32\u0e2a\u0e34\u0e19\u0e04\u0e49\u0e32..." oninput="WScr.searchWhStock(this.value)" style="margin-bottom:8px">
        <div class="filter-chips" id="wh-stock-chips">
          <span class="filter-chip active" onclick="WScr.filterWhStockCat('all')">All</span>
        </div>
        <div id="wh-stock-list"><div class="skel skel-card"></div><div class="skel skel-card"></div><div class="skel skel-card"></div></div>
      </div>`;
  }

  function fillWhStock() {
    const list = S().whStock || [];
    const el = document.getElementById('wh-stock-list');
    if (!el) return;

    // Build category chips
    const cats = [...new Set(list.map(it => it.category).filter(Boolean))];
    const chipsEl = document.getElementById('wh-stock-chips');
    if (chipsEl) {
      chipsEl.innerHTML = `<span class="filter-chip${_whStockCat === 'all' ? ' active' : ''}" onclick="WScr.filterWhStockCat('all')">All</span>` +
        cats.map(c => `<span class="filter-chip${_whStockCat === c ? ' active' : ''}" onclick="WScr.filterWhStockCat('${e(c)}')">${e(c)}</span>`).join('');
    }

    let filtered = list;
    if (_whStockCat !== 'all') filtered = filtered.filter(it => it.category === _whStockCat);
    if (_whStockSearch) {
      const q = _whStockSearch.toLowerCase();
      filtered = filtered.filter(it => (it.product_name || '').toLowerCase().includes(q) || (it.sku || '').toLowerCase().includes(q));
    }

    // Sort: critical/out first, then low, then ok
    filtered.sort((a, b) => {
      const order = { critical: 0, out: 0, low: 1, ok: 2 };
      return (order[a.stock_status] ?? 3) - (order[b.stock_status] ?? 3);
    });

    if (!filtered.length) {
      el.innerHTML = '<div class="empty"><div class="empty-icon">\ud83d\udce6</div><div class="empty-title">No items</div></div>';
      return;
    }

    el.innerHTML = filtered.map(it => {
      const isCritical = it.stock_status === 'critical' || it.stock_status === 'out';
      const isLow = it.stock_status === 'low';
      const bgStyle = isCritical ? 'border-color:var(--red);background:var(--red-bg)' : isLow ? 'border-color:var(--orange);background:var(--orange-bg)' : '';
      const qtyColor = isCritical ? 'var(--red)' : isLow ? 'var(--orange)' : 'var(--green)';
      return `<div class="ir" style="${bgStyle}">
        <div class="ir-icon" style="${isCritical ? 'background:var(--red-bg)' : isLow ? 'background:var(--orange-bg)' : ''}">${e(it.icon || '\ud83d\udce6')}</div>
        <div class="ir-info">
          <div class="ir-name">${e(it.product_name)}</div>
          <div class="ir-sub">${e(it.category || '')} \u00b7 SKU: ${e(it.sku || '-')}</div>
        </div>
        <div class="ir-val">
          <div style="font-size:12px;font-weight:800;color:${qtyColor}">${it.current_qty}</div>
          <div style="font-size:8px;color:var(--t3)">Min: ${it.min_level}</div>
          ${stsBadge(it.stock_status)}
        </div>
      </div>`;
    }).join('');
  }

  function searchWhStock(val) {
    _whStockSearch = val;
    fillWhStock();
  }

  function filterWhStockCat(cat) {
    _whStockCat = cat;
    fillWhStock();
  }

  // ═══════════════════════════════════════════
  // W10: TRANSFER RECORDS
  // ═══════════════════════════════════════════
  let _whTransFilter = 'all';

  function renderWhTransfers() {
    _whTransFilter = 'all';
    return toolbar('Transfer Records', '\u0e1b\u0e23\u0e30\u0e27\u0e31\u0e15\u0e34\u0e01\u0e32\u0e23\u0e08\u0e31\u0e14\u0e2a\u0e48\u0e07\u0e2a\u0e34\u0e19\u0e04\u0e49\u0e32\u0e44\u0e1b\u0e23\u0e49\u0e32\u0e19') +
      `<div class="content">
        <div class="filter-chips" id="wh-trans-chips">
          <span class="filter-chip active" onclick="WScr.filterWhTransfers('all')">All</span>
          <span class="filter-chip" onclick="WScr.filterWhTransfers('packed')">Packed</span>
          <span class="filter-chip" onclick="WScr.filterWhTransfers('in_transit')">In Transit</span>
          <span class="filter-chip" onclick="WScr.filterWhTransfers('delivered')">Delivered</span>
          <span class="filter-chip" onclick="WScr.filterWhTransfers('confirmed')">Confirmed</span>
        </div>
        <div id="wh-trans-list"><div class="skel skel-card"></div><div class="skel skel-card"></div></div>
      </div>`;
  }

  function fillWhTransfers() {
    const list = S().whTransfers || [];
    const el = document.getElementById('wh-trans-list');
    if (!el) return;
    const filtered = _whTransFilter === 'all' ? list : list.filter(t => t.status === _whTransFilter);

    if (!filtered.length) {
      el.innerHTML = '<div class="empty"><div class="empty-icon">\ud83d\ude9b</div><div class="empty-title">No transfers</div></div>';
      return;
    }

    el.innerHTML = filtered.map(t => {
      let detail = '';
      if (t.status === 'packed') detail = `<div style="font-size:9px;color:var(--blue);margin-top:2px">${t.detail || 'Pickup scheduled'}</div>`;
      else if (t.status === 'in_transit') detail = `<div style="font-size:9px;color:var(--blue);margin-top:2px">${t.detail || 'In transit'}</div>`;
      else if (t.status === 'delivered' || t.status === 'confirmed') detail = `<div style="font-size:9px;color:var(--green);margin-top:2px">${t.detail || ''}</div>`;
      return `<div class="act-card">
        <div class="act-top">
          <span class="act-id">${e(t.transfer_id)}</span>
          ${stsBadge(t.status)}
        </div>
        <div style="font-size:10px;font-weight:600">\ud83c\udfea ${e(t.store_name)}</div>
        <div class="act-meta">${fd(t.date)} \u00b7 ${t.item_count || 0} items \u00b7 ${e(t.invoice_id || '')}</div>
        ${detail}
      </div>`;
    }).join('');
  }

  function filterWhTransfers(f) {
    _whTransFilter = f;
    fillWhTransfers();
  }

  // ═══════════════════════════════════════════
  // W11: NOTIFICATIONS
  // ═══════════════════════════════════════════
  function renderWhNotifications() {
    return toolbar('Notifications', '', `<button class="toolbar-back" onclick="App.go('wh-home')">\u2190</button>`) +
      `<div class="content" id="wh-notif-list">
        <div class="notif-card" style="border-left:3px solid var(--blue)">
          <div style="font-size:10px;font-weight:600">\ud83d\udce6 New order from TMC Strathfield</div>
          <div style="font-size:9px;color:var(--t3)">9 items \u00b7 \u0e23\u0e2d\u0e08\u0e31\u0e14\u0e02\u0e2d\u0e07 \u00b7 2 min ago</div>
        </div>
        <div class="notif-card" style="border-left:3px solid var(--green)">
          <div style="font-size:10px;font-weight:600">\u2705 Pick completed for ISH Marrickville</div>
          <div style="font-size:9px;color:var(--t3)">5 items picked \u00b7 Ready for invoice \u00b7 15 min ago</div>
        </div>
        <div class="notif-card" style="border-left:3px solid var(--red)">
          <div style="font-size:10px;font-weight:600">\u26a0\ufe0f Stock alert: Espresso Beans</div>
          <div style="font-size:9px;color:var(--t3)">Current: 2 kg / Min: 10 kg \u00b7 Critical \u00b7 1 hr ago</div>
        </div>
        <div class="notif-card" style="border-left:3px solid var(--orange)">
          <div style="font-size:10px;font-weight:600">\ud83e\uddfe Invoice issue from TMC Strathfield</div>
          <div style="font-size:9px;color:var(--t3)">INV-WH-0043 \u00b7 2 items damaged \u00b7 3 hrs ago</div>
        </div>
      </div>`;
  }

  // ═══════════════════════════════════════════
  // W12: PROFILE
  // ═══════════════════════════════════════════
  function renderWhProfile() {
    const s = S().session || {};
    const initials = App.getInitials(s.display_name);
    return toolbar('Profile', '', `<button class="toolbar-back" onclick="App.go('wh-home')">\u2190</button>`) +
      `<div class="content" style="text-align:center">
        <div class="profile-avatar" style="margin-top:20px">${e(initials)}</div>
        <div style="font-size:16px;font-weight:700;margin-bottom:2px">${e(s.display_name || 'Warehouse Staff')}</div>
        <div style="font-size:11px;color:var(--t3);margin-bottom:16px">${e(s.full_name || s.display_name || '')}</div>

        <div class="act-card" style="text-align:left">
          <div style="font-size:9px;font-weight:700;color:var(--t3);margin-bottom:6px">ACCOUNT INFO</div>
          <div style="display:flex;justify-content:space-between;padding:5px 0;font-size:11px;border-bottom:1px solid var(--bd2)">
            <span style="color:var(--t3)">Role</span><span style="font-weight:600">Warehouse Staff</span>
          </div>
          <div style="display:flex;justify-content:space-between;padding:5px 0;font-size:11px;border-bottom:1px solid var(--bd2)">
            <span style="color:var(--t3)">Location</span><span style="font-weight:600">${e(s.store_name || 'HQ')}</span>
          </div>
          <div style="display:flex;justify-content:space-between;padding:5px 0;font-size:11px">
            <span style="color:var(--t3)">${s.position_id ? 'Position' : 'Tier'}</span><span style="font-weight:600">${e(s.position_id ? s.position_name : (s.tier_id || '-'))}</span>
          </div>
        </div>

        <button class="btn btn-outline btn-full" style="margin-top:16px" onclick="location.href='${API.HOME_URL}'">\u2190 Back to SPG Home</button>
        <button class="btn btn-full" style="margin-top:8px;color:var(--red);border:1px solid var(--red);background:var(--bg)" onclick="API.logout()">Logout</button>
      </div>`;
  }

  // ═══ EXPORTS ═══
  return {
    renderWhDashboard, fillWhDashboard,
    renderWhIncoming, fillWhIncoming, filterWhIncoming,
    renderWhPickList, fillWhPickList,
    renderWhPickDetail, fillWhPickDetail, updatePickQty, updatePickNote, completePick, _doCompletePick,
    renderWhInvoiceGen, fillWhInvoiceGen, generateAndSend, _doGenerateAndSend,
    renderWhInvoicePreview, fillWhInvoicePreview,
    renderWhInvoices, fillWhInvoices, filterWhInvoices,
    renderWhInvoiceDetail, fillWhInvoiceDetail,
    renderWhStock, fillWhStock, searchWhStock, filterWhStockCat,
    renderWhTransfers, fillWhTransfers, filterWhTransfers,
    renderWhNotifications,
    renderWhProfile,
  };
})();
