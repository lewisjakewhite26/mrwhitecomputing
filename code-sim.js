/* Works out what a stage program really does, without drawing it, so the tick list can test the program and not the blocks in it.
   CE_SIM(opts) plays the flag scripts in pretend time and returns a log. CE_TESTS are the checks the lessons use. */
(function (G) {
  'use strict';
  var W = 480, H = 360;
  function F(b, k) { return b.fields ? b.fields[k] : undefined; }
  function inner(b) { return b.inputs && b.inputs.DO && b.inputs.DO.block; }
  function next(b) { return b.next && b.next.block; }
  /* o.sprites [{id,x,y,dir,size}], o.saved {id: saved blocks}, o.topX where "go to the top" puts a sprite, o.start {id:{x}} */
  G.CE_SIM = function (o) {
    var S = {}, vars = {}, t = 0, log = [], over = null, backdrop = 0, steps = 0, threads = [], maxT = o.ms || 400000;
    o.sprites.forEach(function (d) { S[d.id] = { id: d.id, x: d.x || 0, y: d.y || 0, dir: d.dir || 0, size: d.size || 60, costume: 0 }; if (o.start && o.start[d.id]) Object.assign(S[d.id], o.start[d.id]); });
    function put(k, id, more) { log.push(Object.assign({ t: t, k: k, id: id }, more || {})); }
    function clamp(s) { s.x = Math.max(-W / 2 + 10, Math.min(W / 2 - 10, s.x)); s.y = Math.max(-H / 2 + 10, Math.min(H / 2 - 10, s.y)); }
    function touching(a, b) { var dx = a.x - b.x, dy = a.y - b.y; return Math.sqrt(dx * dx + dy * dy) < (a.size + b.size) * .35; }
    var was = { hit: false, low: false };
    /* each catch and each miss is logged once, when it starts and when it ends */
    function look() {
      if (!S.star || !S.bot) return; var hit = touching(S.star, S.bot), low = S.star.y <= -H / 2 + 24;
      if (hit !== was.hit) { put(hit ? 'catch' : 'caught', 'star', { v: Object.assign({}, vars) }); was.hit = hit; }
      if (low !== was.low) { put(low ? 'miss' : 'missed', 'star', { v: Object.assign({}, vars) }); was.low = low; }
    }
    function* run(b, s, rep) { while (b && !over) { yield* one(b, s, rep); b = next(b); } }
    function* one(b, s, rep) {
      var n = +F(b, 'N'), i;
      switch (b.type) {
        case 's_move': var r = s.dir * Math.PI / 180; s.x += Math.sin(r) * n; s.y += Math.cos(r) * n; clamp(s); put('move', s.id, { n: n, x: s.x, y: s.y }); yield 160; break;
        case 's_turn': s.dir += n; put('turn', s.id); yield 160; break;
        case 's_goto': s.x = +F(b, 'X'); s.y = +F(b, 'Y'); clamp(s); put('move', s.id, { n: 1, x: s.x, y: s.y }); yield 160; break;
        case 's_chx': s.x += n; clamp(s); look(); yield 120; break;
        case 's_chy': s.y += n; clamp(s); put('fall', s.id, { n: n }); look(); yield 120; break;
        case 's_top': s.x = o.topX === undefined ? 0 : o.topX; s.y = H / 2 - 20; look(); yield 60; break;
        case 's_edge': if (s.y <= -H / 2 + 24) yield* run(inner(b), s, rep); break;
        case 's_rand': s.x = 0; s.y = 0; look(); yield 160; break;
        case 's_say': put('say', s.id, { text: String(F(b, 'T') || '').trim(), s: +F(b, 'S') }); yield Math.max(0, +F(b, 'S')) * 1000; put('hush', s.id); break;
        case 's_costume': s.costume++; put('costume', s.id, { rep: rep }); yield 250; break;
        case 's_backdrop': backdrop++; put('backdrop', s.id); yield 250; break;
        case 's_wait': yield Math.max(0, +F(b, 'S')) * 1000; break;
        case 's_set': vars[F(b, 'V')] = n; put('set', s.id, { v: F(b, 'V'), n: n }); yield 60; break;
        case 's_change': vars[F(b, 'V')] = (vars[F(b, 'V')] || 0) + n; put('change', s.id, { v: F(b, 'V'), n: n }); yield 60; break;
        case 's_repeat': for (i = 0; i < n && !over; i++) { steps++; if (steps > 90000) return; yield* run(inner(b), s, n); } break;
        case 's_forever': while (!over) { yield* run(inner(b), s, rep); yield 40; } break;
        case 's_ifvar': var v = vars[F(b, 'V')] || 0, op = F(b, 'OP') || '<'; if (op === '<' ? v < n : op === '>' ? v > n : v === n) yield* run(inner(b), s, rep); break;
        case 's_end': over = F(b, 'R') || 'win'; break;
        case 's_if': var other = S[F(b, 'T')]; if (other && other !== s && touching(s, other)) yield* run(inner(b), s, rep); break;
      }
    }
    var hats = 0, taps = (o.taps || []).slice().sort(function (a, b) { return a.at - b.at; });
    Object.keys(o.saved || {}).forEach(function (id) { if (!S[id]) return; (((o.saved[id] || {}).blocks || {}).blocks || []).forEach(function (h) { if (h.type !== 's_flag') return; hats++; threads.push({ at: 0, g: run(next(h), S[id], 0) }); }); });
    /* a pretend finger: each tap starts that sprite's tap scripts, if the tap is next */
    function tap(p) { t = Math.max(t, p.at); put('tap', p.id, { v: Object.assign({}, vars) }); (((o.saved[p.id] || {}).blocks || {}).blocks || []).forEach(function (h) { if (h.type === 's_tap') threads.push({ at: t, g: run(next(h), S[p.id], 0) }); }); }
    while ((threads.length || taps.length) && !over && t < maxT && steps++ < 90000) {
      var q = 0, i; if (taps.length && (!threads.length || taps[0].at <= Math.min.apply(null, threads.map(function (z) { return z.at; })))) { tap(taps.shift()); continue; } for (i = 1; i < threads.length; i++) if (threads[i].at < threads[q].at) q = i;
      t = threads[q].at; var r = threads[q].g.next(); if (r.done) threads.splice(q, 1); else threads[q].at = t + r.value;
    }
    return { log: log, over: over, vars: vars, sprites: S, backdrop: backdrop, hats: hats, t: t, all: function (k, id) { return log.filter(function (e) { return e.k === k && (!id || e.id === id); }); } };
  };

  /* ---------- the checks. Each gets x: { plain, caught, missed } runs, worked out when they're needed, and its own settings ---------- */
  function steady(run, v, by, k) { /* every catch (or miss) changes v by exactly this much, and nothing in between does */
    var at = run.all(k).map(function (e) { return e.v[v] === undefined ? 0 : e.v[v]; }); if (!at.length) return false;
    for (var i = 1; i < at.length; i++) if (at[i] - at[i - 1] !== by) return false; return at.length > 2 || (run.vars[v] || 0) - at[at.length - 1] === by;
  }
  function still(run, v) { var c = run.log.filter(function (e) { return e.k === 'change' && e.v === v; }); return !c.length; }
  G.CE_TESTS = {
    moves: function (x, c) { return x.plain.all('move', c.id).some(function (e) { return Math.abs(e.n) >= (c.n || 1); }); },
    speaks: function (x, c) { return x.plain.all('say', c.id).some(function (e) { return e.text && e.s > 0; }); },
    movesThenSpeaks: function (x, c) { var m = x.plain.all('move', c.id), s = x.plain.all('say', c.id).filter(function (e) { return e.text && e.s > 0; }); return !!m.length && !!s.length && s[0].t >= m[m.length - 1].t; },
    speaksAfter: function (x, c) { var m = x.plain.all('move', c.who), s = x.plain.all('say', c.id).filter(function (e) { return e.text && e.s > 0; }); return !!m.length && !!s.length && s[0].t >= m[m.length - 1].t + 160; },
    dances: function (x, c) { return x.plain.all('costume', c.id).filter(function (e) { return e.rep > 1; }).length >= c.n; },
    backdrop: function (x) { return x.plain.backdrop > 0; },
    reaches: function (x, c) { var a = x.plain.sprites[c.id], b = x.plain.sprites[c.to]; return x.plain.all('move', c.id).length > 0 && Math.hypot(a.x - b.x, a.y - b.y) <= c.near; },
    greets: function (x, c) { var b = x.plain.sprites[c.to], m = x.plain.all('move', c.who).filter(function (e) { return Math.hypot(e.x - b.x, e.y - b.y) <= c.near; })[0], s = x.plain.all('say', c.id).filter(function (e) { return e.text && e.s > 0; }); return !!m && !!s.length && s[0].t >= m.t + 160; },
    looksNew: function (x, c) { return x.plain.backdrop % c.backdrops !== 0 || Object.keys(c.costumes).some(function (id) { return x.plain.sprites[id] && x.plain.sprites[id].costume % c.costumes[id] !== 0; }); },
    startsAt: function (x, c) { return [x.caught, x.missed].every(function (r) { var s = r.log.filter(function (e) { return e.k === 'set' && e.v === c.v; }); return s.length > 0 && s.every(function (e) { return e.t < 1500; }) && s[s.length - 1].n === c.n && s.length < 3; }); },
    catchAdds: function (x, c) { return steady(x.caught, c.v, c.n, 'catch') && still(x.missed, c.v); },
    missTakes: function (x, c) { return steady(x.missed, c.v, -c.n, 'miss') && still(x.caught, c.v); },
    winsAt: function (x, c) { return x.caught.over === 'win' && x.caught.vars.score === c.n && x.caught.all('catch').length > 0; },
    wins: function (x) { return x.caught.over === 'win' && x.caught.all('catch').length > 0 && x.caught.vars.score > 0; },
    losesAt: function (x, c) { return x.missed.over === 'lose' && x.missed.vars.lives === 0 && x.missed.all('miss').length >= (c.n || 1); },
    /* lesson 4, where sprites are tapped */
    tapSets: function (x, c) { return [x.stars, x.bombs].every(function (r) { var s = r.log.filter(function (e) { return e.k === 'set' && e.v === c.v; }); return s.length > 0 && s.length < 3 && s.every(function (e) { return e.t < 1500; }) && s[s.length - 1].n === c.n; }); },
    tapAdds: function (x, c) { var r = x[c.run], at = r.all('tap').map(function (e) { return e.v[c.v] || 0; }); for (var i = 1; i < at.length; i++) if (at[i] - at[i - 1] !== c.n) return false; return at.length > 1 && still(x[c.run === 'stars' ? 'bombs' : 'stars'], c.v); },
    tapEnds: function (x) { return x.bombs.over === 'lose' && x.bombs.vars.lives === 0; },
    fallsAt: function (x, c) { var f = x.missed.all('fall', 'star'); return f.length > 0 && f.every(function (e) { return e.n === -c.n; }); }
  };
  /* runs are only worked out when a check asks for them */
  G.CE_RUNS = function (sprites, saved) {
    var memo = {}; function lazy(k, f) { return { enumerable: true, get: function () { return memo[k] || (memo[k] = f()); } }; }
    return Object.defineProperties({}, {
      plain: lazy('plain', function () { return G.CE_SIM({ sprites: sprites, saved: saved }); }),
      caught: lazy('caught', function () { return G.CE_SIM({ sprites: sprites, saved: saved, topX: 0 }); }),
      stars: lazy('stars', function () { return G.CE_SIM({ sprites: sprites, saved: saved, ms: 15000, taps: [2000, 4000, 6000, 8000].map(function (t) { return { at: t, id: 'star' }; }) }); }),
      bombs: lazy('bombs', function () { return G.CE_SIM({ sprites: sprites, saved: saved, ms: 15000, taps: [2000, 4000, 6000, 8000, 10000].map(function (t) { return { at: t, id: 'bomb' }; }) }); }),
      missed: lazy('missed', function () { return G.CE_SIM({ sprites: sprites, saved: saved, topX: 170, start: { bot: { x: -200 } } }); })
    });
  };
})(typeof window === 'undefined' ? globalThis : window);
