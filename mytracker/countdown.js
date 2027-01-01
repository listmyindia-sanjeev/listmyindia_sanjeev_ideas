/* List My India™ — Founder Tracker add-on: COUNTDOWN tab for the PIN 201017 ad leads (v5, 1 Jan 2027)
 * Loaded by dash.html before navgroups.js. Data = POST api=cldList / cldAdd / cldSave (zzzzCountdown.js). Posters: mytracker/countdown/.
 * From 1 Jan 2027: lead-form leads of 31 Dec or later with no message or call noted get one message at the new rate. Sent = an update in the lead's history (api=leadUp).
 * Nothing is sent automatically: open the message in WhatsApp, attach the day's poster, send, come back and tap "Yes, sent". */
(function () {
  if (typeof TABS === 'undefined' || typeof render !== 'function') return;
  if (!TABS.some(function (t) { return t[0] === 'countdown'; })) TABS.push(['countdown', 'Countdown']);
  if (typeof ICON !== 'undefined') ICON.countdown = '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>';
  var LINK = 'https://listmyindia.com/r/P6GMQH';
  var DAYS = [
    { d: '2026-12-27', s: '27 Dec', l: '5 days to go', f: 'lmi-5-days-to-go' },
    { d: '2026-12-28', s: '28 Dec', l: '4 days to go', f: 'lmi-4-days-to-go' },
    { d: '2026-12-29', s: '29 Dec', l: '3 days to go', f: 'lmi-3-days-to-go' },
    { d: '2026-12-30', s: '30 Dec', l: '2 days to go', f: 'lmi-2-days-to-go' },
    { d: '2026-12-31', s: '31 Dec', l: 'Last day', f: 'lmi-last-day' }];
  var S = window.CDN = { d: null, busy: false, err: '', text: '', note: '', sel: '' };
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function day(iso) { return DAYS.filter(function (x) { return x.d === iso; })[0]; }
  var FOLLOW = ['2026-12-29', '2026-12-31'];      // follow-ups; a first message can go on any day
  function before(iso) { return new Date(Date.parse(iso + 'T00:00:00Z') - 864e5).toISOString().slice(0, 10); }
  function fits(x, d) { return !x.sent.length || (FOLLOW.indexOf(d) >= 0 && x.sent.indexOf(d) < 0 && x.sent.indexOf(before(d)) < 0); }
  function nextFor(x, t) { return DAYS.filter(function (y) { return y.d > t && fits(x, y.d); })[0]; }
  function hello(x) { var g = String(x.greet || ''); return 'Hello ' + (g && !/\d/.test(g) && !/^(whatsapp|meta|lead|user|unknown|the|shri|new)$/i.test(g) && g.length > 1 ? g + ' ' : '') + 'Ji,'; }

  // ── the messages, one per day
  var PRICE = '💰 31 December tak: ₹99/month + GST (one-time setup ₹99 + GST)\n📈 1 January se PIN 201017 mein: ₹149/month + GST (setup ₹149 + GST)\n🔒 31 December tak lene par ₹99 ka rate wahi rahega, jab tak subscription active hai';
  var END = '👉 ' + LINK + '\nMadad chahiye to isi chat mein *HAAN* likhiye.\n\nSanjeev, List My India™ 🇮🇳\n📞 95556 14476\n\n_Aage message nahi chahiye to STOP likh dijiye._';
  function intro(x) { return x.sent.length ? '' : 'Main Sanjeev, List My India™ se. Aapne humse enquiry ki thi, isliye yeh message.\n\n'; }
  var AREA = 'Agar aap Raj Nagar Extension mein koi business chalate hain, to yeh offer aapke liye hai.\n\n';
  function why(top) { return function (x) { return hello(x) + '\n\n' + intro(x) + AREA + top + '\n\nPremium listing mein aapko milta hai:\n✅ Customer ki enquiry seedhe aapko\n✅ Unlimited products aur services, photo ke saath\n✅ Roz ek photo ya 30 second ka video\n\n' + PRICE + '\n\n' + END; }; }
  var MSG = {
    '2026-12-27': why('⏳ *₹99 rate ke liye 5 din baaki hain.*'),
    '2026-12-28': why('⏳ *₹99 rate ke liye 4 din baaki hain.*'),
    '2026-12-30': why('⏳ *₹99 rate ke liye sirf aaj aur kal baaki hain.*'),
    '2026-12-29': function (x) { return hello(x) + '\n\n' + intro(x) + AREA + '⏳ *3 din baaki, aur sirf 3 step:*\n\n1️⃣ List My India par register karein\n2️⃣ Apna business add karein\n3️⃣ Premium chunkar payment karein\n\n' + PRICE + '\n\n' + END; },
    '2026-12-31': function (x) { return hello(x) + '\n\n' + intro(x) + AREA + '⏰ *Aaj aakhri din hai, raat 11:59 baje tak.*\n\nAaj Premium lenge to ₹99/month ka rate wahi rahega, jab tak subscription active hai. Kal se PIN 201017 mein naya rate ₹149/month hai.\n\n(GST alag. One-time setup aaj ₹99, kal se ₹149. Free listing free hi rahegi.)\n\n' + END; }
  };

  // ── after the offer: lead-form leads from 31 Dec with nothing noted since; ₹99 is over, so these carry the new rate
  var SENT = 'WhatsApp message sent: new rate (₹149)', HAS = /^Already listed free: /;
  function row(x) { var L = (typeof D !== 'undefined' && D && D.leads && D.leads.rows) || []; for (var i = 0; i < L.length; i++) if (Number(L[i][1]) === x.sr) return L[i][0]; return 0; }
  function ups(x) { var r = row(x), u = (typeof D !== 'undefined' && D && D.leadUps) || {}; return (r && u[r]) || []; }
  function newDay(x) { var u = ups(x).filter(function (y) { return y.x === SENT; })[0]; return u ? u.d : ''; }
  function newLead(x) {
    var u = ups(x), f = u[0];
    return S.d.today > '2026-12-31' && !x.st && !x.sent.length && !/(\d)\1{7}/.test(x.k) && !!f && /^New lead: .*lead form/.test(f.x) && f.d >= '2026-12-31' &&
      u.slice(1).every(function (y) { return HAS.test(y.x); });
  }
  function newMsg(x) {
    var has = ups(x).filter(function (y) { return HAS.test(y.x); })[0], biz = has ? has.x.replace(HAS, '').split(';').map(function (b) { return '*' + b.trim() + '*'; }) : [];
    return hello(x) + '\n\nMain Sanjeev, List My India™ se. Aapne 31 December ko hamara form bhara tha, isliye yeh message. Jawab mein der hui, maaf kijiyega.\n\n' +
      (biz.length ? biz.join(' aur ') + (biz.length > 1 ? ' pehle se free listed hain' : ' pehle se free listed hai') + ', shukriya! 🙏 Free listing free hi rahegi.\n\nPremium mein upgrade karne par har listing ko milta hai:'
        : 'Agar aap Raj Nagar Extension mein koi business chalate hain, to use List My India par *free* mein list kar sakte hain.\n\nZyada chahiye to Premium listing mein milta hai:') +
      '\n✅ Customer ki enquiry seedhe aapko\n✅ 10 products ya services aur 20 photos tak\n✅ Roz ek photo ya 30 second ka video\n\n💰 PIN 201017 mein Premium: ₹149/month + GST' + (biz.length ? ' har listing' : '') + ' (one-time setup ₹149 + GST)\n₹99 wala offer 31 December ko khatam ho gaya.\n\n' +
      (biz.length ? 'Upgrade ke liye apne account mein login karein:\n👉 https://listmyindia.com\nMadad chahiye to isi chat mein *HAAN* likhiye.' + END.slice(END.indexOf('\n\nSanjeev')) : END);
  }

  var css = document.createElement('style');
  css.textContent = '.cdb{border:1px solid var(--line);background:#fff;border-radius:18px;padding:9px 15px;font:600 13px Poppins,system-ui,sans-serif;cursor:pointer;color:var(--ink);text-decoration:none;display:inline-block}.cdb.p{background:#0E7A41;border-color:#0E7A41;color:#fff}.cdb.r{color:var(--bad)}.cdb:disabled{opacity:.5}' +
    '.cdf{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.cdt{display:flex;gap:16px;flex-wrap:wrap}.cdt img{width:220px;max-width:100%;border-radius:10px;display:block}.cdt>div{flex:1;min-width:220px}' +
    '.cdrow{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:11px 0;border-top:1px solid var(--line);flex-wrap:wrap}.cdrow:first-child{border-top:0}.cdrow b{font-size:14.5px}.cdrow small{display:block;color:var(--mute);font-size:12.5px;margin-top:2px}' +
    '.cdx{width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:10px;padding:10px;font:14px/1.45 Poppins,system-ui,sans-serif;color:var(--ink);background:#fff}.cdn{font-size:13px;line-height:1.55;color:var(--ink);margin:8px 0 0}.cdn li{margin:4px 0}' +
    '.cdw{position:fixed;inset:0;background:rgba(5,19,45,.55);z-index:9999;overflow:auto;padding:14px;display:flex}.cdm{background:#fff;border-radius:14px;max-width:560px;width:100%;margin:auto;padding:16px;box-sizing:border-box}.cdm h3{margin:0 0 8px;font-size:16px}';
  document.head.appendChild(css);

  function call(api, d, ok, bad) {
    fetch(LMI_API + '?api=' + api, { method: 'POST', credentials: 'omit', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ tok: TOK, d: JSON.stringify(d || {}) }) })
      .then(function (r) { return r.json(); }).then(function (o) { if (!o.ok) throw new Error(o.error); return JSON.parse(o.r); })
      .then(ok, function (e) { bad(String((e && e.message) || 'Network problem. Please try again.')); });
  }
  function show() { if (TAB === 'countdown') { var t = document.getElementById('cdText'); if (t) S.text = t.value; render(); } }
  function load(b) {
    if (S.busy) return; S.busy = true; S.err = ''; if (b) b.disabled = true;
    call('cldList', null, function (x) { S.busy = false; S.at = Date.now(); S.d = x; show(); }, function (m) { S.busy = false; S.err = m; show(); if (S.d) ldToast(m, 1); });
  }
  function get(k) { return S.d.rows.filter(function (x) { return x.k === k; })[0]; }
  function sentTxt(x) { return x.sent.length ? 'Sent ' + x.sent.map(function (d) { return (day(d) || { s: d }).s; }).join(', ') : newDay(x) ? 'Sent ' + Number(newDay(x).slice(8)) + ' Jan, new rate' : 'No message yet'; }
  function line(x, btn, nx) { var f = nx && !x.st ? nextFor(x, S.d.today) : 0; return '<div class="cdrow"><div><b>' + E(x.name) + '</b><small>' + E(x.k) + (x.sr ? ' · Lead #' + x.sr : '') + ' · ' + E(sentTxt(x)) + (x.st ? ' · ' + E(x.st) : '') + (f ? ' · Next ' + f.s : '') + '</small></div><div class="cdf" style="margin:0">' + btn + '</div></div>'; }
  function open(x, label, cls) { return '<button class="cdb ' + (cls || '') + '" onclick="CDN.open(\'' + x.k + '\')">' + label + '</button>'; }
  function poster(p) {
    return '<div class="cdt"><img src="countdown/' + p.f + '.jpg" alt="Poster: ' + p.l + '"><div><p class="cdn" style="margin:0"><b>' + p.s + ': ' + p.l + '</b><br>Save this poster once, then attach the same one in each chat.</p><div class="cdf"><a class="cdb" href="countdown/' + p.f + '.jpg" download="' + p.f + '.jpg">Save poster</a><button class="cdb" onclick="CDN.copyImg(\'' + p.f + '\')">Copy poster</button></div><p class="cdn">On a computer, Copy poster lets you paste it straight into the WhatsApp chat.</p></div></div>';
  }
  function view() {
    if (!S.d) { if (!S.busy && !S.err) setTimeout(load, 0); return card('Countdown', S.err ? '<p class="cdn">Could not load: ' + E(S.err) + '</p><div class="cdf"><button class="cdb" onclick="CDN.reload(this)">Try again</button></div>' : '<p class="cdn">Loading…</p>'); }
    var t = S.d.today, p = day(t), R = S.d.rows, act = R.filter(function (x) { return !x.st; }), due = p ? act.filter(function (x) { return fits(x, t); }) : act.filter(newLead), h = '';
    h += '<div class="grid">' + tile('To send today', p || t > '2026-12-31' ? due.length : 0, p ? p.l : 'New rate: ₹149 + GST', '', 'hero') + tile('In the list', act.length, 'leads still to join', '') + tile('Joined Premium', R.filter(function (x) { return x.st === 'Joined'; }).length, 'of ' + R.length + ' leads', '') + '</div>';
    if (p) h += card('Today’s poster', poster(p)) + card('Send today', due.length ? due.map(function (x) { return line(x, open(x, 'WhatsApp', 'p')); }).join('') : '<p class="cdn">' + (act.length ? 'Nobody is waiting for a message today. The date of the next message is shown beside each name below.' : 'Nobody is in the list yet. Add leads below.') + '</p>');
    else if (t > '2026-12-31') h += card('Send now: new rate', '<p class="cdn" style="margin:0 0 8px">People who filled the ad form on 31 December and have no message or call noted. The ₹99 offer is over, so the message gives the ₹149 rate. No poster is needed.</p>' + (due.length ? due.map(function (x) { return line(x, open(x, 'WhatsApp', 'p')); }).join('') : '<p class="cdn">' + (typeof D !== 'undefined' && D && D.leadUps ? 'Nobody is waiting for a message.' : 'Loading the leads…') + '</p>'));
    if (t <= '2026-12-31') h += card('Add leads', '<p class="cdn" style="margin:0 0 8px">One person per line: name and mobile, as you see them on Truecaller. No PIN code needed. They are also saved in Leads. Every new lead in Leads joins by itself, so use this for older ones.</p><textarea class="cdx" id="cdText" rows="4" placeholder="Rahul Verma 98XXXXXX10">' + E(S.text) + '</textarea><div class="cdf"><button class="cdb p" id="cdAdd" onclick="CDN.add(this)">Add to list</button></div>' + (S.note ? '<p class="cdn">' + S.note + '</p>' : ''));
    var rest = R.filter(function (x) { return due.indexOf(x) < 0; });
    h += card('Everyone else', (rest.length ? rest.map(function (x) { return line(x, x.st === 'STOP' ? '' : open(x, 'Open'), 1); }).join('') : '<p class="cdn">No one here yet.</p>') + '<div class="cdf"><button class="cdb" onclick="CDN.reload(this)">Refresh</button></div>');
    h += card('Privacy and number safety', '<ul class="cdn" style="padding-left:18px"><li>Only people who enquired with you are in the list, and their number is used only for this offer.</li><li>Every message says how to stop. If someone writes STOP or says no, tap <b>Asked to stop</b> at once. It cannot be undone, and the WhatsApp campaign tab will not message them either.</li><li>A first message can go on any day until 31 December. After that, follow-ups are planned for 29 and 31 December, with at least one free day between two messages.</li><li>Do not add numbers from anywhere else, or anyone under 18.</li><li>Send one by one between 10 AM and 7 PM, with a minute between people. Do not use a group or broadcast list.</li><li>These steps follow the DPDP Act’s notice, purpose and withdrawal principles. They are not legal advice.</li></ul>');
    return h;
  }
  S.reload = load;
  S.add = function (b) {
    var L = document.getElementById('cdText').value.split('\n').filter(function (x) { return x.trim(); }), T = { added: 0, already: [], stopped: [], bad: [] }; if (!L.length) { ldToast('Paste at least one name and mobile', 1); return; }
    b.disabled = true; var total = L.length;
    (function go() {
      b.textContent = 'Adding ' + (total - L.length) + ' of ' + total + '…'; var part = L.slice(0, 5);
      call('cldAdd', { text: part.join('\n') }, function (x) {
        S.d = x; T.added += x.res.added; ['already', 'stopped', 'bad'].forEach(function (k) { T[k] = T[k].concat(x.res[k]); }); L = L.slice(5);
        if (L.length) return go();
        S.note = T.added + ' added.' + (T.already.length ? ' Already in the list: ' + E(T.already.join(', ')) + '.' : '') + (T.stopped.length ? ' Not added, they asked to stop: ' + E(T.stopped.join(', ')) + '.' : '') + (T.bad.length ? ' No valid mobile found, still in the box: ' + T.bad.length + '.' : '');
        document.getElementById('cdText') && (document.getElementById('cdText').value = T.bad.join('\n')); S.text = T.bad.join('\n'); show();
      }, function (m) { S.note = T.added + ' added, then it stopped: ' + E(m) + ' The rest are still in the box.'; var el = document.getElementById('cdText'); if (el) el.value = L.join('\n'); S.text = L.join('\n'); show(); });
    })();
  };
  S.open = function (k) {
    var x = get(k), t = S.d.today, p = day(t), nl = !p && newLead(x), can = nl || (p && !x.st && x.sent.indexOf(t) < 0), done = x.sent.indexOf(t) >= 0; S.close(); if (!x) return;
    var b = function (a, l, c) { return '<button class="cdb ' + (c || '') + '" onclick="CDN.act(\'' + a + '\',this)">' + l + '</button>'; };
    var w = document.createElement('div'); w.className = 'cdw'; w.id = 'cdW'; S.sel = k;
    w.innerHTML = '<div class="cdm"><h3>' + E(x.name) + ' · ' + E(k) + '</h3>' +
      (can ? (nl || fits(x, t) ? '' : '<p class="cdn" style="margin:0 0 8px"><b>' + E(sentTxt(x)) + '.</b> A free day between messages is safer for your number' + (nextFor(x, t) ? ', so the next one is planned for ' + nextFor(x, t).s : '') + '. You can still send today’s message.</p>') + '<textarea class="cdx" id="cdMsg" rows="14">' + E(nl ? newMsg(x) : MSG[t](x)) + '</textarea><div class="cdf"><button class="cdb p" onclick="CDN.wa()">Open in WhatsApp</button>' + (nl ? '' : '<button class="cdb" onclick="CDN.copyImg(\'' + p.f + '\')">Copy poster</button>') + '</div><div id="cdAsk"></div>' : '<p class="cdn">' + E(sentTxt(x)) + (x.st ? ' · ' + E(x.st) : '') + '</p>') +
      '<p class="cdn" style="margin-top:14px">What did they say?</p><div class="cdf" style="margin-top:4px">' +
      (x.st && x.st !== 'STOP' ? b('resume', 'Put back in the list') : b('joined', 'Took Premium') + b('talk', 'We are talking') + b('invalid', 'Not on WhatsApp') + b('notad', 'Not for this offer')) + b('stop', 'Asked to stop', 'r') + (done ? b('undo', 'Undo today’s “sent”') : '') + '<button class="cdb" onclick="CDN.close()">Close</button></div><div id="cdSure"></div></div>';
    w.addEventListener('click', function (e) { if (e.target === w) S.close(); }); document.body.appendChild(w);
  };
  S.close = function () { var w = document.getElementById('cdW'); if (w) w.remove(); };
  S.wa = function () {
    window.open('https://wa.me/91' + S.sel + '?text=' + encodeURIComponent(document.getElementById('cdMsg').value), '_blank', 'noopener');
    document.getElementById('cdAsk').innerHTML = '<p class="cdn">' + (day(S.d.today) ? 'Attach the poster in WhatsApp and send.' : 'Send it in WhatsApp.') + ' Did it go?</p><div class="cdf" style="margin-top:4px"><button class="cdb p" onclick="CDN.act(\'' + (day(S.d.today) ? 'sent' : 'sentNew') + '\',this)">Yes, sent</button><button class="cdb" onclick="CDN.close()">Not sent</button></div>';
  };
  S.act = function (a, b, sure) {
    if (a === 'stop' && !sure) { document.getElementById('cdSure').innerHTML = '<p class="cdn">This is final: they will not be messaged again.</p><div class="cdf" style="margin-top:4px"><button class="cdb r" onclick="CDN.act(\'stop\',this,1)">Yes, stop messages</button></div>'; return; }
    b.disabled = true;
    if (a === 'sentNew') {
      var nr = row(get(S.sel)); if (!nr) { b.disabled = false; ldToast('Lead not found. Tap Refresh and try again.', 1); return; }
      fetch(LMI_API + '?api=leadUp&tok=' + encodeURIComponent(TOK) + '&d=' + encodeURIComponent(JSON.stringify({ r: nr, add: SENT, dt: S.d.today })), { credentials: 'omit', redirect: 'follow' })
        .then(function (r) { return r.json(); }).then(function (o) { if (!o.ok) throw new Error(o.error); var j = JSON.parse(o.r); if (j.leadUps) D.leadUps = j.leadUps; if (j.leads) D.leads = j.leads; S.close(); show(); ldToast('Saved ✓'); })
        .catch(function (e) { b.disabled = false; ldToast(String((e && e.message) || 'Network problem. Please try again.'), 1); });
      return;
    }
    call('cldSave', { k: S.sel, act: a }, function (x) { S.d = x; S.close(); show(); ldToast('Saved ✓'); }, function (m) { b.disabled = false; ldToast(m, 1); });
  };
  S.copyImg = function (f) {
    var bad = function () { ldToast('This browser cannot copy pictures. Use Save poster.', 1); };
    if (!window.ClipboardItem || !navigator.clipboard) return bad();
    var png = fetch('countdown/' + f + '.jpg').then(function (r) { return r.blob(); }).then(createImageBitmap).then(function (i) { var c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return new Promise(function (ok) { c.toBlob(ok, 'image/png'); }); });
    try { navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]).then(function () { ldToast('Poster copied. Paste it in the chat.'); }, bad); } catch (e) { bad(); }
  };
  var _render = render;
  render = function () {
    if (TAB !== 'countdown') return _render.apply(this, arguments);
    charts.forEach(function (c) { c.destroy(); }); charts = [];
    document.getElementById('view').innerHTML = view();
    if (S.d && Date.now() - (S.at || 0) > 60000 && !S.busy) { S.at = Date.now(); setTimeout(load, 0); }      // new leads show when the tab is opened again
  };
  S._msg = MSG; S._new = newMsg;
  if (typeof D !== 'undefined' && D) { try { buildShell(); } catch (e) { } }
})();
