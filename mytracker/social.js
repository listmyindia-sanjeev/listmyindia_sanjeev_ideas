/* List My India™ — Founder Tracker add-on: SOCIAL MEDIA tab (v1, 29 Dec 2026)
 * Loaded by one line before navgroups.js in mytracker/dash.html:  <script src="social.js?v=1"></script>
 * Every post on every platform with its results, filters and sorting, listing impressions, and a clean "Show to prospect" screen.
 * Data = POST api=socData / socRefresh (zzzSocial.js). All names here start with soc / so8.
 */
(function () {
  if (typeof TABS === 'undefined' || typeof render !== 'function') return;
  if (!TABS.some(function (t) { return t[0] === 'social'; })) TABS.push(['social', 'Social Media']);
  if (typeof ICON !== 'undefined') ICON.social = '<path d="M4 20V11M10 20V4M16 20v-7M21 20H3"/>';
  var css = document.createElement('style');
  css.textContent =
    '.so8bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 10px}.so8b{border:1px solid var(--line);background:#fff;border-radius:18px;padding:9px 13px;font:600 12.5px Poppins,system-ui,sans-serif;cursor:pointer;color:var(--ink)}.so8b.on{background:var(--navy);color:#fff;border-color:var(--navy)}.so8b.pr{background:var(--blue);color:#fff;border-color:var(--blue)}.so8b:disabled{opacity:.55}' +
    '.so8i{border:1px solid var(--line);border-radius:10px;padding:9px 10px;font:13px Poppins,system-ui,sans-serif;background:#fff;color:var(--ink);min-width:0;box-sizing:border-box}.so8i.w{flex:1 1 180px}select.so8i{flex:0 0 auto;max-width:100%}' +
    '.so8p{display:grid;grid-template-columns:minmax(92px,auto) 1fr auto;gap:4px 10px;align-items:center;width:100%;border:0;border-top:1px solid var(--line);background:none;padding:10px 4px;font:13px Poppins,system-ui,sans-serif;color:var(--ink);text-align:left;cursor:pointer}.so8p:first-child{border-top:0}.so8p:hover,.so8p.on{background:#EEF3FF}.so8p .b{height:12px;border-radius:4px;background:var(--soft);overflow:hidden}.so8p .b i{display:block;height:100%;background:#2F6BDB;border-radius:0 4px 4px 0}.so8p .v{font-weight:700}.so8p .x{grid-column:1/-1;font-size:12px;color:var(--mute);line-height:1.5}' +
    '.so8r{display:flex;gap:12px;border-top:1px solid var(--line);padding:12px 0;color:var(--ink);text-decoration:none}.so8r:first-child{border-top:0}.so8r .im{flex:none;width:64px;height:64px;border-radius:10px;background:#EEF2FA;overflow:hidden}.so8r .im img{width:100%;height:100%;object-fit:cover;display:block}.so8r .t{min-width:0;flex:1}.so8r .n{font-weight:600;font-size:13.5px;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}.so8r .m{font-size:12px;color:var(--mute);margin:2px 0 4px}.so8r .q{display:flex;flex-wrap:wrap;gap:2px 12px;font-size:12.5px;color:var(--mute)}.so8r .q b{color:var(--ink)}' +
    '.so8w{background:#FFF6C2;border:1px solid #F2D96B;border-radius:12px;padding:10px 12px;font-size:13px;margin:0 0 12px;line-height:1.55;overflow-wrap:anywhere}' +
    '.so8v{position:fixed;inset:0;z-index:90;background:#05132D;color:#fff;overflow:auto;font-family:Poppins,system-ui,sans-serif}.so8v .in{max-width:980px;margin:0 auto;padding:22px 18px 40px}.so8v .top{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}.so8v h2{font-size:22px;margin:0;color:#fff}.so8v .s{color:#B9C6E4;font-size:13px;line-height:1.5}.so8v .x{border:1px solid #41527E;background:none;color:#fff;border-radius:18px;padding:9px 14px;font:600 13px Poppins,system-ui,sans-serif;cursor:pointer}' +
    '.so8v .big{font-size:clamp(46px,14vw,92px);font-weight:800;line-height:1.05;margin:26px 0 2px}.so8v .g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:20px 0}.so8v .g>div{background:#102347;border-radius:14px;padding:14px}.so8v .g b{display:block;font-size:24px;line-height:1.25}.so8v .g span{font-size:12.5px;color:#B9C6E4}.so8v h3{font-size:16px;margin:26px 0 4px;color:#fff}.so8v .k{display:block;background:#102347;border-radius:14px;overflow:hidden;color:#fff;text-decoration:none}.so8v .k img{display:block;width:100%;aspect-ratio:1/1;object-fit:cover}.so8v .k div{padding:10px 12px;font-size:12.5px;line-height:1.45}.so8v .k .c{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;padding:0;margin-top:4px}.so8v .k b{font-size:18px}@media(min-width:760px){.so8v .g{grid-template-columns:repeat(3,minmax(0,1fr))}}';
  document.head.appendChild(css);

  var PF = { ig: 'Instagram', fb: 'Facebook', yt: 'YouTube', lip: 'LinkedIn Page', li: 'LinkedIn (Sanjeev)', th: 'Threads', gbp: 'Google Business' };
  var RG = [['7', '7 days'], ['30', '30 days'], ['month', 'This month'], ['all', 'Since 1 Sep'], ['own', 'Choose dates']];
  var ME = [[7, 'Views'], [8, 'Reach'], [9, 'Likes'], [10, 'Comments'], [11, 'Shares'], [12, 'Saves'], [13, 'Clicks']];
  var S = { d: null, began: false, busy: false, err: '', r: 'all', a: '', b: '', pf: '', kind: '', sort: '7', up: false, q: '', n: 20, lq: '', ls: 'imp', ln: 10, show: false, biz: '' };
  var N = function (v) { return v === null || v === undefined ? '—' : num(v); };
  var W = function (n, w) { return N(n) + ' ' + (n === 1 ? w.replace(/s$/, '') : w); };
  var U = function (u) { return /^https:\/\//.test(u || '') ? esc(u).replace(/'/g, '%27') : ''; };
  function call(api, ok, bad) {
    fetch(LMI_API + '?api=' + api, { method: 'POST', credentials: 'omit', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ tok: TOK }) })
      .then(function (r) { return r.json(); }).then(function (o) { if (!o.ok) throw new Error(o.error); ok(JSON.parse(o.r)); }).catch(function (e) { bad(String((e && e.message) || 'Network problem, please try again')); });
  }
  function paint() { if (TAB === 'social') render(); }
  var SLOW = ['yt', 'th', 'lip', 'gbp'];      // read by the posting script, up to 10 minutes after Update
  function ask() { var s = S.d && st('_ask'); return s && Date.now() - s[4] < 25 * 6e4 ? s[4] : 0; }
  function wait() { var a = ask(); return a ? SLOW.filter(function (k) { var s = st(k); return !s || s[4] < a; }) : []; }
  function poll() {       // after Update: look again every 90 seconds until every platform has been read
    clearTimeout(S.tm); if (!wait().length) return;
    S.tm = setTimeout(function () { if (TAB !== 'social' || S.busy || document.hidden) return poll(); call('socData', function (x) { S.d = x; var f = document.activeElement; if (!S.show && !(f && /INPUT|SELECT/.test(f.tagName))) paint(); poll(); }, poll); }, 9e4);
  }
  function load(fresh) {
    if (S.busy) return; S.began = S.busy = true; S.err = ''; paint();
    call(fresh ? 'socRefresh' : 'socData', function (x) { S.busy = false; S.d = x; paint(); poll(); if (!fresh && Date.now() - x.at > 4.5 * 36e5) load(1); }, function (m) { S.busy = false; S.err = m; paint(); });
  }
  var KD = function (ms) { return new Date(ms + 198e5).toISOString().slice(0, 10); };
  function span() {
    var t = KD(Date.now()); if (S.r === 'own') return [S.a || '2026-09-01', S.b || t];
    return [S.r === '7' ? KD(Date.now() - 6 * 864e5) : S.r === '30' ? KD(Date.now() - 29 * 864e5) : S.r === 'month' ? t.slice(0, 8) + '01' : '2026-09-01', t];
  }
  function inSpan(all) { var s = span(); return (S.d.posts || []).filter(function (p) { var k = KD(p[3] || 0); return (!S.biz || (p[15] || []).indexOf(S.biz) >= 0) && (all || !S.pf || p[1] === S.pf) && (all || !S.kind || p[2] === S.kind) && k >= s[0] && k <= s[1]; }); }
  function sum(L, i) { var t = null; L.forEach(function (p) { if (p[i] !== null) t = (t || 0) + p[i]; }); return t; }
  function dl(ms) { return new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }); }
  function tm(ms) { return new Date(ms).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }); }
  // what a platform does not give us
  var LESS = { fb: 'Meta gives no likes or comments here', li: 'read once a day', gbp: 'Google gives only the total for the profile' };
  function st(pf) { return (S.d.st || []).filter(function (s) { return s[0] === pf; })[0]; }
  function gbp() { if (S.biz) return null; var s = st('gbp'), x = [], r = span(); try { x = JSON.parse((s && s[3]) || '[]'); } catch (e) { } if (!x.length) return null; var o = [0, 0, 0, 0]; x.forEach(function (d) { if (d[0] >= r[0] && d[0] <= r[1]) for (var i = 0; i < 4; i++) o[i] += d[i + 1]; }); return o; }
  function gain(pf) { if (S.biz) return null;      // views added in about 7 days, from the daily totals; only for platforms measured on both days
    var by = {}, lim = KD(Date.now() - 7 * 864e5), t = null; (S.d.days || []).forEach(function (r) { if (r[3] && (!pf || r[1] === pf)) (by[r[1]] = by[r[1]] || []).push(r); });
    Object.keys(by).forEach(function (k) { var L = by[k].sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }), a = L.filter(function (r) { return r[0] <= lim; }).pop(); if (a) t = (t || 0) + Math.max(0, L[L.length - 1][3] - a[3]); }); return t;
  }
  function why(pf, e) {
    if (/rateMax|too many times|too much traffic/i.test(e)) return 'Google refused the last reading because of too much traffic. The figures shown are from the reading before. It tries again every hour.';
    if (pf === 'li') return 'LinkedIn needs one more permission for a personal profile: <a target="_blank" rel="noopener" href="https://script.google.com/macros/s/AKfycbyEOztYIbUPYcxNhjnPyu0WMa5FHBFr29TDzqvSG1OLyv_XjduPw-YXxa8INwTP1QKaMA/exec?lipage=connect&stats=1">open this and tap Allow</a>. If LinkedIn refuses, nothing changes.';
    if (pf === 'gbp') return /SERVICE_DISABLED|has not been used|disabled/i.test(e) ? 'One Google switch is still off: <a target="_blank" rel="noopener" href="https://console.cloud.google.com/apis/library/businessprofileperformance.googleapis.com?project=lmi-gbp-poster">open it and tap Enable</a> (sign in as listmyindia@gmail.com).' : esc(e);
    if (pf === 'th' && /permission|scope|OAuth|\b(400|403|500)\b/i.test(e)) return 'Threads needs the extra permission "threads_manage_insights".'; return esc(e);
  }
  function chips(L, cur, f) { return L.map(function (r) { return '<button class="so8b' + (cur === r[0] ? ' on' : '') + '" onclick="' + f + '(\'' + r[0] + '\')">' + esc(r[1]) + '</button>'; }).join(''); }
  function opts(L, cur) { return L.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(cur) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
  function rows() {
    var q = S.q.trim().toLowerCase(), L = inSpan().filter(function (p) { return !q || p[4].toLowerCase().indexOf(q) >= 0; }), i = Number(S.sort), d = S.up ? 1 : -1;
    return L.sort(function (a, b) { var x = a[i], y = b[i]; if (x === null || y === null) return x === y ? b[3] - a[3] : x === null ? 1 : -1; return (x - y) * d || b[3] - a[3]; });
  }
  function pic(u) { return U(u) ? '<img loading="lazy" referrerpolicy="no-referrer" alt="" src="' + U(u) + '" onerror="this.remove()">' : ''; }
  function list() {
    var L = rows();
    return '<div class="note">' + N(L.length) + ' posts</div>' + L.slice(0, S.n).map(function (p) {
      var nums = ME.filter(function (m) { return p[m[0]] !== null; }).map(function (m) { return '<span><b>' + N(p[m[0]]) + '</b> ' + W(p[m[0]], m[1].toLowerCase()).replace(/^\S+ /, '') + '</span>'; }).join('') + (p[16] ? '<span><b>' + N(p[16]) + '</b> ad views</span>' : '');
      return '<a class="so8r"' + (U(p[5]) ? ' href="' + U(p[5]) + '" target="_blank" rel="noopener"' : '') + '><span class="im">' + pic(p[6]) + '</span><span class="t"><span class="n">' + esc(p[4]) + '</span><span class="m" style="display:block">' + esc(PF[p[1]] || p[1]) + ' · ' + esc(p[2]) + ' · ' + dl(p[3]) + '</span><span class="q">' + (nums || 'No figures from this platform yet') + '</span></span></a>';
    }).join('') + (L.length > S.n ? '<button class="so8b" onclick="socMore()">Show more</button>' : '');
  }
  function lname(u) { return String(u).split('/').pop().replace(/-\d+$/, '').replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); }); }
  function llist() {
    var q = S.lq.trim().toLowerCase(), L = (S.d.li || []).filter(function (r) { return !q || (lname(r[0]) + ' ' + r[0]).toLowerCase().indexOf(q) >= 0; });
    L = L.slice().sort(function (a, b) { return S.ls === 'imp' ? b[1] - a[1] : S.ls === 'low' ? a[1] - b[1] : lname(a[0]) < lname(b[0]) ? -1 : 1; }); var mx = Math.max.apply(null, L.map(function (r) { return r[1]; }).concat([1]));
    return '<div class="note">' + N(L.length) + ' listings</div>' + L.slice(0, S.ln).map(function (r) { return '<button class="so8p" onclick="socBiz(\'' + esc(r[0]).replace(/'/g, '') + '\',1)"><span>' + esc(lname(r[0])) + '</span><span class="b"><i style="width:' + r[1] / mx * 100 + '%"></i></span><span class="v">' + N(r[1]) + '</span><span class="x">PIN ' + esc(String(r[0]).slice(0, 6)) + '</span></button>'; }).join('') + (L.length > S.ln ? '<button class="so8b" onclick="socLMore()">Show more</button>' : '');
  }
  function platforms() {
    var A = inSpan(1), K = Object.keys(PF), g = gbp(), R = K.filter(function (k) { return !S.biz || A.some(function (p) { return p[1] === k; }); }).map(function (k) { var L = A.filter(function (p) { return p[1] === k; }); return { k: k, L: L, v: k === 'gbp' ? g && g[0] : sum(L, 7), s: st(k) }; }), mx = Math.max.apply(null, R.map(function (r) { return r.v || 0; }).concat([1]));
    return card('Platform by platform', R.sort(function (a, b) { return (b.v || 0) - (a.v || 0); }).map(function (r) {
      var f = !S.biz && r.s && r.s[2], x = [W(r.L.length, 'posts')]; if (f) x.push(N(f) + ' followers'); if (r.k !== 'gbp') [[9, 'likes'], [10, 'comments'], [11, 'shares'], [13, 'clicks']].forEach(function (m) { var v = sum(r.L, m[0]); if (v !== null) x.push(W(v, m[1])); });
      if (r.k === 'gbp' && g) x.push(N(g[1]) + ' website clicks', N(g[2]) + ' calls', N(g[3]) + ' direction requests'); var w = gain(r.k); if (w) x.push('+' + N(w) + ' views in 7 days'); if (!S.biz && LESS[r.k]) x.push(LESS[r.k]); var pd = sum(r.L, 16); if (pd) x.push(N(pd) + ' more views came from our ads'); if (!S.biz && r.s && r.s[4]) x.push('<b>' + (r.s[1] ? 'Last try failed, ' : 'Read ') + tm(r.s[4]) + '</b>');
      return '<button class="so8p' + (S.pf === r.k ? ' on' : '') + '" onclick="socPf(\'' + (S.pf === r.k ? '' : r.k) + '\')"><span>' + PF[r.k] + '</span><span class="b"><i style="width:' + (r.v || 0) / mx * 100 + '%"></i></span><span class="v">' + N(r.v) + '</span><span class="x">' + x.join(' · ') + '</span></button>';
    }).join(''), 'Bars show views. Tap a platform to see only its posts. Google Business counts how often the profile was seen, not each post.');
  }
  function bizPick() {
    var n = {}; S.d.posts.forEach(function (p) { (p[15] || []).forEach(function (b) { n[b] = (n[b] || 0) + 1; }); });
    var az = function (a, b) { return lname(a) < lname(b) ? -1 : 1; }, L = Object.keys(n).sort(az), o = (S.d.li || []).map(function (r) { return r[0]; }).filter(function (b) { return !n[b]; }).sort(az), op = function (b) { return '<option value="' + esc(b) + '"' + (S.biz === b ? ' selected' : '') + '>' + esc(lname(b)) + (n[b] ? ' (' + W(n[b], 'posts') + ')' : ' · ' + esc(b.slice(0, 6))) + '</option>'; };
    return '<select class="so8i w" aria-label="Business" onchange="socBiz(this.value)"><option value="">All businesses</option><optgroup label="With posts">' + L.map(op).join('') + '</optgroup><optgroup label="Listing only">' + o.map(op).join('') + '</optgroup></select>' + (S.biz ? '<button class="so8b" onclick="socBiz(\'\')">✕ Clear</button>' : '');
  }
  function limp() { var r = (S.d.li || []).filter(function (x) { return x[0] === S.biz; })[0]; return r ? r[1] : null; }
  function vSoc() {
    var d = S.d, h = ''; if (!d) return S.err ? '<div class="so8w">' + esc(S.err) + '</div><button class="so8b pr" onclick="socLoad(0)">Try again</button>' : '<div class="card">Loading your social media figures…</div>';
    h += '<div class="so8bar"><button class="so8b pr" onclick="socShow(1)">' + (S.biz ? 'Show to this business' : 'Show to prospect') + '</button><button class="so8b" onclick="socLoad(1)"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? 'Updating…' : '↻ Update') + '</button><button class="so8b" onclick="socCsv()">Download</button><span class="note">' + (d.at ? 'Updated ' + tm(d.at) : 'First update is running') + '</span></div>';
    if (S.err) h += '<div class="so8w">' + esc(S.err) + '</div>';
    var wt = wait(); if (wt.length && !S.busy) h += '<div class="so8w">' + (['ig', 'fb'].some(function (k) { return (st(k) || [])[1]; }) ? '' : 'Instagram and Facebook are updated. ') + wt.map(function (k) { return PF[k]; }).join(', ') + ' will follow within about 10 minutes, and the page shows them by itself.</div>';
    var bad = []; Object.keys(PF).forEach(function (k) { var s = st(k); if (!s) bad.push('<b>' + PF[k] + '</b>: waiting for the first reading.'); else if (s[1]) bad.push('<b>' + PF[k] + '</b>: ' + why(k, s[1])); }); (d.warn || []).forEach(function (w) { bad.push(esc(w)); });
    if (bad.length) h += '<details class="so8w"' + (S.op ? ' open' : '') + ' ontoggle="socOp(this.open)"><summary style="cursor:pointer;font-weight:600">' + bad.length + ' thing' + (bad.length > 1 ? 's' : '') + ' not complete yet</summary><div style="margin-top:6px">' + bad.join('<br>') + '</div></details>';
    h += '<div class="so8bar">' + bizPick() + '</div>'; if (S.biz) h += '<div class="card" style="margin-bottom:12px"><h3>' + esc(lname(S.biz)) + '</h3><div class="sub">Everything below is about this business only. Its posts are found by listing link, post code or name. <a href="https://listmyindia.com/' + esc(S.biz) + '" target="_blank" rel="noopener">Open the listing</a></div></div>';
    h += '<div class="so8bar">' + chips(RG, S.r, 'socR') + '</div>'; if (S.r === 'own') { var s = span(); h += '<div class="so8bar"><input class="so8i" type="date" aria-label="From" value="' + s[0] + '" onchange="socD(\'a\',this.value)"> to <input class="so8i" type="date" aria-label="To" value="' + s[1] + '" onchange="socD(\'b\',this.value)"></div>'; }
    var kinds = {}; d.posts.forEach(function (p) { if (!S.pf || p[1] === S.pf) kinds[p[2]] = 1; });
    h += '<div class="so8bar"><select class="so8i" aria-label="Platform" onchange="socPf(this.value)">' + opts([['', 'All platforms']].concat(Object.keys(PF).map(function (k) { return [k, PF[k]]; })), S.pf) + '</select><select class="so8i" aria-label="Post type" onchange="socK(this.value)">' + opts([['', 'All types']].concat(Object.keys(kinds).map(function (k) { return [k, k]; })), S.kind) + '</select></div>';
    var L = inSpan(), v = sum(L, 7), pv = sum(L, 16) || 0, e = [9, 10, 11, 12].reduce(function (t, i) { return t + (sum(L, i) || 0); }, 0), w = gain(S.pf);
    h += '<div class="grid">' + tile('Views', N(v), w ? '+' + N(w) + ' in the last 7 days' : (pv ? 'without views from our ads' : 'times posts were seen'), '', 'hero') + (pv ? tile('Views from YouTube ads', N(pv), 'not in the total') : '') + (S.biz ? tile('Listing impressions', N(limp()), 'listmyindia.com, last 30 days') : '') + tile('Posts', N(L.length), S.pf ? PF[S.pf] : 'all platforms') + tile('Likes', N(sum(L, 9)), '') + tile('Comments', N(sum(L, 10)), '') + tile('Shares', N(sum(L, 11)), 'reposts included') + tile('Clicks', N(sum(L, 13)), 'where the platform tells us') + tile('Engagement', v ? Math.round(e / (v + pv) * 1000) / 10 + '%' : '—', 'likes, comments, shares and saves ÷ ' + (pv ? 'all views, ads too' : 'views')) + '</div>';
    h += '<div class="note" style="margin:0 0 12px">Dates choose posts by the day they were posted. Each post shows its total results until now.</div>' + platforms();
    h += card('Every post', '<div class="so8bar"><input class="so8i w" type="search" placeholder="Search posts" aria-label="Search posts" value="' + esc(S.q) + '" oninput="socQ(this.value)"><select class="so8i" aria-label="Sort by" onchange="socS(this.value)">' + opts([[3, 'Date']].concat(ME).map(function (m) { return [m[0], 'Sort: ' + m[1]]; }), S.sort) + '</select><button class="so8b" onclick="socUp()">' + (S.up ? '↑ Lowest first' : '↓ Highest first') + '</button></div><div id="so8list">' + list() + '</div>');
    if (S.biz) return h;
    var T = (d.li || []).reduce(function (t, r) { return t + r[1]; }, 0);
    h += card('Listings on listmyindia.com', d.li && d.li.length ? '<div class="grid">' + tile('Listing impressions', N(T), 'last 30 days', '', 'hero') + tile('Listings measured', N(d.li.length), 'claimed listings') + '</div><div class="so8bar"><input class="so8i w" type="search" placeholder="Search listings or PIN" aria-label="Search listings" value="' + esc(S.lq) + '" oninput="socLQ(this.value)"><select class="so8i" aria-label="Sort listings" onchange="socLS(this.value)">' + opts([['imp', 'Most seen first'], ['low', 'Least seen first'], ['az', 'A to Z']], S.ls) + '</select></div><div id="so8ll">' + llist() + '</div>' : '<div class="note">No listing figures yet. They arrive once a day when the admin panel is open in Chrome.</div>', 'Always the last 30 days, whichever dates you choose above. Not part of the social media total. Tap a listing to see everything about it.');
    if (d.ads && d.ads.imp) h += card('Paid ads', '<div class="grid">' + tile('Times ads were shown', N(d.ads.imp), 'since the first ad') + tile('Link clicks', N(d.ads.clicks), '') + tile('Spent', '₹' + N(d.ads.spend), '') + '</div>', 'The whole Meta ad account. Kept apart from the totals above; details are in the Meta tab.');
    return h;
  }
  // the clean screen for meetings: totals since 1 September, best posts, listings. No problems, spend or internal names.
  function prospect() {
    var o = document.getElementById('so8view'); if (o) o.remove(); if (!S.show || !S.d) return;
    var keep = [S.r, S.pf, S.kind]; S.r = 'all'; S.pf = S.kind = ''; var L = inSpan(), g = gbp(); S.r = keep[0]; S.pf = keep[1]; S.kind = keep[2];
    var by = Object.keys(PF).map(function (k) { return [k, k === 'gbp' ? g && g[0] : sum(L.filter(function (p) { return p[1] === k; }), 7)]; }).filter(function (r) { return r[1] && r[0] !== 'gbp'; }).sort(function (a, b) { return b[1] - a[1]; });
    var fol = 0; (S.d.st || []).forEach(function (s) { fol += s[2] || 0; }); var li = S.d.li || [], T = li.reduce(function (t, r) { return t + r[1]; }, 0), B = S.biz; if (B) { T = limp(); fol = 0; }
    var box = function (v, t) { return v ? '<div><b>' + N(v) + '</b><span>' + t + '</span></div>' : ''; };
    var seen = {}, top = L.filter(function (p) { return p[7] && U(p[6]) && p[2] !== 'Story'; }).sort(function (a, b) { return b[7] - a[7]; }).filter(function (p) { var k = p[4].slice(0, 40).toLowerCase(); if (seen[k]) return false; seen[k] = 1; return true; }).slice(0, 6);
    o = document.createElement('div'); o.id = 'so8view'; o.className = 'so8v'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Results for a prospect');
    o.innerHTML = '<div class="in"><div class="top"><div><h2>' + (B ? esc(lname(B)) : 'List My India™ 🇮🇳') + '</h2><div class="s">' + (B ? 'Reach through List My India™ 🇮🇳' : 'Our reach online') + ', 1 September 2026 to ' + dl(Date.now()) + '</div></div><button class="x" onclick="socShow(0)">Close</button></div>' +
      '<div class="big">' + N(sum(L, 7)) + '</div><div class="s">' + (B ? 'times posts about this business were seen on social media' : 'times our posts were seen on social media') + '</div><div class="g">' + box(L.length, 'posts published') + (sum(L, 16) ? box(sum(L, 16), 'more views from our YouTube ads') : '') + box(sum(L, 9), sum(L, 16) ? 'likes, also on advertised videos' : 'likes') + box(sum(L, 10), 'comments') + box(sum(L, 11), 'shares') + box(sum(L, 13), 'clicks') + box(fol, 'followers in total') + '</div>' +
      (T ? '<h3>' + (B ? 'Listing on listmyindia.com' : 'Businesses on listmyindia.com') + '</h3><div class="g">' + box(T, 'listing impressions in the last 30 days') + (B ? '' : box(li.length, 'listings measured')) + (g ? box(g[0], 'views of our Google profile') : '') + '</div>' : '') +
      '<h3>Views by platform</h3><div class="g">' + by.map(function (r) { return box(r[1], PF[r[0]].replace(/ \(.*/, ' profile')); }).join('') + '</div>' +
      (top.length ? '<h3>Most seen posts</h3><div class="g">' + top.map(function (p) { return '<a class="k" style="padding:0" href="' + U(p[5]) + '" target="_blank" rel="noopener">' + pic(p[6]) + '<div><b style="display:inline">' + N(p[7]) + '</b> views<br><span>' + esc(PF[p[1]].replace(/ \(.*/, '')) + '</span><div class="c">' + esc(p[4]) + '</div></div></a>'; }).join('') + '</div>' : '') + '</div>';
    o.onkeydown = function (e) { if (e.key === 'Escape') socShow(0); }; document.body.appendChild(o); o.querySelector('.x').focus();
  }
  function part(id, f) { var e = document.getElementById(id); if (e) e.innerHTML = f(); }
  window.socLoad = function (f) { load(f); };
  window.socShow = function (v) { S.show = !!v; document.body.style.overflow = v ? 'hidden' : ''; prospect(); };
  window.socR = function (r) { S.r = r; S.n = 20; paint(); }; window.socD = function (k, v) { S[k] = v; paint(); };
  window.socPf = function (p) { S.pf = p; S.kind = ''; S.n = 20; paint(); }; window.socK = function (k) { S.kind = k; S.n = 20; paint(); };
  window.socBiz = function (b, up) { S.biz = b; S.pf = S.kind = ''; S.n = 20; if (b) S.r = 'all'; paint(); if (up) window.scrollTo(0, 0); };
  window.socS = function (v) { S.sort = v; part('so8list', list); }; window.socUp = function () { S.up = !S.up; paint(); }; window.socOp = function (o) { S.op = o; };
  window.socQ = function (v) { S.q = v; S.n = 20; part('so8list', list); }; window.socMore = function () { S.n += 30; part('so8list', list); };
  window.socLQ = function (v) { S.lq = v; S.ln = 10; part('so8ll', llist); }; window.socLS = function (v) { S.ls = v; part('so8ll', llist); }; window.socLMore = function () { S.ln += 30; part('so8ll', llist); };
  window.socCsv = function () {
    var q = function (v) { v = v === null ? '' : String(v); if (/^[=+@\-]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    var t = [['Platform', 'Type', 'Date', 'Post', 'Link'].concat(ME.map(function (m) { return m[1]; }), ['Ad views'])].concat(rows().map(function (p) { return [PF[p[1]] || p[1], p[2], KD(p[3]), p[4], p[5]].concat(ME.map(function (m) { return p[m[0]]; }), [p[16] || 0]); })).map(function (r) { return r.map(q).join(','); }).join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + t], { type: 'text/csv' })); a.download = 'List My India social media ' + KD(Date.now()) + '.csv'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  };
  var _render = render;
  render = function () {
    if (TAB !== 'social') return _render.apply(this, arguments);
    charts.forEach(function (c) { c.destroy(); }); charts = [];
    if (!S.began) load(0);
    document.getElementById('view').innerHTML = vSoc();
  };
  if (D) { try { buildShell(); } catch (e) { } }
})();
