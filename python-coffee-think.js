/* The thinking steps both coffee games share: say what will happen before Run, find a block that has been changed, and explain it in your book.
   Nothing a child chooses or writes here is kept. Answers in the game last only as long as the shop is open. */
window.PY_THINK = function (h) {
  'use strict';
  var T = {}, tap = 0, wrong = 0, spoiling = false, started = 0, $ = function (i) { return document.getElementById(i); };
  function S() { return h.S(); } function steps() { return h.job().steps; } function step() { return steps()[h.at()]; } function val(x, a) { return typeof x === 'function' ? x(a) : x || ''; }
  function tick() { var s = S(); (s.ticks[s.job] = s.ticks[s.job] || {})[h.at()] = true; h.write(); }
  function mark(k) { return S().job + ':' + k; } function broke(k) { return !!(S().broke && S().broke[mark(k)]); }

  /* ---------- the four kinds of step ---------- */
  T.ask = function (q, opts, ok, because) { return { ask: q, opts: opts, ok: ok, because: because, say: q }; };
  T.book = function (say, lines, title) { return { book: lines, title: title, say: say }; };
  /* one bug: watch it go wrong, tap the block, choose a better one, check it */
  T.bug = function (o) {
    return [{ see: o.k, into: o.into, test: function (r) { return broke(o.k) && o.seen(r); }, at: o.at || 'run', two: o.two, say: o.look, why: o.why },
      { spot: o.k, clue: o.clue, say: 'Tap the block that’s causing the problem.', why: 'You can press Run for another look.' },
      { mend: o.k, opts: o.opts, no: o.no, say: 'Choose the block that fixes it.' },
      { test: o.fixed, at: o.at || 'run', two: o.two, say: o.check }];
  };
  T.done = function (s, ticked) { if (s.see || s.spot) return ticked || broke(s.see || s.spot) && h.there(s.see || s.spot); return broke(s.mend) && h.there(s.mend); };
  T.mine = function (s) { return !!(s.see || s.spot || s.mend); };
  T.codey = function (s) { return !!(s && (s.ask || s.spot || s.mend)); };
  /* a changed block must not be offered back, because finding it is the job */
  T.skip = function (k) { var b = S().bug; return !!b && T.where(b) >= 0 && (k === b || h.B[k].in === b) && !h.there(b); };
  T.started = function () { started = performance.now(); }; T.time = function () { return (performance.now() - started) / 1000; };

  /* change the block quietly, then open the shop again so that Undo cannot give the answer away */
  T.spoil = function () {
    var s = step(), o = S(); if (o.bug && h.there(o.bug) && !spoiling) mended(); if (spoiling || !s || !s.see || o.id === 'none' || broke(s.see) || !h.there(s.see)) return; spoiling = true;
    setTimeout(function () {
      if (S() !== o || step() !== s) { spoiling = false; return; } h.api().stop(); var L = h.api().lines(), i = h.find(L, h.B[s.see].re), was = L[i].trim(), into = val(s.into, was);
      o.broke = o.broke || {}; o.broke[mark(s.see)] = was; o.bug = s.see; o.safe = { cash: o.cash, own: Object.assign({}, o.own || {}) }; wrong = 0; h.write();
      h.api().edit(function () { var M = h.api().lines(); M[i] = M[i].replace(/\S.*$/, '') + into; }); h.api().open(0); spoiling = false; h.ui();
    }, 0);
  };
  function mended() { var o = S(); if (o.safe) { o.cash = o.safe.cash; if (o.own) o.own = Object.assign({}, o.safe.own); o.safe = null; } o.bug = null; h.write(); }

  /* ---------- what the instruction bar says about a prediction ---------- */
  function said() { var x = S().said; return x && x.j === S().job ? x : null; }
  T.why = function (i, why) {
    var L = steps(), x = said(); if (!x) return why; if (L[i - 1] && L[i - 1].ask && x.i === i - 1) return x.words ? 'See if you’re right about “' + x.t + '”.' : 'You chose ' + x.t + ', and now you can find out if it’s right.';
    if (L[i - 2] && L[i - 2].ask && x.i === i - 2) return x.ok ? 'You predicted that correctly.' : x.because; return why;
  };

  /* ---------- the panel under the code ---------- */
  T.tray = function (t, s) {
    if (!s || !s.ask && !s.mend) return false; var key = (s.ask ? 'ask' : 'mend') + S().id + S().job + ':' + h.at(); t.hidden = false; if (t.dataset.k === key) return true; t.dataset.k = key;
    t.innerHTML = '<div class="th"><h2>' + (s.ask ? 'Choose what you think will happen' : 'Choose a block to swap in') + '</h2></div>';
    if (s.ask) {
      var box = document.createElement('div'), L = val(s.opts); box.className = 'answers' + (L.join('').length < 24 ? ' short' : ''); L.forEach(function (o, z) { box.appendChild(h.bt(o, function () { var i = h.at(); if (steps()[i] !== s) return; S().said = { j: S().job, i: i, t: o, words: /[a-z]{2} /.test(o), ok: z === s.ok, because: val(s.because) }; tick(); h.ui(); })); }); t.appendChild(box); h.rise(box, 60); return true;
    }
    var was = S().broke[mark(s.mend)]; val(s.opts, was).forEach(function (py, z) {
      var e = h.english(py), v = (py.match(/"[^"]*"|\b\d+\b/g) || []).map(function (q) { return q.replace(/"/g, ''); }), x = h.bt('', function () { pick(py, x, s, was); }, 'row'), c = document.createElement('span'), p = document.createElement('span'), sm = document.createElement('span');
      c.className = 'cell'; p.className = 'py'; p.textContent = sm.textContent = py; sm.className = 'small'; x.b = h.BL.block(e.g, e.p, v); x.b.appendChild(sm); c.appendChild(x.b); x.appendChild(c); x.appendChild(p); t.appendChild(x); x.C = /:$/.test(py); if (x.C) x.classList.add('wraps'); h.BL.fitTray(x.b, x.C); h.rise(x, 60 + z * 45);
    }); return true;
  };
  /* keep the changed block marked and in view while they choose what goes there instead */
  T.show = function (s, on) { var c = $('code'), r = c.querySelector('[data-n="' + T.where(s.mend) + '"]'), b = r && r.querySelector('.bl'); if (!b) return; on(b); if (T.seen === r) return; T.seen = r; setTimeout(function () { var y = r.offsetTop, h = r.offsetHeight; if (y < c.scrollTop + 8 || y + h > c.scrollTop + c.clientHeight - 8) c.scrollTo({ top: y + h / 2 - c.clientHeight / 2, behavior: 'smooth' }); }, 60); };
  function shake(x) { x.classList.remove('shake'); void x.offsetWidth; x.classList.add('shake'); }
  function pick(py, x, s, was) {
    if (py !== was) { h.note(s.no && s.no[py] || 'That one wouldn’t fix it, so think about what should happen instead.'); shake(x); return; }
    h.api().stop(); var L = h.api().lines(), i = T.where(s.mend); if (i < 0) return; mended(); h.api().place(i, L[i].replace(/\S.*$/, '') + was, true); h.ui();
  }
  /* which line holds the changed block */
  T.where = function (k) { var s = steps().filter(function (x) { return x.see === k; })[0], was = S().broke && S().broke[mark(k)]; if (!s || !was) return -1; var t = val(s.into, was), L = h.api().lines(); for (var i = 0; i < L.length; i++) if (L[i].trim() === t) return i; return -1; };
  $('code').addEventListener('click', function (e) {
    var o = S(), s = o && o.id !== 'none' && !h.lost() && step(); if (!s || !s.spot && !s.mend && !s.ask) return; e.stopPropagation(); e.preventDefault(); if (!s.spot) return;
    var r = e.target.closest('[data-n]'); if (!r) return; if (+r.dataset.n === T.where(s.spot)) { h.api().stop(); tick(); h.note(''); return; }
    wrong++; h.note(wrong > 1 ? val(s.clue) : 'That block is working, so look for a different one.'); r = $('code').querySelector('[data-n="' + r.dataset.n + '"] .bl'); if (r) shake(r);
  }, true);

  /* ---------- writing it down ---------- */
  function page(title, lines, go, last) {
    var f = h.card('<h1>' + h.esc(title) + '</h1><p>Copy these into your book and finish them in your own words.</p><ul class="finish">' + lines.map(function (x) { return '<li><span>' + h.esc(x) + '</span></li>'; }).join('') + '</ul><div class="go"></div>');
    f('.go').appendChild(h.bt('I’ve written them', go, 'main')); f('.go').appendChild(h.bt('Back to my shop', last || h.shut));
  }
  T.write = function (s) { h.api().stop(); page(s.title || 'Explain it', s.book, function () { h.shut(); tick(); h.ui(); if (h.at() === steps().length && h.cheer) h.cheer(); }); };
  /* before the last code: what did somebody else make of it? */
  T.judge = function (then) { if (!h.job().free || S().judged) return false; page('Judge your game', ['My player got stuck when', 'The part of my code that works best is', 'Next time I would change'], function () { S().judged = 1; h.write(); then(); }); return true; };
  T.move = function (s) { if (s && (s.ask || s.spot)) setTimeout(function () { h.api().stop(); }, 0); };
  return T;
};
