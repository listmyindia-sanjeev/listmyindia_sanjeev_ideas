/* LMI Tracker — one Sync button: pulls from Zoho (owner), reloads the tracker, and always shows what is happening. */
(function () {
  if (window.__lmiRefresh) return; window.__lmiRefresh = true;
  var SEL = 'button[onclick="load()"]', state = 'idle', expect = 0, timer = 0, back = 0, hideT = 0, slow = 0, none = 0, run = 0, zfail = '';
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.3-4.4L4 8.5M4 4v4.5h4.5M4 13a8 8 0 0 0 14.3 4.4L20 15.5M20 20v-4.5h-4.5"/></svg>';
  var TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4.5 4.5L19 7"/></svg>';
  var LOOK = { idle: [ICON, 'Sync'], busy: [ICON, 'Wait'], ok: [TICK, 'Done'], bad: ['<b>!</b>', 'Retry'] };
  var css = document.createElement('style');
  css.textContent =
    '#syncBtn{display:none!important}' +   /* old "Sync now": merged into Sync */
    'button.lmi-sync{position:relative;display:inline-flex!important;flex-direction:column;align-items:center;justify-content:center;gap:1px;flex:none;width:52px!important;height:46px!important;padding:0!important;border-radius:13px!important;' +
    'border:1.5px solid #FEEF22!important;background:rgba(254,239,34,.12)!important;color:#FEEF22!important;cursor:pointer;touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;transition:transform .08s,background .15s}' +
    'button.lmi-sync::after{content:"";position:absolute;top:-9px;bottom:-9px;left:-5px;right:-5px}' +
    'button.lmi-sync svg{width:20px;height:20px;display:block;pointer-events:none}button.lmi-sync b{font:700 17px/20px Poppins,system-ui,sans-serif}' +
    'button.lmi-sync small{font:600 9.5px/11px Poppins,system-ui,sans-serif;letter-spacing:.02em;pointer-events:none}' +
    'button.lmi-sync:active,button.lmi-sync.press{transform:scale(.9);background:#FEEF22!important;color:#05132D!important}' +
    'button.lmi-sync[data-s=busy]{background:#FEEF22!important;color:#05132D!important}button.lmi-sync[data-s=busy] svg{animation:lmiSpin .8s linear infinite}' +
    'button.lmi-sync[data-s=ok]{background:#0E8A4B!important;border-color:#0E8A4B!important;color:#fff!important}' +
    'button.lmi-sync[data-s=bad]{background:#C62828!important;border-color:#C62828!important;color:#fff!important}' +
    '@keyframes lmiSpin{to{transform:rotate(360deg)}}' +
    '#lmiSyncMsg{position:fixed;left:50%;top:calc(var(--lmi-top,64px) + 10px);transform:translateX(-50%);z-index:90;display:none;width:max-content;max-width:88vw;box-sizing:border-box;text-align:center;line-height:1.45;padding:10px 18px;border-radius:22px;' +
    'background:#05132D;color:#fff;font:600 13.5px Poppins,system-ui,sans-serif;box-shadow:0 8px 24px rgba(5,19,45,.35);pointer-events:none}' +
    '#lmiSyncMsg.on{display:block}#lmiSyncMsg.ok{background:#0E8A4B}#lmiSyncMsg.bad{background:#C62828}';
  (document.head || document.documentElement).appendChild(css);

  function buttons() { return [].slice.call(document.querySelectorAll(SEL)); }
  function paint(b) {
    if (!b.classList.contains('lmi-sync')) b.classList.add('lmi-sync');
    if (b.getAttribute('data-s') === state) return;
    b.setAttribute('data-s', state); b.innerHTML = LOOK[state][0] + '<small>' + LOOK[state][1] + '</small>';
    b.setAttribute('aria-label', 'Sync — get the latest data'); b.title = 'Sync — pull from Zoho and refresh the tracker';
    b.setAttribute('aria-busy', state === 'busy' ? 'true' : 'false');
  }
  function set(s) { state = s; buttons().forEach(paint); }
  function msg(text, cls, ms) {
    if (!document.body) return;
    var m = document.getElementById('lmiSyncMsg');
    if (!m) { m = document.createElement('div'); m.id = 'lmiSyncMsg'; m.setAttribute('role', 'status'); document.body.appendChild(m); }
    var hd = document.querySelector('header'); if (hd) m.style.setProperty('--lmi-top', Math.max(0, hd.getBoundingClientRect().bottom) + 'px');
    m.textContent = text; m.className = 'on ' + (cls || ''); clearTimeout(hideT);
    if (ms) hideT = setTimeout(function () { m.className = ''; }, ms);
  }
  function now() { var d = new Date(), h = d.getHours(); return (h % 12 || 12) + ':' + ('0' + d.getMinutes()).slice(-2) + (h < 12 ? ' am' : ' pm'); }
  function finish(good, why) {
    if (state !== 'busy') return;
    if (good && zfail) { good = false; why = 'Tracker reloaded, but the Zoho pull failed: ' + zfail; }
    clearTimeout(timer); clearTimeout(slow); clearTimeout(none); expect = 0; run++;
    set(good ? 'ok' : 'bad');
    msg(good ? '✓ Updated at ' + now() : why || 'Could not update — tap Sync again', good ? 'ok' : 'bad', good ? 2800 : 8000);
    clearTimeout(back); back = setTimeout(function () { set('idle'); }, good ? 2200 : 8000);
  }
  function limit(ms) { clearTimeout(timer); timer = setTimeout(function () { finish(false, 'Taking too long — check internet, then tap Sync again'); }, ms); }
  function owner() { var w = window; return !!(w.D && w.D.owner && w.TOK && w.google && w.google.script && w.google.script.run && typeof w.load === 'function'); }
  function begin() {
    clearTimeout(back); clearTimeout(none); zfail = ''; set('busy');
    try { if (navigator.vibrate) navigator.vibrate(25); } catch (e) {}
    return ++run;
  }
  // the page is about to ask for its data: watch that request
  function watch() {
    expect = Date.now() + 3000; limit(60000);
    // if nothing was actually requested, do not leave the button spinning
    none = setTimeout(function () { if (expect && state === 'busy') finish(false); }, 3200);
  }
  // owner: first pull from Zoho (what the old "Sync now" did), then reload the tracker
  function zoho() {
    var mine = begin(); msg('Pulling latest from Zoho… this can take a minute'); limit(360000);
    slow = setTimeout(function () { if (mine === run) msg('Still pulling from Zoho… please keep this page open'); }, 25000);
    function then(err) {
      if (mine !== run) return;
      clearTimeout(slow);
      if (/sign in again|not authorised/i.test(err)) return finish(false, 'Sign-in expired — please sign in again');
      zfail = err; msg('Loading the latest data…'); watch(); window.load();
    }
    try {
      window.google.script.run.withSuccessHandler(function () { then(''); })
        .withFailureHandler(function (e) { then(String(e && e.message || 'no reply').replace(/^Network problem.*/i, 'network problem').slice(0, 90)); })
        .syncFromWeb(window.TOK);
    } catch (e) { then(String(e.message || e)); }
  }
  // runs before the button's own action
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest(SEL) : null; if (!b) return;
    if (state === 'busy') { e.stopPropagation(); e.preventDefault(); msg('Still syncing… please wait'); return; }
    if (b.closest && b.closest('#ps') && typeof window.psClose === 'function') window.psClose();
    if (owner()) { e.stopPropagation(); e.preventDefault(); zoho(); return; }
    begin(); msg('Syncing latest data… please wait'); watch();
  }, true);
  // watch the data request so we know when it really finished
  var real = window.fetch;
  if (real) window.fetch = function (input) {
    var url = String(input && input.url || input), p = real.apply(this, arguments);
    if (!expect || Date.now() > expect || url.indexOf('api=getData') < 0) return p;
    expect = 0;
    p.then(function (r) { return r.clone().text(); }).then(function (t) {
      var o = null; if (!/^\s*\{\s*"ok"\s*:\s*true/.test(t)) { try { o = JSON.parse(t); } catch (e) { o = { ok: false }; } }
      var good = !o || o.ok === true, out = !good && /sign in again|not authorised/i.test(String(o.error || ''));
      setTimeout(function () { finish(good, out ? 'Sign-in expired — please sign in again' : ''); }, 250);
    }).catch(function () { finish(false, 'No connection — tap Sync again'); });
    return p;
  };
  function init() { buttons().forEach(paint); window.dispatchEvent(new Event('resize')); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
