/* Everybody in "Build a coffee shop": what they can look like, the screen where pupils build themselves, and the save code.
   A person is a handful of small numbers, so that they fit in the code: s skin, h hair or head covering, c its colour, t top,
   and g glasses, f freckles, a hearing aids, w wheelchair (each 0 or 1). Changing the order or length of any list changes what old codes mean. */
(function () {
  'use strict';
  var SKIN = ['#fbe0cd', '#f2c6a0', '#e3ad7f', '#d99a6c', '#b97a4c', '#935f3c', '#6f452b', '#553522'], HAIR = ['#1f2023', '#3a2720', '#6b4327', '#a5683a', '#d9a441', '#efd394', '#b5502b', '#8a8f96', '#2f7fd0', '#ef7fb5', '#7a4fc4'];
  var TOP = ['#ffffff', '#ffd23f', '#f08a24', '#e2574c', '#ef7fb5', '#7a4fc4', '#2f7fd0', '#3aa76b'], CLOTH = TOP.concat(['#12938a', '#015481', '#0d2b3e']), APRON = ['#015481', '#2a9d5e', '#c8443a', '#e0752a', '#7a4fc4', '#d6568f'];
  var STYLE = ['short', 'side', 'quiff', 'buzz', 'curls', 'afro', 'locs', 'braids', 'puffs', 'bun', 'pony', 'plaits', 'bob', 'fringe', 'long', 'waves', 'hijab', 'turban', 'patka', 'bald'], EXTRA = [['g', 'Glasses'], ['f', 'Freckles'], ['a', 'Hearing aids'], ['w', 'Wheelchair']];
  function P(h, s, c, t, x) { var p = { s: s, h: STYLE.indexOf(h), c: c, t: t, g: 0, f: 0, a: 0, w: 0 }; (x || '').split('').forEach(function (k) { p[k] = 1; }); return p; }
  var LIST = [P('side', 0, 6, 7, 'f'), P('puffs', 6, 0, 1), P('hijab', 3, 8, 5), P('short', 1, 2, 3), P('curls', 4, 0, 6), P('plaits', 0, 4, 4), P('fringe', 2, 0, 0, 'g'), P('turban', 4, 2, 1), P('afro', 6, 0, 2), P('long', 1, 1, 6), P('quiff', 1, 4, 7, 'a'), P('locs', 7, 0, 3),
    P('waves', 3, 1, 4), P('buzz', 5, 0, 0, 'g'), P('bob', 0, 6, 6, 'fg'), P('patka', 5, 9, 7), P('braids', 6, 0, 5), P('side', 2, 0, 3), P('pony', 1, 3, 1, 'w'), P('hijab', 6, 4, 2, 'g'), P('short', 7, 0, 6, 'w'), P('bun', 4, 1, 7), P('bald', 1, 0, 5), P('waves', 0, 5, 0, 'a')];
  function wrap(p) { return /hijab|turban|patka/.test(STYLE[p.h]); }
  function spec(p) { return { style: STYLE[p.h], skin: SKIN[p.s], hair: HAIR[p.c], cloth: CLOTH[p.c], top: TOP[p.t], glasses: p.g, freckles: p.f, aid: p.a ? '#2f7fd0' : 0, chair: p.w ? '#c8443a' : 0 }; }
  function copy(p) { return Object.assign({}, p); } function rnd(n) { return Math.floor(Math.random() * n); }
  /* natural hair colours only, and extras about as often as you would meet them in a school */
  function any() { var p = { s: rnd(8), h: rnd(20), c: rnd(8), t: rnd(8), g: +(rnd(4) === 0), f: 0, a: +(rnd(9) === 0), w: +(rnd(9) === 0) }; p.f = +(p.s < 4 && rnd(4) === 0); if (wrap(p)) p.c = rnd(11); else if (p.s > 3) p.c = rnd(3); return p; }

  /* ---------- eight characters: seven say what is in the shop and the last one checks them ---------- */
  var A = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', LEN = 7, SPARE = 4, SUM = 9, B = window.BigInt, ALL = Math.pow(31, LEN), SIZE = 8 * 20 * 11 * 8 * 16, K = 7654321987, ADD = 1234567891, INV;   // no 0, 1, I, L or O
  if (B) (function () { var a = B(K) % B(ALL), m = B(ALL), x = B(0), y = B(1), r = m, q, t; while (a > B(1)) { q = r / a; t = r - q * a; r = a; a = t; t = x - q * y; x = y; y = t; } INV = (y % m + m) % m; })();
  function mix(n, k) { return Number(B(n) * B(k) % B(ALL)); }
  function wordy(t) { return (t.match(/[AEUY]/g) || []).length + (/F[CUK4A]|[S5]H?[T7]|CNT|CUN|D[CK]K|W[T7F]|KKK|TWT|BCH|P[RS]N|[BC]UM|GUN|[A4][5S]{2}|SEX|NAZ|N[1A4]G|P[4A]K|GAY|RAP|DEAD|DYK/.test(t) ? 50 : 0); }
  function check(s) { var c = 0, n = 0; s.forEach(function (x, i) { n += x * (i + 1); }); while ((n + c * (LEN + 1)) % 31 !== SUM) c++; return c; }
  function make(n) { var best = ''; for (var v = 0; v < SPARE; v++) { var x = (mix(n * SPARE + v, K) + ADD) % ALL, s = []; for (var i = 0; i < LEN; i++) { s.unshift(x % 31); x = Math.floor(x / 31); } s.push(check(s)); var t = s.map(function (k) { return A[k]; }).join(''); if (!best || wordy(t) < wordy(best)) best = t; } return best; }
  function read(t) { var s = String(t).toUpperCase().split('').map(function (x) { return A.indexOf(x); }), c = s.pop(), x; if (s.length !== LEN || c < 0 || s.indexOf(-1) >= 0 || check(s) !== c) return null; x = s.reduce(function (a, b) { return a * 31 + b; }, 0); x = mix((x - ADD + ALL) % ALL, INV); return Math.floor(x / SPARE); }
  function num(p) { return ((((p.s * 20 + p.h) * 11 + p.c) * 8 + p.t) * 16) + p.g * 8 + p.f * 4 + p.a * 2 + p.w; }
  function from(n) { var b = n % 16, p = { g: b >> 3 & 1, f: b >> 2 & 1, a: b >> 1 & 1, w: b & 1 }; n = Math.floor(n / 16); p.t = n % 8; n = Math.floor(n / 8); p.c = n % 11; n = Math.floor(n / 11); p.h = n % 20; p.s = Math.floor(n / 20); return p; }

  /* ---------- the screens ---------- */
  function bt(t, f, c) { var x = document.createElement('button'); x.type = 'button'; x.className = c || ''; x.textContent = t; x.onclick = f; return x; }
  function mk(tag, c, t) { var e = document.createElement(tag); if (c) e.className = c; if (t) e.textContent = t; return e; }
  function face(p, f, on, t) { var x = bt('', f, on ? 'on' : ''), i = mk('img'); i.src = window.SHOP.portrait(spec(p)); i.alt = ''; x.appendChild(i); if (t) x.appendChild(document.createTextNode(t)); return x; }
  function swatch(L, now, f, c) { var d = mk('div', c || 'swatch'); L.forEach(function (k, i) { var x = bt('', function () { f(i); }, i === now ? 'on' : ''); x.style.background = k; x.setAttribute('aria-label', 'Colour ' + (i + 1)); d.appendChild(x); }); return d; }
  var tab = 0;
  /* p is changed as they go. o: col, and the functions turn(col), start and code */
  function build(D, p, o) {
    var keepH = wrap(p) ? 0 : p.c, keepC = wrap(p) ? p.c : 8, box, body; tab = 0; draw();
    function redo() { o.turn(o.col); var y = body.scrollTop; draw(); body.scrollTop = y; }
    function set(k) { return function (v) { p[k] = v; redo(); }; }
    function draw() {
      D.innerHTML = ''; box = mk('div', 'maker'); D.appendChild(box); var hd = mk('div', 'mhead'); hd.appendChild(mk('h1', '', 'Build your person')); hd.appendChild(bt('I’ve got a code', o.code)); box.appendChild(hd);
      var kinds = mk('div', 'kinds'); ['Skin', 'Hair', 'Colour', 'Extras', 'Clothes'].forEach(function (t, i) { kinds.appendChild(bt(t, function () { tab = i; draw(); }, i === tab ? 'on' : '')); }); box.appendChild(kinds); body = mk('div', 'scroll'); box.appendChild(body);
      var g = mk('div', 'heads'), base = Object.assign(copy(p), { w: 0 });
      if (tab === 0) SKIN.forEach(function (c, i) { g.appendChild(face(Object.assign(copy(base), { s: i }), function () { set('s')(i); }, i === p.s)); });
      if (tab === 1) STYLE.forEach(function (c, i) { var q = Object.assign(copy(base), { h: i }); q.c = wrap(q) ? keepC : keepH; g.appendChild(face(q, function () { p.c = q.c; set('h')(i); }, i === p.h)); });
      if (tab === 3) { g.className = 'extras'; EXTRA.forEach(function (e) { var q = copy(base), x; q[e[0]] = 1; x = face(q, function () { set(e[0])(p[e[0]] ? 0 : 1); }, p[e[0]], e[1]); if (e[0] === 'w') x.firstChild.src = window.SHOP.portrait(Object.assign(spec(q), { chair: APRON[o.col] }), 1); g.appendChild(x); }); }
      if (g.children.length) body.appendChild(g);
      if (tab === 2) { var w = wrap(p); body.appendChild(mk('h2', '', w ? 'Head covering' : p.h === 19 ? 'Eyebrows' : 'Hair colour')); body.appendChild(swatch(w ? CLOTH : HAIR, p.c, function (i) { if (w) keepC = i; else keepH = i; set('c')(i); })); }
      if (tab === 4) { body.appendChild(mk('h2', '', 'Top')); body.appendChild(swatch(TOP, p.t, set('t'))); body.appendChild(mk('h2', '', 'Apron and cups')); body.appendChild(swatch(APRON, o.col, function (i) { o.col = i; redo(); })); }
      var f = mk('div', 'mfoot'); f.appendChild(bt('Start my shop', o.start, 'main')); f.appendChild(bt('Surprise me', function () { Object.assign(p, any()); if (wrap(p)) keepC = p.c; else keepH = p.c; redo(); })); box.appendChild(f);
    }
  }
  /* people who would like a job. pick(i) is called with whoever they tap */
  function hire(D, now, pick, foot) {
    D.innerHTML = ''; var box = mk('div', 'maker three'), s = mk('div', 'scroll'), g = mk('div', 'heads'), f = mk('div', 'mfoot'); D.appendChild(box); box.appendChild(mk('h1', '', 'Who will you hire?')); s.appendChild(g); box.appendChild(s); box.appendChild(f);
    LIST.forEach(function (p, i) { g.appendChild(face(p, function () { [].forEach.call(g.children, function (x, k) { x.classList.toggle('on', k === i); }); pick(i); }, i === now)); }); foot.forEach(function (b) { f.appendChild(b); });
  }
  window.FOLK = { LIST: LIST, APRON: APRON, SIZE: SIZE, spec: spec, copy: copy, any: any, num: num, from: from, keys: A, make: make, read: read, build: build, hire: hire, most: Math.floor(ALL / SPARE) };
})();
