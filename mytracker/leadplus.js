/* List My India™ — Founder Tracker add-on: Leads tab — Delete lead + stage-based WhatsApp (v1, 12 Dec 2026)
 * Loaded by one line before </body> in mytracker/dash.html, after lmimsg.js and wafix.js:  <script src="leadplus.js?v=1"></script>
 * 1) Lead form: "🗑 Delete lead" (asks first; a copy is kept in the Leads_Deleted tab of the Sheet). API ?api=leadDelete.
 * 2) The green WhatsApp icon on a lead now opens WhatsApp with the NEXT-STAGE message from the message writer
 *    (1 Introduction, Business listing offer, Voucher steps, Their profile, Other options, Check-in, Couldn't connect)
 *    instead of the old IITF message. Then "✍ Sent? Confirm" records it, exactly as before.
 *    If an earlier message is still unconfirmed, the icon opens the writer's "Did you send it?" screen first.
 *    The old IITF message stays on IITF Visitors cards and in the writer's own buttons.
 */
(function () {
  if (window.lmiLeadPlus) return; window.lmiLeadPlus = 1;
  var css = document.createElement('style');
  css.textContent = '#lddel{border:1.5px solid #C62828;background:#fff;color:#C62828;border-radius:10px;padding:8px 14px;font:600 13px Poppins,system-ui,sans-serif;cursor:pointer;min-height:40px;margin-right:auto}' +
    '#lddel:hover{background:#FDECEC}' +
    '#ldx{position:fixed;inset:0;z-index:2147483100;background:rgba(5,19,45,.55);display:flex;align-items:center;justify-content:center;padding:14px;font-family:Poppins,system-ui,sans-serif}' +
    '#ldx .bx{background:#fff;color:#0B1530;border-radius:16px;width:420px;max-width:100%;padding:18px 18px 16px;box-shadow:0 20px 60px rgba(0,0,0,.35)}' +
    '#ldx h3{margin:0 0 8px;font-size:16px;color:#B42318}#ldx p{margin:0 0 10px;font-size:13.5px;line-height:1.55;overflow-wrap:anywhere}#ldx .er{color:#B42318;font-size:12.5px;font-weight:600;margin:0 0 8px}#ldx .er:empty{display:none}' +
    '#ldx .ft{display:flex;gap:8px;flex-wrap:wrap}#ldx button{flex:1 1 120px;min-height:44px;border-radius:10px;border:1px solid #D5DCEA;background:#fff;color:#0B1530;font:600 13.5px Poppins,system-ui,sans-serif;cursor:pointer}#ldx button.dg{background:#C62828;border-color:#C62828;color:#fff}#ldx button:disabled{opacity:.6}';
  document.head.appendChild(css);
  function el(id) { return document.getElementById(id); }
  function say(m, bad) { try { ldToast(m, bad); } catch (e) {} }
  function leadRow(row) { return ((D.leads && D.leads.rows) || []).filter(function (r) { return r[0] === row; })[0]; }

  // ── 1) Delete lead
  function closeX() { var x = el('ldx'); if (x) x.remove(); }
  function ask(row) {
    var r = leadRow(row); if (!r) return say('Lead not found — tap ↻ Refresh and try again', 1);
    var name = String(ldv(r, 'Name') || '').trim(); closeX();
    var o = document.createElement('div'); o.id = 'ldx';
    o.innerHTML = '<div class="bx" role="dialog" aria-modal="true"><h3>Delete this lead?</h3><p><b></b><br>The lead disappears from the Leads tab and the calendar, together with its updates, roles and numbers. A copy is kept in the <b>Leads_Deleted</b> tab of the Sheet.</p><div class="er" id="ldx_e"></div><div class="ft"><button type="button" data-a="n">Keep it</button><button type="button" class="dg" data-a="y">Yes, delete</button></div></div>';
    o.querySelector('p b').textContent = name;
    document.body.appendChild(o);
    o.addEventListener('click', function (e) {
      e.stopPropagation(); if (e.target === o) return closeX();
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'n') return closeX();
      if (b.dataset.a !== 'y') return;
      b.disabled = true; b.textContent = 'Deleting…';
      fetch(LMI_API + '?api=leadDelete&tok=' + encodeURIComponent(TOK) + '&d=' + encodeURIComponent(JSON.stringify({ r: row, n: name })), { credentials: 'omit', redirect: 'follow' })
        .then(function (x) { return x.json(); }).then(function (j) {
          if (!j.ok) throw new Error(j.error);
          var d = JSON.parse(j.r); if (d.leads) D.leads = d.leads; if (d.leadUps) D.leadUps = d.leadUps; if (d.leadRoles) D.leadRoles = d.leadRoles; if (d.leadsWa) D.leadsWa = d.leadsWa;
          try { localStorage.removeItem('lmiMsgPendL' + row); } catch (e2) {}
          closeX(); try { ldClose(); } catch (e3) {} try { render(); } catch (e4) { try { ldDraw(); } catch (e5) {} }
          say('Lead deleted — a copy is in Leads_Deleted');
        }).catch(function (err) {
          b.disabled = false; b.textContent = 'Yes, delete'; var m = el('ldx_e'); if (m) m.textContent = 'Not deleted: ' + String((err && err.message) || 'network problem');
        });
    });
  }
  window.lmiLeadDelete = ask;
  if (typeof ldEdit === 'function') {
    var _edit = ldEdit;
    ldEdit = function (row) {
      _edit.apply(this, arguments);
      var r = +row || 0, bar = document.querySelector('#le .lact'); if (!r || !bar || el('lddel')) return;
      var b = document.createElement('button'); b.type = 'button'; b.id = 'lddel'; b.textContent = '🗑 Delete lead';
      b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); ask(r); };
      bar.insertBefore(b, bar.firstChild);
    };
  }

  // ── 2) Green WhatsApp icon = next-stage message
  function rowOf(a) {
    var box = a.closest('.lwa'), e = box && box.querySelector('button.e'), m = e && /ldEdit\((\d+)\)/.exec(e.getAttribute('onclick') || '');
    if (m) return +m[1];
    var s = el('lw_s'); m = s && /lwSave\((\d+)\)/.exec(s.getAttribute('onclick') || ''); return m ? +m[1] : 0;
  }
  // window-level capture runs before the page's own WhatsApp "copy & open" handler
  window.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('.lwa a.i.w') : null;
    if (!a || typeof window.lmiQuick !== 'function') return;
    var row = rowOf(a); if (!row) return;
    var q; try { q = window.lmiQuick(row); } catch (x) { return; }
    if (!q) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    if (q.pending || !q.go()) { if (window.lmiMsg) window.lmiMsg.lead(row); }   // earlier message not confirmed yet, or no number: open the writer
  }, true);
  function titles() {
    if (typeof window.lmiQuick !== 'function') return;
    [].forEach.call(document.querySelectorAll('.lwa a.i.w'), function (a) {
      var row = rowOf(a), q = null; try { q = row ? window.lmiQuick(row) : null; } catch (x) {}
      if (q) a.title = q.pending ? 'WhatsApp — confirm the last message first' : 'WhatsApp — ' + q.name;
    });
  }
  if (typeof ldDraw === 'function') { var _d = ldDraw; ldDraw = function () { _d.apply(this, arguments); titles(); }; }
  if (typeof ldEdit === 'function') { var _e2 = ldEdit; ldEdit = function () { _e2.apply(this, arguments); titles(); }; }
  if (typeof TAB !== 'undefined' && TAB === 'leads' && typeof D !== 'undefined' && D) { try { ldDraw(); } catch (e) {} }
})();
