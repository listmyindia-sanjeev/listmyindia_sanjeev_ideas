/* List My India™ — Founder Tracker add-on: IT FOLLOW-UP tab (v1, 22 Dec 2026)
 * Loaded by one line before </body> in mytracker/dash.html:  <script src="ittasks.js?v=1"></script>
 * Data = api=itTasks (zzzItTasks.js → sheet tab IT_Followup_Tracker). Status and notes can be changed here or in the Sheet.
 */
(function () {
  if (typeof TABS === 'undefined' || typeof render !== 'function') return;
  if (!TABS.some(function (t) { return t[0] === 'it'; })) TABS.push(['it', 'IT Tasks']);
  ICON.it = '<path d="M4 5h16v11H4z"/><path d="M8 20h8M12 16v4"/><path d="M8 10l2 2 4-4"/>';

  var css = document.createElement('style');
  css.textContent =
    '.itbar{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}.itbtn{border:1px solid var(--line);background:#fff;border-radius:18px;padding:7px 14px;font:600 12.5px Poppins,system-ui,sans-serif;cursor:pointer;color:var(--ink)}' +
    '.itbtn:hover,.itbtn.on{border-color:var(--blue);color:var(--blue)}.itbtn:disabled{opacity:.55;cursor:default}' +
    '.itl{display:flex;flex-direction:column;gap:8px}.itr{border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:#fff}' +
    '.itr.od{border-color:#F2B8B5;background:#FFF7F6}.itr.dn{opacity:.65}' +
    '.ith{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:12px;color:var(--mute);margin-bottom:4px}' +
    '.itt{font-size:13.5px;color:var(--ink);font-weight:600;line-height:1.45}.itn{font-size:12.5px;color:var(--mute);margin-top:4px;white-space:pre-wrap}' +
    '.itp{border-radius:10px;padding:1px 8px;font-weight:700;font-size:11px}.itp.High{background:#FDE7E5;color:#B3261E}.itp.Medium{background:#FFF1D6;color:#8A5A00}.itp.Low{background:#E8F1FD;color:#0046BF}' +
    '.its{border:1px solid var(--line);border-radius:8px;padding:3px 6px;font:600 12px Poppins,system-ui,sans-serif;background:#fff;color:var(--ink)}' +
    '.ited{color:var(--blue);cursor:pointer;text-decoration:underline dotted;font-size:12px}';
  document.head.appendChild(css);

  window.ITT = { d: null, busy: false, err: '', f: 'open' };
  function call(api, d, ok, bad) {
    var url = LMI_API + '?api=' + api + '&tok=' + encodeURIComponent(TOK) + (d ? '&d=' + encodeURIComponent(JSON.stringify(d)) : '');
    fetch(url, { credentials: 'omit', redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .then(function (o) { if (!o.ok) throw new Error(o.error); ok(JSON.parse(o.r)); })
      .catch(function (e) { bad(String((e && e.message) || 'Network problem — please try again')); });
  }
  function load(btn) {
    if (ITT.busy) return; ITT.busy = true; if (btn) { btn.disabled = true; btn.textContent = 'Refreshing…'; }
    call('itTasks', null, function (x) { ITT.d = x; ITT.err = ''; ITT.busy = false; if (TAB === 'it') render(); if (btn) ldToast('IT tasks updated ✓'); },
      function (m) { ITT.busy = false; ITT.err = m; if (TAB === 'it') render(); if (btn) ldToast(m, 1); });
  }
  window.itRefresh = function (b) { load(b); };
  window.itFilter = function (f) { ITT.f = f; render(); };
  var ORDER = { 'Blocked': 0, 'Pending': 1, 'Invited': 2, 'In progress': 3, 'Done': 9 };

  window.vIt = function () {
    if (!ITT.d) {
      if (!ITT.busy) setTimeout(function () { load(); }, 0);
      return card('IT follow-up', ITT.err ? '<div class="note">Could not load: ' + esc(ITT.err) + '</div><div class="itbar"><button class="itbtn" onclick="ITT.err=\'\';render()">Try again</button></div>' : '<div class="note">Loading…</div>');
    }
    var R = ITT.d.rows || [], S = ITT.d.statuses || [];
    var cnt = function (fn) { return R.filter(fn).length; };
    var open = cnt(function (r) { return r.status !== 'Done'; }), od = cnt(function (r) { return r.overdue; }),
      prog = cnt(function (r) { return r.status === 'In progress'; }), done = cnt(function (r) { return r.status === 'Done'; }),
      blk = cnt(function (r) { return r.status === 'Blocked'; });
    var h = '<div class="grid">' +
      tile('Open with IT', num(open), num(blk) + ' blocked · ' + num(prog) + ' in progress', '', 'hero') +
      tile('Overdue', num(od), od ? 'past the due date and not done' : 'nothing overdue 👍', '') +
      tile('Done', num(done) + ' / ' + num(R.length), 'tasks closed', '', '', R.length ? done / R.length : null) +
      '</div>';
    var F = [['open', 'Open (' + open + ')'], ['overdue', 'Overdue (' + od + ')'], ['done', 'Done (' + done + ')'], ['all', 'All (' + R.length + ')']];
    h += '<div class="itbar">' + F.map(function (f) { return '<button class="itbtn' + (ITT.f === f[0] ? ' on' : '') + '" onclick="itFilter(\'' + f[0] + '\')">' + f[1] + '</button>'; }).join('') +
      '<button class="itbtn" onclick="itRefresh(this)">↻ Refresh</button></div>';
    var L = R.filter(function (r) {
      return ITT.f === 'all' || (ITT.f === 'open' && r.status !== 'Done') || (ITT.f === 'done' && r.status === 'Done') || (ITT.f === 'overdue' && r.overdue);
    }).sort(function (a, b) { return (a.overdue ? -1 : 0) - (b.overdue ? -1 : 0) || (ORDER[a.status] || 5) - (ORDER[b.status] || 5) || (a.due || '9').localeCompare(b.due || '9'); });
    var by = {}; L.forEach(function (r) { (by[r.topic || 'Other'] = by[r.topic || 'Other'] || []).push(r); });
    var body = Object.keys(by).map(function (t) {
      return '<div style="font-weight:700;color:var(--navy);margin:10px 0 2px">' + esc(t) + '</div><div class="itl">' + by[t].map(function (r) {
        var sel = '<select class="its" onchange="itSet(' + r.row + ',this.value)">' + S.map(function (s) { return '<option' + (s === r.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>';
        return '<div class="itr' + (r.overdue ? ' od' : '') + (r.status === 'Done' ? ' dn' : '') + '"><div class="ith">#' + esc(r.no) + (r.pri ? ' <span class="itp ' + esc(r.pri) + '">' + esc(r.pri) + '</span>' : '') +
          (r.due ? ' · due ' + dt(r.due, 1) + (r.overdue ? ' <b style="color:var(--bad)">overdue</b>' : '') : '') + (r.req ? ' · asked ' + dt(r.req, 1) : '') +
          ' <span style="margin-left:auto">' + sel + '</span></div><div class="itt">' + esc(r.task) + '</div>' +
          (r.notes ? '<div class="itn">' + esc(r.notes) + '</div>' : '') +
          '<a class="ited" onclick="itNote(' + r.row + ')">' + (r.notes ? '✏️ edit note' : '+ note') + '</a></div>';
      }).join('') + '</div>';
    }).join('');
    h += card('IT follow-up · ' + (ITT.f === 'all' ? 'all tasks' : ITT.f), body || '<div class="note">Nothing here.</div>',
      'Sheet tab <b>IT_Followup_Tracker</b> (orange) in the Founder Tracker. Change the status here or in the Sheet; Claude adds new IT requests there.');
    return h;
  };
  window.itSet = function (row, status) {
    call('itTaskSave', { row: row, status: status }, function (x) { ITT.d = x; ldToast('Status saved ✓'); render(); }, function (m) { ldToast(m, 1); render(); });
  };
  window.itNote = function (row) {
    var r = (ITT.d.rows || []).filter(function (x) { return x.row === row; })[0]; if (!r) return;
    var v = prompt('Note for: ' + r.task.slice(0, 80), r.notes || ''); if (v === null) return;
    call('itTaskSave', { row: row, notes: String(v).trim() }, function (x) { ITT.d = x; ldToast('Saved ✓'); render(); }, function (m) { ldToast(m, 1); });
  };

  var _render = render;
  render = function () {
    if (TAB !== 'it') return _render.apply(this, arguments);
    charts.forEach(function (c) { c.destroy(); }); charts = [];
    document.getElementById('view').innerHTML = vIt();
  };
  if (D) { try { buildShell(); } catch (e) {} }
})();
