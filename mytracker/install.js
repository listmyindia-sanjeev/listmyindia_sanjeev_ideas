/* LMI Tracker — optional "install" arrow, top right. Nothing ever pops up by itself. */
(function () {
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  if (standalone) return;
  var host = window;
  try { if (window.parent !== window && window.parent.lmiInstall) host = window.parent; } catch (e) {}
  var asked = null, done = false;
  if (host === window) {
    // keeps Chrome's own install banner away; the prompt is only used when the arrow is tapped
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); asked = e; });
    window.addEventListener('appinstalled', function () {
      done = true; asked = null; hide(document);
      [].forEach.call(document.querySelectorAll('iframe'), function (f) { try { hide(f.contentDocument); } catch (e) {} });
    });
    window.lmiInstall = function (doc) {
      doc = doc || document;
      if (asked) { var p = asked; asked = null; p.prompt(); return; }
      help(doc);
    };
  }
  function hide(doc) { if (doc) [].forEach.call(doc.querySelectorAll('.lmi-inst,.lmi-help'), function (x) { x.remove(); }); }
  function help(doc) {
    var old = doc.querySelector('.lmi-help'); if (old) { old.remove(); return; }
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent), box = doc.createElement('div');
    box.className = 'lmi-help'; box.setAttribute('role', 'dialog');
    box.innerHTML = '<b>Install LMI Tracker</b><br>' + (ios ? 'In Safari tap <b>Share</b>, then <b>Add to Home Screen</b>.'
      : 'In Chrome tap <b>⋮</b> (top right), then <b>Add to Home screen</b> → <b>Install</b>.') + '<br><small>Already installed? Open it from your home screen. Tap to close.</small>';
    box.onclick = function () { box.remove(); };
    doc.body.appendChild(box);
  }
  function arrow(cls) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'lmi-inst ' + cls;
    b.title = 'Install LMI Tracker'; b.setAttribute('aria-label', 'Install LMI Tracker');
    b.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>';
    b.onclick = function () { if (!done && host.lmiInstall) host.lmiInstall(document); };
    return b;
  }
  function place() {
    var css = document.createElement('style');
    css.textContent = '.lmi-inst{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;padding:0;flex:none;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.08);color:#fff;cursor:pointer}' +
      '.lmi-inst:hover{background:rgba(255,255,255,.2)}.lmi-inst.lmi-float{position:fixed;top:12px;right:12px;z-index:5}' +
      '@media(max-width:759px){header .mbar{gap:6px}.lmi-inst.lmi-in{width:30px;height:30px}}' +
      '.lmi-help{position:fixed;top:56px;right:12px;z-index:99;max-width:260px;background:#fff;color:#05132D;border:1px solid #dde2ee;border-radius:12px;padding:12px 14px;font:13px/1.5 Poppins,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.25);text-align:left;cursor:pointer}.lmi-help small{color:#667}';
    document.head.appendChild(css);
    var gate = document.getElementById('gate'), app = document.getElementById('app');
    if (gate && app) {            // sign-in page: float top right, step aside once the dashboard covers it
      var f = arrow('lmi-float'); document.body.appendChild(f);
      var sync = function () { f.style.display = gate.style.display === 'none' ? 'none' : ''; };
      new MutationObserver(sync).observe(gate, { attributes: true, attributeFilter: ['style'] }); sync();
      return;
    }
    var slots = document.querySelectorAll('header .acct, header .mbar');   // dashboard header: desktop and phone
    if (!slots.length) { document.body.appendChild(arrow('lmi-float')); return; }
    [].forEach.call(slots, function (s) { s.appendChild(arrow('lmi-in'));   /* last = far right corner */ });
    fit(); window.addEventListener('load', fit); window.addEventListener('resize', fit);
    var chip = document.getElementById('pchip'); if (chip) new MutationObserver(fit).observe(chip, { childList: true, characterData: true, subtree: true });
  }
  // on narrow phones, drop the small "Founder Tracker" caption rather than let the buttons cover it
  function fit() {
    var br = document.querySelector('header .brand'), t = br && br.querySelector('b'); if (!t) return;
    t.style.display = '';
    if (window.innerWidth < 760 && (t.scrollWidth > t.clientWidth + 1 || t.getBoundingClientRect().right > br.getBoundingClientRect().right + 1)) t.style.display = 'none';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', place); else place();
})();
