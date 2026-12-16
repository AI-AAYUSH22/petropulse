(() => {
  const $ = id => document.getElementById(id);
  const next = 'dashboard.html';

  // Already signed in? Go straight to the dashboard.
  fetch('/api/me').then(r => { if (r.ok) location.replace(next); }).catch(() => {});

  $('toggle').addEventListener('click', () => {
    const show = $('password').type === 'password';
    $('password').type = show ? 'text' : 'password';
    $('toggle').textContent = show ? 'Hide' : 'Show';
    $('toggle').setAttribute('aria-pressed', String(show));
  });

  function showError(msg) { const e = $('error'); e.textContent = msg; e.hidden = false; }

  $('form').addEventListener('submit', async ev => {
    ev.preventDefault();
    $('error').hidden = true;
    const username = $('username').value.trim(), password = $('password').value;
    if (!username || !password) { showError('Enter your username and password.'); return; }
    $('submit').disabled = true; $('submit').textContent = 'Signing in…';
    try {
      const r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(body.error || 'Could not sign in.');
      location.href = next;
    } catch (e) {
      showError(e.message === 'Failed to fetch' ? 'Can’t reach the server. Is it running? (npm start)' : e.message);
      $('submit').disabled = false; $('submit').textContent = 'Sign in';
      $('password').select();
    }
  });
})();
