/* List My India™ — Founder Tracker add-on: IITF Visitors → write a follow-up message and open it in WhatsApp (v1, 5 Dec 2026)
 * Button on every visitor card. Drafts are picked by simple rules from follow-ups, best fit, source and "On LMI".
 * Follow-up notes are private: they only choose the wording and are never copied into the message. */
(function () {
  if (window.__lmiIitfMsg || typeof ivCard !== 'function') return; window.__lmiIitfMsg = true;
  var css = document.createElement('style');
  css.textContent =
    '#ivm{position:fixed;inset:0;z-index:2147483000;background:rgba(5,19,45,.55);display:flex;align-items:center;justify-content:center;padding:12px;font-family:Poppins,system-ui,sans-serif}' +
    '#ivm *{box-sizing:border-box}#ivm .bx{background:#fff;color:#0B1530;border-radius:16px;width:560px;max-width:100%;max-height:92vh;max-height:92dvh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.35)}' +
    '#ivm .hd{display:flex;gap:10px;align-items:center;padding:13px 16px;border-bottom:1px solid #E3E8F2}#ivm .hd b{flex:1;min-width:0;font-size:15px;overflow-wrap:anywhere}' +
    '#ivm .bd{padding:13px 16px 16px;overflow:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;gap:10px}#ivm .bd>*{flex:0 0 auto}' +
    '#ivm .hs{background:#F1F5FB;border-radius:8px;padding:9px 11px;font-size:12.5px;line-height:1.5;color:#334155;max-height:130px;overflow:auto;overflow-wrap:anywhere}#ivm .hs small{color:#64748B}' +
    '#ivm .ch{display:flex;gap:6px;flex-wrap:wrap}#ivm button{border:1px solid #D5DCEA;background:#fff;color:#0B1530;border-radius:10px;padding:8px 12px;font:600 12.5px Poppins,system-ui,sans-serif;cursor:pointer;min-height:36px}' +
    '#ivm label{display:flex;flex-direction:column;gap:4px;font-size:11px;font-weight:600;color:#64748B;text-transform:uppercase;letter-spacing:.03em;margin:0}' +
    '#ivm textarea,#ivm input:not([type=checkbox]){width:100%;border:1px solid #D5DCEA;border-radius:10px;padding:9px 11px;font:14px/1.5 Poppins,system-ui,sans-serif;color:#0B1530;background:#fff;margin:0;text-transform:none;letter-spacing:0;font-weight:400}' +
    '#ivm textarea{min-height:200px;resize:vertical}#ivm label.ck{flex-direction:row;align-items:center;gap:8px;text-transform:none;letter-spacing:0;font-size:13px;color:#0B1530;font-weight:500}#ivm label.ck input{width:18px;height:18px;margin:0}' +
    '#ivm .er{color:#B42318;font-size:12.5px;font-weight:600;display:none}#ivm .ft{display:flex;gap:8px;flex-wrap:wrap}#ivm .ft button{flex:1 1 110px;min-height:44px}#ivm .ft .go{flex-basis:100%;background:#128C4B;border-color:#128C4B;color:#fff;font-size:14px}' +
    '.ivfm{width:100%;border:1.5px solid #128C4B;background:#fff;color:#0E6B3C;border-radius:20px;padding:8px 12px;font:600 12.5px Poppins,system-ui,sans-serif;cursor:pointer}' +
    '@media(max-width:759px){#ivm{padding:0;align-items:flex-end}#ivm .bx{border-radius:16px 16px 0 0}#ivm textarea,#ivm input:not([type=checkbox]){font-size:16px}.ivfm{min-height:44px;border-radius:12px;font-size:13.5px}}';
  document.head.appendChild(css);

  var KINDS = [['auto', 'Suggested'], ['visit', 'Thanks for visiting'], ['call', 'After call'], ['miss', 'Couldn’t connect'], ['join', 'Invite to join'], ['partner', 'Partner opportunity'], ['saved', 'Saved message'], ['blank', 'Write my own']];
  var M = null;
  function el(id) { return document.getElementById(id); }
  function say(m, bad) { try { ldToast(m, bad); } catch (e) {} }
  function err(m) { var e = el('ivm_e'); if (e) { e.textContent = m; e.style.display = m ? 'block' : 'none'; } }
  function byRow(n) { return ((D.iitf && D.iitf.rows) || []).filter(function (r) { return r.row === n; })[0]; }
  function ups(r) { return (r.ups || (r.rem ? [{ t: '', x: r.rem }] : [])).filter(function (u) { return u && u.x; }); }
  function name(t) {
    var w = String(t || '').split(/\s+[-–—|]\s+|\(|\/|,/)[0].trim().split(/\s+/);
    while (w.length > 1 && (/^(vv|li|lmi|lead|iitf|mr|mrs|ms|dr|shri|smt|ca|adv)\.?$/i.test(w[0]) || w[0].replace(/\./g, '').length < 2)) w.shift();
    var n = w[0] || ''; return n ? n.charAt(0).toUpperCase() + n.slice(1) : '';
  }
  function kindOfSrc(r) { var s = String(r.src); return /team/i.test(s) ? 'team' : /^signed up/i.test(s) ? 'ref' : 'stall'; }
  function onLmi(r) { return /^yes/i.test(r.onLmi); }
  function isPartner(r) { return /franchise|growth/i.test(r.fit); }
  function guess(r) {
    var l = ups(r).filter(function (u) { return !/^WhatsApp message/i.test(u.x); }), n = l.length ? l[l.length - 1].x : '';
    if (/not (picked|answer|reachable|available)|did ?n.?t (pick|answer)|no (answer|response)|could ?n.?t (connect|reach)|busy|driving|switched off|call(ed)? (me )?(back|later)/i.test(n)) return 'miss';
    if (n) return 'call';
    if (isPartner(r)) return 'partner';
    return onLmi(r) ? 'visit' : 'join';
  }
  function text(r, kind) {
    var hi = 'Hi ' + (name(r.name) || 'there') + ',\n\n', sign = '\n\nRegards,\nSanjeev Kumar\nList My India™\nwww.listmyindia.com';
    if (kind === 'auto') kind = guess(r);
    if (kind === 'saved') return String(r.msg || '');
    if (kind === 'blank') return hi + sign;
    var src = kindOfSrc(r);
    var thanks = src === 'stall' ? 'Thank you for visiting the List My India stall at IITF 2026, Bharat Mandapam.' : src === 'ref' ? 'Thank you for joining List My India.' : 'It is good to be in touch with you.';
    var met = src === 'stall' ? ' after your visit to our stall at IITF 2026' : '';
    var topic = /franchise/i.test(r.fit) ? 'the List My India franchise opportunity' : /growth/i.test(r.fit) ? 'the Growth Partner opportunity with List My India' : 'List My India';
    var join = /business/i.test(r.fit) ?
      (onLmi(r) ? 'I can see you are already on List My India. Have you added your business listing yet? I would be happy to help.' : 'We would love to see your business on List My India, so that people nearby can find you. You can register and add your listing at www.listmyindia.com. I would be happy to help.') :
      (onLmi(r) ? 'I can see you are already on List My India. Do explore local businesses and services in your area, and tell me how you find it.' : 'We invite you to join List My India and discover local businesses and services in your area. You can register at www.listmyindia.com.');
    return hi + {
      visit: thanks + '\n\nPlease let me know if you have any questions about List My India. I would be happy to help.',
      call: 'It was nice speaking with you. I am following up on our conversation about ' + topic + met + '.\n\nPlease let me know if you have any questions, or a good time for us to talk again.',
      miss: 'I tried to connect with you about ' + topic + met + ' but we could not talk properly.\n\nPlease share a time that suits you and I will call.',
      join: thanks + '\n\n' + join,
      partner: thanks + '\n\nI would like to tell you more about ' + (isPartner(r) ? topic : 'the partner opportunities with List My India') + '. When would be a convenient time for a short call?'
    }[kind] + sign;
  }
  function draft(row, v) {
    try { var k = 'lmiIvDraft' + row; if (v === undefined) return localStorage.getItem(k) || ''; if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {}
    return '';
  }
  function num(m) { m = String(m || '').replace(/\D/g, ''); if (m.length === 11 && m.charAt(0) === '0') m = m.slice(1); if (m.length === 10) m = '91' + m; return m.length >= 11 && m.length <= 15 ? m : ''; }
  function close() { var o = el('ivm'); if (o) o.remove(); M = null; }
  function open(row) {
    var r = byRow(row); if (!r) return say('Visitor not found — tap Sync and try again', 1);
    close();
    var L = ups(r).slice(-3).reverse(), hist = L.length ? L.map(function (u) { return '<b>' + esc(u.t || 'Earlier') + ':</b> ' + esc(u.x); }).join('<br>') : 'No follow-ups yet.';
    var o = document.createElement('div'); o.id = 'ivm';
    o.innerHTML = '<div class="bx" role="dialog" aria-modal="true" aria-label="Follow-up message"><div class="hd"><b>Follow-up message — ' + esc(r.name || '—') + '</b><button type="button" data-a="x" aria-label="Close">✕</button></div><div class="bd">' +
      '<div class="hs"><b>' + esc(r.fit || '—') + '</b> · ' + (onLmi(r) ? 'On LMI' : 'Not on LMI yet') + (r.notes ? '<br>' + esc(r.notes) : '') + '<br>' + hist + '<br><small>Your notes, for reference. They are not added to the message.</small></div>' +
      '<div class="ch">' + KINDS.filter(function (k) { return k[0] !== 'saved' || r.msg; }).map(function (k) { return '<button type="button" data-k="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div>' +
      '<label>Message (edit freely)<textarea id="ivm_t" rows="9" maxlength="5000"></textarea></label>' +
      '<label>WhatsApp number<input id="ivm_m" inputmode="tel" placeholder="Leave blank to choose the chat in WhatsApp"></label>' +
      '<label class="ck"><input type="checkbox" id="ivm_s" checked>Save this under Follow-ups</label>' +
      (r.sent ? '' : '<label class="ck"><input type="checkbox" id="ivm_k" checked>Also mark this visitor as Sent</label>') +
      '<div class="er" id="ivm_e"></div>' +
      '<div class="ft"><button type="button" class="go" data-a="send">Open in WhatsApp</button><button type="button" data-a="copy">Copy text</button><button type="button" data-a="x">Close</button></div></div></div>';
    document.body.appendChild(o);
    M = { r: r }; var saved = draft(row), t = el('ivm_t');
    t.value = saved || text(r, 'auto'); M.auto = saved ? '' : t.value; el('ivm_m').value = r.wa || r.mobile || '';
    t.addEventListener('input', function () { draft(row, t.value); err(''); });
    o.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.target === o) return close();
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k) use(b.dataset.k); else if (b.dataset.a === 'x') close(); else if (b.dataset.a === 'copy') copy(); else if (b.dataset.a === 'send') send();
    });
  }
  function use(kind) {
    var t = el('ivm_t');
    if (t.value.trim() && t.value !== M.auto && !confirm('Replace the message you have typed?')) return;
    t.value = M.auto = text(M.r, kind); draft(M.r.row, ''); err('');
    if (kind === 'blank') { var at = t.value.indexOf('\n\n') + 2; t.focus(); t.setSelectionRange(at, at); }
  }
  function copy() {
    var t = el('ivm_t');
    var old = function () { t.select(); try { document.execCommand('copy'); say('Copied ✓'); } catch (e) { err('Select the text and copy it'); } };
    if (navigator.clipboard) navigator.clipboard.writeText(t.value).then(function () { say('Copied ✓'); }, old); else old();
  }
  function post(d) {
    return fetch(LMI_API + '?api=iitfSent&tok=' + encodeURIComponent(TOK) + '&d=' + encodeURIComponent(JSON.stringify(d)), { credentials: 'omit', redirect: 'follow' })
      .then(function (r) { return r.json(); }).then(function (o) { if (!o.ok) throw new Error(o.error); var j = JSON.parse(o.r); if (j.iitf) D.iitf = j.iitf; });
  }
  function redraw(row) {
    var a = el('ivadd' + row), typed = a ? a.value : '';
    ivCard(row);
    a = el('ivadd' + row); if (a && typed) a.value = typed;
  }
  function send() {
    var r = M && M.r, msg = el('ivm_t').value.trim(); if (!r) return;
    if (!msg) return err('Type a message first');
    var raw = el('ivm_m').value.trim(), to = num(raw); if (raw && !to) return err('Check the WhatsApp number');
    var keep = el('ivm_s').checked, mark = !!(el('ivm_k') && el('ivm_k').checked);
    window.open('https://wa.me/' + to + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    draft(r.row, ''); close();
    if (!keep && !mark) return;
    var d = { r: r.row };
    if (mark) d.sent = true;
    if (keep) {
      var short = Array.from(msg.replace(/\n+Regards,[\s\S]*$/, '').replace(/\s+/g, ' ')).slice(0, 400).join('');
      d.add = 'WhatsApp message: ' + short;
    }
    post(d).then(function () { redraw(r.row); say(keep ? 'Saved under Follow-ups ✓' : 'Marked as sent ✓'); })
      .catch(function (e) { say('WhatsApp opened, but the visitor was not updated: ' + String((e && e.message) || 'network problem'), 1); });
  }
  window.ivmOpen = open;

  // add the button to every visitor card, however the card was (re)drawn
  function decorate() {
    [].forEach.call(document.querySelectorAll('#view .iv[id]'), function (c) {
      var m = /^iv(\d+)$/.exec(c.id); if (!m || c.querySelector('.ivfm')) return;
      var at = c.querySelector('.iva'); if (!at) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ivfm'; b.textContent = '✍ Write follow-up message';
      b.onclick = function (e) { e.preventDefault(); open(+m[1]); };
      at.parentNode.insertBefore(b, at.nextSibling);
    });
  }
  var view = el('view');
  if (view && window.MutationObserver) new MutationObserver(decorate).observe(view, { childList: true, subtree: true });
  decorate();
})();
