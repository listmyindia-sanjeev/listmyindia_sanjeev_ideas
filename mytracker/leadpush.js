/* List My India™ — Founder Tracker add-on: instant lead contacts (v1, 12 Dec 2026)
 * Loaded by one line before </body> in mytracker/dash.html:  <script src="leadpush.js?v=1"></script>
 * After a lead, number or role save succeeds, quietly asks the tracker (?api=lcPush) to add the contact to Google Contacts now.
 * Runs in the background: it never delays or blocks a save. No key is stored in this file. */
(function () {
  if (window.lmiLeadPush) return; window.lmiLeadPush = 1;
  var real = window.fetch, timer = 0;
  function push() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      try { if (typeof LMI_API === 'undefined' || typeof TOK === 'undefined' || !TOK) return;
        real.call(window, LMI_API + '?api=lcPush&tok=' + encodeURIComponent(TOK), { credentials: 'omit', redirect: 'follow' }).catch(function () {}); } catch (e) {}
    }, 1500);
  }
  window.fetch = function (u) {
    var p = real.apply(this, arguments);
    try {
      var s = typeof u === 'string' ? u : (u && u.url) || '';
      if (typeof LMI_API !== 'undefined' && s.indexOf(LMI_API) === 0 && /[?&]api=(leadSave|leadWaSave|leadRoleSave)(&|$)/.test(s))
        p.then(function (r) { return r.clone().json(); }).then(function (j) { if (j && j.ok) push(); }).catch(function () {});
    } catch (e) {}
    return p;
  };
})();
