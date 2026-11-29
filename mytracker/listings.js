/* List My India™ — Founder Tracker add-on: PIN-wise users & listings on the Franchises tab (29 Nov 2026)
 * Loaded by one line before </body> in mytracker/dash.html:  <script src="listings.js?v=2"></script>
 * v2 (29 Nov 2026): admin ↔ Zoho matched by name in any PIN; PIN differences flagged; complimentary LMI Star = free;
 *     Zoho-invoiced customers listed before 14 Sep still count as paid.
 * Data = D.listings (Listings.gs → Listings_Admin + Users_Points tabs, pushed from admin.listmyindia.com by "Sync to Tracker").
 * Rules: free & paid listings count from 14 Sep 2026 (Success only, imports excluded); users = all registered users.
 * Paid is shown two ways: admin plan (LMI - Star etc.) and Zoho (customers invoiced with that PIN's Franchise tag).
 */
(function () {
  if (typeof vFr !== 'function' || typeof render !== 'function') return;

  var css = document.createElement('style');
  css.textContent =
    '.lsw .ldbar select{flex:none;max-width:190px;height:auto;border:1px solid var(--line);border-radius:12px;padding:0 10px;font:500 13px Poppins,system-ui,sans-serif;background:#fff;color:var(--ink)}' +
    '.lsw .frc{display:inline-block;font-size:10.5px;font-weight:600;background:#FFF6C2;color:var(--navy);border-radius:9px;padding:1px 7px;margin-left:6px;white-space:nowrap}' +
    '.lsw .ar{display:block;font-size:11px;color:var(--mute);font-weight:400;white-space:normal}' +
    '.lsw .mm{color:var(--bad);font-weight:600}.lsw .ok{color:var(--good);font-weight:600}' +
    '.lsw .lsx{font-size:11.5px;color:var(--mute);margin:8px 0 0}' +
    '.lsh{font-size:12px;font-weight:700;color:var(--navy);text-transform:uppercase;letter-spacing:.04em;margin:16px 0 2px}';
  document.head.appendChild(css);

  window.LSF = { v: 'pin', q: '', pin: '', lim: 80 };
  function L() { return D.listings || {}; }
  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
  function nameMatch(a, b) { a = norm(a); b = norm(b); if (!a || !b) return false; var k = Math.min(10, a.length, b.length); return a.indexOf(b.slice(0, k)) >= 0 || b.indexOf(a.slice(0, k)) >= 0; }

  // ── build the PIN model once per data load
  function M() {
    var d = L(); if (d._m && d._m.D === D) return d._m;
    var from = d.from || '2026-09-14', P = {}, fr = d.fr || {};
    var pin = function (p) { p = p || 'none'; return P[p] || (P[p] = { pin: p, users: [], free: [], paid: [], zoho: [] }); };
    Object.keys(fr).forEach(pin);
    var users = (d.users || []).map(function (r) { return { name: r[0], pins: String(r[1] || ''), listings: +r[2] || 0, joined: String(r[3] || '') }; });
    users.forEach(function (u) { var ps = u.pins ? u.pins.split(/,\s*/) : []; if (!ps.length) pin('none').users.push(u); ps.forEach(function (p) { pin(p).users.push(u); }); });
    var biz = (d.biz || []).map(function (r) { return { name: r[0], cat: r[1], pin: String(r[2] || ''), plan: r[3], paid: !!r[4], added: String(r[5] || ''), claimed: r[6], comp: !!r[7] }; });
    biz.forEach(function (b) { (b.paid ? pin(b.pin).paid : pin(b.pin).free).push(b); });
    var zoho = [];
    try { (LST().pins || []).forEach(function (p) { p.custs.forEach(function (c) { if (c.first && c.first < from) return;
      var z = { name: c.name, pin: /^\d{6}$/.test(p.pin) ? p.pin : 'none', first: c.first, last: c.last, lt: c.lt }; zoho.push(z); pin(z.pin).zoho.push(z); }); }); } catch (e) {}
    // cross-match admin paid listings with Zoho customers in the same PIN
    // match by name in any PIN; a different (or missing) PIN tag in Zoho is flagged separately
    biz.forEach(function (b) { if (!b.paid) return; var z = zoho.filter(function (x) { return nameMatch(x.name, b.name); })[0];
      b.inZoho = !!z; b.zpin = z ? z.pin : ''; if (z) { z.onAdmin = true; z.apin = b.pin || 'none'; } });
    // Zoho listing customers with no paid admin listing since 14 Sep (listed earlier, e.g. Chetna Wellness) still count as paid
    zoho.forEach(function (z) { if (z.onAdmin) return; var x = { name: z.name, cat: '', pin: z.pin === 'none' ? '' : z.pin, plan: 'Paid (Zoho invoice)', paid: true,
      added: z.first, claimed: '', fromZoho: true, inZoho: true, zpin: z.pin }; biz.push(x); pin(z.pin).paid.push(x); });
    var list = Object.keys(P).map(function (k) { return P[k]; });
    list.forEach(function (p) { p.fr = fr[p.pin] || null; p.area = (d.area || {})[p.pin] || ''; p.score = p.users.length + p.free.length + p.paid.length + p.zoho.length; });
    list.sort(function (a, b) { if (!!a.fr !== !!b.fr) return a.fr ? -1 : 1; if ((a.pin === 'none') !== (b.pin === 'none')) return a.pin === 'none' ? 1 : -1; return b.score - a.score || (a.pin < b.pin ? -1 : 1); });
    return d._m = { D: D, P: P, list: list, users: users, biz: biz, zoho: zoho, from: from };
  }
  function pinLbl(p) { return p === 'none' ? 'No PIN' : 'PIN ' + p; }
  function inPin(p) { return !LSF.pin || LSF.pin === p; }
  function q(s) { var x = LSF.q.toLowerCase().trim(); return !x || String(s).toLowerCase().indexOf(x) >= 0; }
  function frTag(p) { return p.fr ? '<span class="frc">Franchise · ' + esc(p.fr.partner) + '</span>' : ''; }

  // ── views
  function vPin() {
    var m = M(), rows = m.list.filter(function (p) { return inPin(p.pin) && q(p.pin + ' ' + p.area + ' ' + (p.fr ? p.fr.partner : '')) && (p.score || p.fr); });
    var sh = rows.slice(0, LSF.lim), t = { u: 0, f: 0, p: 0, z: 0 };
    rows.forEach(function (p) { t.f += p.free.length; t.p += p.paid.length; t.z += p.zoho.length; });
    t.u = LSF.pin ? (m.P[LSF.pin] ? m.P[LSF.pin].users.length : 0) : m.users.length;
    var body = sh.map(function (p) {
      var mis = p.paid.length !== p.zoho.length;
      return ['<b>' + esc(pinLbl(p.pin)) + '</b>' + frTag(p) + (p.area ? '<span class="ar">' + esc(p.area) + '</span>' : ''), num(p.users.length), num(p.free.length),
        num(p.paid.length), '<span class="' + (mis ? 'mm' : '') + '">' + num(p.zoho.length) + '</span>'];
    });
    var tot = ['All PINs shown (' + rows.length + ')', num(t.u), num(t.f), num(t.p), num(t.z)]; tot._tot = 1; body.push(tot);
    var h = table(['PIN · tap for details', 'Users', 'Free listings', 'Paid listings', 'Paid (Zoho)'], body,
      { click: function (r, i) { return i < sh.length ? "lsPin('" + sh[i].pin + "')" : ''; } });
    if (rows.length > sh.length) h += '<button class="ldsec usmore" onclick="LSF.lim+=100;lsDraw()">Show ' + Math.min(100, rows.length - sh.length) + ' more PINs</button>';
    return h + '<div class="lsx">Users total counts each person once (a user with 2 PINs appears in both PIN rows). Red Zoho count = admin and Zoho don\'t match for that PIN (often a missing Franchise tag on the Zoho invoice) — tap the PIN to see who.</div>';
  }
  function vUsersL() {
    var m = M(), f = m.users.filter(function (u) { return (!LSF.pin || (LSF.pin === 'none' ? !u.pins : (', ' + u.pins + ', ').indexOf(', ' + LSF.pin + ', ') >= 0)) && q(u.name + ' ' + u.pins); })
      .sort(function (a, b) { return a.joined < b.joined ? 1 : a.joined > b.joined ? -1 : 0; });
    var sh = f.slice(0, LSF.lim);
    return '<div class="note" style="margin:0 0 8px">' + num(f.length) + ' user' + (f.length === 1 ? '' : 's') + (f.length > sh.length ? ' · showing ' + sh.length : '') + ' · contacts are on Users & Points</div>' +
      table(['User', 'PIN(s)', 'Listings', 'Joined'], sh.map(function (u) { return [esc(u.name || '—'), esc(u.pins || '—'), num(u.listings), dt(u.joined, 1)]; })) + more(f, sh);
  }
  function vBiz(paid) {
    var m = M(), f = m.biz.filter(function (b) { return b.paid === paid && inPin(b.pin || 'none') && q(b.name + ' ' + b.cat + ' ' + b.pin + ' ' + b.plan); })
      .sort(function (a, b) { return a.added < b.added ? 1 : a.added > b.added ? -1 : 0; });
    var sh = f.slice(0, LSF.lim);
    var head = paid ? ['Business', 'PIN', 'Plan', 'Added', 'In Zoho?'] : ['Business', 'Category', 'PIN', 'Added', 'Claimed'];
    var rows = sh.map(function (b) { return paid ? [esc(b.name), esc(b.pin || '—'), esc(b.plan), dt(b.added, 1), b.fromZoho ? '<span class="ok">✓ Zoho invoice</span> <span class="note">(admin listing before 14 Sep)</span>' : b.inZoho ? (b.zpin === (b.pin || 'none') ? '<span class="ok">✓ invoiced</span>' : '<span class="mm">✓ invoiced · Zoho PIN ' + esc(b.zpin === 'none' ? 'missing' : b.zpin) + '</span>') : '<span class="mm">Paid on admin · no Zoho invoice yet</span>']
      : [esc(b.name) + (b.comp ? ' <span class="frc">Complimentary LMI Star</span>' : ''), esc(b.cat || '—'), esc(b.pin || '—'), dt(b.added, 1), esc(b.claimed || '—')]; });
    var h = '<div class="note" style="margin:0 0 8px">' + num(f.length) + (paid ? ' paid' : ' free') + ' listing' + (f.length === 1 ? '' : 's') + ' since ' + dt(m.from, 1) + (f.length > sh.length ? ' · showing ' + sh.length : '') + '</div>' + table(head, rows) + more(f, sh);
    return h;
  }
  function more(f, sh) { return f.length > sh.length ? '<button class="ldsec usmore" onclick="LSF.lim+=100;lsDraw()">Show ' + Math.min(100, f.length - sh.length) + ' more</button>' : ''; }

  window.lsPin = function (p) {
    var x = M().P[p]; if (!x) return;
    var sec = function (t, arr, f) { return '<div class="lsh">' + t + ' (' + arr.length + ')</div>' + (arr.length ? arr.map(f).join('') : '<p class="drs">None yet.</p>'); };
    var h = sec('Users', x.users.slice().sort(function (a, b) { return a.joined < b.joined ? 1 : -1; }), function (u) { return dri(esc(u.name || '—'), 'Joined ' + dt(u.joined, 1) + (u.pins.indexOf(',') > 0 ? ' · PINs ' + esc(u.pins) : ''), num(u.listings) + ' listing' + (u.listings === 1 ? '' : 's'), ''); }) +
      sec('Free listings', x.free.slice().sort(function (a, b) { return a.added < b.added ? 1 : -1; }), function (b) { return dri(esc(b.name) + (b.comp ? '<span class="tag o">Complimentary LMI Star</span>' : ''), esc(b.cat || '') + ' · ' + esc(b.claimed || ''), dt(b.added, 1), ''); }) +
      sec('Paid listings', x.paid, function (b) { return dri(esc(b.name) + (b.fromZoho ? '<span class="tag">Zoho invoice · listed before 14 Sep</span>' : b.inZoho ? (b.zpin === (b.pin || 'none') ? '<span class="tag">In Zoho</span>' : '<span class="tag o">Zoho PIN ' + esc(b.zpin === 'none' ? 'missing' : b.zpin) + '</span>') : '<span class="tag o">Paid on admin · no Zoho invoice yet</span>'), esc(b.plan) + ' · ' + esc(b.cat || ''), dt(b.added, 1), ''); }) +
      sec('Paid — Zoho invoices', x.zoho, function (z) { return dri(esc(z.name) + (z.onAdmin ? (z.apin === z.pin ? '<span class="tag">On admin</span>' : '<span class="tag o">Admin PIN ' + esc(z.apin) + '</span>') : '<span class="tag o">Not paid on admin</span>'), 'First invoice ' + dt(z.first, 1) + ' · last ' + dt(z.last, 1), inr(z.lt, 1), ''); });
    DR = [{ t: pinLbl(p) + (x.fr ? ' · ' + x.fr.partner : ''), s: (x.area ? esc(x.area) + ' · ' : '') + x.users.length + ' users · ' + x.free.length + ' free · ' + x.paid.length + ' paid (admin) · ' + x.zoho.length + ' paid (Zoho)', h: h }];
    drShow();
  };
  function view() { return LSF.v === 'users' ? vUsersL() : LSF.v === 'free' ? vBiz(false) : LSF.v === 'paid' ? vBiz(true) : vPin(); }
  window.lsDraw = function () { var el = document.getElementById('lsv'); if (el) el.innerHTML = view(); };
  window.lsSet = function (k, v) { LSF[k] = v; LSF.lim = 80; var c = document.getElementById('lsctl'); if (c) c.innerHTML = ctl(); lsDraw(); };
  function ctl() {
    var m = M(), pins = m.list.filter(function (p) { return p.score || p.fr; });
    var vt = [['pin', 'By PIN'], ['users', 'Users'], ['free', 'Free listings'], ['paid', 'Paid listings']];
    return '<div class="vtg">' + vt.map(function (x) { return '<button class="' + (LSF.v === x[0] ? 'on' : '') + '" onclick="lsSet(\'v\',\'' + x[0] + '\')">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<div class="ldbar"><input id="lsq" type="search" placeholder="Search name, PIN, category…" value="' + esc(LSF.q) + '" oninput="LSF.q=this.value;LSF.lim=80;lsDraw()">' +
      '<select onchange="lsSet(\'pin\',this.value)"><option value="">All PINs</option>' + pins.map(function (p) {
        return '<option value="' + p.pin + '"' + (LSF.pin === p.pin ? ' selected' : '') + '>' + esc(pinLbl(p.pin)) + (p.fr ? ' ★' : '') + '</option>'; }).join('') + '</select></div>';
  }
  function lsCard() {
    var d = L();
    if (!D.listings) return card('Users & listings — PIN-wise', '<div class="note">Appears after the Apps Script update (Listings.gs) and the next <b>Sync to Tracker</b> on admin.listmyindia.com.</div>');
    if (d.error) return card('Users & listings — PIN-wise', '<div class="note">Could not read the listings: ' + esc(d.error) + '</div>');
    var m = M(), fp = 0, pp = 0, cp = 0; m.biz.forEach(function (b) { if (b.paid) pp++; else { fp++; if (b.comp) cp++; } });
    var ex = Object.keys(d.excl || {}).map(function (k) { return num(d.excl[k]) + ' ' + k; }).join(' · ');
    var h = '<div class="grid" style="margin-bottom:10px">' +
      tile('Registered users', num(m.users.length), 'all users, every PIN', '!lsSet(\'v\',\'users\')') +
      tile('Free listings', num(fp), 'since ' + dt(m.from, 1) + ' · Success only' + (cp ? ' · incl. ' + cp + ' complimentary LMI Star' : ''), '!lsSet(\'v\',\'free\')') +
      tile('Paid listings', num(pp), 'paid plan with a payment or Zoho invoice', '!lsSet(\'v\',\'paid\')') +
      tile('Paid (Zoho)', num(m.zoho.length), 'customers invoiced since ' + dt(m.from, 1), '!lsSet(\'v\',\'paid\')', pp !== m.zoho.length ? 'alert' : '') + '</div>';
    h += '<div class="lsw"><div id="lsctl">' + ctl() + '</div><div id="lsv">' + view() + '</div></div>';
    return card('Users & listings — PIN-wise', h, 'From admin.listmyindia.com (Businesses + Users), synced ' + esc(d.synced || '—') +
      '. Free & paid listings count from ' + dt(m.from, 1) + ', approved (Success) only; earlier listings were bulk imports. Users = everyone registered. ' +
      'Paid listing = LMI Star with a payment (Razorpay) or a Zoho invoice; LMI Star given without payment counts as free (complimentary). Paid (Zoho) = customers with a listing invoice tagged to that PIN. Franchise PINs (★) are on top and also fill the scorecard.' + (ex ? ' Not counted: ' + esc(ex) + '.' : ''));
  }
  window.lsCard = lsCard;

  var _vFr = vFr;
  vFr = function () {
    var h = _vFr.apply(this, arguments), at = h.indexOf('<div class="card">', 10);
    var c = lsCard();
    return at > 0 ? h.slice(0, at) + c + h.slice(at) : h + c;
  };
  window.addEventListener('resize', function () { if (TAB === 'fr') lsDraw(); });
  if (D && TAB === 'fr') { try { render(); } catch (e) {} }
})();
