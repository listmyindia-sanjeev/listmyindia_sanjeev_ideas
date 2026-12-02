/* List My India™ — Founder Tracker add-on: CTO token — clickable breakup of every amount received (v1, 2 Dec 2026)
 * Loaded by one line before </body> in mytracker/dash.html:  <script src="tokbrk.js?v=1"></script>
 * Tap the "CTO token due" tile (Cash & Funds) → a panel lists each token amount received from the CTO, with date, mode
 * and reference, plus the total received and the balance due against the ₹3,50,000 commitment.
 * Source, same as the Sheet (Assumptions → CTO token paid to date):
 *   • bank receipts that Zoho Books books to "Share Application Money – Hemadri Seelamsetty" (D.bankTx, from Raw_BankTxn)
 *   • the in-kind part (TVS printer) = total paid in the Sheet − bank receipts
 * Bank receipts booked to Equity Share Capital (the CTO's own shares) are listed separately and are not token money.
 */
(function () {
  if (typeof tile !== 'function' || typeof drShow !== 'function') return;
  var TOKEN = 350000, KIND = 'TVS printer given in kind (Kishore Enterprises bill KE/628/2026-27)', KIND_DATE = '2026-08-21';
  var css = document.createElement('style');
  css.textContent = '.tkh{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0 6px}' +
    '.tkh div{background:var(--soft);border-radius:12px;padding:10px}.tkh small{display:block;font-size:10.5px;color:var(--mute);text-transform:uppercase;letter-spacing:.03em}' +
    '.tkh b{display:block;font-size:16px;margin-top:2px;color:var(--navy)}.tkh .due b{color:var(--bad)}.tkh .got b{color:var(--good)}' +
    '.tkbar{height:8px;background:var(--soft);border-radius:5px;overflow:hidden;margin:4px 0 10px}.tkbar i{display:block;height:100%;background:var(--good)}' +
    '.tksec{font-size:11px;font-weight:600;color:var(--mute);text-transform:uppercase;letter-spacing:.04em;margin:14px 0 2px}';
  document.head.appendChild(css);

  function rows() {
    var B = (window.D && D.bankTx) || [];
    var tok = [], cap = [];
    B.forEach(function (r) {
      if (r[3] !== 'IN') return;
      var to = String(r[9] || '');
      if (/share application money/i.test(to) && /hemadri/i.test(to)) tok.push(r);
      else if (/share capital|securities premium/i.test(to) && /hemadri/i.test(to)) cap.push(r);
    });
    var srt = function (a, b) { return String(a[0]) < String(b[0]) ? -1 : 1; };
    return { tok: tok.sort(srt), cap: cap.sort(srt) };
  }
  function ref(r) {
    var x = String(r[7] || '').trim(), z = String(r[10] || '').trim(), n = String(r[6] || '');
    var m = n.match(/Ref#?\s*:?\s*([A-Za-z0-9]+)\)?/i);
    var rx = x && !/^x+\d*$/i.test(x) ? (/\s/.test(x) ? 'Note: ' + x : 'Ref ' + x) : (m ? 'Ref ' + m[1] : '');
    return [rx, z && z.indexOf(n.slice(0, 20)) !== 0 ? z : '']
      .filter(String).join(' · ');
  }
  window.tokDrill = function () {
    var R = rows(), due = Number(K('hem_tok')), paid = isNaN(due) ? null : TOKEN - due;
    var bank = R.tok.reduce(function (s, r) { return s + nz(r[4]); }, 0);
    var kind = paid == null ? 0 : Math.round((paid - bank) * 100) / 100;
    var items = R.tok.map(function (r) { return { d: String(r[0]).slice(0, 10), a: nz(r[4]), t: 'Bank transfer to HDFC Current A/c', s: ref(r) }; });
    if (kind > 0.5) items.push({ d: KIND_DATE, a: kind, t: 'In kind', s: KIND });
    items.sort(function (a, b) { return a.d < b.d ? -1 : 1; });
    var run = 0, got = paid == null ? bank + Math.max(0, kind) : paid, bal = TOKEN - got;
    var h = '<div class="tkh"><div><small>Commitment</small><b>' + inr(TOKEN, 1) + '</b></div><div class="got"><small>Received</small><b>' + inr(got, 1) +
      '</b></div><div class="due"><small>Balance due</small><b>' + inr(bal, 1) + '</b></div></div>' +
      '<div class="tkbar"><i style="width:' + Math.max(0, Math.min(100, got / TOKEN * 100)) + '%"></i></div>' +
      '<div class="note">' + (got / TOKEN * 100).toFixed(1) + '% of the token received · ' + items.length + ' payment' + (items.length === 1 ? '' : 's') + '</div>';
    h += '<div class="tksec">Token received — oldest first</div>';
    h += items.length ? items.map(function (x, i) {
      run += x.a;
      return dri((i + 1) + '. ' + dt(x.d, 1) + ' · ' + esc(x.t), esc(x.s) + (x.s ? '<br>' : '') + 'Total so far ' + inr(run, 1) + ' · balance ' + inr(TOKEN - run, 1), inr(x.a, 1), '');
    }).join('') : '<p class="drs">No token receipts found yet.</p>';
    h += dri('<b>Total received</b>', 'Balance due ' + inr(bal, 1) + ' of ' + inr(TOKEN, 1), '<b>' + inr(got, 1) + '</b>', '');
    if (R.cap.length) {
      h += '<div class="tksec">Not token money — CTO\'s own share capital</div>' + R.cap.map(function (r) {
        return dri(dt(String(r[0]).slice(0, 10), 1) + ' · ' + esc(r[9]), esc(ref(r)), inr(r[4], 1), ''); }).join('');
    }
    h += '<p class="drs" style="margin-top:12px">Bank amounts come from Zoho Books: every receipt booked to <b>Share Application Money – Hemadri Seelamsetty</b>. ' +
      'New token payments appear here automatically once booked to that account and synced.</p>';
    DR = [{ t: 'CTO token — amounts received', s: 'Founders\' Agreement Cl. 4.1 · ₹3,50,000 token commitment', h: h }];
    drShow();
  };
  var _tile = tile;
  tile = function (lbl, val, sub, goTo, cls, bar) {
    if (/token due/i.test(String(lbl))) { goTo = '!tokDrill()'; sub = (sub ? sub + ' · ' : '') + 'tap for breakup'; }
    return _tile.call(this, lbl, val, sub, goTo, cls, bar);
  };
  var _tileLink = window.tileLink;
  if (typeof _tileLink === 'function') tileLink = function (g) { return g === '!tokDrill()' ? 'View payments received' : _tileLink.apply(this, arguments); };
  if (typeof TAB !== 'undefined' && TAB === 'cash' && window.D) { try { render(); } catch (e) {} }
})();
