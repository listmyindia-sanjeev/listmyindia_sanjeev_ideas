/* List My India™ — Founder Tracker add-on: WhatsApp message writer for Calendar, Leads and IITF Visitors (v1, 5 Dec 2026)
 * Writes by profile (User / Business Owner / Franchise Partner / Growth Partner), keeps free Amazon vouchers in focus,
 * mentions the other three opportunities, remembers the last message sent and suggests the next one.
 * Rules only (no AI). Private notes only choose the wording; they are never copied into a message.
 * A sent message is recorded as an update: "WhatsApp message [S<step> <profile>]: <text>" */
(function () {
  if (window.lmiMsg) return;
  // ── Programme facts used in messages (from the admin referral settings). Change here if the programme changes.
  var PTS_JOIN = 10, PTS_PAID = 990, PTS_RUPEE = 10, LINK = 'https://listmyindia.com/r/P6GMQH';
  var SIGN = '\n\nRegards,\nSanjeev Kumar\nList My India™\nwww.listmyindia.com';

  var PROF = [['user', 'User'], ['biz', 'Business Owner'], ['fp', 'Franchise Partner'], ['gp', 'Growth Partner'], ['sgp', 'Super Growth Partner']];
  var STEP = ['', 'Introduction', 'Voucher steps', 'Their profile', 'Other options', 'Check-in'];
  var P = {
    user: { name: 'User', line: '*For you:* find local shops, services and home-based businesses near you, free of cost.',
      brief: 'User: discover local businesses near you, free', tag: 'discovering local businesses',
      ask: 'Which local services do you look for most? And is there a shop or home business near you that should be listed? Refer them and you collect points.' },
    biz: { name: 'Business Owner', line: '*For your business:* you can list it free on List My India, so people in your area can find you. Paid options are there when you want more visibility and leads.',
      brief: 'Business Owner: free listing, paid options for more leads', tag: 'listing your business',
      ask: 'May I help you set up your listing? Please share your business name, category, area and PIN code.' },
    fp: { name: 'Franchise Partner', line: '*Franchise Partner:* take charge of List My India in one PIN code, bring local businesses on board and earn a share of the revenue. It needs an investment, with terms as per the agreement.',
      brief: 'Franchise Partner: run one PIN code and earn revenue share (investment needed)', tag: 'the Franchise Partner opportunity',
      ask: 'Which PIN code are you interested in? I can check its availability and take you through the plan.' },
    gp: { name: 'Growth Partner', line: '*Growth Partner:* book PIN codes and refer Franchise Partners, and earn commission as per the agreement. No office needed; a booking fee applies.',
      brief: 'Growth Partner: refer franchises and earn commission (booking fee applies)', tag: 'the Growth Partner opportunity',
      ask: 'Which areas or PIN codes do you know well? I can explain how booking and commission work.' },
    sgp: { name: 'Super Growth Partner', line: '*Super Growth Partner:* book a block of PIN codes and refer Growth Partners or Franchise Partners, and earn commission as per the agreement. No office needed; a booking fee applies.',
      brief: 'Super Growth Partner: book a block of PIN codes and refer Growth or Franchise Partners (booking fee applies)', tag: 'the Super Growth Partner opportunity',
      ask: 'Which cities or areas could you cover with a block of PIN codes? I can explain how booking, referral and commission work.' }
  };
  var V_FULL = '🎁 *Earn Amazon gift vouchers, with no investment*\n▸ Register free and get your own referral code\n▸ ' + PTS_JOIN + ' points when someone joins with your code\n▸ ' + PTS_PAID + ' points (worth ₹' + (PTS_PAID / PTS_RUPEE) + ') when a business you refer takes a paid listing\n' + PTS_RUPEE + ' points = ₹1. Redeemable as Amazon gift vouchers as per programme terms and conditions.';
  var V_HOW = '🎁 *How to start earning your Amazon voucher (no investment)*\n1. Register free on List My India\n2. Copy your referral code or link from your profile\n3. Share it with family, friends, society groups and local businesses\n▸ ' + PTS_JOIN + ' points per person who joins, ' + PTS_PAID + ' points (worth ₹' + (PTS_PAID / PTS_RUPEE) + ') per referred business that takes a paid listing\n' + PTS_RUPEE + ' points = ₹1. Redeemable as per programme terms and conditions.';
  var V_SHORT = '🎁 *Amazon gift vouchers, no investment:* register free, share your referral code and collect reward points (' + PTS_PAID + ' points, worth ₹' + (PTS_PAID / PTS_RUPEE) + ', for a referred business that takes a paid listing). Programme terms apply.';
  function others(p) { return PROF.map(function (x) { return x[0]; }).filter(function (k) { return k !== p; }); }
  function list(p) { return '*Other ways to grow with List My India:*\n' + others(p).map(function (k) { return '▸ ' + P[k].brief; }).join('\n'); }
  function compact(p) { return 'Also open to you: ' + others(p).map(function (k) { return P[k].name; }).join(', ') + '. Ask me about any of them.'; }
  var NOTE = 'Any earnings depend on actual results and are not guaranteed.';

  var STAR_PRICE = '₹99/month', STAR_SETUP = '₹99';
  var L_OFFER = '1️⃣ *Free Listing (free forever)*\n▸ Put your business on List My India, so people in your area can find you\n\n2️⃣ *Premium Listing: LMI Star*\n🔥 Limited-period offer: *' + STAR_PRICE + '* + ' + STAR_SETUP + ' one-time setup fee (+ GST)\n▸ *Lead capture:* receive enquiries from interested customers\n▸ Add *unlimited product and service categories*, each with a thumbnail image\n▸ ⭐ *Most important:* post *one photo or video (up to 30 seconds) every day* to show your work and build credibility';
  var L_VOUCHER = '🎁 You can also earn Amazon gift vouchers by referring others, with no investment (programme terms apply).';
  function compose(c, o) {      // o = {kind: step number | 'list' | 'miss' | 'blank', prof, link}
    var p = o.prof, me = P[p], hi = greet(c.title) + '\n\n';
    if (o.kind === 'blank') return hi + SIGN;
    var when = c.last && c.last.date ? ' of ' + c.last.date : '';
    var open = c.replied ? 'Thank you for your time. Further to our last conversation,' : c.last ? 'Following my earlier message' + when + ',' : c.iitf === 'stall' ? 'Thank you for visiting the List My India stall at IITF 2026, Bharat Mandapam.' : c.iitf === 'ref' ? 'Thank you for joining List My India.' : 'Greetings from List My India!';
    var join = o.link ? '\n\nJoin free here (my referral link): ' + LINK : '';
    var b;
    if (o.kind === 'list') b = [open + (/,$/.test(open) ? ' here are the details for listing your business.' : ' We invite you to list your business with us.') + ' You have two options:', L_OFFER, 'Shall I help you set it up? Please share your business name, category, area and PIN code.' + join, L_VOUCHER];
    else if (o.kind === 'miss') b = ['I tried to connect with you about ' + me.tag + ' but we could not talk. Please share a time that suits you.', V_SHORT + join, compact(p)];
    else if (o.kind === 2) b = [open + ' here is the easiest way to begin.', V_HOW + join, me.line, compact(p)];
    else if (o.kind === 3) b = [open + ' I would like to take ' + me.tag + ' forward with you.', me.line, me.ask, V_SHORT + join, compact(p)];
    else if (o.kind === 4) b = [open + ' apart from ' + me.tag + ', there is more you can do with us.', list(p), V_SHORT + join, 'Which one would you like to know more about?', NOTE];
    else if (o.kind === 5) b = [open + ' just checking in with you about ' + me.tag + '.', V_SHORT + join, 'Reply with a number and I will share the details:\n1. Amazon voucher steps\n2. Business listing\n3. Franchise Partner\n4. Growth Partner\n5. Super Growth Partner'];
    else b = [open + (c.last || c.replied ? ' here is a quick overview.' : ''), me.line, V_FULL + join, list(p), 'Shall I help you get started?', NOTE];
    return hi + b.join('\n\n') + SIGN;
  }

  function el(id) { return document.getElementById(id); }
  function say(m, bad) { try { ldToast(m, bad); } catch (e) {} }
  function h(s) { return esc(String(s == null ? '' : s)); }
  function iso(n) { var d = new Date(); d.setDate(d.getDate() + (n || 0)); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function nice(s) { var m = String(s || '').match(/^(\d{4})-(\d\d)-(\d\d)/), M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    if (m) return (+m[3]) + ' ' + M[m[2] - 1]; var t = String(s || '').match(/^(\d{1,2})-([A-Za-z]{3})-\d{4}/); return t ? (+t[1]) + ' ' + t[2] : ''; }
  // clean name: drops saved tags (Li, Vv, LMI Lead, RneB…), codes, college, course, company and city words
  function lmiClean(s) {
    var TAG = /^(li|lmi|lead|iitf|v|vv|vj|vb|av|aj|api|f|n|rneb\w*|kdp|h|\d+|[-–—:|]+)$/i;
    var STOP = /^(\d.*|iit\w*|iim\w*|nit\w*|mba|bba|bca|mca|abm|pgdm|b\.?tech|m\.?tech|b\.?com|university|univ|college|school|institute|vamnicom|lpu|op|o\.p\.?|jindal|amity|symbiosis|christ|sharda|galgotias|bank|hdfc|idfc|icici|sbi|software|electrical|engineer|student|intern|internship|company|mfp|affirm|new)$/i;
    var PLACE = /^(patna|noida|delhi|ghaziabad|faridabad|hyderabad|hyd|pune|jaipur|mumbai|lucknow|bangalore|muzaffarpur|prayagraj|rajnagar|burari|spj|maamu)$/i;
    var w = String(s == null ? '' : s).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().split(' ');
    while (w.length > 1 && TAG.test(w[0].replace(/\.$/, ''))) w.shift();
    w = w.join(' ').split(/\s+[-–—]|[-–—]\s+|\(|\/|,|\||@/)[0].trim().split(' ');
    for (var i = 1; i < w.length; i++) if (STOP.test(w[i])) { w = w.slice(0, /^(university|univ|college|school|institute)$/i.test(w[i]) ? Math.min(i, 2) : i); break; }
    while (w.length > 1 && PLACE.test(w[w.length - 1])) w.pop();
    return w.slice(0, 4).map(function (x) { return x.charAt(0).toUpperCase() + x.slice(1); }).join(' ').replace(/[\s,;.:]+$/, '').replace(/[\s-]+ji$/i, '');
  }
  function lmiFirst(s) {      // first name for "Hello <name> Ji,"
    var w = lmiClean(s).split(' ');
    while (w.length > 1 && (/^(mr|mrs|ms|dr|shri|smt|ca|adv|capt|prof)\.?$/i.test(w[0]) || w[0].replace(/\./g, '').length < 2)) w.shift();
    var n = w[0] || ''; return !n || n.length < 2 || /^(ji|user|unknown|guest|home|test|lead|lmi)$|^[+\d]/i.test(n) ? '' : n;
  }
  window.lmiClean = lmiClean;
  // default greeting: "Hello Manoj Ji," (no usable name → "Hello Ji,")
  function greet(t) { var n = lmiFirst(t); return n ? 'Hello ' + n + ' Ji,' : 'Hello Ji,'; }
  var SENT = /^WhatsApp message(?: \[S(\d) (\w+)(?: (\w+))?\])?: ?([\s\S]*)$/, SYS = /^(Meeting set|Follow-up rescheduled)/i;
  var MISS = /not (picked|answer|reachable|available)|did ?n.?t (pick|answer)|no (answer|response)|could ?n.?t (connect|reach)|busy|driving|switched off|call(ed)? (me )?(back|later)/i;
  // reads the history: last message sent, anything noted after it, and what to send next
  function history(c, ups) {
    var i, at = -1;
    for (i = ups.length - 1; i >= 0; i--) if (SENT.test(ups[i].x)) { at = i; break; }
    if (at >= 0) { var m = ups[at].x.match(SENT); c.last = { step: m[1] === undefined ? 1 : +m[1], prof: P[m[2]] ? m[2] : '', offer: m[3] === 'list', text: m[4], date: nice(ups[at].d), today: String(ups[at].d).slice(0, 10) === iso() }; }
    var after = ups.slice(at + 1).filter(function (u) { return !SENT.test(u.x) && !SYS.test(u.x); });
    c.note = after.length ? after[after.length - 1].x : '';
    c.replied = at >= 0 && !!c.note;
    c.offered = ups.some(function (u) { var m = u.x.match(SENT); return !!m && m[3] === 'list'; });
    c.ups = ups;
  }
  // Serial order on screen. Business owners get the listing offer as no. 2, right after the introduction.
  // (Saved records keep their old step numbers, so earlier history still reads correctly.)
  var ORDER = [1, 'list', 2, 3, 4, 5];
  function nm(k) { return k === 'miss' ? 'Couldn’t connect' : k === 'list' ? 'Business listing offer' : STEP[k] || 'own message'; }
  function serial(k) { var i = ORDER.indexOf(k); return i < 0 ? '' : (i + 1) + '. '; }
  function after(step, offer, prof, offered, sent) { return !sent ? 1 : step === 1 && !offer && prof === 'biz' && !offered ? 'list' : Math.min(step + 1, 5); }
  function suggest(c) { var l = c.last; return MISS.test(c.note) ? 'miss' : after(l ? l.step : 0, !!(l && l.offer), c.prof, c.offered, !!l); }

  // ── Leads (also used by the Calendar follow-up card)
  function rowOf(row) { return ((D.leads && D.leads.rows) || []).filter(function (r) { return r[0] === row; })[0]; }
  function val(r, k) { return r ? String(ldv(r, k) || '') : ''; }
  function field(k) { return typeof ldi === 'function' ? el('f_' + ldi(k)) : null; }
  function leadUpsOf(row) { var x = D.leadUps; return ((x && !x.error && x[row]) || []).filter(function (u) { return u && u.x; }); }
  function leadCtx(row, opt) {
    var r = rowOf(row); if (!r) return null; opt = opt || {};
    var w = (D.leadsWa || {})[row] || {}, c = { key: 'L' + row, lead: row, title: val(r, 'Name') || opt.title, mob: w.w || w.m || opt.mob || '', stage: val(r, 'Stage'), after: opt.after };
    var ups = leadUpsOf(row).map(function (u) { return { d: u.d, x: u.x }; });
    if (!ups.length && val(r, 'Latest Update')) ups = [{ d: '', x: val(r, 'Latest Update') }];
    if (opt.inForm) {          // use what is on the open form, even if not saved yet
      var s = field('Stage'), n = el('lupnew'), a = el('lw_w'), b = el('lw_m');
      if (s && s.value && s.value !== '__new') c.stage = s.value;
      if (n && n.value.trim()) ups.push({ d: iso(), x: n.value.trim() });
      c.mob = (a && a.value.trim()) || (b && b.value.trim()) || c.mob;
    }
    history(c, ups);
    var A = D.leadRoles, rec = A && !A.error && A[row], R = (rec && rec.r) || {};
    var role = R.fp ? 'fp' : R.sgp ? 'sgp' : R.gp ? 'gp' : R.biz ? 'biz' : R.user ? 'user' : '';
    var t = val(r, 'May be Suited for (our thought)') + ' ' + val(r, 'Exploring for');
    c.prof = role || (c.last && c.last.prof) || (/franchise/i.test(t) ? 'fp' : /super growth/i.test(t) ? 'sgp' : /growth/i.test(t) ? 'gp' : /business|listing|shop|owner/i.test(t) ? 'biz' : 'user');
    c.onLmi = !!((R.user && /registered|active/i.test(R.user.st)) || (R.biz && /listed/i.test(R.biz.ls || '') && !/not listed/i.test(R.biz.ls)));
    c.about = (c.stage ? 'Stage: ' + c.stage : '') + (role ? ' · Role: ' + P[role].name : ' · no role ticked yet');
    return c;
  }
  // ── IITF visitors
  function visitor(n) { return ((D.iitf && D.iitf.rows) || []).filter(function (r) { return r.row === n; })[0]; }
  function iitfCtx(n) {
    var r = visitor(n); if (!r) return null;
    var c = { key: 'V' + n, iv: n, title: r.name, mob: r.wa || r.mobile || '' };
    history(c, (r.ups || (r.rem ? [{ t: '', x: r.rem }] : [])).filter(function (u) { return u && u.x; }).map(function (u) { return { d: u.t, x: u.x }; }));
    if (!c.last && r.sent && r.msg) { c.last = { step: 1, prof: '', text: r.msg, date: '', saved: true }; c.replied = !!c.note; }
    c.prof = /franchise/i.test(r.fit) ? 'fp' : /growth/i.test(r.fit) ? 'gp' : /business/i.test(r.fit) ? 'biz' : 'user';
    var s = String(r.src); c.iitf = /team/i.test(s) ? 'team' : /^signed up/i.test(s) ? 'ref' : 'stall';
    c.onLmi = /^yes/i.test(r.onLmi);
    c.about = 'Best fit: ' + (r.fit || '—') + ' · ' + (c.onLmi ? 'On LMI' : 'Not on LMI yet') + (r.notes ? ' · ' + r.notes : '');
    return c;
  }

  var css = document.createElement('style');
  css.textContent =
    '#lmm{position:fixed;inset:0;z-index:2147483000;background:rgba(5,19,45,.55);display:flex;align-items:center;justify-content:center;padding:12px;font-family:Poppins,system-ui,sans-serif}' +
    '#lmm *{box-sizing:border-box}#lmm .bx{background:#fff;color:#0B1530;border-radius:16px;width:580px;max-width:100%;max-height:94vh;max-height:94dvh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.35)}' +
    '#lmm .hd{display:flex;gap:10px;align-items:center;padding:13px 16px;border-bottom:1px solid #E3E8F2}#lmm .hd b{flex:1;min-width:0;font-size:15px;overflow-wrap:anywhere}' +
    '#lmm .bd{padding:13px 16px 16px;overflow:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;gap:10px}#lmm .bd>*{flex:0 0 auto}' +
    '#lmm .hs{background:#F1F5FB;border-radius:8px;padding:9px 11px;font-size:12.5px;line-height:1.5;color:#334155;overflow-wrap:anywhere}#lmm .hs small{color:#64748B}' +
    '#lmm details{font-size:12.5px;border:1px solid #CFE9D9;background:#F5FBF7;border-radius:8px;padding:8px 11px}#lmm summary{cursor:pointer;font-weight:600;color:#0E6B3C}#lmm details div{white-space:pre-wrap;overflow-wrap:anywhere;max-height:180px;overflow:auto;margin-top:6px;color:#334155}' +
    '#lmm .lb{font-size:11px;font-weight:600;color:#64748B;text-transform:uppercase;letter-spacing:.03em;margin-bottom:-4px}' +
    '#lmm .ch{display:flex;gap:6px;flex-wrap:wrap}#lmm button{border:1px solid #D5DCEA;background:#fff;color:#0B1530;border-radius:10px;padding:7px 11px;font:600 12.5px Poppins,system-ui,sans-serif;cursor:pointer;min-height:36px}#lmm button.on{background:#05132D;border-color:#05132D;color:#fff}#lmm button:disabled{opacity:.55}' +
    '#lmm label{display:flex;flex-direction:column;gap:4px;font-size:11px;font-weight:600;color:#64748B;text-transform:uppercase;letter-spacing:.03em;margin:0}' +
    '#lmm textarea,#lmm input:not([type=checkbox]){width:100%;border:1px solid #D5DCEA;border-radius:10px;padding:9px 11px;font:14px/1.5 Poppins,system-ui,sans-serif;color:#0B1530;background:#fff;margin:0;text-transform:none;letter-spacing:0;font-weight:400}' +
    '#lmm textarea{min-height:230px;resize:vertical}#lmm label.ck{flex-direction:row;align-items:center;gap:8px;text-transform:none;letter-spacing:0;font-size:13px;color:#0B1530;font-weight:500}#lmm label.ck input{width:18px;height:18px;margin:0}' +
    '#lmm .er{color:#B42318;font-size:12.5px;font-weight:600}#lmm .er:empty{display:none}#lmm .ft{display:flex;gap:8px;flex-wrap:wrap}#lmm .ft button{flex:1 1 110px;min-height:44px}#lmm .ft .go{flex-basis:100%;background:#128C4B;border-color:#128C4B;color:#fff;font-size:14px}' +
    '#lmmbtn{grid-column:1/-1;width:100%;margin:0 0 6px;min-height:44px;border:0;border-radius:10px;background:#128C4B;color:#fff;font:600 13.5px Poppins,system-ui,sans-serif;cursor:pointer}' +
    '#lmmlast{grid-column:1/-1;font-size:12px;color:#5B6478;margin:0 0 12px}' +
    '.lmmb{align-self:flex-start;border:1px solid #128C4B;background:#fff;color:#0E6B3C;border-radius:16px;padding:3px 10px;margin-top:4px;font:600 11.5px Poppins,system-ui,sans-serif;cursor:pointer;white-space:nowrap}' +
    '.ivfm{width:100%;border:1.5px solid #128C4B;background:#fff;color:#0E6B3C;border-radius:20px;padding:8px 12px;font:600 12.5px Poppins,system-ui,sans-serif;cursor:pointer}' +
    '@media(max-width:759px){#lmm{padding:0;align-items:flex-end}#lmm .bx{border-radius:16px 16px 0 0}#lmm textarea,#lmm input:not([type=checkbox]){font-size:16px}.lmmb{min-height:36px;padding:6px 14px;font-size:13px;border-radius:10px;margin-top:6px}.ivfm{min-height:44px;border-radius:12px;font-size:13.5px}}';
  document.head.appendChild(css);

  var S = null;
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v) localStorage.setItem(k, JSON.stringify(v)); else localStorage.removeItem(k); } catch (e) {} return null; }
  var MEM = {};
  function pend(k, v) { if (v === undefined) return MEM[k] || store('lmiMsgPend' + k); MEM[k] = v; store('lmiMsgPend' + k, v); }
  function num(m) { m = String(m || '').replace(/\D/g, ''); if (m.length === 11 && m.charAt(0) === '0') m = m.slice(1); if (m.length === 10) m = '91' + m; return m.length >= 11 && m.length <= 15 ? m : ''; }
  function close() { var o = el('lmm'); if (o) o.remove(); S = null; }
  function shell(title) {
    var o = el('lmm'); if (o) o.remove();
    o = document.createElement('div'); o.id = 'lmm';
    o.innerHTML = '<div class="bx" role="dialog" aria-modal="true" aria-label="WhatsApp message"><div class="hd"><b>' + h(title) + '</b><button type="button" data-a="x" aria-label="Close">✕</button></div><div class="bd"></div></div>';
    document.body.appendChild(o);
    o.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.target === o) return close();
      var b = e.target.closest('button'); if (!b || !S) return; var d = b.dataset;
      if (d.p) { if (replaceOk()) { S.prof = d.p; fill(); } }
      else if (d.k) { if (replaceOk()) { S.kind = /^\d$/.test(d.k) ? +d.k : d.k; if (d.k === 'list') S.prof = 'biz'; fill(); } }
      else if (d.a === 'x') close(); else if (d.a === 'copy') copy(); else if (d.a === 'send') send(); else if (d.a === 'yes') record(b); else if (d.a === 'no') { pend(S.c.key, null); S.noPend = 1; edit(S.c); } else if (d.a === 'again') openWa(S.p);
    });
    return o.querySelector('.bd');
  }
  function replaceOk() { var t = el('lmm_t'); return !t || t.value === S.auto || !t.value.trim() || confirm('Replace the message you have changed?'); }
  function marks() {
    [].forEach.call(document.querySelectorAll('#lmm [data-p]'), function (b) { b.classList.toggle('on', b.dataset.p === S.prof); });
    [].forEach.call(document.querySelectorAll('#lmm [data-k]'), function (b) { b.classList.toggle('on', b.dataset.k === String(S.kind)); });
  }
  function fill() { var t = el('lmm_t'); t.value = S.auto = compose(S.c, { kind: S.kind, prof: S.prof, link: el('lmm_l').checked }); el('lmm_e').textContent = ''; marks(); }
  function edit(c) {
    var bd = shell('Message — ' + (c.title || '—')), next = suggest(c);
    var L = c.ups.filter(function (u) { return !SENT.test(u.x); }).slice(-2).reverse();
    var last = c.last ? '<details><summary>Last message sent' + (c.last.date ? ' on ' + h(c.last.date) : '') + (c.last.saved ? ' (saved IITF message)' : ' · ' + h(c.last.offer ? 'Business listing offer' : STEP[c.last.step] || 'own message')) + ' — tap to read</summary><div>' + h(c.last.text) + '</div></details>' : '<div class="hs">No message recorded yet.</div>';
    bd.innerHTML = '<div class="hs">' + h(c.about) + (L.length ? '<br>' + L.map(function (u) { return '<b>' + h(nice(u.d) || 'Earlier') + ':</b> ' + h(u.x.slice(0, 220)); }).join('<br>') : '') + '<br><small>Your notes are for reference and are not added to the message.</small></div>' + last +
      (c.last && c.last.today ? '<div class="er">You have already recorded a message to them today.</div>' : '') +
      '<div class="lb">Profile</div><div class="ch">' + PROF.map(function (p) { return '<button type="button" data-p="' + p[0] + '">' + p[1] + '</button>'; }).join('') + '</div>' +
      '<div class="lb">Message · suggested next: ' + h(serial(next) + nm(next)) + '</div><div class="ch">' + ORDER.map(function (k) { return '<button type="button" data-k="' + k + '">' + serial(k) + nm(k) + '</button>'; }).join('') + '<button type="button" data-k="miss">Couldn’t connect</button><button type="button" data-k="blank">Write my own</button></div>' +
      '<label class="ck"><input type="checkbox" id="lmm_l">Include my referral join link</label>' +
      '<label>Text (edit freely)<textarea id="lmm_t" rows="11" maxlength="1900"></textarea></label>' +
      '<label>WhatsApp number<input id="lmm_m" inputmode="tel" placeholder="Leave blank to choose the chat in WhatsApp"></label>' +
      '<div class="er" id="lmm_e"></div><div class="ft"><button type="button" class="go" data-a="send">Open in WhatsApp</button><button type="button" data-a="copy">Copy text</button><button type="button" data-a="x">Close</button></div>';
    S = { c: c, prof: c.prof, kind: next, auto: '' };
    el('lmm_m').value = c.mob; el('lmm_l').checked = !c.onLmi;
    el('lmm_l').addEventListener('change', function () {
      var t = el('lmm_t'); if (t.value === S.auto) return fill();
      var line = 'Join free here (my referral link): ' + LINK;
      if (!this.checked) t.value = t.value.replace('\n\n' + line, ''); else if (t.value.indexOf(LINK) < 0) t.value = t.value.replace(SIGN, '\n\n' + line + SIGN);
    });
    fill();
  }
  function copy() {
    var t = el('lmm_t');
    var old = function () { t.select(); try { document.execCommand('copy'); say('Copied ✓'); } catch (e) { el('lmm_e').textContent = 'Select the text and copy it'; } };
    if (navigator.clipboard) navigator.clipboard.writeText(t.value).then(function () { say('Copied ✓'); }, old); else old();
  }
  function openWa(p) { window.open('https://wa.me/' + p.to + '?text=' + encodeURIComponent(p.msg), '_blank', 'noopener'); }
  function send() {
    var msg = el('lmm_t').value.trim(), raw = el('lmm_m').value.trim(), to = num(raw);
    if (!msg) return void (el('lmm_e').textContent = 'Type a message first');
    if (raw && !to) return void (el('lmm_e').textContent = 'Check the WhatsApp number');
    var step = typeof S.kind === 'number' ? S.kind : (S.c.last ? S.c.last.step : 0);
    if (S.kind === 'list') step = step || 1;
    var p = { msg: msg, to: to, step: step, prof: S.prof, offer: S.kind === 'list', d: iso() };
    openWa(p); pend(S.c.key, p); confirmView(S.c, p);
  }
  function confirmView(c, p) {
    var bd = shell('Message — ' + (c.title || '—'));
    var n = after(p.step, p.offer, p.prof, c.offered || p.offer, true);
    bd.innerHTML = '<div class="hs"><b>Did you send it in WhatsApp?</b><br>Tap Yes to record it here. The next suggestion will be <b>' + h(serial(n) + nm(n)) + '</b>.</div>' +
      '<details><summary>Message' + (p.d ? ' of ' + h(nice(p.d)) : '') + ' — tap to read</summary><div>' + h(p.msg) + '</div></details>' +
      (c.lead ? '<label>Next follow-up date (clear it for no change)<input type="date" id="lmm_d" min="' + iso() + '" value="' + iso(3) + '"></label>' : '') +
      '<div class="er" id="lmm_e"></div><div class="ft"><button type="button" class="go" data-a="yes">✓ Yes, record it</button><button type="button" data-a="again">Open WhatsApp again</button><button type="button" data-a="no">Not sent</button></div>';
    S = { c: c, p: p };
  }
  function call(api, d) {
    return fetch(LMI_API + '?api=' + api + '&tok=' + encodeURIComponent(TOK) + '&d=' + encodeURIComponent(JSON.stringify(d)), { credentials: 'omit', redirect: 'follow' })
      .then(function (r) { return r.json(); }).then(function (o) { if (!o.ok) throw new Error(o.error); var j = JSON.parse(o.r); if (j.leads) D.leads = j.leads; if (j.leadUps) D.leadUps = j.leadUps; if (j.iitf) D.iitf = j.iitf; });
  }
  function record(btn) {
    var c = S.c, p = S.p, next = el('lmm_d') ? el('lmm_d').value : '', mine = S;
    var body = p.msg.split(SIGN).join('').trim();
    var text = Array.from('WhatsApp message [S' + p.step + ' ' + p.prof + (p.offer ? ' list' : '') + ']: ' + body).slice(0, 1900).join('').replace(/\n• /g, '\n▸ ');
    btn.disabled = true; btn.textContent = 'Saving…';
    var job;
    if (c.lead) {
      job = call('leadUp', { r: c.lead, add: text, dt: p.d }).then(function () {
        p.saved = 1; pend(c.key, null);
        if (!next) return;
        return call('leadSave', { r: c.lead, v: { 'Next follow-up': next } }).then(function () {
          var f = formOpen(c.lead) && field('Next follow-up'); if (f) f.value = next;      // so the form's Save keeps the new date
        });
      });
    } else {
      var v = visitor(c.iv), d = { r: c.iv, add: text }; if (v && !v.sent) d.sent = true;
      job = call('iitfSent', d).then(function () { p.saved = 1; pend(c.key, null); });
    }
    job.then(function () { if (S === mine) close(); refresh(c); say(next ? 'Recorded ✓ next follow-up ' + nice(next) : 'Message recorded ✓'); })
      .catch(function (e) {
        var m = String((e && e.message) || 'network problem');
        if (p.saved) { if (S === mine) close(); refresh(c); return say('Message recorded, but the follow-up date did not save: ' + m, 1); }
        if (S === mine) { btn.disabled = false; btn.textContent = '✓ Yes, record it'; el('lmm_e').textContent = 'Not recorded: ' + m; } else say('Message not recorded: ' + m, 1);
      });
  }
  function formOpen(row) { var b = el('lmmbtn'); return !!b && +b.dataset.row === row; }
  function refresh(c) {
    if (c.lead) {
      try { ldDraw(); } catch (e) {}
      if (formOpen(c.lead)) { if (window.lupRedraw) window.lupRedraw(c.lead); formButton(c.lead); }
    } else if (typeof ivCard === 'function') {
      var a = el('ivadd' + c.iv), typed = a ? a.value : ''; ivCard(c.iv); a = el('ivadd' + c.iv); if (a && typed) a.value = typed;
    }
    if (c.after) try { c.after(); } catch (e) {}
  }
  function open(c) {
    if (!c) return say('Not found — tap Sync and try again', 1);
    var p = pend(c.key); if (p && p.msg) return confirmView(c, p);
    edit(c);
  }
  function label(c) { if (!c) return '✍ Write message'; if (pend(c.key)) return '✍ Sent? Confirm'; var n = suggest(c); return c.last ? '✍ Next message: ' + serial(n) + nm(n) : '✍ Write message'; }
  function lastLine(c) { return c && c.last ? 'Last sent' + (c.last.date ? ' ' + c.last.date : '') + ' · ' + (c.last.saved ? 'saved IITF message' : c.last.offer ? 'Business listing offer' : STEP[c.last.step] || 'own message') : ''; }
  // ── LMI-QUICK start (Leads list: green WhatsApp icon sends the next-stage message, 12 Dec 2026)
  window.lmiQuick = function (row) {
    var c = leadCtx(+row); if (!c) return null;
    var k = suggest(c), to = num(c.mob), msg = compose(c, { kind: k, prof: c.prof, link: !c.onLmi });
    var step = typeof k === 'number' ? k : (c.last ? c.last.step : 0); if (k === 'list') step = step || 1;
    var p = { msg: msg, to: to, step: step, prof: c.prof, offer: k === 'list', d: iso() };
    return { name: serial(k) + nm(k), pending: !!(pend(c.key) && pend(c.key).msg),
      go: function () { if (!to) return false; openWa(p); pend(c.key, p); refresh(c); return true; } };
  };
  // ── LMI-QUICK end

  window.lmiMsg = { lead: function (row, opt) { open(leadCtx(+row, opt)); }, visitor: function (n) { open(iitfCtx(+n)); }, label: function (row) { return label(leadCtx(+row)); } };

  // ── Leads tab: button in the form and in the list
  function formButton(row) {
    ['lmmbtn', 'lmmlast'].forEach(function (id) { var x = el(id); if (x) x.remove(); });
    var form = document.querySelector('#le .lform'); if (!row || !form) return;
    var c = leadCtx(row), b = document.createElement('button'); b.type = 'button'; b.id = 'lmmbtn'; b.dataset.row = row; b.textContent = label(c) + ' · WhatsApp';
    b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); open(leadCtx(row, { inForm: true })); };
    var n = document.createElement('div'); n.id = 'lmmlast'; n.textContent = lastLine(c) || 'No message recorded yet.';
    var at = el('lup') || (field('Latest Update') && field('Latest Update').closest('label'));
    if (at) at.parentNode.insertBefore(b, at.nextSibling); else form.appendChild(b);
    b.parentNode.insertBefore(n, b.nextSibling);
  }
  if (typeof ldEdit === 'function' && typeof ldDraw === 'function') {
    var _edit = ldEdit;
    ldEdit = function (row) { _edit.apply(this, arguments); formButton(+row || 0); };
    var listButton = function (row) {
      var c = leadCtx(row), b = document.createElement('button'); b.type = 'button'; b.className = 'lmmb'; b.textContent = c && c.last ? '✍ Next message' : '✍ Message'; b.title = lastLine(c);
      b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); open(leadCtx(row)); };
      return b;
    };
    var _draw = ldDraw;
    ldDraw = function () {
      _draw.apply(this, arguments);
      var L = el('ldlist'); if (!L) return;
      if (L.querySelector('table')) {
        [].forEach.call(L.querySelectorAll('td.c_' + ldi('Latest Update')), function (td) {
          var a = td.parentNode.querySelector('a[onclick^="ldEdit("]'), row = a ? +a.getAttribute('onclick').replace(/\D/g, '') : 0;
          if (row && !td.querySelector('.lmmb')) (td.querySelector('.lupc') || td).appendChild(listButton(row));
        });
      } else {
        [].forEach.call(L.querySelectorAll('.ld'), function (card) {
          var row = +String(card.getAttribute('onclick') || '').replace(/\D/g, ''); if (!row || card.querySelector('.lmmb')) return;
          var w = document.createElement('div'); w.appendChild(listButton(row)); card.insertBefore(w, card.querySelector('.ldf'));
        });
      }
    };
    if (typeof TAB !== 'undefined' && TAB === 'leads' && typeof D !== 'undefined' && D) { try { ldDraw(); } catch (e) {} }
  }
  // ── IITF tab: button on every card, however it was (re)drawn
  function decorate() {
    [].forEach.call(document.querySelectorAll('#view .iv[id]'), function (card) {
      var m = /^iv(\d+)$/.exec(card.id); if (!m || card.querySelector('.ivfm')) return;
      var at = card.querySelector('.iva'); if (!at) return;
      var c = iitfCtx(+m[1]), b = document.createElement('button'); b.type = 'button'; b.className = 'ivfm'; b.textContent = label(c);
      b.onclick = function (e) { e.preventDefault(); open(iitfCtx(+m[1])); };
      at.parentNode.insertBefore(b, at.nextSibling);
      var t = lastLine(c); if (t) { var n = document.createElement('div'); n.className = 'ivm'; n.textContent = t; at.parentNode.insertBefore(n, b.nextSibling); }
    });
  }
  var view = el('view');
  if (view && window.MutationObserver) new MutationObserver(decorate).observe(view, { childList: true, subtree: true });
  decorate();
})();
