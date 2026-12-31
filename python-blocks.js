/* Joined-up blocks for the coffee clicker. Each block is one drawn shape with a notch on top and a tab
   underneath, so neighbours lock together with no gap. A question or a repeat is a single clamp that wraps
   round whatever is inside it. Rows are kept between redraws, so anything that moves can slide there. */
(function () {
  'use strict';
  var R = 7, NX = 16, NW = 26, SP = 18, FT = 20, NS = 'http://www.w3.org/2000/svg', still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DOWN = 'q2.5 0 4 2l2 2.6q1.5 1.9 4 1.9h6q2.5 0 4-1.9l2-2.6q1.5-2 4-2', BACK = 'q-2.5 0-4 2l-2 2.6q-1.5 1.9-4 1.9h-6q-2.5 0-4-1.9l-2-2.6q-1.5-2-4-2';
  /* corners are square where two blocks meet on the left, so the join is solid */
  function head(w, n, tl) { return (tl ? 'M0 ' + R + 'Q0 0 ' + R + ' 0' : 'M0 0') + (n ? 'H' + NX + DOWN : '') + 'H' + (w - R) + 'Q' + w + ' 0 ' + w + ' ' + R; }
  function foot(w, y, b, bl) { return 'V' + (y - R) + 'Q' + w + ' ' + y + ' ' + (w - R) + ' ' + y + (b ? 'H' + (NX + NW) + BACK : '') + (bl ? 'H' + R + 'Q0 ' + y + ' 0 ' + (y - R) : 'H0') + 'Z'; }
  function plain(w, h, n, b, tl, bl) { return head(w, n, tl) + foot(w, h, b, bl); }
  function clamp(w, h, H, n, b, tl, bl) { var y = h + H; return head(w, n, tl) + 'V' + (h - R) + 'Q' + w + ' ' + h + ' ' + (w - R) + ' ' + h + 'H' + (SP + NX + NW) + BACK + 'H' + (SP + R) + 'Q' + SP + ' ' + h + ' ' + SP + ' ' + (h + R) + 'V' + (y - R) + 'Q' + SP + ' ' + y + ' ' + (SP + R) + ' ' + y + 'H' + (SP + NX) + DOWN + 'H' + (w - R) + 'Q' + w + ' ' + y + ' ' + w + ' ' + (y + R) + foot(w, y + FT, b, bl); }
  function mk(t, c) { var e = document.createElement(t); if (c) e.className = c; return e; }
  function art() { var s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('class', 'art'); s.setAttribute('aria-hidden', 'true'); s.appendChild(p); return s; }
  function com(v) { return String(v).replace(/\B(?=(\d{3})+$)/g, ','); }

  /* one block: the shape goes behind the words. parts are strings, '|' for a new line, or {v: which value, u: unit} */
  function block(g, parts, vals) {
    var b = mk('div', 'bl ' + g), s = art(), x = mk('span', 'txt'); b.appendChild(s); b.appendChild(x); b.path = s.firstChild; b.boxes = [];
    parts.forEach(function (o) { if (o === '|') { x.appendChild(mk('br')); return; } if (typeof o === 'string') { x.appendChild(document.createTextNode(o)); return; } if (vals[o.v] === undefined) return; var v = mk('span', 'v'); v.of = o; v.textContent = show(o, vals[o.v]); b.boxes.push(v); x.appendChild(v); });
    return b;
  }
  function show(o, v) { return /^\d+$/.test(v) ? (o.u || '') + com(v) : v; }
  function fitTray(b, isC) { if (!b.offsetWidth) return; var w = b.offsetWidth, h = b.offsetHeight; b.path.setAttribute('d', isC ? clamp(w, h, 14, true, true, true, true) : plain(w, h, true, true, true, true)); }

  var rows = [], O = null, box = null, raf = 0, t0 = 0;
  function key(l) { var q = O.say(l.trim()); return (q ? q.p.filter(function (x) { return typeof x === 'string'; }).join('') : '') + '|' + Math.floor(/^ */.exec(l)[0].length / 4) + '|' + l.trim().replace(/"[^"]*"|\b\d+\b/g, '#'); }
  function values(l, n) { var T = O.tokens(l, n), ks = [], vs = []; T.forEach(function (t, k) { if (t.t === 'num' || t.t === 'str') { ks.push(k); vs.push(t.v); } }); return { T: T, k: ks, v: vs }; }

  function build(l, n) {
    var r = { key: key(l), lv: Math.floor(/^ */.exec(l)[0].length / 4), C: /:\s*$/.test(l), dy: 0, d0: 0, H: 0, H0: 0, H1: 0 }, q = O.say(l.trim()) || { g: 'own', p: ['Your own line'] }, val = values(l, n);
    r.forever = /^while\s+True\s*:/.test(l.trim()); r.el = mk('div', 'ln'); var c = mk('div', 'cell'), py = mk('div', 'py'); r.bl = block(q.g, q.p, val.v); r.sm = mk('span', 'small'); r.bl.appendChild(r.sm); r.no = mk('span', 'no'); r.tx = mk('span', 'tx'); c.style.paddingLeft = r.lv * SP + 'px'; r.tx.style.paddingLeft = r.lv * 2 + 2 + 'ch';
    c.appendChild(r.bl); py.appendChild(r.no); py.appendChild(r.tx); r.el.appendChild(c); r.el.appendChild(py); r.el.onclick = function () { O.pick(r.n); }; r.el.addEventListener('animationend', function () { r.el.classList.remove('in'); });
    r.bl.boxes.forEach(function (v) { v.onclick = function (e) { e.stopPropagation(); O.tap(r.n, r.val.k[v.of.v], r.val.T[r.val.k[v.of.v]]); }; });
    if (r.C) { r.foot = mk('div', 'ln foot'); r.slot = mk('div', 'ln slot'); var sc = mk('div', 'cell'), g = mk('div', 'bl gap'), a = art(), t = mk('span', 'txt'); t.textContent = 'If yes, do what?'; g.appendChild(a); g.appendChild(t); g.path = a.firstChild; r.gap = g; sc.style.paddingLeft = (r.lv + 1) * SP + 'px'; sc.appendChild(g); r.slot.appendChild(sc); }
    return r;
  }
  function update(r, l, n) {
    r.n = n; r.el.dataset.n = n; r.no.textContent = n + 1; r.val = values(l, n); if (r.tx.textContent !== l.trim()) r.tx.textContent = r.sm.textContent = l.trim();
    r.bl.boxes.forEach(function (v) { var s = show(v.of, r.val.v[v.of.v]); if (v.textContent !== s) v.textContent = s; v.classList.toggle('on', !!O.sel && O.sel.n === n && O.sel.k === r.val.k[v.of.v]); });
    r.el.classList.toggle('sel', !!O.sel && O.sel.n === n && O.sel.k === undefined); r.el.classList.toggle('err', O.err === n);
  }
  function render(o) {
    O = o; box = o.box; var L = [], old = rows, i = 0, j = 0, a, b; o.lines.forEach(function (l, n) { if (l.trim()) L.push({ l: l, n: n, k: key(l) }); });
    if (box.firstChild && old.length && old[0].el.parentNode !== box) old = [];
    old.forEach(function (r) { r.was = r.el.offsetTop + r.dy; }); while (i < old.length && i < L.length && old[i].key === L[i].k) i++; while (j < old.length - i && j < L.length - i && old[old.length - 1 - j].key === L[L.length - 1 - j].k) j++;
    rows = L.map(function (x, z) { var r = z < i ? old[z] : z >= L.length - j ? old[old.length - (L.length - z)] : null; if (!r) { r = build(x.l, x.n); r.fresh = true; } update(r, x.l, x.n); return r; });
    /* put the rows, the gaps still to fill and the closing feet in order */
    var list = [], open = []; function shut(lv) { while (open.length && open[open.length - 1].lv >= lv) list.push(open.pop().foot); }
    rows.forEach(function (r, z) { r.top = !z || rows[z - 1].lv < r.lv; r.end = true; for (var y = z + 1; y < rows.length; y++) { if (rows[y].lv > r.lv) continue; r.end = rows[y].lv < r.lv; break; } shut(r.lv); list.push(r.el); if (r.C) { open.push(r); if (!rows[z + 1] || rows[z + 1].lv <= r.lv) list.push(r.slot); } }); shut(0);
    list.forEach(function (e) { e.keep = true; }); [].slice.call(box.children).forEach(function (e) { if (!e.keep) e.remove(); }); list.forEach(function (e) { e.keep = false; });   // take old ones out first, so nothing that stays is ever re-inserted
    var ref = box.firstChild; list.forEach(function (e) { if (ref === e) ref = ref.nextSibling; else box.insertBefore(e, ref); }); while (ref) { a = ref.nextSibling; ref.remove(); ref = a; }
    measure(); var go = false; rows.forEach(function (r) { r.d0 = r.fresh || r.was === undefined ? 0 : r.was - r.el.offsetTop; r.H0 = r.fresh ? r.H1 : r.H; if (Math.abs(r.d0) > .5 || Math.abs(r.H0 - r.H1) > .5) go = true; if (r.fresh && old.length) r.el.classList.add('in'); r.fresh = false; });
    if (go && !still && old.length) { t0 = performance.now(); if (!raf) raf = requestAnimationFrame(step); paint(1); } else { t0 = 0; paint(0); }
  }
  function measure() { rows.forEach(function (r) { r.w = r.bl.offsetWidth; r.h = r.bl.offsetHeight; if (r.C) { r.H1 = r.foot.offsetTop - r.el.offsetTop - r.el.offsetHeight; if (r.slot.parentNode) r.gap.path.setAttribute('d', plain(r.gap.offsetWidth, r.gap.offsetHeight, true, true, true, true)); } }); }
  function paint(k) {                                            // k is how much of the move is left
    rows.forEach(function (r, i) { r.dy = r.d0 * k; r.H = r.H1 + (r.H0 - r.H1) * k; r.el.style.transform = r.dy ? 'translateY(' + r.dy.toFixed(2) + 'px)' : ''; r.bl.path.setAttribute('d', r.C ? clamp(r.w, r.h, r.H, i > 0, !r.forever, r.top, r.end) : plain(r.w, r.h, i > 0, true, r.top, r.end)); });
  }
  function step(t) { raf = 0; var p = Math.min(1, (t - t0) / 300), k = Math.pow(1 - p, 4); paint(p < 1 ? k : 0); if (p < 1) raf = requestAnimationFrame(step); }
  /* the list above or below changed size and the code jumped by d: start from where it was and glide */
  function glide(d) { if (still || Math.abs(d) < 1 || !rows.length) return; rows.forEach(function (r) { r.d0 = r.dy + d; r.H0 = r.H; }); t0 = performance.now(); paint(1); if (!raf) raf = requestAnimationFrame(step); }
  window.addEventListener('resize', function () { if (rows.length && rows[0].el.offsetParent) { measure(); rows.forEach(function (r) { r.d0 = 0; r.H0 = r.H1; }); paint(0); } });

  /* ---------- pressing: every control goes down the moment it is touched, and stays down long enough to see ---------- */
  var held = null, at = 0; function up() { if (!held) return; var h = held; held = null; setTimeout(function () { h.classList.remove('down'); }, Math.max(0, 100 - (performance.now() - at))); }
  document.addEventListener('pointerdown', function (e) { var t = e.target.closest && e.target.closest('button,.v'); if (!t || t.disabled) return; up(); held = t; at = performance.now(); t.classList.add('down'); }, true);
  document.addEventListener('pointermove', function (e) { if (!held) return; var b = held.getBoundingClientRect(); if (e.clientX < b.left - 24 || e.clientX > b.right + 24 || e.clientY < b.top - 24 || e.clientY > b.bottom + 24) up(); }, true);
  ['pointerup', 'pointercancel', 'blur'].forEach(function (k) { window.addEventListener(k, up, true); });

  window.PY_BLOCKS = { glide: glide, y: function () { return rows.length && rows[0].el.offsetParent ? rows[0].el.getBoundingClientRect().top - rows[0].dy : null; }, render: render, block: block, fitTray: fitTray, still: still, redraw: function () { if (rows.length && rows[0].el.offsetParent) { measure(); paint(0); } }, row: function (n) { return rows.filter(function (r) { return r.n === n; })[0]; } };
})();
