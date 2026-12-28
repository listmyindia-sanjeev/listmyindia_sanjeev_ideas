/* List My India™ — Founder Tracker add-on: WHATSAPP CAMPAIGN tab (v1, 24 Dec 2026)
 * Loaded by one line before </body> in mytracker/dash.html:  <script src="wacampaign.js?v=1"></script>   (before navgroups.js)
 * Who: registered users with a phone number and NO email, joined on/after 14 Sep 2026 (email users have their own campaign).
 * What: a day-wise list of "ready to send" WhatsApp messages (personal number, so capped + spaced), by stage:
 *       New user (no listing) · Free listing · Paid listing.  Nothing is sent automatically — you tap, WhatsApp opens, you send, you mark it sent.
 * Data = api=waCamp / waCampSave (zzzWaCampaign.js → sheet tabs WA_Campaign, WA_Log, WA_BizLinks).
 */
(function () {
  if (typeof TABS === 'undefined' || typeof render !== 'function') return;
  if (!TABS.some(function (t) { return t[0] === 'wacamp'; })) TABS.push(['wacamp', 'WhatsApp']);
  if (typeof ICON !== 'undefined') ICON.wacamp = '<path d="M4 20l1.4-4A8 8 0 1 1 8 18.6z"/><path d="M9 9.5c.5 2 2 3.5 4 4l1.2-1.2 2 1c-.3 1-1.2 1.7-2.2 1.7C10.8 15 8 12.2 8 10c0-1 .7-1.9 1.7-2.2l1 2z"/>';

  // ───────────────────────── settings (change here, then re-run the installer or edit wacampaign.js on GitHub) ─────────────────────────
  var CFG = {
    refBase: 'https://listmyindia.com/r/', site: 'https://listmyindia.com', share: 'https://www.listedhokya.com/share/',   // badge maker, moved 28 Dec 2026 (the old listmyindia.org/share address forwards to it)
    waChannel: 'https://whatsapp.com/channel/0029VaaUvSC4SpkFuG5MTy27', instagram: 'https://www.instagram.com/listmyindia',   // national WhatsApp channel + Instagram
    requireYes: true,                       // true = promotional steps only after the person replies YES (recommended under DPDP)
    ramp: [[3, 10], [7, 15], [9999, 25]],   // [up to campaign day, messages per day]: days 1-3 = 10, 4-7 = 15, then 25
    gapSec: [75, 150],                      // wait between two messages (seconds, random inside this range)
    window: [10, 19],                       // sensible sending hours, IST
    newShare: 0.65,                         // each day: ~65% newest sign-ups, ~35% oldest (either side fills in if the other runs short)
    horizon: 60,                            // days planned ahead
    star: function (iso) { return iso >= '2027-01-01' ? 149 : 99; }   // LMI Star price: ₹99 till 31 Dec 2026, ₹149 from 1 Jan 2027 (Rate_Card) — CONFIRM
  };
  var SEG = { N: 'New user · no listing', F: 'Free listing', P: 'Paid listing' };
  var SEQ = {
    N: [['1', 0, 'Intro + permission'], ['1b', 4, 'Gentle reminder'], ['2', 0, 'Referral code & points'], ['3', 3, 'Free-listing how-to + WhatsApp channel'], ['w', 3, 'Wall of Fame: have a look'], ['4', 4, 'Premium (LMI Star) + Instagram'], ['5', 6, 'Check-in, close + both channels']],
    F: [['1', 0, 'Congrats + permission'], ['1b', 4, 'Gentle reminder'], ['2', 0, 'Profile link & share kit'], ['w', 3, 'Wall of Fame: are you on it?'], ['3', 4, 'Upgrade to LMI Star + WhatsApp channel'], ['4', 6, 'Referral earnings + Instagram'], ['5', 7, 'Check-in, close + both channels']],
    P: [['1', 0, 'Thanks + permission'], ['1b', 4, 'Gentle reminder'], ['2', 0, 'Profile link & share kit'], ['w', 3, 'Wall of Fame: are you on it?'], ['3', 5, 'Referral earnings + WhatsApp channel'], ['4', 14, 'Feedback ask + Instagram']]
  };

  // ───────────────────────── small helpers ─────────────────────────
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function pd(iso) { var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null; }
  function iso(d) { return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2); }
  function addD(s, n) { var d = pd(s); if (!d) return ''; d.setUTCDate(d.getUTCDate() + n); return iso(d); }
  function diffD(a, b) { var x = pd(a), y = pd(b); return x && y ? Math.round((y - x) / 864e5) : 0; }   // b - a
  function maxD(a, b) { return (a || '') >= (b || '') ? a : b; }
  function fD(s) { var d = pd(s); return d ? d.getUTCDate() + ' ' + MON[d.getUTCMonth()] : '—'; }
  function fDW(s) { var d = pd(s); return d ? DOW[d.getUTCDay()] + ', ' + d.getUTCDate() + ' ' + MON[d.getUTCMonth()] : '—'; }
  function hash(s) { var h = 0; s = String(s); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function E(s) { return typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function N(n) { return typeof num === 'function' ? num(n) : String(n); }
  function toast(m, bad) { if (typeof ldToast === 'function') ldToast(m, bad ? 1 : 0); }
  // First name for "Name ji": skips "User 1234", names with digits, single letters, shouts of caps-only handles
  function firstName(n) {
    n = String(n || '').trim(); if (!n || /^user\b/i.test(n) || /\d/.test(n) || /@/.test(n)) return '';
    var f = n.split(/\s+/);
    if (/^(dr|mr|mrs|ms|er|ca|adv|prof)\.?$/i.test(f[0]) && f[1]) return f[0].charAt(0).toUpperCase() + f[0].slice(1).toLowerCase().replace(/\.$/, '') + ' ' + f[1].charAt(0).toUpperCase() + f[1].slice(1).toLowerCase();
    if (f[0].length < 2) return '';
    return f[0].charAt(0).toUpperCase() + f[0].slice(1).toLowerCase();
  }

  // ───────────────────────── sequence logic ─────────────────────────
  var W = window.WAC = { d: null, busy: false, err: '', view: 'today', q: '', fseg: '', fst: '', nextAt: 0, sel: null, plan: null, sentLocal: 0 };

  // What is the next message for this person, and from which day is it allowed?
  function nextStep(u, today) {
    var s = u.st || {}, status = s.status || '', steps = String(s.steps || '').split(',').filter(String), seg = u.seg;
    if (/^(STOP|Not on WhatsApp|Paused|Replied)/.test(status)) return { off: status };
    var yes = s.consent === 'YES' || !CFG.requireYes;
    var any1 = steps.some(function (t) { return /^[NFP]1$/.test(t); }), any1b = steps.some(function (t) { return /^[NFP]1b$/.test(t); });
    var last = s.lastSent || '', cd = s.cdate || '', seq = SEQ[seg];
    for (var i = 0; i < seq.length; i++) {
      var id = seq[i][0], gap = seq[i][1];
      if (steps.indexOf(seg + id) >= 0) continue;
      if (id === 'w' && steps.some(function (t) { return /^.[5w]$/.test(t); })) continue;   // once per person, and never after the closing message
      if (id === '1') { if (any1 || s.consent === 'YES') continue; return { id: id, due: maxD(u.joined, W.d.start), prio: 2, label: seq[i][2] }; }
      if (id === '1b') {
        if (yes) continue;
        if (any1b || !any1) continue;
        return { id: id, due: addD(last, gap), prio: 1, label: seq[i][2] };
      }
      if (!yes) {
        if (any1b && diffD(last, today) >= 7) return { closed: 'No reply — closed' };
        return { wait: 'Waiting for YES' };
      }
      var base = last; if (cd && cd > base) base = cd;
      return { id: id, due: addD(base || today, gap), prio: 0, label: seq[i][2] };
    }
    return { done: 'Sequence complete' };
  }
  function capFor(date) {
    var day = diffD(W.d.start, date) + 1;
    for (var i = 0; i < CFG.ramp.length; i++) if (day <= CFG.ramp[i][0]) return CFG.ramp[i][1];
    return CFG.ramp[CFG.ramp.length - 1][1];
  }
  // Build the day-wise plan: every person with a next step is placed on the earliest day ≥ due where the daily cap still has room.
  function buildPlan() {
    var today = W.d.today, items = [], tally = { off: 0, wait: 0, closed: 0, done: 0 };
    W.d.rows.forEach(function (u) {
      var n = nextStep(u, today); u.next = n;
      if (n.off) tally.off++; else if (n.wait) tally.wait++; else if (n.closed) tally.closed++; else if (n.done) tally.done++;
      else items.push({ u: u, id: n.id, due: n.due, prio: n.prio, label: n.label });
    });
    var byDue = function (a, b) { return a.prio - b.prio || (a.due < b.due ? -1 : a.due > b.due ? 1 : 0); };
    var newest = function (a, b) { return (a.u.joined < b.u.joined ? 1 : a.u.joined > b.u.joined ? -1 : 0); };
    var oldest = function (a, b) { return -newest(a, b); };
    var used = {}; used[today] = W.d.sentToday;
    var left = items.slice();
    for (var k = 0; k < CFG.horizon && left.length; k++) {
      var d = addD(today, k), room = capFor(d) - (used[d] || 0); if (room <= 0) continue;
      var due = left.filter(function (it) { return it.due <= d; });
      var pick = due.filter(function (it) { return it.prio < 2; }).sort(byDue).slice(0, room);      // follow-ups of people already in conversation go first
      room -= pick.length;
      if (room > 0) {
        var first = due.filter(function (it) { return it.prio >= 2; });
        var nNew = Math.round(room * CFG.newShare);
        var a = first.slice().sort(newest).slice(0, nNew), taken = {};
        a.forEach(function (it) { taken[it.u.uid] = 1; });
        var b = first.filter(function (it) { return !taken[it.u.uid]; }).sort(oldest).slice(0, room - a.length);   // old side, plus whatever the new side could not fill
        b.forEach(function (it) { taken[it.u.uid] = 1; });
        var c = first.filter(function (it) { return !taken[it.u.uid]; }).sort(newest).slice(0, room - a.length - b.length);   // old side was short: more new
        pick = pick.concat(a, b, c);
      }
      pick.forEach(function (it) { it.day = d; it.late = it.due < today; it.mix = it.prio >= 2 ? '' : 'f'; });
      used[d] = (used[d] || 0) + pick.length;
      var ids = {}; pick.forEach(function (it) { ids[it.u.uid + '|' + it.id] = 1; });
      left = left.filter(function (it) { return !ids[it.u.uid + '|' + it.id]; });
    }
    left.forEach(function (it) { it.day = ''; it.late = it.due < today; });
    items.sort(function (a, b) { return (a.day || '9999') < (b.day || '9999') ? -1 : (a.day || '9999') > (b.day || '9999') ? 1 : byDue(a, b); });
    W.plan = { items: items, tally: tally, used: used };
  }

  // ───────────────────────── message writer (Hinglish, rule-based, no AI) ─────────────────────────
  var FOOT = '\n\n_Updates band karne ke liye kabhi bhi STOP likh dijiye._';
  function greet(u) {
    var f = firstName(u.name), ns = f ? f + ' ji' : 'ji', v = hash(u.uid) % 3;
    return ['Namaste ' + ns + ' 🙏', 'Hello ' + ns + ',', 'Namaskar ' + ns + ' 🙏'][v];
  }
  function sign(u) { return ['\n\n— Sanjeev, List My India™ 🇮🇳', '\n\nDhanyavaad 🙏\nSanjeev, List My India™ 🇮🇳', '\n\n*Sanjeev Kumar*\nList My India™ 🇮🇳'][hash(u.uid + 'x') % 3]; }
  function refBlock(u) { return u.ref ? '🔗 *Aapka referral code: ' + u.ref + '*\n' + CFG.refBase + u.ref : ''; }
  function profileBlock(u) {
    var b = u.biz || {};
    if (b.url) return '🌐 Aapka business page:\n' + b.url;
    return b.name ? '🌐 List My India par *' + b.name + '* search kijiye — aapka page live hai.' : '🌐 Aapka business page List My India par live hai.';
  }
  function shareBlock(u) {
    var b = u.biz || {}; if (!b.url) return '';
    var p = b.url.replace(/^https?:\/\/listmyindia\.com\//, '');
    return '📣 "Mai Bhi Hoon Listed" badge/story banakar share kijiye (1 minute):\n' + CFG.share + '?u=' + p + '&n=' + encodeURIComponent(b.name || '') + (u.ref ? '&r=' + encodeURIComponent(u.ref) : '');
  }
  function starBlock(today) {
    var p = CFG.star(today);
    return '*LMI Star* (premium) — limited period ₹' + p + '/month + ₹' + p + ' one-time setup + GST:\n✔ Lead capture — customers seedhe aapko\n✔ Unlimited product/service categories (thumbnails ke saath)\n✔ Roz ek photo ya 30 second ka video';
  }
  function waBlock() { return '📢 *List My India™ WhatsApp Channel* (verified ✔) — naye local businesses, offers aur updates. Aapka number kisi ko nahi dikhta:\n' + CFG.waChannel + '\nLink kholkar *Follow* dabaiye.'; }
  function igBlock(u) { return '📸 Instagram par bhi judiye — *@listmyindia*:\n' + CFG.instagram + '\nYahan naye listed businesses ki reels aur "Mai Bhi Hoon Listed" stories aati hain.' + (u && u.seg !== 'N' ? ' Apna post/story banayein to *@listmyindia* tag kijiye — hum feature kar sakte hain.' : ''); }
  function J() { return Array.prototype.filter.call(arguments, function (x) { return x; }).join('\n\n'); }
  function biz(u) { return (u.biz && u.biz.name) ? '*' + u.biz.name + '*' : 'aapka business'; }
  var ASK = 'Kya main aapko aapke account se jude kaam ke updates (jaise referral code, listing ki jaankari) WhatsApp par bhej sakta hoon?\n\nHaan ke liye *YES* likhiye, nahi ke liye *STOP* 🙏';
  function shareLink(u) { var b = shareBlock(u); return b ? b.split('\n').pop() : CFG.share; }
  function wall(u) { return J(greet(u), 'Kya aap *List My India™* 🇮🇳 ke *Wall of Fame* par hain? 👀\nKhud dekhiye: https://www.listedhokya.com', 'Apna badge mil jaye to screenshot zaroor bhejiye. Nahi mila? Bas reply kijiye, hum help karenge.') + sign(u) + FOOT; }
  // ready-made answer for "nahi mila" (button in the message window; not a step, so nothing is marked as sent)
  function notOnWall(u) { return J('Koi baat nahi ji 😊', 'Apna badge yahan 1 minute mein banaiye:\n' + shareLink(u), 'Upar apni photo ya logo lagaiye, phir wahin neeche "Put me on the Wall of Fame" dabaiye. Hum dekhkar use Wall of Fame par lagate hain.'); }
  var T = {
    N: {
      'w': function (u) { return J(greet(u), '*List My India™* 🇮🇳 ka *Wall of Fame* dekha? 👀\nAapke jaise local business owners yahan hain: https://www.listedhokya.com', 'Aapka bhi business hai? Listing *FREE* hai. Bas reply kijiye, hum help karenge.') + sign(u) + FOOT; },
      '1': function (u) { return J(greet(u), 'Main Sanjeev, *List My India™* 🇮🇳 se. Aapne hamare platform par register kiya tha, isliye yeh ek chhota welcome message hai.', 'List My India aapke area ke local businesses ko online dikhane ka platform hai — listing *bilkul FREE* hai.', ASK); },
      '1b': function (u) { return J(greet(u), 'Pichhle message mein maine puchha tha ki kya aap List My India ke updates WhatsApp par lena chahenge. Haan ke liye *YES*, nahi ke liye *STOP* likh dijiye.', 'Agar koi jawab nahi aata to main dobara message nahi karunga. 🙏') + FOOT; },
      '2': function (u) { return J(greet(u) + ' Shukriya! 🙏', refBlock(u), 'Is link se koi bhi List My India join kare to aapko points milte hain:\n▸ Har join par *10 points*\n▸ Aapke refer kiye business ke *paid listing* lene par *990 points* (10 points = ₹1)\n▸ Points ka upyog programme ke terms ke anusaar', 'Family, friends aur local dukandaaron ke saath share kijiye.') + sign(u) + FOOT; },
      '3': function (u) { return J(greet(u), 'Aapka ya aapke jaan-pehchaan ka koi business hai? 🏪\n*List My India par listing bilkul FREE hai.*\n✔ Naam, category, address, photos\n✔ Aapke area (PIN) mein customers aapko dhoondh sakte hain\n✔ Apna profile link — WhatsApp/Instagram par share kijiye', 'Shuru karne ke liye: ' + CFG.site + ' (login ke baad "Add Business").\nMadad chahiye to is chat mein bata dijiye.', waBlock()) + sign(u) + FOOT; },
      '4': function (u, t) { return J(greet(u), 'Pehle FREE listing se shuru kijiye — baad mein zarurat ho to upgrade kar sakte hain.', starBlock(t), igBlock(u)) + sign(u) + FOOT; },
      '5': function (u) { return J(greet(u), 'Bas ek aakhri check-in — List My India ke baare mein koi sawaal ho to reply kijiye.', 'Updates ke liye aap yahan follow kar sakte hain:\n📢 WhatsApp Channel: ' + CFG.waChannel + '\n📸 Instagram: ' + CFG.instagram, 'Aage se main tabhi message karunga jab aap bataayenge. Dhanyavaad! 🙏') + FOOT; }
    },
    F: {
      'w': wall, 'wr': notOnWall,
      '1': function (u) { return J(greet(u), 'Badhai ho! 🎉 ' + biz(u) + ' *List My India™* 🇮🇳 par listed hai. Main Sanjeev, List My India se.', ASK); },
      '1b': function (u) { return T.N['1b'](u); },
      '2': function (u) { return J(greet(u) + ' Shukriya! 🙏', profileBlock(u), shareBlock(u), refBlock(u) ? refBlock(u) + '\nIs link se koi join kare to *10 points* milte hain.' : '') + sign(u) + FOOT; },
      '3': function (u, t) { return J(greet(u), 'Aapki FREE listing live hai. Zyada customers chahiye to upgrade ka option:', starBlock(t), 'Poori jaankari ya activation ke liye bas reply kijiye.', waBlock()) + sign(u) + FOOT; },
      '4': function (u) { return J(greet(u), 'Aapke contacts mein koi aur dukaan ya business hai jo online aana chahta ho? 🙂', refBlock(u), '▸ Har join par *10 points*\n▸ Refer kiye business ke *paid listing* lene par *990 points* (10 points = ₹1)\nPoints ka upyog programme ke terms ke anusaar.', igBlock(u)) + sign(u) + FOOT; },
      '5': function (u) { return T.N['5'](u); }
    },
    P: {
      'w': wall, 'wr': notOnWall,
      '1': function (u) { return J(greet(u), 'Aapne ' + biz(u) + ' ke liye *List My India™* 🇮🇳 ka paid plan liya — bahut shukriya! 🙏 Main Sanjeev, List My India se.', ASK); },
      '1b': function (u) { return T.N['1b'](u); },
      '2': function (u) { return J(greet(u) + ' Shukriya! 🙏', profileBlock(u), shareBlock(u), 'Page par photos, services aur offers update karte rahiye — isse customers ka bharosa badhta hai.') + sign(u) + FOOT; },
      '3': function (u) { return J(greet(u), 'Aapke jaan-pehchaan ke businesses bhi List My India par aa sakte hain. 🙂', refBlock(u), '▸ Har join par *10 points*\n▸ Refer kiye business ke *paid listing* lene par *990 points* (10 points = ₹1)\nPoints ka upyog programme ke terms ke anusaar.', waBlock()) + sign(u) + FOOT; },
      '4': function (u) { return J(greet(u), 'List My India ka aapka ab tak ka experience kaisa raha? Ek line mein bata dijiye — aur koi madad chahiye to bhi likhiye. 🙏', igBlock(u)) + sign(u) + FOOT; }
    }
  };
  function writeMsg(u, id, today) { try { return T[u.seg][id](u, today).replace(/\n{3,}/g, '\n\n').trim(); } catch (e) { return ''; } }
  function stepLabel(seg, id) { var s = SEQ[seg].filter(function (x) { return x[0] === id; })[0]; return s ? s[2] : id; }
  function stepNo(seg, id) { var k = -1; SEQ[seg].forEach(function (x, i) { if (x[0] === id) k = i + 1; }); return k; }

  // ───────────────────────── styles ─────────────────────────
  var css = document.createElement('style');
  css.textContent =
    '.wcbar{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px;align-items:center}.wcb{border:1px solid var(--line);background:#fff;border-radius:18px;padding:7px 14px;font:600 12.5px Poppins,system-ui,sans-serif;cursor:pointer;color:var(--ink)}' +
    '.wcreg{display:flex;flex-direction:column;align-items:flex-end;min-width:64px;font-size:13px;line-height:1.2;margin-left:auto;padding:0 10px;text-align:right}.wcreg small{font:500 10px Poppins,sans-serif;color:var(--mute);text-transform:uppercase;letter-spacing:.3px}' +
    '.wcne{cursor:text;border-bottom:1px dashed #b9c3d6}.wcpen{font-style:normal;font-size:11px;color:var(--mute);margin-left:2px}.wcne:hover .wcpen{color:var(--blue)}.wcni{font:600 14px Poppins,sans-serif;border:1.5px solid var(--blue);border-radius:8px;padding:4px 8px;width:170px;max-width:55vw}.wcnok,.wcnno{border:0;border-radius:50%;width:26px;height:26px;margin-left:5px;font-size:14px;font-weight:700;cursor:pointer;vertical-align:middle}.wcnok{background:#128C4B;color:#fff}.wcnno{background:#eee;color:#555}' +
    '.wcb:hover,.wcb.on{border-color:var(--blue);color:var(--blue)}.wcb:disabled{opacity:.55;cursor:default}.wcb.pri{background:#128C4B;border-color:#128C4B;color:#fff}.wcb.bad{color:#B3261E;border-color:#F2B8B5}' +
    '.wcl{display:flex;flex-direction:column;gap:8px}.wcr{border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:#fff;display:flex;gap:10px;align-items:center;flex-wrap:wrap}' +
    '.wcr.late{border-color:#F2D58B;background:#FFFBF0}.wcm{flex:1;min-width:200px}.wcn{font-weight:700;color:var(--ink);font-size:14px}.wcs{font-size:12px;color:var(--mute);margin-top:2px}' +
    '.wcp{display:inline-block;border-radius:10px;padding:1px 8px;font-weight:700;font-size:11px;margin-right:4px}.wcp.N{background:#E8F1FD;color:#0046BF}.wcp.F{background:#E6F6EC;color:#12703B}.wcp.P{background:#FFF1D6;color:#8A5A00}' +
    '.wcp.g{background:#F1F3F6;color:#5B6676}.wcp.r{background:#FDE7E5;color:#B3261E}.wcp.y{background:#E6F6EC;color:#12703B}' +
    '.wcday{font-weight:700;color:var(--navy,#05132D);margin:14px 0 4px;display:flex;gap:8px;align-items:baseline}.wcday small{font-weight:500;color:var(--mute);font-size:12px}' +
    '.wcw{position:fixed;inset:0;background:rgba(5,19,45,.55);z-index:9999;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:16px}' +
    '.wcmod{background:#fff;border-radius:16px;max-width:560px;width:100%;padding:16px;margin:auto}.wcmod h3{margin:0 0 4px;font-size:16px;color:var(--navy,#05132D)}' +
    '.wcmod textarea{width:100%;min-height:230px;border:1px solid var(--line);border-radius:10px;padding:10px;font:13.5px/1.45 Poppins,system-ui,sans-serif;box-sizing:border-box;resize:vertical}' +
    '.wcmod .wcbar{margin:10px 0 0}.wcnote{font-size:12px;color:var(--mute);margin:6px 0}.wcwarn{background:#FFF7E0;border:1px solid #F2D58B;border-radius:10px;padding:8px 10px;font-size:12.5px;margin:8px 0}' +
    '.wcin{border:1px solid var(--line);border-radius:10px;padding:8px 12px;font:13px Poppins,system-ui,sans-serif;min-width:220px}.wct{width:100%;border-collapse:collapse;font-size:13px}.wct th,.wct td{padding:6px 8px;border-bottom:1px solid var(--line);text-align:left}' +
    '.wcrules li{margin:5px 0;line-height:1.5}.wcrules{padding-left:18px;font-size:13px}';
  document.head.appendChild(css);

  // ───────────────────────── api ─────────────────────────
  function call(api, d, ok, bad) {
    var url = LMI_API + '?api=' + api + '&tok=' + encodeURIComponent(TOK) + (d ? '&d=' + encodeURIComponent(JSON.stringify(d)) : '');
    fetch(url, { credentials: 'omit', redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .then(function (o) { if (!o.ok) throw new Error(o.error); ok(JSON.parse(o.r)); })
      .catch(function (e) { bad(String((e && e.message) || 'Network problem — please try again')); });
  }
  function load(btn) {
    if (W.busy) return; W.busy = true; if (btn) { btn.disabled = true; btn.textContent = 'Refreshing…'; }
    call('waCamp', null, function (x) { W.d = x; W.err = ''; W.busy = false; buildPlan(); if (TAB === 'wacamp') render(); if (btn) toast('WhatsApp list updated ✓'); },
      function (m) { W.busy = false; W.err = m; if (TAB === 'wacamp') render(); if (btn) toast(m, 1); });
  }
  function byUid(uid) { return (W.d.rows || []).filter(function (r) { return r.uid === uid; })[0]; }
  function save(uid, act, extra, done) {
    var u = byUid(uid), p = { uid: uid, act: act, name: u.name, mobile: u.mobile, seg: u.seg };
    for (var k in (extra || {})) p[k] = extra[k];
    call('waCampSave', p, function (x) { u.st = x.st; if (x.st && x.st.wname) { u.regName = u.regName || u.name; u.name = x.st.wname; u.nameFrom = 'typed'; } else if (act === 'setname' && u.regName) { u.name = u.regName; u.nameFrom = ''; } W.d.sentToday = x.sentToday; buildPlan(); if (done) done(); if (TAB === 'wacamp') render(); },
      function (m) { toast(m, 1); });
  }

  // ───────────────────────── views ─────────────────────────
  function segChip(seg) { return '<span class="wcp ' + seg + '">' + E(SEG[seg]) + '</span>'; }
  function statusChip(u) {
    var s = (u.st && u.st.status) || '', n = u.next || {};
    if (/^STOP/.test(s)) return '<span class="wcp r">STOP — do not contact</span>';
    if (/^Not on/.test(s)) return '<span class="wcp g">Not on WhatsApp</span>';
    if (/^Replied/.test(s)) return '<span class="wcp y">Replied — handle yourself</span>';
    if (/^Paused/.test(s)) return '<span class="wcp g">Paused</span>';
    if (u.st && u.st.consent === 'YES') return '<span class="wcp y">Said YES</span>';
    if (s === 'Awaiting reply') return '<span class="wcp g">Awaiting reply</span>';
    if (n.closed) return '<span class="wcp g">No reply — closed</span>';
    if (n.done) return '<span class="wcp y">Sequence complete</span>';
    return '<span class="wcp g">Not contacted yet</span>';
  }
  function regCol(u) { return '<div class="wcreg"><small>Registered</small><b>' + fD(u.joined) + '</b></div>'; }
  function nameEd(u, nm) {
    return '<span class="wcne" data-u="' + E(u.uid) + '" title="Click to change the name" onclick="WAC.editName(\'' + E(u.uid) + '\')">' + E(nm) + ' <i class="wcpen">✎</i></span>';
  }
  W.editName = function (uid) {
    var u = byUid(uid), el = [].filter.call(document.querySelectorAll('.wcne'), function (x) { return x.getAttribute('data-u') === uid; })[0];
    if (!u || !el || el.querySelector('input')) return;
    var inp = document.createElement('input'); inp.type = 'text'; inp.maxLength = 80; inp.value = u.name || ''; inp.className = 'wcni'; inp.placeholder = 'Name on WhatsApp';
    var ok = document.createElement('button'); ok.className = 'wcnok'; ok.textContent = '✓'; ok.title = 'Save name';
    var no = document.createElement('button'); no.className = 'wcnno'; no.textContent = '✕'; no.title = 'Cancel';
    el.onclick = null; el.innerHTML = ''; el.appendChild(inp); el.appendChild(ok); el.appendChild(no); inp.focus(); inp.select();
    function cancel(e) { if (e) e.stopPropagation(); if (TAB === 'wacamp') render(); }
    function go(e) {
      if (e) e.stopPropagation(); var v = inp.value.trim(); ok.disabled = true;
      if (v === (u.name || '')) return cancel();
      save(uid, 'setname', { wname: v }, function () { toast(v ? 'Name saved ✓' : 'Back to the registered name ✓'); });
    }
    ok.onclick = go; no.onclick = cancel;
    inp.onkeydown = function (e) { if (e.key === 'Enter') go(e); else if (e.key === 'Escape') cancel(e); };
    inp.onclick = function (e) { e.stopPropagation(); };
  };
  function row(it, showDay) {
    var u = it.u, nm = firstName(u.name) || ('User ' + u.mobile.slice(-4));
    return '<div class="wcr' + (it.late && it.day === W.d.today ? ' late' : '') + '"><div class="wcm"><div class="wcn">' + nameEd(u, nm) + ' <span style="font-weight:500;color:var(--mute)">· ' + E(u.mobile) + '</span></div>' +
      '<div class="wcs">' + segChip(u.seg) + statusChip(u) + 'Step ' + stepNo(u.seg, it.id) + ' of ' + SEQ[u.seg].length + ' · <b>' + E(it.label) + '</b>' +
      (u.biz && u.biz.name ? ' · ' + E(u.biz.name) : '') + (showDay ? '' : (it.late && it.day === W.d.today ? ' · <b style="color:#8A5A00">was due ' + fD(it.due) + '</b>' : '')) + '</div></div>' + regCol(u) +
      '<button class="wcb pri" onclick="WAC.open(\'' + E(u.uid) + '\',\'' + it.id + '\')">Message</button></div>';
  }
  function vToday() {
    var P = W.plan, today = W.d.today, due = P.items.filter(function (i) { return i.day === today; }), cap = capFor(today), left = Math.max(0, cap - W.d.sentToday);
    var tc = P.tally, queue = P.items.length;
    var h = '<div class="grid">' +
      tile('To send today', N(due.length), 'daily limit ' + cap + ' · sent so far ' + W.d.sentToday + (left ? '' : ' — limit reached'), '', 'hero') +
      tile('In the queue', N(queue), N(P.items.filter(function (i) { return i.prio === 2; }).length) + ' first messages · ' + N(P.items.filter(function (i) { return i.prio < 2; }).length) + ' follow-ups', '') +
      tile('Said YES', N(W.d.rows.filter(function (u) { return u.st && u.st.consent === 'YES'; }).length), 'of ' + N(W.d.rows.length) + ' phone-only users', '') + '</div>';
    h += '<div class="wcwarn">⏱ Send between <b>' + CFG.window[0] + ':00 and ' + CFG.window[1] + ':00</b>. Wait <b>' + CFG.gapSec[0] + '–' + CFG.gapSec[1] + ' seconds</b> between messages: <b id="wcCd">ready</b>. Do not forward the same text in bulk — each message here is already worded slightly differently.</div>';
    h += '<div class="wcbar"><button class="wcb" onclick="WAC.refresh(this)">↻ Refresh</button></div>';
    if (!due.length) return h + card('Today', '<div class="note">' + (left ? 'Nothing due today 🎉 — see “Next 7 days”.' : 'Today’s limit of ' + cap + ' is done. Tomorrow’s list is under “Next 7 days”.') + '</div>');
    return h + card('Today · ' + fDW(today), '<div class="wcl">' + due.map(function (i) { return row(i, true); }).join('') + '</div>', 'Tap <b>Message</b> → check the text → <b>Open in WhatsApp</b> → send → come back and tap <b>Yes, sent</b>.');
  }
  function vNext() {
    var today = W.d.today, days = {};
    W.plan.items.forEach(function (i) { if (i.day && i.day > today) (days[i.day] = days[i.day] || []).push(i); });
    var ks = Object.keys(days).sort().slice(0, 7), h = '';
    if (!ks.length) return card('Next 7 days', '<div class="note">Nothing planned yet.</div>');
    ks.forEach(function (k) { h += '<div class="wcday">' + fDW(k) + ' <small>' + days[k].length + ' message' + (days[k].length === 1 ? '' : 's') + ' (limit ' + capFor(k) + ')</small></div><div class="wcl">' + days[k].map(function (i) { return row(i, true); }).join('') + '</div>'; });
    var more = W.plan.items.filter(function (i) { return i.day && i.day > ks[ks.length - 1]; }).length;
    return card('Next 7 days', h + (more ? '<div class="note" style="margin-top:10px">+ ' + more + ' more after that. Follow-ups appear only after the earlier message is marked sent (and YES received).</div>' : ''), 'Planned automatically: follow-ups first, then each day is about ' + Math.round(CFG.newShare * 100) + '% newest sign-ups and ' + Math.round(100 - CFG.newShare * 100) + '% oldest — if one side runs short the other fills in. Never above the daily limit.');
  }
  function vStages() {
    var R = W.d.rows, P = W.plan, segs = ['N', 'F', 'P'];
    function c(fn) { return R.filter(fn).length; }
    var head = ['Stage', 'People', 'Not contacted', 'Awaiting reply', 'Said YES', 'In sequence', 'Complete / closed', 'STOP / invalid'];
    var body = segs.map(function (s) {
      var A = R.filter(function (u) { return u.seg === s; });
      var k = function (fn) { return A.filter(fn).length; };
      return [segChip(s), N(A.length), N(k(function (u) { return !(u.st && u.st.steps); })), N(k(function (u) { return u.st && u.st.status === 'Awaiting reply'; })),
        N(k(function (u) { return u.st && u.st.consent === 'YES'; })), N(k(function (u) { return u.st && u.st.steps && u.next && u.next.id; })),
        N(k(function (u) { return u.next && (u.next.done || u.next.closed); })), N(k(function (u) { return u.st && /^(STOP|Not on)/.test(u.st.status || ''); }))];
    });
    var t = '<table class="wct"><thead><tr>' + head.map(function (x) { return '<th>' + E(x) + '</th>'; }).join('') + '</tr></thead><tbody>' + body.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
    var seqs = segs.map(function (s) { return '<div style="margin:8px 0"><b>' + E(SEG[s]) + '</b>: ' + SEQ[s].map(function (x) { return x[0] + ' ' + E(x[2]) + (x[1] ? ' (+' + x[1] + 'd)' : ''); }).join(' → ') + '</div>'; }).join('');
    var WAT = ['N3', 'F3', 'P3', 'N5', 'F5'], IGT = ['N4', 'F4', 'P4', 'N5', 'F5'];
    function hasTok(u, L) { var st = String((u.st && u.st.steps) || '').split(','); return L.some(function (x) { return st.indexOf(x) >= 0; }); }
    var chn = '<div class="grid">' + tile('WhatsApp channel link sent', N(R.filter(function (u) { return hasTok(u, WAT); }).length), 'people · sent in step 3 (step 5 close for New / Free)', '') +
      tile('Instagram link sent', N(R.filter(function (u) { return hasTok(u, IGT); }).length), 'people · sent in step 4 (step 5 close for New / Free)', '') + '</div>';
    return card('Where everyone is', t, 'Cohort: phone-only users who joined on/after ' + fD(W.d.from) + ' (' + N(W.d.skipped.withEmail) + ' with an email are in the email campaign; ' + N(W.d.skipped.noMobile) + ' have no usable mobile).') +
      card('Channel invites', chn, 'One channel link per message, only after YES, spread across the sequence so no message looks like a link dump.') +
      card('The message sequence', seqs + '<div class="note">“+Nd” = days after the previous message was marked sent. After YES the next message is due the same day (within the daily limit). If someone never replies, one reminder is sent and then the sequence closes — they are not messaged again.</div>');
  }
  function vAll() {
    var q = W.q.toLowerCase().trim(), R = W.d.rows.filter(function (u) {
      if (W.fseg && u.seg !== W.fseg) return false;
      var s = (u.st && u.st.status) || '';
      if (W.fst === 'new' && u.st && u.st.steps) return false;
      if (W.fst === 'wait' && s !== 'Awaiting reply') return false;
      if (W.fst === 'yes' && !(u.st && u.st.consent === 'YES')) return false;
      if (W.fst === 'stop' && !/^(STOP|Not on)/.test(s)) return false;
      if (W.fst === 'reply' && !/^Replied/.test(s)) return false;
      if (q && [u.name, u.mobile, u.ref, u.pins, u.biz && u.biz.name].join(' ').toLowerCase().indexOf(q) < 0) return false;
      return true;
    }).sort(function (a, b) { return a.joined < b.joined ? 1 : -1; });
    var sel = function (id, val, opts) { return '<select class="wcin" style="min-width:0" onchange="WAC.' + id + '=this.value;WAC.lim=80;WAC.redraw()">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === val ? ' selected' : '') + '>' + E(o[1]) + '</option>'; }).join('') + '</select>'; };
    var h = '<div class="wcbar"><input class="wcin" id="wcq" type="search" placeholder="Search name, phone, referral code, PIN…" value="' + E(W.q) + '" oninput="WAC.q=this.value;WAC.lim=80;WAC.redraw(1)">' +
      sel('fseg', W.fseg, [['', 'All stages'], ['N', SEG.N], ['F', SEG.F], ['P', SEG.P]]) +
      sel('fst', W.fst, [['', 'Any status'], ['new', 'Not contacted'], ['wait', 'Awaiting reply'], ['yes', 'Said YES'], ['reply', 'Replied'], ['stop', 'STOP / invalid']]) + '</div>';
    var lim = W.lim || 80, body = R.slice(0, lim).map(function (u) {
      var n = u.next || {}, nm = firstName(u.name) || ('User ' + u.mobile.slice(-4)), it = n.id ? { u: u, id: n.id, label: n.label } : null;
      return '<div class="wcr"><div class="wcm"><div class="wcn">' + nameEd(u, nm) + ' <span style="font-weight:500;color:var(--mute)">· ' + E(u.mobile) + '</span></div><div class="wcs">' + segChip(u.seg) + statusChip(u) +
        '' + (u.st && u.st.lastSent ? ' · last sent ' + fD(u.st.lastSent) : '') + (n.id ? ' · next: ' + E(n.label) : '') + (u.st && u.st.notes ? ' · 📝 ' + E(u.st.notes) : '') + '</div></div>' + regCol(u) +
        '<button class="wcb" onclick="WAC.open(\'' + E(u.uid) + '\',\'' + (n.id || '') + '\')">Open</button></div>';
    }).join('');
    return card('Everyone (' + R.length + ')', h + '<div class="wcl">' + (body || '<div class="note">No one matches.</div>') + '</div>' + (R.length > lim ? '<div class="wcbar" style="margin-top:10px"><span class="note">Showing ' + lim + ' of ' + R.length + '</span><button class="wcb" onclick="WAC.lim=' + (lim + 100) + ';WAC.redraw()">Show 100 more</button><button class="wcb" onclick="WAC.lim=' + R.length + ';WAC.redraw()">Show all ' + R.length + '</button></div>' : ''));
  }
  function vRules() {
    var li = function (a) { return '<ul class="wcrules">' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; };
    return card('Protect your personal number (WhatsApp / Meta)', li([
      'Warm-up: days 1–3 → ' + CFG.ramp[0][1] + ' a day, days 4–7 → ' + CFG.ramp[1][1] + ', then ' + CFG.ramp[2][1] + '. This tab enforces it; do not send extra “just a few more”.',
      'Gap of ' + CFG.gapSec[0] + '–' + CFG.gapSec[1] + ' seconds between messages, only ' + CFG.window[0] + ':00–' + CFG.window[1] + ':00 IST. Never send to people late at night.',
      'First message has <b>no link</b> and asks permission — links in a cold first message are the biggest cause of reports and bans.',
      'Promotional messages go only to people who replied <b>YES</b>. A person who never replies gets one reminder and is then closed.',
      'Every message ends with how to stop. If someone writes STOP / “band karo” / “don’t message” — tap <b>STOP</b> immediately. It is final: the tab will never queue them again.',
      'If several people say “who is this?” or block you, pause for 2–3 days. Many blocks/reports can get a number restricted.',
      'Do not use broadcast lists, groups or third-party auto-senders on a personal number — send one by one, as this tab does.',
      'Better long-term: move this to the WhatsApp Business app / official WhatsApp Business API on a company number (needs approved templates and opt-in).'
    ])) + card('DPDP Act, 2023 — how this campaign is set up', li([
      '<b>Purpose limitation:</b> phone numbers from registrations are used only for messages about the person’s own List My India account (referral code, listing). No sale or sharing of numbers.',
      '<b>Notice + consent:</b> the first message says who you are and why you are writing, and asks YES / STOP. YES is recorded with the date in <b>WA_Campaign</b> (Consent, Consent date).',
      '<b>Withdrawal:</b> STOP is honoured at once and permanently (kept as a suppression record so the person is not contacted again).',
      '<b>Data minimisation:</b> only name, mobile, referral code, PIN, listing status and message history are used. No Aadhaar/ID, no health or financial data.',
      '<b>Log:</b> every action is written to <b>WA_Log</b> with time — useful if anyone asks “when did you message me and why?”.',
      '<b>Children:</b> if a user appears to be under 18, do not message them.',
      'Registration page should carry a clear notice/consent line for WhatsApp updates and a link to the privacy policy (ask your IT team to add it). This is a working checklist, not legal advice — please have your lawyer confirm the wording.'
    ]));
  }

  window.vWac = function () {
    if (!W.d) {
      if (!W.busy) setTimeout(function () { load(); }, 0);
      return card('WhatsApp campaign', W.err ? '<div class="note">Could not load: ' + E(W.err) + '</div><div class="wcbar"><button class="wcb" onclick="WAC.err=\'\';WAC.redraw()">Try again</button></div>' : '<div class="note">Loading…</div>');
    }
    var V = [['today', 'Today'], ['next', 'Next 7 days'], ['stages', 'Stages'], ['all', 'Everyone'], ['rules', 'Safety & DPDP']];
    var h = '<div class="wcbar">' + V.map(function (v) { return '<button class="wcb' + (W.view === v[0] ? ' on' : '') + '" onclick="WAC.go(\'' + v[0] + '\')">' + v[1] + '</button>'; }).join('') + '</div>';
    return h + ({ today: vToday, next: vNext, stages: vStages, all: vAll, rules: vRules })[W.view]();
  };
  W.go = function (v) { W.view = v; render(); };
  W.redraw = function (keepFocus) {
    render();
    if (keepFocus) { var q = document.getElementById('wcq'); if (q) { q.focus(); try { q.setSelectionRange(q.value.length, q.value.length); } catch (e) { } } }
  };
  W.refresh = function (b) { load(b); };

  // ───────────────────────── message window ─────────────────────────
  W.open = function (uid, id) {
    var u = byUid(uid); if (!u) return;
    var n = u.next || {}; id = id || n.id || '';
    var today = W.d.today, txt = id ? writeMsg(u, id, today) : '';
    var s = u.st || {}, off = /^(STOP|Not on)/.test(s.status || '');
    var host = document.createElement('div'); host.className = 'wcw'; host.id = 'wcMod';
    var nm = firstName(u.name) || ('User ' + u.mobile.slice(-4));
    host.innerHTML = '<div class="wcmod"><div style="display:flex;justify-content:space-between;gap:8px"><h3>' + E(nm) + ' · ' + E(u.mobile) + '</h3><button class="wcb" onclick="WAC.close()">✕</button></div>' +
      '<div class="wcs">' + segChip(u.seg) + statusChip(u) + (u.biz && u.biz.name ? E(u.biz.name) + ' · ' : '') + 'joined ' + fD(u.joined) + (u.pins ? ' · PIN ' + E(u.pins) : '') + '</div>' +
      (s.steps ? '<div class="wcnote">Sent so far: ' + E(s.steps.replace(/,/g, ', ')) + (s.lastSent ? ' · last ' + fD(s.lastSent) : '') + '</div>' : '') +
      (off ? '<div class="wcwarn"><b>Do not message this person.</b> ' + E(s.status) + '</div>' : '') +
      (id ? '<div class="wcnote">' + (id === 'wr' ? '<b>Reply: badge maker link</b>' : 'Step ' + stepNo(u.seg, id) + ' of ' + SEQ[u.seg].length + ' — <b>' + E(stepLabel(u.seg, id)) + '</b>') + (CFG.requireYes && id !== 'wr' && id !== '1' && id !== '1b' && s.consent !== 'YES' ? ' <span style="color:#B3261E">(they have not said YES yet)</span>' : '') + ' · edit freely before sending</div>' +
        '<textarea id="wcTx">' + E(txt) + '</textarea>' +
        '<div class="wcbar"><button class="wcb pri" id="wcGo"' + (off ? ' disabled' : '') + ' onclick="WAC.wa(\'' + E(uid) + '\')">Open in WhatsApp</button><button class="wcb" onclick="WAC.copy()">Copy text</button></div>' +
        '<div id="wcAsk"></div>' : '<div class="wcnote">No further message is due for this person.</div>') +
      '<div class="wcnote" style="margin-top:12px">When they reply:</div><div class="wcbar" style="margin-top:0">' +
      '<button class="wcb" onclick="WAC.act(\'' + E(uid) + '\',\'yes\')">✅ They said YES</button><button class="wcb" onclick="WAC.act(\'' + E(uid) + '\',\'replied\')">💬 Replied — I’ll talk</button>' +
      (u.seg !== 'N' && /(^|,).w(,|$)/.test(s.steps || '') && !off ? '<button class="wcb" onclick="WAC.open(\'' + E(uid) + '\',\'wr\')">🔎 Not on the wall: send badge link</button>' : '') +
      '<button class="wcb bad" onclick="WAC.act(\'' + E(uid) + '\',\'stop\')">🛑 STOP / not interested</button><button class="wcb" onclick="WAC.act(\'' + E(uid) + '\',\'invalid\')">Not on WhatsApp</button>' +
      (/^(Paused|Replied|Not on)/.test(s.status || '') ? '<button class="wcb" onclick="WAC.act(\'' + E(uid) + '\',\'resume\')">▶ Resume</button>' : '<button class="wcb" onclick="WAC.act(\'' + E(uid) + '\',\'pause\')">⏸ Pause</button>') +
      (s.steps ? '<button class="wcb" onclick="WAC.act(\'' + E(uid) + '\',\'undo\')">↩ Undo last “sent”</button>' : '') +
      '<button class="wcb" onclick="WAC.setName(\'' + E(uid) + '\')">✏️ Set name</button><button class="wcb" onclick="WAC.note(\'' + E(uid) + '\')">📝 Note</button></div>' + (s.notes ? '<div class="wcnote">📝 ' + E(s.notes) + '</div>' : '') + '</div>';
    host.addEventListener('click', function (e) { if (e.target === host) W.close(); });
    W.close(); document.body.appendChild(host); W.sel = { uid: uid, id: id };
  };
  W.close = function () { var m = document.getElementById('wcMod'); if (m) m.parentNode.removeChild(m); W.sel = null; };
  W.copy = function () {
    var t = document.getElementById('wcTx'); if (!t) return; t.select();
    try { (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).then(function () { toast('Copied ✓'); }, function () { document.execCommand('copy'); toast('Copied ✓'); }); } catch (e) { try { document.execCommand('copy'); toast('Copied ✓'); } catch (e2) { } }
  };
  W.wa = function (uid) {
    var u = byUid(uid), t = document.getElementById('wcTx'); if (!u || !t || !W.sel) return;
    var wait = Math.ceil((W.nextAt - Date.now()) / 1000);
    if (wait > 0 && !confirm('Please wait about ' + wait + ' more seconds before the next message (keeps your number safe). Send now anyway?')) return;
    window.open('https://wa.me/91' + u.mobile + '?text=' + encodeURIComponent(t.value), '_blank', 'noopener');
    var a = document.getElementById('wcAsk');
    if (a && W.sel.id !== 'wr') a.innerHTML = '<div class="wcwarn">Did you send it in WhatsApp?<div class="wcbar"><button class="wcb pri" onclick="WAC.sent(\'' + E(uid) + '\')">✅ Yes, sent</button><button class="wcb" onclick="document.getElementById(\'wcAsk\').innerHTML=\'\'">Not sent</button></div></div>';
  };
  W.sent = function (uid) {
    var sel = W.sel; if (!sel || !sel.id) return;
    save(uid, 'sent', { step: sel.id }, function () {
      W.nextAt = Date.now() + (CFG.gapSec[0] + Math.random() * (CFG.gapSec[1] - CFG.gapSec[0])) * 1000; W.close(); toast('Marked as sent ✓'); tick();
    });
  };
  W.act = function (uid, act) {
    if (act === 'stop' && !confirm('Mark as STOP? This person will never be queued again.')) return;
    save(uid, act, {}, function () { toast({ yes: 'Saved: said YES — next message is queued', stop: 'Saved: STOP — will not be contacted', replied: 'Saved: you will handle this one', invalid: 'Saved: not on WhatsApp', pause: 'Paused', resume: 'Resumed', undo: 'Last “sent” undone' }[act] || 'Saved ✓'); W.close(); });
  };
  W.setName = function (uid) {
    var u = byUid(uid), v = prompt('Name this person uses on WhatsApp (leave empty to go back to the registered name)', (u.st && u.st.wname) || (u.nameFrom === 'typed' ? u.name : ''));
    if (v === null) return;
    save(uid, 'setname', { wname: String(v).trim() }, function () { toast('Name saved ✓ — messages and the contact will use it'); W.close(); });
  };
  W.note = function (uid) {
    var u = byUid(uid), v = prompt('Note for ' + (firstName(u.name) || u.mobile), (u.st && u.st.notes) || ''); if (v === null) return;
    save(uid, 'note', { note: String(v).trim() }, function () { toast('Note saved ✓'); W.close(); });
  };
  function tick() {
    if (W._t) return; W._t = setInterval(function () {
      var el = document.getElementById('wcCd'); if (!el) { if (TAB !== 'wacamp') { clearInterval(W._t); W._t = 0; } return; }
      var s = Math.ceil((W.nextAt - Date.now()) / 1000); el.textContent = s > 0 ? 'next message in ' + s + 's' : 'ready'; el.style.color = s > 0 ? '#B3261E' : '#12703B';
    }, 1000);
  }

  var _render = render;
  render = function () {
    if (TAB !== 'wacamp') return _render.apply(this, arguments);
    charts.forEach(function (c) { c.destroy(); }); charts = [];
    document.getElementById('view').innerHTML = window.vWac(); tick();
  };
  window.WAC._t = 0; window.WAC._test = { nextStep: nextStep, buildPlan: buildPlan, writeMsg: writeMsg, firstName: firstName, capFor: capFor, CFG: CFG, SEQ: SEQ };
  if (typeof D !== 'undefined' && D) { try { buildShell(); } catch (e) { } }
})();
