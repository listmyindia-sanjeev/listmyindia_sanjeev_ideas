/* List My India™ — Founder Tracker add-on: Leads → write a follow-up message and open it in WhatsApp (v1, 5 Dec 2026)
 * Button in the lead form (under Updates) and in the list (next to the latest update).
 * Drafts are picked by simple rules from stage + last update. Private notes are never copied into the message. */
(function () {
  if (window.__lmiLeadMsg || typeof ldEdit !== 'function' || typeof ldDraw !== 'function') return; window.__lmiLeadMsg = true;
  var css = document.createElement('style');
  css.textContent =
    '#lmm{position:fixed;inset:0;z-index:2147483000;background:rgba(5,19,45,.55);display:flex;align-items:center;justify-content:center;padding:12px;font-family:Poppins,system-ui,sans-serif}' +
    '#lmm *{box-sizing:border-box}#lmm .bx{background:#fff;color:#0B1530;border-radius:16px;width:560px;max-width:100%;max-height:92vh;max-height:92dvh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.35)}' +
    '#lmm .hd{display:flex;gap:10px;align-items:center;padding:13px 16px;border-bottom:1px solid #E3E8F2}#lmm .hd b{flex:1;min-width:0;font-size:15px;overflow-wrap:anywhere}' +
    '#lmm .bd{padding:13px 16px 16px;overflow:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;gap:10px}#lmm .bd>*{flex:0 0 auto}' +
    '#lmm .hs{background:#F1F5FB;border-radius:8px;padding:9px 11px;font-size:12.5px;line-height:1.5;color:#334155;max-height:130px;overflow:auto;overflow-wrap:anywhere}#lmm .hs small{color:#64748B}' +
    '#lmm .ch{display:flex;gap:6px;flex-wrap:wrap}#lmm button{border:1px solid #D5DCEA;background:#fff;color:#0B1530;border-radius:10px;padding:8px 12px;font:600 12.5px Poppins,system-ui,sans-serif;cursor:pointer;min-height:36px}' +
    '#lmm label{display:flex;flex-direction:column;gap:4px;font-size:11px;font-weight:600;color:#64748B;text-transform:uppercase;letter-spacing:.03em;margin:0}' +
    '#lmm textarea,#lmm input:not([type=checkbox]){width:100%;border:1px solid #D5DCEA;border-radius:10px;padding:9px 11px;font:14px/1.5 Poppins,system-ui,sans-serif;color:#0B1530;background:#fff;margin:0;text-transform:none;letter-spacing:0;font-weight:400}' +
    '#lmm textarea{min-height:200px;resize:vertical}#lmm label.ck{flex-direction:row;align-items:center;gap:8px;text-transform:none;letter-spacing:0;font-size:13px;color:#0B1530;font-weight:500}#lmm label.ck input{width:18px;height:18px;margin:0}' +
    '#lmm .er{color:#B42318;font-size:12.5px;font-weight:600;display:none}#lmm .ft{display:flex;gap:8px;flex-wrap:wrap}#lmm .ft button{flex:1 1 110px;min-height:44px}#lmm .ft .go{flex-basis:100%;background:#128C4B;border-color:#128C4B;color:#fff;font-size:14px}' +
    '#lmmbtn{grid-column:1/-1;width:100%;margin:0 0 12px;min-height:44px;border:0;border-radius:10px;background:#128C4B;color:#fff;font:600 13.5px Poppins,system-ui,sans-serif;cursor:pointer}' +
    '.lmmb{align-self:flex-start;border:1px solid #128C4B;background:#fff;color:#0E6B3C;border-radius:16px;padding:3px 10px;margin-top:4px;font:600 11.5px Poppins,system-ui,sans-serif;cursor:pointer;white-space:nowrap}' +
    '@media(max-width:759px){#lmm{padding:0;align-items:flex-end}#lmm .bx{border-radius:16px 16px 0 0}#lmm textarea,#lmm input:not([type=checkbox]){font-size:16px}.lmmb{min-height:36px;padding:6px 14px;font-size:13px;border-radius:10px;margin-top:6px}}';
  document.head.appendChild(css);

  var KINDS = [['auto', 'Suggested'], ['call', 'After call'], ['met', 'After meeting'], ['shown', 'After presentation'], ['miss', 'Couldn’t connect'], ['blank', 'Write my own']];
  var M = null;
  function el(id) { return document.getElementById(id); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function say(m, bad) { try { ldToast(m, bad); } catch (e) {} }
  function err(m) { var e = el('lmm_e'); if (e) { e.textContent = m; e.style.display = m ? 'block' : 'none'; } }
  function rowOf(row) { return ((D.leads && D.leads.rows) || []).filter(function (r) { return r[0] === row; })[0]; }
  function val(r, h) { return r ? String(ldv(r, h) || '') : ''; }
  function field(h) { return el('f_' + ldi(h)); }
  function ups(row) { var x = D.leadUps; return ((x && !x.error && x[row]) || []).filter(function (u) { return u && u.x; }); }
  function name(t) {
    var w = String(t || '').split(/\s+[-–—|]\s+|\(|\/|,/)[0].trim().split(/\s+/);
    while (w.length > 1 && (/^(vv|li|lmi|lead|iitf|mr|mrs|ms|dr|shri|smt|ca|adv)\.?$/i.test(w[0]) || w[0].replace(/\./g, '').length < 2)) w.shift();
    var n = w[0] || ''; return n ? n.charAt(0).toUpperCase() + n.slice(1) : '';
  }
  // the lead's own notes are private: they only choose the wording, they are never copied into the message
  function note(x) {
    if (x.typed) return x.typed;
    var l = ups(x.row).filter(function (u) { return !/^(WhatsApp message|Meeting set|Follow-up rescheduled)/i.test(u.x); });
    return String(l.length ? l[l.length - 1].x : x.up);
  }
  function guess(x) {
    if (/not (picked|answer|reachable|available)|did ?n.?t (pick|answer)|no (answer|response)|could ?n.?t (connect|reach)|busy|driving|switched off|call(ed)? (me )?(back|later)/i.test(note(x))) return 'miss';
    if (/present/i.test(x.stage)) return 'shown';
    if (/\bmet\b/i.test(x.stage)) return 'met';
    return 'call';
  }
  function text(x, kind) {
    var hi = 'Hi ' + (name(x.title) || 'there') + ',\n\n', sign = '\n\nRegards,\nSanjeev Kumar\nList My India™\nwww.listmyindia.com';
    if (kind === 'auto') kind = guess(x);
    if (kind === 'blank') return hi + sign;
    var all = ups(x.row).map(function (u) { return u.x; }).join(' ') + ' ' + x.up + ' ' + x.typed;
    var topic = /growth partner/i.test(all) ? 'the Growth Partner opportunity with List My India' : /franchise/i.test(all) ? 'the List My India franchise opportunity' : 'List My India';
    return hi + {
      call: 'It was nice speaking with you. I am following up on our conversation about ' + topic + '.\n\nPlease let me know if you have any questions, or a good time for us to talk again.',
      met: 'Thank you for your time when we met. I hope the idea behind ' + topic + ' was clear.\n\nDo you have any questions? I would be happy to discuss the next step whenever convenient.',
      shown: 'Thank you for going through our presentation on ' + topic + '.\n\nI would like to hear your thoughts. When would be a good time to discuss your questions and the next step?',
      miss: 'I tried to connect with you about ' + topic + ' but we could not talk properly.\n\nPlease share a time that suits you and I will call.'
    }[kind] + sign;
  }
  function draft(row, v) {
    try { var k = 'lmiFuDraft' + row; if (v === undefined) return localStorage.getItem(k) || ''; if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {}
    return '';
  }
  function num(m) { m = String(m || '').replace(/\D/g, ''); if (m.length === 11 && m.charAt(0) === '0') m = m.slice(1); if (m.length === 10) m = '91' + m; return m.length >= 11 && m.length <= 15 ? m : ''; }

  function close() { var o = el('lmm'); if (o) o.remove(); M = null; }
  function open(row, inForm) {
    var r = rowOf(row); if (!r) return say('Lead not found — tap Sync and try again', 1);
    close();
    var w = (D.leadsWa || {})[row] || {}, x = { row: row, title: val(r, 'Name'), stage: val(r, 'Stage'), up: val(r, 'Latest Update'), typed: '' }, mob = w.w || w.m || '';
    if (inForm) {   // use what is on the open form, even if not saved yet
      var s = field('Stage'), n = el('lupnew'), a = el('lw_w'), b = el('lw_m');
      if (s && s.value && s.value !== '__new') x.stage = s.value;
      if (n) x.typed = n.value.trim();
      mob = (a && a.value.trim()) || (b && b.value.trim()) || mob;
    }
    var L = ups(row).slice(-3).reverse(), hist = L.length ? L.map(function (u) { return '<b>' + esc(u.d ? ldDate(u.d) : 'Earlier') + ':</b> ' + esc(u.x); }).join('<br>') : x.up ? esc(x.up) : 'No updates yet.';
    var o = document.createElement('div'); o.id = 'lmm';
    o.innerHTML = '<div class="bx" role="dialog" aria-modal="true" aria-label="Follow-up message"><div class="hd"><b>Follow-up message — ' + esc(x.title) + '</b><button type="button" data-a="x" aria-label="Close">✕</button></div><div class="bd">' +
      '<div class="hs"><b>Stage:</b> ' + esc(x.stage || '—') + '<br>' + hist + '<br><small>Your notes, for reference. They are not added to the message.</small></div>' +
      '<div class="ch">' + KINDS.map(function (k) { return '<button type="button" data-k="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div>' +
      '<label>Message (edit freely)<textarea id="lmm_t" rows="9" maxlength="1500"></textarea></label>' +
      '<label>WhatsApp number<input id="lmm_m" inputmode="tel" placeholder="Leave blank to choose the chat in WhatsApp"></label>' +
      '<label class="ck"><input type="checkbox" id="lmm_s" checked>Save this as a dated update on the lead</label>' +
      '<label>Next follow-up date (blank = no change)<input type="date" id="lmm_d" min="' + today() + '"></label>' +
      '<div class="er" id="lmm_e"></div>' +
      '<div class="ft"><button type="button" class="go" data-a="send">Open in WhatsApp</button><button type="button" data-a="copy">Copy text</button><button type="button" data-a="x">Close</button></div></div></div>';
    document.body.appendChild(o);
    M = x; var saved = draft(row), t = el('lmm_t');
    t.value = saved || text(x, 'auto'); M.auto = saved ? '' : t.value; el('lmm_m').value = mob;
    t.addEventListener('input', function () { draft(row, t.value); err(''); });
    o.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.target === o) return close();
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k) use(b.dataset.k); else if (b.dataset.a === 'x') close(); else if (b.dataset.a === 'copy') copy(); else if (b.dataset.a === 'send') send();
    });
  }
  function use(kind) {
    var t = el('lmm_t');
    if (t.value.trim() && t.value !== M.auto && !confirm('Replace the message you have typed?')) return;
    t.value = M.auto = text(M, kind); draft(M.row, ''); err('');
    if (kind === 'blank') { var at = t.value.indexOf('\n\n') + 2; t.focus(); t.setSelectionRange(at, at); }
  }
  function copy() {
    var t = el('lmm_t');
    var old = function () { t.select(); try { document.execCommand('copy'); say('Copied ✓'); } catch (e) { err('Select the text and copy it'); } };
    if (navigator.clipboard) navigator.clipboard.writeText(t.value).then(function () { say('Copied ✓'); }, old); else old();
  }
  function call(api, d) {
    return fetch(LMI_API + '?api=' + api + '&tok=' + encodeURIComponent(TOK) + '&d=' + encodeURIComponent(JSON.stringify(d)), { credentials: 'omit', redirect: 'follow' })
      .then(function (r) { return r.json(); }).then(function (o) { if (!o.ok) throw new Error(o.error); var j = JSON.parse(o.r); if (j.leads) D.leads = j.leads; if (j.leadUps) D.leadUps = j.leadUps; return j; });
  }
  function send() {
    var x = M, msg = el('lmm_t').value.trim(); if (!x) return;
    if (!msg) return err('Type a message first');
    var raw = el('lmm_m').value.trim(), to = num(raw); if (raw && !to) return err('Check the WhatsApp number');
    var keep = el('lmm_s').checked, next = el('lmm_d').value;
    window.open('https://wa.me/' + to + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    draft(x.row, ''); close();
    if (!keep && !next) return;
    // keep an open lead form in step, so its Save does not put the old follow-up date back
    var form = el('lmmbtn') && +el('lmmbtn').dataset.row === x.row, f = next && form && field('Next follow-up'), was = f ? f.value : '';
    if (f) f.value = next;
    var short = msg.replace(/\n+Regards,[\s\S]*$/, '').replace(/\s+/g, ' ').slice(0, 500);
    var job = Promise.resolve(), dated = false;
    if (next) job = job.then(function () { return call('leadSave', { r: x.row, v: { 'Next follow-up': next } }); }).then(function () { dated = true; });
    if (keep) job = job.then(function () { return call('leadUp', { r: x.row, add: 'WhatsApp message: ' + short, dt: today() }); });
    function show() { try { ldDraw(); } catch (e) {} if (el('lmmbtn') && +el('lmmbtn').dataset.row === x.row && window.lupRedraw) window.lupRedraw(x.row); }
    job.then(function () { show(); say(next ? 'Saved ✓ next follow-up ' + ldDate(next) : 'Update saved ✓'); })
      .catch(function (e) { if (f && !dated) f.value = was; show(); say('WhatsApp opened, but the lead was not fully updated: ' + String((e && e.message) || 'network problem'), 1); });
  }
  window.lmmOpen = open;

  var _edit = ldEdit;
  ldEdit = function (row) {
    _edit.apply(this, arguments);
    var old = el('lmmbtn'); if (old) old.remove();
    var form = document.querySelector('#le .lform'); if (!(+row) || !form) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'lmmbtn'; b.dataset.row = +row; b.textContent = '✍ Write follow-up message · WhatsApp';
    b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); open(+row, true); };
    var at = el('lup') || (field('Latest Update') && field('Latest Update').closest('label'));
    if (at) at.parentNode.insertBefore(b, at.nextSibling); else form.appendChild(b);
  };
  function listButton(row) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'lmmb'; b.textContent = '✍ Message';
    b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); open(row, false); };
    return b;
  }
  var _draw = ldDraw;
  ldDraw = function () {
    _draw.apply(this, arguments);
    var list = el('ldlist'); if (!list) return;
    if (list.querySelector('table')) {
      [].forEach.call(list.querySelectorAll('td.c_' + ldi('Latest Update')), function (td) {
        var a = td.parentNode.querySelector('a[onclick^="ldEdit("]'), row = a ? +a.getAttribute('onclick').replace(/\D/g, '') : 0;
        if (row && !td.querySelector('.lmmb')) (td.querySelector('.lupc') || td).appendChild(listButton(row));
      });
    } else {
      [].forEach.call(list.querySelectorAll('.ld'), function (c) {
        var row = +String(c.getAttribute('onclick') || '').replace(/\D/g, ''); if (!row || c.querySelector('.lmmb')) return;
        var w = document.createElement('div'); w.appendChild(listButton(row)); c.insertBefore(w, c.querySelector('.ldf'));
      });
    }
  };
  if (typeof TAB !== 'undefined' && TAB === 'leads' && typeof D !== 'undefined' && D) { try { ldDraw(); } catch (e) {} }
})();
