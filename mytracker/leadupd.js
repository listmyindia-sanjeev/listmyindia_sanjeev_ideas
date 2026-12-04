/* List My India™ — Founder Tracker add-on: Leads → dated updates with Add / Edit / Delete (v4, 2 Dec 2026)
 * Loaded by one line before </body> in mytracker/dash.html (after leadwa.js):  <script src="leadupd.js?v=4"></script>
 * v4: search + filter chips + sort stay frozen at the top while scrolling (phone); on a computer the frozen
 *     table headings (shown while scrolling) can be clicked to sort too.
 * v3: default order = latest follow-up date → latest updated → latest entered; click any table heading to sort
 *     (click again to reverse); phones get a "Sort by" menu. The chosen sort is remembered in this browser.
 * v2: "＋ Add lead" opens the SAME form as an existing lead (Mobile + WhatsApp no. + dated first update), and the
 *     form's main Save also stores any changed numbers and any update typed but not yet added.
 * Data = D.leadUps (LeadUpdates.gs → Leads tab column W "Updates log"). Saves via ?api=leadUp.
 * Every update has a calendar date (date picker, defaults to today; can be changed when adding or editing).
 * Lead form: the "Latest Update" box becomes an "📝 Updates" list. Table (computer) / cards (phone) show the latest
 * update with its date and the number of updates. Column K "Latest Update" is kept = newest update by the Apps Script.
 */
