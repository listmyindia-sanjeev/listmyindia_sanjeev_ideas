/* List My India™ — Founder Tracker add-on: Leads SPEED + SMART SEARCH (v1, 18 Dec 2026)
 * Loaded last:  <script src="leadspeed.js?v=1"></script>. Does not change dash.html's code — it wraps ldCtl / ldFilter / ldDraw / vLeads.
 * 1) Faster list: draws 50 leads at a time ("Show more" + loads more as you scroll) instead of all of them at once.
 * 2) Faster table: each dropdown in the table holds only its current value until you open it (the full list is added on open).
 * 3) Search no longer redraws the list on every key. From 3 letters a suggestion list appears (name, phone, city, updates,
 *    notes, roles — anything in the lead). Pick one to see just that lead; press Enter or 🔍 Search to filter the list by the words.
 */
(function () {
  if (window.__lmiLeadSpeed || typeof ldDraw !== 'function' || typeof ldFilter !== 'function' || typeof ldCtl !== 'function' || typeof vLeads !== 'function') return;
  window.__lmiLeadSpeed = 1;
  var STEP = 50, S = { lim: STEP, total: 0, pin: 0, pinName: '', sugT: 0, sel: -1, items: [], idx: null, idxKey: null };
  window.LSPD = S;

  var css = document.createElement('style');
  css.textContent =
    '.lsw{position:relative;flex:1;min-width:0;display:flex}.lsw input{flex:1}' +
    '.lsgo{border:1px solid var(--line);background:#fff;color:var(--blue,#0046BF);border-radius:12px;padding:0 14px;font:600 14px Poppins,system-ui,sans-serif;cursor:pointer;white-space:nowrap}' +
    '.lsdd{position:absolute;left:0;right:0;top:calc(100% + 4px);background:#fff;border:1px solid var(--line);border-radius:12px;box-shadow:0 10px 30px rgba(10,30,80,.16);z-index:60;max-height:420px;overflow:auto;display:none}' +
    '.lsdd.on{display:block}.lsdd .it{padding:9px 12px;border-top:1px solid #EEF2FA;cursor:pointer;font-size:13px;line-height:1.45}.lsdd .it:first-child{border-top:0}' +
    '.lsdd .it.on,.lsdd .it:hover{background:#EEF3FF}.lsdd .it b{font-weight:600;color:var(--navy)}.lsdd .it small{display:block;color:var(--mute);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.lsdd .it mark{background:#FFE58A;color:inherit;border-radius:3px;padding:0 1px}.lsdd .hd{padding:7px 12px;font-size:12px;color:var(--mute);background:#F7F9FD;border-bottom:1px solid #EEF2FA}' +
    '.lspin{display:inline-flex;gap:8px;align-items:center;background:#EEF3FF;border:1px solid #C9D6F5;border-radius:999px;padding:5px 12px;margin:0 0 10px;font-size:13px}.lspin button{border:0;background:none;cursor:pointer;font-size:14px;color:var(--blue,#0046BF)}' +
    '.lsmore{display:block;margin:10px auto;border:1px solid var(--line);background:#fff;color:var(--blue,#0046BF);border-radius:10px;padding:8px 16px;font:600 13px Poppins,system-ui,sans-serif;cursor:pointer}';
  document.head.appendChild(css);

  // ── 2) light dropdowns in the table
  var _ctl = ldCtl;
  ldCtl = function (h, val, row, inline) {
    var s = _ctl.apply(this, arguments);
    if (!inline || s.indexOf('<select') !== 0) return s;
    var open = s.match(/^<select[^>]*>/); if (!open) return s;
    var tag = open[0].replace(/>$/, ' onfocus="lspFill(this)" onmousedown="lspFill(this)" ontouchstart="lspFill(this)">');
    return tag + '<option value="">—</option>' + (val ? '<option selected>' + esc(val) + '</option>' : '') + '<option value="__new">＋ New…</option></select>';
  };
  window.lspFill = function (sel) {
    if (!sel || sel.dataset.full) return; sel.dataset.full = '1';
    var h = sel.getAttribute('data-h'), cur = sel.value, o = ((D.leads && D.leads.opts) || {})[h] || [];
    var list = o.slice(); if (cur && cur !== '__new' && list.indexOf(cur) < 0) list.unshift(cur);
    sel.innerHTML = '<option value="">—</option>' + list.map(function (x) { return '<option' + (x === cur ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '<option value="__new">＋ New…</option>';
    sel.value = cur;
  };

  // ── search index: every text in a lead (columns, updates log, phone/WhatsApp data, roles)
  function texts(o, out, depth) {
    if (o == null || depth > 4) return;
    if (typeof o === 'string' || typeof o === 'number') { var t = String(o).trim(); if (t) out.push(t); return; }
    if (Array.isArray(o)) { o.forEach(function (x) { texts(x, out, depth + 1); }); return; }
    if (typeof o === 'object') Object.keys(o).forEach(function (k) { texts(o[k], out, depth + 1); });
  }
  function index() {
    var L = D.leads; if (!L) return [];
    var key = [L, D.leadUps, D.leadsWa, D.leadRoles];
    if (S.idx && S.idxKey && S.idxKey.every(function (x, i) { return x === key[i]; })) return S.idx;
    var head = L.head || [], ups = (D.leadUps && !D.leadUps.error) ? D.leadUps : {}, wa = D.leadsWa || {}, ro = (D.leadRoles && !D.leadRoles.error) ? D.leadRoles : {};
    S.idx = (L.rows || []).map(function (r) {
      var f = [];
      head.forEach(function (h, i) { var v = r[i + 1]; if (v == null || v === '' || h === 'Last updated' || h === 'Updated by') return; f.push({ l: (typeof LD_SHORT !== 'undefined' && LD_SHORT[h]) || h, t: String(v) }); });
      (ups[r[0]] || []).forEach(function (u) { if (u && u.x) f.push({ l: 'Update' + (u.d ? ' ' + ldDate(u.d) : ''), t: String(u.x) }); });
      var w = []; texts(wa[r[0]], w, 0); w.forEach(function (t) { f.push({ l: 'Phone', t: t }); });
      var x = []; texts(ro[r[0]], x, 0); x.forEach(function (t) { f.push({ l: 'Role', t: t }); });
      return { row: r[0], name: ldv(r, 'Name') || '(no name)', f: f, all: f.map(function (z) { return z.t; }).join(' \u0001 ').toLowerCase() };
    });
    S.idxKey = key; return S.idx;
  }
  function hl(t, q) {
    var i = t.toLowerCase().indexOf(q); if (i < 0) return esc(t.slice(0, 90));
    var a = Math.max(0, i - 35), b = Math.min(t.length, i + q.length + 50);
    return (a ? '…' : '') + esc(t.slice(a, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length, b)) + (b < t.length ? '…' : '');
  }
  function suggest(q) {
    q = q.trim().toLowerCase(); var dd = document.getElementById('lsdd'); if (!dd) return;
    if (q.length < 3) { dd.classList.remove('on'); dd.innerHTML = ''; S.items = []; return; }
    var res = [];
    index().forEach(function (e) {
      if (e.all.indexOf(q) < 0) return;
      var nm = e.name.toLowerCase().indexOf(q) >= 0, hit = null;
      if (!nm) for (var i = 0; i < e.f.length; i++) if (e.f[i].t.toLowerCase().indexOf(q) >= 0) { hit = e.f[i]; break; }
      res.push({ e: e, nm: nm, hit: hit, sc: nm ? (e.name.toLowerCase().indexOf(q) === 0 ? 0 : 1) : 2 });
    });
    res.sort(function (a, b) { return a.sc - b.sc || a.e.name.localeCompare(b.e.name); });
    S.items = res.slice(0, 10); S.sel = -1;
    if (!res.length) { dd.innerHTML = '<div class="hd">No lead matches “' + esc(q) + '”</div>'; dd.classList.add('on'); return; }
    dd.innerHTML = '<div class="hd">' + res.length + ' lead' + (res.length > 1 ? 's' : '') + ' match · pick one, or press Enter / 🔍 Search to list all</div>' +
      S.items.map(function (x, i) {
        return '<div class="it" data-i="' + i + '" onmousedown="event.preventDefault();lspPick(' + i + ')"><b>' + (x.nm ? hl(x.e.name, q) : esc(x.e.name)) + '</b>' +
          (x.hit ? '<small>' + esc(x.hit.l) + ': ' + hl(x.hit.t, q) + '</small>' : '') + '</div>';
      }).join('');
    dd.classList.add('on');
  }
  function mark() { [].forEach.call(document.querySelectorAll('#lsdd .it'), function (n) { n.classList.toggle('on', +n.dataset.i === S.sel); }); }
  window.lspType = function (inp) {
    clearTimeout(S.sugT); var v = inp.value;
    if (!v.trim()) { if (LF.q || S.pin) { LF.q = ''; S.pin = 0; S.lim = STEP; ldDraw(); } suggest(''); return; }
    S.sugT = setTimeout(function () { suggest(v); }, 150);
  };
  window.lspKey = function (ev, inp) {
    var n = S.items.length;
    if (ev.key === 'ArrowDown' && n) { ev.preventDefault(); S.sel = (S.sel + 1) % n; mark(); }
    else if (ev.key === 'ArrowUp' && n) { ev.preventDefault(); S.sel = (S.sel - 1 + n) % n; mark(); }
    else if (ev.key === 'Enter') { ev.preventDefault(); if (S.sel >= 0) lspPick(S.sel); else lspGo(); }
    else if (ev.key === 'Escape') { suggest(''); }
  };
  window.lspGo = function () {
    var i = document.getElementById('ldq'), v = i ? i.value : '';
    S.pin = 0; S.pinName = ''; LF.q = v.trim(); S.lim = STEP; suggest(''); ldDraw();
  };
  window.lspPick = function (k) {
    var x = S.items[k]; if (!x) return;
    S.pin = x.e.row; S.pinName = x.e.name; LF.q = ''; LF.st = 'All'; LF.due = false; S.lim = STEP;
    suggest(''); var i = document.getElementById('ldq'); if (i) { i.value = x.e.name; i.blur(); }
    render();
  };
  window.lspUnpin = function () { S.pin = 0; S.pinName = ''; LF.q = ''; var i = document.getElementById('ldq'); if (i) i.value = ''; S.lim = STEP; render(); };
  document.addEventListener('mousedown', function (e) { if (!e.target.closest || !e.target.closest('.lsw')) { var dd = document.getElementById('lsdd'); if (dd) dd.classList.remove('on'); } });

  // ── search box: no redraw per key, + suggestions + Search button
  var _v = vLeads;
  vLeads = function () {
    var h = _v.apply(this, arguments);
    S.lim = STEP;
    var inp = h.match(/<input id="ldq"[^>]*>/);
    if (inp) {
      var ni = inp[0].replace(/oninput="[^"]*"/, 'oninput="lspType(this)" onkeydown="lspKey(event,this)" autocomplete="off"')
        .replace('placeholder="Search name, city, update…"', 'placeholder="Search name, phone, city, update… (3+ letters)"')
        .replace(/value="[^"]*"/, 'value="' + esc(S.pin ? S.pinName : LF.q) + '"');
      h = h.replace(inp[0], '<div class="lsw">' + ni + '<div class="lsdd" id="lsdd"></div></div><button class="lsgo" type="button" onclick="lspGo()">🔍 Search</button>');
    }
    if (S.pin) h = h.replace('<div id="ldlist"></div>', '<div class="lspin">Showing only <b>' + esc(S.pinName) + '</b><button type="button" onclick="lspUnpin()" title="Show all leads">✕ Show all</button></div><div id="ldlist"></div>');
    return h;
  };

  // ── 1) draw 50 at a time
  var _f = ldFilter;
  ldFilter = function () {
    var rows = _f.apply(this, arguments);
    if (S.pin) { var p = D.leads.rows.filter(function (r) { return r[0] === S.pin; }); rows = p.length ? p : rows; }
    S.total = rows.length;
    return rows.slice(0, S.lim);
  };
  var obs = null;
  var _d = ldDraw;
  ldDraw = function () {
    var r = _d.apply(this, arguments);
    var el = document.getElementById('ldlist'); if (!el) return r;
    var old = document.getElementById('lsmore'); if (old) old.remove();
    if (S.total > S.lim) {
      var b = document.createElement('button'); b.id = 'lsmore'; b.className = 'lsmore'; b.type = 'button';
      b.textContent = 'Show ' + Math.min(STEP, S.total - S.lim) + ' more (' + S.lim + ' of ' + S.total + ' shown)';
      b.onclick = function () { S.lim += STEP; ldDraw(); };
      el.parentNode.insertBefore(b, el.nextSibling);
      if (window.IntersectionObserver) {
        if (obs) obs.disconnect();
        obs = new IntersectionObserver(function (en) { if (en[0] && en[0].isIntersecting && document.getElementById('lsmore') === b) { obs.disconnect(); b.click(); } }, { rootMargin: '400px' });
        obs.observe(b);
      }
    }
    return r;
  };
  if (typeof TAB !== 'undefined' && TAB === 'leads' && typeof D !== 'undefined' && D) { try { render(); } catch (e) {} }
})();
