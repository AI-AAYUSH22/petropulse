(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const GROUP_ORDER = ['Sales', 'Stock', 'People', 'Money', 'Setup'];

  const state = {
    tables: [], view: 'overview', branch: '',
    cache: {},            // table name -> last payload (for change detection)
    sort: {}, q: '', flash: null, kpis: null, dbUp: null
  };

  /* ---------- formatting ---------- */
  const inr = (n, d = 0) => '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });
  const num = (n, d = 0) => Number(n).toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });
  const dmy = s => { const [y, m, d] = s.slice(0, 10).split('-'); return `${+d} ${MONTHS[+m - 1]} ${y}`; };

  function cell(type, v) {
    if (v === null || v === undefined || v === '') return ['—', 'nil'];
    switch (type) {
      case 'money': return [inr(v, 2), 'r'];
      case 'qty':   return [num(v, 2), 'r'];
      case 'int':   return [esc(v), 'r'];
      case 'date':  return [dmy(v), ''];
      case 'datetime': return [`${dmy(v)}, ${v.slice(11, 16)}`, ''];
      case 'time':  return [v.slice(0, 5), ''];
      case 'pct': {
        const p = Number(v), low = p < 25;
        return [`<span class="minibar"><span class="bar"><i class="${low ? 'low' : ''}" style="width:${Math.min(100, p)}%"></i></span>${num(p, 1)}%</span>`, ''];
      }
      case 'fuel': return [fuelTag(v), ''];
      case 'badge': {
        const t = String(v).toLowerCase();
        const k = ['active', 'completed', 'paid', 'open'].includes(t) ? 'ok' : ['pending', 'in progress'].includes(t) ? 'warn' : ['inactive', 'faulty', 'closed', 'cancelled'].includes(t) ? 'bad' : '';
        return [`<span class="pill ${k}">${esc(v)}</span>`, ''];
      }
      default: return [esc(v), String(v).length > 40 ? 'wide' : ''];
    }
  }

  const fclass = n => ({ petrol: 'petrol', diesel: 'diesel', cng: 'cng' })[String(n).toLowerCase()] || '';
  const fuelTag = n => `<span class="fuel"><i class="fd ${fclass(n)}"></i>${esc(n)}</span>`;

  async function api(path) {
    const r = await fetch(path);
    if (r.status === 401) { location.href = 'login.html?next=dashboard.html'; throw new Error('Please sign in'); }
    const body = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(body.error || r.statusText);
    return body;
  }
  function toast(msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    $('toasts').appendChild(t); setTimeout(() => t.remove(), 5000);
  }
  function setLive(on, text) { $('live').className = 'live ' + (on ? 'on' : 'off'); $('livetext').textContent = text; }
  const stamp = () => new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  /* ---------- navigation ---------- */
  function renderNav() {
    const groups = {};
    state.tables.forEach(t => (groups[t.group] = groups[t.group] || []).push(t));
    let html = navLink('overview', 'Overview', '');
    GROUP_ORDER.filter(g => groups[g]).forEach(g => {
      html += `<div class="grp">${g}</div>` + groups[g].map(t => navLink(t.name, t.label, t.count)).join('');
    });
    $('nav').innerHTML = html;
  }
  const navLink = (id, label, count) =>
    `<a class="nav" href="#${id}" ${state.view === id ? 'aria-current="page"' : ''} data-id="${id}"><span>${esc(label)}</span><span class="cnt">${count}</span></a>`;

  async function refreshCounts() {
    try { state.tables = await api('/api/tables'); renderNav(); } catch (_) { /* shown by live indicator */ }
  }

  function route() {
    const id = (location.hash || '#overview').slice(1);
    state.view = id === 'overview' || state.tables.some(t => t.name === id) ? id : 'overview';
    state.q = '';
    $('title').textContent = state.view === 'overview' ? 'Overview' : state.tables.find(t => t.name === state.view).label;
    renderNav();
    loadView(false);
  }

  /* ---------- loading ---------- */
  async function loadView(flash) {
    try {
      if (state.view === 'overview') await loadOverview(flash);
      else await loadTable(state.view, flash);
    } catch (e) {
      $('view').innerHTML = `<div class="panel error">Couldn’t load this page: ${esc(e.message)}.<br>Check that MySQL is running and your .env settings are correct.</div>`;
    }
  }

  /* ---------- overview ---------- */
  async function loadOverview(flash) {
    const s = await api('/api/summary' + (state.branch ? `?branch=${state.branch}` : ''));
    const k = s.kpis, prev = state.kpis;
    const pctStock = k.capacity ? (k.stock / k.capacity) * 100 : 0;
    const items = [
      ['revenue', 'Sales revenue', inr(k.revenue), `${num(k.saleCount)} sales`],
      ['litres', 'Fuel sold', num(k.litres, 2) + ' L', 'across all sales'],
      ['stock', 'Fuel in tanks', num(k.stock) + ' L', `${num(pctStock)}% of ${num(k.capacity)} L capacity`],
      ['purchases', 'Fuel purchased', inr(k.purchases), 'from suppliers'],
      ['expenses', 'Expenses', inr(k.expenses), `plus ${inr(k.maintenanceCost)} maintenance`],
      ['openJobs', 'Open maintenance', num(k.openJobs), k.openJobs === 1 ? 'job pending' : 'jobs pending']
    ];
    const kpiHtml = items.map(([key, label, val, sub]) =>
      `<div class="kpi ${flash && prev && prev[key] !== k[key] ? 'flash' : ''}"><div class="lbl">${label}</div><div class="val">${val}</div><div class="sub">${sub}</div></div>`).join('');
    state.kpis = k;

    const tankHtml = s.tanks.map(t => {
      const p = t.capacity ? (t.current_stock / t.capacity) * 100 : 0;
      const old = state.lastTanks && state.lastTanks[t.tank_id];
      const changed = flash && old !== undefined && old !== t.current_stock;
      return `<div class="tank-row ${changed ? 'flash' : ''}">
        <div class="who"><b>${fuelTag(t.fuel_name)}</b><span>${esc(t.branch_name)}, tank ${esc(t.tank_number)}</span></div>
        <div class="bar" role="img" aria-label="${num(p)} percent full"><i class="${fclass(t.fuel_name)} ${p < 25 ? 'low' : ''}" style="width:${p}%"></i></div>
        <div class="amt">${num(t.current_stock)} L<small>${num(p)}% of ${num(t.capacity)}</small></div></div>`;
    }).join('') || '<div class="empty">No tanks yet.</div>';
    state.lastTanks = Object.fromEntries(s.tanks.map(t => [t.tank_id, t.current_stock]));

    const maxM = Math.max(1, ...s.methods.map(m => m.amount));
    const methHtml = s.methods.map(m =>
      `<div class="meth"><span>${esc(m.method)}</span><div class="bar"><i style="width:${(m.amount / maxM) * 100}%"></i></div><span class="num">${inr(m.amount)}</span></div>`).join('') || '<div class="empty">No payments yet.</div>';

    const totalRev = s.byFuel.reduce((a, f) => a + f.revenue, 0);
    const fuelHtml = totalRev ? `<div class="split" role="img" aria-label="Share of sales revenue by fuel">${s.byFuel.map(f => `<i class="${fclass(f.fuel_name)}" style="width:${(f.revenue / totalRev) * 100}%"></i>`).join('')}</div>
      <div style="margin-top:.6rem">${s.byFuel.map(f => `<div class="fuelrow"><span>${fuelTag(f.fuel_name)}</span><span>${num(f.litres, 2)} L</span><span>${inr(f.revenue)}</span></div>`).join('')}</div>`
      : '<div class="empty">No fuel sales yet.</div>';
    const branchRows = s.branches.map(b => `<tr><td>${esc(b.branch_name)}</td><td class="r">${inr(b.revenue)}</td><td class="r">${num(b.litres, 2)}</td><td class="r">${inr(b.expenses)}</td><td class="r">${b.staff}</td></tr>`).join('');
    const recentRows = s.recent.map(r => `<tr><td class="r">${r.sale_id}</td><td>${esc(r.branch_name)}</td><td>${dmy(r.sale_date)}, ${r.sale_date.slice(11, 16)}</td><td>${esc(r.customer_name || '—')}</td><td>${esc(r.pump_number)}</td><td>${esc(r.method || '—')}</td><td class="r">${inr(r.total_amount, 2)}</td></tr>`).join('');

    $('view').innerHTML = `
      <div class="kpis">${kpiHtml}</div>
      <div class="block"><h3>Tank levels</h3><div class="panel">${tankHtml}</div></div>
      <div class="block two">
        <div><h3>Branches</h3><div class="tablewrap"><table><thead><tr><th>Branch</th><th class="r">Revenue</th><th class="r">Litres sold</th><th class="r">Expenses</th><th class="r">Staff</th></tr></thead><tbody>${branchRows}</tbody></table></div></div>
        <div><h3>Sales by fuel</h3><div class="panel pad">${fuelHtml}</div><h3 style="margin-top:1.4rem">Payments by method</h3><div class="panel pad">${methHtml}</div></div>
      </div>
      <div class="block"><h3>Latest sales</h3><div class="tablewrap"><table><thead><tr><th class="r">Sale</th><th>Branch</th><th>When</th><th>Customer</th><th>Pump</th><th>Paid by</th><th class="r">Amount</th></tr></thead><tbody>${recentRows}</tbody></table></div></div>`;
  }

  /* ---------- table pages ---------- */
  async function loadTable(name, flash) {
    const data = await api('/api/table/' + name);
    const old = state.cache[name];
    state.flash = null;
    if (flash && old) {
      const oldMap = new Map(old.rows.map(r => [r[data.pk], JSON.stringify(r)]));
      const fresh = new Set(), edited = new Set();
      data.rows.forEach(r => {
        const prev = oldMap.get(r[data.pk]);
        if (prev === undefined) fresh.add(r[data.pk]); else if (prev !== JSON.stringify(r)) edited.add(r[data.pk]);
      });
      const gone = old.rows.length - (data.rows.length - fresh.size);
      if (fresh.size || edited.size || gone > 0) {
        state.flash = { fresh, edited };
        setTimeout(() => { state.flash = null; }, 4500);
        const parts = [];
        if (fresh.size) parts.push(`${fresh.size} new`);
        if (edited.size) parts.push(`${edited.size} updated`);
        if (gone > 0) parts.push(`${gone} removed`);
        toast(`${data.label}: ${parts.join(', ')}`);
      }
    }
    state.cache[name] = data;

    if (!$('rows')) {   // build the page shell once, then only repaint rows
      $('view').innerHTML = `<div class="toolbar"><input type="search" id="q" placeholder="Search this table" aria-label="Search this table"><span class="count" id="count"></span></div>
        <div class="tablewrap"><table><thead id="head"></thead><tbody id="rows"></tbody></table></div>`;
      $('q').addEventListener('input', e => { state.q = e.target.value; paintRows(); });
    }
    $('q').value = state.q;
    paintRows();
  }

  function paintRows() {
    const d = state.cache[state.view]; if (!d) return;
    const sort = state.sort[d.name];
    let rows = d.rows.filter(r => !state.branch || r.branch_id === undefined || String(r.branch_id) === state.branch);
    const needle = state.q.trim().toLowerCase();
    const shown = r => d.columns.map(c => cell(c.type, r[c.key])[0].replace(/<[^>]+>/g, ''));
    if (needle) rows = rows.filter(r => shown(r).join(' ').toLowerCase().includes(needle));
    if (sort) {
      const { key, dir } = sort;
      rows = [...rows].sort((a, b) => {
        const x = a[key], y = b[key];
        if (x === y) return 0; if (x == null) return 1; if (y == null) return -1;
        return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y))) * dir;
      });
    }
    $('head').innerHTML = '<tr>' + d.columns.map(c => {
      const right = ['money', 'qty', 'int'].includes(c.type);
      const arrow = sort && sort.key === c.key ? `<span class="arr">${sort.dir === 1 ? '▲' : '▼'}</span>` : '';
      return `<th class="${right ? 'r' : ''}" data-key="${c.key}" tabindex="0" role="button" aria-label="Sort by ${esc(c.label)}">${esc(c.label)}${arrow}</th>`;
    }).join('') + '</tr>';
    $('rows').innerHTML = rows.length ? rows.map(r => {
      const f = state.flash;
      const cls = f && f.fresh.has(r[d.pk]) ? 'row-new' : f && f.edited.has(r[d.pk]) ? 'row-changed' : '';
      return `<tr class="${cls}">` + d.columns.map(c => { const [h, k] = cell(c.type, r[c.key]); return `<td class="${k}">${h}</td>`; }).join('') + '</tr>';
    }).join('') : `<tr><td class="empty" colspan="${d.columns.length}">No rows${needle ? ' match your search' : ' in this table yet'}.</td></tr>`;
    $('count').textContent = `${rows.length} of ${d.rows.length} rows`;
    $('head').querySelectorAll('th').forEach(th => {
      const sortIt = () => { const key = th.dataset.key, cur = state.sort[d.name]; state.sort[d.name] = { key, dir: cur && cur.key === key ? -cur.dir : 1 }; paintRows(); };
      th.onclick = sortIt; th.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sortIt(); } };
    });
  }

