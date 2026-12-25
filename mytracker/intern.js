/* List My India™ — Founder Tracker add-on: INTERNSHIP tab (v1, 25 Dec 2026)
 * Loaded by one line before </body> in mytracker/dash.html:  <script src="intern.js?v=1"></script>
 * Data = api=intern (zzzIntern.js → sheet tabs Intern_Roster, Intern_Reviews, Intern_Plan, Intern_Resources, Intern_Leads).
 * Four views: Overview · Interns · Weekly · Resources.
 */
(function () {
  if (typeof TABS === 'undefined' || typeof render !== 'function') return;
  if (!TABS.some(function (t) { return t[0] === 'intern'; })) TABS.push(['intern', 'Internship']);
  ICON.intern = '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>';

  var css = document.createElement('style');
  css.textContent =
    '.inbar{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px}' +
    '.inchip{border:1px solid var(--line);background:#fff;border-radius:18px;padding:8px 14px;min-height:38px;font:600 13px Poppins,system-ui,sans-serif;cursor:pointer;color:var(--ink)}' +
    '.inchip.on{background:var(--blue);border-color:var(--blue);color:#fff}.inchip:disabled{opacity:.55;cursor:default}' +
    '.inwk{background:#EEF2FB;border-radius:12px;padding:10px 12px;margin:0 0 12px;font-size:13px}' +
    '.inwk .b{height:8px;background:#D9E2F6;border-radius:4px;margin-top:6px;overflow:hidden}.inwk .b i{display:block;height:100%;background:#0046BF;border-radius:4px}' +
    '.inpipe{display:flex;flex-direction:column;gap:7px}.inpr{display:grid;grid-template-columns:140px 1fr 40px;gap:10px;align-items:center;font-size:13px}' +
    '.inpr .f{height:22px;background:#EEF2FB;border-radius:7px;overflow:hidden}.inpr .f i{display:block;height:100%;background:linear-gradient(90deg,#0046BF,#3C7BEA);border-radius:7px}' +
    '.inpr.w .f i{background:#E0A800}.inpr b{text-align:right;color:var(--navy)}' +
    '.inwarn{background:#FFF6C2;border:1px solid #F2D96B;border-radius:12px;padding:10px 12px;font-size:13px;margin:0 0 12px}.inwarn li{margin:3px 0}' +
    '.incard{border:1px solid var(--line);border-radius:14px;background:#fff;margin:0 0 10px;overflow:hidden}' +
    '.incard summary{list-style:none;display:flex;gap:12px;align-items:flex-start;padding:12px 14px;cursor:pointer}.incard summary::-webkit-details-marker{display:none}' +
    '.inav{flex:none;width:40px;height:40px;border-radius:50%;background:#0046BF;color:#fff;display:grid;place-items:center;font-weight:700;font-size:14px}' +
    '.innm{font-weight:700;font-size:15px;color:var(--ink)}.insub{font-size:12px;color:var(--mute)}' +
    '.intags{display:flex;flex-wrap:wrap;gap:5px;margin-top:5px}.intag{font-size:11.5px;background:#EEF2FB;color:#0046BF;padding:2px 8px;border-radius:9px;font-weight:600}' +
    '.indot{flex:none;width:12px;height:12px;border-radius:50%;margin:6px 0 0 auto}' +
    '.inbody{border-top:1px solid var(--line);padding:10px 14px 14px;font-size:13px}' +
    '.instat{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:8px 0}.instat div{background:#EEF2FB;border-radius:10px;padding:7px;text-align:center}' +
    '.instat b{display:block;font-size:17px;color:var(--navy)}.instat span{font-size:11px;color:var(--mute)}' +
    '.inbtns{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.inbtn{display:inline-flex;align-items:center;min-height:38px;padding:0 12px;border-radius:10px;border:1px solid var(--line);background:#fff;color:var(--ink);font:600 12.5px Poppins,system-ui,sans-serif;text-decoration:none;cursor:pointer}' +
    '.inbtn.p{background:#0046BF;border-color:#0046BF;color:#fff}' +
    '.inplan{display:flex;flex-direction:column;gap:6px}.inpl{display:grid;grid-template-columns:44px 1fr;gap:10px;border:1px solid var(--line);border-radius:10px;padding:8px 10px;font-size:13px;background:#fff}' +
    '.inpl.now{border:2px solid #0046BF;background:#EEF2FB}.inpl .w{font-weight:700;color:#0046BF}' +
    '.inform{display:grid;gap:8px}.inform .two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}' +
    '.inform select,.inform input,.inform textarea,.insel{font:15px Poppins,system-ui,sans-serif;padding:9px 10px;border:1px solid var(--line);border-radius:10px;width:100%;box-sizing:border-box;background:#fff;color:var(--ink)}' +
    '.inres a{display:flex;justify-content:space-between;gap:10px;padding:11px 2px;border-bottom:1px solid var(--line);color:var(--ink);text-decoration:none;font-size:13.5px}' +
    '.inres a span,.inres div span{color:var(--mute);font-size:12px;text-align:right}.inres div{display:flex;justify-content:space-between;gap:10px;padding:11px 2px;border-bottom:1px solid var(--line);font-size:13.5px}' +
    '@media(max-width:600px){.inpr{grid-template-columns:110px 1fr 34px}.instat{grid-template-columns:repeat(2,minmax(0,1fr))}}';
  document.head.appendChild(css);

  window.IN = { d: null, busy: false, err: '', sub: 'over', proj: 'P1' };
  function call(api, d, ok, bad) {
    var url = LMI_API + '?api=' + api + '&tok=' + encodeURIComponent(TOK) + (d ? '&d=' + encodeURIComponent(JSON.stringify(d)) : '');
    fetch(url, { credentials: 'omit', redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .then(function (o) { if (!o.ok) throw new Error(o.error); ok(JSON.parse(o.r)); })
      .catch(function (e) { bad(String((e && e.message) || 'Network problem — please try again')); });
  }
  function load(d, btn) {
    if (IN.busy) return; IN.busy = true; if (btn) { btn.disabled = true; btn.textContent = 'Refreshing…'; }
    call('intern', d, function (x) { IN.d = x; IN.err = ''; IN.busy = false; if (TAB === 'intern') render(); if (btn) ldToast('Internship updated ✓'); },
      function (m) { IN.busy = false; IN.err = m; if (TAB === 'intern') render(); if (btn) ldToast(m, 1); });
  }
  window.inRefresh = function (b) { load({ refresh: 1 }, b); };
  window.inSub = function (s) { IN.sub = s; render(); };
  window.inProj = function (v) { IN.proj = v; render(); };

  var DOT = { green: '#1F9D55', amber: '#E0A800', red: '#D6453A', grey: '#A7B0C4' };
  function ini(n) { return esc(String(n).split(/\s+/).filter(String).map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase()); }
  function short(iso) { return iso ? dt(iso, 1) : '—'; }
  function wkLabel(w) { return ['', '30 Nov – 6 Dec', '7 – 13 Dec', '14 – 20 Dec', '21 – 27 Dec', '28 Dec – 3 Jan', '4 – 15 Jan'][w] || ''; }
  function chips() {
    var S = [['over', 'Overview'], ['int', 'Interns'], ['wk', 'Weekly'], ['res', 'Resources']];
    return '<div class="inbar">' + S.map(function (s) { return '<button class="inchip' + (IN.sub === s[0] ? ' on' : '') + '" onclick="inSub(\'' + s[0] + '\')">' + s[1] + '</button>'; }).join('') +
      '<button class="inchip" style="margin-left:auto" onclick="inRefresh(this)">↻ Refresh</button></div>';
  }
  function weekBar(D) {
    var tot = (new Date(D.end) - new Date(D.start)) / 864e5, done = Math.max(0, Math.min(tot, (new Date(D.today) - new Date(D.start)) / 864e5));
    var lbl = D.today < D.start ? 'Starts ' + short(D.start) : D.today > D.end ? 'Programme ended ' + short(D.end) : 'Week ' + D.week + ' of 6 · ' + wkLabel(D.week) + ' · ends ' + short(D.end);
    return '<div class="inwk"><b>Winter Internship 2026–27</b> · ' + lbl + '<div class="b"><i style="width:' + Math.round(100 * done / tot) + '%"></i></div></div>';
  }

  function vOver(D) {
    var I = D.interns, sel = I.filter(function (x) { return /selected/i.test(x.dec); }), conf = I.filter(function (x) { return /confirmed/i.test(x.form) || /confirmed/i.test(x.dec); });
    var act = I.filter(function (x) { return x.active; }), rv = act.filter(function (x) { return x.revThisWk; }), vch = 0, paid = 0;
    I.forEach(function (x) { vch += x.vch; paid += x.paid; });
    var h = '<div class="grid">' +
      tile('Applications', num(I.length), num(D.leads.length) + ' more sent CVs but did not apply', '', 'hero') +
      tile('Confirmed', num(conf.length), num(sel.length) + ' selected · ' + num(I.filter(function (x) { return x.st === 'Withdrawn'; }).length) + ' withdrawn', '') +
      tile('Active now', num(act.length), num(I.filter(function (x) { return x.st === 'Not started'; }).length) + ' not started yet', '') +
      tile('Reviewed this week', num(rv.length) + ' / ' + num(act.length), 'week of ' + short(D.mon), '', '', act.length ? rv.length / act.length : null) +
      tile('Vouchers due', inr(vch, 1), num(paid) + ' paid listings × ₹99', '') +
      '</div>';
    var steps = [['Applied', I.length], ['Selected', sel.length], ['Confirmed', conf.length], ['Active now', act.length], ['CVs, not applied', D.leads.length, 1]], top = Math.max.apply(null, steps.map(function (s) { return s[1]; }).concat([1]));
    var pipe = '<div class="inpipe">' + steps.map(function (s) { return '<div class="inpr' + (s[2] ? ' w' : '') + '"><span>' + s[0] + '</span><div class="f"><i style="width:' + Math.max(2, Math.round(100 * s[1] / top)) + '%"></i></div><b>' + num(s[1]) + '</b></div>'; }).join('') + '</div>';
    var todo = [];
    I.forEach(function (x) {
      if (x.st === 'Consent awaited') todo.push('<b>' + esc(x.n) + '</b>: selected, placement cell consent not received');
      if (x.active && !x.revThisWk) todo.push('<b>' + esc(x.n) + '</b>: no review this week' + (x.last ? ' (last ' + short(x.last.d) + ')' : ' (never reviewed)'));
      if (/confirm/i.test(x.notes) && x.st !== 'Withdrawn') todo.push('<b>' + esc(x.n) + '</b>: ' + esc(x.notes));
    });
    var h2 = todo.length ? '<div class="inwarn"><b>Needs action</b><ul style="margin:6px 0 0;padding-left:18px">' + todo.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></div>' : '';
    var rows = I.map(function (x) { return [esc(x.id.replace('LMI-WI-2627-', '')), esc(x.n), esc(x.inst), esc(x.p), x.sc == null ? '—' : num(x.sc), esc(x.st)]; });
    return h + h2 + card('Application pipeline', pipe) + card('All applications', table(['ID', 'Name', 'Institute', 'Project', 'Score', 'Status'], rows),
      'From the internship applications sheet (read only). Status and dates you type in the tracker are kept in sheet tab <b>Intern_Roster</b>.');
  }

  function vInt(D) {
    var ord = { Active: 0, 'Not started': 1, 'Consent awaited': 2, Finished: 3, Completed: 4, Applied: 5, 'On hold': 6, Withdrawn: 7, Rejected: 8 };
    var I = D.interns.slice().sort(function (a, b) { return (ord[a.st] == null ? 9 : ord[a.st]) - (ord[b.st] == null ? 9 : ord[b.st]) || (a.n < b.n ? -1 : 1); });
    var h = '<div class="note" style="margin:0 0 10px">Dot: green on track · amber review due or score 3 · red score 1–2 · grey not active. Tap a card for details.</div>';
    h += I.map(function (x) {
      var lr = x.last, id = esc(x.id), wa = x.wa ? (x.wa.length === 10 ? '91' + x.wa : x.wa) : '';
      return '<details class="incard"><summary><div class="inav">' + ini(x.n) + '</div><div style="flex:1;min-width:0"><div class="innm">' + esc(x.n) + '</div>' +
        '<div class="insub">' + id + ' · ' + esc(x.inst) + '</div><div class="intags"><span class="intag">' + esc(x.p || '—') + '</span><span class="intag">PIN ' + esc(x.pin || '—') + '</span>' +
        '<span class="intag">' + esc(x.st) + '</span></div></div><span class="indot" style="background:' + DOT[x.dot] + '"></span></summary>' +
        '<div class="inbody"><div>' + esc(D.proj[x.p] || '') + '</div>' +
        '<div class="instat"><div><b>' + num(x.paid) + '</b><span>Paid listings</span></div><div><b>' + inr(x.vch, 1) + '</b><span>Voucher</span></div>' +
        '<div><b>' + (x.ll == null ? '—' : num(x.ll)) + '</b><span>Listings on LMI account</span></div><div><b>' + (x.lp == null ? '—' : num(x.lp)) + '</b><span>Points</span></div></div>' +
        '<div class="insub" style="font-size:12.5px;line-height:1.6">' + short(x.start) + ' → ' + short(x.end) + ' · score ' + (x.sc == null ? '—' : num(x.sc)) + ' · referral code ' + esc(x.ref || '—') + '<br>' +
        'Last review: ' + (lr ? short(lr.d) + ' · ' + num(lr.s) + '/5 · ' + esc(lr.done) + (lr.next ? ' → next: ' + esc(lr.next) : '') : 'none yet') + '<br>' +
        'Coordinator: ' + esc(x.coord || '—') + (x.notes ? '<br>Note: ' + esc(x.notes) : '') + '</div>' +
        '<div class="inbtns">' + (wa ? '<a class="inbtn p" href="https://wa.me/' + esc(wa) + '" target="_blank" rel="noopener">WhatsApp</a>' : '') +
        (x.email ? '<a class="inbtn" href="mailto:' + esc(x.email) + '">Email</a>' : '') +
        '<button class="inbtn" onclick="inReviewFor(\'' + id + '\')">+ Review</button>' +
        '<button class="inbtn" onclick="inEdit(\'' + id + '\',\'paid\')">Paid listings</button>' +
        '<button class="inbtn" onclick="inEdit(\'' + id + '\',\'status\')">Status</button>' +
        '<button class="inbtn" onclick="inEdit(\'' + id + '\',\'start\')">Start</button>' +
        '<button class="inbtn" onclick="inEdit(\'' + id + '\',\'end\')">End</button>' +
        '<button class="inbtn" onclick="inEdit(\'' + id + '\',\'notes\')">Note</button></div></div></details>';
    }).join('');
    return card('Interns', h, '"Listings on LMI account" and "Points" come from Users_Points, matched by the intern\'s referral code. Paid listings for the ₹99 voucher are typed in (button above, or yellow column in Intern_Roster).');
  }

  function vWk(D) {
    var P = Object.keys(D.proj), pl = D.plan.filter(function (r) { return r[0] === IN.proj; }).sort(function (a, b) { return a[1] - b[1]; });
    var h = '<select class="insel" onchange="inProj(this.value)" aria-label="Project">' + P.map(function (k) { return '<option value="' + k + '"' + (k === IN.proj ? ' selected' : '') + '>' + k + ' · ' + esc(D.proj[k]) + '</option>'; }).join('') + '</select>';
    h += '<div class="inplan" style="margin-top:10px">' + (pl.length ? pl.map(function (r) { return '<div class="inpl' + (r[1] === D.week ? ' now' : '') + '"><span class="w">W' + r[1] + '</span><span>' + esc(r[2]) + '<span class="insub" style="display:block">' + wkLabel(r[1]) + (r[1] === D.week ? ' · this week' : '') + '</span></span></div>'; }).join('') : '<div class="note">No plan rows for this project — add them in sheet tab Intern_Plan.</div>') + '</div>';
    var out = card('Six-week plan', h, 'Edit the tasks in sheet tab <b>Intern_Plan</b> (Project | Week | Task).');
    var who = D.interns.filter(function (x) { return x.st !== 'Withdrawn' && x.st !== 'Rejected' && /selected/i.test(x.dec); });
    var due = D.interns.filter(function (x) { return x.active && !x.revThisWk; });
    var f = '<form class="inform" id="inrf" onsubmit="return inSaveReview(this)">' +
      '<select name="id" id="inr-id" aria-label="Intern">' + who.map(function (x) { return '<option value="' + esc(x.id) + '">' + esc(x.n) + ' · ' + esc(x.p) + '</option>'; }).join('') + '</select>' +
      '<div class="two"><input name="d" type="date" value="' + esc(D.today) + '" aria-label="Review date"><select name="w" aria-label="Week">' + [1, 2, 3, 4, 5, 6].map(function (w) { return '<option value="' + w + '"' + (w === D.week ? ' selected' : '') + '>Week ' + w + '</option>'; }).join('') + '</select></div>' +
      '<div class="two"><input name="h" type="number" min="0" step="0.5" placeholder="Hours this week" aria-label="Hours"><select name="s" aria-label="Score"><option value="5">5 · Excellent</option><option value="4" selected>4 · Good</option><option value="3">3 · OK</option><option value="2">2 · Needs help</option><option value="1">1 · At risk</option></select></div>' +
      '<textarea name="done" rows="2" placeholder="What was done this week"></textarea><textarea name="next" rows="2" placeholder="Target for next week"></textarea>' +
      '<button class="inbtn p" type="submit" style="justify-content:center">Save review</button></form>';
    out += card('Add a weekly review', (due.length ? '<div class="inwarn" style="margin-bottom:10px">Not reviewed this week: <b>' + due.map(function (x) { return esc(x.n.split(' ')[0]); }).join(', ') + '</b></div>' : '<div class="note" style="margin-bottom:8px">Everyone active has a review this week ✓</div>') + f,
      'Saved to sheet tab <b>Intern_Reviews</b>.');
    var rows = D.reviews.slice(0, 30).map(function (r) { return [short(r.d), esc(r.n), 'W' + num(r.w), r.h ? num(r.h) : '—', num(r.s) + '/5', esc(r.done) + (r.next ? '<span class="note" style="display:block">Next: ' + esc(r.next) + '</span>' : '')]; });
    out += card('Review log', rows.length ? table(['Date', 'Intern', 'Week', 'Hours', 'Score', 'Notes'], rows) : '<div class="note">No reviews yet.</div>');
    return out;
  }

  function vRes(D) {
    var r = '<div class="inres">' + D.res.map(function (x) {
      return x[2] ? '<a href="' + esc(x[2]) + '" target="_blank" rel="noopener"><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + ' →</span></a>' : '<div><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>';
    }).join('') + '</div>';
    var out = card('Resources', r, 'Add or change links in sheet tab <b>Intern_Resources</b> (Title | Note | Link).');
    if (D.leads.length) out += card('CVs received, not applied', table(['Name', 'Institute', 'Status', 'Notes'], D.leads.map(function (l) { return [esc(l.n), esc(l.inst), esc(l.st), esc(l.notes)]; })), 'Sheet tab <b>Intern_Leads</b>.');
    return out;
  }

  window.vIntern = function () {
    if (!IN.d) {
      if (!IN.busy) setTimeout(function () { load(null); }, 0);
      return card('Internship', IN.err ? '<div class="note">Could not load: ' + esc(IN.err) + '</div><div class="inbar"><button class="inchip" onclick="IN.err=\'\';render()">Try again</button></div>' : '<div class="note">Loading…</div>');
    }
    var D = IN.d, v = IN.sub === 'int' ? vInt(D) : IN.sub === 'wk' ? vWk(D) : IN.sub === 'res' ? vRes(D) : vOver(D);
    return chips() + weekBar(D) + v + '<div class="note" style="margin-top:6px">Roster refreshed ' + esc(D.upd || '—') + '. Tap ↻ Refresh to pull new applications.</div>';
  };

  window.inEdit = function (id, f) {
    var x = (IN.d.interns || []).filter(function (i) { return i.id === id; })[0]; if (!x) return;
    var q = { paid: ['Paid listings for ' + x.n + ' (whole number; ₹99 voucher each)', x.paid || ''],
      status: ['Status for ' + x.n + ': Active, Withdrawn, Completed, Not started or On hold (leave empty for automatic)', /Withdrawn|Completed|Not started|On hold|Active/.test(x.st) && x.st !== 'Active' ? x.st : ''],
      start: ['Start date for ' + x.n + ' (YYYY-MM-DD)', x.start], end: ['End date for ' + x.n + ' (YYYY-MM-DD)', x.end], notes: ['Note for ' + x.n, x.notes] }[f];
    var v = prompt(q[0], q[1]); if (v === null) return;
    call('internSave', { id: id, f: f, v: String(v).trim() }, function (d) { IN.d = d; ldToast('Saved ✓'); render(); }, function (m) { ldToast(m, 1); });
  };
  window.inReviewFor = function (id) { IN.sub = 'wk'; render(); setTimeout(function () { var s = document.getElementById('inr-id'); if (s) { s.value = id; s.scrollIntoView({ block: 'center' }); } }, 50); };
  window.inSaveReview = function (fm) {
    var g = function (n) { return fm.elements[n] ? String(fm.elements[n].value).trim() : ''; };
    var b = fm.querySelector('button'); b.disabled = true; b.textContent = 'Saving…';
    call('internReview', { id: g('id'), d: g('d'), w: g('w'), h: g('h'), s: g('s'), done: g('done'), next: g('next') },
      function (d) { IN.d = d; ldToast('Review saved ✓'); render(); }, function (m) { b.disabled = false; b.textContent = 'Save review'; ldToast(m, 1); });
    return false;
  };

  var _render = render;
  render = function () {
    if (TAB !== 'intern') return _render.apply(this, arguments);
    charts.forEach(function (c) { c.destroy(); }); charts = [];
    document.getElementById('view').innerHTML = vIntern();
  };
  if (D) { try { buildShell(); } catch (e) {} }
})();
