/* List My India™ — Founder Tracker add-on: CALENDAR (v1, 2 Dec 2026)
 * Loaded by one line before </body> in mytracker/dash.html:  <script src="cal.js?v=1"></script>
 * Layers: Google Calendar (smile.sanjeev@gmail.com) · Zoho Bookings · tracker-only meetings (Apps Script Calendar.gs → api=calData)
 *         + lead follow-ups read from D.leads (Next follow-up) — Done / Reschedule write back through the existing leadSave / leadUp APIs.
 * Needs: Calendar.gs deployed, plus the Leads add-ons already installed (leadupd.js) for dated updates.
 */
(function () {
  if (typeof TABS === 'undefined' || typeof render !== 'function') return;
  if (!TABS.some(function (t) { return t[0] === 'cal'; })) {
    var at = -1; TABS.forEach(function (t, i) { if (t[0] === 'leads') at = i; });
    TABS.splice(at >= 0 ? at + 1 : TABS.length, 0, ['cal', 'Calendar']);
  }
  if (typeof ICON !== 'undefined') ICON.cal = '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/><circle cx="12" cy="15" r="2"/>';

  var css = document.createElement('style');
  css.textContent =
    '.cbar{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 10px}.cbar .sp{flex:1}' +
    '.cbtn{border:1px solid var(--line);background:#fff;color:var(--navy);border-radius:999px;padding:7px 13px;font:600 13px Poppins,system-ui,sans-serif;cursor:pointer;white-space:nowrap}' +
    '.cbtn.on{background:var(--navy);color:#fff;border-color:var(--navy)}.cbtn.pr{background:var(--blue);color:#fff;border-color:var(--blue)}.cbtn.wa{background:#25D366;color:#fff;border-color:#25D366}.cbtn:disabled{opacity:.5}' +
    '.cttl{font:700 16px Poppins,system-ui,sans-serif;color:var(--navy);margin:0 6px;min-width:150px;text-align:center}' +
    '.clay{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}.clay button{border:1px solid var(--line);background:#fff;border-radius:999px;padding:5px 11px;font:600 12.5px Poppins,system-ui,sans-serif;color:var(--mute);cursor:pointer}' +
    '.clay button.on{color:#fff;border-color:transparent}.clay button i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px}' +
    '.cwarn{background:#FFF8E1;border:1px solid #F2A900;border-radius:10px;padding:8px 12px;margin:0 0 10px;font-size:12.5px;color:#5A3D00}' +
    '.cover{background:#FFF5F5;border:1px solid #F3C1C1;border-radius:12px;padding:10px 12px;margin:0 0 12px}.cover h4{margin:0 0 6px;font:700 14px Poppins,system-ui,sans-serif;color:var(--bad)}' +
    '.cfu{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:6px 0;border-top:1px solid #F7DADA;font-size:13px}.cfu:first-of-type{border-top:0}.cfu b{font-weight:600}.cfu small{color:var(--mute)}' +
    '.cday{font:700 13px Poppins,system-ui,sans-serif;color:var(--navy);margin:14px 0 6px}.cday span{font-weight:500;color:var(--mute);font-size:12px;margin-left:6px}.cday.td{color:var(--blue)}' +
    '.cit{display:flex;gap:10px;background:#fff;border:1px solid var(--line);border-left-width:5px;border-radius:10px;padding:8px 12px;margin:0 0 6px;cursor:pointer}.cit:hover{border-color:var(--blue)}' +
    '.cit .t{flex:0 0 66px;font:600 12.5px Poppins,system-ui,sans-serif;color:var(--mute)}.cit .m{flex:1;min-width:0;font-size:13.5px;overflow-wrap:anywhere}.cit .m b{font-weight:600}.cit .m small{display:block;color:var(--mute);font-size:12px}' +
    '.cg{border-left-color:#0046BF}.cz{border-left-color:#0E8A4B}.cf{border-left-color:#D35400}.cf.ov{border-left-color:#C62828;background:#FFF9F9}.ct{border-left-color:#5B6478}' +
    '.cmo{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}.cmh{font:600 11px Poppins,system-ui,sans-serif;color:var(--mute);text-align:center;text-transform:uppercase;padding:2px 0}' +
    '.cdc{min-height:74px;background:#fff;border:1px solid var(--line);border-radius:8px;padding:3px 4px;cursor:pointer;overflow:hidden}.cdc:hover{border-color:var(--blue)}.cdc.off{background:#F7F8FB;opacity:.65}.cdc.td{box-shadow:0 0 0 2px #F2A900}.cdc.sel{border-color:var(--blue)}' +
    '.cdc .n{font:700 12px Poppins,system-ui,sans-serif;color:var(--navy)}.cdc .e{display:block;font-size:10.5px;line-height:1.35;border-radius:4px;padding:0 4px;margin-top:2px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.cdc .e.cg{background:#0046BF}.cdc .e.cz{background:#0E8A4B}.cdc .e.cf{background:#D35400}.cdc .e.cf.ov{background:#C62828}.cdc .e.ct{background:#5B6478}.cdc .mo{font-size:10.5px;color:var(--mute)}' +
    '@media(max-width:759px){.cdc{min-height:54px}.cdc .e{font-size:9.5px}.cdc .e span{display:none}.cdc .e{height:6px;padding:0}}' +
    '.cwk{display:grid;grid-template-columns:1fr;gap:8px}@media(min-width:900px){.cwk{grid-template-columns:repeat(7,minmax(0,1fr))}}' +
    '.cwk .cd{background:#fff;border:1px solid var(--line);border-radius:10px;padding:6px 8px}.cwk .cd.td{box-shadow:0 0 0 2px #F2A900}.cwk .cd h5{margin:0 0 4px;font:700 12px Poppins,system-ui,sans-serif;color:var(--navy)}' +
    '.cwk .cit{padding:5px 8px;margin:0 0 4px}.cwk .cit .t{flex-basis:auto}' +
    '.cdr h3{margin:0 0 2px;font:700 16px Poppins,system-ui,sans-serif}.cdr .sub{font-size:12px;color:var(--mute);margin:0 0 10px}' +
    '.cdd{border:1px solid var(--line);border-left-width:5px;border-radius:10px;padding:10px 12px;margin:0 0 8px;background:#fff}.cdd .h{font:600 14px Poppins,system-ui,sans-serif}.cdd .s{font-size:12.5px;color:var(--mute);margin-top:3px;line-height:1.5;overflow-wrap:anywhere}.cdd .b{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}' +
    '.cslots{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.cslots button{border:1px solid #BFE3C9;background:#F1FAF3;color:#1B7F3B;border-radius:8px;padding:5px 10px;font:600 12.5px Poppins,system-ui,sans-serif;cursor:pointer}' +
    '.cfrm{display:grid;grid-template-columns:1fr 1fr;gap:10px}.cfrm label{display:flex;flex-direction:column;gap:4px;min-width:0}.cfrm label.full{grid-column:1/-1}.cfrm span{font-size:11.5px;font-weight:600;color:var(--mute);text-transform:uppercase;letter-spacing:.03em}' +
    '.cfrm input,.cfrm select,.cfrm textarea{width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:10px;padding:10px;font:14px Poppins,system-ui,sans-serif;background:#fff;color:var(--ink)}.cfrm label.chk{flex-direction:row;align-items:center;gap:8px}.cfrm label.chk input{width:auto}.cfrm label.chk span{text-transform:none;letter-spacing:0;font-size:13px;color:var(--ink)}';
  document.head.appendChild(css);

  var SRC = { g: ['Google', '#0046BF', 'cg'], z: ['Zoho Bookings', '#0E8A4B', 'cz'], f: ['Lead follow-ups', '#D35400', 'cf'], t: ['Tracker-only', '#5B6478', 'ct'] };
  var LAY = { g: 1, z: 1, f: 1, t: 1 };
  var V = window.innerWidth < 760 ? 'agenda' : 'month', ANCH = '', CD = null, KEY = '', BUSY = false, REG = {}, DREG = {}, DAYSEL = '';
  function get(k) { return DREG[k] || REG[k]; }
  var DNS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MNL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function today() { try { return new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' }).slice(0, 10); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  function nowT() { try { return new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' }).slice(11, 16); } catch (e) { return '10:00'; } }
  function pdt(iso) { var p = iso.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
  function ymd(d) { return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2); }
  function add(iso, n) { return ymd(new Date(pdt(iso).getTime() + n * 864e5)); }
  function wkStart(iso) { var d = pdt(iso), w = (d.getUTCDay() + 6) % 7; return add(iso, -w); }          // Monday
  function dlab(iso) { var d = pdt(iso); return DNS[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + MN[d.getUTCMonth()]; }
  function t12(t) { if (!t) return ''; var h = +t.slice(0, 2); return ((h + 11) % 12 + 1) + ':' + t.slice(3, 5) + ' ' + (h >= 12 ? 'PM' : 'AM'); }
  function nextSlot() { var n = nowT(), h = +n.slice(0, 2), m = +n.slice(3); if (m < 30) return ('0' + h).slice(-2) + ':30'; return h >= 23 ? '23:30' : ('0' + (h + 1)).slice(-2) + ':00'; }
  function addMin(t, m) { var x = Math.min(1439, +t.slice(0, 2) * 60 + +t.slice(3, 5) + m); return ('0' + Math.floor(x / 60)).slice(-2) + ':' + ('0' + (x % 60)).slice(-2); }
  function api(name, d) {
    return fetch(LMI_API + '?api=' + name + '&tok=' + encodeURIComponent(TOK) + '&d=' + encodeURIComponent(JSON.stringify(d)), { credentials: 'omit', redirect: 'follow' })
      .then(function (r) { return r.json(); }).then(function (o) { if (!o.ok) throw new Error(o.error); return JSON.parse(o.r); });
  }
  function msg(e) { return String(e && e.message || 'Network problem — please try again'); }

  // ── data
  function range() {
    var a = ANCH || today();
    if (V === 'agenda') return [add(today(), -1), add(today(), 35)];
    if (V === 'week') { var w = wkStart(a); return [w, add(w, 6)]; }
    var s = wkStart(a.slice(0, 8) + '01'); return [s, add(s, 41)];
  }
  function load(force) {
    var r = range(), k = r[0] + '|' + r[1]; if (!force && KEY === k && CD) return; if (BUSY) return; KEY = k; BUSY = true;
    api('calData', { from: r[0], to: r[1] }).then(function (o) { CD = o; BUSY = false; paint(); })
      .catch(function (e) { BUSY = false; CD = { ev: [], conn: {}, err: { app: msg(e) } }; paint(); });
  }
  function leadWa(row) { var w = (D.leadsWa || {})[row] || {}; return String(w.w || w.m || ''); }
  function fus() {
    var out = [], td = today(); if (!D.leads) return out;
    D.leads.rows.forEach(function (r) {
      var f = ldv(r, 'Next follow-up'), st = ldv(r, 'Stage'); if (!f || /^(converted|not interested)$/i.test(st)) return;
      var ups = (D.leadUps || {})[r[0]] || [], lu = ups.length ? ups[ups.length - 1].x : ldv(r, 'Latest Update');
      out.push({ src: 'f', id: 'f' + r[0], title: ldv(r, 'Name'), date: f, st: '', en: '', allDay: true, row: r[0], stage: st, up: lu, over: f < td, mob: leadWa(r[0]) });
    });
    return out;
  }
  function items() {
    var out = [];
    if (CD) CD.ev.forEach(function (e) {
      if (!LAY[e.src]) return;
      out.push({ src: e.src, id: e.id, title: e.title, date: e.start.slice(0, 10), st: e.start.length > 10 ? e.start.slice(11, 16) : '', en: e.end && e.end.length > 10 ? e.end.slice(11, 16) : '', allDay: e.start.length <= 10, e: e });
    });
    if (LAY.f) fus().forEach(function (x) { out.push(x); });
    out.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : (a.st || '') < (b.st || '') ? -1 : (a.st || '') > (b.st || '') ? 1 : 0; });
    return out;
  }
  function onDay(all, d) { return all.filter(function (x) { return x.date === d; }); }

  // ── pieces
  function cls(x) { return SRC[x.src][2] + (x.over ? ' ov' : ''); }
  function itemRow(x, i) {
    REG['i' + i] = x;
    var sub = x.src === 'f' ? (x.stage ? esc(x.stage) : '') + (x.up ? ' · ' + esc(x.up.slice(0, 80)) : '') : (x.e && x.e.guests ? esc(x.e.guests.slice(0, 70)) : '');
    return '<div class="cit ' + cls(x) + '" onclick="calOpen(\'i' + i + '\')"><div class="t">' + (x.allDay ? (x.src === 'f' ? (x.over ? '⚠ overdue' : '⏰') : 'All day') : t12(x.st)) + '</div><div class="m"><b>' + esc(x.title) + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div></div>';
  }
  // ── LMI-STYLE start
  var scss = document.createElement('style');
  scss.textContent = (function () {
    var n = '#0B1F4B', ink = '#0B1530', ln = '#E2E8F0', mu = '#64748B', P = 'Poppins,system-ui,sans-serif';
    var b = function (s) { return '#view ' + s + ',#cld ' + s; };
    return b('.cbtn') + '{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:40px;box-sizing:border-box;padding:8px 14px;border-radius:8px;border:1px solid ' + ln + ';background:#fff;color:' + ink + ';font:600 13px ' + P + ';text-decoration:none;box-shadow:0 1px 2px rgba(11,21,48,.05)}' +
      b('.cbtn:hover') + '{border-color:' + n + '}' + b('.cbtn.pr') + ',' + b('.cbtn.on') + '{background:' + n + ';border-color:' + n + ';color:#fff}' +
      b('.cbtn.wa') + '{background:#fff;border-color:#B7DCC8;color:#0F6B3F}' +
      '#view .ctop{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 12px}' +
      '#view .cseg{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,1fr);background:#fff;border:1px solid ' + ln + ';border-radius:10px;padding:3px}' +
      '#view .cseg button{border:0;background:transparent;border-radius:8px;padding:8px 14px;font:500 13px ' + P + ';color:#475569;cursor:pointer}#view .cseg button.on{background:' + n + ';color:#fff;font-weight:600}' +
      '#view .cnv{grid-column:1/-1;display:grid;grid-template-columns:44px 1fr 44px;align-items:center;gap:8px}#view .cnv .cttl{min-width:0;margin:0;color:' + ink + ';font-size:15px}' +
      '#view .cadd{grid-column:1/-1;display:grid;grid-template-columns:1fr 44px;gap:8px}#view .cadd .cbtn{min-height:44px}#view .cadd .cref{font-size:18px;padding:0}' +
      '@media(min-width:760px){#view .ctop{display:flex;flex-wrap:wrap;align-items:center}#view .cseg{min-width:260px}#view .cnv{display:flex}#view .cnv .cttl{min-width:150px}#view .ctop>.cbtn{order:1}#view .ctop>.cbtn:last-child{order:2;margin-left:auto}#view .cadd{order:3;display:flex}#view .cadd .cbtn{min-height:40px}#view .cadd .cref{width:44px}#view .cadd .pr{order:2;padding:8px 22px}}' +
      '#view .clay{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0 0 12px}@media(min-width:760px){#view .clay{grid-template-columns:repeat(4,1fr)}}' +
      '#view .clay button{display:flex;align-items:center;gap:8px;text-align:left;border:1px solid ' + ln + ';background:#fff;border-radius:8px;padding:8px 10px;font:500 12.5px ' + P + ';color:#334155}' +
      '#view .clay button i{flex:0 0 8px;width:8px;height:8px;margin:0;border-radius:50%;border:2px solid;box-sizing:border-box}#view .clay button b{margin-left:auto;color:' + ink + '}#view .clay button:not(.on){background:#F8FAFC;opacity:.55}' +
      '#view .cover{background:#fff;border:1px solid ' + ln + ';border-left:3px solid #B91C1C;border-radius:8px}#view .cover h4{color:#B91C1C;font-size:13px}#view .cfu{border-top-color:' + ln + '}#view .cfu small{color:' + mu + '}#view .cfu .cbtn{min-height:34px;padding:5px 14px;font-size:12.5px;margin-top:4px}' +
      '#view .cit,#cld .cdd{border-radius:8px;border-color:' + ln + ';border-left-width:3px}#view .cg,#cld .cg{border-left-color:#1D4ED8}#view .cz,#cld .cz{border-left-color:#0F766E}#view .cf,#cld .cf{border-left-color:#B45309}#view .cf.ov,#cld .cf.ov{border-left-color:#B91C1C}#view .ct,#cld .ct{border-left-color:' + mu + '}' +
      '#view .cdc .e.cg{background:#1D4ED8}#view .cdc .e.cz{background:#0F766E}#view .cdc .e.cf{background:#B45309}#view .cdc .e.cf.ov{background:#B91C1C}#view .cdc .e.ct{background:' + mu + '}#view .cdc.td{box-shadow:0 0 0 2px ' + n + '}#view .cday.td{color:#1D4ED8}' +
      b('.cslots button') + '{border:1px solid ' + ln + ';background:#fff;color:' + n + ';border-radius:8px;padding:8px 12px}' +
      '#cld .lact .cbtn{min-height:44px;min-width:110px}#cld .gst>.gn{flex:1 1 100%}#cld .gst>.gm{flex:1 1 150px}#cld .gst>.gp,#cld .gst>.ge{flex:1 1 140px}#cld .gst>.cbtn{width:40px;padding:0}';
  })();
  document.head.appendChild(scss);
  var WAI = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#128C4B" stroke-width="2.2" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.7-5.2A8.5 8.5 0 1 1 21 11.5z"/></svg>';
  function head() {
    var a = ANCH || today(), ttl = V === 'week' ? dlab(wkStart(a)) + ' – ' + dlab(add(wkStart(a), 6)) : MNL[+a.slice(5, 7) - 1] + ' ' + a.slice(0, 4);
    return '<div class="ctop"><div class="cseg">' + [['agenda', 'Agenda'], ['week', 'Week'], ['month', 'Month']].map(function (v) { return '<button class="' + (V === v[0] ? 'on' : '') + '" onclick="calView(\'' + v[0] + '\')">' + v[1] + '</button>'; }).join('') + '</div>' +
      (V === 'agenda' ? '' : '<div class="cnv"><button class="cbtn" onclick="calNav(-1)" aria-label="Previous">‹</button><span class="cttl">' + esc(ttl) + '</span><button class="cbtn" onclick="calNav(1)" aria-label="Next">›</button></div>') +
      '<div class="cadd"><button class="cbtn pr" onclick="calForm()">＋ Add meeting</button><button class="cbtn cref" onclick="calRefresh()" aria-label="Refresh" title="Refresh">↻</button></div>' +
      '<button class="cbtn" onclick="calToday()">Today</button><button class="cbtn" onclick="calWa()" title="Send today\'s agenda on WhatsApp">' + WAI + 'Share agenda</button></div>';
  }
  function layers(all) {
    var cnt = { g: 0, z: 0, f: 0, t: 0, x: 0 }; (CD ? CD.ev : []).forEach(function (e) { cnt[e.src]++; }); cnt.f = fus().length;
    var col = { g: '#1D4ED8', z: '#0F766E', f: '#B45309', t: '#64748B', x: '#9F1239' };
    return '<div class="clay">' + Object.keys(SRC).map(function (k) { return '<button class="' + (LAY[k] ? 'on' : '') + '" aria-pressed="' + (LAY[k] ? 'true' : 'false') + '" onclick="calLay(\'' + k + '\')"><i style="border-color:' + col[k] + ';background:' + (LAY[k] ? col[k] : '#fff') + '"></i><span>' + (k === 'f' ? 'Follow-ups' : SRC[k][0]) + '</span><b>' + cnt[k] + '</b></button>'; }).join('') + '</div>';
  }
  // ── LMI-STYLE end

  function warns() {
    if (!CD) return ''; var h = '', c = CD.conn || {}, er = CD.err || {};
    if (er.app) h += '<div class="cwarn">Could not load the calendar: ' + esc(er.app) + (/unknown|api/i.test(er.app) ? ' — Calendar.gs is probably not installed yet (run install-cal.sh).' : '') + '</div>';
    if (!c.g && !er.app) h += '<div class="cwarn">Google Calendar (smile.sanjeev@gmail.com) is not connected yet — follow the one-time steps at the top of Calendar.gs. New meetings will be saved tracker-only until then.</div>';
    if (!c.z && !er.app) h += '<div class="cwarn">Zoho Bookings (sanjeev@listmyindia.com) is not connected yet — see step B at the top of Calendar.gs.</div>';
    if (er.g) h += '<div class="cwarn">' + esc(er.g) + '</div>'; if (er.z) h += '<div class="cwarn">' + esc(er.z) + '</div>'; if (er.t) h += '<div class="cwarn">' + esc(er.t) + '</div>';
    return h;
  }
  function overdue() {
    var o = fus().filter(function (x) { return x.over; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    if (!LAY.f || !o.length) return '';
    return '<div class="cover"><h4>⚠ ' + o.length + ' follow-up' + (o.length > 1 ? 's' : '') + ' overdue</h4>' + o.slice(0, 5).map(function (x, i) {
      REG['o' + i] = x;
      return '<div class="cfu"><span><b>' + esc(x.title) + '</b> <small>' + esc(x.stage) + ' · due ' + esc(dlab(x.date)) + '</small></span><span><button class="cbtn pr" onclick="calDone(\'o' + i + '\')">✓ Done</button> <button class="cbtn" onclick="calResched(\'o' + i + '\')">Reschedule</button></span></div>';
    }).join('') + (o.length > 5 ? '<div class="cfu"><small>…and ' + (o.length - 5) + ' more — open the day or use the Leads tab</small><button class="cbtn" onclick="calOverAll()">Show all</button></div>' : '') + '</div>';
  }
  function vAgenda(all) {
    var td = today(), end = add(td, 35), list = all.filter(function (x) { return x.date >= td && x.date <= end; }), h = '', cur = '', n = 0;
    if (!list.length) return '<div class="card" style="text-align:center;color:var(--mute)">Nothing scheduled in the next 5 weeks.</div>';
    list.forEach(function (x) { if (x.date !== cur) { cur = x.date; var c = onDay(list, cur).length; h += '<div class="cday' + (cur === td ? ' td' : '') + '">' + dlab(cur) + '<span>' + c + ' item' + (c > 1 ? 's' : '') + (cur === td ? ' · today' : '') + '</span></div>'; } h += itemRow(x, n++); });
    return h;
  }
  function vWeek(all) {
    var w = wkStart(ANCH || today()), td = today(), h = '<div class="cwk">', n = 100;
    for (var i = 0; i < 7; i++) { var d = add(w, i), l = onDay(all, d); h += '<div class="cd' + (d === td ? ' td' : '') + '"><h5>' + dlab(d) + '</h5>' + (l.length ? l.map(function (x) { return itemRow(x, n++); }).join('') : '<div class="note">—</div>') + '</div>'; }
    return h + '</div>';
  }
  function vMonth(all) {
    var a = ANCH || today(), mo = a.slice(0, 7), s = wkStart(mo + '-01'), td = today(), h = '<div class="cmo">';
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach(function (x) { h += '<div class="cmh">' + x + '</div>'; });
    for (var i = 0; i < 42; i++) {
      var d = add(s, i), l = onDay(all, d), off = d.slice(0, 7) !== mo;
      if (i >= 35 && off && i % 7 === 0) break;
      h += '<div class="cdc' + (off ? ' off' : '') + (d === td ? ' td' : '') + (d === DAYSEL ? ' sel' : '') + '" onclick="calDay(\'' + d + '\')"><div class="n">' + (+d.slice(8)) + '</div>' +
        l.slice(0, 3).map(function (x) { return '<span class="e ' + cls(x) + '"><span>' + (x.st ? t12(x.st).replace(':00', '') + ' ' : '') + esc(x.title) + '</span></span>'; }).join('') + (l.length > 3 ? '<div class="mo">+' + (l.length - 3) + ' more</div>' : '') + '</div>';
    }
    return h + '</div>';
  }
  function freeCard() {
    return '<div class="card"><h3>Free slots</h3><div class="sub">Open times within your working hours, outside unavailability, with 15 minutes kept free around every meeting.</div>' +
      '<div class="cfrm"><label><span>Date</span><input type="date" id="cfd" value="' + (DAYSEL || today()) + '"></label><label><span>Length</span><select id="cfl"><option value="30">30 min</option><option value="45">45 min</option><option value="60">1 hour</option><option value="90">1.5 hours</option></select></label></div>' +
      '<div style="margin-top:10px"><button class="cbtn pr" onclick="calFree()">Find free slots</button></div><div id="cfs"></div></div>';
  }
  function html() {
    REG = {}; var all = items(), h = head() + sgBanner() + warns() + layers(all) + (CD ? overdue() : '');
    if (!CD) return h + '<div id="load" style="display:block;padding:40px;text-align:center;color:var(--mute)">Loading calendar…</div>';
    var body = V === 'agenda' ? vAgenda(all) : V === 'week' ? vWeek(all) : vMonth(all);
    return h + body + freeCard() + '<div class="note" style="margin-top:10px">Blue = Google Calendar · teal = Zoho Bookings · amber/red = lead follow-ups (from the Leads tab; red = overdue) · grey = tracker-only · dark red = unavailable. Tap anything to open it.</div>';
  }
  function paint() { if (TAB !== 'cal') return; var sy = window.scrollY; var v = document.getElementById('view'); if (!v) return; v.innerHTML = html(); window.scrollTo(0, sy); var r = range(); if (KEY !== r[0] + '|' + r[1]) load(); }

  // ── drawer
  function drawer(title, body) {
    var P = document.getElementById('cld');
    if (!P) { P = document.createElement('div'); P.className = 'dr'; P.id = 'cld'; P.innerHTML = '<div class="drp cdr"></div>'; P.onclick = function (e) { if (e.target === P) calClose(); }; document.body.appendChild(P); }
    P.querySelector('.drp').innerHTML = '<div class="drh"><b>' + esc(title) + '</b><button onclick="calClose()" aria-label="Close">✕</button></div>' + body;
    P.classList.add('on'); sheetOn(); P.querySelector('.drp').scrollTop = 0;
  }
  window.calClose = function () { var P = document.getElementById('cld'); if (P) P.classList.remove('on'); sheetOff(); };
  function dayItems(d) {
    var l = onDay(items(), d), td = today();
    return '<div class="sub">' + l.length + ' item' + (l.length === 1 ? '' : 's') + (d === td ? ' · today' : '') + '</div>' + (l.length ? l.map(function (x, i) { DREG['d' + i] = x; return detail(x, 'd' + i); }).join('') : '<div class="note">Nothing on this day.</div>') +
      '<div style="margin-top:8px"><button class="cbtn pr" onclick="calForm(\'' + d + '\')">＋ Add meeting on this day</button></div>';
  }
  function detail(x, key) {
    var e = x.e || {}, b = '', s = [];
    if (x.src === 'f') {
      if (x.stage) s.push('Stage: ' + esc(x.stage)); if (x.up) s.push(esc(x.up.slice(0, 200))); s.push('Follow-up date: ' + esc(dlab(x.date)) + (x.over ? ' <b class="neg">(overdue)</b>' : ''));
      if (x.mob) { var m = x.mob.replace(/\D/g, ''); if (m.length === 10) m = '91' + m; b += '<a class="cbtn" href="tel:+' + m + '">Call</a><a class="cbtn wa" target="_blank" rel="noopener" href="https://wa.me/' + m + '">WhatsApp</a>'; }
      b += '<button class="cbtn pr" onclick="calDone(\'' + key + '\')">✓ Done</button><button class="cbtn" onclick="calResched(\'' + key + '\')">Reschedule</button><button class="cbtn" onclick="calClose();LF.q=\'' + esc(x.title).replace(/'/g, "\\'") + '\';go(\'leads\')">Open lead</button>';
    } else {
      s.push((x.allDay ? 'All day' : t12(x.st) + (x.en ? ' – ' + t12(x.en) : '')) + ' · ' + SRC[x.src][0]);
      if (e.guests) s.push('👤 ' + esc(e.guests)); if (e.loc) s.push('📍 ' + esc(e.loc)); if (e.notes && x.src !== 'z') s.push(esc(e.notes.slice(0, 300)));
      if (e.meet) b += '<a class="cbtn pr" target="_blank" rel="noopener" href="' + esc(e.meet) + '">Join Meet</a>';
      if (e.url) b += '<a class="cbtn" target="_blank" rel="noopener" href="' + esc(e.url) + '">Open in Google ↗</a>';
      if ((x.src === 'g' || x.src === 't') && !x.allDay) b += '<button class="cbtn" onclick="calEdit(\'' + key + '\')">✎ Edit / Reschedule</button>';
      if ((x.src === 'g' || x.src === 't') && !x.allDay) b += '<button class="cbtn wa" onclick="calGuestsWa(\'' + key + '\')">WhatsApp guests</button>';
      if (x.src === 'g' || x.src === 't') b += '<button class="cbtn" style="color:var(--bad)" onclick="calDel(\'' + key + '\')">Delete</button>';
      if (x.src === 'z') b += '<a class="cbtn" target="_blank" rel="noopener" href="https://bookings.zoho.in/">Open Zoho Bookings ↗</a>';
    }
    return '<div class="cdd ' + cls(x) + '"><div class="h">' + esc(x.title) + '</div><div class="s">' + s.join('<br>') + '</div><div class="b">' + b + '</div></div>';
  }
  window.calOpen = function (key) { var x = REG[key]; if (!x) return; DREG.p = x; drawer(x.title, detail(x, 'p')); };
  window.calDay = function (d) { DAYSEL = d; paint(); drawer(dlab(d), dayItems(d)); };
  window.calOverAll = function () {
    var o = fus().filter(function (x) { return x.over; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    drawer('Overdue follow-ups (' + o.length + ')', o.map(function (x, i) { DREG['v' + i] = x; return detail(x, 'v' + i); }).join(''));
  };

  // ── follow-up actions (write back through the existing Leads APIs)
  function leadApi(name, d) {
    return fetch(LMI_API + '?api=' + name + '&tok=' + encodeURIComponent(TOK) + '&d=' + encodeURIComponent(JSON.stringify(d)), { credentials: 'omit', redirect: 'follow' })
      .then(function (r) { return r.json(); }).then(function (o) { if (!o.ok) throw new Error(o.error); var r = JSON.parse(o.r); if (r.leads) D.leads = r.leads; if (r.leadUps) D.leadUps = r.leadUps; return r; });
  }
  window.calDone = function (key) {
    var x = get(key); if (!x) return; DREG.cur = x; key = 'cur';
    drawer('Follow-up done — ' + x.title, '<div class="cfrm"><label class="full"><span>What happened? (saved as a dated update)</span><textarea id="cdn" rows="3">Follow-up done.</textarea></label>' +
      '<label><span>Next follow-up date (optional)</span><input type="date" id="cdd" value="' + add(today(), 3) + '"></label><label class="chk"><input type="checkbox" id="cdx"><span>No next follow-up</span></label></div>' +
      '<div class="lact"><button class="cbtn" onclick="calClose()">Cancel</button><button class="cbtn pr" id="cdsv" onclick="calDoneGo(\'' + key + '\')">Save</button></div>');
  };
  window.calDoneGo = function (key) {
    var x = DREG.cur, note = (document.getElementById('cdn').value || '').trim() || 'Follow-up done.', nx = document.getElementById('cdx').checked ? '' : (document.getElementById('cdd').value || ''), b = document.getElementById('cdsv');
    b.disabled = true; b.textContent = 'Saving…';
    leadApi('leadUp', { r: x.row, add: note, dt: today() }).then(function () { return leadApi('leadSave', { r: x.row, v: { 'Next follow-up': nx } }); })
      .then(function () { calClose(); paint(); ldToast(nx ? 'Done ✓ — next follow-up ' + dlab(nx) : 'Done ✓'); })
      .catch(function (e) { b.disabled = false; b.textContent = 'Save'; ldToast(msg(e), 1); });
  };
  window.calResched = function (key) {
    var x = get(key); if (!x) return; DREG.cur = x; key = 'cur';
    drawer('Reschedule — ' + x.title, '<div class="cfrm"><label><span>New follow-up date</span><input type="date" id="crd" value="' + add(today(), 1) + '"></label><label class="full"><span>Reason (optional)</span><input id="crn" placeholder="e.g. asked to call after Diwali"></label></div>' +
      '<div class="lact"><button class="cbtn" onclick="calClose()">Cancel</button><button class="cbtn pr" id="crsv" onclick="calReschedGo(\'' + key + '\')">Save</button></div>');
  };
  window.calReschedGo = function (key) {
    var x = DREG.cur, d = document.getElementById('crd').value, why = (document.getElementById('crn').value || '').trim(), b = document.getElementById('crsv');
    if (!d) { ldToast('Pick a date', 1); return; } b.disabled = true; b.textContent = 'Saving…';
    leadApi('leadSave', { r: x.row, v: { 'Next follow-up': d } }).then(function () { return leadApi('leadUp', { r: x.row, add: 'Follow-up rescheduled to ' + dlab(d) + (why ? ' — ' + why : ''), dt: today() }); })
      .then(function () { calClose(); paint(); ldToast('Rescheduled to ' + dlab(d) + ' ✓'); })
      .catch(function (e) { b.disabled = false; b.textContent = 'Save'; ldToast(msg(e), 1); });
  };

  // ── add meeting
  window.calForm = function (d, st, en) {
    d = d || DAYSEL || today(); st = st || (d === today() ? nextSlot() : '11:00'); en = en || addMin(st, 30);
    var gOk = !!(CD && CD.conn && CD.conn.g), leads = (D.leads ? D.leads.rows : []).slice().sort(function (a, b) { return ldv(a, 'Name').localeCompare(ldv(b, 'Name')); });
    drawer('Add meeting', '<div class="cfrm"><label class="full"><span>Title</span><input id="cm_t" placeholder="e.g. Franchise discussion — Rohit"></label>' +
      '<label><span>Date</span><input type="date" id="cm_d" value="' + d + '"></label><label><span>&nbsp;</span><button class="cbtn" type="button" onclick="calFormSlots()">Find free slots</button></label>' +
      '<label><span>Start</span><input type="time" id="cm_s" value="' + st + '"></label><label><span>End</span><input type="time" id="cm_e" value="' + en + '"></label>' +
      '<div class="full" id="cm_sl" style="grid-column:1/-1"></div>' +
      '<label><span>Guest name</span><input id="cm_gn"></label><label class="full"><span>Guest e-mails (separate with commas)</span><input type="text" id="cm_ge" inputmode="email" autocapitalize="off" placeholder="a@example.com, b@example.com"></label>' +
      '<label class="full"><span>Link to lead (optional)</span><select id="cm_l" onchange="calLeadPick()"><option value="">— none —</option>' + leads.map(function (r) { return '<option value="' + r[0] + '">' + esc(ldv(r, 'Name')) + (ldv(r, 'Stage') ? ' · ' + esc(ldv(r, 'Stage')) : '') + '</option>'; }).join('') + '</select></label>' +
      '<label class="full"><span>Location / notes</span><textarea id="cm_n" rows="2" placeholder="Agenda, address…"></textarea></label>' +
      '<label class="chk full"><input type="checkbox" id="cm_g"' + (gOk ? ' checked' : ' disabled') + '><span>Create in Google Calendar with a Meet link and e-mail the guest' + (gOk ? '' : ' (connect Google first — saved tracker-only for now)') + '</span></label>' +
      '<label class="chk full"><input type="checkbox" id="cm_f" checked><span>If a lead is selected: set its follow-up to this date and add a dated update</span></label></div>' +
      '<div class="lact"><button class="cbtn" onclick="calClose()">Cancel</button><button class="cbtn pr" id="cm_sv" onclick="calSave()">Save meeting</button></div>');
  };
  window.calLeadPick = function () {
    var v = document.getElementById('cm_l').value; if (!v) return; var r = D.leads.rows.filter(function (x) { return String(x[0]) === v; })[0];
    if (r && !document.getElementById('cm_gn').value) document.getElementById('cm_gn').value = ldv(r, 'Name').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
    if (r && !document.getElementById('cm_t').value) document.getElementById('cm_t').value = 'Meeting — ' + ldv(r, 'Name').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  };
  window.calFormSlots = function () {
    var d = document.getElementById('cm_d').value, box = document.getElementById('cm_sl'); if (!d) return; box.innerHTML = '<span class="note">Checking calendars…</span>';
    var len = Math.max(15, (+document.getElementById('cm_e').value.slice(0, 2) * 60 + +document.getElementById('cm_e').value.slice(3)) - (+document.getElementById('cm_s').value.slice(0, 2) * 60 + +document.getElementById('cm_s').value.slice(3))) || 30;
    api('calFree', { date: d, len: len }).then(function (o) {
      box.innerHTML = o.slots.length ? '<div class="note">Free slots (tap one):</div><div class="cslots">' + o.slots.map(function (s) { return '<button type="button" onclick="calPickSlot(\'' + s.s + '\',\'' + s.e + '\')">' + t12(s.s) + '</button>'; }).join('') + '</div>' : '<div class="note">No free slot of that length on this day.</div>';
    }).catch(function (e) { box.innerHTML = '<span class="note neg">' + esc(msg(e)) + '</span>'; });
  };
  window.calPickSlot = function (s, e) { document.getElementById('cm_s').value = s; document.getElementById('cm_e').value = e; };
  window.calSave = function () {
    var g = function (id) { return (document.getElementById(id).value || '').trim(); }, b = document.getElementById('cm_sv'), lead = +g('cm_l') || 0, wantFu = document.getElementById('cm_f').checked;
    var p = { title: g('cm_t'), date: g('cm_d'), start: g('cm_s'), end: g('cm_e'), guestName: g('cm_gn'), guestEmail: g('cm_ge'), notes: g('cm_n'), loc: '', leadRow: lead, google: document.getElementById('cm_g').checked };
    if (!p.title) { ldToast('Please type a title', 1); return; } b.disabled = true; b.textContent = 'Saving…';
    var res;
    api('calAdd2', p).then(function (r) { res = r;
      if (lead && wantFu) return leadApi('leadSave', { r: lead, v: { 'Next follow-up': p.date } }).then(function () { return leadApi('leadUp', { r: lead, add: 'Meeting set: ' + p.title + ' on ' + dlab(p.date) + ' ' + t12(p.start) + (r.meet ? ' · ' + r.meet : ''), dt: today() }); });
    }).then(function () {
      calClose(); KEY = ''; DAYSEL = p.date; load(true);
      ldToast(res.google ? (res.mailed ? 'Meeting saved — Google invite with Meet link sent ✓' : 'Meeting saved in Google Calendar ✓') : 'Meeting saved in the tracker ✓');
    }).catch(function (e) { b.disabled = false; b.textContent = 'Save meeting'; ldToast(msg(e), 1); });
  };
  // ── LMI-DELETE start
  window.calDel = function (key) {
    var x = get(key); if (!x) return;
    if (x.src !== 'g') {
      if (!confirm('Delete “' + x.title + '”?')) return;
      api('calDel', { src: x.src, id: x.id }).then(function () { calClose(); KEY = ''; load(true); ldToast('Deleted ✓'); }).catch(function (e) { ldToast(msg(e), 1); });
      return;
    }
    DREG.del = x; drawer('Delete meeting', '<div class="note">Checking…</div>');
    api('calDelInfo', { id: x.id }).then(function (o) {
      var opt = function (v, label, on) { return '<label class="chk full"><input type="radio" name="cx_s" value="' + v + '"' + (on ? ' checked' : '') + '><span>' + label + '</span></label>'; };
      drawer('Delete meeting', '<h3>' + esc(x.title) + '</h3><div class="sub">' + esc(dlab(x.date)) + (x.allDay ? ' · All day' : ' · ' + t12(x.st)) + (o.recurring ? ' · repeating event' : '') + '</div><div class="cfrm">' +
        (o.recurring ? opt('one', 'This event only', true) + (o.mine ? opt('following', 'This and all following events') : '') + opt('all', 'All events in the series (past ones too)') : '') +
        (o.guests && o.mine ? '<label class="chk full"><input type="checkbox" id="cx_n" checked><span>E-mail the ' + o.guests + ' guest' + (o.guests > 1 ? 's' : '') + ' about the cancellation</span></label>' : '') +
        (o.mine ? '' : '<div class="note" style="grid-column:1/-1">Someone else organised this event. Deleting removes it from your calendar only.</div>') +
        '</div><div class="lact"><button class="cbtn" onclick="calClose()">Cancel</button><button class="cbtn pr" style="background:var(--bad);border-color:var(--bad)" id="cx_go" onclick="calDelGo()">Delete</button></div>');
    }).catch(function (e) { calClose(); ldToast(msg(e), 1); });
  };
  window.calDelGo = function () {
    var x = DREG.del, r = document.querySelector('input[name="cx_s"]:checked'), n = document.getElementById('cx_n'), b = document.getElementById('cx_go'), scope = r ? r.value : 'one';
    if (scope === 'all' && !confirm('Delete EVERY event in this series, including past ones?')) return;
    b.disabled = true; b.textContent = 'Deleting…';
    api('calDel2', { id: x.id, scope: scope, notify: !!(n && n.checked) }).then(function (o) {
      calClose(); KEY = ''; load(true);
      ldToast(o.scope === 'all' && r ? 'Whole series deleted ✓' : o.scope === 'following' ? 'This and following events deleted ✓' : 'Deleted ✓');
    }).catch(function (e) { b.disabled = false; b.textContent = 'Delete'; ldToast(msg(e), 1); });
  };
  // ── LMI-DELETE end

  window.calFree = function () {
    var d = document.getElementById('cfd').value, len = +document.getElementById('cfl').value, box = document.getElementById('cfs'); if (!d) return; box.innerHTML = '<div class="note" style="margin-top:8px">Checking calendars…</div>';
    api('calFree', { date: d, len: len }).then(function (o) {
      var er = Object.keys(o.err || {}).map(function (k) { return '<div class="cwarn">' + esc(o.err[k]) + '</div>'; }).join('');
      box.innerHTML = er + (o.slots.length ? '<div class="note" style="margin-top:8px">' + o.slots.length + ' free slot' + (o.slots.length > 1 ? 's' : '') + ' on ' + esc(dlab(d)) + ' — tap one to book:</div><div class="cslots">' + o.slots.map(function (s) { return '<button onclick="calForm(\'' + d + '\',\'' + s.s + '\',\'' + s.e + '\')">' + t12(s.s) + '</button>'; }).join('') + '</div>' : '<div class="note" style="margin-top:8px">No free slot of that length on this day.</div>');
    }).catch(function (e) { box.innerHTML = '<div class="note neg" style="margin-top:8px">' + esc(msg(e)) + '</div>'; });
  };

  // ── edit / reschedule
  window.calEdit = function (key) {
    var x = get(key); if (!x) return; DREG.ed = x; drawer('Edit meeting', '<div class="note">Loading…</div>');
    api('calGet', { src: x.src, id: x.id }).then(function (o) {
      var f = function (l, id, type, val) { return '<label' + (type === 'text' ? ' class="full"' : '') + '><span>' + l + '</span><input type="' + type + '" id="' + id + '" value="' + esc(val).replace(/"/g, '&quot;') + '"></label>'; };
      drawer('Edit / reschedule', '<div class="cfrm">' + f('Title', 'ce_t', 'text', o.title) + f('Date', 'ce_d', 'date', o.date) + '<label><span>&nbsp;</span></label>' + f('Start', 'ce_s', 'time', o.start) + f('End', 'ce_e', 'time', o.end) +
        f('Guest e-mails (separate with commas)', 'ce_g', 'text', o.guests) + '<label class="full"><span>Notes</span><textarea id="ce_n" rows="3">' + esc(o.notes) + '</textarea></label></div>' +
        '<div class="lact"><button class="cbtn" onclick="calClose()">Cancel</button><button class="cbtn pr" id="ce_sv" onclick="calEditGo()">Save changes</button></div>');
    }).catch(function (e) { calClose(); ldToast(msg(e), 1); });
  };
  window.calEditGo = function () {
    var x = DREG.ed, g = function (id) { return (document.getElementById(id).value || '').trim(); }, b = document.getElementById('ce_sv');
    b.disabled = true; b.textContent = 'Saving…';
    api('calEdit', { src: x.src, id: x.id, title: g('ce_t'), date: g('ce_d'), start: g('ce_s'), end: g('ce_e'), guests: g('ce_g'), notes: g('ce_n') })
      .then(function (r) { calClose(); KEY = ''; DAYSEL = g0; load(true); ldToast(r.mailed ? 'Saved — updated invites sent ✓' : 'Saved ✓'); })
      .catch(function (e) { b.disabled = false; b.textContent = 'Save changes'; ldToast(msg(e), 1); });
    var g0 = g('ce_d');
  };

  // ── LMI-GUESTS start (guest rows, meeting type, agenda, WhatsApp)
  var gcss = document.createElement('style');
  gcss.textContent = '.gst{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:8px;margin-bottom:8px}.gst>input,.gst>select{flex:1 1 150px;min-width:0;width:auto!important}.gst>button{flex:0 0 auto}.gwrap{grid-column:1/-1}';
  document.head.appendChild(gcss);
  function attr(s) { return esc(String(s || '')).replace(/"/g, '&quot;'); }
  function gRow(g) {
    g = g || {}; var mode = g.mobile && g.email ? 'b' : g.mobile ? 'm' : g.email ? 'e' : '';
    var mob = g.mobile ? (g.mobile.length === 12 && g.mobile.slice(0, 2) === '91' ? g.mobile.slice(2) : '+' + g.mobile) : '';
    return '<div class="gst"><input class="gn" placeholder="Guest name" value="' + attr(g.name) + '"><select class="gm" onchange="calGMode(this)">' +
      [['', 'Choose contact…'], ['m', 'Mobile only'], ['e', 'E-mail only'], ['b', 'Mobile + e-mail']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === mode ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' +
      '<input class="gp" type="tel" placeholder="Mobile number" value="' + attr(mob) + '"' + (mode === 'm' || mode === 'b' ? '' : ' style="display:none"') + '>' +
      '<input class="ge" type="email" autocapitalize="off" placeholder="E-mail" value="' + attr(g.email) + '"' + (mode === 'e' || mode === 'b' ? '' : ' style="display:none"') + '>' +
      '<button type="button" class="cbtn" onclick="this.parentNode.remove()" aria-label="Remove guest">✕</button></div>';
  }
  window.calGMode = function (s) { var r = s.parentNode, m = s.value; r.querySelector('.gp').style.display = m === 'm' || m === 'b' ? '' : 'none'; r.querySelector('.ge').style.display = m === 'e' || m === 'b' ? '' : 'none'; };
  window.calGAdd = function () { document.getElementById('cm_gl').insertAdjacentHTML('beforeend', gRow()); };
  window.calType = function () { var t = document.getElementById('cm_ty').value; document.getElementById('cm_pw').style.display = t === 'person' ? '' : 'none'; };
  var ED = null;
  function meetingForm(o) {
    var gOk = !!(CD && CD.conn && CD.conn.g), leads = (D.leads ? D.leads.rows : []).slice().sort(function (a, b) { return ldv(a, 'Name').localeCompare(ldv(b, 'Name')); });
    var inp = function (l, id, type, v, cl) { return '<label' + (cl ? ' class="' + cl + '"' : '') + '><span>' + l + '</span><input type="' + type + '" id="' + id + '" value="' + attr(v) + '"></label>'; };
    drawer(ED ? 'Edit / reschedule' : 'Add meeting', '<div class="cfrm">' + inp('Title', 'cm_t', 'text', o.title, 'full') +
      inp('Date', 'cm_d', 'date', o.date) + '<label><span>&nbsp;</span><button class="cbtn" type="button" onclick="calFormSlots()">Find free slots</button></label>' + inp('Start', 'cm_s', 'time', o.start) + inp('End', 'cm_e', 'time', o.end) +
      '<div class="full" id="cm_sl" style="grid-column:1/-1"></div>' +
      '<label class="full"><span>Meeting type</span><select id="cm_ty" onchange="calType()">' + [['meet', 'Google Meet'], ['person', 'In person'], ['phone', 'Phone call']].map(function (t) { return '<option value="' + t[0] + '"' + (t[0] === o.type ? ' selected' : '') + '>' + t[1] + '</option>'; }).join('') + '</select></label>' +
      '<label class="full" id="cm_pw"' + (o.type === 'person' ? '' : ' style="display:none"') + '><span>Venue / address</span><input id="cm_pl" value="' + attr(o.place) + '"></label>' +
      '<div class="gwrap"><div class="note" style="margin:0 0 6px"><b>Guests</b></div><div id="cm_gl">' + (o.guests && o.guests.length ? o.guests.map(gRow).join('') : gRow()) + '</div><button type="button" class="cbtn" onclick="calGAdd()">＋ Add another guest</button></div>' +
      '<label class="full"><span>Agenda (sent to guests)</span><textarea id="cm_n" rows="4" placeholder="1. Introduction&#10;2. Franchise plan">' + esc(o.agenda || '') + '</textarea></label>' +
      (ED ? '' : '<label class="full"><span>Link to lead (optional)</span><select id="cm_l" onchange="calLeadPick()"><option value="">— none —</option>' + leads.map(function (r) { return '<option value="' + r[0] + '">' + esc(ldv(r, 'Name')) + (ldv(r, 'Stage') ? ' · ' + esc(ldv(r, 'Stage')) : '') + '</option>'; }).join('') + '</select></label>' +
        '<label class="chk full"><input type="checkbox" id="cm_g"' + (gOk ? ' checked' : ' disabled') + '><span>Create in Google Calendar and e-mail guests who have an e-mail' + (gOk ? '' : ' (Google not loaded — saved tracker-only)') + '</span></label>' +
        '<label class="chk full"><input type="checkbox" id="cm_f" checked><span>If a lead is selected: set its follow-up to this date and add a dated update</span></label>') +
      '</div><div class="lact"><button class="cbtn" onclick="calClose()">Cancel</button><button class="cbtn pr" id="cm_sv" onclick="calSave()">' + (ED ? 'Save changes' : 'Save meeting') + '</button></div>');
  }
  window.calForm = function (d, st, en) {
    ED = null; d = d || DAYSEL || today(); st = st || (d === today() ? nextSlot() : '11:00');
    meetingForm({ date: d, start: st, end: en || addMin(st, 30), type: 'meet' });
  };
  window.calLeadPick = function () {
    var v = document.getElementById('cm_l').value; if (!v) return; var r = D.leads.rows.filter(function (x) { return String(x[0]) === v; })[0]; if (!r) return;
    var name = ldv(r, 'Name').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
    if (!document.getElementById('cm_t').value) document.getElementById('cm_t').value = 'Meeting — ' + name;
    var row = document.querySelector('#cm_gl .gst'); if (!row) { calGAdd(); row = document.querySelector('#cm_gl .gst'); }
    if (row.querySelector('.gn').value) return;
    row.querySelector('.gn').value = name; var m = leadWa(+v || v).replace(/\D/g, '');
    if (m) { row.querySelector('.gm').value = 'm'; row.querySelector('.gp').value = m.length === 12 && m.slice(0, 2) === '91' ? m.slice(2) : m; calGMode(row.querySelector('.gm')); }
  };
  function waPanel(title, list, note) {
    drawer(title, (note ? '<div class="sub">' + esc(note) + '</div>' : '') + (list.length ? list.map(function (w) {
      return '<div class="cdd cg"><div class="h">' + esc(w.name) + '</div><div class="s">+' + esc(w.mobile) + '</div><div class="b"><a class="cbtn wa" target="_blank" rel="noopener" href="' + attr(w.invite) + '">WhatsApp invite</a><a class="cbtn" target="_blank" rel="noopener" href="' + attr(w.remind) + '">WhatsApp reminder</a></div></div>';
    }).join('') : '<div class="note">No guest has a mobile number. Use ✎ Edit to add one.</div>') + '<div class="lact"><button class="cbtn" onclick="calClose()">Close</button></div>');
  }
  window.calSave = function () {
    var g = function (id) { var el = document.getElementById(id); return el ? (el.value || '').trim() : ''; }, b = document.getElementById('cm_sv');
    var guests = [].map.call(document.querySelectorAll('#cm_gl .gst'), function (r) {
      var m = r.querySelector('.gm').value;
      return { name: r.querySelector('.gn').value.trim(), mobile: m === 'm' || m === 'b' ? r.querySelector('.gp').value.trim() : '', email: m === 'e' || m === 'b' ? r.querySelector('.ge').value.trim() : '' };
    });
    var lead = +g('cm_l') || 0, fu = document.getElementById('cm_f'), wantFu = !!(fu && fu.checked), ed = ED;
    var p = { id: ed ? ed.id : '', src: ed ? ed.src : '', title: g('cm_t'), date: g('cm_d'), start: g('cm_s'), end: g('cm_e'), type: g('cm_ty'), place: g('cm_pl'), agenda: g('cm_n'), guests: guests, leadRow: lead, google: !!(document.getElementById('cm_g') || {}).checked };
    if (!p.title) { ldToast('Please type a title', 1); return; } b.disabled = true; b.textContent = 'Saving…';
    api('calSave3', p).then(function (r) {
      var after = function () {
        KEY = ''; DAYSEL = p.date; load(true);
        if (r.wa.length) waPanel('Saved — invite on WhatsApp', r.wa, r.mailed ? 'E-mail invites were sent. Tap to send WhatsApp too.' : 'Tap a button, then press send in WhatsApp.');
        else calClose();
        ldToast(r.google ? (r.mailed ? 'Meeting saved — e-mail invite sent ✓' : 'Meeting saved in Google Calendar ✓') : 'Meeting saved in the tracker ✓');
      };
      if (lead && wantFu) return leadApi('leadSave', { r: lead, v: { 'Next follow-up': p.date } }).then(function () { return leadApi('leadUp', { r: lead, add: 'Meeting set: ' + p.title + ' on ' + dlab(p.date) + ' ' + t12(p.start) + (r.meet ? ' · ' + r.meet : ''), dt: today() }); })
        .then(after, function (e) { after(); ldToast('Meeting saved, but the lead was not updated: ' + msg(e), 1); });
      after();
    }).catch(function (e) { b.disabled = false; b.textContent = ed ? 'Save changes' : 'Save meeting'; ldToast(msg(e), 1); });
  };
  window.calEdit = function (key) {
    var x = get(key); if (!x) return; drawer('Edit meeting', '<div class="note">Loading…</div>');
    api('calGet3', { src: x.src, id: x.id }).then(function (o) {
      if (!o.mine) { calClose(); ldToast('Someone else organised this meeting — only they can change it', 1); return; }
      ED = { id: x.id, src: x.src }; meetingForm(o);
    }).catch(function (e) { calClose(); ldToast(msg(e), 1); });
  };
  window.calGuestsWa = function (key) {
    var x = get(key); if (!x) return; drawer('WhatsApp guests', '<div class="note">Loading…</div>');
    api('calGet3', { src: x.src, id: x.id }).then(function (o) { waPanel('WhatsApp — ' + o.title, o.wa); }).catch(function (e) { calClose(); ldToast(msg(e), 1); });
  };
  // ── LMI-GUESTS end

  // ── LMI-CONTACTS start (pick a guest from Google Contacts; optional save back)
  var ccss = document.createElement('style');
  ccss.textContent = '.gx{flex:1 1 100%;display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:12.5px}.gx .gsv{display:flex;gap:6px;align-items:center;color:var(--mute)}.gx .gsv input{width:auto}.gfind{flex:1 1 100%;display:none}.gfind input{width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:10px;padding:10px;font:14px Poppins,system-ui,sans-serif}.gres button{display:block;width:100%;text-align:left;border:1px solid var(--line);background:#fff;border-radius:8px;padding:7px 10px;margin-top:4px;cursor:pointer;font:600 13px Poppins,system-ui,sans-serif}.gres small{display:block;font-weight:400;color:var(--mute);overflow-wrap:anywhere}';
  document.head.appendChild(ccss);
  var _gRow = gRow, CHITS = [], CTMR = 0, CSEQ = 0;
  gRow = function (g) {
    return _gRow(g).replace(/<\/div>$/, '<div class="gx"><button type="button" class="cbtn" onclick="calCPick(this)">From contacts</button><label class="gsv" style="flex-direction:row"><input type="checkbox" class="gs"> Save to Google Contacts</label>' +
      '<div class="gfind"><input type="search" placeholder="Type a name, mobile or e-mail" oninput="calCFind(this)"><div class="gres"></div></div></div></div>');
  };
  window.calCPick = function (b) { var f = b.parentNode.querySelector('.gfind'), on = f.style.display !== 'block'; f.style.display = on ? 'block' : 'none'; if (on) { var i = f.querySelector('input'); i.value = b.closest('.gst').querySelector('.gn').value; i.focus(); calCFind(i); } };
  window.calCFind = function (i) {
    var box = i.parentNode.querySelector('.gres'), q = i.value.trim(), seq = ++CSEQ; clearTimeout(CTMR);
    if (q.length < 2) { box.innerHTML = '<div class="note">Type at least 2 letters.</div>'; return; }
    CTMR = setTimeout(function () {
      box.innerHTML = '<div class="note">Searching contacts…</div>';
      api('csFind', { q: q }).then(function (o) {
        if (seq !== CSEQ) return; CHITS = [];
        o.list.forEach(function (c) { var n = Math.min(3, Math.max(c.p.length, c.e.length)); for (var k = 0; k < n; k++) CHITS.push({ name: c.n, mobile: c.p[k] || c.p[0] || '', email: c.e[k] || c.e[0] || '', rid: c.r }); });
        box.innerHTML = CHITS.length ? CHITS.map(function (h, k) { return '<button type="button" onclick="calCUse(this,' + k + ')">' + esc(h.name || h.email) + '<small>' + esc([h.mobile ? '+' + h.mobile : 'no mobile', h.email || 'no e-mail'].join(' · ')) + '</small></button>'; }).join('') + (o.more ? '<div class="note">' + o.more + ' more — type more letters.</div>' : '') : '<div class="note">No saved contact found. Type the details above.</div>';
      }).catch(function (e) { if (seq === CSEQ) box.innerHTML = '<div class="note neg">' + esc(msg(e)) + '</div>'; });
    }, 450);
  };
  window.calCUse = function (b, k) {
    var h = CHITS[k], r = b.closest('.gst'); if (!h) return;
    r.querySelector('.gn').value = h.name || h.email.split('@')[0];
    r.querySelector('.gp').value = h.mobile ? (h.mobile.length === 12 && h.mobile.slice(0, 2) === '91' ? h.mobile.slice(2) : '+' + h.mobile) : '';
    r.querySelector('.ge').value = h.email;
    var m = r.querySelector('.gm'); m.value = h.mobile && h.email ? 'b' : h.mobile ? 'm' : 'e'; calGMode(m);
    r.setAttribute('data-rid', h.rid || ''); r.querySelector('.gfind').style.display = 'none';
  };
  var _api = api;
  api = function (name, d) {
    var save = name !== 'calSave3' ? [] : [].filter.call(document.querySelectorAll('#cm_gl .gst'), function (r) { var c = r.querySelector('.gs'); return c && c.checked; }).map(function (r) {
      var m = r.querySelector('.gm').value;
      return { name: r.querySelector('.gn').value.trim(), mobile: m === 'm' || m === 'b' ? r.querySelector('.gp').value.trim() : '', email: m === 'e' || m === 'b' ? r.querySelector('.ge').value.trim() : '', rid: r.getAttribute('data-rid') || '' };
    });
    var pr = _api(name, d);
    if (save.length) pr.then(function () {
      return _api('csSave', { list: save }).then(function (o) { setTimeout(function () { ldToast('Contacts: ' + o.added + ' added, ' + o.updated + ' updated' + (o.same ? ', ' + o.same + ' already saved' : '')); }, 2500); },
        function (e) { setTimeout(function () { ldToast('Meeting saved, but contacts were not: ' + msg(e), 1); }, 2500); });
    }, function () {});
    return pr;
  };
  // ── LMI-CONTACTS end

  // ── LMI-SUGGEST start
  var sgcss = document.createElement('style');
  sgcss.textContent =
    '[data-sg]::after{content:attr(data-sg);display:inline-block;min-width:17px;height:17px;line-height:17px;padding:0 4px;box-sizing:border-box;margin-left:5px;border-radius:9px;background:#B91C1C;color:#fff;font:700 10.5px Poppins,system-ui,sans-serif;text-align:center;vertical-align:middle}' +
    '#bnav [data-sg]{position:relative}#bnav [data-sg]::after{position:absolute;top:3px;left:50%;margin-left:6px}' +
    '.sgb{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#fff;border:1px solid #E2E8F0;border-left:3px solid #0B1F4B;border-radius:8px;padding:10px 12px;margin:0 0 12px;font-size:13px}.sgb span{flex:1;min-width:160px}.sgb.q{border-left-color:#CBD5E1;color:#64748B;font-size:12px;padding:6px 10px}.sgb.q button{border:0;background:none;color:#0B1F4B;font:600 12px Poppins,system-ui,sans-serif;cursor:pointer;text-decoration:underline}' +
    '.sgi{display:block;width:100%;text-align:left;background:#fff;border:1px solid #E2E8F0;border-radius:8px;padding:10px 12px;margin:0 0 8px;cursor:pointer;font-family:Poppins,system-ui,sans-serif;color:#0B1530;overflow-wrap:anywhere}.sgi b{display:block;font-size:13.5px;font-weight:600}.sgi small{display:block;color:#64748B;font-size:12px;margin-top:2px}' +
    '.sgt{display:inline-block;border-radius:5px;padding:1px 7px;font:600 11px Poppins,system-ui,sans-serif;color:#fff;margin:0 0 4px}.sgq{background:#F1F5FB;border-radius:8px;padding:9px 11px;margin:10px 0;font-size:13px;line-height:1.5}' +
    '.sgc{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.sgc button{border:1px solid #CBD5E1;background:#fff;border-radius:8px;padding:6px 10px;font:600 12px Poppins,system-ui,sans-serif;color:#0B1530;cursor:pointer}' +
    '.sgm{font-size:12.5px;color:#334155;margin:8px 0;line-height:1.55;overflow-wrap:anywhere}.sgm a{color:#1D4ED8;font-weight:600}.sgf{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.sgf button{flex:1 1 120px}';
  document.head.appendChild(sgcss);
  var SGSIG = '', SG = null, SGAT = 0, SGBUSY = false, SGERR = '', SGCUR = null;
  var SGCAT = { payment: ['Payment problem', '#B91C1C'], deadline: ['Deadline', '#B45309'], call: ['Call / enquiry', '#0F766E'], meeting: ['Meeting', '#1D4ED8'], event: ['Event', '#6D28D9'] };
  function sgE(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function sgN() { return SG ? SG.items.length + (SG.more || 0) : 0; }
  function sgName(from) { var n = String(from).replace(/<[^>]*>/g, '').replace(/"/g, '').trim(); return n || String(from).replace(/[<>]/g, ''); }
  function sgLoad(then) {
    if (SGBUSY || typeof TOK === 'undefined' || !TOK) return; SGBUSY = true; SGAT = Date.now();
    api('sgList', {}).then(function (o) { var sig = JSON.stringify([o.items.map(function (x) { return x.id; }), o.boxes.map(function (b) { return /PROBLEM/.test(b.note) || !!b.error; })]), changed = sig !== SGSIG; SGSIG = sig; SG = o; SGERR = ''; SGBUSY = false; sgBadge(); if (changed) paint(); if (then) then(); else sgPop(); })
      .catch(function (e) { SGBUSY = false; SGERR = msg(e); if (then) ldToast(SGERR, 1); });
  }
  function sgPop() {
    if (!sgN() || document.querySelector('.dr.on')) return;
    try { if (sessionStorage.getItem('lmiSgPop')) return; sessionStorage.setItem('lmiSgPop', '1'); } catch (e) { if (window.__sgPopped) return; window.__sgPopped = 1; }
    sgList();
  }
  function sgBadge() {
    var n = sgN();
    function mark(el, on) { if (!el) return; if (on && n) { if (el.getAttribute('data-sg') !== String(n)) el.setAttribute('data-sg', n); } else if (el.hasAttribute('data-sg')) el.removeAttribute('data-sg'); }
    [].forEach.call(document.querySelectorAll('#tabs button,#msB button'), function (b) { mark(b, b.textContent.trim() === 'Calendar'); });
    var bn = document.querySelectorAll('#bnav button'); if (bn.length) mark(bn[bn.length - 1], true);
  }
  function sgBanner() {
    var q = function (t, b) { return '<div class="sgb q"><span>' + t + '</span><button onclick="sgBoxes()">' + b + '</button></div>'; };
    if (!SG) return SGERR ? q('Mail suggestions: ' + sgE(SGERR), 'Mailboxes') : '';
    if (!SG.boxes.length) return q('Mail suggestions are not connected yet.', 'Set up');
    var bad = SG.boxes.filter(function (b) { return b.error || /PROBLEM/.test(b.note); }).length;
    var warn = bad ? q('⚠ ' + bad + ' mailbox scanner needs attention.', 'See') : '';
    if (!sgN()) return warn || q('Mail suggestions: nothing waiting for you.', 'Mailboxes');
    return '<div class="sgb"><span><b>' + sgN() + ' e-mail' + (sgN() > 1 ? 's' : '') + '</b> may need a calendar entry. Nothing is added until you confirm.</span><button class="cbtn pr" onclick="sgList()">Review</button></div>' + warn;
  }
  function sgTag(c) { var t = SGCAT[c] || [c, '#64748B']; return '<span class="sgt" style="background:' + t[1] + '">' + sgE(t[0]) + '</span>'; }
  window.sgList = function () {
    if (!SG) return sgLoad(sgList);
    var h = SG.items.length ? '<div class="sub">Tap one to check the details. Nothing is added until you press “Add to calendar”.</div>' + SG.items.map(function (x, i) {
      return '<button class="sgi" onclick="sgOpen(' + i + ')">' + sgTag(x.cat) + '<b>' + sgE(x.subject) + '</b><small>' + sgE(sgName(x.from)) + ' · ' + sgE(x.dates.length ? 'date: ' + dlab(x.dates[0]) + (x.time ? ' ' + t12(x.time) : '') : 'no date found') + '</small></button>';
    }).join('') + (SG.more ? '<div class="note">…and ' + SG.more + ' more after these.</div>' : '') : '<div class="note">Nothing waiting for you.</div>';
    drawer('From your e-mail', h + '<div class="sgf"><button class="cbtn" onclick="sgBoxes()">Mailboxes</button><button class="cbtn" onclick="sgCheck()">Check again</button><button class="cbtn" onclick="calClose()">Close</button></div>');
  };
  window.sgCheck = function () { ldToast('Checking…'); sgLoad(sgList); };
  function sgQuestion(x) {
    var q = { payment: 'This looks like a <b>failed or overdue payment</b>. When should I remind you to sort it out?', deadline: 'This looks like a <b>deadline</b>. Do you want it in your calendar — on the day itself, or earlier?',
      call: 'Someone seems to be asking for a <b>call or reply</b>. When will you do it?', meeting: 'This looks like a <b>meeting</b>. Is it confirmed? Check the date and time.', event: 'This looks like an <b>event or webinar</b>. Will you attend? Check which day.' }[x.cat] || 'Should this go in your calendar?';
    if (!x.dates.length) q += '<br>I couldn’t find a coming date in the e-mail — which date?';
    else if (x.dates.length > 1) q += '<br>I found ' + x.dates.length + ' dates — which one is right?';
    if (!x.time && (x.cat === 'meeting' || x.cat === 'call')) q += '<br>I couldn’t find a time — what time, or keep it all day?';
    return q;
  }
  window.sgOpen = function (i) {
    var x = SG && SG.items[i]; if (!x) return; SGCUR = x;
    var td = today(), urgent = x.cat === 'payment' || x.cat === 'call', date = x.dates[0] || (urgent ? td : ''), allDay = !x.time && x.cat !== 'meeting' && x.cat !== 'call';
    var title = x.cat === 'payment' ? 'Fix payment: ' + x.subject : x.cat === 'call' ? 'Call / reply: ' + sgName(x.from) : x.cat === 'deadline' ? 'Deadline: ' + x.subject : x.subject;
    var chips = [], used = {};
    function chip(d, l) { if (d >= td && !used[d]) { used[d] = 1; chips.push('<button onclick="sgDate(\'' + d + '\')">' + sgE(l) + '</button>'); } }
    x.dates.forEach(function (d) { if (/^\d{4}-\d\d-\d\d$/.test(d)) chip(d, dlab(d)); });
    if (x.cat === 'deadline' && x.dates[0]) chip(add(x.dates[0], -1), 'Day before');
    chip(td, 'Today'); chip(add(td, 1), 'Tomorrow');
    var time = x.time || (x.cat === 'call' ? nextSlot() : '');
    drawer(SGCAT[x.cat] ? SGCAT[x.cat][0] : 'Suggestion',
      sgTag(x.cat) + '<div class="sgm"><b>' + sgE(x.subject) + '</b><br>From ' + sgE(x.from) + '<br>To ' + sgE(x.mailbox) + ' · ' + sgE(x.received) + '<br><span style="color:#64748B">' + sgE(x.snippet) + '</span>' + (x.link ? '<br><a href="' + sgE(x.link) + '" target="_blank" rel="noopener">Open e-mail ↗</a>' : '') + '</div>' +
      '<div class="sgq">' + sgQuestion(x) + '<div class="sgc">' + chips.join('') + '</div></div>' +
      '<div class="cfrm"><label class="full"><span>Title</span><input id="sg_t" maxlength="150" value="' + sgE(title.slice(0, 150)) + '"></label>' +
      '<label><span>Date</span><input type="date" id="sg_d" min="' + td + '" value="' + date + '" onchange="sgBusy()"></label>' +
      '<label><span>Time (IST)</span><input type="time" id="sg_s" value="' + sgE(time) + '" onchange="document.getElementById(\'sg_a\').checked=false;sgBusy()"></label>' +
      '<label><span>Length</span><select id="sg_l"><option value="15">15 min</option><option value="30" selected>30 min</option><option value="60">1 hour</option><option value="120">2 hours</option></select></label>' +
      '<label class="chk"><input type="checkbox" id="sg_a"' + (allDay ? ' checked' : '') + ' onchange="sgBusy()"> All day</label>' +
      '<label class="chk full"><input type="checkbox" id="sg_m"> Add a Google Meet link (not for all-day)</label>' +
      '<label class="full"><span>Your note (optional)</span><textarea id="sg_n" rows="2" maxlength="600"></textarea></label></div>' +
      '<div class="sgm" id="sg_busy"></div>' +
      '<div class="sgf"><button class="cbtn pr" id="sg_go" style="flex-basis:100%" onclick="sgDo(\'add\')">Add to calendar</button><button class="cbtn" onclick="sgDo(\'later\')">Ask me tomorrow</button><button class="cbtn" onclick="sgDo(\'dismiss\')">Not needed</button><button class="cbtn" onclick="sgDo(\'mute\')">Mute this sender</button><button class="cbtn" onclick="sgList()">‹ Back</button></div>');
    sgBusy();
  };
  window.sgDate = function (d) { document.getElementById('sg_d').value = d; sgBusy(); };
  window.sgBusy = function () {
    var f = document.getElementById('sg_d'), box = document.getElementById('sg_busy'); if (!f || !box) return; var d = f.value; if (!d) { box.innerHTML = ''; return; }
    box.innerHTML = 'Checking ' + sgE(dlab(d)) + '…';
    api('calData', { from: d, to: d }).then(function (o) {
      if (!document.getElementById('sg_d') || document.getElementById('sg_d').value !== d) return;
      var s = document.getElementById('sg_a').checked ? '' : document.getElementById('sg_s').value, e = s ? addMin(s, +document.getElementById('sg_l').value) : '', clash = false;
      var l = o.ev.filter(function (v) { return v.start.slice(0, 10) === d; }).sort(function (a, b) { return a.start < b.start ? -1 : 1; }).map(function (v) {
        var a = v.start.length > 10 ? v.start.slice(11, 16) : '', z = v.end && v.end.length > 10 ? v.end.slice(11, 16) : a, hit = s && a && a < e && z > s; if (hit) clash = true;
        return (a ? t12(a) : 'All day') + ' — ' + sgE(v.title) + (hit ? ' <b style="color:#B91C1C">(clashes)</b>' : '');
      });
      box.innerHTML = l.length ? '<b>Already on ' + sgE(dlab(d)) + ':</b><br>' + l.join('<br>') + (clash ? '<br><b style="color:#B91C1C">Is this time still OK?</b>' : '') : 'Nothing else on ' + sgE(dlab(d)) + '.';
    }).catch(function () { box.innerHTML = ''; });
  };
  window.sgDo = function (act) {
    var x = SGCUR; if (!x) return; var v = function (i) { return document.getElementById(i); };
    var p = { id: x.id, act: act, email: x.email };
    if (act === 'mute' && !confirm('Stop suggesting anything from ' + x.email + '?')) return;
    if (act === 'add') {
      p.title = v('sg_t').value.trim(); p.date = v('sg_d').value; p.allDay = v('sg_a').checked; p.start = v('sg_s').value; p.len = +v('sg_l').value; p.meet = v('sg_m').checked;
      p.notes = (v('sg_n').value.trim() ? v('sg_n').value.trim() + '\n\n' : '') + 'From e-mail: ' + x.subject + '\nSender: ' + x.from + (x.link ? '\n' + x.link : '');
      if (!p.title) return ldToast('Please type a title', 1); if (!p.date) return ldToast('Pick a date', 1); if (!p.allDay && !p.start) return ldToast('Pick a time, or tick “All day”', 1);
    }
    var btns = [].slice.call(document.querySelectorAll('#cld .sgf button')); btns.forEach(function (b) { b.disabled = true; });
    api('sgAct', p).then(function () {
      SG.items = SG.items.filter(function (y) { return act === 'mute' ? y.email !== x.email : y.id !== x.id; }); SGCUR = null; sgBadge();
      ldToast(act === 'add' ? 'Added to your calendar ✓' : act === 'later' ? 'I’ll ask again tomorrow' : act === 'mute' ? 'Sender muted' : 'Removed ✓');
      if (act === 'add') { KEY = ''; load(true); }
      paint(); if (SG.items.length) sgList(); else { calClose(); sgLoad(function () {}); }
    }).catch(function (e) { btns.forEach(function (b) { b.disabled = false; }); ldToast(msg(e), 1); });
  };
  window.sgBoxes = function () {
    if (!SG) return sgLoad(sgBoxes);
    var h = '<div class="sub">Each mailbox has a small scanner that lists possible items in a private sheet. Paste each sheet ID here once.</div>' +
      (SG.boxes.length ? SG.boxes.map(function (b, i) { return '<div class="sgi" style="cursor:default"><b>' + sgE(b.name) + '</b><small>' + sgE(b.error || b.note || 'Connected — waiting for first scan') + '</small><div class="sgc"><button onclick="sgRemove(' + i + ')">Disconnect</button></div></div>'; }).join('') : '<div class="note">No mailbox connected yet.</div>') +
      '<div class="cfrm" style="margin-top:10px"><label class="full"><span>Sheet ID or link</span><input id="sg_id" autocomplete="off"></label></div><div class="sgf"><button class="cbtn pr" id="sg_cn" onclick="sgAdd()">Connect</button><button class="cbtn" onclick="sgList()">‹ Back</button></div>' +
      (SG.muted.length ? '<div class="sgm" style="margin-top:14px"><b>Muted senders</b>' + SG.muted.map(function (m, i) { return '<div class="sgc" style="align-items:center"><span>' + sgE(m) + '</span><button onclick="sgUnmute(' + i + ')">Unmute</button></div>'; }).join('') + '</div>' : '');
    drawer('Mailboxes', h);
  };
  window.sgAdd = function () {
    var v = document.getElementById('sg_id').value.trim(), b = document.getElementById('sg_cn'); if (!v) return ldToast('Paste the sheet ID first', 1); b.disabled = true;
    api('sgConnect', { add: v }).then(function (o) { ldToast('Connected: ' + o.name + ' ✓'); sgLoad(sgBoxes); }).catch(function (e) { b.disabled = false; ldToast(msg(e), 1); });
  };
  window.sgRemove = function (i) { var b = SG.boxes[i]; if (!b || !confirm('Disconnect ' + b.name + '?')) return; api('sgConnect', { remove: b.id }).then(function () { sgLoad(sgBoxes); }).catch(function (e) { ldToast(msg(e), 1); }); };
  window.sgUnmute = function (i) { api('sgAct', { act: 'unmute', email: SG.muted[i] }).then(function () { sgLoad(sgBoxes); }).catch(function (e) { ldToast(msg(e), 1); }); };
  setInterval(function () { if (typeof D !== 'undefined' && D && !document.hidden && Date.now() - SGAT > (SG ? 600000 : 60000)) sgLoad(); sgBadge(); }, 1000);
  // ── LMI-SUGGEST end

  // ── LMI-SEEN start
  var sncss = document.createElement('style');
  sncss.textContent = '.sgs{display:block;width:100%;margin:-4px 0 14px;border:1px solid #CBD5E1;background:#F8FAFC;border-radius:8px;padding:10px;font:600 13px Poppins,system-ui,sans-serif;color:#0B1F4B;cursor:pointer}' +
    '#sgundo{position:fixed;left:12px;right:12px;bottom:86px;max-width:420px;margin:0 auto;z-index:99999;display:flex;align-items:center;gap:12px;background:#0B1F4B;color:#fff;border-radius:10px;padding:12px 14px;font:500 13px Poppins,system-ui,sans-serif;box-shadow:0 6px 20px rgba(11,21,48,.35)}#sgundo span{flex:1}#sgundo button{border:0;background:#FFEB3B;color:#0B1530;border-radius:8px;padding:8px 14px;font:700 13px Poppins,system-ui,sans-serif;cursor:pointer}';
  document.head.appendChild(sncss);
  var SNLIST = window.sgList, SNOPEN = window.sgOpen, SNT = 0;
  function snCross(fn) { var b = document.querySelector('#cld .drh button'); if (!b) return; b.removeAttribute('onclick'); b.onclick = fn; b.setAttribute('aria-label', 'Seen, remove and close'); }
  function snBtn(cls, text, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; b.onclick = fn; return b; }
  function snBar(text, undo) {
    var old = document.getElementById('sgundo'); if (old) old.remove(); clearTimeout(SNT);
    var d = document.createElement('div'); d.id = 'sgundo'; var s = document.createElement('span'); s.textContent = text; d.appendChild(s);
    d.appendChild(snBtn('', 'Undo', function () { d.remove(); undo(); })); document.body.appendChild(d);
    SNT = setTimeout(function () { d.remove(); }, 8000);
  }
  function snReload(tries) { if (SGBUSY && tries > 0) return setTimeout(function () { snReload(tries - 1); }, 1000); sgLoad(function () {}); }
  function snRemove(list, stay) {
    if (!list.length) return calClose();
    var ids = list.map(function (x) { return x.id; }), before = SG.items.slice();
    SG.items = SG.items.filter(function (y) { return ids.indexOf(y.id) < 0; }); SGCUR = null; sgBadge(); paint();
    if (stay && SG.items.length) sgList(); else calClose();
    function back() { SG.items = before; sgBadge(); paint(); }
    var saved = api('sgSeen', { ids: ids });
    saved.then(function () { snReload(5); }).catch(function (e) { var u = document.getElementById('sgundo'); if (u) u.remove(); back(); ldToast('Not removed: ' + msg(e), 1); });
    snBar(ids.length > 1 ? ids.length + ' notifications removed' : 'Notification removed', function () {
      back(); saved.then(function () { return api('sgSeen', { ids: ids, undo: true }); }).then(function () { snReload(5); }).catch(function (e) { ldToast(msg(e), 1); });
    });
  }
  window.sgList = function () {
    SNLIST.apply(this, arguments);
    if (!SG || !SG.items.length) return;
    var shown = SG.items.slice(), cards = document.querySelectorAll('#cld button.sgi'), foot = document.querySelector('#cld .sgf');
    [].forEach.call(cards, function (c, i) { if (shown[i]) c.parentNode.insertBefore(snBtn('sgs', '✓ Seen – remove', function () { snRemove([shown[i]], true); }), c.nextSibling); });
    if (foot) {
      [].forEach.call(foot.querySelectorAll('button'), function (b) { if (b.textContent === 'Close') b.textContent = 'Keep for later'; });
      var all = snBtn('cbtn pr', shown.length > 1 ? '✓ Seen all – clear' : '✓ Seen – clear', function () { snRemove(shown, false); });
      all.style.flexBasis = '100%'; foot.insertBefore(all, foot.firstChild);
    }
    snCross(function () { snRemove(shown, false); });
  };
  window.sgOpen = function (i) {
    SNOPEN.apply(this, arguments);
    var x = SG && SG.items[i]; if (!x) return;
    [].forEach.call(document.querySelectorAll('#cld .sgf button'), function (b) {
      if (b.textContent === 'Not needed') { b.textContent = '✓ Seen – remove'; b.removeAttribute('onclick'); b.onclick = function () { snRemove([x], true); }; }
    });
    snCross(function () { snRemove([x], false); });
  };
  // ── LMI-SEEN end

  // ── LMI-AVAIL start (unavailability, working hours, 15-minute gap warnings)
  SRC.x = ['Unavailable', '#9F1239', 'cx']; LAY.x = 1;
  var acss = document.createElement('style');
  acss.textContent = '#view .cav{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:8px}@media(min-width:760px){#view .ctop .cav{display:flex;order:3;flex-basis:100%}}' +
    '#view .cit.cx,#cld .cdd.cx{border-left-color:#9F1239;background:repeating-linear-gradient(135deg,#fff,#fff 7px,#FFF1F3 7px,#FFF1F3 14px)}#view .cdc .e.cx{background:#9F1239}' +
    '@media(min-width:760px){#view .clay{grid-template-columns:repeat(5,minmax(0,1fr))}}' +
    '#cld .avent{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:10px;border:1px solid #E2E8F0;border-radius:10px;padding:10px;min-width:0}#cld .avent>*{min-width:0}#cld .avent .full{grid-column:1/-1}' +
    '#cld .avdays{grid-column:1/-1;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}#cld .avdays button{border:1px solid #E2E8F0;background:#fff;border-radius:8px;padding:9px 0;font:600 12px Poppins,system-ui,sans-serif;color:#334155;cursor:pointer}#cld .avdays button.on{background:#0B1F4B;border-color:#0B1F4B;color:#fff}' +
    '#cld .avslot{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 40px;gap:8px}#cld .avslot .cbtn{padding:0}' +
    '#cld .avh{display:grid;grid-template-columns:70px minmax(0,1fr) minmax(0,1fr);gap:8px;align-items:center;margin:0 0 6px}#cld .avh label{display:flex;gap:6px;align-items:center;font:600 13px Poppins,system-ui,sans-serif}#cld .avh label input{width:auto}' +
    '#cld .avh input[type=time]{width:100%;box-sizing:border-box;border:1px solid #E2E8F0;border-radius:8px;padding:8px;font:13px Poppins,system-ui,sans-serif}#cld .avh input:disabled{opacity:.35}';
  document.head.appendChild(acss);
  var AV = null, AVED = null, AVPEND = null;
  var AVWK = [1, 2, 3, 4, 5, 6, 0];
  function avHm(m) { m = Math.min(1439, m); return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2); }
  function avMn(t) { return t === '23:59' ? 1440 : +t.slice(0, 2) * 60 + +t.slice(3, 5); }
  function avT(t) { return t === '24:00' || t === '23:59' ? 'midnight' : t12(t); }
  function avLong(d) { return dlab(d) + ' ' + d.slice(0, 4); }
  function avSum(b) {
    return b.parts.map(function (p) {
      var w = p.days.length ? 'Every ' + AVWK.filter(function (d) { return p.days.indexOf(d) >= 0; }).map(function (d) { return DNS[d]; }).join(', ') + ' from ' + avLong(p.from) + (p.to ? ' to ' + avLong(p.to) : '')
        : p.to === p.from ? avLong(p.from) : (p.allDay ? '' : 'Daily ') + avLong(p.from) + ' to ' + avLong(p.to);
      return w + ' · ' + (p.allDay ? 'whole day' : p.slots.map(function (s) { return avT(s[0]) + '–' + avT(s[1]); }).join(', '));
    });
  }
  function avFail(e) { var m = msg(e); ldToast(/unknown|api/i.test(m) ? 'Availability is not set up on the server yet' : m, 1); }
  function avReload(o) { if (o && o.state) AV = o.state; KEY = ''; load(true); }
  function avSyncNote(o) { return o && o.sync && o.sync.error ? ' (15-min gaps will update shortly)' : ''; }
  function avNeed(fn) { drawer('Unavailability', '<div class="note">Loading…</div>'); api('avList', {}).then(function (o) { AV = o; fn(); }).catch(function (e) { calClose(); avFail(e); }); }

  function avPanel() {
    var h = '<div class="sub">Blocked time shows as just “Busy” in Google Calendar and Zoho Bookings. Your reason is visible only here. ' + AV.gap + ' minutes are also kept free before and after every meeting.</div>';
    if (!AV.google) h += '<div class="cwarn">Google Calendar is not connected, so Zoho Bookings will not see these blocks.</div>';
    h += '<button class="cbtn pr" style="width:100%;margin:0 0 10px" onclick="avNew()">＋ Add unavailability</button>';
    h += AV.blocks.length ? AV.blocks.map(function (b, i) {
      return '<div class="cdd cx"><div class="h">' + esc(b.reason || 'Unavailable') + '</div><div class="s">' + avSum(b).map(esc).join('<br>') + (b.skip.length ? '<br>Except: ' + b.skip.map(function (d) { return esc(dlab(d)); }).join(', ') : '') + (b.synced ? '' : '<br><b>Not sent to Google</b>') +
        '</div><div class="b"><button class="cbtn" onclick="avEdit(' + i + ')">✎ Edit</button><button class="cbtn" style="color:var(--bad)" onclick="avRemoveAt(' + i + ')">Delete</button></div></div>';
    }).join('') : '<div class="note">No unavailability added yet.</div>';
    drawer('Unavailability', h + '<div class="lact"><button class="cbtn" onclick="calClose()">Close</button></div>');
  }
  window.avOpen = function () { avNeed(avPanel); };
  window.avBack = function () { avPanel(); };

  function avBlank(d) { return { from: d || today(), to: '', days: [], allDay: true, slots: [] }; }
  function avKind(p) { return p.days.length ? 'week' : p.to && p.to !== p.from ? 'range' : 'day'; }
  function avSlotRow(s) { return '<div class="avslot"><input type="time" class="avs" aria-label="From" value="' + (s ? s[0] : '13:00') + '"><input type="time" class="ave" aria-label="To" value="' + (s ? (s[1] === '24:00' ? '23:59' : s[1]) : '14:00') + '"><button type="button" class="cbtn" onclick="avSlotDel(this)" aria-label="Remove slot">✕</button></div>'; }
  function avEntry(p) {
    var k = p.kind || avKind(p);
    return '<div class="avent"><label class="full"><span>Type</span><select class="avk" onchange="avKindSet(this)">' + [['day', 'One day'], ['range', 'Date range (every day in it)'], ['week', 'Weekly repeat']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === k ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>' +
      '<label class="avfw"><span class="avfl">Date</span><input type="date" class="avf" value="' + p.from + '"></label>' +
      '<label class="avtw"><span class="avtl">To</span><input type="date" class="avt" value="' + (p.to || '') + '"></label>' +
      '<div class="avdays">' + AVWK.map(function (d) { return '<button type="button" data-d="' + d + '" class="' + (p.days.indexOf(d) >= 0 ? 'on' : '') + '" onclick="this.classList.toggle(\'on\')">' + DNS[d] + '</button>'; }).join('') + '</div>' +
      '<label class="chk full"><input type="checkbox" class="ava" onchange="avAll(this)"' + (p.allDay ? ' checked' : '') + '><span>Whole day</span></label>' +
      '<div class="full avslots">' + (p.slots.length ? p.slots : [null]).map(avSlotRow).join('') + '<button type="button" class="cbtn avmore" onclick="avSlotAdd(this)" style="margin-top:8px">＋ Another time slot</button></div>' +
      '<button type="button" class="cbtn full avrm" onclick="avEntryDel(this)">Remove this entry</button></div>';
  }
  function avShow() {
    [].forEach.call(document.querySelectorAll('#cld .avent'), function (n) {
      var k = n.querySelector('.avk').value, all = n.querySelector('.ava').checked;
      n.querySelector('.avtw').style.display = k === 'day' ? 'none' : '';
      n.querySelector('.avfw').style.gridColumn = k === 'day' ? '1/-1' : '';
      n.querySelector('.avfl').textContent = k === 'day' ? 'Date' : k === 'week' ? 'Starting' : 'From';
      n.querySelector('.avtl').textContent = k === 'week' ? 'Until (blank = no end)' : 'To';
      n.querySelector('.avdays').style.display = k === 'week' ? '' : 'none';
      n.querySelector('.avslots').style.display = all ? 'none' : 'contents';
      [].forEach.call(n.querySelectorAll('.avslots>*'), function (c) { c.style.display = all ? 'none' : ''; if (c.classList.contains('avmore')) c.style.gridColumn = '1/-1'; });
      n.querySelector('.avrm').style.display = document.querySelectorAll('#cld .avent').length > 1 ? '' : 'none';
    });
  }
  function avForm(b) {
    drawer(AVED ? 'Edit unavailability' : 'Add unavailability', '<div class="cfrm"><label class="full"><span>Reason (optional, only you see it)</span><input id="av_r" maxlength="200" placeholder="e.g. Travel, personal work, lunch"></label>' +
      '<div class="full" id="av_list" style="grid-column:1/-1;display:grid;gap:10px">' + b.parts.map(avEntry).join('') + '</div>' +
      '<button type="button" class="cbtn full" style="grid-column:1/-1" onclick="avEntryAdd()">＋ Add another date or entry</button></div>' +
      '<div class="lact"><button class="cbtn" onclick="avBack()">Back</button><button class="cbtn pr" id="av_sv" onclick="avSaveGo()">Save</button></div>');
    document.getElementById('av_r').value = b.reason || ''; avShow();
  }
  window.avNew = function (d) { AVED = null; avForm({ reason: '', parts: [avBlank(d || DAYSEL || today())] }); };
  window.avEdit = function (i) { var b = AV.blocks[i]; if (!b) return; AVED = b; avForm(b); };
  window.avKindSet = avShow; window.avAll = avShow;
  window.avSlotAdd = function (btn) { btn.insertAdjacentHTML('beforebegin', avSlotRow(['16:00', '17:00'])); avShow(); };
  window.avSlotDel = function (btn) { var row = btn.parentNode; if (row.parentNode.querySelectorAll('.avslot').length > 1) row.remove(); else ldToast('Keep one slot, or tick “Whole day”', 1); };
  window.avEntryAdd = function () { document.getElementById('av_list').insertAdjacentHTML('beforeend', avEntry(avBlank())); avShow(); };
  window.avEntryDel = function (btn) { btn.closest('.avent').remove(); avShow(); };

  function avRead() {
    var parts = [].map.call(document.querySelectorAll('#cld .avent'), function (n) {
      var k = n.querySelector('.avk').value, from = n.querySelector('.avf').value, to = n.querySelector('.avt').value, all = n.querySelector('.ava').checked;
      var days = k === 'week' ? [].map.call(n.querySelectorAll('.avdays button.on'), function (x) { return +x.getAttribute('data-d'); }) : [];
      if (!from) throw new Error('Pick the date');
      if (k === 'range' && !to) throw new Error('Pick the “To” date');
      if (k === 'week' && !days.length) throw new Error('Tap at least one weekday');
      if (k !== 'day' && to && to < from) throw new Error('The end date is before the start date');
      var slots = all ? [] : [].map.call(n.querySelectorAll('.avslot'), function (r) {
        var s = r.querySelector('.avs').value, e = r.querySelector('.ave').value; if (e === '00:00') e = '23:59';
        if (!s || !e || e <= s) throw new Error('Each time slot needs an end time after its start time'); return [s, e];
      });
      return { from: from, to: k === 'day' ? from : to, days: days, allDay: all, slots: slots };
    });
    return { id: AVED ? AVED.id : '', reason: document.getElementById('av_r').value.trim(), parts: parts, skip: AVED ? AVED.skip : [] };
  }
  function avSend(p, b) {
    var label = b.textContent; b.disabled = true; b.textContent = 'Saving…';
    api('avSave', p).then(function (o) {
      if (!o.saved) return avClash(p, o);
      AV = o.state; avReload(); avPanel(); ldToast((o.google ? 'Saved ✓ Zoho Bookings will show this time as busy' : 'Saved in the tracker only') + avSyncNote(o));
    }).catch(function (e) { b.disabled = false; b.textContent = label; avFail(e); });
  }
  window.avSaveGo = function () { var p; try { p = avRead(); } catch (e) { return ldToast(e.message, 1); } avSend(p, document.getElementById('av_sv')); };
  function avClash(p, o) {
    AVPEND = p;
    drawer('Meetings in this time', '<div class="cwarn">' + (o.clash.length + o.more) + ' meeting' + (o.clash.length + o.more > 1 ? 's are' : ' is') + ' already booked in the time you want to block. Nothing is saved yet. Saving the block does not cancel or move them.</div>' +
      o.clash.map(function (m, i) {
        DREG['avc' + i] = { id: m.id, src: m.src };
        return '<div class="cdd ' + SRC[m.src][2] + '"><div class="h">' + esc(m.title) + '</div><div class="s">' + esc(avLong(m.date)) + ' · ' + (m.st ? t12(m.st) + ' – ' + avT(m.en) : 'All day') + '</div><div class="b">' +
          (m.src === 'z' ? '<a class="cbtn" target="_blank" rel="noopener" href="https://bookings.zoho.in/">Reschedule in Zoho ↗</a>' : m.st ? '<button class="cbtn" onclick="calEdit(\'avc' + i + '\')">Reschedule</button>' : '') + '</div></div>';
      }).join('') + (o.more ? '<div class="note">…and ' + o.more + ' more.</div>' : '') +
      '<div class="lact"><button class="cbtn" onclick="avRevise()">Change block</button><button class="cbtn pr" id="av_any" onclick="avAnyway()">Save block anyway</button></div>');
  }
  window.avRevise = function () { var p = AVPEND; avForm(p); };
  window.avAnyway = function () { var p = JSON.parse(JSON.stringify(AVPEND)); p.force = true; avSend(p, document.getElementById('av_any')); };

  function avDelete(id, date, ask, then) {
    if (!confirm(ask)) return;
    ldToast('Removing…');
    api('avDel', { id: id, date: date }).then(function (o) { AV = o.state; avReload(); then(); ldToast('Removed ✓' + avSyncNote(o)); }).catch(avFail);
  }
  window.avRemoveAt = function (i) { var b = AV.blocks[i]; if (b) avDelete(b.id, '', 'Delete “' + (b.reason || 'Unavailable') + '”' + (b.parts.length > 1 || b.parts[0].to !== b.parts[0].from ? ' with all its dates' : '') + '?', avPanel); };
  window.avFromItem = function (key, what) {
    var x = get(key); if (!x) return; var bid = x.e.bid, date = x.date;
    if (what === 'date') return avDelete(bid, date, 'Free up ' + avLong(date) + ' only? The other dates stay blocked.', calClose);
    if (what === 'all') return avDelete(bid, '', 'Delete this unavailability' + (x.e.repeat ? ' with all its dates' : '') + '?', calClose);
    avNeed(function () { var b = AV.blocks.filter(function (y) { return y.id === bid; })[0]; if (!b) { avPanel(); return ldToast('This block has changed — pick it from the list', 1); } AVED = b; avForm(b); });
  };

  // working hours
  window.avHoursOpen = function () {
    avNeed(function () {
      var h = AV.hours;
      drawer('Working hours', '<div class="sub">Nothing can be booked outside these hours from the tracker or a guest reschedule link. Zoho Bookings keeps its own working hours, so set the same hours there too, or tick the box below.</div>' +
        AVWK.map(function (d) {
          var x = h.days[d];
          return '<div class="avh" data-d="' + d + '"><label><input type="checkbox" onchange="avDayTick(this)"' + (x ? ' checked' : '') + '>' + DNS[d] + '</label><input type="time" class="avs" value="' + avHm(x ? x[0] : 600) + '"' + (x ? '' : ' disabled') + '><input type="time" class="ave" value="' + avHm(x ? x[1] : 1140) + '"' + (x ? '' : ' disabled') + '></div>';
        }).join('') + '<button type="button" class="cbtn" onclick="avCopy()">Copy Monday’s hours to all working days</button>' +
        '<div class="cfrm" style="margin-top:10px"><label class="chk full"><input type="checkbox" id="av_z"' + (h.zoho ? ' checked' : '') + '><span>Also send off-hours to Zoho Bookings (adds repeating “Busy” entries to your Google calendar)</span></label></div>' +
        '<div class="lact"><button class="cbtn" onclick="calClose()">Cancel</button><button class="cbtn pr" id="av_hs" onclick="avHoursSave()">Save</button></div>');
    });
  };
  window.avDayTick = function (c) { [].forEach.call(c.closest('.avh').querySelectorAll('input[type=time]'), function (i) { i.disabled = !c.checked; }); };
  window.avCopy = function () {
    var m = document.querySelector('#cld .avh[data-d="1"]');
    [].forEach.call(document.querySelectorAll('#cld .avh'), function (r) { if (!r.querySelector('input[type=checkbox]').checked) return; r.querySelector('.avs').value = m.querySelector('.avs').value; r.querySelector('.ave').value = m.querySelector('.ave').value; });
  };
  window.avHoursSave = function () {
    var days = [], bad = '';
    [].forEach.call(document.querySelectorAll('#cld .avh'), function (r) {
      var d = +r.getAttribute('data-d'), on = r.querySelector('input[type=checkbox]').checked, s = r.querySelector('.avs').value, e = r.querySelector('.ave').value; if (e === '00:00') e = '23:59';
      if (on && (!s || !e || e <= s)) bad = DNS[d] + ': end time must be after start time';
      days[d] = on ? [avMn(s || '10:00'), avMn(e || '19:00')] : null;
    });
    if (bad) return ldToast(bad, 1);
    var b = document.getElementById('av_hs'); b.disabled = true; b.textContent = 'Saving…';
    api('avHours', { days: days, zoho: document.getElementById('av_z').checked }).then(function (o) { avReload(o); calClose(); ldToast('Working hours saved ✓'); })
      .catch(function (e) { b.disabled = false; b.textContent = 'Save'; avFail(e); });
  };

  // hook into the calendar screens
  var _avHead = head;
  head = function () { return _avHead().replace(/<\/div>$/, '<div class="cav"><button class="cbtn" onclick="avOpen()">⛔ Unavailability</button><button class="cbtn" onclick="avHoursOpen()">Working hours</button></div></div>'); };
  var _avDetail = detail;
  detail = function (x, key) {
    if (x.src !== 'x') return _avDetail(x, key);
    return '<div class="cdd cx"><div class="h">' + esc(x.title) + '</div><div class="s">' + (x.allDay ? 'Whole day' : t12(x.st) + ' – ' + avT(x.en)) + ' · ' + esc(avLong(x.date)) + (x.e.repeat ? '<br>Part of a multi-date block' : '') + '</div><div class="b">' +
      '<button class="cbtn" onclick="avFromItem(\'' + key + '\',\'edit\')">✎ Edit block</button>' + (x.e.repeat ? '<button class="cbtn" onclick="avFromItem(\'' + key + '\',\'date\')">Free this date only</button>' : '') +
      '<button class="cbtn" style="color:var(--bad)" onclick="avFromItem(\'' + key + '\',\'all\')">Delete</button></div></div>';
  };
  var _avDay = dayItems;
  dayItems = function (d) { return _avDay(d) + (d >= today() ? '<div style="margin-top:8px"><button class="cbtn" onclick="avDayBlock(\'' + d + '\')">⛔ Mark me unavailable on this day</button></div>' : ''); };
  window.avDayBlock = function (d) { avNeed(function () { AVED = null; avForm({ reason: '', parts: [avBlank(d)] }); }); };
  var _avApi = api;
  api = function (name, d) {
    var pr = _avApi(name, d);
    if (name !== 'calSave3') return pr;
    return pr.catch(function (e) {
      var m = String(e && e.message || ''); if (m.indexOf('LMI-CLASH') !== 0) throw e;
      if (!confirm('Please check before saving:\n' + m.slice(9) + '\n\nSave this meeting anyway?')) throw new Error('Not saved — change the time and save again');
      var f = {}; Object.keys(d).forEach(function (k) { f[k] = d[k]; }); f.force = true; return _avApi(name, f);
    });
  };
  // ── LMI-AVAIL end

  // ── LMI-FUMSG start (follow-up message on a lead card → WhatsApp)
  var fmcss = document.createElement('style');
  fmcss.textContent = '#cld .fmh{background:#F1F5FB;border-radius:8px;padding:9px 11px;margin:0 0 10px;font:12.5px/1.5 Poppins,system-ui,sans-serif;color:#334155;max-height:140px;overflow:auto;overflow-wrap:anywhere}#cld .fmh b{color:#0B1530}' +
    '#cld .fmc{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}#cld .fmc .cbtn{min-height:34px;padding:5px 11px;font-size:12px}#cld #fm_t{min-height:190px;resize:vertical;line-height:1.5}' +
    '#cld .fmf{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}#cld .fmf .cbtn{flex:1 1 110px;min-height:44px}#cld .fmf .go{flex-basis:100%;background:#128C4B;border-color:#128C4B;color:#fff}';
  document.head.appendChild(fmcss);
  var FM = null;
  var FMKIND = [['auto', 'Suggested'], ['call', 'After call'], ['met', 'After meeting'], ['shown', 'After presentation'], ['miss', 'Couldn’t connect'], ['blank', 'Write my own']];
  function fmName(t) {
    var w = String(t || '').split(/\s+[-–—|]\s+|\(|\/|,/)[0].trim().split(/\s+/);
    while (w.length > 1 && (/^(vv|li|lmi|lead|iitf|mr|mrs|ms|dr|shri|smt|ca|adv)\.?$/i.test(w[0]) || w[0].replace(/\./g, '').length < 2)) w.shift();
    var n = w[0] || ''; return n ? n.charAt(0).toUpperCase() + n.slice(1) : '';
  }
  function fmUps(x) { return ((D.leadUps || {})[x.row] || []).filter(function (u) { return u && u.x; }); }
  // the lead's own notes are private: they only choose the wording, they are never copied into the message
  function fmNote(x) {
    var l = fmUps(x).filter(function (u) { return !/^(WhatsApp message|Meeting set|Follow-up rescheduled)/i.test(u.x); });
    return String(l.length ? l[l.length - 1].x : x.up || '');
  }
  function fmKind(x) {
    var n = fmNote(x), s = String(x.stage || '');
    if (/not (picked|answer|reachable|available)|did ?n.?t (pick|answer)|no (answer|response)|could ?n.?t (connect|reach)|busy|driving|switched off|call(ed)? (me )?(back|later)/i.test(n)) return 'miss';
    if (/present/i.test(s)) return 'shown';
    if (/\bmet\b/i.test(s)) return 'met';
    return 'call';
  }
  function fmText(x, kind) {
    var hi = 'Hi ' + (fmName(x.title) || 'there') + ',\n\n', sign = '\n\nRegards,\nSanjeev Kumar\nList My India™\nwww.listmyindia.com';
    if (kind === 'auto') kind = fmKind(x);
    if (kind === 'blank') return hi + sign;
    var all = fmUps(x).map(function (u) { return u.x; }).join(' ') + ' ' + (x.up || '');
    var topic = /growth partner/i.test(all) ? 'the Growth Partner opportunity with List My India' : /franchise/i.test(all) ? 'the List My India franchise opportunity' : 'List My India';
    var body = {
      call: 'It was nice speaking with you. I am following up on our conversation about ' + topic + '.\n\nPlease let me know if you have any questions, or a good time for us to talk again.',
      met: 'Thank you for your time when we met. I hope the idea behind ' + topic + ' was clear.\n\nDo you have any questions? I would be happy to discuss the next step whenever convenient.',
      shown: 'Thank you for going through our presentation on ' + topic + '.\n\nI would like to hear your thoughts. When would be a good time to discuss your questions and the next step?',
      miss: 'I tried to connect with you about ' + topic + ' but we could not talk properly.\n\nPlease share a time that suits you and I will call.'
    }[kind];
    return hi + body + sign;
  }
  function fmDraft(row, v) {
    try { var k = 'lmiFuDraft' + row; if (v === undefined) return localStorage.getItem(k) || ''; if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {}
    return '';
  }
  function fmNum(m) { m = String(m || '').replace(/\D/g, ''); if (m.length === 11 && m.charAt(0) === '0') m = m.slice(1); if (m.length === 10) m = '91' + m; return m.length >= 11 && m.length <= 15 ? m : ''; }
  window.fmOpen = function (key) {
    var x = get(key); if (!x) return; FM = x;
    var ups = fmUps(x).slice(-3).reverse(), hist = ups.length ? ups.map(function (u) { return '<b>' + esc(u.d ? dlab(u.d) : 'Earlier') + ':</b> ' + esc(u.x); }).join('<br>') : x.up ? esc(x.up) : 'No updates yet.';
    var saved = fmDraft(x.row);
    drawer('Follow-up message — ' + x.title,
      '<div class="fmh"><b>Stage:</b> ' + esc(x.stage || '—') + '<br>' + hist + '<br><small>Your notes, for reference. They are not added to the message.</small></div>' +
      '<div class="fmc">' + FMKIND.map(function (k) { return '<button type="button" class="cbtn" onclick="fmUse(\'' + k[0] + '\')">' + k[1] + '</button>'; }).join('') + '</div>' +
      '<div class="cfrm"><label class="full"><span>Message (edit freely)</span><textarea id="fm_t" rows="9" maxlength="1500" oninput="fmKeep()"></textarea></label>' +
      '<label class="full"><span>WhatsApp number</span><input id="fm_m" inputmode="tel" placeholder="Leave blank to choose the chat in WhatsApp"></label>' +
      '<label class="chk full"><input type="checkbox" id="fm_s" checked><span>Save this as a dated update on the lead</span></label>' +
      '<label class="full"><span>Next follow-up date (blank = no change)</span><input type="date" id="fm_d" min="' + today() + '"></label></div>' +
      '<div class="fmf"><button class="cbtn go" onclick="fmSend()">Open in WhatsApp</button><button class="cbtn" onclick="fmCopy()">Copy text</button><button class="cbtn" onclick="fmBack()">‹ Back</button></div>');
    document.getElementById('fm_t').value = saved || fmText(x, 'auto');
    document.getElementById('fm_m').value = x.mob || '';
    FM.auto = saved ? '' : document.getElementById('fm_t').value;
  };
  window.fmKeep = function () { if (FM) fmDraft(FM.row, document.getElementById('fm_t').value); };
  window.fmUse = function (kind) {
    var t = document.getElementById('fm_t'); if (!t || !FM) return;
    if (t.value.trim() && t.value !== FM.auto && !confirm('Replace the message you have typed?')) return;
    t.value = FM.auto = fmText(FM, kind); fmDraft(FM.row, ''); if (kind === 'blank') { var at = t.value.indexOf('\n\n') + 2; t.focus(); t.setSelectionRange(at, at); }
  };
  window.fmBack = function () { if (!FM) return calClose(); DREG.fm = FM; drawer(FM.title, detail(FM, 'fm')); };
  window.fmCopy = function () {
    var t = document.getElementById('fm_t');
    var old = function () { t.select(); try { document.execCommand('copy'); ldToast('Copied ✓'); } catch (e) { ldToast('Select the text and copy it', 1); } };
    if (navigator.clipboard) navigator.clipboard.writeText(t.value).then(function () { ldToast('Copied ✓'); }, old); else old();
  };
  window.fmSend = function () {
    var x = FM, text = document.getElementById('fm_t').value.trim(); if (!x) return;
    if (!text) return ldToast('Type a message first', 1);
    var raw = document.getElementById('fm_m').value.trim(), num = fmNum(raw); if (raw && !num) return ldToast('Check the WhatsApp number', 1);
    var keep = document.getElementById('fm_s').checked, next = document.getElementById('fm_d').value;
    window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    fmDraft(x.row, ''); calClose();
    if (!keep && !next) return;
    var short = text.replace(/\n+Regards,[\s\S]*$/, '').replace(/\s+/g, ' ').slice(0, 500);
    var job = Promise.resolve();
    if (keep) job = job.then(function () { return leadApi('leadUp', { r: x.row, add: 'WhatsApp message: ' + short, dt: today() }); });
    if (next) job = job.then(function () { return leadApi('leadSave', { r: x.row, v: { 'Next follow-up': next } }); });
    job.then(function () { paint(); ldToast(next ? 'Saved ✓ next follow-up ' + dlab(next) : 'Update saved ✓'); })
      .catch(function (e) { ldToast('WhatsApp opened, but the lead was not updated: ' + msg(e), 1); });
  };
  var _fmDetail = detail;
  detail = function (x, key) {
    var h = _fmDetail(x, key);
    if (x.src !== 'f') return h;
    return h.replace(/<\/div><\/div>$/, '<button class="cbtn pr" style="flex:1 1 100%" onclick="fmOpen(\'' + key + '\')">✍ Write follow-up message</button></div></div>');
  };
  // ── LMI-FUMSG end

  // ── WhatsApp agenda (opens WhatsApp with the text pre-filled; pick “Message yourself” or any chat)
  window.calWa = function () {
    var td = today(), l = onDay(items(), td), f = fus(), ev = l.filter(function (x) { return x.src !== 'f' && x.src !== 'x'; }), due = f.filter(function (x) { return x.date === td; }), ov = f.filter(function (x) { return x.over; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var t = ['*Agenda — ' + dlab(td) + '*', '', '*Meetings (' + ev.length + ')*'];
    if (ev.length) ev.forEach(function (x) { t.push('• ' + (x.allDay ? 'All day' : t12(x.st)) + ' — ' + x.title + (x.e && x.e.meet ? ' ' + x.e.meet : '')); }); else t.push('• none');
    t.push('', '*Follow-ups due today (' + due.length + ')*'); if (due.length) due.forEach(function (x) { t.push('• ' + x.title + (x.stage ? ' (' + x.stage + ')' : '')); }); else t.push('• none');
    t.push('', '*Overdue (' + ov.length + ')*'); if (ov.length) ov.slice(0, 15).forEach(function (x) { t.push('• ' + x.title + ' — due ' + dlab(x.date)); }); else t.push('• none'); if (ov.length > 15) t.push('• …and ' + (ov.length - 15) + ' more');
    window.open('https://wa.me/?text=' + encodeURIComponent(t.join('\n')), '_blank', 'noopener');
  };

  // ── navigation
  window.calView = function (v) { V = v; KEY = ''; load(); paint(); };
  window.calNav = function (n) { var a = ANCH || today(); if (V === 'week') ANCH = add(a, 7 * n); else { var d = pdt(a.slice(0, 8) + '01'); d.setUTCMonth(d.getUTCMonth() + n); ANCH = ymd(d); } load(); paint(); };
  window.calToday = function () { ANCH = ''; DAYSEL = ''; load(); paint(); };
  window.calLay = function (k) { LAY[k] = LAY[k] ? 0 : 1; paint(); };
  window.calRefresh = function () { KEY = ''; CD = null; paint(); load(true); };

  var _render = render;
  render = function () {
    if (TAB !== 'cal') return _render.apply(this, arguments);
    charts.forEach(function (c) { c.destroy(); }); charts = [];
    var v = document.getElementById('view'); v.innerHTML = html(); load();
  };
  if (D) { try { buildShell(); } catch (e) {} }
})();