(function () {
  if (typeof ldDraw !== 'function' || typeof ldEdit !== 'function') return;
  var css = document.createElement('style');
  css.textContent =
    '.lup{margin:0 0 12px;padding:12px;border:1px solid var(--line);border-radius:12px;background:#FAFBFE;display:flex;flex-direction:column;gap:8px}' +
    '.luph{font-size:12px;font-weight:700;color:var(--ink);display:flex;align-items:center;gap:6px}.luph span{font-weight:600;color:var(--mute)}' +
    '.lupi{background:#fff;border:1px solid var(--line);border-radius:10px;padding:8px 10px}' +
    '.lupt{font-size:11.5px;color:var(--blue);font-weight:700}.lupt.old{color:var(--mute)}' +
    '.lupx{font-size:13.5px;white-space:pre-wrap;overflow-wrap:anywhere;margin-top:2px}' +
    '.lupbar{display:flex;gap:6px;justify-content:flex-end;align-items:center;margin-top:6px;flex-wrap:wrap}' +
    '.lupb{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--line);background:#fff;color:var(--ink);border-radius:16px;padding:5px 11px;font:600 12px Poppins,system-ui,sans-serif;cursor:pointer;white-space:nowrap}' +
    '.lupb:hover{border-color:var(--blue);color:var(--blue)}.lupb.pri{background:var(--blue);border-color:var(--blue);color:#fff}.lupb.pri:hover{color:#fff;filter:brightness(1.08)}' +
    '.lupb.del:hover{border-color:var(--bad);color:var(--bad)}.lupb:disabled{opacity:.55;cursor:default}' +
    '.lupta{width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:10px;padding:8px 10px;font:13.5px/1.45 Poppins,system-ui,sans-serif;background:#fff;resize:vertical;min-height:44px;color:var(--ink)}' +
    '.lupta:focus,.lupd:focus{outline:2px solid var(--blue);outline-offset:-1px}' +
    '.lupd{border:1px solid var(--line);border-radius:10px;padding:7px 8px;font:600 13px Poppins,system-ui,sans-serif;color:var(--ink);background:#fff;min-width:0}' +
    '.lupadd{display:flex;flex-direction:column;gap:6px;border-top:1px dashed var(--line);padding-top:8px}' +
    '.lupadd .lupr{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.lupadd .lupr label{font-size:11.5px;font-weight:600;color:var(--mute);text-transform:uppercase;letter-spacing:.03em}' +
    '.lupadd .lupr .lupb{margin-left:auto}' +
    '.lupc{display:flex;flex-direction:column;gap:2px;min-width:220px;max-width:340px;white-space:normal}' +
    '.lupc .lupx{font-size:12.5px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin:0}' +
    '.lupc .lupb{align-self:flex-start;padding:3px 9px;font-size:11.5px;margin-top:2px}' +
    '.lupn{display:inline-flex;align-items:center;gap:4px;font-size:11.5px;font-weight:600;color:var(--blue);background:#EEF3FF;border-radius:10px;padding:2px 8px;margin-top:6px}' +
    '.lsrt{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 8px;font-size:12px;color:var(--mute)}.lsrt b{color:var(--ink)}' +
    '.lsrt select{flex:0 1 auto;max-width:none;height:34px;border:1px solid var(--line);border-radius:10px;padding:0 8px;font:600 12.5px Poppins,system-ui,sans-serif;background:#fff;color:var(--ink)}' +
    '.lsrt button{border:1px solid var(--line);background:#fff;border-radius:14px;padding:4px 10px;font:600 12px Poppins,system-ui,sans-serif;color:var(--blue);cursor:pointer}' +
    '.ldt th.lsh{cursor:pointer;user-select:none;color:var(--blue)}.ldt th.lsh:hover{text-decoration:underline}.ldt th.lsh.on{color:var(--navy);background:#EEF3FF}.ldt th.lsh i{font-style:normal;margin-left:3px;opacity:.6}.ldt th.lsh.on i{opacity:1}' +
    '.ldstick{position:sticky;top:calc(var(--hd,0px) + var(--bkh,0px));z-index:12;background:var(--bg);margin:0 -12px;padding:8px 12px 2px;transition:box-shadow .15s}' +
    '.ldstick.stuck{box-shadow:0 6px 12px -8px rgba(5,19,45,.28)}.ldstick .ldbar{margin-bottom:8px}.ldstick .lchips{padding-bottom:8px}.ldstick .lsrt{margin-bottom:6px}' +
    '@media(min-width:760px){.ldstick{position:static;margin:0;padding:0;box-shadow:none!important}}' +
    '.fh.ldt{pointer-events:auto}.fh.ldt th.lsh{cursor:pointer}' +
    '@media(max-width:759px){.lupta{font-size:16px;min-height:52px}.lupd{font-size:15px;padding:9px 10px}.lupb{min-height:38px;padding:6px 14px;font-size:13px;border-radius:10px}' +
    '.lupi .lupb{min-height:34px;padding:4px 12px}.lupadd .lupr .lupb{flex:1 1 100%;justify-content:center;min-height:44px;margin-left:0}}';
  document.head.appendChild(css);

  var KCOL = 'Latest Update';
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function U(row) { var x = (D && D.leadUps) || {}; return x[row] || null; }
  function when(u) { return u.d ? ldDate(u.d) : 'Earlier note'; }
  function busy(b, on, lbl) { if (!b) return; if (on) { b.dataset.l = b.innerHTML; b.disabled = true; b.innerHTML = lbl || 'Saving…'; } else { b.disabled = false; if (b.dataset.l) b.innerHTML = b.dataset.l; } }
  function key(e, fn) { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); fn(); } }
  window.lupKey = key;
  window.lupGrow = function (t) { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight + 2, 360) + 'px'; };

  // ── Panel inside the lead form
  function item(row, u, i) {
    return '<div class="lupi" id="lupi' + i + '"><div class="lupt' + (u.d ? '' : ' old') + '">📅 ' + esc(when(u)) + '</div>' +
      '<div class="lupx">' + esc(u.x) + '</div>' +
      '<div class="lupbar"><button class="lupb" onclick="lupEdit(' + row + ',' + i + ')">✏️ Edit</button>' +
      '<button class="lupb del" onclick="lupDel(' + row + ',' + i + ',this)">🗑 Delete</button></div></div>';
  }
  function panel(row) {
    var L = U(row) || [];
    return '<div class="luph">📝 Updates <span>' + (L.length ? L.length : 'none yet') + '</span></div>' +
      L.map(function (u, i) { return item(row, u, i); }).join('') +
      '<div class="lupadd"><textarea class="lupta" id="lupnew" rows="2" placeholder="What happened? Next step?" oninput="lupGrow(this)" onkeydown="lupKey(event,function(){lupAdd(' + row + ')})"></textarea>' +
      '<div class="lupr"><label for="lupdt">Date</label><input type="date" class="lupd" id="lupdt" value="' + today() + '" max="2100-12-31">' +
      '<button class="lupb pri" onclick="lupAdd(' + row + ',this)">+ Add update</button></div></div>';
  }
  function redraw(row) {
    var p = document.getElementById('lup'); if (!p) return;
    var keep = document.getElementById('lupnew'), txt = keep ? keep.value : '', dtEl = document.getElementById('lupdt'), dv = dtEl ? dtEl.value : '';
    p.innerHTML = panel(row);
    if (txt) document.getElementById('lupnew').value = txt;
    if (dv) document.getElementById('lupdt').value = dv;
  }
  window.lupRedraw = redraw;
  function post(d, ok, bad) {
    var url = LMI_API + '?api=leadUp&tok=' + encodeURIComponent(TOK) + '&d=' + encodeURIComponent(JSON.stringify(d));
    if (url.length > 7800) { bad && bad('Too long to save from here — shorten it a little, or type it in the Sheet'); return; }
    fetch(url, { credentials: 'omit', redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .then(function (o) { if (!o.ok) throw new Error(o.error); var j = JSON.parse(o.r); if (j.leadUps) D.leadUps = j.leadUps; if (j.leads) D.leads = j.leads; ok && ok(); try { ldDraw(); } catch (e) {} })
      .catch(function (e) { bad && bad(String((e && e.message) || 'Network problem — please try again')); });
  }
  window.lupAdd = function (row, b) {
    var t = document.getElementById('lupnew'), dt = document.getElementById('lupdt'); if (!t) return;
    var v = t.value.trim(); if (!v) { t.focus(); ldToast('Type the update first', 1); return; }
    var d = dt && dt.value ? dt.value : today();
    b = b || document.querySelector('#lup .lupadd .lupb.pri'); busy(b, 1); t.disabled = true;
    post({ r: row, add: v, dt: d }, function () { t.value = ''; if (dt) dt.value = today(); redraw(row); ldToast('Update added ✓'); },
      function (m) { busy(b, 0); t.disabled = false; ldToast(m, 1); });
  };
  window.lupEdit = function (row, i) {
    var u = (U(row) || [])[i], el = document.getElementById('lupi' + i); if (!u || !el) return;
    el.innerHTML = '<div class="lupbar" style="justify-content:flex-start;margin:0 0 6px"><label class="lupt" for="lupedt' + i + '">📅 Date</label>' +
      '<input type="date" class="lupd" id="lupedt' + i + '" value="' + esc(u.d) + '">' + (u.d ? '' : '<span class="lupt old">(no date — earlier note)</span>') + '</div>' +
      '<textarea class="lupta" id="lupe' + i + '" oninput="lupGrow(this)" onkeydown="lupKey(event,function(){lupSave(' + row + ',' + i + ')})">' + esc(u.x) + '</textarea>' +
      '<div class="lupbar"><button class="lupb" onclick="lupRedraw(' + row + ')">Cancel</button>' +
      '<button class="lupb pri" onclick="lupSave(' + row + ',' + i + ',this)">Save</button></div>';
    var t = document.getElementById('lupe' + i); lupGrow(t); t.focus(); t.setSelectionRange(t.value.length, t.value.length);
  };
  window.lupSave = function (row, i, b) {
    var u = (U(row) || [])[i], t = document.getElementById('lupe' + i), dt = document.getElementById('lupedt' + i); if (!u || !t) return;
    var v = t.value.trim(), d = dt ? dt.value : u.d;
    if (!v) { ldToast('An update cannot be empty — use Delete instead', 1); return; }
    if (v === u.x && d === u.d) { redraw(row); return; }
    busy(b, 1);
    post({ r: row, upd: v, dt: d, i: i, o: u.x }, function () { redraw(row); ldToast('Update saved ✓'); }, function (m) { busy(b, 0); ldToast(m, 1); });
  };
  window.lupDel = function (row, i, b) {
    var u = (U(row) || [])[i]; if (!u) return;
    if (!confirm('Delete this update?\n\n' + when(u) + ' — ' + u.x.slice(0, 160))) return;
    busy(b, 1, 'Deleting…');
    post({ r: row, del: i, o: u.x }, function () { redraw(row); ldToast('Update deleted'); }, function (m) { busy(b, 0); ldToast(m, 1); });
  };

  // ── Lead form: swap the "Latest Update" box for the updates list. New leads get the same form:
  //    Mobile / WhatsApp no. at the top and a dated first update; everything is stored by the main Save.
  function newNums() {
    return '<div class="lwah" id="lwah"><div class="row"><label><span>Mobile (calls)</span><input id="lw_m" inputmode="tel" placeholder="10-digit mobile"></label>' +
      '<label><span>WhatsApp no. (if different)</span><input id="lw_w" inputmode="tel" placeholder="same as mobile"></label></div>' +
      '<div class="note" style="margin-top:8px">Saved with the lead when you tap <b>Save</b>. The IITF WhatsApp message is set up automatically.</div></div>';
  }
  function newPanel() {
    return '<div class="luph">📝 Updates <span>first update</span></div>' +
      '<div class="lupadd" style="border-top:0;padding-top:0"><textarea class="lupta" id="lupnew" rows="2" placeholder="What happened? Next step?" oninput="lupGrow(this)"></textarea>' +
      '<div class="lupr"><label for="lupdt">Date</label><input type="date" class="lupd" id="lupdt" value="' + today() + '" max="2100-12-31">' +
      '<span class="note" style="margin-left:auto">Saved with the lead when you tap Save</span></div></div>';
  }
  var _edit = ldEdit;
  ldEdit = function (row) {
    _edit.apply(this, arguments);
    var ups = D.leadUps && !D.leadUps.error;
    if (!row) {
      var form = document.querySelector('#le .lform');
      if (form && !document.getElementById('lwah')) { var nb = document.createElement('div'); nb.innerHTML = newNums(); form.parentNode.insertBefore(nb.firstChild, form); }
    }
    if (!ups) return;
    var f = document.getElementById('f_' + ldi(KCOL)); if (!f) return;
    var lab = f.closest('label'), box = document.createElement('div'); box.className = 'lup'; box.id = 'lup';
    box.innerHTML = row ? panel(row) : newPanel();
    if (lab) lab.parentNode.replaceChild(box, lab); else f.parentNode.replaceChild(box, f);
    var fm = document.querySelector('#le .lform'); if (fm && box.parentNode === fm) box.style.gridColumn = '1/-1';
  };

  // ── One Save for everything: lead fields → numbers (if changed) → update typed in the box (if any)
  function num10(x) { x = String(x || '').replace(/\D/g, ''); if (x.length === 12 && x.indexOf('91') === 0) x = x.slice(2); if (x.length === 11 && x.charAt(0) === '0') x = x.slice(1); return x; }
  function call(api, d) {
    return fetch(LMI_API + '?api=' + api + '&tok=' + encodeURIComponent(TOK) + '&d=' + encodeURIComponent(JSON.stringify(d)), { credentials: 'omit', redirect: 'follow' })
      .then(function (r) { return r.json(); }).then(function (o) { if (!o.ok) throw new Error(o.error); return JSON.parse(o.r); });
  }
  var _submit = ldSubmit;
  ldSubmit = function (row) {
    var $ = function (id) { return document.getElementById(id); };
    var m = $('lw_m'), w = $('lw_w'), nt = $('lupnew'), dt = $('lupdt');
    var mv = m ? num10(m.value) : '', wv = w ? num10(w.value) : '', tv = nt ? nt.value.trim() : '', dv = dt && dt.value ? dt.value : today();
    if ((mv && !/^[6-9]\d{9}$/.test(mv)) || (wv && !/^[6-9]\d{9}$/.test(wv))) { ldToast('Mobile / WhatsApp no. must be a 10-digit Indian mobile number', 1); return; }
    var cur = (row && D.leadsWa && D.leadsWa[row]) || { m: '', w: '' };
    var needNums = !!(m || w) && (mv !== (cur.m || '') || wv !== (cur.w || ''));
    if (row && !needNums && !tv) return _submit.apply(this, arguments);       // nothing extra → normal save
    var v = {}; LD_FORM.forEach(function (h) { var e = $('f_' + ldi(h)); if (e) v[h] = e.value === '__new' ? '' : e.value; });
    if (!String(v.Name || '').trim()) { ldToast('Please enter a name', 1); return; }
    var b = $('ldsave'); b.disabled = true; b.textContent = 'Saving…';
    var r = row, step = 'lead';
    call('leadSave', { r: row, v: v }).then(function (j) {
      D.leads = j.leads; r = j.row || row;
      if (!needNums) return;
      step = 'numbers';
      var d = { r: r }; if (m) d.m = mv; if (w) d.w = wv;
      return call('leadWaSave', d).then(function (j2) { if (j2.leadsWa) D.leadsWa = j2.leadsWa; });
    }).then(function () {
      if (!tv) return;
      step = 'update';
      return call('leadUp', { r: r, add: tv, dt: dv }).then(function (j3) { if (j3.leadUps) D.leadUps = j3.leadUps; if (j3.leads) D.leads = j3.leads; });
    }).then(function () {
      ldClose(); LF.st = 'All'; LF.due = false; if (!row) LF.q = ''; render(); ldToast(row ? 'Saved ✓' : 'Lead added ✓');
    }).catch(function (e) {
      var msg = String((e && e.message) || 'Network problem — please try again');
      if (step === 'lead') { b.disabled = false; b.textContent = 'Save'; ldToast(msg, 1); return; }
      ldClose(); render(); ldToast('Lead saved, but the ' + step + ' did not save: ' + msg + ' — open the lead and try again', 1);
    });
  };

  // ── Search also looks inside every update, not just the latest one
  var _filter = ldFilter;
  ldFilter = function () {
    var q = String(LF.q || ''); if (!q.trim() || !D.leadUps || D.leadUps.error) return _filter.apply(this, arguments);
    LF.q = ''; var all; try { all = _filter.apply(this, arguments); } finally { LF.q = q; }
    var ql = q.toLowerCase();
    return all.filter(function (r) { return r.slice(2, 13).join(' ').toLowerCase().indexOf(ql) >= 0 ||
      (U(r[0]) || []).some(function (u) { return (u.x + ' ' + (u.d ? ldDate(u.d) : '')).toLowerCase().indexOf(ql) >= 0; }); });
  };

  // ── Sorting. Default: latest follow-up date first (leads with no follow-up after them) → latest updated → latest entered.
  //    Any table heading can be clicked to sort by it (again = reverse); phones use the "Sort by" menu.
  var LS = { k: '', dir: -1 };
  try { var sv = JSON.parse(localStorage.getItem('lmiLeadSort') || 'null'); if (sv && typeof sv.k === 'string') LS = sv; } catch (e) {}
  window.LS = LS;
  function lsSave() { try { localStorage.setItem('lmiLeadSort', JSON.stringify(LS)); } catch (e) {} }
  var SORT_COLS = [['', 'Default order'], ['Next follow-up', 'Follow-up'], ['Last updated', 'Last updated'], ['Sr.', 'Entered (Sr. no.)'], ['Name', 'Name'],
    ['Stage', 'Stage'], ['_mob', 'Mobile'], ['Latest Update', 'Latest update'], ['Current City', 'City'], ['Exploring for', 'Exploring for'],
    ['Lead generated through', 'Source'], ['Lead generated by', 'Generated by'], ['May be Suited for (our thought)', 'Fit (our view)'],
    ['Their Thought', 'Their view'], ['Call', 'Call'], ['Presentation', 'Presentation']];
  function sr(r) { return Number(r[1]) || 0; }
  function upd(r) { return String(ldv(r, 'Last updated') || ''); }
  function lastUpDate(r) { var L = U(r[0]) || [], d = ''; L.forEach(function (u) { if (u.d && u.d > d) d = u.d; }); return d; }
  function keyVal(r, k) {
    if (k === 'Sr.') return sr(r);
    if (k === '_mob') { var w = (D.leadsWa || {})[r[0]] || {}; return String(w.m || w.w || ''); }
    if (k === 'Stage') { var st = (D.leads.opts && D.leads.opts.Stage) || [], i = st.indexOf(ldv(r, 'Stage')); return ldv(r, 'Stage') ? (i < 0 ? 99 : i) : ''; }
    if (k === 'Latest Update') return lastUpDate(r) || upd(r).slice(0, 10);
    return String(ldv(r, k) || '').trim().toLowerCase();
  }
  function cmpBy(k, dir) {
    return function (a, b) {
      var x = keyVal(a, k), y = keyVal(b, k), ex = x === '' || x == null, ey = y === '' || y == null;
      if (ex !== ey) return ex ? 1 : -1;                               // blanks always last
      var c = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
      return c * dir;
    };
  }
  function defaultCmp(a, b) {
    var f = cmpBy('Next follow-up', -1)(a, b); if (f) return f;          // 1. latest follow-up date
    var u = upd(b).localeCompare(upd(a)); if (u) return u;               // 2. latest updated
    return sr(b) - sr(a);                                                // 3. latest entered
  }
  // LMI-NEWTOP start — default order: the 10 newest entries on top, then latest follow-up → latest updated
  var NEWTOP = 10;
  function newestFirst() {
    var top = {};
    ((D.leads && D.leads.rows) || []).slice().sort(function (a, b) { return sr(b) - sr(a); }).slice(0, NEWTOP).forEach(function (r) { top[r[0]] = 1; });
    return function (a, b) {
      var x = top[a[0]], y = top[b[0]];
      if (x && y) return sr(b) - sr(a);
      if (x || y) return x ? -1 : 1;
      return defaultCmp(a, b);
    };
  }
  try { if (!localStorage.getItem('lmiLeadSortV2')) { LS.k = ''; LS.dir = -1; localStorage.removeItem('lmiLeadSort'); localStorage.setItem('lmiLeadSortV2', '1'); } } catch (e) {}
  // LMI-NEWTOP end
  var _f2 = ldFilter;
  ldFilter = function () {
    var rows = _f2.apply(this, arguments).slice();
    var by = LS.k ? cmpBy(LS.k, LS.dir) : null;
    var base = by ? defaultCmp : newestFirst();
    return rows.sort(function (a, b) { return (by && by(a, b)) || base(a, b); });
  };
  window.lsSet = function (k) {
    if (k === LS.k && k) LS.dir = -LS.dir;
    else { LS.k = k; LS.dir = /^(Name|Current City|Exploring for|Lead generated|May be|Their Thought|Call|Presentation|Stage|_mob)/.test(k) ? 1 : -1; }
    lsSave(); ldDraw();
  };
  window.lsDir = function () { LS.dir = -LS.dir; lsSave(); ldDraw(); };
  function isDate(k) { return /^(Next follow-up|Last updated|Sr\.|Latest Update)$/.test(k); }
  function dirTxt() { return isDate(LS.k) ? (LS.dir > 0 ? 'oldest first' : 'latest first') : LS.k === 'Stage' ? (LS.dir > 0 ? 'New → Converted' : 'Converted → New') : (LS.dir > 0 ? 'A → Z' : 'Z → A'); }
  function lsLabel() {
    if (!LS.k) return '10 newest entries → latest follow-up → latest updated';
    var c = SORT_COLS.filter(function (x) { return x[0] === LS.k; })[0];
    return (c ? c[1] : LS.k) + ' (' + dirTxt() + ')';
  }
  function sortBar(wide) {
    if (wide) return '<div class="lsrt">Sorted by: <b>' + esc(lsLabel()) + '</b> · click a column heading to sort' + (LS.k ? ' <button onclick="lsSet(\'\')">↺ Default order</button>' : '') + '</div>';
    return '<div class="lsrt"><span>Sort by</span><select onchange="lsSet(this.value)">' + SORT_COLS.map(function (c) {
      return '<option value="' + esc(c[0]) + '"' + (c[0] === LS.k ? ' selected' : '') + '>' + esc(c[1]) + '</option>'; }).join('') + '</select>' +
      (LS.k ? '<button onclick="lsDir()">⇅ ' + dirTxt() + '</button>' : '') + '</div>';
  }
  function headers(el) {
    var map = { '#': 'Sr.', 'Call · WhatsApp': '_mob' };
    (D.leads.head || []).forEach(function (h) { map[(typeof LD_SHORT !== 'undefined' && LD_SHORT[h]) || h] = h; });
    [].forEach.call(el.querySelectorAll('thead th'), function (th) {
      var k = map[th.textContent.trim()]; if (!k) return;
      var on = LS.k === k; th.classList.add('lsh'); if (on) th.classList.add('on');
      th.title = 'Sort by ' + th.textContent.trim() + (on ? ' (click again to reverse)' : '');
      th.innerHTML = esc(th.textContent.trim()) + '<i>' + (on ? (LS.dir > 0 ? '▲' : '▼') : '⇅') + '</i>';
      th.onclick = function () { lsSet(k); };
    });
  }

  // Search box + chips + sort bar in one block that stays at the top while the list scrolls (phone).
  function stick(el) {
    var st = document.getElementById('ldstick'); if (st) return st;
    var bar = document.querySelector('#view .ldbar'), ch = document.querySelector('#view .lchips');
    if (!bar || !ch || bar.parentNode !== el.parentNode) return null;
    st = document.createElement('div'); st.id = 'ldstick'; st.className = 'ldstick';
    bar.parentNode.insertBefore(st, bar); st.appendChild(bar); st.appendChild(ch);
    return st;
  }
  window.addEventListener('scroll', function () {
    var st = document.getElementById('ldstick'); if (!st) return;
    var top = parseFloat(getComputedStyle(st).top) || 0; st.classList.toggle('stuck', st.getBoundingClientRect().top <= top + 1 && window.scrollY > 0);
  }, { passive: true });
  // The frozen copy of the table headings (made by the dashboard while scrolling) → clicks sort like the real headings.
  document.addEventListener('click', function (e) {
    var th = e.target.closest && e.target.closest('.fh.ldt th'); if (!th) return;
    var i = [].indexOf.call(th.parentNode.children, th), real = document.querySelectorAll('#ldlist .ldt thead th')[i];
    if (real && real.onclick) real.onclick();
  });

  // ── List: latest update with its date + count (table on computer, cards on phone)
  function last(row) { var L = U(row) || []; return L.length ? L[L.length - 1] : null; }
  var _draw = ldDraw;
  ldDraw = function () {
    _draw.apply(this, arguments);
    var el = document.getElementById('ldlist'); if (!el) return;
    if (D.leads && D.leads.rows && D.leads.rows.length) {
      var tb = el.querySelector('table'); if (tb) headers(el);
      var st = stick(el), bar = document.createElement('div'); bar.innerHTML = sortBar(!!tb);
      var oldBar = st && st.querySelector('.lsrt'); if (oldBar) oldBar.remove();
      if (st) st.appendChild(bar.firstChild); else el.insertBefore(bar.firstChild, el.firstChild);
    }
    if (!D.leadUps || D.leadUps.error) return;
    if (el.querySelector('table')) {
      [].forEach.call(el.querySelectorAll('td.c_' + ldi(KCOL)), function (td) {
        var a = td.parentNode.querySelector('a[onclick^="ldEdit("]'), row = a ? +a.getAttribute('onclick').replace(/\D/g, '') : 0; if (!row) return;
        var L = U(row) || [], u = last(row);
        td.innerHTML = '<div class="lupc">' + (u ? '<span class="lupt' + (u.d ? '' : ' old') + '">📅 ' + esc(when(u)) + '</span><div class="lupx" title="' + esc(u.x) + '">' + esc(u.x) + '</div>' : '') +
          '<button class="lupb" onclick="ldEdit(' + row + ')">' + (L.length ? '📝 ' + L.length + ' update' + (L.length > 1 ? 's' : '') + ' · ＋ Add' : '＋ Add update') + '</button></div>';
      });
    } else {
      [].forEach.call(el.querySelectorAll('.ld'), function (c) {
        var row = +String(c.getAttribute('onclick') || '').replace(/\D/g, ''); if (!row) return;
        var L = U(row) || [], u = last(row), up = c.querySelector('.ldu');
        if (u && up) up.textContent = u.x;
        if (L.length) { var n = document.createElement('div'); n.innerHTML = '<span class="lupn">📝 ' + L.length + ' update' + (L.length > 1 ? 's' : '') + (u && u.d ? ' · latest ' + esc(ldDate(u.d)) : '') + '</span>';
          c.insertBefore(n, c.querySelector('.ldf')); }
      });
    }
  };
  if (typeof TAB !== 'undefined' && TAB === 'leads' && D) { try { ldDraw(); } catch (e) {} }
})();
