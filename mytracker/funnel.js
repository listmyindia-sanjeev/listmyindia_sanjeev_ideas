/* List My India™ — Founder Tracker add-on: WEEKLY FUNNEL tab (v1, 21 Dec 2026)
 * Loaded by one line before </body> in mytracker/dash.html:  <script src="funnel.js?v=1"></script>
 * Data = api=funnel (zzzFunnel.js → sheet tab Funnel_Weekly). Weeks run Monday–Sunday (IST), from 14 Sep 2026.
 * Visits and notes are typed in here (or in the Sheet); everything else fills itself.
 */
(function () {
  if (typeof TABS === 'undefined' || typeof render !== 'function') return;
  if (!TABS.some(function (t) { return t[0] === 'funnel'; })) TABS.push(['funnel', 'Funnel']);
  ICON.funnel = '<path d="M3 4h18l-7 8v6l-4 2v-8z"/>';

  var css = document.createElement('style');
  css.textContent =
    '.fnf{display:flex;flex-direction:column;gap:8px;margin:4px 0 2px}' +
    '.fnr{display:grid;grid-template-columns:130px 1fr 64px;gap:10px;align-items:center;font-size:13px}' +
    '.fnr .l{font-weight:600;color:var(--ink)}.fnr .v{text-align:right;font-weight:700;color:var(--navy)}' +
    '.fnb{height:26px;border-radius:8px;background:#EEF2FB;position:relative;overflow:hidden}' +
    '.fnb i{position:absolute;left:0;top:0;bottom:0;border-radius:8px;background:linear-gradient(90deg,#0046BF,#3C7BEA)}' +
    '.fnb span{position:absolute;left:8px;top:4px;font-size:12px;font-weight:600;color:#fff;mix-blend-mode:normal;text-shadow:0 1px 2px rgba(0,0,0,.25)}' +
    '.fnc{font-size:11.5px;color:var(--mute);margin:-2px 0 2px 140px}' +
    '.fnup{color:var(--good);font-weight:700}.fndn{color:var(--bad);font-weight:700}.fneq{color:var(--mute)}' +
    '.fnwarn{background:#FFF6C2;border:1px solid #F2D96B;border-radius:12px;padding:10px 12px;font-size:13px;margin:0 0 12px}' +
    '.fnbar{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}.fnbtn{border:1px solid var(--line);background:#fff;border-radius:18px;padding:7px 14px;font:600 12.5px Poppins,system-ui,sans-serif;cursor:pointer;color:var(--ink)}' +
    '.fnbtn:hover{border-color:var(--blue);color:var(--blue)}.fnbtn:disabled{opacity:.55;cursor:default}' +
    '.fned{color:var(--blue);cursor:pointer;text-decoration:underline dotted}' +
    '@media(max-width:600px){.fnr{grid-template-columns:96px 1fr 48px;gap:8px;font-size:12px}.fnc{margin-left:104px}}';
  document.head.appendChild(css);

  window.FN = { d: null, busy: false, err: '' };
  function call(api, d, ok, bad) {
    var url = LMI_API + '?api=' + api + '&tok=' + encodeURIComponent(TOK) + (d ? '&d=' + encodeURIComponent(JSON.stringify(d)) : '');
    fetch(url, { credentials: 'omit', redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .then(function (o) { if (!o.ok) throw new Error(o.error); ok(JSON.parse(o.r)); })
      .catch(function (e) { bad(String((e && e.message) || 'Network problem — please try again')); });
  }
  function load(d, btn) {
    if (FN.busy) return; FN.busy = true; if (btn) { btn.disabled = true; btn.textContent = d && d.claims ? 'Checking claims… (up to 1 min)' : 'Refreshing…'; }
    call('funnel', d, function (x) { FN.d = x; FN.err = ''; FN.busy = false; if (TAB === 'funnel') render(); if (btn) ldToast('Funnel updated ✓'); },
      function (m) { FN.busy = false; FN.err = m; if (TAB === 'funnel') render(); if (btn) ldToast(m, 1); });
  }
  window.fnRefresh = function (b, claims) { load({ refresh: 1, claims: claims ? 1 : 0 }, b); };

  function chg(a, b, rev) {
    if (b == null || a == null) return '';
    var d = a - b; if (!d) return '<span class="fneq">= same as week before</span>';
    return '<span class="' + ((d > 0) !== !!rev ? 'fnup' : 'fndn') + '">' + (d > 0 ? '▲ ' : '▼ ') + num(Math.abs(d)) + '</span> vs week before';
  }
  function pct(a, b) { return b ? Math.round(100 * a / b) + '%' : '—'; }
  function wkLbl(r) { return dt(r.wk, 1) + ' – ' + dt(r.end, 1); }

  function funnelBars(r) {
    var steps = [['Website visits', r.visits], ['New users', r.users], ['New free listings', r.free], ['New paid listings', r.paid]];
    var top = 0; steps.forEach(function (s) { if (s[1] != null && s[1] > top) top = s[1]; });
    var h = '<div class="fnf">', prev = null;
    steps.forEach(function (s, i) {
      var v = s[1], w = v == null || !top ? 0 : Math.max(2, Math.round(100 * v / top));
      if (i && prev != null && v != null) h += '<div class="fnc">↓ ' + pct(v, prev) + ' of the step above</div>';
      h += '<div class="fnr"><div class="l">' + s[0] + '</div><div class="fnb"><i style="width:' + w + '%"></i>' + (v == null ? '<span style="color:var(--mute);text-shadow:none">not entered — <a class="fned" onclick="fnEdit(\'' + r.wk + '\',\'visits\')">add</a></span>' : '') + '</div><div class="v">' + (v == null ? '—' : num(v)) + '</div></div>';
      if (v != null) prev = v;
    });
    return h + '</div>';
  }

  window.vFunnel = function () {
    if (!FN.d) {
      if (!FN.busy) setTimeout(function () { load(null); }, 0);
      return card('Weekly funnel', FN.err ? '<div class="note">Could not load: ' + esc(FN.err) + '</div><div class="fnbar"><button class="fnbtn" onclick="FN.err=\'\';render()">Try again</button></div>' : '<div class="note">Loading…</div>');
    }
    var D = FN.d, R = D.rows || [], cur = R[0], last = R[1] || R[0], prev = R[2] || null;
    if (!last) return card('Weekly funnel', '<div class="note">No weeks yet.</div>');
    var h = '';
    var age = D.fresh && D.fresh.listings ? Math.round((new Date(D.today) - new Date(D.fresh.listings)) / 864e5) : 99;
    if (age > 3) h += '<div class="fnwarn">⚠️ Listing counts are from the admin sync of <b>' + (D.fresh.listings ? dt(D.fresh.listings, 1) : 'never') + '</b>. Open admin.listmyindia.com and click the <b>Sync to Tracker</b> bookmark once, then tap ↻ Refresh here. (Users update by themselves every night.)</div>';
    h += '<div class="fnbar"><button class="fnbtn" onclick="fnRefresh(this)">↻ Refresh</button><button class="fnbtn" onclick="fnRefresh(this,1)">↻ Refresh + check claims</button></div>';
    h += '<div class="grid">' +
      tile('New users', num(last.users), chg(last.users, prev && prev.users) + ' · total ' + num(last.utot), '', 'hero') +
      tile('New free listings', num(last.free), chg(last.free, prev && prev.free) + ' · ' + pct(last.free, last.users) + ' of new users', '') +
      tile('New paid listings', num(last.paid), chg(last.paid, prev && prev.paid) + ' · Zoho: ' + num(last.zc) + ' new paying · ' + inr(last.rev, 1), '') +
      tile('Emails sent', num(last.sent), num(last.rep) + ' replies · ' + num(last.stop) + ' STOP · ' + num(last.bnc) + ' bounced', '') +
      tile('Claims', last.newCl == null ? '—' : (last.newCl > 0 ? '+' : '') + num(last.newCl), last.claimed == null ? 'checked daily from the website' : num(last.claimed) + ' claimed in total', '') +
      (D.snap && D.snap.tgt ? tile('Claim invites', num(D.snap.invC) + ' / ' + num(D.snap.inv), 'invited businesses that claimed · ' + num(D.snap.tgt) + ' on the list', '', '', D.snap.inv ? D.snap.invC / D.snap.inv : null) : '') +
      '</div>';
    h += card('Last full week · ' + wkLbl(last), funnelBars(last),
      'Visits are typed in (from Google Search Console or the website analytics) — tap <b>add</b> or the number in the table. Users and listings follow the Franchises-tab rules: listings from 14 Sep 2026, approved only; paid = LMI Star with a payment or a Zoho invoice.');
    if (cur && cur !== last) h += card('This week so far · ' + wkLbl(cur), funnelBars(cur));
    var body = R.map(function (r) {
      return [wkLbl(r) + (r.notes ? '<span class="note" style="display:block;white-space:normal">' + esc(r.notes) + '</span>' : ''),
        '<a class="fned" onclick="fnEdit(\'' + r.wk + '\',\'visits\')">' + (r.visits == null ? '+ add' : num(r.visits)) + '</a>',
        num(r.users), num(r.free), num(r.paid), num(r.zc), inr(r.rev, 1), num(r.sent), num(r.rep),
        r.newCl == null ? '—' : (r.newCl > 0 ? '+' : '') + num(r.newCl), '<a class="fned" onclick="fnEdit(\'' + r.wk + '\',\'notes\')">' + (r.notes ? '✏️' : '+ note') + '</a>'];
    });
    h += card('All weeks (Mon–Sun)', table(['Week', 'Visits', 'New users', 'Free listings', 'Paid (admin)', 'New paying (Zoho)', 'Listing revenue', 'Emails sent', 'Replies', 'Claims', 'Notes'], body),
      'Sheet tab <b>Funnel_Weekly</b> (green). Refreshes every morning at about 7 AM; the Monday summary also goes to Telegram and e-mail. Emails = the campaign log in <b>Outreach_Log</b>. ' +
      'Claims are counted from the live website each morning' + (D.snap && D.snap.at ? ' (last check ' + esc(D.snap.at) + (D.snap.err ? ' · ' + esc(D.snap.src) : '') + ')' : '') + '.' + (D.note ? ' Note: ' + esc(D.note) : ''));
    return h;
  };

  window.fnEdit = function (wk, what) {
    var r = (FN.d.rows || []).filter(function (x) { return x.wk === wk; })[0]; if (!r) return;
    var v = what === 'visits' ? prompt('Website visits for the week ' + wkLbl(r) + '\n(whole number; leave empty to clear)', r.visits == null ? '' : r.visits)
      : prompt('Note for the week ' + wkLbl(r) + ' (e.g. "₹99 offer mailed", "Meta ad ran")', r.notes || '');
    if (v === null) return;
    var d = { wk: wk }; d[what] = String(v).trim();
    call('funnelSave', d, function (x) { FN.d = x; ldToast('Saved ✓'); render(); }, function (m) { ldToast(m, 1); });
  };

  var _render = render;
  render = function () {
    if (TAB !== 'funnel') return _render.apply(this, arguments);
    charts.forEach(function (c) { c.destroy(); }); charts = [];
    document.getElementById('view').innerHTML = vFunnel();
  };
  if (D) { try { buildShell(); } catch (e) {} }
})();
