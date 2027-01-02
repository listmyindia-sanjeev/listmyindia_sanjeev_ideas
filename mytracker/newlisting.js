/* List My India™ — Founder Tracker add-on: NEW LISTING tab (2 Jan 2027). Loaded by dash.html before navgroups.js.
 * Poster + notes → Chrome's own built-in AI (on this Mac, nothing is sent out) fills the boxes → Sanjeev checks → POST api=nlqAdd (zzzNewListing.js) → the Chrome sync script creates the listing while admin is open. All names start with nlq. */
(function () {
  if (typeof TABS === 'undefined' || typeof render !== 'function') return;
  if (!TABS.some(function (t) { return t[0] === 'newlist'; })) TABS.push(['newlist', 'New Listing']);
  if (typeof ICON !== 'undefined') ICON.newlist = '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 8v8M8 12h8"/>';
  var S = window.NLQ = { d: null, text: '', photo: '', logo: '', busy: false, err: '', edit: '', f: {}, mine: {}, say: '', run: 0, read: false }, tm = 0;
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  var css = document.createElement('style');
  css.textContent = '.nlqb{border:1px solid var(--line);background:#fff;border-radius:12px;padding:12px 16px;font:600 14px Poppins,system-ui,sans-serif;cursor:pointer;color:var(--ink);display:inline-block;text-decoration:none}.nlqb.p{background:#0E7A41;border-color:#0E7A41;color:#fff;width:100%;font-size:16px;margin-top:12px}.nlqb:disabled{opacity:.55}.nlqb input{display:none}.nlqt{width:100%;box-sizing:border-box;min-height:120px;border:1px solid var(--line);border-radius:12px;padding:12px;font:15px/1.5 Poppins,system-ui,sans-serif;color:var(--ink);background:#fff;margin-top:12px}.nlqf{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.nlqg{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px 14px;margin-top:14px}.nlqg label{font:600 13px Poppins,system-ui,sans-serif;color:var(--ink);display:block}.nlqg .w{grid-column:1/-1}.nlqg input,.nlqg select,.nlqg textarea{width:100%;box-sizing:border-box;margin-top:4px;border:1px solid var(--line);border-radius:10px;padding:11px;font:15px/1.45 Poppins,system-ui,sans-serif;color:var(--ink);background:#fff}.nlqg select{height:48px;max-width:none;padding:0 11px}.nlqg textarea{min-height:130px}.nlqx{position:fixed;inset:0;z-index:99999;background:rgba(5,19,45,.85);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px;color:#fff;font:15px Poppins,system-ui,sans-serif}.nlqx canvas{max-width:96vw;max-height:74vh;touch-action:none;cursor:crosshair}.nlqz canvas{width:min(92vw,58vh);height:min(92vw,58vh);border-radius:8px;cursor:grab}.nlqz label{display:flex;align-items:center;gap:10px;width:min(92vw,460px);font-weight:600}.nlqz input[type=range]{flex:1;min-width:0;height:28px;accent-color:#FFD84A}.nlqz b{width:48px;text-align:right}.nlqz input[type=number]{width:66px;padding:6px;border:0;border-radius:8px;font:15px Poppins,system-ui,sans-serif}.nlqf img{height:84px;max-width:140px;border-radius:8px;border:1px solid var(--line);object-fit:contain}.nlqn{font-size:13.5px;line-height:1.55;color:var(--ink);margin:8px 0 0;white-space:pre-line;overflow-wrap:anywhere}.nlqr{border-top:1px solid var(--line);padding:13px 0}.nlqr:first-child{border-top:0}.nlqr .nlqf{margin-top:8px}.nlqs{font-weight:700}.nlqs.g{color:#0E7A41}.nlqs.a{color:#A35A00}.nlqs.m{color:var(--mute)}';
  document.head.appendChild(css);
  function call(api, d, ok, bad) {
    fetch(LMI_API + '?api=' + api, { method: 'POST', credentials: 'omit', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ tok: TOK, d: JSON.stringify(d || {}) }) })
      .then(function (r) { return r.json(); }).then(function (o) { if (!o.ok) throw new Error(o.error); return JSON.parse(o.r); }).then(ok, function (e) { bad(String((e && e.message) || 'Network problem. Please try again.')); });
  }
  var ST = { NEW: ['m', 'Waiting'], WORKING: ['m', 'Creating now…'], DONE: ['g', 'Created'], ASK: ['a', 'Is it already listed?'], NEED: ['a', 'Something is missing'], FAIL: ['a', 'Not finished'] };
  function row(r) {
    var b = function (a, l) { return '<button class="nlqb" onclick="NLQ.act(\'' + r.id + '\',\'' + a + '\',this)">' + l + '</button>'; }, s = ST[r.state] || ['m', r.state], first = r.name || String(r.text).split('\n')[0].slice(0, 60) || 'Poster';
    return '<div class="nlqr"><b>' + E(first) + '</b> · <span class="nlqs ' + s[0] + '">' + E(s[1]) + '</span>' + (r.note ? '<p class="nlqn">' + E(r.note) + '</p>' : '') + '<div class="nlqf">' +
      (/^https:\/\/listmyindia\.com\//.test(r.url) ? '<a class="nlqb" target="_blank" rel="noopener" href="' + E(r.url) + '">Open the listing</a>' : '') +
      (r.state === 'ASK' ? b('force', 'Not the same, create it') + b('remove', 'Already listed, remove') : r.state === 'NEED' || r.state === 'FAIL' ? b('edit', 'Add details and send again') + b('remove', 'Remove') : r.state === 'NEW' ? b('remove', 'Remove') : '') + '</div></div>';
  }
  function list() {
    if (!S.d) return '<p class="nlqn">' + (S.err ? 'Could not load: ' + E(S.err) : 'Loading…') + '</p>';
    var w = S.d.rows.some(function (r) { return r.state === 'NEW'; }), off = S.d.now - S.d.seen > 4 * 6e4;
    return (w && off ? '<p class="nlqn" style="margin:0 0 10px"><b>Open the admin panel once.</b> The listing is created while it is open in Chrome on your Mac.</p><div class="nlqf" style="margin-bottom:10px"><a class="nlqb" target="_blank" rel="noopener" href="https://admin.listmyindia.com/business/listings">Open the admin panel</a></div>' : '') +
      (S.d.rows.length ? S.d.rows.map(row).join('') : '<p class="nlqn">Nothing sent yet.</p>');
  }
  var F = [['name', 'Business name'], ['owner', 'Owner name'], ['phone', 'Mobile number', 'tel'], ['whatsapp', 'WhatsApp number', 'tel'], ['email', 'Email', 'email'], ['category', 'Category'], ['address', 'Shop, building, street'], ['area', 'Area'], ['pin', 'PIN code', 'tel'], ['instagram', 'Instagram link'], ['website', 'Website'], ['desc', 'Description', 'w'], ['tags', 'Tags (5, with commas between them)', 'w']];
  function box(f) {
    var k = f[0], v = S.f[k] || '', at = ' id="nlq_' + k + '" oninput="NLQ.set(\'' + k + '\',this.value)"', c = (S.d && S.d.cats) || [], h;
    if (k === 'category') h = '<select' + at + '><option value="">' + (c.length ? 'Choose' : 'Open the admin panel once to load the list') + '</option>' + (v && c.indexOf(v) < 0 ? [v] : []).concat(c).map(function (x) { return '<option' + (x === v ? ' selected' : '') + '>' + E(x) + '</option>'; }).join('') + '</select>';
    else h = k === 'desc' ? '<textarea' + at + '>' + E(v) + '</textarea>' : '<input type="' + (f[2] && f[2] !== 'w' ? f[2] : 'text') + '" autocomplete="off" value="' + E(v) + '"' + at + '>';
    return '<label' + (f[2] === 'w' ? ' class="w"' : '') + '>' + f[1] + h + '</label>';
  }
  function form() {
    return '<div class="nlqf"><label class="nlqb">' + (S.photo ? 'Change poster' : '1. Choose the poster') + '<input type="file" accept="image/*" onchange="NLQ.pick(this,\'photo\')"></label>' + (S.photo ? '<img alt="Poster" src="' + S.photo + '">' : '') +
      '<label class="nlqb">' + (S.logo ? 'Change logo' : 'Logo or owner’s photo, if you have it') + '<input type="file" accept="image/*" onchange="NLQ.pick(this,\'logo\')"></label>' + '<button class="nlqb" onclick="NLQ.cut()">Cut the logo from the poster</button>' + '<button class="nlqb" onclick="NLQ.gpt()">Make a logo with ChatGPT</button>' + (S.gptOn ? '<button class="nlqb" onclick="NLQ.paste()">Paste the logo</button>' : '') + (S.logo ? '<img alt="Logo" src="' + S.logo + '">' : '') + '</div>' +
      '<textarea class="nlqt" id="nlqText" placeholder="2. Paste or write anything you know about the business (optional)" oninput="NLQ.text=this.value">' + E(S.text) + '</textarea>' +
      '<button class="nlqb p" id="nlqRead" onclick="NLQ.go()"' + (S.run ? ' disabled' : '') + '>3. Read the details</button><p class="nlqn" id="nlqSay" role="status">' + E(S.say) + '</p>' +
      '<div class="nlqg">' + F.map(box).join('') + '</div><p class="nlqn">All boxes are optional to type. What you type always stays. Needed before creating: a business or owner name, mobile or email, PIN code and category. Use only details that the business gave out for customers.</p>' +
      '<button class="nlqb p" onclick="NLQ.send(this)"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? 'Sending…' : '4. Create the listing') + '</button>' + (S.edit ? '<p class="nlqn">You are correcting one already sent. Its poster is kept.</p>' : '');
  }
  S.set = function (k, v) { S.f[k] = v; S.mine[k] = !!v.trim(); };
  function put(k, v) { if (S.mine[k]) return; S.f[k] = v || ''; var e = document.getElementById('nlq_' + k); if (e) { if (k === 'category' && v && !Array.from(e.options).some(function (o) { return o.value === v; })) e.add(new Option(v, v)); e.value = S.f[k]; } }
  function say(m) { S.say = m; var e = document.getElementById('nlqSay'); if (e) e.textContent = m; var b = document.getElementById('nlqRead'); if (b) b.disabled = !!S.run; }
  // Chrome's built-in AI runs on this Mac: no account, no cost, no Claude credit
  var AI = null, OPT = { expectedInputs: [{ type: 'text', languages: ['en'] }, { type: 'image' }], expectedOutputs: [{ type: 'text', languages: ['en'] }] };
  function model() { return AI = AI || LanguageModel.create(Object.assign({ initialPrompts: [{ role: 'system', content: 'You read shop posters and notes from India and copy facts exactly. You never guess and never add a fact that is not written there. If something is not written, you leave it empty.' }] }, OPT)).catch(function (e) { AI = null; throw e; }); }
  async function able() { try { return typeof LanguageModel !== 'undefined' && (await LanguageModel.availability(OPT)) === 'available'; } catch (e) { return false; } }
  var ODD = /^(manufacture of|mining|.*mining of|printing of|processing|production of|preparation|reproduction|renting|opencast|salt |sun-dry|quarry|pork|beef|cotton|coal|building of pl|construction of|collection|freight|microfilm|patent|pension|reinsur|defence|foreign|compulsory|public|distribution|bottling|grain|risk|sawing|investigation|management of|other .*n\.e\.c)/i;
  async function ask(photo, notes, cats) {
    var s = await (await model()).clone(), T = { type: 'string' }, P = { poster_text: T, slogan: T, name: T, owner: T, phone: T, whatsapp: T, email: T, website: T, instagram: T, address: T, area: T, pin: T, city: T, kind: T, services: { type: 'array', items: T, maxItems: 8 }, extras: { type: 'array', items: T, maxItems: 4 }, tags: { type: 'array', items: T, minItems: 5, maxItems: 5 } }, c = [];
    if (photo) c.push({ type: 'image', value: photo });
    c.push({ type: 'text', value: (photo ? 'This is the poster of one business. ' : '') + (notes ? 'Notes about the same business, maybe in Hindi:\n<<<' + notes + '>>>\n' : '') + 'Fill in, in English:\nposter_text = all words and numbers on the poster.\nslogan = the slogan, if any.\nname = the brand or shop name: the big text beside the logo, never the slogan or a service.\nowner = name of a person, if written.\nphone, whatsapp = 10 digits.\naddress = only shop, flat, building and street.\narea = the locality, for example Raj Nagar Extension, never the city.\npin = 6 digits.\ncity.\nkind = what a customer calls such a business, 2 or 3 words, singular, for example interior decorator, sweet shop, coaching centre.\nservices = every single thing it sells or does, from the poster and also from the notes, translated to English, 2 to 6 words each, each written only once.\nextras = other facts such as warranty, home delivery, opening hours, since which year. Not the slogan, address or phone.\ntags = 5 different short search words of 2 to 4 words for its services.' });
    try {
      var a = JSON.parse(await s.prompt([{ role: 'user', content: c }], { responseConstraint: { type: 'object', properties: P, required: Object.keys(P) } }));
      var no = function (v) { v = String(v || '').trim(); return /^(none|null|nil|unknown|-+|n\/?a|not (given|written|mentioned|available|specified|found).*)$/i.test(v) ? '' : v; };
      Object.keys(a).forEach(function (k) { a[k] = Array.isArray(a[k]) ? a[k].map(no).filter(Boolean) : no(a[k]); });
      var near = cats.length ? close(a, cats) : []; a.category = ''; if (near.length) a.category = JSON.parse(await s.prompt('Which category of a business directory fits this business best? Think of its main work: ' + a.kind + ', ' + a.services.join(', ') + '.', { responseConstraint: { type: 'object', properties: { category: { type: 'string', enum: near } }, required: ['category'] } })).category;
      return a;
    } finally { s.destroy(); }
  }
  // Chrome's reader sometimes stops by itself (kErrorUnknown): start it afresh and read again, up to three times
  async function tries(photo, notes, cats) {
    for (var n = 1; ; n++) {
      try { return await ask(photo, notes, cats); } catch (e) {
        var old = AI; AI = null; if (old) old.then(function (m) { m.destroy(); }).catch(function () {});
        if (window.console) console.warn('New Listing reader, try ' + n + ': ' + ((e && e.name) || '') + ' ' + ((e && e.message) || e));
        if (n > 2) throw new Error('Chrome\u2019s reader on this Mac stopped three times. Please quit Chrome with Cmd+Q, open it again and press Read the details once more. Or fill in the boxes yourself and press Create.');
        await new Promise(function (ok) { setTimeout(ok, 3000 * n); });
      }
    }
  }
  // the categories that share a word with the kind of business and its services, best first; all of them if none does
  var ALSO = { sweet: 'sweet bakery', mithai: 'sweet', cafe: 'restaurant food', tuition: 'coaching education', tutor: 'coaching', coaching: 'coaching education', class: 'coaching education', salon: 'salon beauty', parlour: 'salon beauty', boutique: 'boutique clothing tailor', suit: 'clothing', dress: 'clothing', garment: 'clothing apparel', clinic: 'doctor clinic', dentist: 'doctor clinic', dental: 'doctor clinic', gym: 'fitness', yoga: 'fitness', grocery: 'kirana supermarket', property: 'real estate', ac: 'repair appliance', fridge: 'repair appliance', tiffin: 'catering food cook', carpenter: 'carpenter furniture', painter: 'decorator finishing', steel: 'welding metal', medicine: 'pharmacy', chemist: 'pharmacy', chartered: 'ca tax', gst: 'ca tax', lawyer: 'advocate', taxi: 'travel taxi transport', creche: 'preschool daycare' };
  function stem(s) { return String(s || '').toLowerCase().split(/[^a-z]+/).filter(function (w) { return w.length > 1 && !/^(and|of|the|in|all|type|types|work|works|service|services|shop|store|other|general|business|etc|sales|activities|products|for|to)$/.test(w); }).map(function (w) { return w.length > 3 ? w.replace(/ies$/, 'y').replace(/(ing|ors?|ers?|ion|s)$/, '') : w; }); }
  function close(a, cats) {
    var W = {}; function add(s, n) { stem(s).forEach(function (w) { W[w] = Math.max(W[w] || 0, n); }); String(s).toLowerCase().split(/[^a-z]+/).forEach(function (w) { var k = ALSO[w] || ALSO[w.replace(/e?s$/, '')]; if (k) stem(k).forEach(function (x) { W[x] = Math.max(W[x] || 0, n * 0.9); }); }); }
    add(a.kind, 3); add(a.name, 1.5); (a.services || []).forEach(function (x) { add(x, 1); });
    var L = cats.map(function (c) { var s = 0; new Set(stem(c)).forEach(function (w) { s += W[w] || 0; }); return [c, s]; }).filter(function (x) { return x[1] > 0; }).sort(function (x, y) { return y[1] - x[1]; }).slice(0, 12).map(function (x) { return x[0]; });
    return L.length ? L.concat(L.length < 4 ? ['Other Services', 'General Business', 'Retail'].filter(function (c) { return cats.indexOf(c) >= 0 && L.indexOf(c) < 0; }) : []) : cats;
  }
  function list3(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function low1(s) { s = String(s).trim().replace(/[.\s]+$/, '').replace(/ & /g, ' and '); return /^[A-Z][a-z]/.test(s) || (s === s.toUpperCase() && s.length > 6) ? s.toLowerCase().replace(/\b(ac|ro|gst|led|tv|cctv|pvc|upvc|cbse|icse|neet|jee)\b/g, function (w) { return w.toUpperCase(); }) : s; }
  // "interior" alone is no name for a business: use the category, or add the word business
  function kind(a) { var k = low1(a.kind || ''), c = String(a.category || ''); if (!k || /\s/.test(k) || /(er|or|ist|ian|shop|store|salon|clinic|hospital|school|cafe|restaurant|bakery|gym|boutique|pharmacy|nursery|advocate|agency|studio|library|hotel|creche|spa)$/.test(k)) return k; return /^[A-Za-z]+ [A-Za-z]+(er|or|ist|ian|shop|store|studio)$/i.test(c) && c.toLowerCase().indexOf(k.slice(0, 5)) >= 0 ? c.toLowerCase() : k + ' business'; }
  // only facts that were read: no praise and no guesses
  function write(o, a) {
    var k = kind(a), ty = nice(a.city), at = [o.address, o.area, ty].filter(function (x, i, l) { return x && l.indexOf(x) === i; }).join(', '), sv = (a.services || []).map(low1).filter(function (x, i, l) { return x && l.indexOf(x) === i; }), ex = (a.extras || []).map(low1).filter(function (x) { return x && !/\d{6,}/.test(x) && sv.indexOf(x) < 0; });
    return o.name + ' is ' + (k ? (/^[aeiou]/.test(k) ? 'an ' : 'a ') + k : 'a local business') + (at ? (o.address ? ' at ' : ' in ') + at : '') + '.' + (o.owner && o.owner !== o.name ? ' It is run by ' + o.owner + '.' : '') + (sv.length ? '\n\nYou can contact ' + o.name + ' for ' + list3(sv) + '.' : '') + (ex.length ? ' The business also mentions ' + list3(ex) + '.' : '') + '\n\n' + (o.phone ? 'Call' + (o.whatsapp ? ' or WhatsApp' : '') + ' ' : 'Contact ') + o.name + ' to explain what you need and to ask about prices and timings.';
  }
  function nice(s) { s = String(s || '').trim(); return s === s.toUpperCase() ? s.toLowerCase().replace(/[a-z]+/g, function (w, i) { return w.length < 4 && !/[aeiouy]/.test(w) ? w.toUpperCase() : i && /^(and|of|the|in)$/.test(w) ? w : w[0].toUpperCase() + w.slice(1); }) : s; }
  function ten(p) { var d = String(p || '').replace(/\D/g, '').slice(-10); return /^[6-9]\d{9}$/.test(d) ? d : ''; }
  // a number, address or person's name counts only if it really stands in the notes or on the poster
  function sure(a, notes) {
    var all = notes + '\n' + (a.poster_text || ''), dig = all.replace(/[\s()+.-]/g, ''), low = all.toLowerCase(), o = {}, ph = (notes.match(/(?:\+?91[\s-]?|\b0)?[6-9](?:[\s-]?\d){9}(?!\d)/g) || []).map(ten).filter(Boolean);
    function num(v) { v = ten(v); return v && dig.indexOf(v) >= 0 ? v : ''; } function txt(v) { v = String(v || '').trim(); return v && low.indexOf(v.toLowerCase()) >= 0 ? v : ''; }
    o.phone = ph[0] || num(a.phone); o.whatsapp = (/whats\s?app|व्हाट्स|वाट्स/i.test(all) ? num(a.whatsapp) : '') || ((notes.match(/whats\s?app[^\d+]{0,12}((?:\+?91[\s-]?)?[6-9](?:[\s-]?\d){9})/i) || [])[1] ? ten(RegExp.$1) : '');
    o.email = (notes.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/) || [''])[0] || (/^\S+@\S+\.\S+$/.test(a.email || '') ? txt(a.email) : '');
    o.pin = (notes.replace(/(?:\+?91[\s-]?)?[6-9](?:[\s-]?\d){9}/g, ' ').match(/\b[1-9]\d{5}\b/) || [''])[0] || (/^[1-9]\d{5}$/.test(a.pin || '') && dig.indexOf(a.pin) >= 0 ? a.pin : '') || (/raj\s?nagar\s?ext|राज\s?नगर\s?एक्स/i.test(all + ' ' + a.area) ? '201017' : '');
    var hi = /[\u0900-\u097f]/.test(all), ow = String(a.owner || '').replace(/^(mr|mrs|ms|shri|smt)\.?\s+/i, '').replace(/\s+ji$/i, '').trim(); o.owner = ow && (hi || ow.toLowerCase().split(/\s+/).every(function (w) { return low.indexOf(w) >= 0; })) ? nice(ow) : '';
    var u = txt(a.website); o.website = u && /\.[a-z]{2,}/i.test(u) && !/instagram|facebook/i.test(u) ? (/^http/i.test(u) ? u : 'https://' + u) : ''; var ig = txt(a.instagram).replace(/^.*instagram\.com\//i, '').replace(/^@|\/.*$/g, ''); o.instagram = /^[\w.]{3,30}$/.test(ig) ? 'https://www.instagram.com/' + ig : '';
    var nm = String(a.name || '').trim(); if (nm && a.slogan && a.slogan.toLowerCase().replace(/[^a-z]/g, '').indexOf(nm.toLowerCase().replace(/[^a-z]/g, '')) === 0) nm = ''; o.name = nice(nm) || o.owner;
    o.area = nice(a.area); var ad = String(a.address || '').replace(/\s*(\u2026|\.{2,})/g, ''); if (/raj\s?nagar\s?ext/i.test(all + ' ' + a.area)) { if (o.area && !/raj\s?nagar/i.test(o.area) && ad.toLowerCase().indexOf(o.area.toLowerCase()) < 0) ad += ', ' + o.area; o.area = 'Raj Nagar Extension'; } [o.pin, o.area, 'Ghaziabad', 'Uttar Pradesh'].forEach(function (x) { if (x) ad = ad.replace(new RegExp('[,\\s-]*' + x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=[,\\s-]|$)', 'ig'), ''); }); o.address = ad.replace(/^[,\s-]+|[,\s-]+$/g, '');
    // a service or extra counts only if its words were read; Hindi text is translated, so it cannot be compared
    if (!hi) ['services', 'extras'].forEach(function (k) { a[k] = (a[k] || []).filter(function (x) { return stem(x).every(function (w) { return low.indexOf(w) >= 0; }); }); });
    o.category = a.category || ''; var kd = nice(kind(a).replace(/ business$/, '').toUpperCase()); o.tags = (kd ? [kd + ' in ' + (o.area || nice(a.city) || 'India')] : []).concat((a.tags || []).map(function (x) { return nice(String(x).toUpperCase()); })).filter(function (x, i, l) { return x && l.indexOf(x) === i; }).slice(0, 5).join(', '); return o;
  }
  S.go = async function () {
    if (S.run) return; if (!S.photo && !S.text.trim()) { ldToast('Choose a poster or write something first', 1); return; }
    var id = S.run = Date.now(), t0 = id, notes = S.text, f = null, tick = setInterval(function () { if (S.run === id) say('Reading on your Mac… ' + Math.round((Date.now() - t0) / 1000) + ' seconds. It takes 1 to 2 minutes, the first time after starting Chrome up to 5. Keep this page open.'); }, 1000);
    try {
      if (!await able()) { f = sure({}, notes); Object.keys(f).forEach(function (k) { put(k, f[k]); }); throw new Error('The free reader works only in Chrome on your Mac. Here, please fill in the boxes yourself.'); }
      var ph = S.photo ? new Blob([Uint8Array.from(atob(S.photo.split(',')[1]), function (c) { return c.charCodeAt(0); })], { type: 'image/jpeg' }) : null, cats = ((S.d && S.d.cats) || []).filter(function (c) { return !ODD.test(c); });
      var a = await Promise.race([tries(ph, notes, cats), new Promise(function (x, j) { setTimeout(function () { j(new Error('The reading took too long. Please try again, or fill in the boxes yourself.')); }, 12 * 6e4); })]);
      if (S.run !== id) return; f = sure(a, notes); Object.keys(f).forEach(function (k) { put(k, f[k]); }); var m = {}; ['name', 'owner', 'phone', 'whatsapp', 'address', 'area'].forEach(function (k) { m[k] = S.f[k] || ''; }); m.name = m.name || m.owner; if (m.name) put('desc', write(m, a)); S.run = 0; var miss = [['name', 'business name'], ['phone', 'mobile number'], ['pin', 'PIN code'], ['category', 'category']].filter(function (x) { return !S.f[x[0]] && !(x[0] === 'phone' && S.f.email); }).map(function (x) { return x[1]; });
      say('Ready. Please compare every box with the poster, correct what is wrong, then press Create.' + (miss.length ? ' Not found, please fill in: ' + miss.join(', ') + '.' : '') + (S.logo ? '' : ' No logo yet: cut it from the poster, or press Make a logo with ChatGPT.'));
    } catch (e) { if (S.run === id) { S.run = 0; say(String((e && e.message) || e)); } } finally { clearInterval(tick); }
  };
  // the square is the finished logo: drag, zoom and turn the poster behind it; the circle shows the round badge
  S.cut = function () {
    if (!S.photo) { ldToast('Choose the poster first. Then put its logo in the square.', 1); return; }
    var i = new Image(); i.onload = function () {
      var w = document.createElement('div'), c = document.createElement('canvas'), N = 1000, fit = N / Math.max(i.width, i.height), P = {}, v; c.width = c.height = N; w.className = 'nlqx nlqz';
      w.innerHTML = '<div>Drag the poster until the logo is inside the circle. Zoom and turn it as you need.</div><label>Zoom <input type="range" min="0" max="100" step="0.5" aria-label="Zoom"><b></b></label><label>Turn <input type="range" min="-180" max="180" step="1" aria-label="Turn"><input type="number" min="-180" max="180" step="1" aria-label="Degrees">°</label>';
      w.insertBefore(c, w.children[1]); var I = w.querySelectorAll('input'), B = w.querySelector('b');
      // v: x, y = middle of the poster seen from the middle of the square, k = zoom (1 to 12), a = degrees
      function plain(g) { g.save(); g.translate(N / 2 + v.x, N / 2 + v.y); g.rotate(v.a * Math.PI / 180); g.scale(fit * v.k, fit * v.k); g.imageSmoothingQuality = 'high'; g.drawImage(i, -i.width / 2, -i.height / 2); g.restore(); }
      // empty corners get the average colour that the picture has along the edge of the square
      function out() {
        var o = document.createElement('canvas'), g = o.getContext('2d'), t = document.createElement('canvas'), h = t.getContext('2d'), s = [0, 0, 0], n = 0; o.width = o.height = N; plain(g); t.width = t.height = 20; h.drawImage(o, 0, 0, 20, 20); var d = h.getImageData(0, 0, 20, 20).data;
        for (var y = 0; y < 20; y++) for (var x = 0; x < 20; x++) { var q = (y * 20 + x) * 4; if ((x < 2 || y < 2 || x > 17 || y > 17) && d[q + 3] > 250) { n++; for (var j = 0; j < 3; j++) s[j] += d[q + j]; } }
        g.globalCompositeOperation = 'destination-over'; g.fillStyle = n > 7 ? 'rgb(' + s.map(function (u) { return Math.round(u / n); }).join(',') + ')' : '#fff'; g.fillRect(0, 0, N, N); return o;
      }
      function draw() {
        v.k = Math.max(1, Math.min(12, v.k)); v.a = Math.round(((v.a + 180) % 360 + 360) % 360 - 180); var m = N * 0.5 * v.k; v.x = Math.max(-m, Math.min(m, v.x)); v.y = Math.max(-m, Math.min(m, v.y));
        var g = c.getContext('2d'); g.drawImage(out(), 0, 0); g.lineWidth = 9; g.strokeStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(N / 2, N / 2, N / 2 - 5, 0, 7); g.stroke(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke();
        I[0].value = Math.log(v.k) / Math.log(12) * 100; B.textContent = v.k.toFixed(1) + '×'; I[1].value = v.a; if (document.activeElement !== I[2]) I[2].value = v.a;
      }
      // zoom by f and turn by d degrees, while the point x, y of the square stays where it is
      function turn(f, d, x, y) { f = Math.max(1, Math.min(12, v.k * f)) / v.k; var r = d * Math.PI / 180, X = v.x - x, Y = v.y - y; v.x = x + f * (X * Math.cos(r) - Y * Math.sin(r)); v.y = y + f * (X * Math.sin(r) + Y * Math.cos(r)); v.k *= f; v.a0 = (v.a0 == null ? v.a : v.a0) + d; v.a = v.a0; draw(); }
      function at(e) { var b = c.getBoundingClientRect(); return [(e.clientX - b.left) * N / b.width - N / 2, (e.clientY - b.top) * N / b.height - N / 2]; }
      function reset() { v = { x: 0, y: 0, k: 1, a: 0 }; draw(); }
      I[0].oninput = function () { turn(Math.pow(12, this.value / 100) / v.k, 0, 0, 0); }; I[1].oninput = I[2].oninput = function () { var n = parseFloat(this.value); if (!isNaN(n)) { v.a0 = null; turn(1, n - v.a, 0, 0); } };
      c.onwheel = function (e) { e.preventDefault(); var p = at(e); turn(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) / 300), 0, p[0], p[1]); };
      c.onpointerdown = function (e) { c.setPointerCapture(e.pointerId); P[e.pointerId] = at(e); v.a0 = null; };
      c.onpointermove = function (e) {
        var o = P[e.pointerId], p = at(e), K = Object.keys(P); if (!o) return; P[e.pointerId] = p; if (K.length === 1) { v.x += p[0] - o[0]; v.y += p[1] - o[1]; return draw(); }
        var q = P[K.filter(function (k) { return k !== String(e.pointerId); })[0]], A = [o[0] - q[0], o[1] - q[1]], Z = [p[0] - q[0], p[1] - q[1]], l = Math.hypot(A[0], A[1]); if (l > 20) turn(Math.hypot(Z[0], Z[1]) / l, (Math.atan2(Z[1], Z[0]) - Math.atan2(A[1], A[0])) * 180 / Math.PI, q[0], q[1]);
      };
      c.onpointerup = c.onpointercancel = function (e) { delete P[e.pointerId]; };
      var bar = document.createElement('div'); bar.className = 'nlqf'; [['Use this', function () { S.logo = out().toDataURL('image/jpeg', 0.92); w.remove(); paint(1); }], ['Start again', reset], ['Cancel', function () { w.remove(); }]].forEach(function (b) { var e = document.createElement('button'); e.className = 'nlqb'; e.textContent = b[0]; e.onclick = b[1]; bar.appendChild(e); });
      w.appendChild(bar); document.body.appendChild(w); reset();
    }; i.src = S.photo;
  };
  // no logo and no clear photo of the owner: his own ChatGPT opens with the request written; he sends it, copies the picture and pastes it here
  S.gpt = function () {
    var q = function (s) { return String(s || '').replace(/["\n]+/g, ' ').trim(); }, n = q(S.f.name || S.f.owner), k = q(S.f.category);
    if (!n) { ldToast('Fill in the business name first', 1); return; }
    window.open('https://chatgpt.com/?q=' + encodeURIComponent('Create an image: a logo for a business in India. Name to write, exactly: "' + n + '".' + (k ? ' Type of business: ' + k + '.' : '') + ' Square 1:1 picture, one solid background colour to the edges, one simple symbol and the name in large clear letters. Keep everything inside the central 70%, because it is also cropped to a circle. No other words, no phone number, no frame, no mock-up.'), '_blank', 'noopener');
    S.gptOn = 1; say('In ChatGPT: press the send arrow, wait for the picture, right-click it and choose Copy image. Then come back here and press Paste the logo.'); paint(1);
  };
  S.paste = async function () {
    try {
      var l = await navigator.clipboard.read(); for (var i = 0; i < l.length; i++) { var y = l[i].types.filter(function (x) { return /^image\//.test(x); })[0]; if (y) { S.pick({ files: [await l[i].getType(y)] }, 'logo'); return; } }
      ldToast('No picture copied yet. In ChatGPT, right-click the picture and choose Copy image.', 1);
    } catch (e) { ldToast('Chrome did not allow pasting. Press Cmd+V here, or save the picture and choose it as the logo.', 1); }
  };
  document.addEventListener('paste', function (e) { if (TAB !== 'newlist') return; var f = Array.from((e.clipboardData || {}).files || []).filter(function (x) { return /^image\//.test(x.type); })[0]; if (f) { e.preventDefault(); S.pick({ files: [f] }, 'logo'); } });
  function paint(all) { if (TAB !== 'newlist') return; if (all) return render(); var l = document.getElementById('nlqL'); if (l) l.innerHTML = list(); }
  function load() { clearTimeout(tm); call('nlqList', null, function (x) { var c0 = S.d && S.d.cats ? S.d.cats.length : 0; S.d = x; S.err = ''; if (c0 !== (x.cats || []).length) paint(1); else paint(); next(); }, function (m) { S.err = m; paint(); next(); }); }
  function next() { clearTimeout(tm); tm = setTimeout(function () { if (TAB !== 'newlist') return; if (document.hidden) return next(); load(); }, S.d && S.d.rows.some(function (r) { return r.state === 'NEW' || r.state === 'WORKING'; }) ? 15000 : 90000); }
  S.pick = function (inp, kind) {
    var f = inp.files[0]; if (!f) return; var i = new Image();
    i.onload = function () { var M = kind === 'photo' ? 1500 : 1000, k = Math.min(1, M / Math.max(i.width, i.height)), c = document.createElement('canvas'), q = 0.86, u; c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height); do { u = c.toDataURL('image/jpeg', q); q -= 0.12; } while (u.length > 1300000 && q > 0.3); S[kind] = u; if (kind === 'photo') able().then(function (y) { if (y) model().catch(function () {}); }); paint(1); };
    i.onerror = function () { ldToast('This picture cannot be opened. Save it as JPG or PNG.', 1); }; i.src = URL.createObjectURL(f);
  };
  function wipe() { S.text = S.photo = S.logo = S.edit = S.say = ''; S.gptOn = 0; S.f = {}; S.mine = {}; S.run = 0; }
  S.send = function () {
    if (S.busy) return; if (S.run) { ldToast('Please wait until the reading is ready', 1); return; }
    var f = Object.assign({}, S.f); ['phone', 'whatsapp'].forEach(function (k) { if (f[k]) f[k] = ten(f[k]) || f[k]; }); f.pin = String(f.pin || '').replace(/\D/g, '');
    var m = []; if (!(f.name || '').trim() && !(f.owner || '').trim()) m.push('business name'); if (!ten(f.phone) && !/^\S+@\S+\.\S+$/.test((f.email || '').trim())) m.push('mobile number or email'); if (!/^[1-9]\d{5}$/.test(f.pin)) m.push('PIN code'); if (!f.category) m.push('category');
    if (m.length) { ldToast('Please fill in: ' + m.join(', '), 1); return; }
    S.busy = true; var ed = S.edit; paint(1);
    call(ed ? 'nlqAct' : 'nlqAdd', ed ? { id: ed, a: 'again', text: S.text, f: f, logo: S.logo } : { text: S.text, photo: S.photo, logo: S.logo, f: f }, function (x) { S.busy = false; S.d = x; wipe(); paint(1); ldToast('Sent'); next(); }, function (m) { S.busy = false; paint(1); ldToast(m, 1); });
  };
  S.act = function (id, a, b) {
    if (a === 'edit') { var r = S.d.rows.filter(function (x) { return x.id === id; })[0]; wipe(); S.edit = id; S.text = r.text; S.f = Object.assign({}, r.f || {}); Object.keys(S.f).forEach(function (k) { S.mine[k] = !!S.f[k]; }); paint(1); var t = document.getElementById('nlq_name'); if (t) t.focus(); return; }
    b.disabled = true; call('nlqAct', { id: id, a: a }, function (x) { S.d = x; if (S.edit === id) { wipe(); paint(1); } else paint(); next(); }, function (m) { b.disabled = false; ldToast(m, 1); });
  };
  var old = render;
  render = function () {
    if (TAB !== 'newlist') return old.apply(this, arguments);
    charts.forEach(function (c) { c.destroy(); }); charts = [];
    document.getElementById('view').innerHTML = card('New listing', form()) + card('Sent', '<div id="nlqL">' + list() + '</div>');
    if (!S.at || Date.now() - S.at > 10000) { S.at = Date.now(); load(); }
    if (!S.warm) { S.warm = 1; able().then(function (y) { if (y) model().catch(function () {}); }); }   // the AI needs minutes to start: begin at once
  };
})();
