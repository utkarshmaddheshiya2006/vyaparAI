/* VyaparAI — Interactive Application Controller
 * Supports offline-first localStorage automatically, and upgrades transparently
 * to the Python + SQLite backend (/api/*) when run via server.py.
 */
(function () {
  const DATA = window.VYAPAR_DATA;
  const STORAGE_KEY = 'vyaparai_state_v1';

  let state = null;
  let backendConnected = false;
  let activeView = 'home';
  let posCategory = 'All';
  let stockFilter = 'all';
  let cart = [];
  let voiceDraft = [];
  let customerCart = [];
  let billDraft = [];
  let billTimerInterval = null;
  let billElapsedSeconds = 0;
  let billEntryMethod = 'Scanned Bill';
  let recognition = null;
  let isListening = false;
  let chatHistory = [];

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inr = (n) => '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN');

  // Toast notifications
  function toast(msg, type = 'ok') {
    const el = document.createElement('div');
    el.className = 'toast' + (type === 'warn' ? ' warn' : type === 'danger' ? ' danger' : '');
    el.textContent = msg;
    $('toastContainer').appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }

  // Persistence Layer (SQLite API if available, else localStorage)
  async function loadInitialState() {
    try {
      const res = await fetch('/api/state', { headers: { Accept: 'application/json' } });
      if (res.ok) {
        const remote = await res.json();
        if (remote && remote.products) {
          state = remote;
          backendConnected = true;
          updateStorageBadge();
          return;
        }
      }
    } catch (_) {
      // Static file or offline mode — fallback cleanly to localStorage
    }
    backendConnected = false;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      state = saved ? JSON.parse(saved) : DATA.createSeedState();
    } catch (_) {
      state = DATA.createSeedState();
    }
    updateStorageBadge();
  }

  function saveState() {
    state.meta.lastSavedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
    if (backendConnected) {
      fetch('/api/state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state)
      }).catch(() => {
        backendConnected = false;
        updateStorageBadge();
      });
    }
  }

  function updateStorageBadge() {
    const label = $('storageLabel');
    const detail = $('settingsStorageDetail');
    if (backendConnected) {
      if (label) label.textContent = 'SQLite API synced';
      if (detail) detail.textContent = 'Connected to Python + SQLite backend (/api/state). Records persist in vyaparai.db.';
    } else {
      if (label) label.textContent = 'Offline local storage';
      if (detail) detail.textContent = 'Saving offline in browser localStorage. Run server.py to switch to Python + SQLite persistence.';
    }
  }

  // I18N
  function t(key) {
    const lang = state?.meta?.language || 'en';
    return (DATA.I18N[lang] && DATA.I18N[lang][key]) || DATA.I18N.en[key] || key;
  }

  function applyLanguage() {
    const lang = state.meta.language || 'en';
    $('lang-en').classList.toggle('active', lang === 'en');
    $('lang-hi').classList.toggle('active', lang === 'hi');
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) el.setAttribute('placeholder', t(key));
    });
    $('sidebarShopName').textContent = state.meta.shopName;
    const firstName = (state.meta.ownerName || 'Owner').split(' ')[0];
    $('heroOwnerName').textContent = lang === 'hi' ? `${firstName} जी` : `${firstName} ji`;
    updatePageTitle();
  }

  function updatePageTitle() {
    const map = {
      home: t('navHome'),
      sales: t('navSales'),
      bills: t('navBills'),
      stock: t('navStock'),
      orders: t('navOrders'),
      chat: t('navChat'),
      settings: t('navSettings')
    };
    $('pageTitle').textContent = map[activeView] || 'VyaparAI';
  }

  // Navigation
  function goToView(view, opts = {}) {
    activeView = view;
    document.querySelectorAll('.view-panel').forEach((p) => p.classList.remove('active'));
    const panel = $('view-' + view);
    if (panel) panel.classList.add('active');
    document.querySelectorAll('.nav-btn, .mobile-nav button').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-view') === view);
    });
    updatePageTitle();

    if (view === 'stock' && opts.filter) {
      stockFilter = opts.filter;
      document.querySelectorAll('[data-stock-filter]').forEach((c) => {
        c.classList.toggle('active', c.getAttribute('data-stock-filter') === stockFilter);
      });
    }
    if (view === 'chat' && opts.prompt) {
      renderChat();
      sendChatMessage(opts.prompt);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Update sidebar badges
  function renderBadges() {
    const stats = DATA.computeTodayStats(state);
    const lowEl = $('badgeLowStock');
    lowEl.textContent = stats.lowProducts.length;
    lowEl.hidden = stats.lowProducts.length === 0;

    const ordEl = $('badgePendingOrders');
    ordEl.textContent = stats.pendingOrders.length;
    ordEl.hidden = stats.pendingOrders.length === 0;
  }

  // Render Home Overview
  function renderHome() {
    const stats = DATA.computeTodayStats(state);
    const dateFmt = new Date().toLocaleDateString(state.meta.language === 'hi' ? 'hi-IN' : 'en-IN', {
      weekday: 'long', day: 'numeric', month: 'short', year: 'numeric'
    });
    $('heroDateLine').textContent = `${state.meta.shopName} · ${dateFmt}`;

    // Pending order callout
    const banner = $('homePendingBanner');
    if (stats.pendingOrders.length > 0) {
      banner.style.display = 'flex';
      $('homePendingText').textContent = `${stats.pendingOrders.length} ${t('pendingOrdersBanner')}`;
    } else {
      banner.style.display = 'none';
    }

    // 4 Metrics
    $('homeMetrics').innerHTML = `
      <div class="metric-card clickable" data-go="sales">
        <div class="metric-label">${esc(t('kpiSales'))}</div>
        <div class="metric-value num">${inr(stats.revenue)}</div>
        <div class="metric-note">${stats.txCount} bill(s) recorded today</div>
      </div>
      <div class="metric-card clickable" data-go="sales">
        <div class="metric-label">${esc(t('kpiProfit'))}</div>
        <div class="metric-value num" style="color:var(--emerald);">${inr(stats.grossProfit)}</div>
        <div class="metric-note">${esc(t('kpiProfitNote'))}</div>
      </div>
      <div class="metric-card clickable" data-go="stock" data-filter="low">
        <div class="metric-label">${esc(t('kpiLow'))}</div>
        <div class="metric-value num" style="color:${stats.outProducts.length ? 'var(--danger-ink)' : 'var(--warn-ink)'};">${stats.lowProducts.length}</div>
        <div class="metric-note">${stats.outProducts.length} out of stock right now</div>
      </div>
      <div class="metric-card clickable" data-go="stock" data-filter="slow">
        <div class="metric-label">${esc(t('kpiSlow'))}</div>
        <div class="metric-value num">${inr(stats.slowCapital)}</div>
        <div class="metric-note">${stats.slowProducts.length} items · ${esc(t('kpiSlowNote'))}</div>
      </div>
    `;

    // Priority Stock List
    const priority = state.products
      .map((p) => ({ p, info: DATA.computeReorderInfo(p) }))
      .filter((x) => x.info.isOut || x.info.isLow || x.info.neededTomorrow > 0)
      .sort((a, b) => (b.info.isOut - a.info.isOut) || (b.info.neededTomorrow - a.info.neededTomorrow))
      .slice(0, 5);

    $('homePriorityList').innerHTML = priority.length
      ? priority.map(({ p, info }) => {
          const badge = info.isOut
            ? '<span class="badge badge-danger">Out</span>'
            : info.isLow
              ? '<span class="badge badge-warn">Low</span>'
              : '<span class="badge badge-info">Plan</span>';
          const sug = Math.max(info.neededTomorrow, info.suggestedQty);
          return `
            <div class="alert-row">
              <div class="alert-main">
                <div class="row" style="gap:7px;">
                  <span class="alert-name">${esc(state.meta.language === 'hi' ? p.nameHi : p.name)}</span>
                  ${badge}
                </div>
                <div class="alert-meta num">
                  Stock: <strong>${p.stock}</strong> ${esc(p.unit)} · 7d avg: ${p.avgDailySales}/day · Suggest order: <strong>+${sug}</strong> (≈${inr(sug * p.costPrice)})
                </div>
              </div>
              <button class="btn btn-secondary btn-sm" type="button" data-draft-reorder="${esc(p.id)}" data-draft-qty="${sug}">+ Draft Bill</button>
            </div>
          `;
        }).join('')
      : '<div class="empty-state">All items are comfortably stocked based on recorded sales.</div>';

    // 7-day SVG Sales Chart
    renderSalesChart();
  }

  function renderSalesChart() {
    const byDate = {};
    state.sales.forEach((s) => {
      if (!byDate[s.date]) byDate[s.date] = { date: s.date, total: 0, profit: 0 };
      byDate[s.date].total += s.total;
      byDate[s.date].profit += s.grossProfit;
    });
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = i === 0 ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short' });
      days.push({ label, total: byDate[key]?.total || 0, profit: byDate[key]?.profit || 0 });
    }
    const maxVal = Math.max(1000, ...days.map((d) => d.total));
    const W = 440, H = 210, padL = 44, padR = 12, padT = 18, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const colW = plotW / days.length;
    const barW = Math.min(34, colW * 0.58);

    const gridLines = [0, 0.5, 1].map((frac) => {
      const y = padT + plotH * (1 - frac);
      const val = Math.round(maxVal * frac);
      return `
        <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#E3EEE9" stroke-dasharray="3 3"/>
        <text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="#63827D" font-size="11">₹${val >= 1000 ? (val / 1000).toFixed(1) + 'k' : val}</text>
      `;
    }).join('');

    const bars = days.map((d, idx) => {
      const x = padL + idx * colW + (colW - barW) / 2;
      const barH = Math.max(3, (d.total / maxVal) * plotH);
      const profH = Math.max(2, (d.profit / maxVal) * plotH);
      const y = padT + plotH - barH;
      const py = padT + plotH - profH;
      const fill = d.label === 'Today' ? '#11674F' : '#85BFB0';
      return `
        <g>
          <rect x="${x}" y="${y}" width="${barW}" height="${barH}" rx="4" fill="${fill}">
            <title>${d.label}: ${inr(d.total)} sales (${inr(d.profit)} gross profit)</title>
          </rect>
          <rect x="${x}" y="${py}" width="${barW}" height="${profH}" rx="4" fill="#102B30" opacity="0.72"/>
          <text x="${x + barW / 2}" y="${H - 12}" text-anchor="middle" fill="#426560" font-size="11" font-weight="${d.label === 'Today' ? '700' : '500'}">${d.label}</text>
        </g>
      `;
    }).join('');

    $('homeSalesChart').innerHTML = `
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="7-day recorded sales bar chart">
        ${gridLines}
        ${bars}
      </svg>
      <div class="row" style="gap:14px; font-size:12px; color:var(--ink-muted); margin-top:6px;">
        <span class="row" style="gap:5px;"><span style="width:10px;height:10px;border-radius:2px;background:#11674F;display:inline-block;"></span> Sales</span>
        <span class="row" style="gap:5px;"><span style="width:10px;height:10px;border-radius:2px;background:#102B30;opacity:0.75;display:inline-block;"></span> Est. Gross Profit</span>
      </div>
    `;
  }

  // Render Sales / POS View
  function renderSales() {
    const cats = ['All', ...new Set(state.products.map((p) => p.category))];
    $('posCategoryChips').innerHTML = cats.map((c) => `
      <button class="chip ${posCategory === c ? 'active' : ''}" type="button" data-pos-cat="${esc(c)}">${esc(c)}</button>
    `).join('');

    const q = ($('posSearch').value || '').toLowerCase().trim();
    const list = state.products.filter((p) => {
      const catOk = posCategory === 'All' || p.category === posCategory;
      const qOk = !q || p.name.toLowerCase().includes(q) || (p.nameHi && p.nameHi.toLowerCase().includes(q));
      return catOk && qOk;
    });

    $('posProductGrid').innerHTML = list.map((p) => `
      <button class="pos-item" type="button" data-add-cart="${esc(p.id)}" ${p.stock <= 0 ? 'disabled' : ''}>
        <div class="pos-item-name">${esc(p.name)}</div>
        <div class="pos-item-hi">${esc(p.nameHi || p.category)}</div>
        <div class="pos-item-bottom">
          <span class="pos-price num">${inr(p.sellPrice)}</span>
          <span class="pos-stock num">${p.stock <= 0 ? 'Out' : `${p.stock} left`}</span>
        </div>
      </button>
    `).join('') || '<div class="empty-state">No products match your search.</div>';

    renderCart();
    renderSalesHistory();
  }

  function renderCart() {
    const totalQty = cart.reduce((a, c) => a + c.qty, 0);
    const totalAmt = cart.reduce((a, c) => a + c.qty * c.price, 0);
    const totalProfit = cart.reduce((a, c) => a + c.qty * (c.price - c.cost), 0);
    $('cartItemCount').textContent = `${totalQty} item(s) in draft`;
    $('cartTotal').textContent = inr(totalAmt);
    $('cartProfit').textContent = inr(totalProfit);
    $('btnConfirmSale').disabled = cart.length === 0;

    $('cartItemsList').innerHTML = cart.length
      ? cart.map((c) => `
          <div class="cart-row">
            <div style="min-width:0; flex:1;">
              <div style="font-weight:600; font-size:13.5px; color:var(--ink-deep);">${esc(c.name)}</div>
              <div style="font-size:12px; color:var(--ink-muted);" class="num">${inr(c.price)} each · ${esc(c.source || 'POS')}</div>
            </div>
            <div class="qty-control">
              <button type="button" data-cart-delta="-1" data-cart-id="${esc(c.productId)}">−</button>
              <span class="num">${c.qty}</span>
              <button type="button" data-cart-delta="1" data-cart-id="${esc(c.productId)}">+</button>
            </div>
            <div class="num" style="font-weight:700; min-width:54px; text-align:right;">${inr(c.qty * c.price)}</div>
          </div>
        `).join('')
      : '<div class="empty-state" style="padding:20px 8px;">Tap any product on the left or use voice entry to draft a sale.</div>';
  }

  function renderSalesHistory() {
    const rows = state.sales.slice().reverse().slice(0, 14);
    $('salesHistoryBody').innerHTML = rows.map((s) => `
      <tr>
        <td class="num" style="white-space:nowrap;">${esc(s.date)} <span style="color:var(--ink-soft); font-size:12px;">${esc(s.time || '')}</span></td>
        <td>${esc(s.items.map((i) => `${i.name} ×${i.qty}`).join(', '))}</td>
        <td><span class="badge badge-info">${esc(s.paymentMode)}</span></td>
        <td style="font-size:12px; color:var(--ink-muted);">${esc(s.source || 'POS')}</td>
        <td class="right num" style="font-weight:700;">${inr(s.total)}</td>
        <td class="right num" style="color:var(--emerald); font-weight:600;">${inr(s.grossProfit)}</td>
      </tr>
    `).join('');
  }

  function addToCart(productId, qty = 1, source = 'POS') {
    const p = state.products.find((x) => x.id === productId);
    if (!p) return;
    if (p.stock <= 0) {
      toast(`${p.name} is out of stock. Update stock first.`, 'warn');
      return;
    }
    const existing = cart.find((c) => c.productId === productId);
    if (existing) {
      const next = Math.min(p.stock, existing.qty + qty);
      if (next === existing.qty) toast(`Only ${p.stock} ${p.unit} recorded in stock.`, 'warn');
      existing.qty = next;
    } else {
      cart.push({
        productId: p.id, name: p.name, qty: Math.min(p.stock, qty),
        price: p.sellPrice, cost: p.costPrice, source
      });
    }
    renderCart();
  }

  function renderVoiceDraft() {
    const box = $('voiceDraftBox');
    if (!voiceDraft.length) {
      box.style.display = 'none';
      return;
    }
    box.style.display = 'block';
    box.innerHTML = `
      <div class="callout callout-info" style="flex-direction:column; gap:8px; background:#FFFFFF;">
        <div class="row between" style="width:100%;">
          <strong style="color:var(--ink-deep);">Confirm Voice Draft Before Adding</strong>
          <span class="badge badge-warn">Check quantities</span>
        </div>
        ${voiceDraft.map((d, idx) => `
          <div class="row between" style="width:100%; border-bottom:1px solid #EDF4F1; padding-bottom:6px;">
            <span>${esc(d.name)} ${d.uncertain ? '<span class="badge badge-warn">verify qty</span>' : ''}</span>
            <div class="row" style="gap:6px;">
              <input class="inline-input num" style="width:62px;" type="number" min="1" value="${d.qty}" data-vd-qty="${idx}" />
              <span class="num" style="font-size:12.5px; color:var(--ink-muted);">× ${inr(d.price)}</span>
              <button class="btn btn-ghost btn-sm" type="button" data-vd-remove="${idx}">×</button>
            </div>
          </div>
        `).join('')}
        <div class="row" style="gap:8px; margin-top:2px;">
          <button class="btn btn-primary btn-sm" type="button" id="btnApplyVoiceDraft">Confirm &amp; Add to Bill</button>
          <button class="btn btn-secondary btn-sm" type="button" id="btnDiscardVoiceDraft">Discard</button>
        </div>
      </div>
    `;
    $('btnApplyVoiceDraft').onclick = () => {
      voiceDraft.forEach((d) => addToCart(d.productId, d.qty, 'Voice'));
      toast(`Added ${voiceDraft.length} confirmed voice item(s) to draft bill.`);
      voiceDraft = [];
      $('voiceTextInput').value = '';
      renderVoiceDraft();
    };
    $('btnDiscardVoiceDraft').onclick = () => {
      voiceDraft = [];
      renderVoiceDraft();
    };
  }

  // Bill Scanner Logic
  function startBillTimer() {
    if (billTimerInterval) clearInterval(billTimerInterval);
    billElapsedSeconds = 0;
    $('billTimerBadge').textContent = 'Timer: 0s';
    billTimerInterval = setInterval(() => {
      billElapsedSeconds += 1;
      $('billTimerBadge').textContent = `Timer: ${billElapsedSeconds}s`;
    }, 1000);
  }

  function stopBillTimer() {
    if (billTimerInterval) {
      clearInterval(billTimerInterval);
      billTimerInterval = null;
    }
  }

  function renderBillDraft() {
    const tbody = $('billDraftBody');
    let total = 0;
    let hasFlag = false;
    if (!billDraft.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Load a sample bill or add a row manually to begin.</td></tr>';
      $('billDraftTotal').textContent = '₹0';
      $('billFlagNotice').style.display = 'none';
      $('btnConfirmBill').disabled = true;
      return;
    }
    tbody.innerHTML = billDraft.map((row, idx) => {
      const lineTotal = (Number(row.qty) || 0) * (Number(row.costPrice) || 0);
      if (row.include !== false) total += lineTotal;
      if (row.uncertain) hasFlag = true;
      const productOpts = [
        '<option value="">+ Create new SKU</option>',
        ...state.products.map((p) => `<option value="${esc(p.id)}" ${row.matchedId === p.id ? 'selected' : ''}>${esc(p.name)}</option>`)
      ].join('');
      return `
        <tr class="${row.uncertain ? 'bill-flag' : ''}">
          <td><input type="checkbox" ${row.include !== false ? 'checked' : ''} data-bill-toggle="${idx}" /></td>
          <td>
            <input class="inline-input" style="width:100%; min-width:120px; margin-bottom:4px;" type="text" value="${esc(row.rawName)}" data-bill-name="${idx}" />
            <select class="inline-input" style="width:100%; font-size:11.5px; color:var(--ink-muted);" data-bill-match="${idx}">${productOpts}</select>
            ${row.note ? `<div style="font-size:11px; color:${row.uncertain ? 'var(--warn-ink)' : 'var(--emerald)'}; margin-top:2px;">${esc(row.note)}</div>` : ''}
          </td>
          <td><input class="inline-input num" style="width:62px;" type="number" min="1" value="${row.qty}" data-bill-qty="${idx}" /></td>
          <td><input class="inline-input num" style="width:74px;" type="number" min="0" step="0.5" value="${row.costPrice}" data-bill-cost="${idx}" /></td>
          <td class="right num" style="font-weight:700;">${inr(lineTotal)}</td>
          <td><button class="btn btn-ghost btn-sm" type="button" data-bill-del="${idx}" title="Remove">×</button></td>
        </tr>
      `;
    }).join('');
    $('billDraftTotal').textContent = inr(total);
    $('billFlagNotice').style.display = hasFlag ? 'flex' : 'none';
    $('btnConfirmBill').disabled = total <= 0;
  }

  function renderPurchaseHistory() {
    const rows = state.purchases.slice().reverse();
    $('purchaseHistoryBody').innerHTML = rows.map((b) => `
      <tr>
        <td class="num">${esc(b.date)}</td>
        <td class="num" style="font-weight:600;">${esc(b.invoiceNo || '-')}</td>
        <td>${esc(b.supplier || 'Supplier')}</td>
        <td><span class="badge ${b.source === 'Scanned Bill' ? 'badge-ok' : 'badge-info'}">${esc(b.source)}</span></td>
        <td class="num">${b.items.length}</td>
        <td class="right num">${b.entrySeconds ? `${b.entrySeconds}s` : '-'}</td>
        <td class="right num" style="font-weight:700;">${inr(b.total)}</td>
      </tr>
    `).join('') || '<tr><td colspan="7" class="empty-state">No purchase bills recorded yet.</td></tr>';
  }

  // Render Stock View
  function renderStock() {
    const q = ($('stockSearch').value || '').toLowerCase().trim();
    const list = state.products.filter((p) => {
      const info = DATA.computeReorderInfo(p);
      if (stockFilter === 'low' && !(info.isLow || info.isOut)) return false;
      if (stockFilter === 'out' && !info.isOut) return false;
      if (stockFilter === 'slow' && !info.isSlow) return false;
      if (q && !p.name.toLowerCase().includes(q) && !(p.nameHi || '').toLowerCase().includes(q) && !p.category.toLowerCase().includes(q)) return false;
      return true;
    });

    $('stockTableBody').innerHTML = list.map((p) => {
      const info = DATA.computeReorderInfo(p);
      let statusBadge = '<span class="badge badge-ok">Healthy</span>';
      if (info.isOut) statusBadge = '<span class="badge badge-danger">Out of stock</span>';
      else if (info.isLow) statusBadge = '<span class="badge badge-warn">Low stock</span>';
      else if (info.isSlow) statusBadge = '<span class="badge badge-info">Slow-moving</span>';

      return `
        <tr>
          <td>
            <div style="font-weight:700; color:var(--ink-deep);">${esc(p.name)}</div>
            <div style="font-size:12px; color:var(--ink-soft);">${esc(p.category)} · Min ${p.minStock} ${esc(p.unit)}</div>
          </td>
          <td class="right num" style="font-weight:700;">${p.stock}</td>
          <td class="right num">${inr(p.costPrice)}</td>
          <td class="right num">${inr(p.sellPrice)}</td>
          <td class="right num" style="color:var(--emerald); font-weight:600;">${info.marginPct}%</td>
          <td class="right num">${p.avgDailySales}/d</td>
          <td class="right num">${info.suggestedQty > 0 ? `+${info.suggestedQty}` : '—'}</td>
          <td>${statusBadge}</td>
          <td>
            <div class="row" style="gap:4px; flex-wrap:nowrap;">
              <button class="btn btn-secondary btn-sm" type="button" data-adjust-id="${esc(p.id)}">Count / Adjust</button>
              <button class="btn btn-ghost btn-sm" type="button" data-edit-id="${esc(p.id)}">Edit</button>
            </div>
          </td>
        </tr>
      `;
    }).join('') || '<tr><td colspan="9" class="empty-state">No products match this filter.</td></tr>';

    $('adjustmentsBody').innerHTML = state.adjustments.slice().reverse().map((a) => `
      <tr>
        <td class="num">${esc(a.date)}</td>
        <td style="font-weight:600;">${esc(a.productName)}</td>
        <td><span class="badge ${a.delta < 0 ? 'badge-warn' : 'badge-ok'}">${esc(a.type)}</span></td>
        <td class="right num" style="font-weight:700; color:${a.delta < 0 ? 'var(--danger-ink)' : 'var(--emerald)'};">${a.delta > 0 ? '+' : ''}${a.delta}</td>
        <td style="color:var(--ink-muted);">${esc(a.reason)}</td>
      </tr>
    `).join('') || '<tr><td colspan="5" class="empty-state">No adjustments logged yet.</td></tr>';
  }

  // Render Local Orders View
  function renderOrders() {
    const queue = state.localOrders.slice().reverse();
    $('ordersQueueList').innerHTML = queue.map((o) => {
      const badgeClass = o.status === 'Pending' ? 'badge-warn' : o.status === 'Confirmed' ? 'badge-ok' : o.status === 'Declined' ? 'badge-danger' : 'badge-info';
      const stockWarnings = o.items.map((it) => {
        const p = state.products.find((x) => x.id === it.productId);
        if (!p || p.stock < it.qty) return `${it.name} (only ${p ? p.stock : 0} left)`;
        return null;
      }).filter(Boolean);

      return `
        <div class="order-card">
          <div class="row between">
            <div>
              <strong style="font-size:15.5px; color:var(--ink-deep);">${esc(o.customerName)}</strong>
              <span class="badge ${badgeClass}" style="margin-left:8px;">${esc(o.status)}</span>
              <span class="badge badge-info" style="margin-left:4px;">${esc(o.mode)}</span>
              <div style="font-size:12.5px; color:var(--ink-muted); margin-top:2px;">${esc(o.phone || '')} ${o.address ? '· ' + esc(o.address) : ''}</div>
            </div>
            <div class="num" style="font-weight:800; font-size:18px; color:var(--ink-deep);">${inr(o.total)}</div>
          </div>
          <div class="order-items-list">
            ${o.items.map((it) => `<div class="row between" style="padding:3px 0;"><span>${esc(it.name)} × ${it.qty}</span><span class="num">${inr(it.qty * it.price)}</span></div>`).join('')}
            ${o.note ? `<div style="margin-top:6px; font-size:12px; color:var(--ink-muted); font-style:italic;">Customer note: "${esc(o.note)}"</div>` : ''}
          </div>
          ${stockWarnings.length && o.status === 'Pending' ? `<div class="callout callout-warn" style="margin-bottom:10px; font-size:12.5px;">Stock check needed: ${esc(stockWarnings.join(', '))}</div>` : ''}
          ${o.status === 'Pending' ? `
            <div class="row" style="gap:8px;">
              <button class="btn btn-primary btn-sm" type="button" data-confirm-order="${esc(o.id)}">Confirm Order &amp; Record Sale</button>
              <button class="btn btn-danger btn-sm" type="button" data-decline-order="${esc(o.id)}">Decline</button>
            </div>
          ` : ''}
        </div>
      `;
    }).join('') || '<div class="empty-state">No local customer orders yet.</div>';

    // Customer preview catalog
    $('custStoreBadge').textContent = state.meta.shopName;
    $('customerCatalogGrid').innerHTML = state.products.slice(0, 12).map((p) => `
      <button class="pos-item" type="button" data-cust-add="${esc(p.id)}">
        <div class="pos-item-name">${esc(p.name)}</div>
        <div class="pos-item-hi">${esc(p.unit)}</div>
        <div class="pos-item-bottom">
          <span class="pos-price num">${inr(p.sellPrice)}</span>
          <span class="pos-stock">${p.stock > 0 ? 'Ask' : 'Check'}</span>
        </div>
      </button>
    `).join('');
    renderCustomerCart();
  }

  function renderCustomerCart() {
    const total = customerCart.reduce((a, c) => a + c.qty * c.price, 0);
    $('customerCartList').innerHTML = customerCart.length
      ? customerCart.map((c) => `
          <div class="row between" style="padding:5px 0; border-bottom:1px solid #EDF4F1; font-size:13px;">
            <span>${esc(c.name)} × ${c.qty}</span>
            <span class="num" style="font-weight:600;">${inr(c.qty * c.price)}</span>
          </div>
        `).join('') + `<div class="row between" style="margin-top:8px; font-weight:800;"><span>Est. Total</span><span class="num">${inr(total)}</span></div>`
      : '<div style="font-size:13px; color:var(--ink-muted); padding:8px 0;">Tap products on the left to build a request.</div>';
  }

  // Chatbot View
  function initChatWelcome() {
    if (chatHistory.length) return;
    chatHistory = [{
      role: 'bot',
      text: state.meta.language === 'hi'
        ? 'Namaste! Main VyaparAI hoon. Aapke shop records ke aadhar par stock, profit aur reorder sawalon ke jawab dene ke liye taiyaar hoon. Kya jaan’na chahenge?'
        : 'Namaste! I am VyaparAI. Ask me in Hindi, Hinglish, or English about tomorrow’s reorder, slow-moving cash, today’s gross profit, or a ₹5,000 purchase budget.',
      meta: 'Read-only access to local records · Owner confirms every stock change.'
    }];
  }

  function renderChat() {
    initChatWelcome();
    const box = $('chatMessages');
    box.innerHTML = chatHistory.map((m) => {
      if (m.role === 'user') {
        return `<div class="msg msg-user"><div class="msg-label">Owner</div><div>${esc(m.text)}</div></div>`;
      }
      const tbl = m.table
        ? `<table class="msg-table"><thead><tr>${m.table.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${m.table.rows.map((r) => `<tr>${r.map((cell, ci) => `<td class="${ci > 0 ? 'num' : ''}">${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
        : '';
      const act = m.action
        ? `<div style="margin-top:8px;"><button class="btn btn-secondary btn-sm" type="button" data-go="${esc(m.action.view)}" ${m.action.filter ? `data-filter="${esc(m.action.filter)}"` : ''}>${esc(m.action.label)}</button></div>`
        : '';
      return `
        <div class="msg msg-bot">
          <div class="msg-label">VyaparAI</div>
          <div style="white-space:pre-line;">${esc(m.text)}</div>
          ${tbl}
          ${act}
          ${m.meta ? `<div class="msg-meta">${esc(m.meta)}</div>` : ''}
        </div>
      `;
    }).join('');
    box.scrollTop = box.scrollHeight;
  }

  function sendChatMessage(raw) {
    const text = (raw || '').trim();
    if (!text) return;
    chatHistory.push({ role: 'user', text });
    const reply = DATA.answerQuery(text, state, state.meta.language);
    chatHistory.push({ role: 'bot', ...reply });
    renderChat();
  }

  // Settings View
  function renderSettings() {
    $('setShopName').value = state.meta.shopName || '';
    $('setOwnerName').value = state.meta.ownerName || '';
    $('setLocation').value = state.meta.location || '';
    $('setLocalConsent').checked = state.meta.localOnlyConsent !== false;
    updateStorageBadge();
  }

  function renderAll() {
    applyLanguage();
    renderBadges();
    renderHome();
    renderSales();
    renderBillDraft();
    renderPurchaseHistory();
    renderStock();
    renderOrders();
    renderChat();
    renderSettings();
  }

  // Modals
  function openModal(id) {
    $(id).classList.add('open');
    $(id).setAttribute('aria-hidden', 'false');
  }
  function closeModal(id) {
    $(id).classList.remove('open');
    $(id).setAttribute('aria-hidden', 'true');
  }

  // Export CSV helper
  function downloadFile(name, content, mime) {
    const blob = new Blob([content], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  // Event Wiring
  function bindEvents() {
    // Language toggle
    $('lang-en').onclick = () => { state.meta.language = 'en'; saveState(); renderAll(); };
    $('lang-hi').onclick = () => { state.meta.language = 'hi'; saveState(); renderAll(); };
    $('btnQuickSettings').onclick = () => goToView('settings');

    // Delegated clicks
    document.body.addEventListener('click', (e) => {
      const nav = e.target.closest('[data-view]');
      if (nav) { goToView(nav.getAttribute('data-view')); return; }

      const go = e.target.closest('[data-go]');
      if (go) {
        goToView(go.getAttribute('data-go'), {
          filter: go.getAttribute('data-filter'),
          prompt: go.getAttribute('data-prompt')
        });
        return;
      }

      const closeM = e.target.closest('[data-close-modal]');
      if (closeM) { closeModal(closeM.getAttribute('data-close-modal')); return; }

      // Quick reorder draft from home
      const dr = e.target.closest('[data-draft-reorder]');
      if (dr) {
        const pid = dr.getAttribute('data-draft-reorder');
        const qty = parseInt(dr.getAttribute('data-draft-qty'), 10) || 1;
        const p = state.products.find((x) => x.id === pid);
        if (p) {
          billDraft.push({ rawName: p.name, matchedId: p.id, qty, costPrice: p.costPrice, uncertain: false, include: true, note: 'Added from stock alert' });
          billEntryMethod = 'Manual Entry';
          startBillTimer();
          goToView('bills');
          toast(`Drafted +${qty} ${p.name} in Bill Scanner for your review.`);
        }
        return;
      }

      // POS category
      const pc = e.target.closest('[data-pos-cat]');
      if (pc) { posCategory = pc.getAttribute('data-pos-cat'); renderSales(); return; }

      // Add to cart
      const ac = e.target.closest('[data-add-cart]');
      if (ac) { addToCart(ac.getAttribute('data-add-cart'), 1, 'POS'); return; }

      // Cart delta
      const cd = e.target.closest('[data-cart-delta]');
      if (cd) {
        const id = cd.getAttribute('data-cart-id');
        const delta = parseInt(cd.getAttribute('data-cart-delta'), 10);
        const item = cart.find((c) => c.productId === id);
        const prod = state.products.find((p) => p.id === id);
        if (item) {
          item.qty += delta;
          if (item.qty <= 0) cart = cart.filter((c) => c.productId !== id);
          else if (prod && item.qty > prod.stock) { item.qty = prod.stock; toast(`Max stock available: ${prod.stock}`, 'warn'); }
          renderCart();
        }
        return;
      }

      // Sample voice chips
      const sv = e.target.closest('[data-sample-voice]');
      if (sv) {
        const txt = sv.getAttribute('data-sample-voice');
        $('voiceTextInput').value = txt;
        voiceDraft = DATA.parseVoiceEntry(txt, state.products);
        renderVoiceDraft();
        return;
      }

      // Voice draft remove
      const vdr = e.target.closest('[data-vd-remove]');
      if (vdr) { voiceDraft.splice(parseInt(vdr.getAttribute('data-vd-remove'), 10), 1); renderVoiceDraft(); return; }

      // Bill delete row
      const bd = e.target.closest('[data-bill-del]');
      if (bd) { billDraft.splice(parseInt(bd.getAttribute('data-bill-del'), 10), 1); renderBillDraft(); return; }

      // Stock filter chips
      const sf = e.target.closest('[data-stock-filter]');
      if (sf) {
        stockFilter = sf.getAttribute('data-stock-filter');
        document.querySelectorAll('[data-stock-filter]').forEach((c) => c.classList.remove('active'));
        sf.classList.add('active');
        renderStock();
        return;
      }

      // Open adjust modal
      const adj = e.target.closest('[data-adjust-id]');
      if (adj) {
        const p = state.products.find((x) => x.id === adj.getAttribute('data-adjust-id'));
        if (p) {
          $('amProductId').value = p.id;
          $('amProductLabel').textContent = p.name;
          $('amCurrentLabel').textContent = `Current recorded stock: ${p.stock} ${p.unit}`;
          $('amType').value = 'Physical Count';
          $('amQtyLabel').textContent = 'Actual Shelf Quantity';
          $('amQty').value = p.stock;
          $('amReason').value = '';
          openModal('adjustModal');
        }
        return;
      }

      // Edit product modal
      const ed = e.target.closest('[data-edit-id]');
      if (ed) {
        const p = state.products.find((x) => x.id === ed.getAttribute('data-edit-id'));
        if (p) {
          $('productModalTitle').textContent = 'Edit Product';
          $('pmId').value = p.id;
          $('pmName').value = p.name;
          $('pmNameHi').value = p.nameHi || '';
          $('pmCategory').value = p.category;
          $('pmCost').value = p.costPrice;
          $('pmSell').value = p.sellPrice;
          $('pmStock').value = p.stock;
          $('pmMin').value = p.minStock;
          openModal('productModal');
        }
        return;
      }

      // Orders sub-tabs
      const ot = e.target.closest('[data-order-tab]');
      if (ot) {
        const tab = ot.getAttribute('data-order-tab');
        $('tabOrdersOwner').classList.toggle('active', tab === 'owner');
        $('tabOrdersCustomer').classList.toggle('active', tab === 'customer');
        $('ordersOwnerPane').style.display = tab === 'owner' ? 'block' : 'none';
        $('ordersCustomerPane').style.display = tab === 'customer' ? 'block' : 'none';
        return;
      }

      // Confirm local order
      const co = e.target.closest('[data-confirm-order]');
      if (co) {
        const ord = state.localOrders.find((x) => x.id === co.getAttribute('data-confirm-order'));
        if (!ord) return;
        let total = 0, profit = 0;
        const saleItems = [];
        ord.items.forEach((it) => {
          const p = state.products.find((x) => x.id === it.productId);
          if (p) {
            const actualQty = Math.min(p.stock, it.qty);
            p.stock = Math.max(0, p.stock - it.qty);
            p.daysSinceLastSale = 0;
            p.updatedAt = new Date().toISOString();
            total += it.qty * p.sellPrice;
            profit += it.qty * (p.sellPrice - p.costPrice);
            saleItems.push({ productId: p.id, name: p.name, qty: it.qty, price: p.sellPrice, cost: p.costPrice });
          }
        });
        ord.status = 'Confirmed';
        state.sales.push({
          id: 's_' + Date.now(),
          date: new Date().toISOString().slice(0, 10),
          time: new Date().toTimeString().slice(0, 5),
          paymentMode: 'UPI',
          source: 'Local Order',
          items: saleItems,
          total,
          grossProfit: Math.round(profit)
        });
        saveState();
        renderAll();
        toast(`Order confirmed for ${ord.customerName} & deducted from stock.`);
        return;
      }

      // Decline local order
      const dec = e.target.closest('[data-decline-order]');
      if (dec) {
        const ord = state.localOrders.find((x) => x.id === dec.getAttribute('data-decline-order'));
        if (ord) {
          ord.status = 'Declined';
          saveState();
          renderAll();
          toast(`Order from ${ord.customerName} declined.`, 'warn');
        }
        return;
      }

      // Customer catalog add
      const ca = e.target.closest('[data-cust-add]');
      if (ca) {
        const p = state.products.find((x) => x.id === ca.getAttribute('data-cust-add'));
        if (p) {
          const ex = customerCart.find((c) => c.productId === p.id);
          if (ex) ex.qty += 1;
          else customerCart.push({ productId: p.id, name: p.name, qty: 1, price: p.sellPrice });
          renderCustomerCart();
        }
        return;
      }

      // Quick chat chips
      const qc = e.target.closest('[data-quick-chat]');
      if (qc) { sendChatMessage(qc.getAttribute('data-quick-chat')); return; }
    });

    // Inputs & live edits
    $('posSearch').addEventListener('input', renderSales);
    $('stockSearch').addEventListener('input', renderStock);

    $('btnClearCart').onclick = () => { cart = []; renderCart(); };

    $('btnConfirmSale').onclick = () => {
      if (!cart.length) return;
      const total = cart.reduce((a, c) => a + c.qty * c.price, 0);
      const profit = Math.round(cart.reduce((a, c) => a + c.qty * (c.price - c.cost), 0));
      const sources = [...new Set(cart.map((c) => c.source || 'POS'))].join(' + ');
      cart.forEach((c) => {
        const p = state.products.find((x) => x.id === c.productId);
        if (p) {
          p.stock = Math.max(0, p.stock - c.qty);
          p.daysSinceLastSale = 0;
          p.updatedAt = new Date().toISOString();
        }
      });
      state.sales.push({
        id: 's_' + Date.now(),
        date: new Date().toISOString().slice(0, 10),
        time: new Date().toTimeString().slice(0, 5),
        paymentMode: $('salePaymentMode').value,
        source: sources,
        items: cart.map((c) => ({ productId: c.productId, name: c.name, qty: c.qty, price: c.price, cost: c.cost })),
        total,
        grossProfit: profit
      });
      cart = [];
      saveState();
      renderAll();
      toast(`Sale recorded (${inr(total)}) · Est. gross profit ${inr(profit)}.`);
    };

    // Voice parse button
    $('btnParseVoice').onclick = () => {
      const txt = $('voiceTextInput').value;
      const parsed = DATA.parseVoiceEntry(txt, state.products);
      if (!parsed.length) {
        toast('Could not match items. Try e.g. "Do packet milk aur ek bread".', 'warn');
        return;
      }
      voiceDraft = parsed;
      renderVoiceDraft();
    };

    // Voice draft qty edits
    $('voiceDraftBox').addEventListener('input', (e) => {
      const idx = e.target.getAttribute('data-vd-qty');
      if (idx !== null) voiceDraft[parseInt(idx, 10)].qty = Math.max(1, parseInt(e.target.value, 10) || 1);
    });

    // Web Speech API (graceful fallback)
    $('btnVoiceMic').onclick = () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        toast('Voice mic is unavailable in this browser. Try typing or clicking a sample phrase below.', 'warn');
        return;
      }
      if (isListening && recognition) {
        recognition.stop();
        return;
      }
      recognition = new SR();
      recognition.lang = state.meta.language === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.interimResults = false;
      isListening = true;
      $('btnVoiceMic').classList.add('listening');
      $('voiceBtnText').textContent = t('stopVoice');
      recognition.onresult = (ev) => {
        const transcript = ev.results[0][0].transcript;
        $('voiceTextInput').value = transcript;
        voiceDraft = DATA.parseVoiceEntry(transcript, state.products);
        renderVoiceDraft();
      };
      recognition.onend = () => {
        isListening = false;
        $('btnVoiceMic').classList.remove('listening');
        $('voiceBtnText').textContent = t('startVoice');
      };
      recognition.onerror = () => {
        toast('Could not capture voice audio. Type or tap a sample phrase instead.', 'warn');
      };
      recognition.start();
    };

    // Bill Scanner events
    $('btnLoadSampleBill').onclick = () => {
      $('billPreviewImg').src = 'assets/sample_bill.jpg';
      $('billPreviewWrap').style.display = 'block';
      $('billSupplier').value = DATA.SAMPLE_BILL.supplier;
      $('billInvoiceNo').value = DATA.SAMPLE_BILL.invoiceNo;
      billEntryMethod = 'Scanned Bill';
      startBillTimer();
      toast('Sample wholesale bill loaded. Click "Scan Bill (Extract Draft)" to test OCR.');
    };

    $('billFileInput').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        $('billPreviewImg').src = reader.result;
        $('billPreviewWrap').style.display = 'block';
        billEntryMethod = 'Scanned Bill';
        startBillTimer();
        toast('Photo loaded. In this prototype, add or review extracted line items on the right.');
      };
      reader.readAsDataURL(file);
    });

    $('btnRunOcr').onclick = () => {
      $('billScanBeam').style.display = 'block';
      $('btnRunOcr').disabled = true;
      setTimeout(() => {
        $('billScanBeam').style.display = 'none';
        $('btnRunOcr').disabled = false;
        billDraft = DATA.SAMPLE_BILL.items.map((it) => ({ ...it, include: true }));
        $('billSupplier').value = DATA.SAMPLE_BILL.supplier;
        $('billInvoiceNo').value = DATA.SAMPLE_BILL.invoiceNo;
        renderBillDraft();
        toast('Extracted 5 line items into editable draft. 1 price change flagged for review!', 'warn');
      }, 1150);
    };

    $('btnManualBlankBill').onclick = () => {
      billEntryMethod = 'Manual Entry';
      startBillTimer();
      billDraft = [{ rawName: '', matchedId: '', qty: 1, costPrice: 0, uncertain: false, include: true, note: 'Manual entry' }];
      renderBillDraft();
    };

    $('btnAddBillRow').onclick = () => {
      if (!billTimerInterval) startBillTimer();
      billDraft.push({ rawName: '', matchedId: '', qty: 1, costPrice: 0, uncertain: false, include: true, note: '' });
      renderBillDraft();
    };

    $('billDraftBody').addEventListener('input', (e) => {
      const iName = e.target.getAttribute('data-bill-name');
      const iQty = e.target.getAttribute('data-bill-qty');
      const iCost = e.target.getAttribute('data-bill-cost');
      if (iName !== null) billDraft[iName].rawName = e.target.value;
      if (iQty !== null) { billDraft[iQty].qty = Math.max(0, Number(e.target.value) || 0); billDraft[iQty].uncertain = false; updateBillDraftTotalOnly(); }
      if (iCost !== null) { billDraft[iCost].costPrice = Math.max(0, Number(e.target.value) || 0); billDraft[iCost].uncertain = false; updateBillDraftTotalOnly(); }
    });

    $('billDraftBody').addEventListener('change', (e) => {
      const iTog = e.target.getAttribute('data-bill-toggle');
      const iMatch = e.target.getAttribute('data-bill-match');
      if (iTog !== null) { billDraft[iTog].include = e.target.checked; renderBillDraft(); }
      if (iMatch !== null) {
        billDraft[iMatch].matchedId = e.target.value;
        const p = state.products.find((x) => x.id === e.target.value);
        if (p && !billDraft[iMatch].rawName) billDraft[iMatch].rawName = p.name;
        renderBillDraft();
      }
    });

    function updateBillDraftTotalOnly() {
      let total = 0;
      billDraft.forEach((row, idx) => {
        const line = (Number(row.qty) || 0) * (Number(row.costPrice) || 0);
        if (row.include !== false) total += line;
        const tr = $('billDraftBody').children[idx];
        if (tr && tr.children[4]) tr.children[4].textContent = inr(line);
      });
      $('billDraftTotal').textContent = inr(total);
      $('btnConfirmBill').disabled = total <= 0;
    }

    $('btnConfirmBill').onclick = () => {
      const confirmed = billDraft.filter((r) => r.include !== false && r.qty > 0 && r.rawName.trim());
      if (!confirmed.length) { toast('Add at least one valid item to confirm.', 'warn'); return; }
      stopBillTimer();
      let total = 0;
      confirmed.forEach((row) => {
        total += row.qty * row.costPrice;
        let prod = row.matchedId ? state.products.find((p) => p.id === row.matchedId) : null;
        if (prod) {
          prod.stock += Number(row.qty);
          prod.costPrice = Number(row.costPrice);
          prod.updatedAt = new Date().toISOString();
        } else {
          state.products.push({
            id: 'p_' + Date.now() + '_' + Math.floor(Math.random() * 100),
            name: row.rawName.trim(),
            nameHi: row.rawName.trim(),
            category: 'General',
            unit: 'unit',
            stock: Number(row.qty),
            minStock: 5,
            costPrice: Number(row.costPrice),
            sellPrice: Math.ceil(Number(row.costPrice) * 1.15),
            avgDailySales: 1,
            lastWeekDailyAvg: 1,
            leadTimeDays: 2,
            daysSinceLastSale: 0,
            updatedAt: new Date().toISOString()
          });
        }
      });
      state.purchases.push({
        id: 'b_' + Date.now(),
        invoiceNo: $('billInvoiceNo').value || ('INV-' + String(Date.now()).slice(-4)),
        supplier: $('billSupplier').value || 'Local Supplier',
        date: new Date().toISOString().slice(0, 10),
        source: billEntryMethod,
        entrySeconds: billElapsedSeconds || 12,
        items: confirmed.map((r) => ({ name: r.rawName, qty: r.qty, costPrice: r.costPrice, total: r.qty * r.costPrice })),
        total: Math.round(total)
      });
      billDraft = [];
      saveState();
      renderAll();
      toast(`Purchase saved (${inr(total)}) & stock updated! Time logged: ${billElapsedSeconds || 12}s.`);
    };

    // Add / Save Product Modal
    $('btnAddProduct').onclick = () => {
      $('productModalTitle').textContent = 'Add Product';
      $('pmId').value = '';
      $('pmName').value = '';
      $('pmNameHi').value = '';
      $('pmCategory').value = 'Staples';
      $('pmCost').value = '';
      $('pmSell').value = '';
      $('pmStock').value = '0';
      $('pmMin').value = '5';
      openModal('productModal');
    };

    $('btnSaveProduct').onclick = () => {
      const name = $('pmName').value.trim();
      const cost = Number($('pmCost').value) || 0;
      const sell = Number($('pmSell').value) || 0;
      if (!name) { toast('Product name is required.', 'warn'); return; }
      const id = $('pmId').value;
      if (id) {
        const p = state.products.find((x) => x.id === id);
        if (p) {
          p.name = name;
          p.nameHi = $('pmNameHi').value.trim() || name;
          p.category = $('pmCategory').value.trim() || 'General';
          p.costPrice = cost;
          p.sellPrice = sell;
          p.stock = Math.max(0, Number($('pmStock').value) || 0);
          p.minStock = Math.max(0, Number($('pmMin').value) || 0);
          p.updatedAt = new Date().toISOString();
        }
      } else {
        state.products.unshift({
          id: 'p_' + Date.now(),
          name,
          nameHi: $('pmNameHi').value.trim() || name,
          category: $('pmCategory').value.trim() || 'General',
          unit: 'unit',
          stock: Math.max(0, Number($('pmStock').value) || 0),
          minStock: Math.max(0, Number($('pmMin').value) || 0),
          costPrice: cost,
          sellPrice: sell,
          avgDailySales: 1,
          lastWeekDailyAvg: 1,
          leadTimeDays: 2,
          daysSinceLastSale: 0,
          updatedAt: new Date().toISOString()
        });
      }
      saveState();
      closeModal('productModal');
      renderAll();
      toast(`Saved product: ${name}`);
    };

    // Stock adjustment modal
    $('amType').addEventListener('change', () => {
      const tval = $('amType').value;
      $('amQtyLabel').textContent = tval === 'Physical Count' ? 'Actual Shelf Quantity' : tval === 'Spoilage' ? 'Damaged / Expired Quantity' : 'Returned Quantity';
    });

    $('btnSaveAdjustment').onclick = () => {
      const p = state.products.find((x) => x.id === $('amProductId').value);
      if (!p) return;
      const type = $('amType').value;
      const qty = Math.max(0, parseInt($('amQty').value, 10) || 0);
      let delta = 0;
      if (type === 'Physical Count') { delta = qty - p.stock; p.stock = qty; }
      else if (type === 'Spoilage') { delta = -Math.min(p.stock, qty); p.stock = Math.max(0, p.stock - qty); }
      else { delta = qty; p.stock += qty; }
      p.updatedAt = new Date().toISOString();
      state.adjustments.push({
        id: 'a_' + Date.now(),
        date: new Date().toISOString().slice(0, 10),
        productId: p.id,
        productName: p.name,
        type,
        delta,
        reason: $('amReason').value.trim() || `${type} updated by owner`
      });
      saveState();
      closeModal('adjustModal');
      renderAll();
      toast(`Stock updated for ${p.name} (${delta >= 0 ? '+' : ''}${delta}).`);
    };

    // Customer Order Submission
    $('btnSubmitCustomerOrder').onclick = () => {
      if (!customerCart.length) { toast('Add at least one item to request.', 'warn'); return; }
      const name = $('custName').value.trim() || 'Local Customer';
      const total = customerCart.reduce((a, c) => a + c.qty * c.price, 0);
      state.localOrders.push({
        id: 'ord_' + Date.now(),
        customerName: name,
        phone: $('custPhone').value.trim(),
        address: '',
        mode: $('custMode').value,
        status: 'Pending',
        createdAt: new Date().toISOString(),
        note: $('custNote').value.trim(),
        items: customerCart.map((c) => ({ ...c })),
        total
      });
      customerCart = [];
      $('custNote').value = '';
      saveState();
      renderAll();
      // Switch to owner queue so the user sees it arrive immediately
      $('tabOrdersOwner').click();
      toast(`New local order request from ${name} received in Owner Queue!`);
    };

    // Chat form
    $('chatForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = $('chatInput').value;
      $('chatInput').value = '';
      sendChatMessage(v);
    });
    $('btnClearChat').onclick = () => { chatHistory = []; renderChat(); };

    // Export CSV
    $('btnExportSalesCsv').onclick = () => {
      const header = 'Date,Time,Payment,Source,Items,Total,GrossProfit\n';
      const body = state.sales.map((s) => `${s.date},${s.time || ''},${s.paymentMode},"${s.source || ''}","${s.items.map((i) => `${i.name} x${i.qty}`).join('; ')}",${s.total},${s.grossProfit}`).join('\n');
      downloadFile('vyaparai-sales.csv', header + body, 'text/csv');
      toast('Sales ledger exported as CSV.');
    };

    // Settings
    $('btnSaveSettings').onclick = () => {
      state.meta.shopName = $('setShopName').value.trim() || 'Sharma Kirana Store';
      state.meta.ownerName = $('setOwnerName').value.trim() || 'Rajesh Sharma';
      state.meta.location = $('setLocation').value.trim();
      state.meta.localOnlyConsent = $('setLocalConsent').checked;
      saveState();
      renderAll();
      toast('Shop profile saved.');
    };

    $('btnExportJson').onclick = () => {
      downloadFile('vyaparai-backup.json', JSON.stringify(state, null, 2), 'application/json');
      toast('Backup exported as JSON.');
    };

    $('importJsonInput').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed.products) throw new Error('Invalid file');
          state = parsed;
          saveState();
          renderAll();
          toast('Backup imported successfully.');
        } catch (_) {
          toast('Invalid backup JSON file.', 'danger');
        }
      };
      reader.readAsText(file);
    });

    $('btnResetDemo').onclick = async () => {
      state = DATA.createSeedState();
      cart = []; billDraft = []; voiceDraft = []; customerCart = []; chatHistory = [];
      saveState();
      renderAll();
      toast('Sample demo data restored.');
    };
  }

  // Boot
  loadInitialState().then(() => {
    bindEvents();
    renderAll();
  });
})();
