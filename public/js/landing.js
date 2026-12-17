(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const num = n => Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 });
  const fclass = n => ({ petrol: 'petrol', diesel: 'diesel', cng: 'cng' })[String(n).toLowerCase()] || '';
  const CIRC = 339.3;                         // circumference of the gauge ring (r = 54)

  /* Click anywhere in the hero opens the dashboard (the rest of the page scrolls normally) */
  $('hero').addEventListener('click', e => { if (!e.target.closest('a, button')) location.href = 'dashboard.html'; });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target === document.body && scrollY < innerHeight / 2) { e.preventDefault(); location.href = 'dashboard.html'; }
  });

  // Signed-in admins get a shortcut instead of "Admin login"
  fetch('/api/me').then(r => {
    if (!r.ok) return;
    ['navlogin', 'rolelogin'].forEach(id => { const a = $(id); a.textContent = 'Open the dashboard'; a.href = 'dashboard.html'; });
  }).catch(() => {});

  /* ---------- 3D scene, with a flat fallback ---------- */
  let scene = window.TankScene ? window.TankScene.create($('scene')) : null;
  function flat(tanks) {
    $('scene').innerHTML = '<div class="fallback">' + tanks.map(t => {
      const p = t.capacity ? (t.current_stock / t.capacity) * 100 : 0;
      return `<div class="row"><span>${esc(t.branch_name.replace(/ Petrol Pump$/i, ''))}, ${esc(t.fuel_name)}</span>
        <div class="bar"><i class="${fclass(t.fuel_name)} ${p < 25 ? 'low' : ''}" style="width:${p}%"></i></div><span class="num">${num(t.current_stock)} L</span></div>`;
    }).join('') + '</div>';
  }

  /* ---------- page content ---------- */
  let gaugesBuilt = '';
  function paintGauges(fuels) {
    const sig = fuels.map(f => f.fuel_name).join(',');
    if (sig !== gaugesBuilt) {
      gaugesBuilt = sig;
      $('gauges').innerHTML = fuels.map(f => `
        <div class="gauge ${fclass(f.fuel_name)}" data-fuel="${esc(f.fuel_name)}">
          <div class="ring"><svg viewBox="0 0 124 124" aria-hidden="true"><circle class="track" cx="62" cy="62" r="54"/><circle class="val" cx="62" cy="62" r="54"/></svg><b class="pc">0%</b></div>
          <div><h3>${esc(f.fuel_name)}</h3><div class="amt"></div><p></p></div>
        </div>`).join('');
    }
    requestAnimationFrame(() => requestAnimationFrame(() => {
      fuels.forEach(f => {
        const el = document.querySelector(`.gauge[data-fuel="${CSS.escape(f.fuel_name)}"]`); if (!el) return;
        const p = f.capacity ? f.stock / f.capacity : 0;
        el.querySelector('.val').style.strokeDashoffset = CIRC * (1 - Math.min(1, p));
        el.querySelector('.pc').textContent = f.tanks ? Math.round(p * 100) + '%' : '–';
        el.querySelector('.amt').textContent = f.tanks ? `${num(f.stock)} L of ${num(f.capacity)} L` : 'Not stocked yet';
        const d = f.description ? f.description.replace(/[.!?]?\s*$/, '.') + ' ' : '';
        el.querySelector('p').textContent = d + (f.tanks ? ` Held in ${f.tanks} ${f.tanks === 1 ? 'tank' : 'tanks'}.` : ' No tank has been set up for it.');
      });
    }));
  }

  function paintBranches(branches) {
    $('branchlist').innerHTML = branches.map(b => {
      const state = !b.pumps ? 'none' : b.active_pumps === b.pumps ? 'ok' : b.active_pumps ? 'part' : 'none';
      const tel = b.contact_number ? `<a href="tel:${esc(b.contact_number)}" style="color:inherit">${esc(b.contact_number)}</a>` : 'No phone listed';
      return `<div class="branch"><b>${esc(b.branch_name)}</b>
        <span class="addr">${esc(b.address)}, ${esc(b.city)}, ${esc(b.state)}</span>
        <span class="tel">${tel}</span>
        <span class="pumps"><span class="dot ${state}"></span>${b.active_pumps} of ${b.pumps} pumps running</span></div>`;
    }).join('') || '<p class="sub">No branches in the database yet.</p>';
  }

  function paintNow(t) {
    $('now').textContent = `Right now: ${t.branches} ${t.branches === 1 ? 'branch' : 'branches'}, ${t.activePumps} of ${t.pumps} pumps running, ${num(t.stock)} L in stock.`;
  }

  async function load() {
    try {
      const r = await fetch('/api/public/overview');
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || r.statusText);
      if (scene) scene.update(d.tanks); else flat(d.tanks);
      paintGauges(d.fuels); paintBranches(d.branches); paintNow(d.totals);
<<<<<<< HEAD
      $('updated').textContent = 'Connected to MySQL · Last refreshed at ' + new Date().toLocaleTimeString('en-IN');
      setLive(true, 'Auto-refresh · connected');
    } catch (e) {
      $('now').textContent = 'Can’t reach the database. Check the hosted database connection and reload.';
      setLive(false, 'Database unavailable');
=======
      $('updated').textContent = 'Data comes live from MySQL. Last refreshed at ' + new Date().toLocaleTimeString('en-IN');
    } catch (e) {
      $('now').textContent = 'Can’t reach the database yet. Check your .env settings and reload.';
>>>>>>> af7d0a8d2e19d2d42d3469324e7149973f71d315
      $('gauges').innerHTML = '<p class="sub">Live stock will appear here once the database is connected.</p>';
      loaded = false;
    }
  }
  let loaded = true;

<<<<<<< HEAD
  /* ---------- serverless-friendly auto refresh ---------- */
  function setLive(on, text) {
    $('live').className = 'live ' + (on ? 'on' : 'off');
    $('livetext').textContent = text;
  }

  load();
  window.setInterval(() => {
    if (document.visibilityState === 'visible') load();
  }, 10000);

=======
  /* ---------- live updates ---------- */
  function setLive(on, text) { $('live').className = 'live ' + (on ? 'on' : 'off'); $('livetext').textContent = text; }
  load();
  const es = new EventSource('/api/events');
  es.addEventListener('tick', e => {
    const { db } = JSON.parse(e.data);
    setLive(db, db ? 'Live from MySQL' : 'Database offline');
    if (db && !loaded) { loaded = true; load(); }
  });
  es.addEventListener('change', e => {
    const t = JSON.parse(e.data).tables;
    if (t.some(n => ['fuel_tanks', 'fuel_pumps', 'branches', 'fuel_types'].includes(n))) load();
  });
  es.onerror = () => setLive(false, 'Reconnecting…');
>>>>>>> af7d0a8d2e19d2d42d3469324e7149973f71d315
})();
