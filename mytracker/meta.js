/* List My India™ — Founder Tracker add-on: META tab (v4, 26 Dec 2026)
 * Loaded by one line before navgroups.js in mytracker/dash.html:  <script src="meta.js?v=1"></script>
 * Opens at once with the figures last seen in this browser (IndexedDB lmiTrackerCache, deleted by Log out), then brings new ones in behind:
 * the ads and the Page / Instagram figures come separately. A little after the tracker opens they are fetched quietly, before the tab is opened.
 * Data = POST api=metaData / metaSet / metaConnect / metaDisconnect (zzzMeta.js). Scheduling of posts stays in the Posts tab.
 */
(function () {
  if (typeof TABS === 'undefined' || typeof render !== 'function') return;
  if (!TABS.some(function (t) { return t[0] === 'meta'; })) TABS.push(['meta', 'Meta (FB & Insta)']);
  if (typeof ICON !== 'undefined') ICON.meta = '<path d="M3 15c0-5 2-8 4.5-8 4 0 5 10 9 10 2.5 0 4.5-2 4.5-5.500S19.5 7 17 7c-4 0-5 10-9.5 10C5 17 3 16.5 3 15z"/>';
  var css = document.createElement('style');
  css.textContent =
    '.mtbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 12px}.mtb1{display:inline-block;border:1px solid var(--line);background:#fff;border-radius:18px;padding:9px 14px;font:600 12.5px Poppins,system-ui,sans-serif;cursor:pointer;color:var(--ink);text-decoration:none}' +
    '.mtb1.on{background:var(--navy);color:#fff;border-color:var(--navy)}.mtb1.pr{background:var(--blue);color:#fff;border-color:var(--blue)}.mtb1.st{color:var(--bad);border-color:#F3C1C1}.mtb1:disabled{opacity:.55}' +
    '.mtw{background:#FFF6C2;border:1px solid #F2D96B;border-radius:12px;padding:10px 12px;font-size:13px;margin:0 0 12px;line-height:1.5;overflow-wrap:anywhere}' +
    '.mtc1{border-top:1px solid var(--line);padding:12px 0}.mtc1:first-child{border-top:0;padding-top:0}.mtc1 .n{font-weight:600;font-size:14px;overflow-wrap:anywhere}.mtc1 .m{font-size:12.5px;color:var(--mute);margin:3px 0 8px;line-height:1.55}' +
    '.mtc1 .m b{color:var(--ink)}.mtc1.sub1{margin-left:12px;padding:10px 0 10px 12px;border-left:3px solid var(--soft)}.mtk{display:inline-block;border-radius:999px;padding:2px 9px;font:600 11.5px Poppins,system-ui,sans-serif;background:#EEF2FA;color:#41507A;margin-right:6px}.mtk.on{background:#E3F6E8;color:#1B7F3B}.mtk.er{background:#FDE7E7;color:var(--bad)}' +
    '.mtpg{display:grid;gap:10px;grid-template-columns:repeat(2,minmax(0,1fr))}@media(min-width:760px){.mtpg{grid-template-columns:repeat(auto-fill,minmax(190px,1fr))}}' +
    '.mtp{display:block;color:var(--ink);text-decoration:none;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:#fff}.mtp .i{aspect-ratio:1/1;background:#EEF2FA;overflow:hidden}.mtp .i img{display:block;width:100%;height:100%;object-fit:cover}.mtp .t{padding:8px 10px;font-size:12px;line-height:1.5}.mtp .c{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-bottom:3px;font-weight:600}' +
    '.mtin{width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:10px;padding:12px;font:14px Poppins,system-ui,sans-serif;margin:8px 0}.mtst{font-size:13.5px;line-height:1.65;padding-left:20px;margin:8px 0}.mtst li{margin-bottom:6px}';
  css.textContent +=
    '.mtch{display:flex;align-items:flex-end;gap:2px;height:120px;border-bottom:1px solid var(--line)}.mtch.lo{height:64px}.mtcb{flex:1 1 0;min-width:0;height:100%;padding:0;border:0;background:none;cursor:pointer;display:flex;flex-direction:column-reverse;align-items:center;justify-content:flex-start;gap:2px;border-radius:6px 6px 0 0;position:relative}.mtcb:hover,.mtcb.on{background:#EEF3FF}.mtcb i{display:block;width:100%;max-width:26px}.mtcb i:last-of-type{border-radius:4px 4px 0 0}.mtcb u{text-decoration:none;font:600 11px Poppins,system-ui,sans-serif;color:var(--ink)}' +
    '.mtax{display:flex;gap:2px;margin:4px 0 0}.mtax span{flex:1 1 0;min-width:0;text-align:center;font-size:10.5px;color:var(--mute);white-space:nowrap;overflow:visible}.mtlg{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;color:var(--mute);margin:0 0 10px}.mtlg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px}.mtct{font:600 12.5px Poppins,system-ui,sans-serif;margin:14px 0 8px}.mtrd{font-size:12.5px;line-height:1.55;background:#F7F9FF;border-radius:10px;padding:8px 10px;margin-top:10px;min-height:20px}' +
    '.mthd{display:flex;gap:8px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap}.mthd b{font-size:15px;overflow-wrap:anywhere}.mtbu{margin:12px 0 4px}.mtbu .r{display:flex;justify-content:space-between;gap:10px;font-size:12.5px;color:var(--mute);flex-wrap:wrap}.mtbu .r b{color:var(--ink)}.mtbb{position:relative;height:10px;border-radius:6px;background:var(--soft);margin:6px 0}.mtbb i{display:block;height:100%;border-radius:6px;background:var(--blue)}.mtbb em{position:absolute;top:-3px;width:2px;height:16px;background:var(--navy)}' +
    '.mtst3{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0}@media(min-width:760px){.mtst3{grid-template-columns:repeat(4,minmax(0,1fr))}}.mtst3 div{background:#F7F9FF;border-radius:10px;padding:9px 10px;font-size:11.5px;color:var(--mute);line-height:1.4}.mtst3 b{display:block;font-size:17px;color:var(--ink);line-height:1.3}' +
    '.mtads{display:grid;gap:10px;grid-template-columns:1fr}@media(min-width:760px){.mtads{grid-template-columns:repeat(auto-fill,minmax(330px,1fr))}}.mtad{display:flex;gap:12px;border:1px solid var(--line);border-radius:12px;padding:10px;background:#fff}.mtad.win{border-color:var(--good)}.mtad .pi{flex:none;width:112px;height:140px;border-radius:9px;background:#EEF2FA center/contain no-repeat;border:0;padding:0;cursor:zoom-in}.mtad .bd{min-width:0;flex:1;font-size:12.5px;color:var(--mute);line-height:1.6}.mtad .bd>b{display:block;color:var(--ink);font-size:13.5px;overflow-wrap:anywhere;line-height:1.35;margin-bottom:4px}.mtad .bd span b{color:var(--ink)}.mtad .big{font:700 18px Poppins,system-ui,sans-serif;color:var(--ink);display:block;line-height:1.4}' +
    '.mthb{display:grid;grid-template-columns:minmax(76px,auto) 1fr auto;gap:7px 10px;align-items:center;font-size:12.5px}.mthb .b{height:12px;background:var(--soft);border-radius:4px;overflow:hidden}.mthb .b i{display:block;height:100%;background:#2F6BDB;border-radius:0 4px 4px 0}.mthb .v{color:var(--mute);text-align:right}.mthb .v b{color:var(--ink)}.mt2{display:grid;gap:14px 28px}@media(min-width:860px){.mt2{grid-template-columns:1fr 1fr}}' +
    '.mtde summary{cursor:pointer;font:600 12.5px Poppins,system-ui,sans-serif;color:var(--blue);padding:8px 0}.mtde .tbl{margin-top:4px}.mtpb{height:5px;background:var(--soft);border-radius:3px;margin:5px 0;overflow:hidden}.mtpb i{display:block;height:100%;background:#2F6BDB}.mtzm{position:fixed;inset:0;z-index:80;background:rgba(5,19,45,.82);display:flex;align-items:center;justify-content:center;padding:18px;cursor:zoom-out;border:0}.mtzm img{max-width:100%;max-height:100%;border-radius:12px}';
  document.head.appendChild(css);

  var S = { d: null, A: null, P: null, H: null, busy: false, wait: 0, seq: 0, t0: 0, late: '', began: false, err: '', range: '7', pick: '' }, RN = [['today', 'Today'], ['yday', 'Yesterday'], ['7', '7 days'], ['30', '30 days'], ['month', 'This month'], ['all', 'All time']];
  var N = function (v) { return v === null || v === undefined ? '—' : num(v); }, RS = function (v) { return '₹' + Number(v).toLocaleString('en-IN', { minimumFractionDigits: Number(v) % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
  var U = function (u) { return /^https:\/\//.test(u || '') ? esc(u).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29') : ''; };
  function call(api, d, ok, bad) {
    fetch(LMI_API + '?api=' + api, { method: 'POST', credentials: 'omit', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ tok: TOK, d: JSON.stringify(d || {}) }) })
      .then(function (r) { return r.json(); }).then(function (o) { if (!o.ok) throw new Error(o.error); ok(JSON.parse(o.r)); })
      .catch(function (e) { bad(String((e && e.message) || 'Network problem — please try again')); });
  }
  function paint() { if (TAB === 'meta') render(); }
  // ── saved copy in this browser (same small database as the dashboard's own saved copy)
  var KEY = 'meta_' + (typeof EM !== 'undefined' && EM || 'me');
  function idb(mode, f, bad) { if (typeof spdDb !== 'function') return bad(); spdDb(function (db) { if (!db) return bad(); try { f(db.transaction('d', mode).objectStore('d')); } catch (e) { bad(); } }); }
  function keep() { var o = S.A && S.P ? { H: S.H, A: S.A, P: S.P } : null; idb('readwrite', function (s) { if (o) s.put(o, KEY); else s.delete(KEY); }, function () { }); }
  function saved(cb) { idb('readonly', function (s) { var r = s.get(KEY); r.onsuccess = function () { cb(r.result || null); }; r.onerror = function () { cb(null); }; }, function () { cb(null); }); }
  // S.d = what the page draws: S.H (connected, owner, limits) + S.A (ads) + S.P (Page and Instagram)
  function join() {
    if (!S.H) { S.d = null; return; }
    var d = {}, k; for (k in S.H) d[k] = S.H[k];
    d.ads = S.A ? S.A.ads : undefined; d.at = S.A ? S.A.at : ''; d.errs = ((S.A && S.A.errs) || []).concat((S.P && S.P.errs) || []);
    if (S.P) { d.page = S.P.page; d.ig = S.P.ig; d.posts = S.P.posts; d.old = S.P.old; } S.d = d;
  }
  function take(x) {      // an answer, whole or one part of it
    S.H = { connected: x.connected, owner: x.owner, max: x.max, exp: x.exp, miss: x.miss || [] };
    if (!x.connected) { S.A = S.P = null; join(); keep(); return; }
    if (x.ads !== undefined) S.A = { ads: x.ads, at: x.at, t: x.t || 0, errs: x.errs || [] };
    if (x.page) S.P = { page: x.page, ig: x.ig, posts: x.posts, old: x.old, t: x.t || 0, errs: x.ads !== undefined ? [] : x.errs || [] };
    join();
  }
  // brings both parts in side by side; the figures on screen stay until new ones arrive
  function load(fresh) {
    S.began = true; S.late = ''; S.t0 = Date.now(); var seq = ++S.seq; S.wait = 2; paint();
    ['ads', 'page'].forEach(function (part) {
      var go1 = function (f) {
        var was = part === 'ads' ? S.A : S.P;
        call('metaData', { part: part, fresh: f, since: (was && was.t) || 0 }, function (x) {
          if (seq !== S.seq) return;                       // something was changed or refreshed meanwhile: this answer is out of date
          var more = !!x.stale; take(x); if (more) { paint(); return go1(1); }
          if (--S.wait <= 0) { S.wait = 0; if (S.H.connected) keep(); } paint();
        }, function (e) { if (seq !== S.seq) return; S.wait = Math.max(0, S.wait - 1); S.late = e; if (!S.d) S.err = e; paint(); });
      };
      go1(fresh ? 1 : 0);
    });
  }
  function begin() {       // first time: the saved copy, then the server
    if (S.began) return; S.began = true;
    saved(function (o) { if (o && o.H && o.A && o.P && !S.H) { S.H = o.H; S.A = o.A; S.P = o.P; join(); } load(0); });
  }
  function run(api, d, done) {
    if (S.busy) return; S.busy = true; S.err = ''; S.seq++; S.wait = 0; paint();
    call(api, d, function (x) {
      S.busy = false; if (done) ldToast(done);
      if (x.set) { var o = find(x.id); if (o) { o.on = x.on; o.eff = x.eff; o.daily = x.daily; } load(1); } else { S.re = false; take(x); if (S.H.connected) keep(); paint(); }
    }, function (m) { S.busy = false; S.err = m; ldToast(m, 1); if (S.H && S.H.connected && !(S.A && S.P)) load(0); else paint(); });
  }
  window.mtLoad = function () { S.err = ''; load(1); };
  window.mtRange = function (r) { S.range = r; S.pick = ''; paint(); };
  window.mtPick = function (k) { S.pick = S.pick === k ? '' : k; paint(); };
  window.mtZoom = function (id) { var o = find(id), u = o && o.img; if (!/^https:\/\//.test(u || '')) return; var b = document.createElement('button'), i = document.createElement('img'); b.className = 'mtzm'; b.setAttribute('aria-label', 'Close picture'); i.src = u; i.alt = o.name; b.onclick = function () { b.remove(); }; b.onkeydown = function (e) { if (e.key === 'Escape') b.remove(); }; b.appendChild(i); document.body.appendChild(b); b.focus(); };
  window.mtConnect = function () {
    var i = document.getElementById('mtKey'), k = i ? i.value.trim() : ''; if (!k) return ldToast('Paste the access token first', 1);
    run('metaConnect', { key: k }, 'Meta connected ✓');
  };
  window.mtOff = function () { if (confirm('Disconnect Meta from the tracker? Your ads and scheduled posts keep running.')) run('metaDisconnect', {}, 'Disconnected'); };
  window.mtRe = function () { S.re = !S.re; paint(); };
  function find(id) { var h = null; if (S.d && S.d.ads) S.d.ads.camps.forEach(function (c) { if (c.id === id) h = c; c.sets.forEach(function (s) { if (s.id === id) h = s; }); (c.ads || []).forEach(function (a) { if (a.id === id) { h = a; a.isAd = 1; } }); }); return h; }
  window.mtAct = function (id, act) {
    var o = find(id); if (!o || S.busy) return; var d = { id: id, act: act, quick: 1 }; if (o.isAd) d.ad = 1;
    if (act === 'budget') {
      var v = prompt('New daily budget in ₹ for\n' + o.name + '\n(now ₹' + o.daily + ' a day, tracker limit ₹' + S.d.max + ' a day)', o.daily); if (v === null) return;
      d.amt = Number(String(v).replace(/[₹,\s]/g, '')); d.was = o.daily;
      if (!(d.amt > 0) || Math.round(d.amt) !== d.amt) return ldToast('Type whole rupees', 1);
      if (d.amt === o.daily) return;
      if (!confirm('Change the daily budget from ₹' + o.daily + ' to ₹' + d.amt + '?')) return;
    } else if (act === 'resume' && !confirm('Turn this ON? It can start spending money.\n\n' + o.name + (o.isAd ? '' : '\n' + budget(o, 1)))) return;
    run('metaSet', d, act === 'pause' ? 'Paused ✓' : act === 'resume' ? 'Turned on ✓' : 'Budget changed ✓');
  };
  function budget(o, plain) { var t = o.daily !== null ? RS(o.daily) + ' a day' : o.life !== null ? RS(o.life) + ' in total' : 'Budget is set in the ' + (o.sets ? 'ad sets' : 'campaign'); return plain ? t : '<b>' + t + '</b>'; }
  var EFF = { ACTIVE: 'On', PAUSED: 'Off', CAMPAIGN_PAUSED: 'Campaign is off', ADSET_PAUSED: 'Ad set is off', PENDING_REVIEW: 'Meta is checking it', DISAPPROVED: 'Rejected by Meta', PREAPPROVED: 'Approved, not started', PENDING_BILLING_INFO: 'Payment needed', IN_PROCESS: 'Updating', WITH_ISSUES: 'Has a problem', ARCHIVED: 'Archived' };
  var CL = ['#2F6BDB', '#D97706', '#0E9F8E'], OT = '#8A94A8';
  function P(a, b) { return b ? Math.round(a / b * 1000) / 10 + '%' : '—'; }
  function pl(n, w) { return N(n) + ' ' + w + (Number(n) === 1 ? '' : 's'); }
  function when(ms, t) { return ms ? new Date(ms).toLocaleString('en-IN', t ? { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' } : { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' }) : ''; }
  function IST() { return new Date(Date.now() + 198e5).toISOString().slice(0, 10); }
  function addDay(k, n) { return new Date(Date.parse(k + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10); }
  function dl8(k) { return new Date(k + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' }); }
  function short(n) { n = String(n); var x = n.split('|').map(function (y) { return y.trim(); }).filter(function (y) { return y && !/^LMI$/i.test(y); }); return x.length > 1 ? x.slice(0, 3).join(' · ') : n; }
  function res(i) { return i.chats + i.leads; }
  // what one result is called: chats, form leads, or both together
  function word(i, n) { var w = i.chats && i.leads ? 'chat or lead' : i.leads ? 'form lead' : 'chat'; return n === 1 ? w : w === 'chat or lead' ? 'chats + leads' : w + 's'; }
  function sum(rows) { var t = { spend: 0, imp: 0, clicks: 0, chats: 0, leads: 0 }; rows.forEach(function (r) { t.spend += r[2]; t.imp += r[3]; t.clicks += r[4]; t.chats += r[5]; t.leads += r[6]; }); return t; }
  function inRange(a) {
    var t = a.today, f = S.range === 'today' ? t : S.range === 'yday' ? addDay(t, -1) : S.range === '7' ? addDay(t, -6) : S.range === '30' ? addDay(t, -29) : t.slice(0, 8) + '01', e = S.range === 'yday' ? f : t;
    return a.days.filter(function (r) { return r[0] >= f && r[0] <= e; });
  }
  function btns(o) {
    return S.d.owner ? '<button class="mtb1 ' + (o.on ? 'st' : 'pr') + '"' + (S.busy ? ' disabled' : '') + ' onclick="mtAct(\'' + o.id + '\',\'' + (o.on ? 'pause' : 'resume') + '\')">' + (o.on ? 'Pause' : 'Turn on') + '</button> ' +
      (o.daily ? '<button class="mtb1"' + (S.busy ? ' disabled' : '') + ' onclick="mtAct(\'' + o.id + '\',\'budget\')">Change budget</button>' : '') : '';
  }
  function chip(o, ended) { return ended ? '<span class="mtk">Finished</span>' : '<span class="mtk ' + (o.eff === 'ACTIVE' ? 'on' : /WITH_ISSUES|DISAPPROVED|BILLING/.test(o.eff) ? 'er' : '') + '">' + esc(EFF[o.eff] || o.eff) + '</span>'; }
  function tiles(a) {
    var t = S.range === 'all' ? a.tot : a.days ? sum(inRange(a)) : null, on = a.camps.filter(function (c) { return c.live; }).length, n = t ? res(t) : 0;
    return '<div class="grid">' + tile('Ad spend', t ? RS(t.spend) : '—', pl(on, 'campaign') + ' running', '', 'hero') +
      tile(t && t.leads ? 'Chats + form leads' : 'Chats started', t ? N(n) : '—', n ? RS(t.spend / n) + ' each' + (t.leads ? ' · ' + pl(t.chats, 'chat') + ', ' + pl(t.leads, 'form') : '') : t && t.spend ? 'none yet' : '') +
      tile('Link clicks', t ? N(t.clicks) : '—', t && t.clicks ? RS(t.spend / t.clicks) + ' each' : '') + tile('Times ads were shown', t ? N(t.imp) : '—', t && t.imp ? P(t.clicks, t.imp) + ' clicked' : '') + '</div>';
  }
  function daily(a) {
    if (!a.days || !a.days.length) return '';
    var t = a.today, len = S.range === '30' || S.range === 'all' ? 30 : S.range === 'month' ? +t.slice(8, 10) : 7, first = a.days[0][0], ks = [];
    for (var i = len - 1; i >= 0; i--) { var k = addDay(t, -i); if (len <= 7 || k >= first) ks.push(k); } while (ks.length < 7) ks.unshift(addDay(ks[0] || t, -1));
    // each campaign keeps its colour whatever the period: the three newest campaigns get one, older ones share grey
    var all = {}; a.days.forEach(function (r) { all[r[1]] = 1; });
    var order = a.camps.filter(function (c) { return all[c.id]; }).sort(function (x, y) { return y.start - x.start; }).map(function (c) { return c.id; }), col = function (id) { var x = order.slice(0, 3).reverse().indexOf(id); return x < 0 ? OT : CL[x]; };
    var nm = {}; a.camps.forEach(function (c) { nm[c.id] = short(c.name); });
    var by = {}, seen = {}; a.days.forEach(function (r) { if (r[0] < ks[0]) return; (by[r[0]] = by[r[0]] || []).push(r); seen[r[1]] = 1; });
    var mx = 1, mr = 1; ks.forEach(function (k) { var s = sum(by[k] || []); mx = Math.max(mx, s.spend); mr = Math.max(mr, res(s)); });
    var step = Math.ceil(ks.length / 7), last = ks.length - 1;
    var bars = function (f, max, lo, lab) {
      return '<div class="mtch' + (lo ? ' lo' : '') + '">' + ks.map(function (k, i) {
        var rows = (by[k] || []).filter(function (r) { return f(r) > 0; }), s = sum(by[k] || []), tot = lo ? res(s) : s.spend, say = dl8(k) + ': ' + RS(s.spend) + ' spent, ' + N(res(s)) + ' ' + word(s, res(s));
        rows.sort(function (x, y) { return order.indexOf(y[1]) - order.indexOf(x[1]); });
        return '<button class="mtcb' + (S.pick === k ? ' on' : '') + '" title="' + esc(say) + '" aria-label="' + esc(say) + '" onclick="mtPick(\'' + k + '\')">' + rows.map(function (r) { return '<i style="height:' + Math.max(2, Math.round(f(r) / max * (lo ? 40 : 94))) + 'px;background:' + col(r[1]) + '"></i>'; }).join('') + (tot && (ks.length <= 10 || tot === max) ? '<u>' + lab(tot) + '</u>' : '') + '</button>';
      }).join('') + '</div>';
    };
    var pk = S.pick && ks.indexOf(S.pick) >= 0 ? S.pick : '', ids = order.filter(function (id) { return seen[id]; });
    var line = function (r) { var i = sum([r]), n = res(i); return '<br><b>' + esc(nm[r[1]] || 'Older campaign') + '</b>: ' + RS(i.spend) + ' · ' + N(i.imp) + ' shown · ' + pl(i.clicks, 'click') + ' · ' + N(n) + ' ' + word(i, n) + (n ? ' (' + RS(i.spend / n) + ' each)' : ''); };
    var body = '<div class="mtlg">' + ids.map(function (id) { return '<span><i style="background:' + col(id) + '"></i>' + esc(nm[id] || 'Older campaign') + '</span>'; }).join('') + '</div>' +
      '<div class="mtct" style="margin-top:0">Spend each day</div>' + bars(function (r) { return r[2]; }, mx, 0, function (v) { return '₹' + num(v); }) +
      '<div class="mtct">Chats + form leads each day</div>' + bars(function (r) { return r[5] + r[6]; }, mr, 1, function (v) { return N(v); }) +
      '<div class="mtax">' + ks.map(function (k, i) { return '<span>' + ((last - i) % step === 0 ? k === IST() ? 'Today' : ks.length > 10 ? dl8(k) : dl8(k) : '') + '</span>'; }).join('') + '</div>' +
      '<div class="mtrd">' + (pk ? '<b>' + dl8(pk) + '</b>' + ((by[pk] || []).map(line).join('') || '<br>No ads ran on this day.') : 'Tap a day to see its details.') + '</div>' +
      '<details class="mtde"><summary>Show as a table</summary><div class="tbl"><table><thead><tr><th>Day</th><th>Spend</th><th>Shown</th><th>Clicks</th><th>Chats</th><th>Form leads</th><th>Cost each</th></tr></thead><tbody>' + ks.slice().reverse().map(function (k) { var s = sum(by[k] || []), n = res(s); return '<tr><td>' + dl8(k) + '</td><td>' + RS(s.spend) + '</td><td>' + N(s.imp) + '</td><td>' + N(s.clicks) + '</td><td>' + N(s.chats) + '</td><td>' + N(s.leads) + '</td><td>' + (n ? RS(s.spend / n) : '—') + '</td></tr>'; }).join('') + '</tbody></table></div></details>';
    return card('Day by day', body, 'Indian days, from 12:30 AM to 12:30 AM. Ads Manager uses US time, so its days look different.');
  }
  // which ad is ahead: only when there is enough to judge
  function ahead(c) {
    var L = (c.ads || []).filter(function (x) { return x.ins && x.ins.spend > 0; }); if (L.length < 2) return { id: '', say: '' };
    var tot = L.reduce(function (s, x) { return s + res(x.ins); }, 0);
    if (tot < 10) return { id: '', say: 'Too early to pick the better ad: ' + pl(tot, 'result') + ' so far. The tracker decides after 10.' };
    var cost = function (x) { var n = res(x.ins); return n ? x.ins.spend / n : Infinity; }; L.sort(function (x, y) { return cost(x) - cost(y); });
    var b = L[0], s = L[1], n2 = res(s.ins);
    if (n2 ? cost(s) < cost(b) * 1.25 : s.ins.spend < cost(b) * 3) return { id: '', say: 'The ads are close so far. No clear winner yet.' };
    return { id: b.id, say: '<b>' + esc(b.name) + '</b> is doing better: ' + RS(cost(b)) + ' for each ' + word(b.ins, 1) + ', against ' + (n2 ? RS(cost(s)) : 'none yet after ' + RS(s.ins.spend)) + ' for ' + esc(s.name) + '.' };
  }
  function adBox(x, win, chat) {
    var i = x.ins, n = i ? res(i) : 0, w = i && !n ? { chats: chat, leads: !chat } : i;
    return '<div class="mtad' + (win ? ' win' : '') + '"><button class="pi" aria-label="Open the picture of ' + esc(x.name) + '" onclick="mtZoom(\'' + x.id + '\')"' + (U(x.img) ? ' style="background-image:url(\'' + U(x.img) + '\')"' : '') + '></button><div class="bd"><b>' + esc(x.name) + '</b>' + chip(x) + (win ? '<span class="mtk on">★ Doing better</span>' : '') +
      (i && i.imp ? '<span class="big">' + N(n) + ' ' + word(w, n) + '</span><span>' + (n ? '<b>' + RS(i.spend / n) + '</b> each · ' : '') + '<b>' + RS(i.spend) + '</b> spent<br>' + N(i.reach) + ' people · ' + pl(i.clicks, 'click') + ' (' + P(i.clicks, i.imp) + ')' + (i.freq ? '<br>Each person saw it ' + (Math.round(i.freq * 10) / 10) + ' times' : '') + '</span>' : '<span><br>Not shown to anyone yet</span>') +
      '<div style="margin-top:8px">' + btns(x) + '</div></div></div>';
  }
  function camp(c, a) {
    var i = c.ins, n = i ? res(i) : 0, now = Date.now(), h = '<div class="mthd"><b>' + esc(short(c.name)) + '</b>' + chip(c) + '</div>';
    if (c.tlife && i) {
      var used = Math.min(100, i.spend / c.tlife * 100), left = Math.max(0, c.tlife - i.spend), dleft = c.end ? (c.end - now) / 864e5 : 0, gone = c.end && c.start ? Math.min(100, Math.max(0, (now - c.start) / (c.end - c.start) * 100)) : null;
      h += '<div class="mtbu"><div class="r"><span><b>' + RS(i.spend) + '</b> used of ' + RS(c.tlife) + ' (' + Math.round(used) + '%)</span><span>' + (dleft > 0 ? '<b>' + (dleft >= 1 ? pl(Math.floor(dleft), 'day') + (dleft < 3 && Math.floor((dleft % 1) * 24) ? ' ' + Math.floor((dleft % 1) * 24) + ' h' : '') : Math.max(1, Math.floor(dleft * 24)) + ' hours') + ' left</b>, ends ' + when(c.end, 1) : '') + '</span></div>' +
        '<div class="mtbb"><i style="width:' + used + '%"></i>' + (gone !== null ? '<em style="left:' + gone + '%" title="Time gone: ' + Math.round(gone) + '%"></em>' : '') + '</div><div class="note">' + (gone !== null ? 'The dark line shows time gone (' + Math.round(gone) + '%). ' : '') + (dleft > 0 && left ? 'About ' + RS(Math.round(left / Math.max(1, dleft))) + ' a day is left to spend.' : '') + '</div></div>';
    } else if (c.daily) h += '<div class="mtbu"><b>' + RS(c.daily) + ' a day</b>' + (c.end ? ' · ends ' + when(c.end, 1) : '') + '</div>';
    if (i && i.imp) h += '<div class="mtst3"><div><b>' + N(n) + '</b>' + word(c.chat ? { chats: 1, leads: i.leads } : { chats: i.chats, leads: 1 }, n) + (n ? '' : ' so far') + '</div><div><b>' + (n ? RS(i.spend / n) : '—') + '</b>for each one</div><div><b>' + N(i.reach) + '</b>people reached</div><div><b>' + N(i.clicks) + '</b>clicks (' + P(i.clicks, i.imp) + ')</div></div>';
    else h += '<div class="note" style="margin:12px 0">Not shown to anyone yet.</div>';
    var w = ahead(c); if (w.say) h += '<div class="mtrd" style="margin:0 0 10px">' + w.say + '</div>';
    if (c.ads && c.ads.length) h += '<div class="mtads">' + c.ads.slice().sort(function (x, y) { return (y.ins ? y.ins.spend : 0) - (x.ins ? x.ins.spend : 0); }).map(function (x) { return adBox(x, x.id === w.id, c.chat); }).join('') + '</div>';
    h += '<div class="mtbar" style="margin:12px 0 0"><span class="note">Whole campaign:</span>' + btns(c) + '</div>' + c.sets.filter(function (s) { return s.daily || c.sets.length > 1; }).map(function (s) { return '<div class="mtbar" style="margin:8px 0 0"><span class="note">Ad set "' + esc(s.name) + '", ' + budget(s, 1) + ':</span>' + btns(s) + '</div>'; }).join('');
    return '<div class="card">' + h + '</div>';
  }
  function hbars(rows, name) {      // [key, spend, shown, clicks, chats, leads]
    var mx = Math.max.apply(null, rows.map(function (r) { return r[1]; }).concat([1]));
    return '<div class="mthb">' + rows.map(function (r) { var n = r[4] + r[5]; return '<div>' + esc(name(r[0])) + '</div><div class="b" title="' + esc(name(r[0]) + ': ' + RS(r[1]) + ', ' + r[2] + ' shown, ' + r[3] + ' clicks') + '"><i style="width:' + r[1] / mx * 100 + '%"></i></div><div class="v"><b>' + RS(r[1]) + '</b> · ' + pl(r[3], 'click') + ' · ' + N(n) + '</div>'; }).join('') + '</div>';
  }
  function people(a) {
    var A = a.aud, o = '', big = function (x, y) { return y[1] - x[1]; }, AP = { facebook: 'Facebook', instagram: 'Instagram', messenger: 'Messenger', audience_network: 'Other apps', threads: 'Threads', whatsapp: 'WhatsApp' };
    if (A) {
      if (A.age && A.age.length) o += '<div><div class="mtct">Age</div>' + hbars(A.age.slice().sort(function (x, y) { return x[0] < y[0] ? -1 : 1; }), function (k) { return k; }) + '</div>';
      if (A.app && A.app.length) o += '<div><div class="mtct">App</div>' + hbars(A.app.slice().sort(big), function (k) { return AP[k] || k; }) + (A.sex && A.sex.length ? '<div class="mtct">Men and women</div>' + hbars(A.sex.slice().sort(big), function (k) { return { male: 'Men', female: 'Women' }[k] || 'Not known'; }) : '') + '</div>';
    }
    return o ? card('Who sees the ads and who responds', '<div class="mt2">' + o + '</div>', (A.live ? 'Running campaigns, since they started.' : 'Last campaign: ' + esc(short(A.name)) + '.') + ' Bars show spend. The last number is chats + form leads.') : '';
  }
  function hours(a) {
    if (!a.hours || !a.hours.length || !a.camps.some(function (c) { return c.live; })) return '';
    var H = {}, mn = a.hours[0][0].slice(2), mx = 1, L = []; a.hours.forEach(function (r) { H[r[0].slice(0, 2)] = r; mx = Math.max(mx, r[3]); });
    var nm = function (h) { return (h % 12 || 12) + mn + (h < 12 ? ' AM' : ' PM'); };
    for (var h = 0; h < 24; h++) L.push(H[('0' + h).slice(-2)] || ['', 0, 0, 0, 0, 0]);
    return card('Best hours', '<div class="mtct" style="margin-top:0">Link clicks by hour, Indian time</div><div class="mtch" style="height:90px">' + L.map(function (r, h) { var s = nm(h) + ' to ' + nm((h + 1) % 24) + ': ' + pl(r[3], 'click') + ', ' + N(r[4] + r[5]) + ' chats + leads, ' + RS(r[1]) + ' spent'; return '<button class="mtcb' + (S.pick === 'h' + h ? ' on' : '') + '" title="' + s + '" aria-label="' + s + '" onclick="mtPick(\'h' + h + '\')">' + (r[3] ? '<i style="height:' + Math.max(2, Math.round(r[3] / mx * 62)) + 'px;background:#2F6BDB"></i><u>' + N(r[3]) + '</u>' : '') + '</button>'; }).join('') + '</div><div class="mtax">' + L.map(function (r, h) { return '<span>' + (h % 6 === 0 ? (h % 12 || 12) + (h < 12 ? ' AM' : ' PM') : '') + '</span>'; }).join('') + '</div><div class="mtrd">' +
      (/^h\d+$/.test(S.pick) ? (function (h) { var r = L[h], n = r[4] + r[5]; return '<b>' + nm(h) + ' to ' + nm((h + 1) % 24) + '</b>: ' + pl(r[3], 'click') + ', ' + N(n) + ' chats + form leads, ' + RS(r[1]) + ' spent'; })(+S.pick.slice(1)) : 'Tap a bar to see that hour.') + '</div>', 'Running campaigns, last 30 days or since they started.');
  }
  function vAds(d) {
    var a = d.ads, h = '<div class="mtbar">' + RN.map(function (r) { return '<button class="mtb1' + (S.range === r[0] ? ' on' : '') + '" onclick="mtRange(\'' + r[0] + '\')">' + r[1] + '</button>'; }).join('') + '</div>';
    if (!a) return '';
    h += tiles(a) + daily(a);
    var act = a.camps.filter(function (c) { return c.live; }), old = a.camps.filter(function (c) { return !c.live; });
    h += act.map(function (c) { return camp(c, a); }).join('') || card('Running campaigns', '<div class="note">No campaign is running now.</div>');
    h += people(a) + hours(a);
    if (old.length) h += '<div class="card"><details class="mtde"' + (S.old ? ' open' : '') + ' ontoggle="mtOld(this.open)"><summary>Stopped and finished campaigns (' + old.length + ')</summary>' + old.map(function (c) {
      var i = c.ins, n = i ? res(i) : 0, end = c.end && c.end < a.now;
      return '<div class="mtc1"><div class="n">' + esc(c.name) + '</div><div class="m">' + chip(c, end) + (c.start ? when(c.start) + (end ? ' to ' + when(c.end) : '') + ' ' + new Date(c.start).getFullYear() : '') + (i && i.imp ? '<br><b>' + RS(i.spend) + '</b> spent · ' + N(i.reach) + ' people · ' + pl(i.clicks, 'click') + (n ? ' · <b>' + N(n) + '</b> ' + word(i, n) + ' (' + RS(i.spend / n) + ' each)' : '') : '<br>No results') + '</div>' + (end ? '' : btns(c)) + '</div>'; }).join('') + '</details></div>';
    return h + '<div class="note" style="margin:10px 2px">Ad account: ' + esc(a.name) + ', <b class="' + (a.ok ? '' : 'neg') + '">' + esc(a.st) + '</b>. The tracker refuses a daily budget above ₹' + num(d.max) + ' on one campaign. New ads are made in Ads Manager.' + (a.more ? ' Only the first 50 campaigns are shown.' : '') + '</div>';
  }
  window.mtOld = function (o) { S.old = o; };
  function vPosts(d) {
    var val = function (p) { return p.reach !== null ? p.reach : null; }, best = d.posts.reduce(function (b, p) { return val(p) !== null && (!b || val(p) > val(b)) ? p : b; }, null), mx = best ? Math.max(1, val(best)) : 1;
    return card('Latest posts', d.posts.length ? '<div class="mtpg">' + d.posts.map(function (p) {
      var w = new Date(p.t), day = p.t ? w.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' }) : '', ln = [];
      if (p.reach !== null) ln.push('<b>' + N(p.reach) + '</b> reached'); if (p.views !== null) ln.push(pl(p.views, 'view')); if (p.likes !== null) ln.push(pl(p.likes, 'like')); if (p.comments) ln.push(pl(p.comments, 'comment')); if (p.shares) ln.push(pl(p.shares, 'share')); if (p.saved) ln.push(pl(p.saved, 'save'));
      return '<a class="mtp" target="_blank" rel="noopener" href="' + (U(p.url) || '#') + '"><div class="i">' + (U(p.img) ? '<img loading="lazy" decoding="async" alt="" src="' + U(p.img) + '" onerror="this.remove()">' : '') + '</div><div class="t"><div class="c">' + esc(p.cap || '(no caption)') + '</div><span class="mtk">' + (p.pf === 'ig' ? 'Insta ' + p.kind : 'Facebook') + '</span>' + day + (p === best && best.reach ? ' <span class="mtk on">★ Most seen</span>' : '') + (p.reach !== null ? '<div class="mtpb"><i style="width:' + p.reach / mx * 100 + '%"></i></div>' : '<br>') + ln.join(' · ') + '</div></a>';
    }).join('') + '</div>' : '<div class="note">No posts to show.</div>', 'Tap a post to open it. The bar compares how many people each Instagram post reached. Facebook does not give reach or comments here.');
  }
  function connect() {
    if (!S.d.owner) return card('Meta is not connected', '<div class="note">Only an owner of the tracker can connect it.</div>');
    return card(S.d.connected ? 'Connect again' : 'Connect Meta (one time, about 5 minutes)',
      '<ol class="mtst"><li>Open <a href="https://developers.facebook.com/apps/1454078546324868/use_cases/" target="_blank" rel="noopener">the LMI Social Publisher app</a> → <b>Add use cases</b> → tick <b>Create &amp; manage ads with Marketing API</b> and <b>Capture &amp; manage ad leads with Marketing API</b> → Save.</li>' +
      '<li>Open <a href="https://developers.facebook.com/tools/explorer/1454078546324868/" target="_blank" rel="noopener">Graph API Explorer</a>, choose the app LMI Social Publisher and <b>Get User Access Token</b>.</li>' +
      '<li>Add these permissions: <b>pages_show_list, pages_read_engagement, read_insights, instagram_basic, instagram_manage_insights, ads_read, ads_management, leads_retrieval, pages_manage_ads</b>. Tap <b>Generate Access Token</b> and allow the List My India Page and Instagram.</li>' +
      '<li>Tap the ⓘ next to the token → <b>Open in Access Token Tool</b> → <b>Extend Access Token</b>. Copy the new token.</li><li>Paste it here. Do not send it in any chat.</li></ol>' +
      '<input class="mtin" id="mtKey" type="password" autocomplete="off" placeholder="Paste the access token"><button class="mtb1 pr" onclick="mtConnect()"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? 'Checking with Meta…' : 'Connect') + '</button>',
      'The token is kept in the tracker\'s private settings and is never shown again. It lasts about 60 days; Telegram reminds you before it ends.');
  }
  function vMeta() {
    var d = S.d;
    if (!d) { if (!S.began) setTimeout(begin, 0); return card('Meta', S.err ? '<div class="mtw">' + esc(S.err) + '</div><button class="mtb1 pr" onclick="mtLoad()">Try again</button>' : '<div class="note">Getting the figures from Meta. Only the first time in this browser takes long (up to 20 seconds). After that this tab opens at once.</div>'); }
    var h = S.err ? '<div class="mtw"><b>Not done:</b> ' + esc(S.err) + '</div>' : '';
    if (!d.connected) return h + connect();
    var left = d.exp ? Math.floor((d.exp * 1000 - Date.now()) / 864e5) : null;
    h += '<div class="mtbar"><button class="mtb1" onclick="mtLoad()"' + (S.busy || S.wait ? ' disabled' : '') + '>' + (S.busy ? 'Working…' : S.wait ? 'Updating…' : '↻ Refresh') + '</button><button class="mtb1" onclick="go(\'posts\')">Schedule posts</button>' +
      '<a class="mtb1" target="_blank" rel="noopener" href="https://adsmanager.facebook.com/adsmanager/manage/campaigns' + (d.ads ? '?act=' + esc(d.ads.acct) : '') + '">Ads Manager ↗</a><span class="note">' + (d.at ? 'Figures from ' + esc(d.at) + (S.wait ? ' · getting new ones…' : '') : 'Getting the ad figures…') + '</span></div>';
    if (S.late && !S.err) h += '<div class="mtw">Could not get new figures: ' + esc(S.late) + '. The ones below are from ' + esc(d.at || 'earlier') + '.</div>';
    if (d.ads && d.ads.today !== IST()) h += '<div class="mtw"><b>These are the figures of ' + dl8(d.ads.today) + '.</b> ' + (S.wait ? 'Today\'s are on the way.' : 'Tap Refresh for today\'s.') + '</div>';
    if (left !== null && left <= 10) h += '<div class="mtw">The Meta connection ' + (left < 0 ? 'has ended' : 'ends in ' + left + ' day' + (left === 1 ? '' : 's')) + '. <a href="#" onclick="mtRe();return false">Connect again</a></div>';
    if (d.miss.length) h += '<div class="mtw">Some permissions were not given, so parts below may be empty: ' + esc(d.miss.join(', ')) + '. <a href="#" onclick="mtRe();return false">Connect again</a></div>';
    if (S.re) h += connect();
    if (d.errs.length) h += '<div class="mtw"><b>Meta did not give everything:</b><br>' + d.errs.map(esc).join('<br>') + '</div>';
    var dl = function (k, now) { var o = d.old && d.old[k]; if (o === null || o === undefined || !o || now === null) return ''; var x = now - o; return (x >= 0 ? '+' : '−') + num(Math.abs(x)) + ' since ' + esc(dt(d.old.day, 1)); };
    h += d.ads === undefined ? card('Ads', '<div class="note">Getting the ad figures from Meta…</div>') : vAds(d);
    if (!d.page) h += card('Facebook and Instagram', '<div class="note">Getting the page figures…</div>'); else {
    h += '<div class="grid" style="margin-top:14px">' + tile('Instagram followers', d.ig ? N(d.ig.fol) : '—', d.ig ? dl('ig', d.ig.fol) : 'not linked') + tile('Instagram reach', d.ig ? N(d.ig.reach) : '—', 'last 28 days' + (d.ig && d.ig.views !== null ? ' · ' + N(d.ig.views) + ' views' : '')) +
      tile('Facebook followers', N(d.page.fol), dl('fb', d.page.fol)) + tile('Facebook viewers', N(d.page.viewers), 'last 28 days' + (d.page.views !== null ? ' · ' + N(d.page.views) + ' views' : '')) + '</div>';
    h += vPosts(d); }
    if (d.owner) h += '<div class="mtbar" style="margin-top:14px"><button class="mtb1" onclick="mtRe()">Connect again</button><button class="mtb1 st" onclick="mtOff()">Disconnect Meta</button></div>';
    return h;
  }
  var _render = render;
  render = function () {
    if (TAB !== 'meta') return _render.apply(this, arguments);
    charts.forEach(function (c) { c.destroy(); }); charts = [];
    var k = document.getElementById('mtKey'), v = k ? k.value : '', typing = !!k && document.activeElement === k;
    document.getElementById('view').innerHTML = vMeta();
    k = document.getElementById('mtKey'); if (k && v && (S.err || !S.H || !S.H.connected || S.re)) { k.value = v; if (typing) k.focus(); }
  };
  if (D) { try { buildShell(); } catch (e) { } }
  // if this browser has shown the Meta tab before, get new figures quietly once the dashboard's own data is in
  saved(function (o) {
    if (!o) return; var n = 0, w = setInterval(function () {
      if (S.began || ++n > 60) return clearInterval(w);
      if (typeof SPD === 'undefined' || !SPD.net || document.visibilityState !== 'visible') return; clearInterval(w); setTimeout(begin, 1500);
    }, 1000);
  });
})();
