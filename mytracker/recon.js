/* List My India™ — Founder Tracker add-on: Zoho Books vs actual bank (HDFC)
 * Loaded by one line before </body> in mytracker/dash.html:  <script src="recon.js?v=1"></script>
 * Adds the "Zoho vs Bank" tab (after Cash & Funds; phone: More menu). Data = D.recon (Code.gs reconData_ → Bank_Recon logic).
 * Actual bank = HDFC's own balance in its emails (daily balance mail + InstaAlerts). Zoho = Zoho Books Current A/c.
 * v1 (29 Nov 2026).
 */
(function () {
  if (typeof TABS === 'undefined' || typeof render !== 'function') return;
  if (!TABS.some(function (t) { return t[0] === 'recon'; })) {
    var at = -1; TABS.forEach(function (t, i) { if (t[0] === 'cash') at = i; });
    TABS.splice(at >= 0 ? at + 1 : TABS.length, 0, ['recon', 'Zoho vs Bank']);
  }
  if (typeof ICON !== 'undefined') ICON.recon = '<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9 10v8M15 10v8M19 10v8"/><path d="M3 20h18"/>';

  var css = document.createElement('style');
  css.textContent =
    '.rcx td.l{white-space:normal;min-width:160px;max-width:340px;text-align:left}.rcx th.l{text-align:left}' +
    '.rcx .mv td{background:#FFF8E1}.rcx .chip{white-space:nowrap}' +
    '.rcq{font-size:13.5px;line-height:1.6;color:var(--navy)}.rcq b{font-weight:700}.rcq ol{margin:6px 0 0 18px;padding:0}.rcq li{margin:2px 0}' +
    '.rcg{display:grid;grid-template-columns:1fr;gap:8px}@media(min-width:760px){.rcg{grid-template-columns:1fr 1fr}}.rcg .rcc{margin:0}' +
    '.rcc{background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:0 0 8px}' +
    '.rcc .h{display:flex;justify-content:space-between;gap:8px;font-weight:600;font-size:14px}.rcc .m{font-size:12.5px;color:var(--mute);margin-top:4px;overflow-wrap:anywhere;line-height:1.5}' +
    '.rcmore{border:0;background:none;color:var(--blue);font:600 13px Poppins,system-ui,sans-serif;cursor:pointer;padding:6px 0}';
  document.head.appendChild(css);

  var ALL = false, EXTRA = false;
  function R() { return D.recon || {}; }
  function money(v) { return inr(v, 1); }
  function sgn(dir, a) { return dir === 'IN' ? '<span class="pos">+' + money(a) + '</span>' : '<span class="neg">−' + money(a) + '</span>'; }
  function wide() { return window.innerWidth >= 760; }

  // Used by the Home "Bank balance" tile (dash.html) — one line under the figure
  window.bankSub = function () {
    var r = R(), z = K('bank_zoho'), g = K('bank_gap');
    if (!r.bank || z === '' || g === '') return '';
    return '<br>HDFC actual · Zoho Books ' + inr(z) + (Math.abs(+g) >= 1 ? ' <span class="neg">(gap ' + inr(g) + ')</span>' : ' ✓');
  };

  function txList(rows, isZoho) {
    if (!rows.length) return '<div class="note">Nothing here — all matched. ✓</div>';
    return '<div class="rcg">' + rows.map(function (x) {
      return '<div class="rcc"><div class="h"><span>' + esc(x[3] || '—') + '</span><span>' + sgn(x[1], x[2]) + '</span></div>' +
        '<div class="m">' + dt(x[0], 1) + (x[5] ? ' · ' + esc(x[5]) : '') + '<br>' + esc(String(x[4] || '').slice(0, 160)) + '</div></div>';
    }).join('') + '</div>';
  }

  window.vRecon = function () {
    var r = R();
    if (!D.recon) return card('Zoho vs Bank', '<div class="note">Appears after the Apps Script update (web link version 31 or later). Pull down to refresh.</div>');
    if (r.err && !r.bank) return card('Zoho vs Bank', '<div class="note">' + esc(r.err) + '</div>');
    var b = r.bank, z = r.zoho, gap = +r.gap || 0, miss = r.miss || [], extra = r.extra || [];
    var resid = Math.round((gap + (+r.missNet || 0)) * 100) / 100;   // missNet is negative for debits Zoho lacks
    var h = '<div class="grid">' +
      tile('Actual bank — HDFC', inr(b.bal), 'as of ' + dt(b.asof, 1) + (b.pending ? ' · incl. ' + b.pending + ' later alert(s)' : ''), '', 'hero') +
      tile('Zoho Books — Current A/c', inr(z.bal), 'as of ' + dt(z.asof, 1), '') +
      tile('Gap (Zoho − bank)', inr(gap), Math.abs(gap) < 1 ? 'Books match the bank ✓' : (gap > 0 ? 'Zoho shows more money than the bank has' : 'Bank has more money than Zoho shows'), '', Math.abs(gap) >= 1 ? 'alert' : '') +
      tile('Bank items missing in Zoho', num(miss.length), miss.length ? 'net ' + inr(r.missNet) + ' · add them in Zoho Books' : 'none', '', miss.length ? 'alert' : '') + '</div>';

    // plain-language explanation
    var ex = '<div class="rcq">';
    if (Math.abs(gap) < 1) ex += 'Zoho Books and the HDFC account agree. ✓';
    else {
      ex += 'Zoho Books shows <b>' + inr(z.bal, 1) + '</b>, the bank actually has <b>' + inr(b.bal, 1) + '</b> — a gap of <b>' + inr(gap, 1) + '</b>. It is made up of:<ol>';
      if (miss.length) ex += '<li><b>' + inr(-r.missNet, 1) + '</b> — ' + miss.length + ' HDFC transaction' + (miss.length > 1 ? 's' : '') + ' not yet entered in Zoho (list below).</li>';
      if (Math.abs(resid) >= 1) ex += '<li><b>' + inr(resid, 1) + '</b> — older difference with no single matching entry (often a bank charge or a payment dated differently). Check Zoho entries around the highlighted days below.</li>';
      ex += '</ol>';
    }
    ex += '<div class="note" style="margin-top:8px">Cash figures across the tracker (Home, Cash &amp; Funds, runway, free cash, planned cash low point) now use the <b>actual HDFC balance</b>' +
      (r.liveSrc && !/HDFC/.test(r.liveSrc) ? ' — <b>except right now</b>: ' + esc(r.liveSrc) : '') + '. Zoho figures stay as they are in Zoho Books.</div></div>';
    h += card('Why the numbers differ', ex, 'Actual = HDFC\'s own balance from its emails (daily balance mail + InstaAlerts) · Zoho = Zoho Books Current A/c · updated ' + esc(r.upd || ''));

    h += card('In HDFC, not in Zoho Books' + (miss.length ? ' (' + miss.length + ')' : ''), '<div class="rcx">' + txList(miss, false) + '</div>',
      'Bank transactions from HDFC emails with no Zoho entry of the same amount and direction within 3 days. Add or match these in Zoho Books → Banking; they drop off after the next sync.');

    // trend chart
    var dl = (r.daily || []).slice(-60);
    if (dl.length > 1) {
      h += card('HDFC vs Zoho — daily closing (last ' + dl.length + ' days)', '<canvas id="rc1"></canvas>');
      window._after = function () {
        chart('rc1', { data: { labels: dl.map(function (x) { return dt(x[0], 1); }), datasets: [
          { type: 'line', label: 'HDFC actual', data: dl.map(function (x) { return x[1]; }), borderColor: '#0046BF', backgroundColor: '#0046BF', tension: .2, pointRadius: 0, borderWidth: 2 },
          { type: 'line', label: 'Zoho Books', data: dl.map(function (x) { return x[2]; }), borderColor: '#F2A900', backgroundColor: '#F2A900', borderDash: [5, 4], tension: .2, pointRadius: 0, borderWidth: 2 },
          { type: 'bar', label: 'Gap (Zoho − bank)', data: dl.map(function (x) { return x[3]; }), backgroundColor: dl.map(function (x) { return Math.abs(x[3]) < 1 ? 'rgba(0,0,0,0)' : (x[3] > 0 ? '#E57373' : '#7FB3FF'); }) }] },
          options: { plugins: { legend: { position: 'bottom' } }, scales: { y: { ticks: { callback: function (v) { return inr(v); } } } } } });
      };
    }

    // day by day
    var days = (r.daily || []).slice().reverse(), shown = ALL ? days : days.filter(function (x, i) { return i < 10 || Math.abs(x[4]) >= 1; }).slice(0, 40);
    var dt_ = table(['Date', 'HDFC closing', 'Zoho closing', 'Gap', 'Gap moved'], shown.map(function (x) {
      var row = [dt(x[0], 1) + (x[5] ? ' <span class="chip a" title="' + esc(x[5]) + '">carried</span>' : ''), money(x[1]), money(x[2]),
        Math.abs(x[3]) < 1 ? '✓' : '<span class="' + (x[3] > 0 ? 'neg' : 'pos') + '">' + money(x[3]) + '</span>',
        Math.abs(x[4]) < 1 ? '' : '<b>' + (x[4] > 0 ? '+' : '') + money(x[4]) + '</b>'];
      return row; }));
    h += card('Day by day', '<div class="rcx">' + dt_ + '</div><button class="rcmore" onclick="rcAll()">' + (ALL ? 'Show only days the gap moved' : 'Show every day (' + days.length + ')') + '</button>',
      '"Gap moved" = the day something hit the bank and Zoho differently. "carried" = no HDFC balance mail that day, last known balance used.');

    var ms = (r.months || []).slice().reverse();
    if (ms.length) h += card('Month-end', table(['Month', 'HDFC closing', 'Zoho closing', 'Gap'], ms.map(function (x) {
      return [dt(x[0] + '-01') + ' <span class="en">(' + dt(x[1], 1) + ')</span>', money(x[2]), money(x[3]), Math.abs(x[4]) < 1 ? '✓' : money(x[4])]; })),
      'A month-end gap that disappears a few days later is just timing (bank and Zoho dated the same payment on different days).');

    h += card('In Zoho Books, no HDFC email found' + (extra.length ? ' (' + extra.length + ')' : ''),
      EXTRA ? '<div class="rcx">' + txList(extra, true) + '</div><button class="rcmore" onclick="rcExtra()">Hide</button>'
            : '<div class="note">Mostly Razorpay settlements and card forex mark-ups — HDFC does not email every credit or charge, so these are normal. Net ' + inr(r.extraNet, 1) + '.</div><button class="rcmore" onclick="rcExtra()">Show the list</button>',
      'Only for checking — a Zoho entry here is a problem only if it is also missing from the HDFC statement.');
    return h;
  };
  window.rcAll = function () { ALL = !ALL; render(); };
  window.rcExtra = function () { EXTRA = !EXTRA; render(); };

  var _render = render;
  render = function () {
    if (TAB !== 'recon') return _render.apply(this, arguments);
    charts.forEach(function (c) { c.destroy(); }); charts = [];
    document.getElementById('view').innerHTML = vRecon();
    if (window._after) { var f = window._after; window._after = null; f(); }
  };
  if (D) { try { buildShell(); } catch (e) {} }
})();
