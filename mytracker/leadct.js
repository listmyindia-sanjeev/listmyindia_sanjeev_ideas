/* List My India™ — Founder Tracker add-on: Leads form → "Add from my contacts" (v1, 4 Dec 2026)
 * Searches the saved Google Contacts of smile.sanjeev@, sanjeev.rajnagarext@ and listmyindia@ (the same search the
 * Calendar guest picker uses, ?api=csFind). Picking a contact fills the form; nothing is stored until Save. */
(function () {
  if (window.__lmiLeadCt || typeof ldEdit !== 'function') return; window.__lmiLeadCt = true;
  var css = document.createElement('style');
  css.textContent = '.lct{margin:0 0 12px;padding:12px;border:1px solid #BFD0F5;border-radius:12px;background:#F3F7FF}' +
    '.lct label{display:block;font:700 12.5px Poppins,system-ui,sans-serif;color:var(--ink);margin-bottom:6px}' +
    '.lct input{width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:10px;padding:11px 12px;font:14px Poppins,system-ui,sans-serif;background:#fff;color:var(--ink)}' +
    '.lct input:focus{outline:2px solid var(--blue);outline-offset:-1px}.lct .sub{font-size:11.5px;color:var(--mute);margin-top:6px;overflow-wrap:anywhere}' +
    '.lct .res{max-height:300px;overflow:auto;-webkit-overflow-scrolling:touch}' +
    '.lct .hit{display:block;width:100%;text-align:left;border:1px solid var(--line);background:#fff;border-radius:10px;padding:9px 12px;margin-top:6px;cursor:pointer;font:600 13.5px Poppins,system-ui,sans-serif;color:var(--ink)}' +
    '.lct .hit:hover,.lct .hit:active{border-color:var(--blue);background:#EEF3FF}.lct .hit small{display:block;font-weight:400;font-size:12px;color:var(--mute);overflow-wrap:anywhere}' +
    '.lct .hit em{font-style:normal;font-size:11px;font-weight:600;color:#B76E00;margin-left:6px}' +
    '.lct .say{margin-top:8px;font-size:12.5px;color:#0E6B3C;font-weight:600}.lct .say.warn{color:#8A5200}.lct .say.bad{color:var(--bad)}' +
    '.lct .go{border:1px solid var(--line);background:#fff;border-radius:14px;padding:4px 12px;margin-left:6px;font:600 12px Poppins,system-ui,sans-serif;color:var(--blue);cursor:pointer}' +
    '@media(max-width:759px){.lct input{font-size:16px}}';
  document.head.appendChild(css);
  var HITS = [], T = 0, SEQ = 0, ROW = 0;
  function el(id) { return document.getElementById(id); }
  function ten(p) { p = String(p || ''); return /^91[6-9]\d{9}$/.test(p) ? p.slice(2) : ''; }
  function shown(p) { var t = ten(p); return t || (p ? '+' + p : ''); }
  // is this number already on another lead?
  function dup(m) {
    var w = (D && D.leadsWa) || {}, k;
    if (!m) return null;
    for (k in w) if (+k !== ROW && w[k] && (String(w[k].m).slice(-10) === m || String(w[k].w).slice(-10) === m)) {
      var r = ((D.leads && D.leads.rows) || []).filter(function (x) { return x[0] === +k; })[0];
      return { row: +k, name: r ? ldv(r, 'Name') : 'row ' + k };
    }
    return null;
  }
  function find(i) {
    var box = el('lctres'), q = i.value.trim(), seq = ++SEQ; clearTimeout(T);
    if (!box) return;
    if (q.length < 2) { box.innerHTML = q ? '<div class="sub">Type at least 2 letters or digits.</div>' : ''; return; }
    box.innerHTML = '<div class="sub">Searching your contacts…</div>';
    T = setTimeout(function () {
      fetch(LMI_API + '?api=csFind&tok=' + encodeURIComponent(TOK) + '&d=' + encodeURIComponent(JSON.stringify({ q: q })), { credentials: 'omit', redirect: 'follow' })
        .then(function (r) { return r.json(); })
        .then(function (o) {
          if (!o.ok) throw new Error(o.error);
          if (seq !== SEQ || !document.body.contains(box)) return;
          var j = JSON.parse(o.r); HITS = [];
          (j.list || []).forEach(function (c) {
            var ps = (c.p || []).slice(0, 4);
            if (!ps.length) HITS.push({ n: c.n, p: '', e: (c.e || [])[0] || '' });
            ps.forEach(function (p) { HITS.push({ n: c.n, p: p, e: (c.e || [])[0] || '' }); });
          });
          box.innerHTML = HITS.length ? HITS.map(function (h, k) {
            var d = dup(ten(h.p));
            return '<button type="button" class="hit" onclick="lctUse(' + k + ')">' + esc(h.n || h.e || shown(h.p)) + (d ? '<em>already a lead</em>' : '') +
              '<small>' + esc([shown(h.p) || 'no mobile', h.e].filter(String).join(' · ')) + '</small></button>';
          }).join('') + (j.more ? '<div class="sub">' + j.more + ' more — type more letters.</div>' : '') : '<div class="sub">No saved contact found. Type the details below.</div>';
        })
        .catch(function (e) {
          if (seq !== SEQ) return;
          var m = String((e && e.message) || '');
          box.innerHTML = '<div class="say bad">' + esc(/fetch|network/i.test(m) ? 'No connection — type again to retry.' : m || 'Search failed — type again to retry.') + '</div>';
        });
    }, 450);
  }
  window.lctFind = find;
  window.lctUse = function (k) {
    var h = HITS[k]; if (!h) return;
    var nm = el('f_' + ldi('Name')), m = el('lw_m'), w = el('lw_w'), mob = ten(h.p), notes = [], cls = '';
    if (nm && h.n && (!ROW || !nm.value.trim())) nm.value = h.n;
    if (m && mob) {
      var old = m.value.trim();
      if (old && old.replace(/\D/g, '').slice(-10) !== mob) notes.push('Mobile changed from ' + old + '.');
      m.value = mob; if (w && w.value.replace(/\D/g, '').slice(-10) === mob) w.value = '';
    } else { cls = 'warn'; notes.push(h.p ? 'That number (+' + h.p + ') is not an Indian mobile, so it was not filled.' : 'This contact has no mobile number saved.'); }
    el('lctq').value = ''; el('lctres').innerHTML = ''; SEQ++;
    var d = dup(mob), s = el('lctsay');
    s.className = 'say ' + (d ? 'warn' : cls);
    s.innerHTML = esc('✓ Picked ' + (h.n || mob || h.e) + '. ' + notes.join(' ') + ' Check and tap Save.') +
      (d ? '<br>⚠ This number is already on lead “' + esc(d.name) + '”.<button type="button" class="go" onclick="ldEdit(' + d.row + ')">Open that lead</button>' : '');
  };
  var _edit = ldEdit;
  ldEdit = function (row) {
    _edit.apply(this, arguments);
    ROW = +row || 0; SEQ++; HITS = [];
    var form = document.querySelector('#le .lform'); if (!form || el('lct')) return;
    var b = document.createElement('div'); b.className = 'lct'; b.id = 'lct';
    b.innerHTML = '<label for="lctq">👤 Add from my contacts</label><input id="lctq" type="search" autocomplete="off" placeholder="Type a name, mobile or e-mail" oninput="lctFind(this)" onkeydown="if(event.key===\'Enter\')event.preventDefault()">' +
      '<div class="res" id="lctres"></div><div id="lctsay" role="status"></div><div class="sub">Searches smile.sanjeev, sanjeev.rajnagarext and listmyindia contacts.</div>';
    var at = el('lwah'); if (!at || at.parentNode !== form.parentNode) at = form;
    form.parentNode.insertBefore(b, at);
  };
})();
