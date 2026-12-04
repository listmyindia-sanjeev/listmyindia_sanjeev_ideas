/* List My India™ — Founder Tracker add-on: Leads → roles, location and PIN-wise progress (v1, 4 Dec 2026)
 * Tick one or more roles; only those sections open. Location = State → District → PIN, every level optional.
 * Partners keep a list of PIN codes, each with its own stage and note (add one by one, paste many, or a whole district).
 * Data = D.leadRoles (LeadRoles.gs). Saved with the lead by the main Save (?api=leadRoleSave). PIN list = pins.json. */
(function () {
  if (window.__lmiLeadRole || typeof ldEdit !== 'function' || typeof ldDraw !== 'function') return; window.__lmiLeadRole = true;
  var ROLES = [['user', 'User', '🙂', '#0E7C86'], ['biz', 'Business Owner', '🏪', '#8A5200'], ['fp', 'Franchise Partner', '🤝', '#0B3FB0'],
    ['gp', 'Growth Partner', '🌱', '#0E6B3C'], ['sgp', 'Super Growth Partner', '⭐', '#6B2FA0']];
  var PARTNER = ['New', 'Contacted', 'Presented', 'In discussion', 'Agreement shared', 'Token/Advance paid', 'Full payment', 'Onboarded', 'On hold', 'Not interested'];
  var STAGES = { user: ['New', 'Contacted', 'Invited', 'Registered', 'Active user', 'On hold', 'Not interested'],
    biz: ['New', 'Contacted', 'Presented', 'Interested', 'Details collected', 'Listed', 'On hold', 'Not interested'], fp: PARTNER, gp: PARTNER, sgp: PARTNER };
  var CATS = ['Grocery & Kirana', 'Food & Restaurant', 'Sweets & Bakery', 'Tiffin / Home Kitchen', 'Clothing & Boutique', 'Beauty & Salon', 'Health & Clinic', 'Pharmacy',
    'Education & Coaching', 'Real Estate', 'Home Services', 'Construction & Interiors', 'Electronics & Mobile', 'Automobile', 'Travel & Transport', 'Events & Decoration',
    'Photography & Media', 'IT & Digital Services', 'Finance, Insurance & CA', 'Legal Services', 'Handicraft & Gifts', 'Furniture & Furnishing', 'Printing & Stationery',
    'Agriculture & Dairy', 'Street Vendor'];
  var SGP_MIN = 50;
  var css = document.createElement('style');
  css.textContent =
    '.lrb{grid-column:1/-1;min-width:0;max-width:100%;display:flex;flex-direction:column;gap:10px;margin:2px 0}.lrb *{box-sizing:border-box}' +
    '.lrh{font:700 12.5px Poppins,system-ui,sans-serif;color:var(--ink)}.lrh small{font-weight:500;color:var(--mute)}' +
    '.lrchips{display:flex;flex-wrap:wrap;gap:6px}' +
    '.lrc{border:1.5px solid var(--line);background:#fff;color:var(--ink);border-radius:20px;padding:8px 13px;font:600 12.5px Poppins,system-ui,sans-serif;cursor:pointer}' +
    '.lrc.on{background:var(--c);border-color:var(--c);color:#fff}' +
    '.lrbox>*{min-width:0}.lrbox{border:1px solid var(--line);border-radius:12px;padding:12px;background:#FAFBFE;display:flex;flex-direction:column;gap:9px;min-width:0}' +
    '.lrbox.role{border-left:4px solid var(--c)}.lrbox.role>.lrh{color:var(--c);font-size:13.5px}' +
    '.lrg{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;min-width:0}@media(max-width:559px){.lrg{grid-template-columns:minmax(0,1fr)}}' +
    '.lrb label.f{display:flex;flex-direction:column;gap:3px;min-width:0;margin:0}.lrb label.f>span{font-size:11px;font-weight:600;color:var(--mute);text-transform:uppercase;letter-spacing:.03em}' +
    '.lrb input:not([type=checkbox]),.lrb select,.lrb textarea{width:100%;min-width:0;border:1px solid var(--line);border-radius:10px;padding:9px 10px;font:13.5px Poppins,system-ui,sans-serif;background:#fff;color:var(--ink);margin:0}' +
    '.lrb textarea{resize:vertical;min-height:54px}.lrb input:focus,.lrb select:focus,.lrb textarea:focus{outline:2px solid var(--blue);outline-offset:-1px}' +
    '.lrinfo{font-size:12px;color:var(--mute);overflow-wrap:anywhere}.lrinfo.ok{color:#0E6B3C;font-weight:600}.lrinfo.warn{color:#8A5200;font-weight:600}' +
    '.lrbtn{border:1px solid var(--line);background:#fff;color:var(--blue);border-radius:10px;padding:9px 13px;font:600 12.5px Poppins,system-ui,sans-serif;cursor:pointer;white-space:nowrap}' +
    '.lrbtn.pri{background:var(--blue);border-color:var(--blue);color:#fff}' +
    '.lrrow{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.lrrow>input,.lrrow>select{flex:1 1 150px;width:auto!important}' +
    '.lrpins{max-height:380px;overflow:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;gap:6px}' +
    '.lrpin{flex:0 0 auto;background:#fff;border:1px solid var(--line);border-radius:10px;padding:8px;display:grid;grid-template-columns:22px 1fr 32px;gap:6px;align-items:center}' +
    '.lrpin input[type=checkbox]{width:18px;height:18px;margin:0}.lrpin .t{font-size:13px;min-width:0;overflow-wrap:anywhere}.lrpin .t b{margin-right:6px}.lrpin .t small{color:var(--mute)}' +
    '.lrpin .x{border:0;background:none;color:var(--bad);font-size:16px;cursor:pointer;padding:4px}' +
    '.lrpin .s{grid-column:2/-1;display:grid;grid-template-columns:minmax(0,170px) minmax(0,1fr);gap:6px}.lrpin .s select,.lrpin .s input{padding:7px 8px!important;font-size:12.5px!important}' +
    '#lrmore{grid-column:1/-1;border:1px dashed var(--line);border-radius:12px;padding:10px 12px}#lrmore summary{cursor:pointer;font:600 12.5px Poppins,system-ui,sans-serif;color:var(--blue)}' +
    '#lrmore .in{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}#lrmore .in>label{min-width:0}@media(max-width:559px){#lrmore .in{grid-template-columns:1fr}}' +
    '.lrtags{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.lrtag{font-size:11px;font-weight:600;border-radius:10px;padding:2px 8px;color:var(--c);background:#fff;border:1px solid var(--c)}' +
    '.lrtag.loc{--c:#5B6478}' +
    '.lrf{display:flex;gap:6px;overflow-x:auto;padding:0 0 8px;-webkit-overflow-scrolling:touch}.lrf .lrc{flex:0 0 auto;padding:5px 11px;font-size:12px}' +
    '@media(max-width:759px){.lrb input:not([type=checkbox]),.lrb select,.lrb textarea{font-size:16px}.lrpin .s{grid-template-columns:1fr}.lrpin .s select,.lrpin .s input{font-size:16px!important}}';
  document.head.appendChild(css);

  function el(id) { return document.getElementById(id); }
  function role(k) { return ROLES.filter(function (r) { return r[0] === k; })[0]; }
  function isP(k) { return k === 'fp' || k === 'gp' || k === 'sgp'; }
  function all() { var x = D && D.leadRoles; return x && !x.error ? x : null; }

  // ── PIN code list (loaded once, only when needed)
  var P = null, PL = null, PF = false;
  function pins(cb) {
    if (P) return cb && cb();
    if (!PL) {
      PF = false;
      PL = fetch('pins.json?v=1').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
        var by = {}, bd = {};
        j.p.forEach(function (x) { var ds = [].concat(x[1]); by[x[0]] = { d: ds[0], a: x[2] }; ds.forEach(function (d) { (bd[d] = bd[d] || []).push(String(x[0])); }); });
        P = { s: j.s, d: j.d, by: by, bd: bd };
      }).catch(function () { PF = true; PL = null; });
    }
    PL.then(function () { cb && cb(); });
  }
  function info(p) { var x = P && P.by[p]; if (!x) return null; var d = P.d[x.d]; return { a: x.a, d: d[1], s: P.s[d[0]] }; }
  function opt(v, label, sel) { return '<option value="' + esc(v) + '"' + (String(v) === String(sel) ? ' selected' : '') + '>' + esc(label) + '</option>'; }
  function stateOpts(sel) { var h = opt('', '— State —', sel), L = P ? P.s : []; if (sel && L.indexOf(sel) < 0) h += opt(sel, sel, sel); return h + L.map(function (s) { return opt(s, s, sel); }).join(''); }
  function distIdx(s, d) { if (!P) return -1; for (var i = 0; i < P.d.length; i++) if (P.d[i][1] === d && P.s[P.d[i][0]] === s) return i; return -1; }
  function distOpts(s, sel) {
    var L = P && s ? P.d.filter(function (d) { return P.s[d[0]] === s; }).map(function (d) { return d[1]; }) : [];
    var h = opt('', s ? '— District —' : '— choose State first —', sel); if (sel && L.indexOf(sel) < 0) h += opt(sel, sel, sel);
    return h + L.map(function (d) { return opt(d, d, sel); }).join('');
  }
  function pinOpts(s, d, sel, first) {
    var i = distIdx(s, d), L = i < 0 ? [] : P.bd[i] || [];
    return opt('', first || '— PIN not known —', sel) + L.map(function (p) { return opt(p, p + ' · ' + P.by[p].a, sel); }).join('');
  }

  // ── Form state
  var S = null, ORIG = '', ROW = 0, PICK = {}, SEL = {}, MSG = {};
  function blank() { return { about: '', loc: { s: '', d: '', p: '' }, on: {}, r: {} }; }
  function from(rec) {
    var s = blank(); if (!rec) return s;
    s.about = rec.about || ''; var l = rec.loc || {}; s.loc = { s: l.s || '', d: l.d || '', p: l.p || '' };
    Object.keys(rec.r || {}).forEach(function (k) { s.on[k] = true; s.r[k] = JSON.parse(JSON.stringify(rec.r[k])); });
    return s;
  }
  function data() {
    var o = { about: S.about.trim(), loc: S.loc, r: {} };
    ROLES.forEach(function (x) { if (S.on[x[0]]) o.r[x[0]] = S.r[x[0]]; });
    return o;
  }
  function blankRole(k) { var o = { st: 'New', our: '', their: '' }; if (k === 'biz') { o.bn = o.cat = o.prod = o.pref = o.ls = ''; } if (isP(k)) o.pins = []; return o; }

  function sel(path, list, val, blankLbl) {
    var L = list.slice(); if (val && L.indexOf(val) < 0) L.unshift(val);
    return '<select data-k="' + path + '">' + (blankLbl != null ? opt('', blankLbl, val) : '') + L.map(function (x) { return opt(x, x, val); }).join('') + '</select>';
  }
  function f(label, html) { return '<label class="f"><span>' + label + '</span>' + html + '</label>'; }
  function ta(path, val, ph) { return '<textarea data-k="' + path + '" rows="2" placeholder="' + esc(ph) + '">' + esc(val || '') + '</textarea>'; }
  function inp(path, val, ph, extra) { return '<input data-k="' + path + '" value="' + esc(val || '') + '" placeholder="' + esc(ph) + '" ' + (extra || '') + '>'; }

  function locInfo() {
    var p = S.loc.p; if (!p) return '<div class="lrinfo">Fill only what you know — State alone is fine.</div>';
    if (p.length < 6) return '<div class="lrinfo">Type all 6 digits…</div>';
    if (!P) return '<div class="lrinfo">' + (PF ? 'PIN list could not load; the PIN will still be saved.' : 'Loading PIN list…') + '</div>';
    var i = info(p); return i ? '<div class="lrinfo ok">✓ ' + esc(p + ' · ' + i.a + ' · ' + i.d + ', ' + i.s) + '</div>' : '<div class="lrinfo warn">⚠ ' + esc(p) + ' is not in the PIN list — please check.</div>';
  }
  function locBox() {
    var l = S.loc;
    return '<div class="lrh">📍 Location <small>(all optional)</small></div><div class="lrg">' +
      f('State', '<select data-k="loc.s">' + stateOpts(l.s) + '</select>') +
      f('District', '<select data-k="loc.d"' + (l.s ? '' : ' disabled') + '>' + distOpts(l.s, l.d) + '</select>') +
      (l.d ? f('PIN in this district', '<select data-k="loc.pp">' + pinOpts(l.s, l.d, l.p) + '</select>') : '') +
      f('…or type the PIN', inp('loc.p', l.p, '6-digit PIN, if known', 'inputmode="numeric" maxlength="6" autocomplete="off"')) +
      '</div><div id="lrli">' + locInfo() + '</div>';
  }

  // other leads holding the same PIN in the same role
  function others(k, p) {
    var A = all() || {}, out = [];
    Object.keys(A).forEach(function (r) {
      if (+r === ROW) return; var x = A[r].r && A[r].r[k];
      if (x && (x.pins || []).some(function (q) { return q[0] === p; })) { var row = D.leads.rows.filter(function (z) { return z[0] === +r; })[0]; if (row) out.push(ldv(row, 'Name')); }
    });
    return out;
  }
  function pinRows(k) {
    var L = S.r[k].pins;
    if (!L.length) return '<div class="lrinfo">No PIN codes added yet.</div>';
    return L.map(function (q, i) {
      var x = info(q[0]), o = others(k, q[0]), clash = (k === 'fp' ? ['gp', 'sgp'] : ['fp']).some(function (j) { return S.on[j] && S.r[j].pins.some(function (z) { return z[0] === q[0]; }); });
      return '<div class="lrpin"><input type="checkbox" data-ck="' + k + '.' + q[0] + '"' + (SEL[k + q[0]] ? ' checked' : '') + ' aria-label="Select ' + q[0] + '">' +
        '<div class="t"><b>' + q[0] + '</b><small>' + (x ? esc(x.a + ' · ' + x.d) : P ? 'not in PIN list' : '') + '</small>' +
        (o.length ? '<div class="lrinfo warn">⚠ Also on lead: ' + esc(o.slice(0, 3).join(', ')) + '</div>' : '') +
        (clash ? '<div class="lrinfo warn">⚠ Also under ' + (k === 'fp' ? 'Growth / Super Growth' : 'Franchise') + ' for this person — check agreement Clause 12.5.</div>' : '') + '</div>' +
        '<button type="button" class="x" data-del="' + k + '.' + i + '" aria-label="Remove ' + q[0] + '">✕</button>' +
        '<div class="s">' + sel('pin.' + k + '.' + i + '.1', PARTNER, q[1]) + inp('pin.' + k + '.' + i + '.2', q[2], 'Note for this PIN', 'maxlength="200"') + '</div></div>';
    }).join('');
  }
  function pinCount(k) {
    var L = S.r[k].pins, by = {}; L.forEach(function (q) { by[q[1]] = (by[q[1]] || 0) + 1; });
    var t = L.length + ' PIN code' + (L.length === 1 ? '' : 's');
    if (k === 'sgp') t += ' · minimum ' + SGP_MIN + (L.length >= SGP_MIN ? ' ✓' : ' (' + (SGP_MIN - L.length) + ' more)');
    var st = PARTNER.filter(function (s) { return by[s]; }).map(function (s) { return s + ' ' + by[s]; }).join(' · ');
    return esc(t + (st ? ' — ' + st : ''));
  }
  function pinBox(k) {
    var c = PICK[k] || (PICK[k] = { s: S.loc.s, d: S.loc.d }), i = distIdx(c.s, c.d), n = i < 0 ? 0 : (P.bd[i] || []).length;
    var lp = /^[1-9]\d{5}$/.test(S.loc.p) && !S.r[k].pins.some(function (q) { return q[0] === S.loc.p; }) ? S.loc.p : '';
    var m = MSG[k] || '';
    return '<div class="lrh">PIN codes <small id="lrn_' + k + '">' + pinCount(k) + '</small></div>' +
      '<div class="lrrow"><input id="lradd_' + k + '" data-add="' + k + '" inputmode="text" placeholder="Type or paste PIN codes (one or many)" autocomplete="off"><button type="button" class="lrbtn pri" data-go="' + k + '">＋ Add</button>' +
      (lp ? '<button type="button" class="lrbtn" data-one="' + k + '.' + lp + '">＋ ' + lp + '</button>' : '') + '</div>' +
      '<div class="lrg">' + f('Or pick: State', '<select data-pk="' + k + '.s">' + stateOpts(c.s) + '</select>') + f('District', '<select data-pk="' + k + '.d"' + (c.s ? '' : ' disabled') + '>' + distOpts(c.s, c.d) + '</select>') + '</div>' +
      (n ? '<div class="lrrow"><select data-pk="' + k + '.p">' + pinOpts(c.s, c.d, '', 'Pick a PIN to add…') + '</select><button type="button" class="lrbtn" data-dist="' + k + '">＋ All ' + n + ' in district</button></div>' : '') +
      (m ? '<div class="lrinfo warn">' + esc(m) + '</div>' : '') +
      (S.r[k].pins.length > 1 ? '<div class="lrrow"><button type="button" class="lrbtn" data-all="' + k + '">Select all / none</button><select data-bulk="' + k + '">' + opt('', 'Set stage of selected…', '') + PARTNER.map(function (x) { return opt(x, x, ''); }).join('') + '</select><button type="button" class="lrbtn" data-rm="' + k + '">Remove selected</button></div>' : '') +
      '<div class="lrpins" id="lrl_' + k + '">' + pinRows(k) + '</div>';
  }
  function cats() {
    var L = CATS.slice(), A = all() || {};
    Object.keys(A).forEach(function (r) { var c = A[r].r && A[r].r.biz && A[r].r.biz.cat; if (c && L.indexOf(c) < 0) L.push(c); });
    return L;
  }
  function roleBox(k) {
    var x = S.r[k], R = role(k), h = '<div class="lrbox role" style="--c:' + R[3] + '" id="lrr_' + k + '"><div class="lrh">' + R[2] + ' ' + R[1] + '</div>';
    if (k === 'biz') {
      var c = x.cat === '__new' ? inp('r.biz.catn', x.catnew || '', 'Type new category', 'maxlength="100" id="lrcatn"') : '<select data-k="r.biz.cat">' + opt('', '— Category —', x.cat) +
        (function () { var L = cats(); if (x.cat && L.indexOf(x.cat) < 0) L.push(x.cat); return L.map(function (v) { return opt(v, v, x.cat); }).join(''); })() + opt('__new', '＋ New…', '') + '</select>';
      h += '<div class="lrg">' + f('Business name', inp('r.biz.bn', x.bn, 'Shop / business name', 'maxlength="100"')) + f('Category (tentative)', c) + '</div>' +
        f('Products / services', ta('r.biz.prod', x.prod, 'What they sell or do')) +
        '<div class="lrg">' + f('Listing preference', sel('r.biz.pref', ['Free', 'Paid', 'Undecided'], x.pref, '— not asked —')) +
        f('Listing status', sel('r.biz.ls', ['Not listed', 'Free listed', 'Paid listed'], x.ls, '— not checked —')) + '</div>';
    }
    h += f(isP(k) ? 'Stage of discussion (overall)' : 'Stage', sel('r.' + k + '.st', STAGES[k], x.st)) +
      '<div class="lrg">' + f('Our view', ta('r.' + k + '.our', x.our, 'What we think')) + f('Their view', ta('r.' + k + '.their', x.their, 'What they said / feel')) + '</div>';
    if (isP(k)) h += '<div class="lrg" style="grid-template-columns:minmax(0,1fr)" id="lrp_' + k + '">' + pinBox(k) + '</div>';
    return h + '</div>';
  }
  function chips() {
    return ROLES.map(function (r) { return '<button type="button" class="lrc' + (S.on[r[0]] ? ' on' : '') + '" style="--c:' + r[3] + '" data-role="' + r[0] + '" aria-pressed="' + !!S.on[r[0]] + '">' + (S.on[r[0]] ? '✓ ' : r[2] + ' ') + r[1] + '</button>'; }).join('');
  }
  function paint() {
    var b = el('lrb'); if (!b) return;
    b.innerHTML = '<div class="lrh">Potential association <small>(tick one or more)</small></div><div class="lrchips">' + chips() + '</div>' +
      '<div class="lrbox" id="lrloc">' + locBox() + '</div>' +
      f('About them (profile, to recall later)', ta('about', S.about, 'Who they are, where we met, work, anything that helps you recall')) +
      ROLES.filter(function (r) { return S.on[r[0]]; }).map(function (r) { return roleBox(r[0]); }).join('');
  }
  function repaintLoc() { var x = el('lrloc'); if (x) x.innerHTML = locBox(); }
  function repaintPins(k) { var x = el('lrp_' + k); if (!x) return; var l = el('lrl_' + k), y = l ? l.scrollTop : 0; x.innerHTML = pinBox(k); l = el('lrl_' + k); if (l) l.scrollTop = y; }
  function repaintAllPins() { ROLES.forEach(function (r) { if (isP(r[0]) && S.on[r[0]]) repaintPins(r[0]); }); }

  function addPins(k, list) {
    var x = S.r[k], have = {}, added = 0, dup = 0, bad = [];
    x.pins.forEach(function (q) { have[q[0]] = 1; });
    list.forEach(function (p) {
      if (have[p]) { dup++; return; }
      if (P && !P.by[p]) { bad.push(p); return; }
      if (x.pins.length >= 1000) return;
      have[p] = 1; x.pins.push([p, x.st || 'New', '']); added++;
    });
    MSG[k] = [added ? 'Added ' + added + '.' : 'Nothing added.', dup ? dup + ' already in the list.' : '', bad.length ? 'Not in PIN list: ' + bad.slice(0, 8).join(', ') + (bad.length > 8 ? '…' : '') : ''].join(' ').trim();
    repaintAllPins();
  }
  function addTyped(k) {
    var i = el('lradd_' + k); if (!i) return true;
    var t = i.value.trim(); if (!t) return true;
    var list = t.replace(/\b([1-9]\d{2})\s(\d{3})\b/g, '$1$2').split(/\D+/).filter(function (p) { return /^[1-9]\d{5}$/.test(p); });
    if (!list.length) { MSG[k] = 'No 6-digit PIN code found in that text.'; repaintPins(k); var j = el('lradd_' + k); j.value = t; return false; }
    i.value = ''; addPins(k, list); return true;
  }

  function set(path, v) {
    var a = path.split('.');
    if (a[0] === 'about') { S.about = v; return; }
    if (a[0] === 'loc') {
      if (a[1] === 's') { S.loc = { s: v, d: '', p: '' }; PICK = {}; repaintLoc(); repaintAllPins(); }
      else if (a[1] === 'd') { S.loc.d = v; S.loc.p = ''; PICK = {}; repaintLoc(); repaintAllPins(); }
      else if (a[1] === 'pp') { S.loc.p = v; repaintLoc(); repaintAllPins(); }
      else {
        S.loc.p = v.replace(/\D/g, '').slice(0, 6);
        var i = S.loc.p.length === 6 && info(S.loc.p);
        if (i) { S.loc.s = i.s; S.loc.d = i.d; PICK = {}; repaintLoc(); repaintAllPins(); var n = document.querySelector('#lrloc [data-k="loc.p"]'); if (n) { n.focus(); n.setSelectionRange(6, 6); } }
        else { el('lrli').innerHTML = locInfo(); var q = document.querySelector('#lrloc [data-k="loc.p"]'); if (q.value !== S.loc.p) q.value = S.loc.p; }
      }
      return;
    }
    if (a[0] === 'pin') { S.r[a[1]].pins[+a[2]][+a[3]] = v; if (a[3] === '1') el('lrn_' + a[1]).innerHTML = pinCount(a[1]); return; }
    if (a[0] === 'r') {
      if (a[2] === 'catn') { S.r.biz.catnew = v; return; }
      S.r[a[1]][a[2]] = v;
      if (a[2] === 'cat' && v === '__new') { var box = el('lrr_biz'); box.outerHTML = roleBox('biz'); var c = el('lrcatn'); if (c) c.focus(); }
    }
  }
  function onInput(e) {
    var t = e.target; if (!S) return;
    if (t.dataset.k) { if (e.type === 'input' && t.tagName === 'SELECT') return; if (e.type === 'change' && t.tagName !== 'SELECT') return; set(t.dataset.k, t.value); return; }
    if (e.type !== 'change') return;
    if (t.dataset.pk) { var a = t.dataset.pk.split('.'), c = PICK[a[0]]; if (a[1] === 's') { c.s = t.value; c.d = ''; } else if (a[1] === 'd') c.d = t.value; else { if (t.value) addPins(a[0], [t.value]); return; } repaintPins(a[0]); }
    else if (t.dataset.ck) { var b = t.dataset.ck.split('.'); SEL[b[0] + b[1]] = t.checked; }
    else if (t.dataset.bulk && t.value) {
      var k = t.dataset.bulk, n = 0; S.r[k].pins.forEach(function (q) { if (SEL[k + q[0]]) { q[1] = t.value; n++; } });
      MSG[k] = n ? 'Stage “' + t.value + '” set for ' + n + ' PIN' + (n > 1 ? 's' : '') + '. Tap Save to keep it.' : 'Tick the PIN codes first.'; repaintPins(k);
    }
  }
  function onClick(e) {
    var t = e.target.closest && e.target.closest('button'); if (!t || !S) return; var d = t.dataset, k;
    if (d.role) {
      k = d.role;
      if (S.on[k]) {
        var x = S.r[k], filled = x.our || x.their || x.bn || x.cat || x.prod || (x.pins && x.pins.length) || x.st !== 'New';
        if (filled && !confirm('Untick ' + role(k)[1] + '? Its details will be removed when you tap Save.')) return;
        S.on[k] = false;
      } else { S.on[k] = true; S.r[k] = S.r[k] || blankRole(k); pins(function () { repaintAllPins(); }); }
      paint();
      if (S.on[k]) { var s = el('lrr_' + k); if (s && s.scrollIntoView) s.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    }
    else if (d.go) { k = d.go; pins(function () { addTyped(k); }); }
    else if (d.one) { var a = d.one.split('.'); addPins(a[0], [a[1]]); }
    else if (d.dist) { k = d.dist; var c = PICK[k], L = P.bd[distIdx(c.s, c.d)] || []; if (L.length > 20 && !confirm('Add all ' + L.length + ' PIN codes of ' + c.d + '?')) return; addPins(k, L); }
    else if (d.del) { var b = d.del.split('.'); S.r[b[0]].pins.splice(+b[1], 1); MSG[b[0]] = ''; repaintAllPins(); }
    else if (d.all) { k = d.all; var on = !S.r[k].pins.every(function (q) { return SEL[k + q[0]]; }); S.r[k].pins.forEach(function (q) { SEL[k + q[0]] = on; }); repaintPins(k); }
    else if (d.rm) {
      k = d.rm; var gone = S.r[k].pins.filter(function (q) { return SEL[k + q[0]]; }).length;
      if (!gone) { MSG[k] = 'Tick the PIN codes first.'; repaintPins(k); return; }
      if (!confirm('Remove ' + gone + ' PIN code' + (gone > 1 ? 's' : '') + '?')) return;
      S.r[k].pins = S.r[k].pins.filter(function (q) { var r = !SEL[k + q[0]]; delete SEL[k + q[0]]; return r; }); MSG[k] = ''; repaintAllPins();
    }
  }

  // ── Put the new blocks into the lead form; less-used boxes move under "More fields"
  var _edit = ldEdit;
  ldEdit = function (row) {
    _edit.apply(this, arguments);
    S = null; ROW = +row || 0;
    var form = document.querySelector('#le .lform'), A = all(); if (!form || !A) return;
    S = from(A[ROW]); PICK = {}; SEL = {}; MSG = {}; ORIG = JSON.stringify(data());
    function lab(h) { var e = el('f_' + ldi(h)); return e ? e.closest('label') : null; }
    var box = document.createElement('div'); box.id = 'lrb'; box.className = 'lrb';
    var name = lab('Name'); form.insertBefore(box, name ? name.nextSibling : form.firstChild);
    var st = lab('Stage'); if (st) { var sp = st.querySelector('span'); if (sp) sp.textContent = 'Overall stage'; }
    var more = document.createElement('details'); more.id = 'lrmore';
    more.innerHTML = '<summary>More fields (city, exploring for, call, presentation…)</summary><div class="in"></div>';
    var inner = more.querySelector('.in'), used = false;
    ['Current City', 'Exploring for', 'May be Suited for (our thought)', 'Their Thought', 'Call', 'Presentation'].forEach(function (h) {
      var l = lab(h); if (!l) return; var e = el('f_' + ldi(h)); if (e.value) used = true; inner.appendChild(l);
    });
    more.open = used; form.appendChild(more);
    box.addEventListener('input', onInput); box.addEventListener('change', onInput); box.addEventListener('click', onClick);
    box.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); if (e.target.dataset.add) pins(function () { addTyped(e.target.dataset.add); }); } });
    paint();
    var mine = S; pins(function () { if (S === mine && el('lrb')) { repaintLoc(); repaintAllPins(); } });
  };

  // ── Save: roles go with the lead's main Save
  function call(api, d) {
    return fetch(LMI_API + '?api=' + api + '&tok=' + encodeURIComponent(TOK) + '&d=' + encodeURIComponent(JSON.stringify(d)), { credentials: 'omit', redirect: 'follow' })
      .then(function (r) { return r.json(); }).then(function (o) { if (!o.ok) throw new Error(o.error); return JSON.parse(o.r); });
  }
  // cut into pieces small enough for a web address (Hindi text and symbols take more room)
  function cut(t) {
    var out = [], cur = '', size = 0;
    Array.from(t).forEach(function (ch) { var n = encodeURIComponent(JSON.stringify(ch).slice(1, -1)).length; if (size + n > 5500) { out.push(cur); cur = ''; size = 0; } cur += ch; size += n; });
    out.push(cur); return out;
  }
  function saveRoles(r, name, d, prog) {
    var parts = cut(JSON.stringify({ r: r, name: name, data: d })), id = 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    return parts.reduce(function (pr, c, i) {
      return pr.then(function () { if (parts.length > 2) prog(Math.round((i + 1) / parts.length * 100)); return call('leadRoleSave', { id: id, i: i, n: parts.length, c: c }); });
    }, Promise.resolve()).then(function (j) { if (j.leadRoles) D.leadRoles = j.leadRoles; });
  }
  var _submit = ldSubmit, BUSY = false;
  ldSubmit = function (row) {
    var self = this;
    if (!S || !el('lrb')) return _submit.apply(self, arguments);
    var waiting = ROLES.filter(function (r) { var i = el('lradd_' + r[0]); return S.on[r[0]] && i && i.value.trim(); });
    for (var w = 0; w < waiting.length; w++) if (!addTyped(waiting[w][0])) { ldToast('Check the PIN code typed under ' + waiting[w][1], 1); return; }
    if (S.on.biz && S.r.biz.cat === '__new') { S.r.biz.cat = String(S.r.biz.catnew || '').trim(); }
    if (S.loc.p && !/^[1-9]\d{5}$/.test(S.loc.p)) { ldToast('PIN code must be 6 digits (or leave it empty)', 1); return; }
    var d = data();
    if (JSON.stringify(d) === ORIG) return _submit.call(self, row);
    var ne = el('f_' + ldi('Name')), name = ne ? ne.value.trim() : '';
    if (!name) { ldToast('Please enter a name', 1); return; }
    var bad = ['lw_m', 'lw_w'].some(function (id) { var x = el(id), v = x ? x.value.replace(/\D/g, '').replace(/^(91(?=\d{10}$)|0(?=\d{10}$))/, '') : ''; return v && !/^[6-9]\d{9}$/.test(v); });
    if (bad) { ldToast('Mobile / WhatsApp no. must be a 10-digit Indian mobile number', 1); return; }
    if (BUSY) return; BUSY = true;
    var b = el('ldsave'), mine = S, r = row; b.disabled = true; b.textContent = 'Saving…';
    var v = {}; LD_FORM.forEach(function (h) { var e = el('f_' + ldi(h)); if (e) v[h] = e.value === '__new' ? '' : e.value; });
    // lead first (a new lead gets its row; a changed name is stored before the role record is checked against it)
    call('leadSave', { r: row, v: v }).then(function (j) {
      D.leads = j.leads; r = j.row || row;
      if (S === mine) { ROW = r; b.onclick = function () { ldSubmit(r); }; }     // a retry must not add the lead twice
      return saveRoles(r, name, d, function (pc) { b.textContent = 'Saving… ' + pc + '%'; });
    }).then(function () {
      BUSY = false; if (S !== mine || !el('lrb')) { try { ldDraw(); } catch (e) {} return; }
      ORIG = JSON.stringify(d); if (!row) { LF.st = 'All'; LF.due = false; LF.q = ''; LRF = ''; }
      b.disabled = false; b.textContent = 'Save'; _submit.call(self, r);        // numbers + typed update, then close
    }).catch(function (e) {
      BUSY = false; b.disabled = false; b.textContent = 'Save';
      var m = String((e && e.message) || ''); ldToast(!m || /fetch|network/i.test(m) ? 'No connection — tap Save again' : m, 1);
    });
  };

  // ── List: role tags, role filter, and search through role details
  var LRF = '';
  function recText(r) {
    var x = (all() || {})[r[0]]; if (!x) return '';
    var t = [x.about, x.loc && x.loc.p, x.loc && x.loc.d, x.loc && x.loc.s];
    Object.keys(x.r || {}).forEach(function (k) { var y = x.r[k]; t.push(role(k) && role(k)[1], y.st, y.our, y.their, y.bn, y.cat, y.prod, y.pref, y.ls); (y.pins || []).forEach(function (q) { var i = info(q[0]); t.push(q[0], q[2], i && i.d); }); });
    return t.filter(Boolean).join(' ').toLowerCase();
  }
  var _filter = ldFilter;
  ldFilter = function () {
    var q = String(LF.q || ''), rows = _filter.apply(this, arguments), A = all(); if (!A) return rows;
    if (q.trim()) {
      var hit = {}; rows.forEach(function (r) { hit[r[0]] = 1; });
      LF.q = ''; var base; try { base = _filter.apply(this, arguments); } finally { LF.q = q; }
      var ql = q.trim().toLowerCase(); rows = base.filter(function (r) { return hit[r[0]] || recText(r).indexOf(ql) >= 0; });
    }
    if (LRF) rows = rows.filter(function (r) { var x = A[r[0]]; return LRF === 'none' ? !(x && x.r) : !!(x && x.r && x.r[LRF]); });
    return rows;
  };
  window.lrFilter = function (k) { LRF = LRF === k ? '' : k; ldDraw(); };
  function tags(row) {
    var x = (all() || {})[row]; if (!x) return '';
    var h = ROLES.filter(function (r) { return x.r && x.r[r[0]]; }).map(function (r) {
      var y = x.r[r[0]], n = y.pins && y.pins.length;
      return '<span class="lrtag" style="--c:' + r[3] + '">' + r[2] + ' ' + esc(r[1].replace(' Partner', '').replace(' Owner', '') + ' · ' + y.st + (n ? ' · ' + (n === 1 ? y.pins[0][0] : n + ' PINs') : '') + (r[0] === 'biz' && y.ls ? ' · ' + y.ls : '')) + '</span>';
    });
    var l = x.loc; if (l) h.push('<span class="lrtag loc">📍 ' + esc([l.p, l.d || l.s].filter(Boolean).join(' ')) + '</span>');
    return h.length ? '<div class="lrtags">' + h.join('') + '</div>' : '';
  }
  var _draw = ldDraw;
  ldDraw = function () {
    _draw.apply(this, arguments);
    var list = el('ldlist'), A = all(); if (!list || !A) return;
    var count = {}; (D.leads.rows || []).forEach(function (r) { var x = A[r[0]]; Object.keys((x && x.r) || {}).forEach(function (k) { count[k] = (count[k] || 0) + 1; }); });
    var old = el('lrf'); if (old) old.remove();
    if (Object.keys(count).length || LRF) {
      var bar = document.createElement('div'); bar.id = 'lrf'; bar.className = 'lrf';
      bar.innerHTML = ROLES.map(function (r) { return '<button type="button" class="lrc' + (LRF === r[0] ? ' on' : '') + '" style="--c:' + r[3] + '" onclick="lrFilter(\'' + r[0] + '\')">' + r[2] + ' ' + r[1] + ' ' + (count[r[0]] || 0) + '</button>'; }).join('') +
        '<button type="button" class="lrc' + (LRF === 'none' ? ' on' : '') + '" style="--c:#5B6478" onclick="lrFilter(\'none\')">No role yet</button>';
      var st = el('ldstick'); if (st) st.insertBefore(bar, st.querySelector('.lsrt')); else list.parentNode.insertBefore(bar, list);
    }
    if (list.querySelector('table')) {
      [].forEach.call(list.querySelectorAll('td.c_' + ldi('Name')), function (td) {
        var a = td.parentNode.querySelector('a[onclick^="ldEdit("]'), row = a ? +a.getAttribute('onclick').replace(/\D/g, '') : 0, h = row && tags(row);
        if (h) td.insertAdjacentHTML('beforeend', h);
      });
    } else {
      [].forEach.call(list.querySelectorAll('.ld'), function (c) {
        var row = +String(c.getAttribute('onclick') || '').replace(/\D/g, ''), h = row && tags(row), at = c.querySelector('.ldf');
        if (h && at) at.insertAdjacentHTML('beforebegin', h);
      });
    }
  };
  if (typeof TAB !== 'undefined' && TAB === 'leads' && typeof D !== 'undefined' && D) { try { ldDraw(); } catch (e) {} }
})();
