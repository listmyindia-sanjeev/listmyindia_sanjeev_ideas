/* List My India™ — Founder Tracker add-on: call + WhatsApp on the Leads tab (v2, 30 Nov 2026)
 * Loaded by one line before </body> in mytracker/dash.html:  <script src="leadwa.js?v=2"></script>
 * Each lead: number · 📞 call icon · WhatsApp icon (prefilled IITF 2026 message) · ✎ to add / edit Mobile and WhatsApp no.
 * Data = D.leadsWa (LeadsWa.gs → Leads tab P/R/S/U/V). Saves via ?api=leadWaSave. Message text = Lead_Message tab.
 */
(function () {
  if (typeof ldDraw !== 'function' || typeof ldEdit !== 'function') return;
  var WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.41Z"/></svg>';
  var PH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>';
  var css = document.createElement('style');
  css.textContent = '.lwa{display:inline-flex;align-items:center;gap:8px;white-space:nowrap;font-size:12.5px}.lwa .n{color:var(--ink);font-weight:600}' +
    '.lwa a.i{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;flex:none;transition:transform .12s}.lwa a.i:hover{transform:scale(1.08)}.lwa a.i svg{width:17px;height:17px;fill:#fff}' +
    '.lwa a.c{background:var(--blue)}.lwa a.w{background:#25D366}.lwa .e{border:1px solid var(--line);background:#fff;border-radius:15px;height:30px;padding:0 10px;font:600 12px Poppins,system-ui,sans-serif;color:var(--blue);cursor:pointer}' +
    '.lwa .d{font-size:11px;color:var(--mute)}.ld .lwa{margin-top:8px;flex-wrap:wrap}.ld .lwa a.i{width:36px;height:36px}.ld .lwa a.i svg{width:20px;height:20px}' +
    '.lwah{margin:0 0 12px;padding:12px;border:1px solid var(--line);border-radius:12px;background:#F6FFF9}.lwah .row{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '.lwah label{display:flex;flex-direction:column;gap:4px;min-width:0}.lwah label span{font-size:11.5px;font-weight:600;color:var(--mute);text-transform:uppercase;letter-spacing:.03em}' +
    '.lwah input{width:100%;box-sizing:border-box;min-width:0;border:1px solid var(--line);border-radius:10px;padding:10px;font:14px Poppins,system-ui,sans-serif}.lwah .act{display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap}' +
    '.lwah details{margin-top:10px}.lwah summary{cursor:pointer;font-size:12px;color:var(--mute)}.lwah pre{white-space:pre-wrap;font:12.5px/1.5 Poppins,system-ui,sans-serif;margin:6px 0 0;max-height:240px;overflow:auto}';
  document.head.appendChild(css);
  function W(row) { var x = (D && D.leadsWa) || {}; return x[row] || null; }
  function tel(n) { return 'tel:+91' + String(n).slice(-10); }
  function wa(w) { return 'https://wa.me/91' + String(w.w || w.m).slice(-10) + '?text=' + encodeURIComponent(w.msg); }
  function icons(w) {
    var h = '';
    if (w.m) h += '<a class="i c" href="' + tel(w.m) + '" title="Call ' + esc(w.m) + '" aria-label="Call">' + PH + '</a>';
    if ((w.w || w.m) && w.msg && !w.dup) h += '<a class="i w" href="' + esc(wa(w)) + '" target="_blank" rel="noopener" title="WhatsApp ' + esc(w.w || w.m) + ' — IITF 2026 message" aria-label="WhatsApp">' + WA + '</a>';
    else if (w.dup) h += '<span class="d">' + esc(w.dup) + '</span>';
    return h;
  }
  function chip(row) {
    var w = W(row) || { m: '', w: '', msg: '' };
    return '<span class="lwa" onclick="event.stopPropagation()">' + (w.m ? '<span class="n">' + esc(w.m) + '</span>' : '') +
      (w.w && w.w !== w.m ? '<span class="d">WA ' + esc(w.w) + '</span>' : '') + icons(w) +
      '<button class="e" onclick="ldEdit(' + row + ')" title="Add / edit mobile and WhatsApp number">' + (w.m || w.w ? '✎' : '＋ Add number') + '</button></span>';
  }
  window.lwaChip = chip;
  var _draw = ldDraw;
  ldDraw = function () {
    _draw.apply(this, arguments);
    var el = document.getElementById('ldlist'); if (!el || !D.leadsWa) return;
    if (el.querySelector('table')) {
      var hr = el.querySelector('thead tr'); if (hr && !hr.querySelector('.lwh')) { var th = document.createElement('th'); th.className = 'lwh'; th.textContent = 'Call · WhatsApp'; hr.insertBefore(th, hr.children[2]); }
      [].forEach.call(el.querySelectorAll('tbody tr'), function (tr) {
        var a = tr.querySelector('a[onclick^="ldEdit("]'), row = a ? +a.getAttribute('onclick').replace(/\D/g, '') : 0;
        var td = document.createElement('td'); td.innerHTML = row ? chip(row) : ''; tr.insertBefore(td, tr.children[2]); });
    } else {
      [].forEach.call(el.querySelectorAll('.ld'), function (c) {
        var row = +String(c.getAttribute('onclick') || '').replace(/\D/g, ''); if (!row) return;
        var d = document.createElement('div'); d.innerHTML = chip(row); c.insertBefore(d.firstChild, c.querySelector('.ldf')); });
    }
  };
  var _edit = ldEdit;
  ldEdit = function (row) {
    _edit.apply(this, arguments);
    var f = document.querySelector('#le .lform'); if (!f || !row || !D.leadsWa) return;
    var w = W(row) || { m: '', w: '', msg: '' }, b = document.createElement('div'); b.className = 'lwah'; b.id = 'lwah';
    b.innerHTML = '<div class="row"><label><span>Mobile (calls)</span><input id="lw_m" inputmode="tel" placeholder="10-digit mobile" value="' + esc(w.m) + '"></label>' +
      '<label><span>WhatsApp no. (if different)</span><input id="lw_w" inputmode="tel" placeholder="same as mobile" value="' + esc(w.w) + '"></label></div>' +
      '<div class="act"><button class="ldadd" id="lw_s" onclick="lwSave(' + row + ')">Save numbers</button><span class="lwa" id="lw_i">' + icons(w) + '</span></div>' +
      (w.msg ? '<details><summary>Preview WhatsApp message (' + esc(w.t || 'general') + ')</summary><pre>' + esc(w.msg) + '</pre></details>' : '');
    f.parentNode.insertBefore(b, f);
  };
  window.lwSave = function (row) {
    var m = document.getElementById('lw_m').value, w = document.getElementById('lw_w').value, b = document.getElementById('lw_s');
    var ok = function (x) { x = String(x).replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, ''); return !x || /^[6-9]\d{9}$/.test(x); };
    if (!ok(m) || !ok(w)) { ldToast('Please enter a 10-digit mobile number', 1); return; }
    b.disabled = true; b.textContent = 'Saving…';
    fetch(LMI_API + '?api=leadWaSave&tok=' + encodeURIComponent(TOK) + '&d=' + encodeURIComponent(JSON.stringify({ r: row, m: m, w: w })), { credentials: 'omit', redirect: 'follow' })
      .then(function (r) { return r.json(); }).then(function (o) {
        if (!o.ok) throw new Error(o.error);
        D.leadsWa = JSON.parse(o.r).leadsWa; b.disabled = false; b.textContent = 'Save numbers';
        var x = W(row) || {}; document.getElementById('lw_i').innerHTML = icons(x); ldDraw(); ldToast('Numbers saved ✓');
      }).catch(function (e) { b.disabled = false; b.textContent = 'Save numbers'; ldToast(String(e && e.message || 'Network problem — please try again'), 1); });
  };
  if (typeof TAB !== 'undefined' && TAB === 'leads' && D) { try { ldDraw(); } catch (e) {} }
})();
