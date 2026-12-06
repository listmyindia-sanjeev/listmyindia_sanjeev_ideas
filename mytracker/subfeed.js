/* List My India™ — Founder Tracker add-on: Paid Customers → live Razorpay subscription feed (v1, 6 Dec 2026)
 * Loaded by one line before </body> in mytracker/dash.html (after paid.js):  <script src="subfeed.js?v=1"></script>
 * Shows the latest subscription events (new / active / paused / cancelled / halted…) at the top of the Paid Customers tab and
 * refreshes itself every 60 seconds while that tab is open (API ?api=subFeed, no cache). Business names open in Zoho Books.
 */
(function () {
  if (window.lmiSubFeed || typeof window.vPaid !== 'function' || typeof TAB === 'undefined') return;
  window.lmiSubFeed = 1;
  var css = document.createElement('style');
  css.textContent =
    '.sfd{background:#fff;border:1px solid var(--line);border-radius:12px;padding:12px;margin:0 0 12px}' +
    '.sfd .sh{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.sfd .sh b{font-size:15px}' +
    '.sfd .dot{width:9px;height:9px;border-radius:50%;background:#16A34A;box-shadow:0 0 0 0 rgba(22,163,74,.5);animation:sfp 2s infinite}.sfd .dot.off{background:#9CA3AF;animation:none}' +
    '@keyframes sfp{70%{box-shadow:0 0 0 7px rgba(22,163,74,0)}100%{box-shadow:0 0 0 0 rgba(22,163,74,0)}}' +
    '.sfd .sm{margin-left:auto;font-size:11.5px;color:var(--mute)}.sfd .rf{border:1px solid var(--line);background:#fff;border-radius:8px;padding:2px 9px;font:600 13px Poppins,system-ui,sans-serif;cursor:pointer;color:var(--navy)}' +
    '.sfd .fl{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 6px}.sfd .fl button{border:1px solid var(--line);background:#fff;border-radius:14px;padding:2px 10px;font:600 12px Poppins,system-ui,sans-serif;cursor:pointer;color:var(--navy)}.sfd .fl button.on{background:var(--navy);color:#fff;border-color:var(--navy)}' +
    '.sfd .ls{max-height:none;overflow:visible}' +
    '.sfd .it{display:flex;gap:10px;align-items:flex-start;padding:8px 2px;border-top:1px solid var(--line)}.sfd .it:first-child{border-top:0}' +
    '.sfd .bd{flex:none;min-width:84px;text-align:center;font-size:11.5px;font-weight:700;border-radius:9px;padding:2px 8px;margin-top:1px}' +
    '.sfd .bd.g{background:#E7F6EC;color:#15803D}.sfd .bd.a{background:#FEF3C7;color:#B45309}.sfd .bd.r{background:#FDE8E8;color:#B91C1C}.sfd .bd.n{background:var(--soft);color:var(--navy)}' +
    '.sfd .tx{min-width:0;flex:1;font-size:13px;overflow-wrap:anywhere}.sfd .tx a{color:var(--blue);font-weight:600;text-decoration:none}.sfd .tx a:hover{text-decoration:underline}' +
    '.sfd .tx small a{color:var(--mute);font-weight:500}.sfd .tx small{display:block;color:var(--mute);font-size:11.5px;margin-top:1px}.sfd .tm{flex:none;font-size:11.5px;color:var(--mute);text-align:right;white-space:nowrap}';
  document.head.appendChild(css);

  css.textContent += '.sfsrc{font-size:12px;color:#92400E;background:#FFFBEB;border:1px solid #FDE68A;border-radius:8px;padding:6px 10px;margin:0 0 8px}';
  css.textContent += '.sfstick{position:sticky;z-index:20;background:#F4F6FB;padding:6px 0 8px;margin-bottom:10px!important}.sfstick.stk{box-shadow:0 8px 10px -8px rgba(5,19,45,.45)}';
  css.textContent += '.sfpg{margin:0 0 12px}.sfpg .tb{display:flex;gap:8px;flex-wrap:wrap;align-items:center;position:sticky;top:var(--sfh,0px);z-index:15;background:#F4F6FB;padding:6px 0 8px}' +
    '.sfpg .tb button{border:1px solid var(--line);background:#fff;border-radius:18px;padding:7px 16px;font:600 13.5px Poppins,system-ui,sans-serif;color:var(--navy);cursor:pointer;display:flex;gap:7px;align-items:center}' +
    '.sfpg .tb button b{background:var(--soft);border-radius:9px;padding:0 8px;font-size:12px}.sfpg .tb button.on{background:var(--navy);color:#fff;border-color:var(--navy)}.sfpg .tb button.on b{background:rgba(255,255,255,.2);color:#fff}' +
    '.sfpg .tb .ar{margin-left:auto;display:flex;gap:6px}.sfpg .tb .ar button{padding:4px 12px;font-size:16px}' +
    '.sfpg .stg{}.sfpg .stg>*{display:none;margin-top:0!important}.sfpg .stg>.pg-on{display:block;}' +
    '.sfgap .sfv.pos{color:#15803D}.sfgap .sfv.neg{color:#B91C1C}' +
    '.sfpg .sfd .hd{position:sticky;top:var(--sft,0px);z-index:14;background:#fff;padding-bottom:2px}' +
    '.fh{z-index:14!important}.sfctl{position:sticky;top:var(--sft,0px);z-index:14;background:#fff;padding:4px 0 6px}';
  var OPENST = {}; try { OPENST = JSON.parse(localStorage.getItem('lmiSfOpen') || '{}'); } catch (e) {}
  function saveOpen() { try { localStorage.setItem('lmiSfOpen', JSON.stringify(OPENST)); } catch (e) {} }
  var LASTPG = 'cust';
  function deco() {   // Razorpay feed / Customers / All invoices become 3 pages of one card — flip sideways between them
    var v = document.getElementById('view'); if (!v || document.getElementById('sfpg')) return;
    var pages = [['feed', '⚡ Razorpay feed', document.getElementById('sfeed')]];
    Array.prototype.forEach.call(v.children, function (el) {
      var h = el.firstElementChild, t = h ? h.textContent.replace(/\s+/g, ' ').trim() : '';
      if (/^Customers$/i.test(t)) pages.push(['cust', '👥 Customers', el]); else if (/^All invoices$/i.test(t)) pages.push(['inv', '🧾 All invoices', el]);
    });
    if (pages.length < 2 || !pages[0][2]) return;
    var anchor = pages[0][2], ORD = { cust: 0, inv: 1, feed: 2 }; pages.sort(function (a, b) { return ORD[a[0]] - ORD[b[0]]; });
    var w = document.createElement('div'); w.id = 'sfpg'; w.className = 'sfpg';
    w.innerHTML = '<div class="tb">' + pages.map(function (p, i) { return '<button data-i="' + i + '">' + p[1] + ' <b data-c="' + p[0] + '"></b></button>'; }).join('') +
      '<span class="ar"><button data-d="-1" title="Previous">‹</button><button data-d="1" title="Next">›</button></span></div><div class="stg"></div>';
    anchor.parentNode.insertBefore(w, anchor);
    var stg = w.querySelector('.stg'); pages.forEach(function (p) { stg.appendChild(p[2]); });
    var cur = 0; pages.forEach(function (p, i) { if (p[0] === LASTPG) cur = i; });   // every fresh page load opens on Customers; within a visit it keeps the page you chose
    function show(i, dir) {
      cur = (i + pages.length) % pages.length;
      Array.prototype.forEach.call(stg.children, function (el, j) { el.classList.remove('pg-on', 'fl-l', 'fl-r'); if (j === cur) { void el.offsetWidth; el.classList.add('pg-on'); } });
      Array.prototype.forEach.call(w.querySelectorAll('.tb > button'), function (b, j) { b.classList.toggle('on', j === cur); });
      LASTPG = pages[cur][0];
      if (typeof window.pcList === 'function' && pages[cur][0] === 'cust') window.pcList();
      setTimeout(function () { window.dispatchEvent(new Event('scroll')); }, 0);
    }
    w.addEventListener('click', function (e) { var b = e.target.closest('.tb button'); if (!b) return;
      if (b.dataset.d) show(cur + +b.dataset.d, +b.dataset.d); else { var i = +b.dataset.i; if (i !== cur) show(i, i > cur ? 1 : -1); } });
    var x0 = null; stg.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    stg.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 70) show(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }, { passive: true });
    var ldb = w.querySelector('.pcl .ldbar'), chs = document.getElementById('pcch');   // search box + status chips + PIN chips travel together, pinned under the tabs
    if (ldb && chs && ldb.parentNode === chs.parentNode) { var ct = document.createElement('div'); ct.className = 'sfctl'; ldb.parentNode.insertBefore(ct, ldb); ct.appendChild(ldb); ct.appendChild(chs); }
    srcNotes(w); show(cur, 0); counts();
  }
  function srcNotes(w) {
    var N = { cust: 'ℹ️ Source: <b>Zoho Books</b> — customers, invoices and status chips here follow Zoho, not Razorpay. A cancel / pause done in Razorpay shows here only after the next Zoho sync; the live Razorpay status is on the Razorpay feed card.', inv: 'ℹ️ Source: <b>Zoho Books</b> invoices (not Razorpay).', feed: '' };
    Array.prototype.forEach.call(w.querySelector('.stg').children, function (el, j) {
      var k = ['cust', 'inv', 'feed'][j]; if (!N[k] || el.querySelector('.sfsrc')) return;
      var d = document.createElement('div'); d.className = 'sfsrc'; d.innerHTML = N[k]; el.insertBefore(d, el.firstChild);
    });
  }
  function counts() {
    var P = (window.D && D.paid) || {}, n = { feed: F.data ? (F.data.ev || []).length : '', cust: (P.custs || []).length, inv: (P.invs || []).length };
    Array.prototype.forEach.call(document.querySelectorAll('#sfpg b[data-c]'), function (b) { b.textContent = n[b.dataset.c]; });
  }
  function gapReasons() {   // active subscriptions that explain the Razorpay-vs-Zoho gap: no Zoho customer, or a 2nd active sub for the same customer
    var out = {}, seen = {};
    ((F.data && F.data.ev) || []).filter(function (e) { return e.st === 'active'; }).forEach(function (e) {
      var k = cust(e); if (!k) { out[e.id] = 'nz'; return; }
      if (seen[k.id]) out[e.id] = 'dup'; else seen[k.id] = 1; });
    return out;
  }
  function shareOf(pin) {   // franchise revenue-share % for a PIN, from the Franchises scorecard (D.score, 'Share %')
    var sc = window.D && D.score; if (!sc || !sc.head) return 0; var i = sc.head.indexOf('Share %'), r = null; if (i < 0) return 0;
    (sc.rows || []).forEach(function (x) { if (!r && x.some(function (c) { return String(c).trim() === pin; })) r = x; });
    var v = r ? Number(r[i]) : 0; if (isNaN(v)) return 0; return v > 1 ? v / 100 : v;
  }
  function mrr() {
    var inc = 0, fr = 0, nm = 0, np = 0, ev = ((F.data && F.data.ev) || []).filter(function (e) { return e.st === 'active'; });
    ev.forEach(function (e) { var a = Number(e.amt) || 0; if (!a) np++; var k = cust(e), pin = k ? String(k.pins || '').split(/,\s*/)[0] : '', x = a / 1.18; inc += a; fr += x * (pin ? shareOf(pin) : 0); if (!pin) nm++; });
    var ex = inc / 1.18; return { n: ev.length, inc: inc, ex: ex, fr: fr, net: ex - fr, nm: nm, np: np };
  }
  window.sfGoFeed = function (st) { F.st = st || ''; draw(); var b = document.querySelector('#sfpg .tb button[data-i="2"]'); if (b) b.click(); window.scrollTo(0, 0); };
  function mrrTile() {
    if (TAB !== 'paid' || !document.getElementById('sfeed')) return; var g = document.querySelector('#view > .grid'); if (!g) return;
    var t = g.querySelector('.sfmrr');
    if (!t) { t = document.createElement('div'); t.className = 'tile sfmrr'; t.style.cursor = 'pointer'; t.addEventListener('click', function () { window.sfGoFeed('active'); }); g.appendChild(t); }
    if (!F.data) { t.innerHTML = '<div class="l">Monthly active subs · incl. GST</div><div class="v">…</div><div class="s">loading Razorpay…</div>'; return; }
    var m = mrr();
    t.innerHTML = '<div class="l">Monthly active subs · incl. GST</div><div class="v">' + inr(m.inc, 1) + '</div><div class="s">ex-GST ' + inr(m.ex, 1) + '<br>net of franchise ' + inr(m.net, 1) + (m.np ? '<br><span style="color:#B91C1C">⚠ ' + m.np + ' sub(s) without price</span>' : '') + '</div>';
    t.title = m.n + ' active Razorpay subscriptions. Razorpay amount taken as GST-inclusive (18%). Franchise share = tier % of the ex-GST amount for the customer\'s PIN (Franchises scorecard)' + (m.nm ? '; ' + m.nm + ' sub(s) without a PIN / not in Zoho counted at 0% share' : '') + '. TDS not deducted. Click to see the active subscriptions.';
  }
  function heroTile() {   // first box: total customers, split into active-with-subscription / stopped
    if (TAB !== 'paid' || !document.getElementById('sfeed')) return; var g = document.querySelector('#view > .grid'); if (!g || !F.data) return; var t = g.children[0]; if (!t || t.classList.contains('sfmrr')) return;
    var sEl = t.querySelector('.s'); if (!sEl) return;
    var P = (window.D && D.paid) || {}, C = P.custs || [], act = {};
    ((F.data && F.data.ev) || []).forEach(function (e) { if (e.st === 'active') { var k = cust(e); if (k) act[k.id] = 1; } });
    var na = Object.keys(act).length, ns = C.filter(function (c) { return /paus|cancel|halt|expir|complet/i.test(c.sub || ''); }).length;
    sEl.innerHTML = '<b>' + na + '</b> active with subscription<br><b>' + ns + '</b> paused / cancelled<br>' + (P.invs || []).length + ' invoices in Zoho Books';
    t.title = 'Total paid customers in Zoho Books. Active = has a live Razorpay subscription; paused / cancelled = subscription stopped; the rest have no subscription on record.';
  }
  function gapTile() {   // 5th summary box: how far apart the three blocks are (Razorpay subscriptions vs Zoho customers vs invoices)
    if (TAB !== 'paid' || !document.getElementById('sfeed')) return; var g = document.querySelector('#view > .grid'); if (!g || g.children.length < 2) return;
    var t = g.querySelector('.sfgap');
    if (!t) { t = g.children[1].cloneNode(true); t.classList.remove('alert', 'hero'); t.classList.add('sfgap'); t.removeAttribute('onclick'); t.style.cursor = 'pointer'; t.addEventListener('click', function () { if (Object.keys(gapReasons()).length) window.sfGoFeed('gap'); else { var b = document.querySelector('#sfpg .tb button[data-i="0"]'); if (b) b.click(); window.scrollTo(0, 0); } }); g.appendChild(t); }
    var leaves = []; Array.prototype.forEach.call(t.querySelectorAll('*'), function (e) { if (!e.children.length) leaves.push(e); });
    if (!F.data) { if (leaves.length >= 3) { leaves[0].textContent = 'Active subs not in Zoho'; leaves[1].textContent = '…'; leaves[2].textContent = 'loading Razorpay…'; } return; }
    var P = (window.D && D.paid) || {}, act = ((F.data.ev || []).filter(function (e) { return e.st === 'active'; })).length, cu = (P.custs || []).length, iv = (P.invs || []).length, d = act - cu;
    if (leaves.length >= 3) {
      var gr = gapReasons(), ng = Object.keys(gr).length, canc = (P.custs || []).filter(function (c) { return /paus|cancel|halt|expir|complet/i.test(c.sub || ''); }).length;
      leaves[0].textContent = 'Active subs not in Zoho'; leaves[1].textContent = ng; leaves[1].className += ' sfv ' + (ng === 0 ? 'pos' : 'neg');
      leaves[2].textContent = act + ' active in Razorpay · ' + (cu - canc) + ' active customers in Zoho' + (canc ? ' (+' + canc + ' cancelled)' : '');
    }
    t.title = 'Active Razorpay subscriptions that have no matching customer in Zoho Books (or a 2nd active sub for the same customer) — likely need a customer + invoice in Zoho. Click to see which.';
  }
  function barBottom() {   // bottom edge of the page's sticky/fixed tab bar (found from the "Paid Customers" tab button)
    var el = null; Array.prototype.forEach.call(document.querySelectorAll('button,a,div,span'), function (x) {
      if (!el && x.children.length === 0 && /^\s*Paid Customers\s*$/.test(x.textContent) && !x.closest('#view')) el = x; });
    for (var p = el; p && p !== document.body; p = p.parentElement) { var s = getComputedStyle(p);
      if (s.position === 'sticky' || s.position === 'fixed') return Math.round(p.getBoundingClientRect().bottom); }
    return 0;
  }
  function pin() {
    var g = document.querySelector('#view > .grid'), f = document.getElementById('sfeed');
    if (!g || !f || g.classList.contains('sfstick')) return;
    f.parentNode.insertBefore(g, f); g.classList.add('sfstick');
    var upd = function () {   // the 4 summary boxes stay pinned just under the tab bar; "Back to Home" and everything else scrolls behind them
      if (!document.body.contains(g)) { window.removeEventListener('scroll', upd); ['--sfh', '--sft', '--bkh'].forEach(function (v) { document.documentElement.style.removeProperty(v); }); if (typeof window.stickyHeads === 'function') try { window.stickyHeads(); } catch (e) {} return; }
      var wide = window.innerWidth >= 760, t = wide ? barBottom() : 0;
      g.style.position = wide ? 'sticky' : 'static'; g.style.top = t + 'px';
      var sfh = wide ? Math.round(t + g.offsetHeight) : 0, tbr = document.querySelector('#sfpg .tb');
      var sft = wide && tbr ? sfh + tbr.offsetHeight : 0, R = document.documentElement, ctl = document.querySelector('.sfctl'), sfc = sft + (wide && ctl ? ctl.offsetHeight : 0);
      R.style.setProperty('--sfh', sfh + 'px'); R.style.setProperty('--sft', sft + 'px');
      // the tracker's own floating table header (stickyHeads) sits at --hd + --bkh: push it just under our pinned boxes + tabs + search/chips
      if (sft) { var hd = parseFloat(getComputedStyle(R).getPropertyValue('--hd')) || 0; R.style.setProperty('--bkh', Math.max(0, sfc - hd) + 'px'); if (typeof window.stickyHeads === 'function') window.stickyHeads(); }
      g.classList.toggle('stk', wide && window.scrollY > 40 && Math.abs(g.getBoundingClientRect().top - t) < 2);
    };
    window.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
  }
  // Razorpay plans (amount charged to the customer, GST included): ₹116.82 = ₹99 + 18% GST; ₹99 = GST-inclusive
  var PLANS = { plan_Tz8vFh1hRhWuFu: ['LMI - Star (monthly)', 116.82], plan_TY0OrQMMJYNqkA: ['LMI - Star (monthly)', 99] };
  var F = { st: '', data: null, err: '', at: 0, busy: false };
  try { var _c = JSON.parse(localStorage.getItem('lmiSfCache') || 'null'); if (_c && _c.ev) F.data = _c; } catch (e) {}   // last known feed: boxes show instantly, fresh data replaces it
  var LAB = { created: 'New', authenticated: 'Authenticated', active: 'Active', pending: 'Payment pending', halted: 'Halted', paused: 'Paused', resumed: 'Resumed', cancelled: 'Cancelled', completed: 'Completed', expired: 'Expired' };
  function cls(s) { return /cancel|halt|expir/.test(s) ? 'r' : /paus|pend/.test(s) ? 'a' : /complet/.test(s) ? 'n' : /activ|authen|creat|resum/.test(s) ? 'g' : 'n'; }
  function grp(s) { return /cancel|halt|expir|complet/.test(s) ? 'cancelled' : /paus|pend/.test(s) ? 'paused' : 'active'; }
  function ago(ts, now) {
    var s = Math.max(0, Math.round(((now || Date.now()) - ts) / 1000));
    if (s < 90) return 'just now'; if (s < 3600) return Math.round(s / 60) + ' min ago'; if (s < 86400) return Math.round(s / 3600) + ' h ago';
    var d = Math.round(s / 86400); return d < 31 ? d + ' day' + (d === 1 ? '' : 's') + ' ago' : '';
  }
  function stamp(ts) { var x = new Date(ts + 330 * 60000), M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], p = function (n) { return (n < 10 ? '0' : '') + n; };
    return x.getUTCDate() + ' ' + M[x.getUTCMonth()] + ' ' + p(x.getUTCHours()) + ':' + p(x.getUTCMinutes()); }
  function cust(e) {
    var C = (window.D && D.paid && D.paid.custs) || [], em = String(e.em || '').toLowerCase(), mo = String(e.mo || '').replace(/\D/g, '').slice(-10);
    return C.filter(function (x) { return (e.zid && x.id === e.zid) || (em && String(x.email || '').toLowerCase() === em) || (mo.length === 10 && String(x.mobile || '').replace(/\D/g, '').slice(-10) === mo); })[0];
  }
  function tel(m) { var d = String(m || '').replace(/\D/g, ''); if (!d) return ''; if (d.length === 10) d = '91' + d; return '<a href="tel:+' + d + '">📞 ' + esc(m) + '</a>'; }
  function zurl(zid) { var c = ((window.D && D.paid && D.paid.custs) || []).filter(function (x) { return x.id === zid; })[0]; return c ? c.url : ''; }
  function body() {
    if (F.err && !F.data) return '<div class="note">Could not load the feed: ' + esc(F.err) + '</div>';
    if (!F.data) return '<div class="note">Loading…</div>';
    var all = F.data.ev || [], n = { '': all.length, active: 0, paused: 0, cancelled: 0, gap: 0 }, GR = gapReasons();
    all.forEach(function (e) { n[grp(e.st)]++; });
    n.gap = Object.keys(GR).length;
    var list = all.filter(function (e) { return F.st === 'gap' ? !!GR[e.id] : (!F.st || grp(e.st) === F.st); });
    var b = function (k, l) { return '<button class="' + (F.st === k ? 'on' : '') + '" onclick="sfSet(\'' + k + '\')">' + l + ' ' + n[k] + '</button>'; };
    var h = '<div class="fl">' + b('', 'All') + b('active', '✓ New / active') + b('paused', '⏸ Paused') + b('cancelled', '✕ Cancelled / halted') + (n.gap ? b('gap', '⚠ Not matching Zoho') : '') + '</div><div class="ls">';
    if (!list.length) h += '<div class="note">No events yet.</div>';
    list.slice(0, 80).forEach(function (e) {
      var k = cust(e), u = k ? k.url : zurl(e.zid), nmt = (k && k.name) || (e.name && !/^sub_/.test(e.name) ? e.name : '') || e.em || e.id,
        nm = u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(nmt) + ' ↗</a>' : '<b>' + esc(nmt) + '</b>',
        mo = e.mo || (k && k.mobile) || '', em = e.em || (k && k.email) || '',
        ct = [tel(mo), em && nmt !== em ? '<a href="mailto:' + esc(em) + '">✉️ ' + esc(em) + '</a>' : ''].filter(String).join(' · ');
      var why = F.st === 'gap' && GR[e.id] ? '<small style="color:#B91C1C">⚠ ' + (GR[e.id] === 'nz' ? 'No matching customer in Zoho Books (match by e-mail / mobile failed)' : 'Second active subscription for a customer who already has one') + '</small>' : '';
      h += '<div class="it"><span class="bd ' + cls(e.st) + '">' + esc(LAB[e.st] || e.st) + '</span><div class="tx">' + nm +
        (ct ? '<small>' + ct + '</small>' : '') + why + '<small>' + esc(e.plan || 'Subscription') + (e.amt ? ' · ' + inr(e.amt, 1) : '') + (e.next && /^(active|authenticated|created|pending|paused|resumed)$/.test(e.st) ? ' · next ' + esc(dt(e.next, 1)) : '') + '</small></div>' +
        '<div class="tm">' + esc(ago(e.ts, F.data.now)) + '<br>' + esc(stamp(e.ts)) + '</div></div>';
    });
    return h + '</div>';
  }
  function head() {
    var live = F.at && !F.err;
    return '<div class="sh"><span class="dot' + (live ? '' : ' off') + '"></span><b>Live Razorpay feed</b><button class="rf" onclick="sfLoad(1)" title="Refresh now">↻</button>' +
      '<span class="sm">' + (F.data ? (F.data.total + ' subscriptions · ') : '') + (F.at ? 'checked ' + new Date(F.at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' · auto 60 s' : '') + (F.err && F.data ? ' · ⚠ retrying' : '') + '</span></div>';
  }
  function draw() { var el = document.getElementById('sfeed'); if (el) { el.innerHTML = head() + body();
      var sh = el.querySelector('.sh'), fl = el.querySelector('.fl');
      if (sh && fl) { var d = document.createElement('div'); d.className = 'hd'; el.insertBefore(d, sh); d.appendChild(sh); d.appendChild(fl); } }
    gapTile(); mrrTile(); heroTile(); counts(); }
  window.sfSet = function (k) { F.st = k; draw(); };
  window.sfLoad = function (force) {
    if (F.busy || typeof LMI_API === 'undefined') return; F.busy = true;
    fetch(LMI_API + '?api=subFeed&tok=' + encodeURIComponent(TOK || ''), { credentials: 'omit', redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .then(function (o) { if (!o.ok) throw new Error(o.error || 'error'); F.data = JSON.parse(o.r); F.err = ''; F.at = Date.now();
        (F.data.ev || []).forEach(function (e) { var p = PLANS[e.plan]; if (p) { e.plan = p[0]; if (!e.amt) e.amt = p[1]; } });
        try { localStorage.setItem('lmiSfCache', JSON.stringify(F.data)); } catch (e) {} })
      .catch(function (e) { F.err = String((e && e.message) || 'Network problem'); })
      .then(function () { F.busy = false; draw(); });
  };
  var _v = window.vPaid;
  window.vPaid = function () {
    var h = _v.apply(this, arguments);
    setTimeout(function () { pin(); deco(); draw(); if (!F.data || Date.now() - F.at > 20000) sfLoad(); }, 0);
    return '<div id="sfeed" class="sfd">' + head() + body() + '</div>' + h;
  };
  setInterval(function () { if (TAB === 'paid' && !document.hidden && document.getElementById('sfeed')) sfLoad(); }, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && TAB === 'paid' && document.getElementById('sfeed') && Date.now() - F.at > 30000) sfLoad(); });
  if (TAB === 'paid' && window.D) { try { render(); } catch (e) {} }
})();
