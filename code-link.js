/* Loaded before the coding tool. When an iPad has come from Mr White's QR code, this asks for a number, gets that child's work from his laptop, and sends it back as they build.
   There are no names. Without the QR code the tool works as it always has, and keeps work on the iPad. */
(function () {
  'use strict';
  var N = window.SAVENET, q = new URLSearchParams(location.search), unit = q.get('u'), SS = 'ce-link', L = null, P = null, line = null, up = false;
  function get() { try { return JSON.parse(sessionStorage.getItem(SS)); } catch (e) { return null; } } function put() { try { sessionStorage.setItem(SS, JSON.stringify(L)); } catch (e) {} }
  /* the iPad's own number, so scanning again on the same one isn't taken for somebody else */
  function device() { var d = ''; try { d = localStorage.getItem('hb:dev') || ''; } catch (e) {} if (!/^[A-Za-z0-9]{12}$/.test(d)) { d = N ? N.rand(9).replace(/[^A-Za-z0-9]/g, 'x') : ''; try { localStorage.setItem('hb:dev', d); } catch (e) {} } return d; }
  /* Mr White looking at somebody's work from his saves page */
  if (q.get('v') === '1') { window.CE_LINK = { pk: 'ce:view:', changed: function () {}, hold: false }; return; }
  var h = /[#&]k=([\w-]{16,40})/.exec(location.hash); L = get(); if (L && Date.now() - L.at > 108e5) L = null;
  if (h && (!L || L.k !== h[1])) L = { k: h[1], n: 0, dev: device(), at: Date.now() };
  if (!L || !N || !N.able || ['scene', 'game'].indexOf(unit) < 0) return;
  L.at = Date.now(); put();
  /* each number on each class's key has its own space on the iPad, so children who share one can't get each other's work */
  function space(n) { return 'ce:' + L.k.slice(0, 8) + ':' + n + ':'; }
  var pk = L.n ? space(L.n) : 'ce:none:', META = function (n) { return 'cm:' + L.k.slice(0, 8) + ':' + n + ':' + unit; };
  function meta(n) { try { return JSON.parse(localStorage.getItem(META(n))) || {}; } catch (e) { return {}; } } function keep(n, m) { try { localStorage.setItem(META(n), JSON.stringify(m)); } catch (e) {} }
  function bundle(n) { var o = {}, p = space(n) + unit + ':'; try { Object.keys(localStorage).sort().forEach(function (k) { if (k.indexOf(p) === 0) o[k.slice(p.length)] = localStorage.getItem(k); }); } catch (e) {} return o; }
  function fill(n, data) {
    var p = space(n) + unit + ':'; try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(p) === 0) localStorage.removeItem(k); }); Object.keys(data || {}).forEach(function (k) { if (/^[\w]{1,24}$/.test(k) && typeof data[k] === 'string' && data[k].length < 90000) { JSON.parse(data[k]); localStorage.setItem(p + k, data[k]); } }); } catch (e) {}
  }
  /* other children's copies don't stay on a shared iPad for long */
  try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf('cm:') !== 0) return; var m = JSON.parse(localStorage.getItem(k)) || {}; if (Date.now() - (m.t || 0) < 12096e5) return; var b = k.slice(3).split(':'), p = 'ce:' + b[0] + ':' + b[1] + ':' + b[2] + ':'; localStorage.removeItem(k); Object.keys(localStorage).forEach(function (j) { if (j.indexOf(p) === 0) localStorage.removeItem(j); }); }); } catch (e) {}
  function send(o) { if (!P) return Promise.reject(); o.id = L.dev; return N.post(P, P.inbox, o); }
  function start(heard, state) { return N.pass(L.k).then(function (p) { P = p; line = N.listen([[p, p.dev(L.dev)], [p, p.all]], function (x, m) { heard(m); }, function (v) { up = v; state(v); }); }); }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }

  /* ---------- no number yet: pick one, then fetch the work ---------- */
  function pick() {
    var box = el('div', 'ln-pick'), got = null, n = 0, say = 0, giveUp = 0; document.body.appendChild(box);
    function nums() { n = 0; got = null; clearInterval(say); clearTimeout(giveUp); var h = '<div><h1>Tap your number</h1><div class="ln-g">'; for (var i = 1; i <= 32; i++) h += '<button type="button" data-n="' + i + '">' + i + '</button>'; box.innerHTML = h + '</div></div>'; }
    function ask(t, p, b) { box.innerHTML = '<div class="ln-m"><h1>' + t + '</h1>' + (p ? '<p>' + p + '</p>' : '') + '<div class="ln-b"></div></div>'; b.forEach(function (x) { var e = el('button', x[2] || '', x[0]); e.type = 'button'; e.onclick = x[1]; box.querySelector('.ln-b').appendChild(e); }); }
    function go() { L.n = n; put(); location.reload(); }
    /* work that never got to the laptop is newer, so it stays */
    function take() { var m = meta(n); if (!(m.dirty && m.t > (got.at || 0)) || !Object.keys(bundle(n)).length) { if (got.data) fill(n, got.data); m = { rev: got.rev || 0, t: Date.now() }; } else m.rev = got.rev || 0; m.seen = 1; keep(n, m); go(); }
    function chosen() {
      box.innerHTML = '<div class="ln-m"><h1>Getting your work</h1><i class="ln-s"></i></div>'; var tries = 0; function hi() { send({ t: 'hi', n: n, u: unit, pick: 1 }).catch(function () {}); } hi(); say = setInterval(function () { if (++tries < 4) hi(); }, 2500);
      giveUp = setTimeout(function () { clearInterval(say); if (got) return; ask('The laptop isn’t connected', 'You can start now. Your work will be sent when it is.', [['Start', function () { var m = meta(n); m.t = m.t || Date.now(); m.seen = 0; keep(n, m); go(); }, 'on'], ['Try again', chosen], ['Change number', nums]]); }, 11000);
    }
    box.addEventListener('click', function (e) { var b = e.target.closest('[data-n]'); if (b) { n = +b.dataset.n; chosen(); } });
    nums(); start(function (m) {
      if (m.t !== 'here' || m.n !== n || m.u !== unit || !n || got) return; got = m; clearInterval(say); clearTimeout(giveUp);
      if (m.busy) ask('Number ' + n + ' is open on another iPad', 'Is it your number?', [['Yes, it’s mine', take, 'on'], ['No, pick again', nums]]); else take();
    }, function () {});
  }

  /* ---------- a number's been picked: send changes as they happen ---------- */
  var since = 0, lastSent = '', q_ = 0, waiting = null, soon = 0, tag = null, offered = false;
  function show() { if (!tag) return; var m = meta(L.n), t = m.dirty ? (up && Date.now() - since < 9000 ? 'Saving' : 'Waiting to save') : 'Saved'; tag.lastChild.textContent = t; tag.classList.toggle('wait', !!m.dirty); }
  function changed() { clearTimeout(soon); soon = setTimeout(push, 1800 + Math.random() * 1800); var m = meta(L.n), now = JSON.stringify(bundle(L.n)); if (now === lastSent) return; if (!m.dirty) { since = Date.now(); m.dirty = 1; m.t = Date.now(); keep(L.n, m); show(); } else { m.t = Date.now(); keep(L.n, m); } }
  function push() {
    var m = meta(L.n), d = bundle(L.n), t = JSON.stringify(d); if (!m.dirty && t === lastSent || !m.seen) return; if (t === lastSent) { m.dirty = 0; keep(L.n, m); show(); return; }
    waiting = { q: ++q_, t: t }; send({ t: 'save', n: L.n, u: unit, q: q_, rev: m.rev || 0, wipe: m.wipe || 0, data: d }).catch(function () {});
  }
  function heard(m) {
    var k = meta(L.n); if (m.t === 'up') { setTimeout(function () { hello(); if (k.seen) push(); }, Math.random() * 3000); return; }
    if (m.t === 'got' && waiting && m.q === waiting.q) { lastSent = waiting.t; waiting = null; k.rev = m.rev; k.wipe = 0; if (JSON.stringify(bundle(L.n)) === lastSent) k.dirty = 0; k.seen = 1; keep(L.n, k); show(); return; }
    /* they started without the laptop, and now it's here with older work of theirs on it */
    if (m.t === 'here' && m.n === L.n && m.u === unit && !k.seen && !offered) {
      k.rev = m.rev || 0; if (!m.data || !Object.keys(m.data).length) { k.seen = 1; k.dirty = 1; keep(L.n, k); push(); return; }
      offered = true; var box = el('div', 'ln-pick', '<div class="ln-m"><h1>Your work from last time is here</h1><p>Do you want to open it, or keep what you’ve made today?</p><div class="ln-b"><button type="button" class="on">Open it</button><button type="button">Keep today’s</button></div></div>'), b = box.querySelectorAll('button'); document.body.appendChild(box);
      b[0].onclick = function () { off = true; fill(L.n, m.data); keep(L.n, { rev: m.rev, t: Date.now(), seen: 1 }); location.reload(); }; b[1].onclick = function () { box.remove(); k = meta(L.n); k.seen = 1; k.dirty = 1; k.rev = m.rev; keep(L.n, k); push(); };
    }
  }
  var off = false; function hello() { send({ t: 'hi', n: L.n, u: unit }).catch(function () {}); }
  function run() {
    var top = document.querySelector('.ce-top'), m = meta(L.n); tag = el('button', 'ln-tag', '<b>Number ' + L.n + '</b><span></span>'); tag.type = 'button'; top.insertBefore(tag, document.querySelector('.ce-new')); if (!m.dirty) lastSent = JSON.stringify(bundle(L.n)); show();
    tag.onclick = function () { var box = el('div', 'ln-pick', '<div class="ln-m"><h1>Change number?</h1><p>' + (meta(L.n).dirty ? 'This work hasn’t been sent yet. It’ll stay on this iPad.' : 'Your work’s been saved.') + '</p><div class="ln-b"><button type="button" class="on">Stay here</button><button type="button">Change number</button></div></div>'), b = box.querySelectorAll('button'); document.body.appendChild(box); b[0].onclick = function () { box.remove(); }; b[1].onclick = function () { send({ t: 'bye', n: L.n, u: unit }).catch(function () {}); setTimeout(function () { L.n = 0; put(); location.reload(); }, 250); }; };
    start(heard, function (v) { show(); if (v) { hello(); push(); } });
    var c = 0; N.clock(5000, function () { c++; var k = meta(L.n); show(); if (c % 12 === 0) { L.at = Date.now(); put(); hello(); } else if (k.dirty && c % 2 === 0) { if (!k.seen) hello(); else push(); } });
    document.addEventListener('visibilitychange', function () { if (document.hidden) push(); });
  }
  window.CE_LINK = { pk: pk, hold: !L.n, changed: function () { if (!off) changed(); }, wipe: function () { var m = meta(L.n); m.dirty = 1; m.wipe = 1; m.t = Date.now(); keep(L.n, m); }, run: run, pick: pick };
})();
