/* Runner: a square that runs by itself and jumps when you tap. Every number that matters is a variable the pupils can see.
   Used by runner.js. Nothing here knows about the questions or the live board. */
(function () {
  'use strict';
  var T = 40, PS = 32, VIEW = 9, FLOOR = 2.2;      // a tile, the player, how many tiles tall the view is, and how much ground shows
  /* The level. Columns count along from the left and rows count up from the ground */
  var FLAG = 152 * T, HOLES = {}, TILE = {}, COINS = [], SPIKES = [], PADS = [], BLOCKS = [];
  function blocks(c, n, h) { for (var i = c; i < c + n; i++) for (var r = 0; r < h; r++) { TILE[i + ',' + r] = 1; BLOCKS.push([i, r]); } }
  function spikes(c, n, r) { for (var i = c; i < c + n; i++) SPIKES.push([i, r || 0]); }
  function coins() { [].slice.call(arguments).forEach(function (q) { COINS.push(q); }); }
  function gap(c, n) { for (var i = c; i < c + n; i++) HOLES[i] = 1; }
  spikes(14, 1); coins([13, 2], [14, 2.5], [15, 2]);
  spikes(23, 1);
  spikes(31, 2); coins([30.5, 2], [31.5, 2.6], [32.5, 2]);
  blocks(40, 5, 1); coins([41, 1.3], [42, 1.3], [43, 1.3]);
  spikes(51, 1);
  blocks(57, 4, 1); blocks(63, 5, 2); coins([61.5, 3.4], [64, 2.3], [65, 2.3], [66, 2.3]);
  gap(75, 3); coins([75, 2.1], [76, 2.5], [77, 2.1]);
  PADS.push([84, 0]); blocks(87, 7, 3); coins([86, 4], [89, 3.3], [90, 3.3], [91, 3.3]);
  spikes(101, 1);
  spikes(109, 2); coins([108.5, 2], [109.5, 2.6], [110.5, 2]);
  blocks(117, 4, 1); blocks(123, 5, 2); coins([124, 2.3], [125, 2.3], [126, 2.3]);
  gap(134, 2); coins([134.5, 2.4]);
  spikes(142, 1); coins([141, 2], [142, 2.5], [143, 2]);
  var CHECKS = [46, 70, 96, 130].map(function (c) { return c * T; });      // a crash only goes back to the last one of these
  function hole(x) { return !!HOLES[Math.floor(x / T)]; }
  function solid(c, r) { return !!TILE[c + ',' + r]; }

  /* how each variable turns into movement. 5 is what it starts on */
  function pace(v) { return 1 + .9 * v; } function pull(v) { return .14 * v; } function leap(v) { return 6 + 1.2 * v; }

  /* one sixtieth of a second. It is separate from the drawing so that a level can be checked without a screen */
  function fresh(x) { return { x: x || T, cp: x || T, y: 0, vy: 0, ground: true, rot: 0, got: {}, dead: 0 }; }
  function step(p, V, tap) {
    var ev = null, v = pace(V.speed), c0, c1, r0, i, was = p.y;
    if (tap && p.ground) { p.vy = leap(V.jump_power); p.ground = false; ev = 'jump'; }
    p.x += v; p.vy = Math.max(-15, p.vy - pull(V.gravity)); p.y += p.vy;
    c0 = Math.floor((p.x + 4) / T); c1 = Math.floor((p.x + PS - 4) / T); var land = false, air = p.ground;
    for (i = c0; i <= c1; i++) {
      if (p.vy <= 0) for (r0 = Math.floor(was / T + .02); r0 >= Math.floor(p.y / T) - 1; r0--) if (solid(i, r0 - 1) && !solid(i, r0) && was >= r0 * T - 1 && p.y <= r0 * T) { p.y = r0 * T; land = true; break; }
      if (p.vy > 0) { var top = Math.floor((p.y + PS) / T); if (solid(i, top) && was + PS <= top * T + 1) { p.y = top * T - PS; p.vy = 0; } }
    }
    if (!land && p.y <= 0 && !(hole(p.x + 6) && hole(p.x + PS - 6))) { if (was >= -1) { p.y = 0; land = true; } else return 'crash'; }
    if (p.y < -T * 1.6) return 'crash';
    if (land) { if (!air && ev !== 'jump') ev = 'land'; p.vy = 0; p.ground = true; p.rot = Math.round(p.rot / 90) * 90; } else { p.ground = false; p.rot += 5.6; }
    c1 = Math.floor((p.x + PS) / T); for (r0 = Math.floor((p.y + 9) / T); r0 <= Math.floor((p.y + PS - 3) / T); r0++) if (solid(c1, r0)) return 'crash';
    for (i = 0; i < SPIKES.length; i++) { var s = SPIKES[i], sx = s[0] * T, sy = s[1] * T; if (p.x + PS > sx + 15 && p.x < sx + 25 && p.y < sy + 22 && p.y + PS > sy) return 'crash'; }
    for (i = 0; i < PADS.length; i++) { var d = PADS[i]; if (p.x + PS > d[0] * T + 4 && p.x < d[0] * T + 36 && p.y < d[1] * T + 10 && p.vy <= 0) { p.vy = 11 + leap(V.jump_power) * .5; p.ground = false; ev = 'bounce'; } }
    for (i = 0; i < COINS.length; i++) if (!p.got[i]) { var q = COINS[i]; if (Math.abs(q[0] * T + 20 - p.x - PS / 2) < 27 && Math.abs(q[1] * T + 20 - p.y - PS / 2) < 27) { p.got[i] = 1; ev = 'coin'; } }
    for (i = 0; i < CHECKS.length; i++) if (p.x >= CHECKS[i] && p.cp < CHECKS[i]) { p.cp = CHECKS[i]; if (!ev || ev === 'land') ev = 'check'; }
    return p.x >= FLAG ? 'finish' : ev;
  }

  /* ---------- drawing ---------- */
  var SKY = ['#0b2a45', '#14587c'], BLK = '#1d7a86', EDGE = '#7fe0da', RED = '#ff5d5d', YEL = '#ffd23f', GRN = '#53d58b';
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function face(c, x, y, s, rot, mood) {      // x, y is the middle
    c.save(); c.translate(x, y); c.rotate(rot * Math.PI / 180); c.fillStyle = '#0b2a45'; rr(c, -s / 2, -s / 2, s, s, s * .16); c.fill(); c.fillStyle = YEL; rr(c, -s / 2 + s * .08, -s / 2 + s * .08, s * .84, s * .84, s * .11); c.fill();
    c.fillStyle = '#0b2a45'; c.fillRect(-s * .22, -s * .17, s * .14, s * .19); c.fillRect(s * .1, -s * .17, s * .14, s * .19); if (mood) { c.beginPath(); c.lineWidth = s * .08; c.lineCap = 'round'; c.strokeStyle = '#0b2a45'; c.arc(0, s * .1, s * .17, .3, 2.84); c.stroke(); } else c.fillRect(-s * .22, s * .14, s * .46, s * .1); c.restore();
  }
  function flag(c, x, y, t) { c.fillStyle = '#fff'; c.fillRect(x, y - 124, 5, 124); for (var i = 0; i < 5; i++) for (var j = 0; j < 3; j++) { c.fillStyle = (i + j) % 2 ? '#fff' : '#0b2a45'; c.fillRect(x + 5 + i * 11, y - 124 + j * 11 + Math.sin(t / 190 + i * .8) * 2.4, 11.4, 11.4); } }

  window.RUNNER = {
    step: step, fresh: fresh, level: { T: T, FLAG: FLAG, COINS: COINS.length }, face: face, flag: flag,
    /* V holds the variables. on(name, value) is told whenever the game changes one of its own, and on('finish') at the end */
    play: function (cv, V, on) {
      var c = cv.getContext('2d'), W = 0, H = 0, k = 1, p = fresh(), mode = 'ready', tap = 0, held = false, bits = [], trail = [], last = 0, left = 0, lift = 0, shake = 0, squash = 0, best = 0, live = true;
      function size() { var b = cv.parentNode.getBoundingClientRect(), d = Math.min(2.5, window.devicePixelRatio || 1); if (!b.width) return; W = b.width; H = b.height; k = H / (VIEW * T); if (W / k < 11 * T) k = W / (11 * T); cv.width = Math.round(W * d); cv.height = Math.round(H * d); cv.style.width = W + 'px'; cv.style.height = H + 'px'; c.setTransform(d, 0, 0, d, 0, 0); }
      function burst(x, y, n, cols, pow) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.28, v = (pow || 3) * (.35 + Math.random()); bits.push({ x: x, y: y, a: Math.cos(a) * v, b: Math.sin(a) * v + 1.5, l: 1, s: 4 + Math.random() * 6, c: cols[i % cols.length] }); } }
      function again() { var g = p.got; p = fresh(p.cp); p.got = g; trail = []; tap = 0; }
      function tick() {
        bits.forEach(function (b) { b.x += b.a; b.y += b.b; b.b -= .22; b.l -= .024; }); bits = bits.filter(function (b) { return b.l > 0; }); shake *= .86; squash *= .82;
        if (mode !== 'play') return; if (p.dead) { if (!--p.dead) again(); return; }
        var e = step(p, V, tap > 0 || held); if (tap) tap--; if (e === 'jump' || e === 'bounce') { tap = 0; squash = -.24; burst(p.x + 8, p.y + 2, 5, ['#cfe6f0', '#7fe0da'], 1.6); }
        if (e === 'land') { squash = .26; burst(p.x + PS / 2, p.y + 2, 6, ['#cfe6f0', '#7fe0da'], 1.8); }
        if (e === 'coin') { V.score += V.coin_value; on('score', V.score); burst(p.x + PS / 2, p.y + PS / 2, 8, [YEL, '#fff'], 2.4); }
        if (e === 'check') burst(p.cp + 16, 46, 14, [GRN, '#fff'], 3);
        if (e === 'crash') { best = Math.max(best, p.x); V.crashes++; on('crashes', V.crashes); burst(p.x + PS / 2, p.y + PS / 2, 34, [YEL, '#fff', RED, EDGE], 5); shake = 9; p.dead = 40; held = false; }
        if (e === 'finish') { best = FLAG; mode = 'done'; held = false; for (var i = 0; i < 5; i++) burst(p.x + (i - 2) * 60, p.y + 90 + (i % 2) * 50, 26, [YEL, '#fff', GRN, EDGE, RED], 6); on('finish'); }
        trail.push([p.x + 5, p.y + PS / 2]); if (trail.length > 15) trail.shift();
      }
      function paint(t) {
        var X = Math.max(0, p.x - 3.1 * T), want = Math.max(0, p.y - 3.6 * T), i, q, x, y, vw = W / k, vh = H / k, base = vh - FLOOR * T; lift += (want - lift) * .14;
        c.save(); c.scale(k, k); var g = c.createLinearGradient(0, 0, 0, vh); g.addColorStop(0, SKY[0]); g.addColorStop(1, SKY[1]); c.fillStyle = g; c.fillRect(0, 0, vw, vh);
        for (i = 0; i < 3; i++) { var sp = [.12, .22, .36][i], w = [170, 130, 92][i], h = [150, 104, 60][i], off = (X * sp) % (w * 2); c.fillStyle = ['rgba(255,255,255,.045)', 'rgba(255,255,255,.055)', 'rgba(255,255,255,.07)'][i]; for (x = -off - w * 2; x < vw + w; x += w * 2) { c.beginPath(); c.moveTo(x, base + lift * sp); c.lineTo(x + w, base - h + lift * sp); c.lineTo(x + w * 2, base + lift * sp); c.fill(); } }
        c.translate(Math.random() * shake - shake / 2 - X, base + lift + Math.random() * shake - shake / 2); var c0 = Math.floor(X / T) - 1, c1 = Math.ceil((X + vw) / T) + 1;
        for (i = c0; i <= c1; i++) if (!HOLES[i]) { x = i * T; c.fillStyle = '#0d3f5c'; c.fillRect(x, 0, T + .6, vh); c.fillStyle = i & 1 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.05)'; c.fillRect(x, 4, T + .6, vh); c.fillStyle = EDGE; c.fillRect(x, 0, T + .6, 4); }
        for (i = c0; i <= c1; i++) if (HOLES[i]) { x = i * T; c.fillStyle = '#04121f'; c.fillRect(x, 0, T + .6, vh); c.fillStyle = EDGE; if (!HOLES[i - 1]) c.fillRect(x - 3, 0, 3, vh); if (!HOLES[i + 1]) c.fillRect(x + T, 0, 3, vh); }
        BLOCKS.forEach(function (b) { if (b[0] < c0 || b[0] > c1) return; x = b[0] * T; y = -b[1] * T - T; c.fillStyle = BLK; c.fillRect(x, y, T + .6, T + .6); c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(x + 7, y + 7, T - 14, T - 14); c.fillStyle = EDGE; if (!solid(b[0], b[1] + 1)) c.fillRect(x, y, T + .6, 4); if (!solid(b[0] - 1, b[1])) c.fillRect(x, y, 3, T); if (!solid(b[0] + 1, b[1])) c.fillRect(x + T - 3, y, 3, T); });
        SPIKES.forEach(function (b) { if (b[0] < c0 || b[0] > c1) return; x = b[0] * T; y = -b[1] * T; c.fillStyle = RED; c.beginPath(); c.moveTo(x + 5, y); c.lineTo(x + 20, y - 33); c.lineTo(x + 35, y); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(x + 13, y - 6); c.lineTo(x + 20, y - 24); c.lineTo(x + 21, y - 6); c.fill(); });
        PADS.forEach(function (b) { if (b[0] < c0 || b[0] > c1) return; x = b[0] * T; y = -b[1] * T; c.fillStyle = GRN; rr(c, x + 3, y - 9, T - 6, 9, 4); c.fill(); c.strokeStyle = GRN; c.lineWidth = 4; c.lineCap = c.lineJoin = 'round'; q = (t / 380) % 1; c.globalAlpha = 1 - q; c.beginPath(); c.moveTo(x + 12, y - 16 - q * 20); c.lineTo(x + 20, y - 24 - q * 20); c.lineTo(x + 28, y - 16 - q * 20); c.stroke(); c.globalAlpha = 1; });
        COINS.forEach(function (b, n) { if (p.got[n] || b[0] < c0 || b[0] > c1) return; q = Math.abs(Math.cos(t / 330 + b[0] * .5)); x = b[0] * T + 20; y = -b[1] * T - 20; c.fillStyle = '#c98a00'; c.beginPath(); c.ellipse(x, y, 11 * q + 2, 12.5, 0, 0, 7); c.fill(); c.fillStyle = YEL; c.beginPath(); c.ellipse(x, y, 8 * q + 1, 9.5, 0, 0, 7); c.fill(); });
        CHECKS.forEach(function (x) { q = p.cp >= x; c.fillStyle = q ? '#fff' : 'rgba(255,255,255,.4)'; c.fillRect(x, -58, 4, 58); c.fillStyle = q ? GRN : 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(x + 4, -58); c.lineTo(x + 32, -46); c.lineTo(x + 4, -34); c.fill(); });
        flag(c, FLAG + PS, 0, t);
        trail.forEach(function (d, n) { c.globalAlpha = n / 30; c.fillStyle = YEL; c.fillRect(d[0], -d[1] - 5, 10, 10); }); c.globalAlpha = 1;
        if (!p.dead) { c.save(); c.translate(p.x + PS / 2, -p.y); c.scale(1 + squash * .6, 1 - squash * .6); face(c, 0, -PS / 2, PS, p.rot, mode === 'done'); c.restore(); }
        bits.forEach(function (b) { c.globalAlpha = Math.max(0, b.l); c.fillStyle = b.c; c.fillRect(b.x - b.s / 2, -b.y - b.s / 2, b.s, b.s); }); c.globalAlpha = 1; c.restore();
        /* how far through the level they are */
        var bw = Math.min(360, W - 60); c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, (W - bw) / 2, 16, bw, 10, 5); c.fill(); q = Math.min(1, p.x / FLAG); c.fillStyle = YEL; rr(c, (W - bw) / 2, 16, Math.max(10, bw * q), 10, 5); c.fill(); if (best > p.x) { c.fillStyle = '#fff'; c.fillRect((W - bw) / 2 + bw * Math.min(1, best / FLAG) - 1.5, 12, 3, 18); }
      }
      function loop(t) { if (!live) return; requestAnimationFrame(loop); var d = Math.min(80, t - last); last = t; left += d; while (left >= 16.6) { left -= 16.667; tick(); } if (W) paint(t); }
      cv.parentNode.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; if (mode === 'play') { tap = 7; held = true; } });
      ['pointerup', 'pointercancel', 'blur'].forEach(function (n) { window.addEventListener(n, function () { held = false; }); }); document.addEventListener('visibilitychange', function () { held = false; });
      if (window.ResizeObserver) new ResizeObserver(size).observe(cv.parentNode); window.addEventListener('resize', size); size(); requestAnimationFrame(loop);
      return { start: function () { p = fresh(); trail = []; best = 0; V.score = V.crashes = 0; on('score', 0); on('crashes', 0); mode = 'play'; held = false; tap = 0; }, mode: function () { return mode; }, at: function () { return p; }, stop: function () { live = false; } };
    }
  };
})();
