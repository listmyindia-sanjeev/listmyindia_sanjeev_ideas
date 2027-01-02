/* List My India™ — Founder Tracker add-on: GROUPED MENU (v1, 22 Dec 2026)
 * Loaded LAST before </body> in mytracker/dash.html:  <script src="navgroups.js?v=1"></script>
 * Desktop: top row = groups, second row = the pages in the open group.  Phone: "More" sheet is split into the same groups.
 * Pages added later that are not in G below appear under "Other". Remove the script tag to go back to the old menu.
 */
(function () {
  if (typeof TABS === 'undefined' || typeof buildShell !== 'function') return;
  var G = [
    ['home', 'Home', ['overview']],
    ['fin', 'Finance', ['pnl', 'cash', 'plan', 'cto']],
    ['acc', 'Accounts & Tax', ['gst', 'pay', 'exp', 'recon', 'nbopen']],
    ['sales', 'Sales & Customers', ['leads', 'cal', 'paid', 'fr', 'users', 'rates', 'iitf', 'wacamp', 'countdown']],
    ['mkt', 'Marketing', ['funnel', 'posts', 'meta', 'social', 'newlist']],
    ['ops', 'Operations & IT', ['it']]
  ];
  function has(id) { return TABS.some(function (t) { return t[0] === id; }); }
  function name(id) { var x = TABS.filter(function (t) { return t[0] === id; })[0]; return x ? x[1] : id; }
  function groups() {
    var used = {}, out = G.map(function (g) { var ids = g[2].filter(has); ids.forEach(function (i) { used[i] = 1; }); return [g[0], g[1], ids]; });
    var rest = TABS.map(function (t) { return t[0]; }).filter(function (i) { return !used[i]; });
    if (rest.length) out.push(['other', 'Other', rest]);
    return out.filter(function (g) { return g[2].length; });
  }
  function groupOf(id) { var g = groups().filter(function (x) { return x[2].indexOf(id) >= 0; })[0]; return g || groups()[0]; }

  var css = document.createElement('style');
  css.textContent =
    'nav#tabs.ng{flex-direction:column;align-items:stretch;gap:6px}' +
    'nav#tabs .ngr{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none}' +
    'nav#tabs .ngr.g button{font-weight:600;color:var(--ink)}nav#tabs .ngr.g button.on{background:var(--navy,#05132D);color:#fff}' +
    'nav#tabs .ngr.s{padding-top:6px;border-top:1px dashed var(--line)}nav#tabs .ngr.s:empty{display:none}' +
    '#msB .ngh{width:100%;grid-column:1/-1;font:700 12px Poppins,system-ui,sans-serif;color:var(--navy,#05132D);margin:10px 2px 2px;text-transform:none}';
  document.head.appendChild(css);

  function btn(label, on, fn) { var b = document.createElement('button'); b.textContent = label; b.className = on ? 'on' : ''; b.onclick = fn; return b; }
  var _build = buildShell;
  buildShell = function () {
    _build.apply(this, arguments);
    var n = document.getElementById('tabs'); if (!n) return;
    var cur = groupOf(TAB), gs = groups();
    n.innerHTML = ''; n.classList.add('ng');
    var r1 = document.createElement('div'), r2 = document.createElement('div');
    r1.className = 'ngr g'; r2.className = 'ngr s';
    gs.forEach(function (g) {
      r1.appendChild(btn(g[1], g[0] === cur[0], function () { go(g[2].indexOf(TAB) >= 0 ? TAB : g[2][0]); }));
    });
    if (cur[2].length > 1) cur[2].forEach(function (id) { r2.appendChild(btn(name(id), id === TAB, function () { go(id); })); });
    n.appendChild(r1); n.appendChild(r2);
    if (typeof setHd === 'function') setTimeout(setHd, 0);
  };

  if (typeof msOpen === 'function' && typeof BMAIN !== 'undefined') {
    msOpen = function () {
      var main = function (id) { return BMAIN.some(function (x) { return x[0] === id; }); };
      document.getElementById('msB').innerHTML = groups().map(function (g) {
        var ids = g[2].filter(function (id) { return !main(id); }); if (!ids.length) return '';
        return '<div class="ngh">' + esc(g[1]) + '</div>' + ids.map(function (id) {
          return '<button class="' + (id === TAB ? 'on' : '') + '" onclick="go(\'' + id + '\')">' + (typeof ico === 'function' ? ico(id) : '') + esc(name(id)) + '</button>';
        }).join('');
      }).join('');
      document.getElementById('ms').classList.add('on'); sheetOn();
    };
  }
  if (typeof D !== 'undefined' && D) { try { buildShell(); } catch (e) {} }
})();
