/* List My India™ — Founder Tracker add-on: Posts (schedule + captions + media in one place)
 * Loaded by one line before </body> in mytracker/dash.html:  <script src="posts.js?v=1"></script>
 * Data = D.posts (Code.gs → postsData_ → "LMI Post Schedule" sheet: tab Schedule = automatic posts, tab Manual_Posts = by-hand posts).
 * v2 (29 Nov 2026): date slider.
 * v3 (2 Dec 2026): the four summary boxes are clickable (Auto waiting / Auto posted / Manual to do / Next up) and open that list;
 *     to-do lists show the longest-pending post first, done lists the latest first; overdue manual posts show how many days.
 * v4 (18 Dec 2026): Media view = big tiles (newest first, by month, filter All / Still to go / Fully posted); tap a tile → full schedule pop-up.
 */
(function () {
  if (typeof TABS === 'undefined' || typeof render !== 'function') return;
  if (!TABS.some(function (t) { return t[0] === 'posts'; })) {
    var at = -1; TABS.forEach(function (t, i) { if (t[0] === 'leads') at = i; });
    TABS.splice(at >= 0 ? at + 1 : TABS.length, 0, ['posts', 'Posts']);
  }
  if (typeof ICON !== 'undefined') ICON.posts = '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/><path d="M8 14h3M8 17.5h6"/>';

  var css = document.createElement('style');
  css.textContent =
    '.pbar{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}.pbar button,.pbar select{border:1px solid var(--line);background:#fff;color:var(--navy);border-radius:999px;padding:7px 13px;font:600 13px Poppins,system-ui,sans-serif;cursor:pointer}' +
    '.pbar button.on{background:var(--navy);color:#fff;border-color:var(--navy)}.pbar .sp{flex:1}' +
    '.pday{font:700 13px Poppins,system-ui,sans-serif;color:var(--navy);margin:14px 0 6px;display:flex;justify-content:space-between;align-items:baseline}.pday span{font-weight:500;color:var(--mute);font-size:12px}' +
    '.pc{background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:0 0 8px;display:flex;gap:10px}' +
    '.pc.hold{background:#FAFAFA}.pc.bad{border-color:#E57373}.pc.od{border-color:#F2A900;background:#FFF8E1}.pc.fin{opacity:.78}' +
    '.pt{flex:0 0 56px;width:56px;height:56px;border-radius:8px;background:#EEF2FA center/cover no-repeat;border:1px solid var(--line);display:flex;align-items:center;justify-content:center;font-size:20px;color:#7A8AAE}' +
    '.pm{flex:1;min-width:0}.pm .h{display:flex;justify-content:space-between;gap:8px;font-weight:600;font-size:14px}.pm .h .w{white-space:nowrap;color:var(--mute);font-weight:600;font-size:12.5px}' +
    '.pm .s{font-size:12.5px;color:var(--mute);margin-top:2px;overflow-wrap:anywhere;line-height:1.5}' +
    '.pm .b{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px}' +
    '.pk{border-radius:999px;padding:2px 9px;font:600 11.5px Poppins,system-ui,sans-serif;white-space:nowrap}.pk.au{background:#E3EDFF;color:#0046BF}.pk.ma{background:#FFF1D6;color:#8A5A00}' +
    '.pk.ok{background:#E3F6E8;color:#1B7F3B}.pk.wt{background:#EEF2FA;color:#41507A}.pk.er{background:#FDE7E7;color:#C62828}.pk.od{background:#FFE6A8;color:#8A5A00}' +
    '.pbtn{border:1px solid var(--line);background:#fff;color:var(--blue);border-radius:8px;padding:5px 10px;font:600 12.5px Poppins,system-ui,sans-serif;cursor:pointer;text-decoration:none}' +
    '.pbtn.pr{background:var(--blue);color:#fff;border-color:var(--blue)}.pbtn:disabled{opacity:.5}' +
    '.pcap{display:none;margin-top:8px}.pcap.on{display:block}.pcap pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#F5F8FF;border:1px solid var(--line);border-radius:8px;padding:9px 10px;margin:0;font:13px/1.5 Poppins,system-ui,sans-serif;color:var(--navy);max-height:340px;overflow:auto}' +
    '.pmed{display:grid;grid-template-columns:1fr;gap:8px}@media(min-width:760px){.pmed{grid-template-columns:1fr 1fr}}' +
    '.pmed .pc{margin:0}.pmed .pt{flex-basis:84px;width:84px;height:84px}' +
    '.pstrip{display:flex;align-items:stretch;gap:6px;overflow-x:auto;padding:4px 2px 10px;margin:0 0 6px;scroll-behavior:smooth;-webkit-overflow-scrolling:touch}' +
    '.pmo{flex:0 0 auto;writing-mode:vertical-rl;transform:rotate(180deg);font:700 11.5px Poppins,system-ui,sans-serif;color:#fff;background:var(--navy);border-radius:8px;padding:6px 3px;letter-spacing:.5px;text-align:center}' +
    '.pd{flex:0 0 auto;width:54px;border:1px solid var(--line);background:#fff;border-radius:12px;padding:6px 0 7px;text-align:center;font-family:Poppins,system-ui,sans-serif;color:var(--navy);cursor:pointer}' +
    '.pd .wd{font-size:10.5px;font-weight:600;color:var(--mute);text-transform:uppercase}.pd .dn{font-size:19px;font-weight:700;line-height:1.2}.pd .ct{font-size:10.5px;font-weight:600;margin-top:1px;color:var(--blue)}' +
    '.pd.fin{background:#F1FAF3;border-color:#BFE3C9}.pd.fin .ct{color:#1B7F3B}' +
    '.pd.off{background:#F4F6FA;color:#B4BDD0;cursor:default;border-style:dashed;pointer-events:none}.pd.off .wd,.pd.off .dn{color:#B4BDD0}' +
    '.pd.td{box-shadow:0 0 0 2px #F2A900}.pd.sel{background:var(--navy);border-color:var(--navy);color:#fff}.pd.sel .wd,.pd.sel .ct{color:#fff}' +
    '.grid .tile.pon{outline:3px solid var(--blue);outline-offset:-1px;box-shadow:0 6px 18px rgba(0,70,191,.18)}' +
    '.phd{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;background:#EEF3FF;border:1px solid #C9D6F5;border-radius:10px;padding:8px 12px;margin:0 0 10px;font-size:13px;color:var(--navy)}.phd b{font-weight:700}' +
    '.pc.nx{box-shadow:0 0 0 3px var(--blue)}' +
    '.mth{font:700 13px Poppins,system-ui,sans-serif;color:var(--navy);margin:16px 0 8px;text-transform:uppercase;letter-spacing:.6px}' +
    '.mtg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}@media(min-width:700px){.mtg{grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px}}' +
    '.mt{all:unset;box-sizing:border-box;display:flex;flex-direction:column;background:#fff;border:1px solid var(--line);border-radius:14px;overflow:hidden;cursor:pointer;transition:transform .12s,box-shadow .12s}' +
    '.mt:hover,.mt:focus-visible{transform:translateY(-2px);box-shadow:0 8px 22px rgba(5,19,45,.14)}.mt.pend{border-color:#F2C14E}' +
    '.mt .im{position:relative;aspect-ratio:1/1;background:#EEF2FA center/cover no-repeat}' +
    '.mtv{position:absolute;left:8px;top:8px;width:30px;height:30px;border-radius:50%;background:rgba(5,19,45,.72);color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px}' +
    '.mtc{position:absolute;right:8px;top:8px;border-radius:999px;padding:3px 9px;font:700 11.5px Poppins,system-ui,sans-serif;box-shadow:0 1px 4px rgba(0,0,0,.18)}.mtc.ok{background:#E3F6E8;color:#1B7F3B}.mtc.wt{background:#FFE6A8;color:#7A4E00}.mtc.er{background:#FDE7E7;color:#C62828}' +
    '.mtb{padding:8px 10px 10px}.mtn{font:600 13.5px/1.35 Poppins,system-ui,sans-serif;color:var(--navy);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.mtm{font-size:12px;color:var(--mute);margin-top:3px}' +
    '.pmod{position:fixed;inset:0;background:rgba(5,19,45,.6);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.pmw{position:relative;background:#fff;border-radius:16px;max-width:980px;width:100%;max-height:92vh;overflow:auto;display:flex;flex-direction:column}@media(min-width:800px){.pmw{flex-direction:row}}' +
    '.pmi{flex:0 0 auto;background:#05132D;display:flex;align-items:center;justify-content:center}@media(min-width:800px){.pmi{flex:0 0 44%}}.pmi img{display:block;width:100%;max-height:60vh;object-fit:contain}@media(min-width:800px){.pmi img{max-height:92vh}}' +
    '.pmd{flex:1;min-width:0;padding:16px 18px}.pmt{font:700 17px/1.35 Poppins,system-ui,sans-serif;color:var(--navy);padding-right:34px}.pmd .s{font-size:13px;color:var(--mute);margin-top:3px}' +
    '.pmd .b{display:flex;gap:6px;flex-wrap:wrap}.msd{font:700 12.5px Poppins,system-ui,sans-serif;color:var(--navy);margin:12px 0 5px}' +
    '.pmx{position:absolute;right:10px;top:10px;z-index:2;width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.92);color:var(--navy);font-size:16px;cursor:pointer;box-shadow:0 1px 5px rgba(0,0,0,.25)}' +
    '.pwarn{background:#FFF8E1;border:1px solid #F2A900;border-radius:10px;padding:8px 12px;margin:0 0 10px;font-size:13px;color:#5A3D00}';
  document.head.appendChild(css);

  var VIEW = 'agenda', FIL = 'up', SD = '', SX = null, MODE = '', NX = '', OPEN = {}, TH = window._pth = window._pth || {}, Q = [];
  var PF = { ig_reel: 'Instagram Reel', ig_story: 'Instagram Story', ig_photo: 'Instagram post', ig_photo_story: 'Instagram Story (photo)', fb_photo: 'Facebook photo', fb_video: 'Facebook video',
    li_image: 'LinkedIn (personal)', li_video: 'LinkedIn (personal)', li_text: 'LinkedIn (personal)', th_image: 'Threads', th_video: 'Threads', th_text: 'Threads',
    li_page: 'LinkedIn Page', gbp: 'Google Business Profile', lmi: 'List My India platform', wa: 'WhatsApp national', wa17: 'WhatsApp 201017' };
  var DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function P() { return D.posts || {}; }
  function istNow() { try { return new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' }).slice(0, 16); } catch (e) { return ''; } }
  function dayOf(w) { return String(w).slice(0, 10); }
  function dayLabel(w) { var p = String(w).slice(0, 10).split('-'); if (p.length < 3) return esc(w); var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); return DN[d.getUTCDay()] + ' ' + (+p[2]) + ' ' + MN[+p[1] - 1]; }
  function timeOf(w) { var h = +String(w).slice(11, 13), m = String(w).slice(14, 16); if (isNaN(h)) return ''; return ((h + 11) % 12 + 1) + ':' + m + ' ' + (h >= 12 ? 'PM' : 'AM'); }
  function pfName(p) { return PF[p] || p; }
  // Next up = the next post not yet done that is due from now on (overdue ones are under Manual — to do); else the oldest pending.
  function nextUp(items) { var now = istNow(), p = items.filter(function (x) { return !x.fin && !x.bad; }); return p.filter(function (x) { return x.when >= now; })[0] || p[0]; }
  function daysLate(w, now) { var a = Date.parse(String(w).slice(0, 10) + 'T00:00:00Z'), b = Date.parse(String(now).slice(0, 10) + 'T00:00:00Z'); return isNaN(a) || isNaN(b) ? 0 : Math.max(0, Math.round((b - a) / 864e5)); }

  function norm() {
    var now = istNow(), out = [];
    (P().auto || []).forEach(function (a) {
      var st = a.status, s, k;
      if (/^POSTED/.test(st)) { s = 'Posted ✓'; k = 'ok'; } else if (/^FAILED/.test(st)) { s = 'Failed'; k = 'er'; } else if (/^POSTING/.test(st)) { s = 'Posting…'; k = 'wt'; }
      else if (a.appr === 'Y') { s = a.when < now ? 'Due — posts within 10 min' : 'Approved · scheduled'; k = 'wt'; } else { s = 'Not approved yet'; k = 'od'; }
      out.push({ kind: 'auto', key: 'a' + a.r, r: a.r, when: a.when, pf: a.pf, name: a.content || a.title, title: a.title, file: a.file, cap: a.cap, st: s, sk: k,
        fin: /^POSTED/.test(st), bad: /^FAILED/.test(st), canApprove: !st, appr: a.appr, res: a.res, note: st });
    });
    (P().manual || []).forEach(function (m) {
      var fin = m.done === 'Y', od = !fin && m.when < now, odd = od ? daysLate(m.when, now) : 0;
      out.push({ kind: 'manual', key: 'm' + m.r, r: m.r, when: m.when, pf: m.pf, name: m.content, title: m.content, file: m.file, cap: m.cap,
        st: fin ? 'Done ✓' : od ? (odd ? 'Overdue · ' + odd + ' day' + (odd > 1 ? 's' : '') : 'Overdue · today') : 'To post by hand', sk: fin ? 'ok' : od ? 'od' : 'wt', fin: fin, od: od, odd: odd, bad: false, note: m.note, link: m.link });
    });
    out.sort(function (a, b) { return a.when < b.when ? -1 : a.when > b.when ? 1 : (a.kind < b.kind ? -1 : 1); });
    return out;
  }

  function thumbBox(id) {
    if (!id) return '<div class="pt">▶</div>';
    return '<div class="pt" style="background-image:url(\'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w200\')"></div>';
  }
  function dlLink(id) { return 'https://drive.google.com/uc?export=download&id=' + encodeURIComponent(id); }
  function viewLink(id) { return 'https://drive.google.com/file/d/' + encodeURIComponent(id) + '/view'; }

  function cardHtml(x) {
    var cls = 'pc' + (x.bad ? ' bad' : x.od ? ' od' : x.kind === 'auto' && x.sk === 'od' ? '' : '') + (x.fin ? ' fin' : '') + (x.kind === 'auto' && !x.fin && x.appr === 'N' && !x.bad ? ' hold' : '');
    var open = !!OPEN[x.key];
    var capTxt = x.cap || (x.pf === 'ig_story' || x.pf === 'ig_photo_story' ? '(Story — no caption)' : (x.kind === 'manual' && x.fin ? '(already posted — caption not kept)' : '(no caption)'));
    var btns = '';
    if (x.cap) btns += '<button class="pbtn" onclick="pstToggle(\'' + x.key + '\')">' + (open ? 'Hide caption' : 'Caption') + '</button>' +
      '<button class="pbtn" onclick="pstCopy(\'' + x.key + '\',this)">Copy</button>';
    if (x.file) btns += '<a class="pbtn" target="_blank" rel="noopener" href="' + viewLink(x.file) + '">Open media</a><a class="pbtn" href="' + dlLink(x.file) + '">Download</a>';
    if (x.kind === 'manual') btns += x.fin ? '<button class="pbtn" onclick="pstDone(' + x.r + ',\'N\',this)">Undo</button>' : '<button class="pbtn pr" onclick="pstDone(' + x.r + ',\'Y\',this)">✓ Mark done</button>';
    if (x.kind === 'auto' && x.canApprove) btns += x.appr === 'Y' ? '<button class="pbtn" onclick="pstAppr(' + x.r + ',\'N\',this)">Hold</button>' : '<button class="pbtn pr" onclick="pstAppr(' + x.r + ',\'Y\',this)">Approve</button>';
    var res = (x.res && x.fin) ? (/^https?:/.test(x.res) ? '<a class="pbtn" target="_blank" rel="noopener" href="' + esc(x.res) + '">View post ↗</a>' : '<span class="pk wt" title="Post id">id ' + esc(x.res.slice(0, 28)) + '</span>') : '';
    return '<div class="' + cls + '" id="pc_' + x.key + '">' + thumbBox(x.file) + '<div class="pm">' +
      '<div class="h"><span>' + esc(pfName(x.pf)) + '</span><span class="w">' + timeOf(x.when) + '</span></div>' +
      '<div class="s">' + esc(x.name || '') + (x.note && x.kind === 'auto' && /^FAILED/.test(x.note) ? '<br><b class="neg">' + esc(x.res.slice(0, 160)) + '</b>' : '') + (x.kind === 'manual' && x.note ? ' · ' + esc(x.note) : '') + '</div>' +
      '<div class="b"><span class="pk ' + (x.kind === 'auto' ? 'au' : 'ma') + '">' + (x.kind === 'auto' ? 'AUTO' : 'MANUAL') + '</span><span class="pk ' + x.sk + '">' + esc(x.st) + '</span>' + res + '</div>' +
      (btns ? '<div class="b">' + btns + '</div>' : '') +
      '<div class="pcap' + (open ? ' on' : '') + '" id="pcap_' + x.key + '"><pre>' + esc(capTxt) + '</pre></div></div></div>';
  }

  function summary(items) {
    var ap = items.filter(function (x) { return x.kind === 'auto'; }), ma = items.filter(function (x) { return x.kind === 'manual'; });
    var queued = ap.filter(function (x) { return !x.fin && !x.bad && x.appr === 'Y'; }).length, held = ap.filter(function (x) { return !x.fin && !x.bad && x.appr !== 'Y'; }).length;
    var posted = ap.filter(function (x) { return x.fin; }).length, failed = ap.filter(function (x) { return x.bad; }).length;
    var mp = ma.filter(function (x) { return !x.fin; }).length, od = ma.filter(function (x) { return x.od; }).length, md = ma.filter(function (x) { return x.fin; }).length;
    var nxt = nextUp(items);
    var on = function (m) { return MODE === m ? ' pon' : ''; };
    return '<div class="grid">' +
      tile('Auto — waiting', num(queued + held), held ? held + ' not approved yet' : 'all approved', '!pstTile(\'aw\')', (held ? 'alert' : '') + on('aw')) +
      tile('Auto — posted', num(posted), failed ? failed + ' failed' : 'no failures', '!pstTile(\'ap\')', (failed ? 'alert' : '') + on('ap')) +
      tile('Manual — to do', num(mp), od ? od + ' overdue' : md + ' done so far', '!pstTile(\'mt\')', (od ? 'alert' : '') + on('mt')) +
      tile('Next up', nxt ? esc(dayLabel(nxt.when)) + ' · ' + timeOf(nxt.when) : '—', nxt ? esc(pfName(nxt.pf)) + ' · ' + esc((nxt.name || '').slice(0, 40)) : 'nothing pending', nxt ? '!pstTile(\'nx\')' : '', on('nx')) + '</div>';
  }


  function ymd(d) { return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2); }
  function strip(sel) {
    if (!sel.length) return '';
    var by = {}; sel.forEach(function (x) { var d = dayOf(x.when); (by[d] = by[d] || []).push(x); });
    var days = Object.keys(by).sort(), a = days[0].split('-'), z = days[days.length - 1].split('-'), cur = new Date(Date.UTC(+a[0], +a[1] - 1, +a[2])), end = new Date(Date.UTC(+z[0], +z[1] - 1, +z[2]));
    var today = istNow().slice(0, 10), h = '<button class="pd' + (SD ? '' : ' sel') + '" onclick="pstDay(\'\')" style="width:44px"><div class="wd">All</div><div class="dn">∗</div></button>', lastM = '', guard = 0;
    while (cur <= end && guard++ < 400) {
      var k = ymd(cur), m = k.slice(0, 7), list = by[k] || [];
      if (m !== lastM) { lastM = m; h += '<div class="pmo">' + MN[cur.getUTCMonth()] + ' ' + cur.getUTCFullYear() + '</div>'; }
      var left = list.filter(function (x) { return !x.fin; }).length, cls = 'pd' + (list.length ? (left ? '' : ' fin') : ' off') + (k === today ? ' td' : '') + (k === SD ? ' sel' : '');
      h += '<button class="' + cls + '" id="pd_' + k + '" ' + (list.length ? 'onclick="pstDay(\'' + k + '\')"' : 'disabled aria-disabled="true"') + ' title="' + (list.length ? list.length + ' post' + (list.length > 1 ? 's' : '') + ' · ' + left + ' to go' : 'No posts scheduled') + '">' +
        '<div class="wd">' + DN[cur.getUTCDay()] + '</div><div class="dn">' + cur.getUTCDate() + '</div><div class="ct">' + (list.length ? (left ? left + ' to go' : '✓ done') : '—') + '</div></button>';
      cur = new Date(cur.getTime() + 86400000);
    }
    return '<div class="pstrip" id="pstrip">' + h + '</div>';
  }
  window.pstDay = function (d) { SD = d; NX = ''; if (d) FIL = 'all'; if (MODE === 'nx') MODE = ''; render(); };

  function agenda(items) {
    var list = items.filter(function (x) { return SD ? dayOf(x.when) === SD : FIL === 'all' ? true : FIL === 'done' ? x.fin : !x.fin; });
    if (!SD && FIL === 'done') list = list.slice().reverse();                 // done: latest first; to do: longest pending first
    if (!list.length) return '<div class="card" style="text-align:center;color:var(--mute)">Nothing here.</div>';
    var h = '', cur = '', cnt = {}; list.forEach(function (x) { var d = dayOf(x.when); cnt[d] = (cnt[d] || 0) + 1; });
    list.forEach(function (x) { var d = dayOf(x.when);
      if (d !== cur) { cur = d; h += '<div class="pday">' + dayLabel(x.when) + '<span>' + cnt[d] + ' post' + (cnt[d] > 1 ? 's' : '') + (d === istNow().slice(0, 10) ? ' · today' : '') + '</span></div>'; }
      h += cardHtml(x).replace('<div class="pc', '<div class="pc' + (x.key === NX ? ' nx' : '')); });
    return h;
  }

  // v4 (18 Dec 2026): Media = big tiles, newest first, grouped by month; tap a tile for its full posting schedule.
  var MF = 'all', MOPEN = '';
  var VID = /reel|video|story$/;
  function mediaGroups(items) {
    var m = {}, order = [];
    items.forEach(function (x) { if (!x.file) return; if (!m[x.file]) { m[x.file] = { id: x.file, name: x.name, rows: [] }; order.push(x.file); } m[x.file].rows.push(x); });
    order.forEach(function (id) { var o = m[id]; o.rows.sort(function (a, b) { return a.when < b.when ? -1 : a.when > b.when ? 1 : 0; });
      o.first = o.rows[0].when; o.last = o.rows[o.rows.length - 1].when; o.pend = o.rows.filter(function (r) { return !r.fin; }).length;
      o.od = o.rows.filter(function (r) { return r.od || r.bad; }).length; o.vid = o.rows.some(function (r) { return VID.test(r.pf) && r.pf !== 'ig_photo_story'; }); });
    order.sort(function (a, b) { return m[a].first > m[b].first ? -1 : m[a].first < m[b].first ? 1 : (m[a].name < m[b].name ? -1 : 1); });   // newest first
    return { m: m, order: order };
  }
  function shortDay(w) { return esc(dayLabel(w).replace(/^\w+ /, '')); }
  function range(o) { var a = shortDay(o.first), b = shortDay(o.last); return a === b ? a : a + ' – ' + b; }
  function chip(o) { return o.od ? '<span class="mtc er">' + o.od + ' overdue</span>' : o.pend ? '<span class="mtc wt">' + o.pend + ' to go</span>' : '<span class="mtc ok">✓ All posted</span>'; }
  function bigThumb(id, w) { return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w' + (w || 800); }

  function media(items) {
    var g = mediaGroups(items), all = g.order.length, pend = g.order.filter(function (id) { return g.m[id].pend; }).length;
    var list = g.order.filter(function (id) { var o = g.m[id]; return MF === 'pend' ? o.pend > 0 : MF === 'done' ? !o.pend : true; });
    var h = '<div class="pbar">' + [['all', 'All media · ' + all], ['pend', 'Still to go · ' + pend], ['done', 'Fully posted · ' + (all - pend)]].map(function (f) {
      return '<button class="' + (MF === f[0] ? 'on' : '') + '" onclick="pstMF(\'' + f[0] + '\')">' + f[1] + '</button>'; }).join('') + '</div>';
    if (!list.length) h += '<div class="card" style="text-align:center;color:var(--mute)">Nothing here.</div>';
    var lastM = '', body = '';
    list.forEach(function (id) { var o = g.m[id], mk = String(o.first).slice(0, 7);
      if (mk !== lastM) { if (lastM) body += '</div>'; lastM = mk; var p = mk.split('-'); body += '<div class="mth">' + MN[+p[1] - 1] + ' ' + p[0] + '</div><div class="mtg">'; }
      body += '<button class="mt' + (o.pend ? ' pend' : '') + '" onclick="pstMOpen(\'' + esc(id) + '\')" title="See posting schedule">' +
        '<div class="im" style="background-image:url(\'' + bigThumb(id) + '\')">' + (o.vid ? '<span class="mtv">▶</span>' : '') + chip(o) + '</div>' +
        '<div class="mtb"><div class="mtn">' + esc(o.name || 'Untitled') + '</div><div class="mtm">' + range(o) + ' · ' + o.rows.length + ' post' + (o.rows.length > 1 ? 's' : '') + '</div></div></button>'; });
    if (lastM) body += '</div>';
    h += body;
    if (MOPEN && g.m[MOPEN]) h += mediaModal(g.m[MOPEN]); else MOPEN = '';
    return h + '<div class="note" style="margin-top:10px">Newest media on top. Tap a tile to see where and when it is posted. Files open when signed in as listmyindia@gmail.com (or smile.sanjeev@gmail.com for the Mai Bhi Hoon Listed posters).</div>';
  }

  function mediaModal(o) {
    var by = {}, days = []; o.rows.forEach(function (r) { var d = dayOf(r.when); if (!by[d]) { by[d] = []; days.push(d); } by[d].push(r); });
    var sched = days.map(function (d) {
      return '<div class="msd">' + esc(dayLabel(d)) + '</div><div class="b">' + by[d].map(function (r) {
        return '<span class="pk ' + (r.fin ? 'ok' : r.bad ? 'er' : r.od ? 'od' : r.kind === 'auto' ? 'au' : 'ma') + '" title="' + esc((r.kind === 'auto' ? 'AUTO' : 'MANUAL') + ' · ' + r.st) + '">' +
          timeOf(r.when) + ' · ' + esc(pfName(r.pf)) + (r.fin ? ' ✓' : r.bad ? ' ✕' : r.od ? ' ⚠' : '') + '</span>'; }).join(' ') + '</div>'; }).join('');
    return '<div class="pmod" onclick="if(event.target===this)pstMOpen(\'\')"><div class="pmw" role="dialog" aria-modal="true">' +
      '<button class="pmx" onclick="pstMOpen(\'\')" aria-label="Close">✕</button>' +
      '<div class="pmi"><img src="' + bigThumb(o.id, 1200) + '" alt=""></div>' +
      '<div class="pmd"><div class="pmt">' + esc(o.name || 'Untitled') + '</div>' +
      '<div class="s">' + o.rows.length + ' posts · ' + o.pend + ' still to go · ' + range(o) + '</div>' +
      '<div class="b" style="margin:8px 0 4px"><span class="pk ok">✓ done</span><span class="pk au">auto · waiting</span><span class="pk ma">manual · to do</span><span class="pk od">⚠ overdue</span></div>' +
      sched +
      '<div class="b" style="margin-top:12px"><a class="pbtn" target="_blank" rel="noopener" href="' + viewLink(o.id) + '">Open</a><a class="pbtn" href="' + dlLink(o.id) + '">Download</a>' +
      '<button class="pbtn pr" onclick="pstMDay(\'' + dayOf(o.first) + '\')">Show in Day by day</button></div></div></div></div>';
  }
  window.pstMF = function (f) { MF = f; render(); };
  window.pstMOpen = function (id) { MOPEN = id; document.body.style.overflow = id ? 'hidden' : ''; render(); };
  window.pstMDay = function (d) { MOPEN = ''; document.body.style.overflow = ''; VIEW = 'agenda'; MODE = ''; NX = ''; SX = null; SD = d; FIL = 'all'; render(); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && MOPEN) pstMOpen(''); });

  window.vPosts = function () {
    var p = P();
    if (!D.posts) return card('Posts', '<div class="note">Appears after the Apps Script update (Posts.gs). Pull down to refresh.</div>');
    if (p.err) return card('Posts', '<div class="note">' + esc(p.err) + '</div>');
    var items = norm(), h = '';
    if (p.trigger === false) h += '<div class="pwarn">⚠️ The 10-minute auto-poster is not switched on (Apps Script trigger <b>runScheduled</b> missing) — auto posts will not go out.</div>';
    h += summary(items);
    h += '<div class="pbar" style="margin-top:12px">' +
      [['agenda', 'Day by day'], ['auto', 'Auto only'], ['manual', 'Manual only'], ['media', 'Media']].map(function (v) { return '<button class="' + (VIEW === v[0] ? 'on' : '') + '" onclick="pstView(\'' + v[0] + '\')">' + v[1] + '</button>'; }).join('') +
      (VIEW !== 'media' ? '<span class="sp"></span>' + [['up', 'To do'], ['done', 'Done'], ['all', 'All']].map(function (f) { return '<button class="' + (FIL === f[0] ? 'on' : '') + '" onclick="pstFil(\'' + f[0] + '\')">' + f[1] + '</button>'; }).join('') : '') + '</div>';
    if (VIEW === 'media') return h + media(items);
    var sel = VIEW === 'auto' ? items.filter(function (x) { return x.kind === 'auto'; }) : VIEW === 'manual' ? items.filter(function (x) { return x.kind === 'manual'; }) : items;
    if (SD && !sel.some(function (x) { return dayOf(x.when) === SD; })) SD = '';
    if (MODE) {
      var T = { aw: ['Auto posts not posted yet', 'earliest first'], ap: ['Auto posts already posted', 'latest first'], mt: ['Manual posts still to do', 'longest pending first'], nx: ['Next post due', 'highlighted'] }[MODE];
      var nOd = sel.filter(function (x) { return x.od; }).length;
      h += '<div class="phd" id="phd"><span>Showing: <b>' + T[0] + '</b> — ' + T[1] + (MODE === 'mt' && nOd ? ' · <b class="neg">' + nOd + ' overdue</b>' : '') + '</span><button class="pbtn" onclick="pstTile(\'\')">✕ Show everything</button></div>';
    }
    h += strip(sel) + agenda(sel);
    h += '<div class="note" style="margin-top:10px">Auto = posted by the 10-minute scheduler (needs <b>Approved</b>). Manual = you post by hand (WhatsApp channels, LinkedIn Page, Google Business Profile, List My India platform) — tap <b>Copy</b>, post, then <b>Mark done</b>. Everything is stored in the Google Sheet <a class="lk" target="_blank" rel="noopener" href="' + esc(p.sheet || '#') + '">LMI Post Schedule</a> (tabs Schedule and Manual_Posts); edits there show here after ↻ Refresh.</div>';
    return h;
  };

  function find(key) { return norm().filter(function (x) { return x.key === key; })[0]; }
  window.pstView = function (v) { if (MOPEN) { MOPEN = ''; document.body.style.overflow = ''; } VIEW = v; MODE = ''; NX = ''; render(); };
  window.pstFil = function (f) { FIL = f; MODE = ''; NX = ''; render(); };
  // Summary boxes → open that list. aw = auto not posted, ap = auto posted, mt = manual to do, nx = next post.
  window.pstTile = function (m) {
    MODE = m; NX = ''; SD = ''; SX = null;
    if (m === 'aw') { VIEW = 'auto'; FIL = 'up'; }
    else if (m === 'ap') { VIEW = 'auto'; FIL = 'done'; }
    else if (m === 'mt') { VIEW = 'manual'; FIL = 'up'; }
    else if (m === 'nx') { var n = nextUp(norm()); VIEW = 'agenda'; FIL = 'up'; if (n) { SD = dayOf(n.when); NX = n.key; } }
    else { VIEW = 'agenda'; FIL = 'up'; }
    render();
    var t = document.getElementById(NX ? 'pc_' + NX : 'phd') || document.querySelector('#view .pbar');
    if (t && m) setTimeout(function () { var hd = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hd')) || 0;
      window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - hd - 70, behavior: 'smooth' }); }, 30);
  };
  window.pstToggle = function (k) { OPEN[k] = !OPEN[k]; var e = document.getElementById('pcap_' + k); if (e) e.classList.toggle('on', !!OPEN[k]); render(); };
  window.pstCopy = function (k, btn) {
    var x = find(k); if (!x || !x.cap) return;
    function ok() { if (btn) { var t = btn.textContent; btn.textContent = 'Copied ✓'; setTimeout(function () { btn.textContent = t; }, 1500); } }
    function fb() { var a = document.createElement('textarea'); a.value = x.cap; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); ok(); } catch (e) { ldToast('Copy failed — open the caption and copy by hand', 1); } document.body.removeChild(a); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(x.cap).then(ok, fb); else fb();
  };
  function save(k, r, v, btn) {
    if (btn) { btn.disabled = true; }
    fetch(LMI_API + '?api=postSave&tok=' + encodeURIComponent(TOK) + '&d=' + encodeURIComponent(JSON.stringify({ k: k, r: r, v: v })), { credentials: 'omit', redirect: 'follow' })
      .then(function (x) { return x.json(); }).then(function (o) { if (!o.ok) throw new Error(o.error); D.posts = JSON.parse(o.r).posts; render(); ldToast('Saved ✓'); })
      .catch(function (e) { if (btn) btn.disabled = false; ldToast(String(e && e.message || 'Network problem — please try again'), 1); });
  }
  window.pstDone = function (r, v, b) { save('manual', r, v, b); };
  window.pstAppr = function (r, v, b) { save('auto', r, v, b); };

  var _render = render;
  render = function () {
    if (TAB !== 'posts') return _render.apply(this, arguments);
    charts.forEach(function (c) { c.destroy(); }); charts = [];
    var sy = window.scrollY;
    var old = document.getElementById('pstrip'); if (old) SX = old.scrollLeft;
    document.getElementById('view').innerHTML = vPosts();
    window.scrollTo(0, sy);
    var st = document.getElementById('pstrip');
    if (st) { if (SX !== null) st.scrollLeft = SX; else { var tg = document.getElementById('pd_' + (SD || istNow().slice(0, 10))) || st.querySelector('.pd:not(.off):not(.fin)'); if (tg) st.scrollLeft = Math.max(0, tg.offsetLeft - 60); SX = st.scrollLeft; } }
  };
  if (D) { try { buildShell(); } catch (e) {} }
})();
