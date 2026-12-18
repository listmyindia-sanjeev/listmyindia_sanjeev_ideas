/* List My India™ — Founder Tracker add-on: 🗑 Delete on every post card in the Posts tab (v1, 18 Dec 2026)
 * Loaded after posts.js:  <script src="postdel.js?v=1"></script>. Talks to zzzPostDel.js (api=postDel). Does not change posts.js. */
(function () {
  if (window.__lmiPdel || typeof render !== 'function' || typeof LMI_API === 'undefined') return;
  window.__lmiPdel = 1;
  var css = document.createElement('style');
  css.textContent = '.pbtn.pdel{color:#C62828;border-color:#F3C1C1}.pbtn.pdel:hover{background:#FDE7E7}';
  document.head.appendChild(css);
  function rowOf(key) {
    var P = (typeof D !== 'undefined' && D && D.posts) || {}, k = key.charAt(0) === 'a' ? 'auto' : 'manual', r = +key.slice(1);
    var x = (P[k] || []).filter(function (o) { return o.r === r; })[0];
    return x ? { k: k, r: r, id: x.id, pf: x.pf, when: x.when, status: x.status || '' } : null;
  }
  function decorate() {
    if (typeof TAB === 'undefined' || TAB !== 'posts') return;
    Array.prototype.forEach.call(document.querySelectorAll('#view .pc[id^="pc_"]'), function (c) {
      if (c.querySelector('.pdel')) return;
      var key = c.id.slice(3), x = rowOf(key); if (!x) return;
      if (/^POSTING/i.test(x.status)) return;
      var rows = c.querySelectorAll('.pm > .b'), bar = rows.length > 1 ? rows[rows.length - 1] : null;
      if (!bar) { bar = document.createElement('div'); bar.className = 'b'; var pm = c.querySelector('.pm'); var cap = pm && pm.querySelector('.pcap'); if (!pm) return; pm.insertBefore(bar, cap || null); }
      var b = document.createElement('button'); b.className = 'pbtn pdel'; b.textContent = '🗑 Delete'; b.title = 'Delete this post from the schedule';
      b.onclick = function () { pstDel(key, b); };
      bar.appendChild(b);
    });
  }
  window.pstDel = function (key, btn) {
    var x = rowOf(key); if (!x) { ldToast('Post not found — tap ↻ Refresh', 1); return; }
    var what = (x.k === 'auto' ? 'automatic' : 'manual') + ' post "' + x.id + '" (' + x.pf + ', ' + x.when + ')';
    if (!confirm('Delete this ' + what + '?\n\nIt is removed from the LMI Post Schedule sheet' + (x.k === 'auto' && !/^POSTED/i.test(x.status) ? ' and will NOT be posted.' : '. Posts already published stay on the platform.'))) return;
    if (btn) { btn.disabled = true; btn.textContent = 'Deleting…'; }
    fetch(LMI_API + '?api=postDel&tok=' + encodeURIComponent(TOK) + '&d=' + encodeURIComponent(JSON.stringify({ k: x.k, r: x.r, id: x.id })), { credentials: 'omit', redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .then(function (o) { if (!o.ok) throw new Error(o.error); D.posts = JSON.parse(o.r).posts; render(); ldToast('Deleted ✓'); })
      .catch(function (e) { if (btn) { btn.disabled = false; btn.textContent = '🗑 Delete'; } ldToast(String(e && e.message || 'Network problem — please try again'), 1); });
  };
  var _render = render;
  render = function () { var r = _render.apply(this, arguments); try { decorate(); } catch (e) {} return r; };
  if (typeof MutationObserver !== 'undefined') {
    var v = document.getElementById('view');
    if (v) new MutationObserver(function () { try { decorate(); } catch (e) {} }).observe(v, { childList: true, subtree: true });
  }
  setTimeout(decorate, 300);
})();
