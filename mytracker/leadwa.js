/* List My India™ — Founder Tracker add-on: mobile + prefilled WhatsApp (IITF'26 message) on the Leads tab (29 Nov 2026)
 * Loaded by one line before </body> in mytracker/dash.html:  <script src="leadwa.js?v=1"></script>
 * Data = D.leadsWa (LeadsWa.gs → Leads tab P/R/S/U). The message text lives in the Lead_Message tab of the Sheet.
 */
(function () {
  if (typeof ldDraw !== 'function' || typeof ldEdit !== 'function') return;
  var WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.41Z"/></svg>';
  var css = document.createElement('style');
  css.textContent = '.lwa{display:inline-flex;align-items:center;gap:8px;white-space:nowrap;font-size:12.5px}.lwa a.t{color:var(--blue);text-decoration:none;font-weight:600}' +
    '.lwa a.w{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;background:#25D366;flex:none;transition:transform .12s}.lwa a.w:hover{transform:scale(1.08)}.lwa a.w svg{width:18px;height:18px;fill:#fff}' +
    '.lwa .d{font-size:11px;color:var(--mute)}.ld .lwa{margin-top:6px}.lwah{margin:0 0 12px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:#F6FFF9}' +
    '.lwah .lwa{font-size:14px}.lwah details{margin-top:8px}.lwah summary{cursor:pointer;font-size:12px;color:var(--mute)}.lwah pre{white-space:pre-wrap;font:12.5px/1.5 Poppins,system-ui,sans-serif;margin:6px 0 0;max-height:260px;overflow:auto}';
  document.head.appendChild(css);
  function W(row) { var x = (D && D.leadsWa) || {}; return x[row] || null; }
  function link(w) { var d = w.m; if (d.length === 10) d = '91' + d; return 'https://wa.me/' + d + '?text=' + encodeURIComponent(w.msg); }
  function chip(row) {
    var w = W(row); if (!w || !w.m) return '';
    return '<span class="lwa" onclick="event.stopPropagation()"><a class="t" href="tel:+91' + esc(w.m.slice(-10)) + '">' + esc(w.m) + '</a>' +
      (w.dup ? '<span class="d">' + esc(w.dup) + '</span>' : (w.msg ? '<a class="w" href="' + esc(link(w)) + '" target="_blank" rel="noopener" title="WhatsApp: IITF 2026 message (' + esc(w.t || 'general') + ')">' + WA + '</a>' : '')) + '</span>';
  }
  window.lwaChip = chip;
  var _draw = ldDraw;
  ldDraw = function () {
    _draw.apply(this, arguments);
    var el = document.getElementById('ldlist'); if (!el || !D.leadsWa) return;
    if (el.querySelector('table')) {
      var hr = el.querySelector('thead tr'); if (hr && !hr.querySelector('.lwh')) { var th = document.createElement('th'); th.className = 'lwh'; th.textContent = 'Mobile · WhatsApp'; hr.insertBefore(th, hr.children[1]); }
      [].forEach.call(el.querySelectorAll('tbody tr'), function (tr) {
        var a = tr.querySelector('a[onclick^="ldEdit("]'), row = a ? +a.getAttribute('onclick').replace(/\D/g, '') : 0;
        var td = document.createElement('td'); td.innerHTML = row ? chip(row) : ''; tr.insertBefore(td, tr.children[1]); });
    } else {
      [].forEach.call(el.querySelectorAll('.ld'), function (c) {
        var row = +String(c.getAttribute('onclick') || '').replace(/\D/g, ''); var h = chip(row); if (!h) return;
        var d = document.createElement('div'); d.innerHTML = h; c.insertBefore(d.firstChild, c.querySelector('.ldf')); });
    }
  };
  var _edit = ldEdit;
  ldEdit = function (row) {
    _edit.apply(this, arguments);
    var w = row ? W(row) : null; if (!w || !w.m) return;
    var f = document.querySelector('#le .lform'); if (!f) return;
    var b = document.createElement('div'); b.className = 'lwah';
    b.innerHTML = chip(row) + (w.msg && !w.dup ? ' <span class="note">Tap the green icon to send the IITF 2026 message on WhatsApp</span><details><summary>Preview message (' + esc(w.t || 'general') + ')</summary><pre>' + esc(w.msg) + '</pre></details>' : '');
    f.parentNode.insertBefore(b, f);
  };
  if (typeof TAB !== 'undefined' && TAB === 'leads' && D) { try { ldDraw(); } catch (e) {} }
})();
