/* List My India™ — Founder Tracker add-on: WhatsApp "copy & open" (v1, 6 Dec 2026)
 * On a computer, WhatsApp's wa.me link turns emoji into "?" marks. So a click on any WhatsApp message link now
 * copies the full message (emoji intact) to the clipboard and opens the person's chat without text — press Cmd/Ctrl+V and send.
 * Phones are left alone (their WhatsApp app reads the link correctly). If copying is not allowed, the normal link is used. */
(function () {
  if (window.lmiWaFix) return; window.lmiWaFix = 1;
  var MOBILE = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
  if (MOBILE) return;
  function parse(u) {
    try {
      var x = new URL(u, location.href);
      if (!/^(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)$/i.test(x.hostname)) return null;
      var text = x.searchParams.get('text'); if (!text) return null;
      var to = x.hostname.toLowerCase() === 'wa.me' ? x.pathname.replace(/\D/g, '') : (x.searchParams.get('phone') || '').replace(/\D/g, '');
      return { text: text, to: to };
    } catch (e) { return null; }
  }
  function chat(p) { return p.to ? 'https://wa.me/' + p.to : 'https://web.whatsapp.com/'; }
  function toast(m, bad) {
    try { if (typeof ldToast === 'function') return ldToast(m, bad); } catch (e) {}
    var t = document.createElement('div');
    t.textContent = m; t.setAttribute('style', 'position:fixed;left:50%;bottom:32px;transform:translateX(-50%);background:' + (bad ? '#C62828' : '#05132D') + ';color:#fff;padding:11px 18px;border-radius:20px;font:600 13px Poppins,system-ui,sans-serif;z-index:2147483647;max-width:90vw;text-align:center');
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 4500);
  }
  function legacy(text) {
    var a = document.createElement('textarea'); a.value = text; a.setAttribute('readonly', '');
    a.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(a); a.select();
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); return ok;
  }
  function copy(text) {
    if (legacy(text)) return Promise.resolve(true);
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return false; });
    return Promise.resolve(false);
  }
  var realOpen = window.open;
  function go(p, win) {
    copy(p.text).then(function (ok) {
      if (ok) { toast('Message copied ✓ Paste it in WhatsApp (Cmd+V) and send'); if (win) win.location = chat(p); else realOpen.call(window, chat(p), '_blank', 'noopener'); }
      else { toast('Could not copy — opening WhatsApp with the text instead', 1); var u = 'https://wa.me/' + p.to + '?text=' + encodeURIComponent(p.text); if (win) win.location = u; else realOpen.call(window, u, '_blank', 'noopener'); }
    });
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!a) return;
    var p = parse(a.getAttribute('href')); if (!p) return;
    e.preventDefault(); e.stopPropagation(); go(p);
  }, true);
  window.open = function (u) {
    var p = typeof u === 'string' ? parse(u) : null;
    if (!p) return realOpen.apply(window, arguments);
    go(p); return null;
  };
})();
