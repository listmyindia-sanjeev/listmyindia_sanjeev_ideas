/* List My India™ — Founder Tracker add-on: Bank — HDFC actual vs Zoho Books
 * Loaded by one line before </body> in mytracker/dash.html:  <script src="bank.js?v=1"></script>
 * Adds the "Bank: HDFC vs Zoho" tab (after Cash & Funds; phone: More menu) and labels the bank tiles so it is clear
 * which figure they show. Data = D.bankRecon (HdfcMail.gs → bankReconData_).
 * Founder figures (Bank balance, Free cash, Runway, Planned cash low point, forecast) use the HDFC actual balance
 * (from HDFC's own balance emails); Zoho Books is shown alongside so any gap is visible.
 */
(function () {
  if (typeof TABS === 'undefined' || typeof render !== 'function') return;
  if (!TABS.some(function (t) { return t[0] === 'bankrec'; })) {
    var at = -1; TABS.forEach(function (t, i) { if (t[0] === 'cash') at = i; });
    TABS.splice(at >= 0 ? at + 1 : TABS.length, 0, ['bankrec', 'Bank: HDFC vs Zoho']);
  }
  ICON.bankrec = '<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8"/><path d="M3 20h18"/>';

  var css = document.createElement('style');
  css.textContent = '.brk .src{font-size:11.5px;color:var(--mute);margin-top:6px;line-height:1.5}.brk .ok{color:var(--good);font-weight:600}' +
    '.brk .bad{color:var(--bad);font-weight:600}.brt td:nth-child(-n+1),.brt th:nth-child(-n+1){text-align:left}.brt td.w{white-space:normal;min-width:200px;text-align:left}' +
    '.brsub{display:block;font-size:11.5px;margin-top:3px;opacity:.9}';
  document.head.appendChild(css);

  function R() { return D && D.bankRecon; }
  function when(s) { s = String(s || ''); if (!/^\d{4}-\d\d-\d\d/.test(s)) return esc(s || '—'); var t = s.slice(11, 16);
    return dt(s.slice(0, 10), 1) + (t ? ' ' + t : ''); }
  function signed(v) { return (v > 0 ? '+' : '') + inr(v, 1); }

  window.vBankRec = function () {
    var r = R();
    if (!r) return card('Bank: HDFC vs Zoho', '<div class="note">Appears after the Apps Script update (HdfcMail v5) — then tap ↻ Refresh.</div>');
    if (r.error) return card('Bank: HDFC vs Zoho', '<div class="note">Could not read the bank figures: ' + esc(r.error) + '</div>');
    var h = r.hdfc, z = r.zoho, d = r.diff, useH = r.used === 'hdfc';
    var pendNet = (r.pending || []).reduce(function (s, p) { return s + (p[1] === 'IN' ? 1 : -1) * p[2]; }, 0);
    var out = '<div class="brk"><div class="grid">' +
      tile('HDFC bank — actual', h ? inr(h.bal, 1) : '—', h ? 'as of ' + when(h.asof) + '<span class="brsub">from HDFC\'s own balance email' + (h.n ? ' + ' + h.n + ' later transaction' + (h.n > 1 ? 's' : '') : '') + '</span>' : 'No HDFC balance email yet', '', 'hero') +
      tile('Zoho Books balance', z ? inr(z.bal, 1) : '—', z ? 'last Zoho sync ' + when(z.asof) : 'not synced yet', '') +
      tile('Difference (HDFC − Zoho)', d == null ? '—' : signed(d), d == null ? '' : (Math.abs(d) < 1 ? '<span class="ok">✓ Matched</span>' : 'Zoho Books is behind the bank'), '', d != null && Math.abs(d) >= 1 ? 'alert' : '') +
      tile('Used for founder figures', useH ? 'HDFC actual' : 'Zoho Books', useH ? 'Bank balance, free cash, runway, cash low point & forecast' : 'HDFC email older than ' + r.stale + ' days — using Zoho Books', '', useH ? '' : 'alert') +
      '</div>';
    // why they differ
    var P = (r.pending || []).slice().sort(function (a, b) { return a[0] < b[0] ? 1 : -1; });
    var rest = d == null ? null : Math.round((d - pendNet) * 100) / 100;
    var why = '';
    if (P.length) why += table(['Date', 'In / Out', 'Amount', 'Paid to / received from', 'Ref'], P.map(function (p) {
      return [dt(p[0], 1), p[1] === 'IN' ? '<span class="pos">In</span>' : '<span class="neg">Out</span>', '<b>' + inr(p[2], 1) + '</b>', esc(p[3] || '—'), esc(p[4] || '')]; }));
    else why += '<div class="note">Every HDFC email transaction is already in Zoho Books.</div>';
    if (d != null) why += '<div class="kv" style="margin-top:12px"><div>In the bank but not yet in Zoho (above)</div><div>' + signed(pendNet) + '</div>' +
      '<div>Other — bank charges / items HDFC does not email, or Zoho entries not yet matched</div><div>' + signed(rest) + '</div>' +
      '<div><b>Difference (HDFC − Zoho)</b></div><div><b>' + signed(d) + '</b></div></div>';
    out += card('Why the two balances differ', why, P.length ? P.length + ' bank transaction' + (P.length > 1 ? 's' : '') + ' from HDFC emails not yet in Zoho Books — book or match them in Zoho → Banking and the gap closes.' : '');
    // history: last value per day
    var byDay = {};
    (r.hist || []).forEach(function (x) { byDay[String(x[0]).slice(0, 10)] = x; });
    var days = Object.keys(byDay).sort().reverse().slice(0, 30);
    if (days.length) out += card('Balance history (HDFC actual vs Zoho Books)', '<div class="brt">' + table(['Date', 'HDFC actual', 'Zoho Books', 'Difference', 'Used'], days.map(function (k) {
      var x = byDay[k]; return [dt(k, 1), x[1] == null ? '—' : inr(x[1], 1), x[2] == null ? '—' : inr(x[2], 1),
        x[3] == null ? '—' : '<span class="' + (Math.abs(x[3]) < 1 ? '' : 'neg') + '">' + signed(x[3]) + '</span>', esc(x[4])]; })) + '</div>', 'Last reading of each day. Full log: Bank_Reconcile tab of the Sheet.');
    if ((r.points || []).length) out += card('HDFC balance emails', '<div class="brt">' + table(['Email received', 'Balance (HDFC)', 'Type', 'Transaction'], r.points.slice(0, 15).map(function (p) {
      return [when(p[0]), '<b>' + inr(p[1], 1) + '</b>', esc(p[2]), '<span class="note">' + esc(p[3]) + '</span>']; })) + '</div>',
      'Read every 30 minutes from sanjeev@listmyindia.com (HDFC InstaAlerts, account XX0142). Latest first.');
    return out + '</div>';
  };

  // Label the existing bank tiles with their source
  function tag() {
    var r = R(); if (!r || r.error) return;
    var useH = r.used === 'hdfc', zb = r.zoho ? inr(r.zoho.bal, 1) : '—';
    [].forEach.call(document.querySelectorAll('#view .tile'), function (t) {
      var l = t.querySelector('.l'), s = t.querySelector('.s'); if (!l || !s || t.getAttribute('data-br')) return;
      var txt = l.textContent.trim();
      if (/^Bank balance\b/i.test(txt) || /^Bank \(Zoho\)/i.test(txt)) {
        t.setAttribute('data-br', '1');
        var n = l.firstChild; if (n && n.nodeType === 3) n.nodeValue = n.nodeValue.replace(/Bank \(Zoho\)/i, 'Bank balance');
        s.innerHTML += '<span class="brsub">' + (useH ? 'HDFC actual · Zoho Books ' + zb : 'Zoho Books (HDFC email not recent)') + '</span>';
      }
    });
  }

  var _render = render;
  render = function () {
    if (TAB !== 'bankrec') { var x = _render.apply(this, arguments); try { tag(); } catch (e) {} return x; }
    charts.forEach(function (c) { c.destroy(); }); charts = [];
    document.getElementById('view').innerHTML = vBankRec();
  };
  if (D) { try { buildShell(); render(); } catch (e) {} }
})();
