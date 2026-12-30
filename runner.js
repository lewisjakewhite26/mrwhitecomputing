/* Runner for pupils. Number, five questions, send to the board, then the game opens. */
(function () {
  'use strict';
  var Q = window.RUNNER_QUIZ, rpc = window.RUNNER_LIVE, qs = new URLSearchParams(location.search);
  var ROOM = (qs.get('room') || window.RUNNER_ROOM).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8), SHOW = qs.get('show') === '1';
  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var IC = { minus: 'M228,128a12,12,0,0,1-12,12H40a12,12,0,0,1,0-24H216A12,12,0,0,1,228,128Z', plus: 'M228,128a12,12,0,0,1-12,12H140v76a12,12,0,0,1-24,0V140H40a12,12,0,0,1,0-24h76V40a12,12,0,0,1,24,0v76h76A12,12,0,0,1,228,128Z' };
  function ic(n) { return '<svg viewBox="0 0 256 256"><path d="' + IC[n] + '"/></svg>'; }

  /* Kept in this tab only, and forgotten after an hour, because the next class uses the same iPads */
  var KEY = 'runner:quiz', S = null;
  try { S = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) {}
  if (!S || !S.at || Date.now() - S.at > 36e5) S = blank();
  function blank() { return { id: Math.random().toString(36).slice(2, 12), n: 0, at: Date.now(), i: 0, a: [[], [], [], []], o: Q.map(function (q) { return q.a ? mix(q.a.length) : []; }), w: '', sent: false, open: false }; }
  function mix(n) { var a = [], i, j, t; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function save() { S.at = Date.now(); try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  /* ---------- the questions ---------- */
  function steps() { return '<div class="steps">' + Q.map(function (q, i) { return '<i class="' + (i < S.i ? 'done' : i === S.i ? 'on' : '') + '"></i>'; }).join('') + '</div>'; }
  function draw() {
    var e = $('quiz'), h, q; e.hidden = false; $('play').hidden = true;
    if (!S.n) { h = '<h1>Pick your number</h1><p class="sub">Mr White will tell you which number is yours.</p><div class="nums">'; for (var i = 1; i <= 32; i++) h += '<button type="button" data-n="' + i + '">' + i + '</button>'; e.innerHTML = '<div class="card">' + h + '</div></div>'; return; }
    q = Q[S.i]; h = steps() + '<h1>' + esc(q.q) + '</h1>';
    if (q.code) h += '<div class="code">' + q.code.map(function (l) { return '<div>' + esc(l) + '</div>'; }).join('') + '</div>';
    if (q.write) h += '<p class="sub">Write it in your own words, and leave your name out.</p><textarea id="w" maxlength="240" autocomplete="off" spellcheck="true"></textarea><p class="say" id="say"></p><div class="next"><button class="main" type="button" id="send">Send to Mr White</button></div>';
    else {
      var p = S.a[S.i], won = p.indexOf(q.ok) > -1, last = p[p.length - 1];
      h += '<div class="opts' + (q.mono ? ' mono' : '') + '">' + S.o[S.i].map(function (k) { var c = p.indexOf(k) > -1 ? (k === q.ok ? 'yes' : 'no') : ''; return '<button type="button" data-k="' + k + '" class="' + c + '"' + (won || c ? ' disabled' : '') + '>' + esc(q.a[k]) + '</button>'; }).join('') + '</div>';
      h += '<p class="say' + (won ? ' good' : '') + '">' + (won ? 'That’s right.' : p.length ? esc(q.why[last]) + ' Try another one.' : '') + '</p><div class="next"><button class="main" type="button" id="next"' + (won ? '' : ' disabled') + '>Next</button></div>';
    }
    e.innerHTML = '<div class="card">' + h + '</div>'; if (q.write) $('w').value = S.w;
  }
  function words(s) { return (s.match(/[A-Za-z’']{2,}/g) || []).length; }
  $('quiz').addEventListener('input', function (e) { if (e.target.id === 'w') { S.w = e.target.value; save(); $('say').textContent = ''; } });
  $('quiz').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.n) S.n = +b.dataset.n;
    else if (b.dataset.k) S.a[S.i].push(+b.dataset.k);
    else if (b.id === 'next') S.i++;
    else if (b.id === 'send') {
      S.w = $('w').value.trim(); if (words(S.w) < 4) { $('say').textContent = 'Write a bit more, so Mr White can see what you know.'; return; }
      b.disabled = true; b.textContent = 'Sending'; save(); send().then(function () { S.open = true; save(); game(); }); return;
    }
    save(); draw(); window.scrollTo(0, 0);
  });

  /* ---------- sending. If the Wi-Fi drops they can still play, and it carries on trying ---------- */
  function send() {
    return rpc('live_submit_answer', { p_code: ROOM, p_kind: 'text', p_content: JSON.stringify({ run: 1, id: S.id, n: S.n, a: S.a, w: S.w }) }).then(function (id) { if (!id) throw new Error('no room'); S.sent = true; save(); return true; }).catch(function () { return false; });
  }
  function chase() {
    var u = $('unsent'); if (S.sent || SHOW) { u.hidden = true; return; } u.hidden = false; u.textContent = 'Your answers haven’t sent yet, so keep this page open.';
    setTimeout(function () { send().then(function (ok) { if (!ok) return chase(); u.textContent = 'Your answers have sent.'; setTimeout(function () { u.hidden = true; }, 3000); }); }, 7000);
  }

  /* ---------- the game ---------- */
  var V = { speed: 5, gravity: 5, jump_power: 5, coin_value: 1, score: 0, crashes: 0 }, MINE = ['speed', 'gravity', 'jump_power', 'coin_value'], THEIRS = ['score', 'crashes'], G = null, spot = 0;
  function game() {
    $('quiz').hidden = true; $('play').hidden = false; if (document.activeElement) document.activeElement.blur(); window.scrollTo(0, 0);
    $('vars').innerHTML = '<section id="mine"><h2>You choose these</h2><div class="row">' + MINE.map(function (k) { return '<div class="v" data-v="' + k + '"><b>' + k + '</b><div><button type="button" data-d="-1">' + ic('minus') + '</button><output></output><button type="button" data-d="1">' + ic('plus') + '</button></div></div>'; }).join('') + '</div></section><section><h2>The game changes these</h2><div class="row">' + THEIRS.map(function (k) { return '<div class="v set" data-v="' + k + '"><b>' + k + '</b><output></output></div>'; }).join('') + '</div></section>';
    Object.keys(V).forEach(show); G = window.RUNNER.play($('cv'), V, event); over('Tap the game to jump', 'Change the variables whenever you like.', 'Play'); chase();
  }
  function show(k) { var b = document.querySelector('[data-v="' + k + '"]'); b.querySelector('output').textContent = V[k]; [].forEach.call(b.querySelectorAll('button'), function (x) { x.disabled = +x.dataset.d < 0 ? V[k] <= 1 : V[k] >= 10; }); return b; }
  function over(t, p, b) { $('over').innerHTML = t ? '<h1>' + t + '</h1><p>' + p + '</p><button type="button">' + b + '</button>' : ''; }
  function event(k, v) {
    if (k === 'finish') { $('tip').hidden = true; over('You finished', 'Your score was ' + V.score + ', and you crashed ' + (V.crashes === 1 ? 'once' : V.crashes ? V.crashes + ' times' : '0 times') + '.', 'Play again'); return; }
    var b = show(k); b.classList.remove('hit'); if (!v) return; void b.offsetWidth; b.classList.add('hit');
    if (k === 'crashes') { if (++spot === 5) { $('tip').textContent = 'Try changing one of your variables.'; $('tip').hidden = false; } }
  }
  $('over').addEventListener('click', function (e) { if (!e.target.closest('button')) return; over(); spot = 0; G.start(); });
  $('vars').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.disabled) return; var k = b.closest('.v').dataset.v; V[k] = Math.max(1, Math.min(10, V[k] + +b.dataset.d)); show(k); spot = 0; $('tip').hidden = true;
  });
  $('play').addEventListener('contextmenu', function (e) { e.preventDefault(); }); document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  window.RUNNER_TEST = { V: V, game: function () { return G; }, state: function () { return S; } };
  if (SHOW || S.open) game(); else draw();
})();