<<<<<<< HEAD
  /* ---------- serverless-friendly auto refresh ---------- */
  function connect() {
    let busy = false;
    let lastCounts = 0;

    async function poll() {
      if (busy || document.visibilityState === 'hidden') return;
      busy = true;
      try {
        await api('/api/health');
        setLive(true, `Auto-refresh · ${stamp()}`);
        await loadView(true);
        if (Date.now() - lastCounts > 15000) {
          await refreshCounts();
          lastCounts = Date.now();
        }
      } catch (_) {
        setLive(false, 'Database unavailable');
      } finally {
        busy = false;
      }
    }

    setLive(true, 'Auto-refresh enabled');
    window.setInterval(poll, 5000);
=======
  /* ---------- real time ---------- */
  function connect() {
    const es = new EventSource('/api/events');
    es.addEventListener('tick', e => {
      const { db } = JSON.parse(e.data);
      setLive(db, db ? `Live, checked ${stamp()}` : 'Database offline');
      if (db && state.dbUp === false) { refreshCounts(); loadView(true); }   // recovered
      state.dbUp = db;
    });
    es.addEventListener('change', e => {
      const { tables } = JSON.parse(e.data);
      refreshCounts();
      if (state.view === 'overview') { loadView(true); toast('Database updated: ' + tables.map(n => (state.tables.find(t => t.name === n) || { label: n }).label).join(', ')); }
      else if (tables.includes(state.view)) loadView(true);
      else if (tables.some(n => state.cache[n])) Object.keys(state.cache).forEach(n => { if (tables.includes(n)) delete state.cache[n]; });
    });
    es.onerror = () => setLive(false, 'Reconnecting…');
>>>>>>> af7d0a8d2e19d2d42d3469324e7149973f71d315
  }

  /* ---------- start ---------- */
  async function init() {
    try {
      const me = await api('/api/me');
      $('who').textContent = 'Signed in as ' + me.user;
    } catch (e) { return; }                       // api() already sent us to the login page
    $('logout').addEventListener('click', async () => {
      await fetch('/api/logout', { method: 'POST' }).catch(() => {});
      location.href = 'login.html';
    });
    try {
      state.tables = await api('/api/tables');
      const branches = await api('/api/table/branches');
      $('branch').insertAdjacentHTML('beforeend', branches.rows.map(b => `<option value="${b.branch_id}">${esc(b.branch_name)}</option>`).join(''));
    } catch (e) { /* route() shows the error */ }
    $('branch').addEventListener('change', e => { state.branch = e.target.value; if (state.view === 'overview') loadView(false); else paintRows(); });
    window.addEventListener('hashchange', route);
    route();
    connect();
  }
  init();
})();
