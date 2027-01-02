/* List My India™ — Founder Tracker add-on: NEW LISTING tab (2 Jan 2027). Loaded by dash.html before navgroups.js.
 * Poster + text → POST api=nlqAdd (zzzNewListing.js). The Chrome sync script creates the listing while admin is open. All names start with nlq. */
(function () {
  if (typeof TABS === 'undefined' || typeof render !== 'function') return;
  if (!TABS.some(function (t) { return t[0] === 'newlist'; })) TABS.push(['newlist', 'New Listing']);
  if (typeof ICON !== 'undefined') ICON.newlist = '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 8v8M8 12h8"/>';
  var S = window.NLQ = { d: null, text: '', photo: '', logo: '', busy: false, err: '', edit: '' }, tm = 0;
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  var css = document.createElement('style');
  css.textContent = '.nlqb{border:1px solid var(--line);background:#fff;border-radius:12px;padding:12px 16px;font:600 14px Poppins,system-ui,sans-serif;cursor:pointer;color:var(--ink);display:inline-block;text-decoration:none}.nlqb.p{background:#0E7A41;border-color:#0E7A41;color:#fff;width:100%;font-size:16px;margin-top:12px}.nlqb:disabled{opacity:.55}.nlqb input{display:none}.nlqt{width:100%;box-sizing:border-box;min-height:120px;border:1px solid var(--line);border-radius:12px;padding:12px;font:15px/1.5 Poppins,system-ui,sans-serif;color:var(--ink);background:#fff;margin-top:12px}.nlqf{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.nlqf img{height:84px;max-width:140px;border-radius:8px;border:1px solid var(--line);object-fit:contain}.nlqn{font-size:13.5px;line-height:1.55;color:var(--ink);margin:8px 0 0;white-space:pre-line;overflow-wrap:anywhere}.nlqr{border-top:1px solid var(--line);padding:13px 0}.nlqr:first-child{border-top:0}.nlqr .nlqf{margin-top:8px}.nlqs{font-weight:700}.nlqs.g{color:#0E7A41}.nlqs.a{color:#A35A00}.nlqs.m{color:var(--mute)}';
  document.head.appendChild(css);
  function call(api, d, ok, bad) {
    fetch(LMI_API + '?api=' + api, { method: 'POST', credentials: 'omit', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ tok: TOK, d: JSON.stringify(d || {}) }) })
      .then(function (r) { return r.json(); }).then(function (o) { if (!o.ok) throw new Error(o.error); return JSON.parse(o.r); }).then(ok, function (e) { bad(String((e && e.message) || 'Network problem. Please try again.')); });
  }
  var ST = { NEW: ['m', 'Waiting'], WORKING: ['m', 'Creating now…'], DONE: ['g', 'Created'], ASK: ['a', 'Is it already listed?'], NEED: ['a', 'Something is missing'], FAIL: ['a', 'Not finished'] };
  function row(r) {
    var b = function (a, l) { return '<button class="nlqb" onclick="NLQ.act(\'' + r.id + '\',\'' + a + '\',this)">' + l + '</button>'; }, s = ST[r.state] || ['m', r.state], first = r.name || String(r.text).split('\n')[0].slice(0, 60) || 'Poster';
    return '<div class="nlqr"><b>' + E(first) + '</b> · <span class="nlqs ' + s[0] + '">' + E(s[1]) + '</span>' + (r.note ? '<p class="nlqn">' + E(r.note) + '</p>' : '') + '<div class="nlqf">' +
      (/^https:\/\/listmyindia\.com\//.test(r.url) ? '<a class="nlqb" target="_blank" rel="noopener" href="' + E(r.url) + '">Open the listing</a>' : '') +
      (r.state === 'ASK' ? b('force', 'Not the same, create it') + b('remove', 'Already listed, remove') : r.state === 'NEED' || r.state === 'FAIL' ? b('edit', 'Add details and send again') + b('remove', 'Remove') : r.state === 'NEW' ? b('remove', 'Remove') : '') + '</div></div>';
  }
  function list() {
    if (!S.d) return '<p class="nlqn">' + (S.err ? 'Could not load: ' + E(S.err) : 'Loading…') + '</p>';
    var w = S.d.rows.some(function (r) { return r.state === 'NEW'; }), off = S.d.now - S.d.seen > 4 * 6e4;
    return (w && off ? '<p class="nlqn" style="margin:0 0 10px"><b>Open the admin panel once.</b> The listing is created while it is open in Chrome on your Mac.</p><div class="nlqf" style="margin-bottom:10px"><a class="nlqb" target="_blank" rel="noopener" href="https://admin.listmyindia.com/business/listings">Open the admin panel</a></div>' : '') +
      (S.d.rows.length ? S.d.rows.map(row).join('') : '<p class="nlqn">Nothing sent yet.</p>');
  }
  function form() {
    return '<div class="nlqf"><label class="nlqb">' + (S.photo ? 'Change poster' : '1. Choose the poster') + '<input type="file" accept="image/*" onchange="NLQ.pick(this,\'photo\')"></label>' + (S.photo ? '<img alt="Poster" src="' + S.photo + '">' : '') +
      '<label class="nlqb">' + (S.logo ? 'Change logo' : 'Logo or owner’s photo, if you have it') + '<input type="file" accept="image/*" onchange="NLQ.pick(this,\'logo\')"></label>' + (S.logo ? '<img alt="Logo" src="' + S.logo + '">' : '') + '</div>' +
      '<textarea class="nlqt" id="nlqText" placeholder="2. Write anything you know: phone number, PIN code, what they do, owner name…" oninput="NLQ.text=this.value">' + E(S.text) + '</textarea>' +
      '<button class="nlqb p" onclick="NLQ.send(this)"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? 'Sending…' : S.edit ? '3. Send again' : '3. Send') + '</button>' + (S.edit ? '<p class="nlqn">You are adding details to one already sent. Its poster is kept.</p>' : '<p class="nlqn">Use only details that the business gave out for customers. If there is no logo, one is made from the name.</p>');
  }
  function paint(all) { if (TAB !== 'newlist') return; if (all) return render(); var l = document.getElementById('nlqL'); if (l) l.innerHTML = list(); }
  function load() { clearTimeout(tm); call('nlqList', null, function (x) { S.d = x; S.err = ''; paint(); next(); }, function (m) { S.err = m; paint(); next(); }); }
  function next() { clearTimeout(tm); tm = setTimeout(function () { if (TAB !== 'newlist') return; if (document.hidden) return next(); load(); }, S.d && S.d.rows.some(function (r) { return r.state === 'NEW' || r.state === 'WORKING'; }) ? 15000 : 90000); }
  S.pick = function (inp, kind) {
    var f = inp.files[0]; if (!f) return; var i = new Image();
    i.onload = function () { var M = kind === 'photo' ? 1500 : 1000, k = Math.min(1, M / Math.max(i.width, i.height)), c = document.createElement('canvas'), q = 0.86, u; c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height); do { u = c.toDataURL('image/jpeg', q); q -= 0.12; } while (u.length > 1300000 && q > 0.3); S[kind] = u; paint(1); };
    i.onerror = function () { ldToast('This picture cannot be opened. Save it as JPG or PNG.', 1); }; i.src = URL.createObjectURL(f);
  };
  S.send = function () {
    if (S.busy) return; if (!S.text.trim() && !S.photo && !S.edit) { ldToast('Choose a poster or write the details', 1); return; } S.busy = true; var ed = S.edit; paint(1);
    call(ed ? 'nlqAct' : 'nlqAdd', ed ? { id: ed, a: 'again', text: S.text } : { text: S.text, photo: S.photo, logo: S.logo }, function (x) { S.busy = false; S.d = x; S.text = S.photo = S.logo = S.edit = ''; paint(1); ldToast('Sent'); next(); }, function (m) { S.busy = false; paint(1); ldToast(m, 1); });
  };
  S.act = function (id, a, b) {
    if (a === 'edit') { var r = S.d.rows.filter(function (x) { return x.id === id; })[0]; S.edit = id; S.text = r.text; S.photo = S.logo = ''; paint(1); var t = document.getElementById('nlqText'); if (t) t.focus(); return; }
    b.disabled = true; call('nlqAct', { id: id, a: a }, function (x) { S.d = x; if (S.edit === id) { S.edit = ''; S.text = ''; paint(1); } else paint(); next(); }, function (m) { b.disabled = false; ldToast(m, 1); });
  };
  var old = render;
  render = function () {
    if (TAB !== 'newlist') return old.apply(this, arguments);
    charts.forEach(function (c) { c.destroy(); }); charts = [];
    document.getElementById('view').innerHTML = card('New listing', form()) + card('Sent', '<div id="nlqL">' + list() + '</div>');
    if (!S.at || Date.now() - S.at > 10000) { S.at = Date.now(); load(); }
  };
})();
