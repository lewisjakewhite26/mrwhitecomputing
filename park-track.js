/* Turns a list of blocks into track, and works out how a train moves along it. Nothing here draws anything.
   Every piece starts and ends level, so any block can follow any other. Lengths are in metres. */
(function () {
  'use strict';
  var RISE = 12, TOP = 48, DS = .5, G = 14, CHAIN = 6.5, PUSH = 6, STATION = 16, FINISH = 22;
  function ease(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }

  /* Each maker walks along its piece in small steps. f is where the last piece ended: x, y, z and the way it faces */
  function put(out, x, y, z, T, U, kind) { out.push({ x: x, y: y, z: z, tx: T[0], ty: T[1], tz: T[2], ux: U[0], uy: U[1], uz: U[2], k: kind }); }
  function flat(f, len, kind) { var o = [], hx = Math.sin(f.a), hz = Math.cos(f.a); for (var d = .1; d <= len + .001; d += .1) put(o, f.x + hx * d, f.y, f.z + hz * d, [hx, 0, hz], [0, 1, 0], kind); return { p: o, end: { x: f.x + hx * len, y: f.y, z: f.z + hz * len, a: f.a } }; }
  /* Hills. legs is a list like [['climb', 2], ['drop', 1]]. It leans into each leg, holds steady until the height is right, and
     goes straight over from one to the next. A longer drop gets a gentler curve at the bottom, because the train is going faster */
  function hill(f, legs) {
    var A = legs.map(function (l) { return l[0] === 'climb' ? .62 : -1; }), L = [9], i, d, t, st = .05; for (i = 1; i < legs.length; i++) L.push(A[i] < 0 ? 14 : 22 * legs[i - 1][1]); L.push(A[A.length - 1] < 0 ? 11 * legs[legs.length - 1][1] : 9);
    function lean(k, d) { var a = k ? A[k - 1] : 0, b = k < A.length ? A[k] : 0; return a + (b - a) * ease(d / L[k]); }
    var got = A.map(function () { return 0; }); for (i = 0; i <= A.length; i++) for (d = st / 2; d < L[i]; d += st) { t = lean(i, d); var w = i === 0 ? 0 : i === A.length ? i - 1 : (t > 0) === (A[i] > 0) ? i : i - 1; got[w] += Math.sin(t) * st; }
    var o = [], hx = Math.sin(f.a), hz = Math.cos(f.a), x = 0, y = 0, n = 0, goal = 0; function go(t, leg) { var c = Math.cos(t), s = Math.sin(t); x += c * st; y += s * st; if (++n % 2) return; put(o, f.x + hx * x, f.y + y, f.z + hz * x, [hx * c, s, hz * c], [-hx * s, c, -hz * s], legs[leg][0]); o[o.length - 1].leg = leg; }
    for (i = 0; i <= A.length; i++) { for (d = st / 2; d < L[i]; d += st) { t = lean(i, d); go(t, i === 0 ? 0 : i === A.length ? i - 1 : (t > 0) === (A[i] > 0) ? i : i - 1); } if (i < A.length) { var h = RISE * legs[i][1] * (A[i] > 0 ? 1 : -1); goal += h; for (d = Math.max(0, (h - got[i]) / Math.sin(A[i])); d > 0; d -= st) go(A[i], i); } }
    o.forEach(function (q, j) { q.y += (goal - y) * (j + 1) / o.length; }); return { p: o, end: { x: f.x + hx * x, y: f.y + goal, z: f.z + hz * x, a: f.a } };
  }
  function turn(f, dir, many) {      // dir 1 is left. Curving in and out gently keeps the ride smooth
    var o = [], len = 15 * many + 6, st = .1, a = f.a, x = f.x, z = f.z, n = Math.round(len / st), sum = 0, i; function bend(d) { return Math.min(ease(d / 6), ease((len - d) / 6)); }
    for (i = 1; i <= n; i++) sum += bend(i * st) * st;
    for (i = 1; i <= n; i++) { var b = bend(i * st); a += dir * many * Math.PI / 2 * b * st / sum; x += Math.sin(a) * st; z += Math.cos(a) * st; var k = .85 * b, sx = Math.cos(a) * dir, sz = -Math.sin(a) * dir; put(o, x, f.y, z, [Math.sin(a), 0, Math.cos(a)], [sx * Math.sin(k), Math.cos(k), sz * Math.sin(k)], 'turn'); }
    return { p: o, end: { x: x, y: f.y, z: z, a: f.a + dir * many * Math.PI / 2 } };
  }
  /* a teardrop, wide at the bottom and tight at the top, which is how real ones keep the force on riders down */
  function ring(e) {
    var o = [], hx = Math.sin(e.a), hz = Math.cos(e.a), rx = -Math.cos(e.a), rz = Math.sin(e.a), big = 10, small = 3, r = 0, y = 0, n = 1600, i;
    for (i = 1; i <= n; i++) { var t = i / n * 2 * Math.PI, R = small + (big - small) * Math.pow((1 + Math.cos(t)) / 2, 3), dt = 2 * Math.PI / n, c = Math.cos(t), s = Math.sin(t); r += R * c * dt; y += R * s * dt; if (i % 5) continue; var w = 2.7 * ease(i / n); o.push([hx * r + rx * w, y, hz * r + rz * w, hx * c, s, hz * c, -hx * s, c, -hz * s]); }
    var p = []; o.forEach(function (q) { put(p, e.x + q[0], e.y + q[1], e.z + q[2], [q[3], q[4], q[5]], [q[6], q[7], q[8]], 'loop'); }); return { p: p, end: { x: e.x + hx * r + rx * 2.7, y: e.y, z: e.z + hz * r + rz * 2.7, a: e.a } };
  }
  function loop(f, n, a, b) { var A = flat(f, a ? 2 : 6, 'loop'), p = A.p, e = A.end; for (var i = 0; i < n; i++) { var q = ring(e); p = p.concat(q.p); e = q.end; } var B = flat(e, b ? 2 : 6, 'loop'); return { p: p.concat(B.p), end: B.end }; }
  var MAKE = { left: function (f, n) { return turn(f, 1, n); }, right: function (f, n) { return turn(f, -1, n); }, loop: loop, brakes: function (f) { return flat(f, 14, 'brakes'); } };

  var TRACK_EDGE = window.PARK_HUB ? -24 : 0;      // in the full game the rest of the park is behind the station
  function near(list, done, skip) { for (var i = 0; i < list.length; i += 8) { var p = list[i]; for (var j = 0; j < done.length - skip; j += 8) { var q = done[j], dx = p.x - q.x, dz = p.z - q.z, dy = p.y - q.y; if (dx * dx + dz * dz < 17 && Math.abs(dy) < 4.6) return true; } } return false; }

  /* Lays the blocks in order and stops at the first one that can't be built. team says which join a block is inside, or 0.
     Inside a join, blocks that are the same become one long piece, and climbs and drops run straight into each other */
  function build(blocks, team) {
    team = team || []; var s = flat({ x: 0, y: 1.2, z: -STATION, a: 0 }, STATION, 'station'), pts = s.p, f = s.end, bad = null, i = 0; pts.forEach(function (p) { p.b = -1; });
    while (i < blocks.length && !bad) {
      var b = blocks[i], g = team[i], j = i, why = '', at0 = i, m = null, hilly = b === 'climb' || b === 'drop', own, n; while (g && b !== 'brakes' && team[j + 1] === g && (blocks[j + 1] === b || hilly && (blocks[j + 1] === 'climb' || blocks[j + 1] === 'drop'))) j++;
      n = j - i + 1; if (hilly) {
        var h = f.y, legs = [], run = 0; for (var q = i; q <= j && !why; q++) { run = q > i && blocks[q] === blocks[q - 1] ? run + 1 : 1; if (blocks[q] === 'drop' && h < RISE) { why = run > 1 ? 'short' : 'ground'; at0 = q; } if (blocks[q] === 'climb' && h + RISE > TOP + 2) { why = 'high'; at0 = q; } h += blocks[q] === 'drop' ? -RISE : RISE; if (run > 1) { legs[legs.length - 1][1]++; } else legs.push([blocks[q], 1, q]); }
        if (!why) { m = hill(f, legs); own = function (p, k, all) { var l = legs[p.leg]; if (all[p.leg] === undefined) all[p.leg] = m.p.filter(function (z) { return z.leg === p.leg; }).length; p.nth = all['n' + p.leg] = (all['n' + p.leg] || 0) + 1; return l[2] + Math.min(l[1] - 1, Math.floor((p.nth - 1) / all[p.leg] * l[1])); }; }
      } else { m = MAKE[b](f, n, g && i && team[i - 1] === g, g && team[j + 1] === g); own = function (p, k) { return i + Math.min(n - 1, Math.floor(k / m.p.length * n)); }; }
      if (m && TRACK_EDGE && m.p.some(function (q) { return q.z < TRACK_EDGE; })) why = 'park'; else if (m && (near(m.p, pts, 50) || (b === 'left' || b === 'right') && n > 3)) why = 'crash';
      if (why) { bad = { i: at0, why: why }; break; }
      var all = {}; m.p.forEach(function (q, k) { q.b = own(q, k, all); }); pts = pts.concat(m.p); f = m.end; i = j + 1;
    }
    var e = flat(f, FINISH, 'finish'); e.p.forEach(function (q) { q.b = blocks.length; }); if (!bad && (near(e.p, pts, 50) || TRACK_EDGE && f.z < TRACK_EDGE + 24 && Math.cos(f.a) < -.5)) bad = { i: blocks.length - 1, why: 'end' };
    if (!bad || bad.why !== 'end') pts = pts.concat(e.p);
    /* evenly spaced points make the riding maths simple */
    var out = [], gone = 0, at = 0; out.push(pts[0]);
    for (i = 1; i < pts.length; i++) { var p = pts[i], q = pts[i - 1]; gone += Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z); if (gone - at >= DS) { at += DS; out.push(p); } }
    return { pts: out, len: (out.length - 1) * DS, bad: bad, n: blocks.length, end: f };
  }
  function at(tr, s) { var i = Math.max(0, Math.min(tr.pts.length - 1.001, s / DS)), k = Math.floor(i), u = i - k, p = tr.pts[k], q = tr.pts[k + 1], o = { k: p.k, b: p.b }; ['x', 'y', 'z', 'tx', 'ty', 'tz', 'ux', 'uy', 'uz'].forEach(function (n) { o[n] = p[n] + (q[n] - p[n]) * u; }); return o; }

  /* s is the front of the train. Only going downhill makes it fast, and only the climb has a chain to pull it up */
  var CARS = 4, GAP = 2.7;
  function start() { return { s: CARS * GAP + 2, v: 0, back: 0, done: false, stuck: null, top: 0, high: 0, g: 1, time: 0, slow: 0, air: 0, sick: 0, most: { up: [1, -1], lift: [1, -1], side: [0, -1], stop: 0, in: 0 }, slowAt: {} }; }
  function move(tr, t, dt) {
    if (t.done) return; var pull = 0, i, p, chain = false, front = at(tr, t.s); for (i = 0; i < CARS; i++) { p = at(tr, t.s - i * GAP); pull += p.ty / CARS; if (p.k === 'climb' && p.ty > .05) chain = true; }
    t.v -= G * pull * dt;
    if (t.back) { t.back += dt; t.v -= Math.sign(t.v) * Math.min(Math.abs(t.v), (Math.abs(pull) < .05 ? 7 : .5) * dt); if (t.back > 1 && Math.abs(t.v) < .25 && Math.abs(pull) < .12 || t.back > 9) { t.v = 0; t.done = true; } }
    else {
      t.v -= Math.sign(t.v) * (.17 + .0018 * t.v * t.v) * dt;
      if (chain && t.v < CHAIN) t.v = Math.min(CHAIN, t.v + (6 + G) * dt);
      if (front.k === 'brakes' && t.v > 7) { t.v = Math.max(7, t.v - 10 * dt); }
      if (front.k === 'finish') { var left = tr.len - 1.5 - t.s; if (left < .05) { t.v = 0; t.done = true; t.win = true; return; } if (!t.most.in) { t.most.in = t.v; t.most.stop = t.v * t.v / (2 * left) / G; } t.v = Math.min(t.v, Math.max(.5, t.most.in * Math.sqrt(left / (tr.len - 1.5 - (tr.len - FINISH))))); if (left > 3 && t.v < 4) t.v = 4; }
      else if (Math.abs(pull) < .03 && t.v < PUSH) t.v = Math.min(PUSH, t.v + 4 * dt);
      if (t.v < 0) { t.back = .001; t.stuck = front.b; }
    }
    t.s = Math.max(CARS * GAP, t.s + t.v * dt); t.top = Math.max(t.top, t.v); t.high = Math.max(t.high, front.y); feel(tr, t, dt);
  }
  /* What riders feel in the middle of the train. 1 g is sitting still */
  function feel(tr, t, dt) {
    var c = t.s - 1.5 * GAP, a = at(tr, c - 1.5), b = at(tr, c + 1.5), p = at(tr, c), v2 = t.v * t.v / 3, ax = (b.tx - a.tx) * v2 / G, ay = (b.ty - a.ty) * v2 / G + 1, az = (b.tz - a.tz) * v2 / G, m = t.most;
    var up = ax * p.ux + ay * p.uy + az * p.uz, rx = p.uy * p.tz - p.uz * p.ty, ry = p.uz * p.tx - p.ux * p.tz, rz = p.ux * p.ty - p.uy * p.tx, side = Math.abs(ax * rx + ay * ry + az * rz);
    t.g += (up - t.g) * Math.min(1, dt * 14); t.time += dt; if (t.back) return; if (t.g > m.up[0]) m.up = [t.g, p.b]; if (t.g < m.lift[0]) m.lift = [t.g, p.b]; if (side > m.side[0]) m.side = [side, p.b];
    if (t.g < .25 && t.v > 7) t.air += dt; if (side > .6) t.sick += (side - .6) * dt * 2.2; if (p.uy < 0) t.sick += dt * 1.1; if (p.k !== 'station' && p.k !== 'finish' && t.v < 8) { t.slow += dt * (p.k === 'climb' ? .45 : 1); t.slowAt[p.b] = (t.slowAt[p.b] || 0) + dt * (p.k === 'climb' ? .45 : 1); }
  }

  /* ---------- the marks out of 10, and what riders would say. Limits are a little inside the ones real coasters use ---------- */
  function rate(tr, t, blocks, team) {
    team = team || [];
    var m = t.most, mph = function (v) { return Math.round(v * 2.237); }, count = {}, kinds = 0, i, row = 1, dull = 0, longest = 1, rep = -1, says = [];
    blocks.forEach(function (b) { if (!count[b]) { count[b] = 0; if (b !== 'brakes') kinds++; } count[b]++; });
    for (i = 1; i < blocks.length; i++) { row = blocks[i] !== blocks[i - 1] || blocks[i] === 'brakes' ? 1 : team[i] && team[i] === team[i - 1] ? row : row + 1; if (row > longest) { longest = row; rep = i; } } if (longest > 2) dull += (longest - 2) * 1.3;
    var loops = count.loop || 0, turns = (count.left || 0) + (count.right || 0), fast = Math.max(0, t.time - t.slow - 4), clamp = function (v) { return Math.max(0, Math.min(10, v)); };
    dull = clamp(dull + t.slow / Math.max(6, t.time) * 9 + Math.max(0, 9 - t.time) * .8 + (loops || t.air > .4 ? 0 : 1.5) + (kinds < 3 ? 1.4 : 0) - 1);
    var sick = clamp(t.sick + loops * .9 + Math.max(0, loops - 2) * 1.4 + Math.max(0, m.up[0] - 4) * 1.2 + Math.max(0, turns - 3) * .5), fun = Math.min(3, mph(t.top) / 17) + [0, 1.5, 2.5, 3, 3.2][Math.min(4, loops)] + Math.min(1.6, turns * .5) + Math.min(1.5, t.air * 1.6) + Math.min(1.4, t.high / 22) + Math.min(1.2, fast / 10) + (kinds - 2) * .35;
    if (m.stop > .55) says.push({ k: 'hurt', i: blocks.length, t: 'The train was still going ' + mph(m.in) + ' mph when it reached the platform, so the stop hurt.' });
    if (m.up[0] > 5.5) says.push({ k: 'hurt', i: m.up[1], t: 'The train was going so fast ' + ({ loop: 'into the loop', drop: 'at the bottom of a drop', climb: 'into a climb', left: 'round a turn', right: 'round a turn' }[blocks[m.up[1]]] || 'here') + ' that riders were squashed into their seats at ' + m.up[0].toFixed(1) + ' g.' });
    if (m.lift[0] < -1.7) says.push({ k: 'hurt', i: m.lift[1], t: 'The train went over the top of a drop too fast, and riders were thrown up out of their seats.' });
    if (m.side[0] > 1.5) says.push({ k: 'hurt', i: m.side[1], t: 'The train took the turn too fast, and riders were thrown against the side.' });
    if (sick > 6.5) says.push({ k: 'sick', i: -1, t: loops > 2 ? 'There were too many loops.' : 'It threw riders around too much.' });
    if (dull > 5) { var big = -1, top = 0; Object.keys(t.slowAt).forEach(function (k) { if (t.slowAt[k] > top) { top = t.slowAt[k]; big = +k; } }); says.push(longest > 3 ? { k: 'bored', i: rep, t: 'The same thing happened ' + longest + ' times in a row.' } : t.slow > 4.5 ? { k: 'bored', i: big, t: 'The train spent too long going slowly.' } : { k: 'bored', i: -1, t: 'It was over before much had happened.' }); }
    says.sort(function (a, b) { return a.k === 'hurt' && b.k === 'hurt' ? a.i - b.i : 0; }); var hurt = says.some(function (q) { return q.k === 'hurt'; }); fun = clamp(fun - Math.max(0, dull - 4) * .5 - Math.max(0, sick - 5) * .6); if (hurt) fun = Math.min(fun, 2.5);
    var worst = says.length ? says[0].k : fun >= 7 ? 'love' : fun >= 4.4 ? 'like' : 'fine'; return { fun: fun, dull: dull, sick: sick, g: m.up[0], lift: m.lift[0], side: m.side[0], stop: m.stop, says: says, mood: worst };
  }
  window.TRACK = { build: build, at: at, start: start, move: move, rate: rate, DS: DS, CARS: CARS, GAP: GAP, STATION: STATION, FINISH: FINISH };
})();
