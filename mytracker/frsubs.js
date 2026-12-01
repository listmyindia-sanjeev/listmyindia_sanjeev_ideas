/* List My India™ — Founder Tracker add-on: Franchises tab → "Subscriptions & churn by PIN" (v1, 2 Dec 2026)
 * Loaded by one line before </body> in mytracker/dash.html:  <script src="frsubs.js?v=1"></script>
 * Data: D.paid (Paid_Customers: business, PIN, first invoice) + D.subs (FrSubs.gs: Razorpay_Subscriptions + Subscription_Churn).
 * Shows, per franchise PIN and for "Other PINs (LMI direct)": active / cancelled / yearly counts, renewals due in the next
 * 30 days, every paying business with its status and renewal / paid-till date, and the lost listings with the reason.
 */
(function () {
  if (typeof vFr !== 'function') return;
  var css = document.createElement('style');
  css.textContent =
    '.fsb{display:inline-block;font-size:11px;font-weight:600;border-radius:10px;padding:2px 8px;white-space:nowrap}' +
    '.fsb.ok{background:#E3F5EA;color:var(--good)}.fsb.bad{background:#FDE3E3;color:var(--bad)}.fsb.yr{background:#FFF1D6;color:var(--warn)}.fsb.no{background:var(--soft);color:var(--mute)}' +
    '.fsl{border:1px solid #F3C1C1;background:#FFF7F7;border-radius:12px;padding:10px 12px;margin-top:10px;font-size:13px}.fsl b{color:var(--bad)}.fsl li{margin:4px 0}.fsl ul{margin:6px 0 0 18px;padding:0}' +
    '.fsr{border:1px solid #CFE9D9;background:#F5FBF7;border-radius:12px;padding:10px 12px;margin-top:10px;font-size:13px;line-height:1.6}' +
    '.fst td:nth-child(n),.fst th:nth-child(n){text-align:left}.fst td.n,.fst th.n{text-align:right}' +
    '@media(max-width:759px){.fst td{white-space:normal}}';
  document.head.appendChild(css);
  var MON = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
  window.FSF = { pin: '', st: '' };
  // 'yyyy-mm-dd…' or '28 Dec 2026' → 'yyyy-mm-dd'
  function iso(s) {
    s = String(s || '').trim(); if (/^\d{4}-\d\d-\d\d/.test(s)) return s.slice(0, 10);
    var m = s.match(/^(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})$/); if (!m || MON[m[2].toLowerCase()] == null) return '';
    return m[3] + '-' + ('0' + (MON[m[2].toLowerCase()] + 1)).slice(-2) + '-' + ('0' + m[1]).slice(-2);
  }
  function addDays(d, n) { var t = new Date(d + 'T00:00:00'); t.setDate(t.getDate() + n); return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function frPins() { var o = []; ((D.score && D.score.rows) || []).forEach(function (r) { var p = String(r[0] || ''); if (/^\d{6}$/.test(p) && o.indexOf(p) < 0) o.push(p); }); return o; }
  var RANK = { active: 4, authenticated: 3, pending: 3, cancelled: 2, paused: 2, halted: 2, completed: 1, expired: 1, created: 0 };
  function rows() {
    var P = D.paid, S = D.subs; if (!P || !P.custs || !S || S.error) return null;
    var bySub = {}, churn = {}; (S.subs || []).forEach(function (s) { if (!s.zid) return; var b = bySub[s.zid]; if (!b || (RANK[s.st] || 0) > (RANK[b.st] || 0)) bySub[s.zid] = s; });
    (S.churn || []).forEach(function (c) { churn[c.id] = c; });
    var yearly = {}; ((P.invs) || []).forEach(function (v) { if (/\b990\b|yearly|annual/i.test(v.items)) yearly[v.cid] = v.date; });
    var out = [];
    P.custs.forEach(function (c) {
      var pin = String(c.pins || '').split(',')[0].trim(); if (!pin) return;               // e.g. SGP booking — not a listing
      var s = bySub[c.id], st, cls, note = '', when = '', amt = s ? s.amt : 0, ch = s && churn[s.id];
      if (s && (s.st === 'active' || s.st === 'authenticated')) {
        st = 'Active'; cls = 'ok'; when = iso(s.next);
        if (!when && c.last) { when = addDays(c.last, 30); note = 'about '; }
      } else if (s && /cancel|paus|halt|expir|complet/.test(s.st)) {
        st = s.st.charAt(0).toUpperCase() + s.st.slice(1) + (s.since ? ' ' + ldDate(s.since.slice(0, 10)) : ''); cls = 'bad';
        when = ch ? ch.till : ''; note = 'paid till ';
      } else if (yearly[c.id]) { st = 'Yearly'; cls = 'yr'; when = addDays(yearly[c.id], 365); note = 'valid till '; }
      else { st = 'No subscription'; cls = 'no'; }
      out.push({ name: c.name, pin: pin, first: c.first, st: st, cls: cls, when: when, note: note, amt: amt, why: ch ? ch.why : '', lost: ch ? ch.lost : '', url: c.url });
    });
    return out;
  }
  function chip(lbl, on, js, n) { return '<button class="lch' + (on ? ' on' : '') + '" onclick="' + js + ';fsDraw()">' + esc(lbl) + (n != null ? ' <b>' + n + '</b>' : '') + '</button>'; }
  function inPin(r) { var F = frPins(); return !FSF.pin ? true : FSF.pin === 'other' ? F.indexOf(r.pin) < 0 : r.pin === FSF.pin; }
  function body() {
    var R = rows(); if (!R) return '<div class="note">Appears after the Apps Script update (FrSubs.gs) and the next Zoho sync.</div>';
    var F = frPins(), T = today(), soon = addDays(T, 30), base = R.filter(inPin);
    var cnt = function (f) { return base.filter(f).length; };
    var act = cnt(function (r) { return r.cls === 'ok'; }), bad = cnt(function (r) { return r.cls === 'bad'; }), yr = cnt(function (r) { return r.cls === 'yr'; });
    var due = base.filter(function (r) { return r.cls === 'ok' && r.when && r.when >= T && r.when <= soon; }).sort(function (a, b) { return a.when < b.when ? -1 : 1; });
    var h = '<div class="lchips">' + chip('All PINs', !FSF.pin, "FSF.pin=''", R.length) +
      F.map(function (p) { return chip('PIN ' + p, FSF.pin === p, "FSF.pin='" + p + "'", R.filter(function (r) { return r.pin === p; }).length); }).join('') +
      chip('Other PINs (LMI direct)', FSF.pin === 'other', "FSF.pin='other'", R.filter(function (r) { return F.indexOf(r.pin) < 0; }).length) + '</div>';
    h += '<div class="grid" style="margin-bottom:10px">' + tile('Active subscriptions', num(act), yr ? '+ ' + yr + ' yearly (paid once)' : '', '', 'static') +
      tile('Cancelled / lost', num(bad), bad ? 'win-back calls needed' : 'none', '', 'static' + (bad ? ' alert' : '')) +
      tile('Renewals in next 30 days', num(due.length), due.length ? 'first: ' + ldDate(due[0].when) : '', '', 'static') + '</div>';
    var L = base.filter(function (r) { return r.cls === 'bad'; });
    if (L.length) h += '<div class="fsl"><b>Lost / cancelled — call for a win-back:</b><ul>' + L.map(function (r) {
      return '<li><b style="color:var(--ink)">' + esc(r.name) + '</b> (PIN ' + esc(r.pin) + ') — ' + esc(r.st) + (r.when ? ', paid till ' + esc(ldDate(r.when)) : '') + (r.why ? '. ' + esc(r.why) : '') + '</li>'; }).join('') + '</ul></div>';
    if (due.length) h += '<div class="fsr"><b>Renewals due (next 30 days):</b> ' + due.map(function (r) { return esc(ldDate(r.when)) + ' ' + esc(r.name); }).join(' · ') + '</div>';
    var list = base.filter(function (r) { return !FSF.st || r.cls === FSF.st; }).sort(function (a, b) {
      var o = { ok: 0, yr: 1, no: 2, bad: 3 }; return (o[a.cls] - o[b.cls]) || String(a.when || '9').localeCompare(String(b.when || '9')) || a.name.localeCompare(b.name); });
    h += '<div class="lchips" style="margin-top:12px">' + chip('All', !FSF.st, "FSF.st=''", base.length) + chip('Active', FSF.st === 'ok', "FSF.st='ok'", act) +
      chip('Cancelled', FSF.st === 'bad', "FSF.st='bad'", bad) + (yr ? chip('Yearly', FSF.st === 'yr', "FSF.st='yr'", yr) : '') + '</div>';
    h += '<div class="tbl tw fst"><div class="swipe">Swipe sideways for more →</div><table><thead><tr><th>Business</th><th>PIN</th><th>Listed since</th><th>Status</th><th>Renewal / paid till</th><th class="n">Plan ₹</th></tr></thead><tbody>' +
      list.map(function (r) { return '<tr><td><a class="lk" href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.name) + '</a></td><td>' + esc(r.pin) + '</td><td>' + esc(r.first ? ldDate(r.first) : '—') +
        '</td><td><span class="fsb ' + r.cls + '">' + esc(r.st) + '</span></td><td>' + (r.when ? esc(r.note + ldDate(r.when)) : '—') + '</td><td class="n">' + (r.amt ? inr(r.amt, 1) : '—') + '</td></tr>'; }).join('') +
      '</tbody></table></div>';
    return h;
  }
  window.fsDraw = function () { var el = document.getElementById('fsubs'); if (el) el.innerHTML = body(); };
  function frSubsCard() {
    return card('Subscriptions & churn — by PIN', '<div id="fsubs">' + body() + '</div>',
      'From Razorpay subscriptions (Razorpay_Subscriptions tab) and the churn log (Subscription_Churn tab), joined to Zoho Books customers. Renewal dates are Razorpay\'s next charge; "paid till" is the last day a cancelled listing stays paid. Tap a business to open it in Zoho Books.');
  }
  var _vFr = vFr;
  vFr = function () { return _vFr.apply(this, arguments) + frSubsCard(); };
  if (typeof TAB !== 'undefined' && TAB === 'fr' && D) { try { render(); } catch (e) {} }
})();
