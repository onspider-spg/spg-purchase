/**
 * Version 1.0.0 | 20 MAR 2026 | Siam Palette Group
 * ═══════════════════════════════════════════
 * SPG — Purchase
 * api_purchase.js — API Client + Token Manager
 * ═══════════════════════════════════════════
 */

const API = (() => {
  const BASE = 'https://ahvzblrfzhtrjhvbzdhg.supabase.co/functions/v1/purchase';
  const HOME_URL = 'https://onspider-spg.github.io/spg/';
  const LOGOUT_URL = 'https://onspider-spg.github.io/spg/#logout';
  const TK = 'spg_token';

  // ─── Static cache (localStorage + TTL) ───
  const _SC = {
    get(k) { try { const r = JSON.parse(localStorage.getItem('pu_c_' + k)); return r && Date.now() < r.x ? r.d : null; } catch { return null; } },
    set(k, d, mins) { try { localStorage.setItem('pu_c_' + k, JSON.stringify({ d, x: Date.now() + mins * 60000 })); } catch {} },
    clear() { Object.keys(localStorage).filter(k => k.startsWith('pu_c_')).forEach(k => localStorage.removeItem(k)); },
  };

  // ─── Token ───
  function getToken() { return localStorage.getItem(TK) || ''; }
  function setToken(t) { if (t) localStorage.setItem(TK, t); }
  function clearToken() { localStorage.removeItem(TK); }

  // ─── Core fetch (GET with query params) ───
  async function get(action, params = {}) {
    const qs = new URLSearchParams({ action, token: getToken(), _t: String(Date.now()), ...params });
    const resp = await fetch(BASE + '?' + qs, { method: 'GET' });
    const json = await resp.json();
    if (!json.success && json.error === 'INVALID_SESSION') {
      clearToken();
      _SC.clear();
      location.href = LOGOUT_URL;
      throw new Error('SESSION_EXPIRED');
    }
    return json;
  }

  // ─── Core fetch (POST with body) ───
  async function post(action, body = {}) {
    const qs = new URLSearchParams({ action, token: getToken() });
    const resp = await fetch(BASE + '?' + qs, { method: 'POST', body: JSON.stringify(body) });
    const json = await resp.json();
    if (!json.success && json.error === 'INVALID_SESSION') {
      clearToken();
      _SC.clear();
      location.href = LOGOUT_URL;
      throw new Error('SESSION_EXPIRED');
    }
    return json;
  }

  function logout() {
    clearToken();
    _SC.clear();
    location.href = LOGOUT_URL;
  }

  return {
    HOME_URL, LOGOUT_URL,
    getToken, setToken, clearToken, cache: _SC, logout,
    // ─── Phase 1: Init + Dashboard ───
    initBundle:      ()          => get('init_bundle'),
    getDashboard:    ()          => get('get_dashboard'),
    // ─── Phase 2: Suppliers + Catalog ───
    getSuppliers:    ()          => get('get_suppliers'),
    getProducts:     (p = {})    => get('get_products', p),
    getProductDetail:(id)        => get('get_product_detail', { product_id: id }),
    // ─── Phase 3: Cart + Orders ───
    createOrder:     (b)         => post('create_order', b),
    getOrders:       (p = {})    => get('get_orders', p),
    getOrderDetail:  (id)        => get('get_order_detail', { order_id: id }),
    // ─── Phase 4: Receive ───
    getReceiveList:  ()          => get('get_receive_list'),
    confirmReceive:  (b)         => post('confirm_receive', b),
    // ─── Phase 5: Invoice ───
    uploadInvoice:   (b)         => post('upload_invoice', b),
    getInvoiceReview:(id)        => get('get_invoice_review', { invoice_id: id }),
    // ─── Phase 6: Stock ───
    getStock:        ()          => get('get_stock'),
    // ─── Warehouse ───
    getWhDashboard:     ()          => get('wh_dashboard'),
    getWhIncoming:      (p = {})    => get('wh_incoming', p),
    getWhPickList:      ()          => get('wh_pick_list'),
    getWhPickDetail:    (id)        => get('wh_pick_detail', { order_id: id }),
    getWhInvoiceData:   (id)        => get('wh_invoice_data', { order_id: id }),
    getWhInvoices:      (p = {})    => get('wh_invoices', p),
    getWhInvoiceDetail: (id)        => get('wh_invoice_detail', { invoice_id: id }),
    getWhStock:         (p = {})    => get('wh_stock', p),
    getWhTransfers:     (p = {})    => get('wh_transfers', p),
    completePick:       (b)         => post('wh_complete_pick', b),
    sendWhInvoice:      (b)         => post('wh_send_invoice', b),
  };
})();
