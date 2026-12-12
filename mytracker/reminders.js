/* List My India™ — Founder Tracker add-on: REMINDERS on the Calendar tab (v1, 12 Dec 2026)
 * Loaded by one line before </body> in mytracker/dash.html:  <script src="reminders.js?v=1"></script>   (after cal.js and its add-ons)
 * Adds "＋ Add reminder" beside "＋ Add meeting", a Reminders box (due / overdue with Done · Snooze · WhatsApp me, upcoming, repeating ones)
 * and purple ⏰ chips in the month grid. Talks to the Apps Script file zzzReminders.js (api=remList / remSave / remMark / remStop / remDel).
 * It does not change cal.js: it decorates the Calendar page after cal.js has drawn it. */
(function () {
  if (window.__lmiRem) return;
  if (typeof TABS === 'undefined' || typeof render !== 'function' || typeof LMI_API === 'undefined') return;
  window.__lmiRem = 1;
  var css = document.createElement('style');
  css.textContent =
    '#remBox{background:#fff;border:1px solid var(--line);border-left:5px solid #7C3AED;border-radius:12px;padding:10px 12px;margin:0 0 12px}' +
    '#remBox h4{margin:0 0 6px;font:700 14px Poppins,system-ui,sans-serif;color:#5B21B6;display:flex;gap:8px;align-items:center;flex-wrap:wrap}#remBox h4 .sp{flex:1}' +
    '#remBox .rr{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:6px 0;border-top:1px solid #EEE9FB;font-size:13px}#remBox .rr:first-of-type{border-top:0}' +
    '#remBox .rr.ov{background:#FFF9F9}#remBox .rr b{font-weight:600;cursor:pointer}#remBox .rr small{color:var(--mute)}#remBox .rb{display:flex;gap:5px;flex-wrap:wrap}' +
    '#remBox details{margin-top:6px}#remBox summary{cursor:pointer;font:600 12.5px Poppins,system-ui,sans-serif;color:var(--mute)}' +
    '.cdc .e.cr{background:#7C3AED}' +
    '#remM{position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:10000;display:flex;align-items:center;justify-content:center;padding:14px}' +
    '#remM .rp{background:#fff;border-radius:14px;width:100%;max-width:520px;max-height:92vh;overflow:auto;padding:14px 16px;box-sizing:border-box}' +
    '#remM .rh{display:flex;justify-content:space-between;align-items:center;margin:0 0 10px;font:700 16px Poppins,system-ui,sans-serif}#remM .rh button{border:0;background:none;font-size:18px;cursor:pointer}' +
    '#remM .hint{font-size:12px;color:var(--mute);margin:2px 0 0}#remM .lact{display:flex;gap:8px;justify-content:flex-end;margin-top:12px;flex-wrap:wrap}' +
    '@media(max-width:600px){#remM{align-items:flex-end;padding:0}#remM .rp{border-radius:14px 14px 0 0}}';
  document.head.appendChild(css);

  var RD = null, LOADING = false, AT = 0, REG = {}, MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DNS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], OBS = null, OBSV = null;
  function today() { try { return new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' }).slice(0, 10); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  function pdt(iso) { var p = iso.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
  function ymd(d) { return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2); }
  function add(iso, n) { return ymd(new Date(pdt(iso).getTime() + n * 864e5)); }
  function dlab(iso) { var d = pdt(iso); return DNS[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + MON[d.getUTCMonth()]; }
  function t12(t) { if (!t) return ''; var h = +t.slice(0, 2); return ((h + 11) % 12 + 1) + ':' + t.slice(3, 5) + ' ' + (h >= 12 ? 'PM' : 'AM'); }
  function q(s) { return esc(String(s == null ? '' : s)).replace(/"/g, '&quot;'); }
  function msg(e) { return String(e && e.message || 'Network problem — please try again'); }
  function api(name, d) {
    return fetch(LMI_API + '?api=' + name + '&tok=' + encodeURIComponent(TOK) + '&d=' + encodeURIComponent(JSON.stringify(d)), { credentials: 'omit', redirect: 'follow' })
      .then(function (r) { return r.json(); }).then(function (o) { if (!o.ok) throw new Error(o.error); return JSON.parse(o.r); });
  }
  var REP = { none: 'One time', weekly: 'Every week', monthly: 'Every month', yearly: 'Every year' };
  function when(x) { return dlab(x.date) + (x.time ? ' · ' + t12(x.time) : ' · all day'); }

  function load(force) {
    if (LOADING) return; if (!force && RD && Date.now() - AT < 60000) return; LOADING = true;
    var t = today();
    api('remList', { from: add(t, -1), to: add(t, 70) }).then(function (o) { RD = o; AT = Date.now(); LOADING = false; decorate(true); })
      .catch(function (e) { LOADING = false; RD = { items: [], rules: [], err: msg(e) }; AT = Date.now(); decorate(true); });
  }

  // ── the box + button + chips, added after cal.js has drawn the page
  function decorate(force) {
    if (typeof TAB === 'undefined' || TAB !== 'cal') return;
    var v = document.getElementById('view'); if (!v) return;
    if (!RD) load(); else if (Date.now() - AT > 60000 && !LOADING) load();
    if (!force && v.querySelector('#remBox')) return;
    if (!v.querySelector('.cbar') && !v.querySelector('.cmo,.cwk,.cday,.card')) return;     // cal.js has not drawn yet
    ['#remBox', '#remAddBtn'].forEach(function (s) { var o = v.querySelector(s); if (o) o.parentNode.removeChild(o); });
    Array.prototype.forEach.call(v.querySelectorAll('.cr'), function (o) { o.parentNode.removeChild(o); });
    REG = {};
    // 1) button beside "Add meeting"
    var btns = Array.prototype.slice.call(v.querySelectorAll('button')), am = null;
    btns.forEach(function (b) { if (!am && /add meeting/i.test(b.textContent)) am = b; });
    var ab = document.createElement('button'); ab.id = 'remAddBtn'; ab.className = 'cbtn pr'; ab.style.background = '#7C3AED'; ab.style.borderColor = '#7C3AED'; ab.textContent = '＋ Add reminder'; ab.onclick = function () { remForm(); };
    if (am && am.parentNode) am.parentNode.insertBefore(ab, am.nextSibling); else v.insertBefore(ab, v.firstChild);
    // 2) the box, above the calendar grid / agenda
    var anchor = v.querySelector('.cmo,.cwk,.cday'), box = document.createElement('div'); box.id = 'remBox'; box.innerHTML = boxHtml();
    if (anchor && anchor.parentNode === v) v.insertBefore(box, anchor); else v.appendChild(box);
    // 3) chips in the month grid
    if (RD) Array.prototype.forEach.call(v.querySelectorAll('.cdc'), function (c) {
      var m = /calDay\('(\d{4}-\d\d-\d\d)'\)/.exec(c.getAttribute('onclick') || ''); if (!m) return;
      var l = RD.items.filter(function (x) { return x.date === m[1]; }); if (!l.length) return;
      l.slice(0, 2).forEach(function (x) { var s = document.createElement('span'); s.className = 'e cr'; s.innerHTML = '<span>⏰ ' + (x.time ? t12(x.time).replace(':00', '') + ' ' : '') + esc(x.title) + '</span>'; c.appendChild(s); });
      if (l.length > 2) { var mo = document.createElement('div'); mo.className = 'mo'; mo.textContent = '+' + (l.length - 2) + ' ⏰'; c.appendChild(mo); }
    });
    watch();
  }
  function row(x, key, over) {
    REG[key] = x;
    return '<div class="rr' + (over ? ' ov' : '') + '"><span><b onclick="remEdit(\'' + x.rid + '\')">' + esc(x.title) + '</b> <small>' + (over ? '⚠ ' : '') + esc(when(x)) + (x.repeat !== 'none' ? ' · 🔁 ' + esc(REP[x.repeat]) : '') + (x.google ? ' · Google' : '') + '</small></span>' +
      '<span class="rb"><button class="cbtn pr" onclick="remDone(\'' + key + '\')">✓ Done</button><button class="cbtn" onclick="remSnz(\'' + key + '\')">Snooze</button><button class="cbtn wa" onclick="remWa(\'' + key + '\')" title="Send to your WhatsApp">📲</button></span></div>';
  }
  function boxHtml() {
    if (!RD) return '<h4>⏰ Reminders</h4><div class="note">Loading reminders…</div>';
    var td = today(), due = RD.items.filter(function (x) { return x.over || (x.date === td && !x.time); }), up = RD.items.filter(function (x) { return due.indexOf(x) < 0 && x.date <= add(td, 35); }), n = 0, h = '';
    h += '<h4>⏰ Reminders' + (due.length ? ' — ' + due.length + ' due' : '') + '<span class="sp"></span>' + (due.length ? '<button class="cbtn wa" onclick="remWaAll()">📲 WhatsApp me the list</button>' : '') + '</h4>';
    if (RD.err) h += '<div class="cwarn">' + esc(RD.err) + (/unknown|api/i.test(RD.err) ? ' — the reminders add-on is probably not installed on the server yet (run install-reminders.sh).' : '') + '</div>';
    if (due.length) h += due.map(function (x) { return row(x, 'a' + (n++), x.over); }).join('');
    else if (!RD.err) h += '<div class="note" style="margin:2px 0 6px">Nothing due right now.</div>';
    h += '<details' + (due.length ? '' : ' open') + '><summary>Coming up in the next 5 weeks (' + up.length + ')</summary>' + (up.length ? up.slice(0, 40).map(function (x) { return row(x, 'a' + (n++), false); }).join('') : '<div class="note">No upcoming reminders. Tap “＋ Add reminder”.</div>') + '</details>';
    var rep = RD.rules.filter(function (r) { return r.repeat !== 'none'; });
    if (rep.length) h += '<details><summary>Repeating reminders (' + rep.length + ')</summary>' + rep.map(function (r) {
      return '<div class="rr"><span><b onclick="remEdit(\'' + r.id + '\')">' + esc(r.title) + '</b> <small>' + esc(REP[r.repeat]) + ' · from ' + esc(dlab(r.date)) + (r.time ? ' ' + esc(t12(r.time)) : '') + (r.until ? ' · until ' + esc(dlab(r.until)) : ' · never ends') + (r.google ? ' · in Google' : '') + '</small></span>' +
        '<span class="rb"><button class="cbtn" onclick="remEdit(\'' + r.id + '\')">Edit</button><button class="cbtn" style="color:var(--bad)" onclick="remStop(\'' + r.id + '\')">Stop repeating</button></span></div>';
    }).join('') + '</details>';
    return h;
  }
  // redraw when cal.js repaints the page (it replaces the page contents after loading)
  function watch() {
    var v = document.getElementById('view'); if (!v || OBSV === v) return;
    if (OBS) OBS.disconnect(); OBSV = v;
    if (typeof MutationObserver === 'undefined') return;
    var pend = 0;
    OBS = new MutationObserver(function () { if (pend) return; pend = 1; requestAnimationFrame(function () { pend = 0; if (typeof TAB !== 'undefined' && TAB === 'cal' && !v.querySelector('#remBox')) decorate(false); }); });
    OBS.observe(v, { childList: true });
  }
  var _render = render;
  render = function () { var r = _render.apply(this, arguments); OBSV = null; if (typeof TAB !== 'undefined' && TAB === 'cal') { setTimeout(function () { decorate(false); }, 0); } return r; };
  if (typeof TAB !== 'undefined' && TAB === 'cal') setTimeout(function () { decorate(false); }, 300);

  // ── small modal
  function modal(title, body) {
    var m = document.getElementById('remM'); if (m) m.parentNode.removeChild(m);
    m = document.createElement('div'); m.id = 'remM'; m.innerHTML = '<div class="rp"><div class="rh"><span>' + esc(title) + '</span><button onclick="remClose()" aria-label="Close">✕</button></div>' + body + '</div>';
    m.onclick = function (e) { if (e.target === m) remClose(); }; document.body.appendChild(m);
  }
  window.remClose = function () { var m = document.getElementById('remM'); if (m) m.parentNode.removeChild(m); };
  function val(id) { return (document.getElementById(id).value || '').trim(); }

  // ── add / edit
  window.remForm = function (rule) {
    var r = rule || { title: '', date: today(), time: '', repeat: 'none', until: '', notes: '', lead: '', google: false },
      leads = (typeof D !== 'undefined' && D && D.leads ? D.leads.rows : []).slice().sort(function (a, b) { return ldv(a, 'Name').localeCompare(ldv(b, 'Name')); });
    modal(r.id ? 'Edit reminder' : 'Add reminder', '<div class="cfrm"><label class="full"><span>Remind me to…</span><input id="rf_t" value="' + q(r.title) + '" placeholder="e.g. Pay GST · call Rohit · renew domain"></label>' +
      '<label><span>Date</span><input type="date" id="rf_d" value="' + q(r.date) + '" onchange="remHint()"></label><label><span>Time (optional)</span><input type="time" id="rf_tm" value="' + q(r.time) + '"></label>' +
      '<label><span>Repeat</span><select id="rf_r" onchange="remHint()">' + Object.keys(REP).map(function (k) { return '<option value="' + k + '"' + (r.repeat === k ? ' selected' : '') + '>' + REP[k] + '</option>'; }).join('') + '</select></label>' +
      '<label id="rf_uw"><span>Stop repeating after (optional)</span><input type="date" id="rf_u" value="' + q(r.until) + '"></label>' +
      '<div class="hint full" id="rf_h" style="grid-column:1/-1"></div>' +
      '<label class="full"><span>Notes (optional)</span><textarea id="rf_n" rows="2">' + esc(r.notes || '') + '</textarea></label>' +
      '<label class="full"><span>Link to lead (optional)</span><select id="rf_l"><option value="">— none —</option>' + leads.map(function (x) { return '<option value="' + x[0] + '"' + (String(r.lead) === String(x[0]) ? ' selected' : '') + '>' + esc(ldv(x, 'Name')) + (ldv(x, 'Stage') ? ' · ' + esc(ldv(x, 'Stage')) : '') + '</option>'; }).join('') + '</select></label>' +
      '<label class="full"><span>Save in</span><select id="rf_g"><option value="0"' + (r.google ? '' : ' selected') + '>This tracker only (short term)</option><option value="1"' + (r.google ? ' selected' : '') + '>Tracker + my Google Calendar (same calendar as meetings, phone pop-up alert)</option></select></label></div>' +
      '<div class="lact">' + (r.id ? '<button class="cbtn" style="color:var(--bad);margin-right:auto" onclick="remDelGo(\'' + r.id + '\')">🗑 Delete</button>' : '') + '<button class="cbtn" onclick="remClose()">Cancel</button><button class="cbtn pr" id="rf_sv" onclick="remSaveGo(\'' + (r.id || '') + '\')">Save reminder</button></div>');
    remHint();
  };
  window.remHint = function () {
    var r = val('rf_r'), d = val('rf_d'), h = document.getElementById('rf_h'); document.getElementById('rf_uw').style.display = r === 'none' ? 'none' : '';
    if (!d || r === 'none') { h.textContent = r === 'none' ? 'Rings once. Leave the time empty for an all-day reminder (e-mail at 8 AM).' : ''; return; }
    var x = pdt(d); h.textContent = r === 'weekly' ? 'Repeats every ' + ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][x.getUTCDay()] + ', and never ends unless you stop it.' :
      r === 'monthly' ? 'Repeats on day ' + x.getUTCDate() + ' of every month (last day when the month is shorter), and never ends unless you stop it.' : 'Repeats every year on ' + x.getUTCDate() + ' ' + MON[x.getUTCMonth()] + ', and never ends unless you stop it.';
  };
  window.remSaveGo = function (id) {
    var b = document.getElementById('rf_sv'), p = { id: id || '', title: val('rf_t'), date: val('rf_d'), time: val('rf_tm'), repeat: val('rf_r'), until: val('rf_u'), notes: val('rf_n'), leadRow: val('rf_l'), google: val('rf_g') === '1' };
    if (!p.title) { ldToast('Please type what to remind you about', 1); return; } if (!p.date) { ldToast('Pick a date', 1); return; }
    b.disabled = true; b.textContent = 'Saving…';
    api('remSave', p).then(function (o) { remClose(); load(true); ldToast(o.gerr ? 'Saved in the tracker — but ' + o.gerr : (p.google ? 'Reminder saved in the tracker and Google Calendar ✓' : 'Reminder saved ✓'), o.gerr ? 1 : 0); })
      .catch(function (e) { b.disabled = false; b.textContent = 'Save reminder'; ldToast(msg(e), 1); });
  };
  window.remEdit = function (id) { var r = RD && RD.rules.filter(function (x) { return x.id === id; })[0]; if (r) remForm(r); };
  window.remDelGo = function (id) {
    if (!confirm('Delete this reminder' + ' (and its Google Calendar entry, if any)?')) return;
    api('remDel', { id: id }).then(function () { remClose(); load(true); ldToast('Deleted ✓'); }).catch(function (e) { ldToast(msg(e), 1); });
  };
  window.remStop = function (id) {
    if (!confirm('Stop this repeating reminder? Past ones stay in Google Calendar; no new ones will appear.')) return;
    api('remStop', { id: id }).then(function () { load(true); ldToast('Stopped ✓'); }).catch(function (e) { ldToast(msg(e), 1); });
  };

  // ── done · snooze · WhatsApp
  window.remDone = function (key) {
    var x = REG[key]; if (!x) return;
    api('remMark', { id: x.rid, occ: x.occ, act: 'done' }).then(function () { load(true); ldToast(x.repeat !== 'none' ? 'Done ✓ — the next one stays scheduled' : 'Done ✓'); }).catch(function (e) { ldToast(msg(e), 1); });
  };
  window.remSnz = function (key) {
    var x = REG[key]; if (!x) return; var t = today();
    modal('Snooze — ' + x.title, '<div class="cfrm"><label><span>New date</span><input type="date" id="rz_d" value="' + add(t, 1) + '"></label><label><span>Time (optional)</span><input type="time" id="rz_t" value="' + q(x.time) + '"></label></div>' +
      '<div class="cbar" style="margin-top:10px"><button class="cbtn" onclick="document.getElementById(\'rz_d\').value=\'' + t + '\'">Today</button><button class="cbtn" onclick="document.getElementById(\'rz_d\').value=\'' + add(t, 1) + '\'">Tomorrow</button><button class="cbtn" onclick="document.getElementById(\'rz_d\').value=\'' + add(t, 7) + '\'">Next week</button></div>' +
      '<div class="lact"><button class="cbtn" onclick="remClose()">Cancel</button><button class="cbtn pr" id="rz_sv" onclick="remSnzGo(\'' + key + '\')">Snooze</button></div>');
  };
  window.remSnzGo = function (key) {
    var x = REG[key], d = val('rz_d'), b = document.getElementById('rz_sv'); if (!x || !d) { ldToast('Pick a date', 1); return; } b.disabled = true; b.textContent = 'Saving…';
    api('remMark', { id: x.rid, occ: x.occ, act: 'snooze', to: d, time: val('rz_t') }).then(function () { remClose(); load(true); ldToast('Snoozed to ' + dlab(d) + ' ✓'); }).catch(function (e) { b.disabled = false; b.textContent = 'Snooze'; ldToast(msg(e), 1); });
  };
  function waLine(x) { return '⏰ ' + x.title + ' — ' + when(x) + (x.notes ? '\n' + x.notes : ''); }
  window.remWa = function (key) { var x = REG[key]; if (x) window.open('https://wa.me/?text=' + encodeURIComponent('*Reminder*\n' + waLine(x)), '_blank', 'noopener'); };
  window.remWaAll = function () {
    var td = today(), l = RD ? RD.items.filter(function (x) { return x.over || x.date === td; }) : []; if (!l.length) return;
    window.open('https://wa.me/?text=' + encodeURIComponent('*Reminders — ' + dlab(td) + '*\n\n' + l.map(waLine).join('\n\n')), '_blank', 'noopener');
  };
})();
