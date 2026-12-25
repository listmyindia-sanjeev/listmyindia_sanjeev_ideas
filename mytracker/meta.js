/* List My India™ — Founder Tracker add-on: META tab (v1, 26 Dec 2026)
 * Loaded by one line before navgroups.js in mytracker/dash.html:  <script src="meta.js?v=1"></script>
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
    '.mtp{display:block;color:var(--ink);text-decoration:none;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:#fff}.mtp .i{aspect-ratio:1/1;background:#EEF2FA center/cover no-repeat}.mtp .t{padding:8px 10px;font-size:12px;line-height:1.5}.mtp .c{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-bottom:3px;font-weight:600}' +
    '.mtin{width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:10px;padding:12px;font:14px Poppins,system-ui,sans-serif;margin:8px 0}.mtst{font-size:13.5px;line-height:1.65;padding-left:20px;margin:8px 0}.mtst li{margin-bottom:6px}';
  document.head.appendChild(css);

  var S = { d: null, busy: false, err: '', range: 'last_7d' }, RN = [['today', 'Today'], ['last_7d', '7 days'], ['last_30d', '30 days'], ['this_month', 'This month'], ['maximum', 'All time']];
  var N = function (v) { return v === null || v === undefined ? '—' : num(v); }, RS = function (v) { return '₹' + Number(v).toLocaleString('en-IN', { maximumFractionDigits: 2 }); };
  var U = function (u) { return /^https:\/\//.test(u || '') ? esc(u).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29') : ''; };
  function call(api, d, ok, bad) {
    fetch(LMI_API + '?api=' + api, { method: 'POST', credentials: 'omit', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ tok: TOK, d: JSON.stringify(d || {}) }) })
      .then(function (r) { return r.json(); }).then(function (o) { if (!o.ok) throw new Error(o.error); ok(JSON.parse(o.r)); })
      .catch(function (e) { bad(String((e && e.message) || 'Network problem — please try again')); });
  }
  function paint() { if (TAB === 'meta') render(); }
  function run(api, d, done) {
    if (S.busy) return; S.busy = true; S.err = ''; paint();
    call(api, d, function (x) { S.busy = false; S.d = x; if (done) ldToast(done); paint(); },
      function (m) { S.busy = false; S.err = m; ldToast(m, 1); paint(); });
  }
  function load(fresh) { run('metaData', { range: S.range, fresh: fresh ? 1 : 0 }); }
  window.mtLoad = function () { load(1); };
  window.mtRange = function (r) { if (S.busy) return; S.range = r; load(); };
  window.mtConnect = function () {
    var i = document.getElementById('mtKey'), k = i ? i.value.trim() : ''; if (!k) return ldToast('Paste the access token first', 1);
    run('metaConnect', { key: k }, 'Meta connected ✓');
  };
  window.mtOff = function () { if (confirm('Disconnect Meta from the tracker? Your ads and scheduled posts keep running.')) run('metaDisconnect', {}, 'Disconnected'); };
  window.mtRe = function () { S.re = !S.re; paint(); };
  function find(id) { var h = null; S.d.ads.camps.forEach(function (c) { if (c.id === id) h = c; c.sets.forEach(function (s) { if (s.id === id) h = s; }); }); return h; }
  window.mtAct = function (id, act) {
    var o = find(id); if (!o || S.busy) return; var d = { id: id, act: act, range: S.range };
    if (act === 'budget') {
      var v = prompt('New daily budget in ₹ for\n' + o.name + '\n(now ₹' + o.daily + ' a day, tracker limit ₹' + S.d.max + ' a day)', o.daily); if (v === null) return;
      d.amt = Number(String(v).replace(/[₹,\s]/g, '')); d.was = o.daily;
      if (!(d.amt > 0) || Math.round(d.amt) !== d.amt) return ldToast('Type whole rupees', 1);
      if (d.amt === o.daily) return;
      if (!confirm('Change the daily budget from ₹' + o.daily + ' to ₹' + d.amt + '?')) return;
    } else if (act === 'resume' && !confirm('Turn this ON? It can start spending money.\n\n' + o.name + '\n' + budget(o, 1))) return;
    run('metaSet', d, act === 'pause' ? 'Paused ✓' : act === 'resume' ? 'Turned on ✓' : 'Budget changed ✓');
  };
  function budget(o, plain) { var t = o.daily !== null ? RS(o.daily) + ' a day' : o.life !== null ? RS(o.life) + ' in total' : 'Budget is set in the ' + (o.sets ? 'ad sets' : 'campaign'); return plain ? t : '<b>' + t + '</b>'; }
  var EFF = { ACTIVE: 'On', PAUSED: 'Off', CAMPAIGN_PAUSED: 'Campaign is off', IN_PROCESS: 'Updating', WITH_ISSUES: 'Has a problem', ARCHIVED: 'Archived' };
  function item(o, sub) {
    var i = o.ins, own = S.d.owner, r = '';
    if (i) {
      r = i.imp ? '<br><b>' + RS(i.spend) + '</b> spent · ' + N(i.reach) + ' people · ' + N(i.clicks) + ' link clicks' + (i.clicks ? ' (' + RS(i.spend / i.clicks) + ' each)' : '') +
        (i.chats ? ' · <b>' + N(i.chats) + '</b> chats (' + RS(i.spend / i.chats) + ' each)' : '') + (i.leads ? ' · <b>' + N(i.leads) + '</b> form leads (' + RS(i.spend / i.leads) + ' each)' : '') : '<br>Did not run in this period';
    }
    return '<div class="mtc1' + (sub ? ' sub1' : '') + '"><div class="n">' + esc(o.name) + '</div><div class="m"><span class="mtk ' + (o.eff === 'ACTIVE' ? 'on' : o.eff === 'WITH_ISSUES' ? 'er' : '') + '">' + esc(EFF[o.eff] || o.eff) + '</span>' + budget(o) + r + '</div>' +
      (own ? '<button class="mtb1 ' + (o.on ? 'st' : 'pr') + '"' + (S.busy ? ' disabled' : '') + ' onclick="mtAct(\'' + o.id + '\',\'' + (o.on ? 'pause' : 'resume') + '\')">' + (o.on ? 'Pause' : 'Turn on') + '</button> ' +
        (o.daily !== null ? '<button class="mtb1"' + (S.busy ? ' disabled' : '') + ' onclick="mtAct(\'' + o.id + '\',\'budget\')">Change budget</button>' : '') : '') + '</div>';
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
    if (!d) { if (!S.err && !S.busy) setTimeout(function () { load(); }, 0); return card('Meta', S.err ? '<div class="mtw">' + esc(S.err) + '</div><button class="mtb1 pr" onclick="mtLoad()">Try again</button>' : '<div class="note">Loading…</div>'); }
    var h = S.err ? '<div class="mtw"><b>Not done:</b> ' + esc(S.err) + '</div>' : '';
    if (!d.connected) return h + connect();
    var left = d.exp ? Math.floor((d.exp * 1000 - Date.now()) / 864e5) : null;
    h += '<div class="mtbar"><button class="mtb1" onclick="mtLoad()"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? 'Working…' : '↻ Refresh') + '</button><button class="mtb1" onclick="go(\'posts\')">Schedule posts</button>' +
      '<a class="mtb1" target="_blank" rel="noopener" href="https://adsmanager.facebook.com/adsmanager/manage/campaigns' + (d.ads ? '?act=' + esc(d.ads.acct) : '') + '">Ads Manager ↗</a><span class="note">Updated ' + esc(d.at) + '</span></div>';
    if (left !== null && left <= 10) h += '<div class="mtw">The Meta connection ' + (left < 0 ? 'has ended' : 'ends in ' + left + ' day' + (left === 1 ? '' : 's')) + '. <a href="#" onclick="mtRe();return false">Connect again</a></div>';
    if (d.miss.length) h += '<div class="mtw">Some permissions were not given, so parts below may be empty: ' + esc(d.miss.join(', ')) + '. <a href="#" onclick="mtRe();return false">Connect again</a></div>';
    if (S.re) h += connect();
    if (d.errs.length) h += '<div class="mtw"><b>Meta did not give everything:</b><br>' + d.errs.map(esc).join('<br>') + '</div>';
    var dl = function (k, now) { var o = d.old && d.old[k]; if (o === null || o === undefined || !o || now === null) return ''; var x = now - o; return (x >= 0 ? '+' : '−') + num(Math.abs(x)) + ' since ' + esc(dt(d.old.day, 1)); };
    var a = d.ads;
    h += '<div class="mtbar">' + RN.map(function (r) { return '<button class="mtb1' + (S.range === r[0] ? ' on' : '') + '"' + (S.busy ? ' disabled' : '') + ' onclick="mtRange(\'' + r[0] + '\')">' + r[1] + '</button>'; }).join('') + '</div>';
    if (a) {
      var t = a.tot, on = a.camps.filter(function (c) { return c.eff === 'ACTIVE'; }), res = t && (t.chats + t.leads);
      h += '<div class="grid">' + tile('Ad spend', t ? RS(t.spend) : '—', on.length + ' campaign' + (on.length === 1 ? '' : 's') + ' on', '', 'hero') + tile('People reached by ads', t ? N(t.reach) : '—', '') +
        tile('Link clicks', t ? N(t.clicks) : '—', t && t.clicks ? RS(t.spend / t.clicks) + ' each' : '') + tile(t && t.leads ? 'Chats + form leads' : 'Chats started', t ? N(res) : '—', res ? RS(t.spend / res) + ' each' + (t.leads ? ' · ' + N(t.chats) + ' chats, ' + N(t.leads) + ' forms' : '') : '') + '</div>';
      h += card('Campaigns', a.camps.length ? a.camps.map(function (c) { return item(c) + (c.daily === null && c.life === null || c.sets.length > 1 ? c.sets.map(function (s) { return item(s, 1); }).join('') : ''); }).join('') : '<div class="note">No campaigns to show.</div>',
        'Ad account: ' + esc(a.name) + ' · <b class="' + (a.ok ? '' : 'neg') + '">' + esc(a.st) + '</b>. The tracker refuses a daily budget above ₹' + num(d.max) + ' on one campaign. New ads are made in Ads Manager and then show up here.' + (a.more ? ' Only the first 50 campaigns are shown.' : ''));
    }
    h += '<div class="grid" style="margin-top:14px">' + tile('Instagram followers', d.ig ? N(d.ig.fol) : '—', d.ig ? dl('ig', d.ig.fol) : 'not linked') + tile('Instagram reach', d.ig ? N(d.ig.reach) : '—', 'last 28 days' + (d.ig && d.ig.views !== null ? ' · ' + N(d.ig.views) + ' views' : '')) +
      tile('Facebook followers', N(d.page.fol), dl('fb', d.page.fol)) + tile('Facebook viewers', N(d.page.viewers), 'last 28 days' + (d.page.views !== null ? ' · ' + N(d.page.views) + ' views' : '')) + '</div>';
    h += card('Latest posts', d.posts.length ? '<div class="mtpg">' + d.posts.map(function (p) {
      var w = new Date(p.t), day = p.t ? w.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' }) : '', ln = [];
      if (p.reach !== null) ln.push('<b>' + N(p.reach) + '</b> reach'); if (p.views !== null) ln.push(N(p.views) + ' views'); if (p.likes !== null) ln.push(N(p.likes) + ' likes'); if (p.comments !== null) ln.push(N(p.comments) + ' comments'); if (p.shares) ln.push(N(p.shares) + ' shares'); if (p.saved) ln.push(N(p.saved) + ' saves');
      return '<a class="mtp" target="_blank" rel="noopener" href="' + (U(p.url) || '#') + '"><div class="i"' + (U(p.img) ? ' style="background-image:url(\'' + U(p.img) + '\')"' : '') + '></div><div class="t"><div class="c">' + esc(p.cap || '(no caption)') + '</div><span class="mtk">' + (p.pf === 'ig' ? 'Insta ' + p.kind : 'Facebook') + '</span>' + day + '<br>' + ln.join(' · ') + '</div></a>';
    }).join('') + '</div>' : '<div class="note">No posts to show.</div>', 'Tap a post to open it. Facebook reach and comments per post are not shown here.');
    if (d.owner) h += '<div class="mtbar" style="margin-top:14px"><button class="mtb1" onclick="mtRe()">Connect again</button><button class="mtb1 st" onclick="mtOff()">Disconnect Meta</button></div>';
    return h;
  }
  var _render = render;
  render = function () {
    if (TAB !== 'meta') return _render.apply(this, arguments);
    charts.forEach(function (c) { c.destroy(); }); charts = [];
    var k = document.getElementById('mtKey'), v = k ? k.value : '';
    document.getElementById('view').innerHTML = vMeta();
    k = document.getElementById('mtKey'); if (k && v && S.err) k.value = v;
  };
  if (D) { try { buildShell(); } catch (e) { } }
})();
