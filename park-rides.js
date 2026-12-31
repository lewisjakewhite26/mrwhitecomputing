/* What each script does, step by step, and what guests think of it. Nothing here draws anything.
   A kit has fresh(item), begin(state, block, id, number) which gives back how long the block takes, during(state, dt), finish(state) and rate(state) */
(function () {
  'use strict';
  function cap(v) { return Math.max(0, Math.min(10, v)); }
  /* opens out the repeats, and remembers which block each step came from */
  function compile(code) {
    code = JSON.parse(JSON.stringify(code)).map(function (q) { return typeof q === 'string' ? { k: q } : q; }); var out = [], id = 0; (function number(l) { l.forEach(function (q) { q.id = id++; if (q.in) number(q.in); }); })(code);
    (function go(l) { l.forEach(function (q) { if (out.length > 600) return; if (!q.in) { out.push(q); return; } for (var i = 0; i < q.n; i++) { out.push(q); go(q.in); } }); })(code); return out;
  }
  function Run(kit, code, item) { this.kit = kit; this.ops = compile(code); this.at = -1; this.i = -1; this.left = .5; this.done = false; this.s = kit.fresh(item); }
  Run.prototype.tick = function (dt) {
    if (this.done) return; var s = this.s, op; this.left -= dt; s.time = (s.time || 0) + dt; this.kit.during(s, dt); if (s.fail && !s.over) { s.over = 1; this.left = Math.min(this.left, 2.8); } if (this.left > 0) return;
    if (s.fail || ++this.at >= this.ops.length) { this.i = -1; this.done = true; if (!s.fail) this.kit.finish(s); return; }
    op = this.ops[this.at]; this.i = op.id; this.left = this.kit.begin(s, op.k, op.id, op.n);
  };
  function mood(fun) { return fun >= 7 ? 'love' : fun >= 4.4 ? 'like' : 'fine'; }
  function bad(m, head, s) { return { mood: m, head: head, says: [s.fail || s], bars: [], ok: false }; }
  function good(s, fun, dull, sick, says) { fun = cap(fun - Math.max(0, sick - 5) * .7 - Math.max(0, dull - 4) * .4); var m = sick > 6.5 ? 'sick' : dull > 5 ? 'bored' : mood(fun); return { mood: m, says: says, fun: fun, bars: [['Excitement', fun, 1], ['Boredom', cap(dull)]].concat(sick >= 0 ? [['Nausea', cap(sick)]] : []), ok: m !== 'sick' && m !== 'bored', s: s }; }
  /* asking for money. Riders who have already gone home can't pay */
  function pay(s, i, n) { if (s.gone) s.late = 1; else s.price = (s.price || 0) + n; s.till = 1; return 1; }

  /* ---------- the gates ---------- */
  var GATE = {
    fresh: function () { return { lights: 0, flags: 0, open: 0, came: 0, fail: null }; },
    begin: function (s, b, i) { if (b === 'lights') s.lights = 1; if (b === 'flags') s.flags = 1; if (b === 'open') s.open = 1; if (b === 'guests') { s.came = 1; if (!s.open) { s.bump = 1; s.fail = { i: i, t: 'The guests walked up to the gates, but they were still shut.' }; return 3.2; } return 3.4; } return 1.5; },
    during: function () {}, finish: function (s) { if (!s.came) s.fail = { i: -1, t: s.open ? 'The gates are open, but nobody was let in.' : 'The gates are still shut and nobody was let in.' }; },
    rate: function (s) { return s.fail ? bad('no', 'Nobody got in', s) : { mood: 'like', head: 'Your park is open', says: [], text: 'Guests can come in now.', bars: [], ok: true }; }
  };

  /* ---------- the teacups. The speed goes from 1 to 10, and anything over 8 is more than riders can hold on for. Setting it takes no time, like in Scratch,
     so the ride only lasts if the script waits. w is how fast it's really turning, because it takes a moment to speed up and slow down ---------- */
  var STEP = .26, HOLD = STEP * 8.4;
  function moving(s) { return Math.abs(s.w) > .06; }
  function hurt(s, i, t) { s.fail = { i: i, t: t }; s.fall = 1; }
  var CUPS = {
    fresh: function () { return { speed: 0, dir: 1, w: 0, on: 0, got: 0, twirl: 0, move: 0, fast: 0, peak: 0, twirls: 0, swaps: 0, still: 0, set: -1, seats: 12, cap: 12, fail: null }; },
    begin: function (s, b, i, n) {
      s.twirl = 0; if (b === 'pay') return pay(s, i, n);
      if (b === 'on') { if (moving(s)) { hurt(s, i, 'The teacups were moving when riders tried to get on.'); return 2.6; } s.on = s.got = 1; return 2; }
      if (b === 'speed') { s.speed = n; s.set = i; return .35; } if (b === 'wait') return n; if (b === 'stop') { s.speed = 0; return .5 + Math.abs(s.w) / 1.5; }
      if (b === 'twirl') { s.twirl = 1; if (s.on) s.twirls++; return 3; }
      if (b === 'swap') { if (Math.abs(s.w) > STEP * 3.3 && s.on) { hurt(s, i, 'It changed direction while it was going fast, and riders were thrown about.'); s.dir *= -1; return 2.6; } if (moving(s) && s.on) s.swaps++; s.dir *= -1; return 1.2; }
      if (b === 'off') { if (s.on && moving(s)) { hurt(s, i, 'Riders had to get off while it was still moving.'); return 2.6; } if (s.on) s.gone = 1; s.on = 0; return 1.8; } return .15;
    },
    during: function (s, dt) {
      var want = s.dir * s.speed * STEP, grip = s.speed ? 1.1 : 1.5, v; s.w += Math.max(-dt * grip, Math.min(dt * grip, want - s.w)); v = Math.abs(s.w) / STEP; if (!s.on) return; if (!moving(s)) { if (!s.twirl) s.still += dt; return; }
      s.move += dt; s.peak = Math.max(s.peak, v); if (v > 4.4) s.fast += dt * (v > 6.4 ? 2.6 : 1); if (Math.abs(s.w) > HOLD && !s.fail) hurt(s, s.set, 'It got so fast that riders were thrown out of the cups.'); if (s.move > 60 && !s.fail) s.fail = { i: -1, long: 1, t: 'The ride had been going for a whole minute, and riders wanted to get off.' };
    },
    finish: function (s) { s.twirl = 0; if (s.on) s.fail = { i: -1, stuck: 1, t: s.speed ? 'The ride never stopped, so riders couldn’t get off.' : 'Nobody let the riders off.' }; },
    rate: function (s) {
      if (s.fail) return bad(s.fail.long ? 'bored' : s.fail.stuck ? 'no' : 'hurt', s.fail.long ? 'Riders got bored' : s.fail.stuck ? 'Riders are stuck' : 'That ride hurt', s);
      if (!s.got) return bad('no', 'Nobody got on', { i: -1, t: 'There were no riders on the teacups.' }); if (s.peak < .9 && !s.twirls) return bad('bored', 'Riders got bored', { i: -1, t: s.set > -1 ? 'It stopped again before the cups had time to get going.' : 'They got on and got off again, and the ride never moved.' });
      var peak = s.peak / 2, wait = Math.max(0, s.still - 6), fun = cap(peak * 1.05 + Math.min(2.8, s.move * .2) + [0, 1.7, 2.6, 2.8][Math.min(3, s.twirls)] + [0, 1.7, 2.4][Math.min(2, s.swaps)]), sick = cap(s.twirls * 1.9 + s.fast * .3 + s.swaps * .5), dull = cap(7.5 - Math.min(20, s.move) * .42 - peak * .7 - s.twirls * .9 - s.swaps * .9 + Math.max(0, s.move - 20) * .7 + wait * .8), says = [];
      if (sick > 6.5) says.push({ i: -1, t: s.twirls > 2 ? 'There was too much spinning.' : 'It went too fast for too long.' }); if (dull > 5) says.push({ i: -1, t: wait > 3 ? 'Riders sat still for ' + Math.round(s.still) + ' seconds.' : s.move > 20 ? 'The ride went on for too long.' : 'It was over before it got going.' });
      return good(s, fun, dull, sick, says);
    }
  };

  /* ---------- the helter skelter. Guests go down one at a time, and going too soon means a bump ---------- */
  var SLIDE = 3.4, GAP = 1.9;
  var HELTER = {
    fresh: function () { return { subs: [], sent: 0, last: -99, worst: 0, clock: 0, seats: 99, fail: null }; },
    begin: function (s, b, i, n) {
      if (b === 'pay') return pay(s, i, n); if (b === 'wait') return n;
      if (b === 'go') { var gap = s.clock - s.last; if (s.sent && gap < GAP) { s.fail = { i: i, t: 'The next guest went too soon and bumped into the one in front.' }; s.crash = 1; } if (s.sent) s.worst = Math.max(s.worst, gap); s.last = s.clock; s.sent++; s.subs.push({ t: 0, n: s.sent }); return s.fail ? 2.6 : .3; } return .15;
    },
    during: function (s, dt) { s.clock += dt; s.subs.forEach(function (q) { q.t += dt; }); if (s.tail) return; },
    finish: function (s) { s.cap = Math.min(30, s.sent); },
    rate: function (s) {
      if (s.fail) return bad('hurt', 'Two guests bumped', s); if (!s.sent) return bad('no', 'Nobody had a go', { i: -1, t: 'No guests went down the slide.' });
      var slow = Math.max(0, s.worst - 4), dull = (s.sent < 3 ? 4.2 - s.sent * .5 : 2) + slow * 1.1, says = []; if (dull > 5) says.push({ i: -1, t: 'Guests got bored in the queue. One of them waited ' + Math.round(s.worst) + ' seconds.' }); return good(s, 5 + Math.min(1.4, s.sent * .18) - slow * .3, dull, -1, says);
    }
  };

  /* ---------- the big wheel. It has 8 pods, and riders can only get on or off the one at the bottom. pos counts how many pods it has turned ---------- */
  var WHEEL = {
    fresh: function () { return { pos: 0, from: 0, to: 0, len: 1, p: 1, pods: [], rode: [], start: [], n: 0, top: 0, seats: 99, fail: null }; },
    begin: function (s, b, i, n) {
      s.from = s.pos = Math.round(s.to); var k = s.pos % 8; if (b === 'pay') return pay(s, i, n); if (b === 'wait') return n;
      if (b === 'turn') { s.to = s.from + n; s.len = Math.max(.9, n * .62); s.p = 0; return s.len; }
      if (b === 'on') { if (s.pods[k]) { s.fail = { i: i, t: 'There were already riders in the pod at the bottom.' }; return 2.2; } s.pods[k] = ++s.n; s.start[k] = s.pos; s.gone = 0; return .8; }
      if (b === 'off') { if (!s.pods[k]) { s.fail = { i: i, t: 'There was nobody in the pod at the bottom to let off.' }; return 2.2; } s.rode.push(s.pos - s.start[k]); s.pods[k] = 0; if (!s.pods.some(Boolean)) s.gone = 1; return .8; } return .15;
    },
    during: function (s, dt) { if (s.p < 1) { s.p = Math.min(1, s.p + dt / s.len); var u = s.p; s.pos = s.from + (s.to - s.from) * (u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u)); } },
    finish: function (s) { var left = s.pods.filter(Boolean).length; s.cap = s.n; if (left) s.fail = { i: -1, stuck: 1, t: left === 1 ? 'There were still riders in 1 pod at the end.' : 'There were still riders in ' + left + ' pods at the end.' }; },
    rate: function (s) {
      if (s.fail) return bad('no', s.fail.stuck ? 'Riders are stuck' : 'That didn’t work', s); if (!s.n) return bad('no', 'Nobody got on', { i: -1, t: 'There were no riders on the wheel.' });
      var trip = s.rode.reduce(function (a, b) { return a + b; }, 0) / s.rode.length, says = [], short = Math.min.apply(null, s.rode); if (short < 4) return bad('bored', 'Riders got bored', { i: -1, t: short ? 'Some riders got off before they’d reached the top.' : 'Some riders got off before the wheel had turned.' });
      var fun = 2.4 + Math.min(16, trip) * .26 + Math.min(8, s.n) * .16, dull = 4.6 - Math.min(16, trip) * .22 + Math.max(0, trip - 24) * .4; if (dull > 5) says.push({ i: -1, t: 'It went round too many times.' }); return good(s, fun, dull, -1, says);
    }
  };

  /* ---------- the burger van. Each thing it sells has its own script ---------- */
  var MENU = { drink: { name: 'Drink', a: 'a drink', fair: 2, b: 0, c: 0, d: 1 }, burger: { name: 'Burger', a: 'a burger', fair: 4, b: 1, c: 0, d: 0 }, cheese: { name: 'Cheeseburger', a: 'a cheeseburger', fair: 5, b: 1, c: 1, d: 0 }, double: { name: 'Double burger', a: 'a double burger', fair: 7, b: 2, c: 0, d: 0 }, meal: { name: 'Meal deal', a: 'a meal deal', fair: 6, b: 1, c: 0, d: 1 } };
  function many(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  var SELL = {
    fresh: function (item) { return { item: item, b: 0, c: 0, d: 0, act: '', p: 0, len: 1, given: 0, fail: null }; },
    begin: function (s, b, i, n) {
      var w = MENU[s.item]; s.act = b; s.p = 0; s.len = 1;
      if (b === 'pay') { if (s.given) { s.fail = { i: i, t: 'The guest already had their food, so they walked off without paying.' }; s.ran = 1; return 2.4; } s.price = (s.price || 0) + n; s.till = 1; if (s.price > w.fair * 2) { s.fail = { i: i, t: 'The guest thought £' + s.price + ' was too much for ' + w.a + ', and walked off.' }; s.ran = 1; return 2.4; } return s.len; }
      if (b === 'cook') { s.b += n; return s.len = 1.2 + n * .7; } if (b === 'pour') { s.d++; return s.len = 1.4; }
      if (b === 'cheese') { if (!s.b) { s.fail = { i: i, t: 'There was no burger to put the cheese on.' }; return 2; } s.c++; return .9; }
      if (b === 'hand') { if (s.given) { s.fail = { i: i, t: 'There was nothing left to hand over.' }; return 2; } var t = ''; if (!s.b && !s.d) t = 'There was nothing to hand over yet.'; else if (s.b < w.b) t = s.b ? 'They ordered ' + w.a + ', but only got ' + many(s.b, 'burger') + '.' : 'They ordered ' + w.a + ', but there was no burger.'; else if (s.d < w.d) t = 'They ordered ' + w.a + ', but there was no drink.'; else if (s.c < w.c) t = 'They ordered ' + w.a + ', but there was no cheese.'; else if (s.b > w.b) t = w.b ? 'They ordered ' + w.a + ', but got ' + many(s.b, 'burger') + '.' : 'They only ordered a drink, but got a burger too.'; else if (s.d > w.d) t = w.d ? 'They only wanted 1 drink.' : 'They didn’t order a drink.'; else if (s.c > w.c) t = w.c ? 'They only wanted 1 slice of cheese.' : 'They didn’t want cheese.'; if (t) { s.fail = { i: i, t: t }; return 2.2; } s.given = 1; return 1.2; } return .15;
    },
    during: function (s, dt) { s.p = Math.min(1, s.p + dt / s.len); },
    finish: function (s) { s.act = ''; if (!s.given) s.fail = { i: -1, t: s.price ? 'The guest paid, but never got ' + MENU[s.item].a.replace(/^a /, 'their ') + '.' : 'The guest waited and waited, and never got ' + MENU[s.item].a.replace(/^a /, 'their ') + '.' }; else if (!s.till) s.fail = { i: -1, t: 'The guest got their food, but nobody took any money.' }; },
    rate: function (s) { return s.fail ? bad('no', s.ran ? 'They walked off' : 'That’s not right yet', s) : { mood: 'like', head: 'Sold!'.replace('!', ''), says: [], fun: 6, bars: [], ok: true, s: s }; }
  };

  /* ---------- the guest counter, which is the one place with a variable. e holds a script for each event ---------- */
  var DAY = ['start', 'in', 'in', 'in', 'out', 'in', 'out'];
  function Count(e) { var o = []; this.ops = o; DAY.forEach(function (d) { o.push({ k: 'event', d: d }); compile(e[d] || []).forEach(function (q) { q.d = d; o.push(q); }); }); this.at = -1; this.i = -1; this.tab = 'start'; this.left = .6; this.done = false; this.s = { v: 5, real: 0, /* the sign still has yesterday's number on it */ fail: null, time: 0 }; }
  Count.prototype.tick = function (dt) { if (this.done) return; this.left -= dt; if (this.left > 0) return; var s = this.s, op = this.ops[++this.at]; if (!op) { this.i = -1; this.done = true; if (s.v !== s.real) s.fail = { i: -1, t: 'The sign says ' + s.v + ', but ' + (s.real === 1 ? 'there’s only 1 guest' : 'there are ' + s.real + ' guests') + ' in the park.' }; return; } this.tab = op.d; if (op.k === 'event') { this.i = -1; if (op.d === 'in') s.real++; if (op.d === 'out') s.real--; s.ev = op.d; s.evn = (s.evn || 0) + 1; this.left = op.d === 'start' ? .7 : 1.1; return; } this.i = op.id; if (op.k === 'set') s.v = op.n; if (op.k === 'change') s.v = s.v + op.n; this.left = .75; };
  var COUNT = { rate: function (s) { return s.fail ? bad('no', 'The sign is wrong', s) : { mood: 'love', head: 'The sign is right', says: [], text: 'You used a variable called guests to keep count.', bars: [], ok: true, s: s }; } };

  window.RIDES = { Run: Run, Count: Count, compile: compile, GATE: GATE, CUPS: CUPS, HELTER: HELTER, WHEEL: WHEEL, SELL: SELL, COUNT: COUNT, MENU: MENU, SLIDE: SLIDE, mood: mood };
})();
