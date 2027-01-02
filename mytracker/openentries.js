/* List My India™ — Founder Tracker add-on: PENDING ENTRIES tab (2 Jan 2027). Loaded by dash.html before navgroups.js.
 * Open payments, missing vendor invoices and questions of the nightly Zoho Books job (zzzNightBooks.js, api=nbkList / nbkSave). Answers wait here until the next nightly run books them.
 * Also corrects the text "Why the numbers differ" on Zoho vs Bank (D.recon.nbk). All names and CSS classes start with nbo. */
(function () {
  if (typeof TABS === 'undefined' || typeof render !== 'function') return;
  if (!TABS.some(function (t) { return t[0] === 'nbopen'; })) { var at = TABS.map(function (t) { return t[0]; }).indexOf('recon'); TABS.splice(at < 0 ? TABS.length : at + 1, 0, ['nbopen', 'Pending Entries']); }
  if (typeof ICON !== 'undefined') ICON.nbopen = '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h4"/>';
  var S = window.NBO = { d: null, err: '', f: {}, busy: '', at: 0, sure: false, shut: false }, OPEN = ['Invoice will follow', 'Booked without invoice', 'Invoice not available'];
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  var css = document.createElement('style');
  css.textContent = '.nbob{border:1px solid var(--line);background:#fff;border-radius:12px;padding:11px 15px;min-height:44px;box-sizing:border-box;font:600 14px/1.4 Poppins,system-ui,sans-serif;cursor:pointer;color:var(--ink);display:inline-block;text-decoration:none}.nbob.p{background:#0046BF;border-color:#0046BF;color:#fff}.nbob:disabled,.nbob.off{opacity:.55}.nbob input{display:none}.nbob.t{border-color:transparent;background:none;color:#0046BF;padding:11px 4px;text-decoration:underline}' +
    '.nboe{border-top:1px solid var(--line);padding:16px 0}.nboe:first-child{border-top:0;padding-top:6px}.nboh{display:flex;justify-content:space-between;gap:12px;font:600 16px/1.4 Poppins,system-ui,sans-serif;color:var(--ink)}.nboh span:first-child{overflow-wrap:anywhere;min-width:0}.nboh span:last-child{white-space:nowrap}' +
    '.nbon{font-size:14px;line-height:1.55;color:var(--mute);margin:3px 0 0;overflow-wrap:anywhere}.nbon.k{color:var(--ink)}.nbog{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px 14px;margin-top:12px}.nbog label{font:600 13px Poppins,system-ui,sans-serif;color:var(--ink);display:block}.nbog select{display:block;width:100%;max-width:none;height:48px;box-sizing:border-box;margin-top:4px;border:1px solid var(--line);border-radius:10px;padding:0 11px;font:15px Poppins,system-ui,sans-serif;color:var(--ink);background:#fff}' +
    '.nbor{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;margin-top:12px}.nboc{display:flex;gap:10px;align-items:center;min-height:44px;font:14px/1.4 Poppins,system-ui,sans-serif;color:var(--ink);margin-top:6px}.nboc input{width:20px;height:20px;margin:0;flex:none}@media(max-width:600px){.nbob.p{width:100%;text-align:center}}';
  document.head.appendChild(css);
  function toast(m, bad) { if (typeof ldToast === 'function') ldToast(m, bad); }
  function call(api, d, ok, bad) {
    fetch(LMI_API + '?api=' + api, { method: 'POST', credentials: 'omit', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ tok: TOK, d: JSON.stringify(d || {}) }) })
      .then(function (r) { return r.json(); }).then(function (o) { if (!o.ok) throw new Error(o.error); return JSON.parse(o.r); }).then(ok).catch(function (e) { bad(String((e && e.message) || 'Network problem. Please try again.')); });
  }
  function find(k) { var r = null; ['pay', 'miss', 'ask', 'shut'].forEach(function (x) { S.d[x].forEach(function (o) { if (o.k === k) r = r || o; }); }); return r; }
  function form(o) { return S.f[o.k] = S.f[o.k] || { acc: (o.h || [])[0] || '', ven: (o.h || [])[1] || '', rem: false }; }
  function rs(a) { return a === '' ? '' : '₹' + Number(a).toLocaleString('en-IN', { maximumFractionDigits: 2 }); }
  function opt(list, v) { return list.map(function (x) { return '<option' + (x === v ? ' selected' : '') + '>' + E(x) + '</option>'; }).join(''); }
  function at_(o) { return ' data-k="' + E(o.k) + '"'; }
  function btn(o, a, l, c) { return '<button class="nbob ' + (c || '') + '"' + at_(o) + ' onclick="NBO.go(this,\'' + a + '\')"' + (S.busy ? ' disabled' : '') + '>' + l + '</button>'; }
  function pick(o, l) { return '<label class="nbob' + (S.busy ? ' off' : '') + '">' + l + '<input type="file" accept="application/pdf,image/jpeg,image/png"' + at_(o) + ' onchange="NBO.file(this)"' + (S.busy ? ' disabled' : '') + '></label>'; }
  function zoho(o, l) { return o.u ? '<a class="nbob" target="_blank" rel="noopener" href="' + E(o.u) + '">' + l + '</a>' : ''; }
  function head(o, name) { return '<div class="nboh"><span>' + E(name) + '</span><span>' + (o.a === '' ? '' : (o.io === 'IN' ? '+' : '') + rs(o.a)) + '</span></div><p class="nbon">' + dt(o.d, 1) + (o.t && o.t !== name ? ' · ' + E(o.t) : '') + '</p>'; }
  function wait(o) { return S.busy === o.k ? '<p class="nbon k" role="status">Saving…</p>' : ''; }
  function invSel(o, v) { return '<label>Vendor invoice<select' + at_(o) + ' onchange="NBO.inv(this)"' + (S.busy ? ' disabled' : '') + '>' + OPEN.map(function (x, i) { return '<option value="' + i + '"' + (i === v ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></label>'; }

  function pay(o) {
    var inv = Math.max(0, OPEN.indexOf(o.f)), hasFile = /^http/.test(o.f);
    if (o.acc) return '<div class="nboe">' + head(o, o.p) + '<p class="nbon k"><b>Saved:</b> ' + E(o.acc) + ' · ' + E(o.ven || 'No vendor') + (hasFile ? ' · invoice added' : inv ? ' · ' + OPEN[inv].toLowerCase() : '') + '. ' + E(/^Your choice/.test(o.n) ? '' : o.n) + '</p><div class="nbor">' + btn(o, 'change', 'Change') + (hasFile || inv ? '' : pick(o, 'Add the invoice')) + '</div>' + wait(o) + '</div>';
    var f = form(o), mine = S.d.acc[f.acc] || [], rest = S.d.ven.filter(function (v) { return mine.indexOf(v) < 0; });
    return '<div class="nboe">' + head(o, o.p) + (/^(New payee|Choose the)/.test(o.n) ? '' : '<p class="nbon k">' + E(o.n) + '</p>') + (o.h && f.acc === o.h[0] && f.ven === o.h[1] ? '<p class="nbon k">Filled in from an earlier payment. Please check.</p>' : '') +
      '<div class="nbog"><label>Account in Zoho<select' + at_(o) + ' onchange="NBO.set(this,\'acc\')"><option value="">Choose</option>' + opt(Object.keys(S.d.acc).sort(), f.acc) + '</select></label>' +
      '<label>Vendor<select' + at_(o) + ' onchange="NBO.set(this,\'ven\')"><option value="">Choose</option><option' + (f.ven === 'No vendor' ? ' selected' : '') + '>No vendor</option>' + (mine.length ? '<optgroup label="Used with this account">' + opt(mine, f.ven) + '</optgroup><optgroup label="All vendors">' + opt(rest, f.ven) + '</optgroup>' : opt(rest, f.ven)) + '</select></label>' + (hasFile ? '' : invSel(o, inv)) + '</div>' +
      '<label class="nboc"><input type="checkbox"' + at_(o) + ' onchange="NBO.set(this,\'rem\')"' + (f.rem ? ' checked' : '') + '>Always book this payee like this</label>' +
      '<div class="nbor">' + btn(o, 'book', 'Save', 'p') + (hasFile ? '<span class="nbon k">Invoice added</span>' : pick(o, 'Add the invoice')) + btn(o, 'done', 'Already in Zoho, close it', 't') + '</div>' + wait(o) + '</div>';
  }
  function miss(o) { return '<div class="nboe">' + head(o, o.ven && o.ven !== 'No vendor' ? o.ven : o.p) + '<p class="nbon">' + E(o.acc) + '</p>' + (/^Invoice link/.test(o.n) ? '<p class="nbon k">' + E(o.n) + '</p>' : '') + '<div class="nbor">' + pick(o, 'Add the invoice') + btn(o, 'inv1', 'Booked without invoice') + btn(o, 'inv2', 'Invoice not available') + '</div>' + wait(o) + '</div>'; }
  function ask(o) { var n = o.w + (o.t && !/^[BM]:/.test(o.k) ? ', ' + o.t : o.p && o.p !== o.w ? ', ' + o.p : ''); return '<div class="nboe"><div class="nboh"><span>' + E(n) + '</span><span>' + (o.a === '' ? '' : rs(o.a)) + '</span></div><p class="nbon">' + dt(o.d, 1) + '</p><p class="nbon k">' + E(o.n) + '</p><div class="nbor">' + zoho(o, 'Open in Zoho') + btn(o, 'done', 'Done, close it') + '</div>' + wait(o) + '</div>'; }
  function shut(o) { return '<div class="nboe">' + head(o, o.ven && o.ven !== 'No vendor' ? o.ven : o.p || o.w) + '<p class="nbon k">' + E(o.s === 'SKIPPED' ? o.n : o.f) + '</p><div class="nbor">' + btn(o, 'open', 'Open again') + '</div>' + wait(o) + '</div>'; }
  function job() {
    var live = /^live$/i.test(S.d.mode) && S.d.on, last = /^(\S+) (\w+)$/.exec(S.d.last), when = last ? ' Last run: ' + dt(last[1], 1) + (last[2] === 'preview' ? ' (preview only)' : '') + '.' : '';
    if (live) return '<p class="nbon k"><b>Nightly booking is on.</b> Your answers are booked in Zoho after 12:15 AM.' + when + '</p>' + (S.sure ? '<div class="nbor"><button class="nbob p" onclick="NBO.mode(\'Preview\')"' + (S.busy ? ' disabled' : '') + '>Yes, pause it</button><button class="nbob" onclick="NBO.ask(0)">Keep it on</button></div>' : '<div class="nbor"><button class="nbob" onclick="NBO.ask(1)">Pause nightly booking</button></div>');
    return '<p class="nbon k"><b>Nightly booking is off.</b> Your answers are saved here, but nothing is booked in Zoho until you switch it on.' + when + '</p>' + (S.sure ? '<p class="nbon k">From tonight it books known expenses, records Razorpay payments and approves invoices that match exactly. Customers get no email. It never pays anyone.</p><div class="nbor"><button class="nbob p" onclick="NBO.mode(\'Live\')"' + (S.busy ? ' disabled' : '') + '>Yes, start tonight</button><button class="nbob" onclick="NBO.ask(0)">Not now</button></div>' : '<div class="nbor"><button class="nbob" onclick="NBO.ask(1)">Switch on nightly booking</button></div>') + (S.busy === 'mode' ? '<p class="nbon k" role="status">Saving…</p>' : '');
  }
  window.vNbopen = function () {
    if (!S.d) return card('Pending entries', '<p class="nbon k">' + (S.err ? 'Could not load: ' + E(S.err) + '</p><div class="nbor"><button class="nbob" onclick="NBO.load()">Try again</button></div>' : 'Loading…</p>'));
    var d = S.d, list = function (a, f, none) { return a.length ? a.map(f).join('') : '<p class="nbon">' + none + '</p>'; };
    return card('Nightly booking', job()) +
      card('Payments to book (' + d.pay.length + ')', list(d.pay, pay, 'Nothing is waiting. ✓'), 'Money that left the bank and is not known yet. Choose once; the night job books it.') +
      card('Vendor invoices missing (' + d.miss.length + ')', list(d.miss, miss, d.mode === 'Live' ? 'No invoice is missing. ✓' : 'Booked expenses without an invoice appear here after the first night.'), 'Booked in Zoho, but no invoice was found in the emails. An entry stays open until you add the file or close it.') +
      card('Please check (' + d.ask.length + ')', list(d.ask, ask, 'Nothing to check. ✓'), 'The night job leaves these to you. Most of them close by themselves the night after you have dealt with them in Zoho.') +
      (d.shut.length ? card('Closed by you', (S.shut ? list(d.shut, shut, '') : '') + '<div class="nbor"><button class="nbob" onclick="NBO.old()">' + (S.shut ? 'Hide' : 'Show the last ' + d.shut.length) + '</button></div>') : '');
  };
  function paint() { if (TAB === 'nbopen') { var y = window.scrollY; render(); window.scrollTo(0, y); } }
  function save(o, d, msg) { if (S.busy) return; S.busy = o ? o.k : 'mode'; paint(); call('nbkSave', d, function (x) { S.busy = ''; S.sure = false; S.d = x; paint(); toast(msg); }, function (m) { S.busy = ''; paint(); toast(m, 1); }); }
  S.load = function () { S.at = Date.now(); S.err = ''; call('nbkList', {}, function (x) { if (S.busy) return; S.d = x; paint(); }, function (m) { S.err = m; if (!S.d) paint(); else toast(m, 1); }); };
  S.set = function (el, k) { var o = find(el.dataset.k), f = form(o); f[k] = k === 'rem' ? el.checked : el.value; if (k === 'acc') { var v = S.d.acc[f.acc] || []; if (v.length === 1) f.ven = v[0]; else if (v.indexOf(f.ven) < 0) f.ven = ''; paint(); } };
  S.go = function (el, a) {
    var o = find(el.dataset.k), f = S.f[o.k] || {};
    if (a === 'book') { if (!f.acc || !f.ven) { toast(f.acc ? 'Please choose the vendor, or "No vendor"' : 'Please choose the account', 1); return; } save(o, { k: o.k, a: 'book', acc: f.acc, ven: f.ven, rem: f.rem }, 'Saved'); }
    else if (a === 'change') { S.f[o.k] = { acc: o.acc, ven: o.ven || 'No vendor', rem: o.rem }; save(o, { k: o.k, a: a }, 'You can change it now'); }
    else if (a === 'inv1' || a === 'inv2') save(o, { k: o.k, a: 'inv', v: +a.slice(3) }, 'Closed');
    else save(o, { k: o.k, a: a }, a === 'open' ? 'Open again' : 'Closed');
  };
  S.inv = function (el) { var o = find(el.dataset.k); save(o, { k: o.k, a: 'inv', v: +el.value }, 'Saved'); };
  S.file = function (el) {
    var o = find(el.dataset.k), f = el.files[0]; if (!f) return; if (f.size > 7e6) { toast('The file is larger than 7 MB', 1); return; }
    var r = new FileReader(); r.onload = function () { save(o, { k: o.k, a: 'file', name: f.name, data: String(r.result).split(',')[1] }, 'Invoice added'); }; r.onerror = function () { toast('This file cannot be opened', 1); }; r.readAsDataURL(f);
  };
  S.ask = function (x) { S.sure = !!x; paint(); };
  S.mode = function (v) { save(null, { a: 'mode', v: v }, v === 'Live' ? 'Nightly booking is on' : 'Nightly booking is paused'); };
  S.old = function () { S.shut = !S.shut; paint(); };

  // Zoho vs Bank: say what the second part of the gap really is
  var was = window.vRecon;
  if (typeof was === 'function') window.vRecon = function () {
    var h = was.apply(this, arguments), r = (typeof D !== 'undefined' && D && D.recon) || {}, n = r.nbk; if (!n) return h;
    var m = function (v) { return inr(v, 1); }, rest = Math.round(((+r.gap || 0) + (+r.missNet || 0) + n.rz - n.fee) * 100) / 100, li = '';
    if (n.rzN) li += '<li><b>' + m(-n.rz) + '</b>: ' + n.rzN + ' Razorpay deposit' + (n.rzN > 1 ? 's' : '') + ' (' + dt(n.rzA, 1) + ' to ' + dt(n.rzB, 1) + ') not yet entered in Zoho. HDFC sends no email for them.</li>';
    if (n.feeN) li += '<li><b>' + m(n.fee) + '</b>: HDFC’s fee on foreign card payments, not yet entered in Zoho.</li>';
    if (Math.abs(rest) >= 1) li += '<li><b>' + m(rest) + '</b>: not explained. Check Zoho entries around the highlighted days below.</li>';
    h = /<li><b>[^<]*<\/b> — older difference/.test(h) ? h.replace(/<li><b>[^<]*<\/b> — older difference[\s\S]*?<\/li>/, function () { return li; }) : h;
    return h.replace('Add or match these in Zoho Books → Banking; they drop off after the next sync.', 'The nightly job books them. <a href="#" onclick="go(\'nbopen\');return false">What it does not know is in Pending Entries</a>.');
  };
  var old = render;
  render = function () {
    if (TAB !== 'nbopen') return old.apply(this, arguments);
    charts.forEach(function (c) { c.destroy(); }); charts = [];
    document.getElementById('view').innerHTML = window.vNbopen();
    if (!S.busy && Date.now() - S.at > 60000) S.load();
  };
})();
