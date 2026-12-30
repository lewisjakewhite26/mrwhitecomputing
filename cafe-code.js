/* The pupil's program for the full screen coffee shop game: separate scripts that start when something happens, like Scratch.
   Only the scripts for the step they are on are shown (C.view). The rest are still there and still running.
   One program, two ways to write it: blocks you drag, or Python you type. Wrong code runs, and the shop shows what it does.
   window.CODE: v (the variables), sim() for checking an idea without touching the shop, and hooks the quests listen to. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, SHOP = window.SHOP; if (!SHOP) return;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); } function mk(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }
  var VARS = ['cash', 'coffees', 'cakes', 'toasties', 'price', 'cake_price', 'toast_price', 'speed', 'make_time', 'toast_time', 'tray', 'queue', 'max_carry', 'level_cost', 'cake_level_cost', 'order_coffees', 'order_cakes', 'order_toasties', 'sale', 'bonus'], CMP = { '>': 'is more than', '<': 'is less than', '==': 'is exactly', '>=': 'is at least', '<=': 'is at most' };
  var HATS = { start: ['When the game starts', 'on_start'], drag: ['When you drag across the shop', 'on_drag'], machine: ['When you stand at the machine', 'at_machine'], serve: ['When you serve a customer', 'on_serve'], buyspeed: ['When you buy more speed', 'buy_speed'], buycarry: ['When you pay to carry more', 'buy_carry'], buyprice: ['When you put your price up', 'buy_price'], buymachine: ['When you buy a faster machine', 'buy_machine'], fridge: ['When you stand at the cake fridge', 'at_fridge'], cake: ['When somebody asks for a cake', 'on_cake'], levelup: ['When you level up your coffee', 'level_up_coffee'], cakeup: ['When you level up your cakes', 'level_up_cakes'], grill: ['When you stand at the grill', 'at_grill'], toast: ['When somebody asks for a toastie', 'on_toastie'], order: ['When somebody has a big order', 'on_big_order'], till: ['When somebody pays you', 'on_payment'], happy: ['When a customer’s happy', 'on_happy'], arrive: ['When a customer walks in', 'on_arrive'], ten: ['Every 10 seconds', 'every_10_seconds'], open: ['When the shop opens', 'on_open'], staff: ['When your barista starts work', 'on_barista_start'], helper: ['When your cake helper starts work', 'on_helper_start'] }, ORDER = Object.keys(HATS);
  /* scripts that start by themselves and carry on, instead of waiting for you to do something */
  var AUTO = { start: 1, open: 1, staff: 1, helper: 1 }, WHO = { staff: 'barista', helper: 'helper' }, PLACE = { machine: 'the machine', counter: 'the counter', fridge: 'the fridge' }, GOES = { staff: ['machine', 'counter'], helper: ['fridge', 'counter'] }, cur = '';
  var uid = 1; function node(op, a, body, other) { var n = { id: uid++, op: op, a: a.slice() }; if (op === 'if' || op === 'loop' || op === 'ifelse') n.body = body || []; if (op === 'ifelse') n.other = other || []; return n; } function plain(P) { return JSON.stringify(P.map(function (s) { return [s.hat, s.body.map(function f(n) { return [n.op, n.a, n.body ? n.body.map(f) : 0, n.other ? n.other.map(f) : 0]; })]; })); }

  var P = [], C = { view: null, v: {}, log: {}, most: 1, vars: VARS.slice(), on: function () {}, skew: 0, now: function () { return performance.now() + C.skew; } };
  function seen(L) { return L.filter(function (s) { return !C.view || C.view.indexOf(s.hat) >= 0; }); }
  function script(h) { return P.filter(function (s) { return s.hat === h; })[0]; }

  /* ================= running it ================= */
  function val(x, v) { if (typeof x === 'number') return x; if (x === null || x === undefined) return undefined; var m = x[0] === '-'; if (m) x = x.slice(1); return v[x] === undefined ? undefined : m ? -v[x] : v[x]; }
  function* exec(body, E) {
    for (var i = 0; i < body.length; i++) {
      var n = body[i], a = n.a, x, l; E.see(n); if (E.hold && (x = E.hold(n))) { E.beat++; yield x; } if (a.indexOf(null) >= 0) { E.oops(n, 'Tap the ? in this block and choose what goes there.'); continue; }
      if (n.op === 'set') { x = val(a[1], E.v); if (x === undefined) E.oops(n, unset(a[1])); else E.put(n, a[0], x); }
      else if (n.op === 'change') { x = val(a[1], E.v); if (x === undefined) E.oops(n, unset(a[1])); else if (E.v[a[0]] === undefined) E.oops(n, unset(a[0])); else E.put(n, a[0], E.v[a[0]] + x); }
      else if (n.op === 'mul') { x = val(a[1], E.v); if (x === undefined) E.oops(n, unset(a[1])); else if (E.v[a[0]] === undefined) E.oops(n, unset(a[0])); else E.put(n, a[0], E.v[a[0]] * x); }
      else if (n.op === 'times') { x = val(a[1], E.v); l = val(a[2], E.v); if (x === undefined || l === undefined) E.oops(n, unset(x === undefined ? a[1] : a[2])); else if (E.v[a[0]] === undefined) E.oops(n, unset(a[0])); else E.put(n, a[0], E.v[a[0]] + x * l); }
      else if (n.op === 'party' || n.op === 'cheer') { if (E.act) E.act(n); }
      else if (n.op === 'walk') { if (E.v.speed === undefined) E.oops(n, unset('speed')); else E.walk(a[0] === 'towards' ? E.v.speed : -E.v.speed); }
      else if (n.op === 'wait') { x = val(a[0], E.v); if (x === undefined) E.oops(n, unset(a[0])); else { E.beat++; yield E.wait(n, x); } }
      else if (n.op === 'bring') E.bring(n);
      else if (n.op === 'goto') { x = E.goto(n, a[0]); if (x) { E.beat++; yield x; } }
      else if (n.op === 'loop') { if (E.once && E.once(n)) { yield* exec(n.body, E); return; } for (;;) { l = E.beat; yield* exec(n.body, E); if (E.beat === l) yield E.tick(); } }
      else if (n.op === 'if' || n.op === 'ifelse') { x = val(a[2], E.v); l = val(a[0], E.v); if (l === undefined || x === undefined) E.oops(n, unset(l === undefined ? a[0] : a[2])); else if (a[1] === '>' ? l > x : a[1] === '<' ? l < x : a[1] === '==' ? l === x : a[1] === '>=' ? l >= x : l <= x) yield* exec(n.body, E); else if (n.other) yield* exec(n.other, E); }
    }
  }
  function unset(x) { return 'You haven’t set ' + String(x).replace('-', '') + ' yet.'; }
  /* try somebody's whole shift, or the doors, against a clock. It keeps the first thing that would go wrong and the block that did it.
     drain empties the queue partway through, to see if the script carries on afterwards */
  C.shift = function (h, v, span, drain) {
    var s = C.script(h), E = { v: Object.assign({}, v), t: 0, at: '', here: 0, beat: 0, bad: 0, bring_: [], walks: 0, made: 0, gave: 0, paid: 0, carried: 0, prob: null, full: 0 }; function prob(k, n) { if (!E.prob) E.prob = { k: k, n: n, here: E.here, at: E.at, waitN: E.here > 0 ? E.waitN : null, walks: E.walks, made: E.made }; }
    E.see = function () {}; E.oops = function (n) { E.bad++; prob('gap', n); }; E.walk = function () {}; E.tick = function () { return .1; }; E.wait = function (n, x) { x = Math.max(0, x); E.here += x; E.waitN = n; return x; };
    E.goto = function (n, to) { var same = E.at === to; E.at = to; E.here = 0; E.waitN = null; E.walks++; if (h !== 'staff' || to === 'fridge') { prob('place', n); E.at = ''; } if (to === 'counter' && E.v.tray > 0) E.carried++; return same ? .05 : 1.5; };
    E.bring = function (n) { if (h === 'staff') { prob('bring', n); return; } if (E.v.queue >= 6) { E.full++; return; } E.bring_.push(E.t); if (E.v.queue !== undefined) E.v.queue++; };
    E.put = function (n, k, x) {
      var old = E.v[k] || 0; if (h !== 'staff') { E.v[k] = x; return; }
      if (k === 'tray' && x > old) { if (E.at !== 'machine') return prob('away', n); if (E.here < v.need) return prob('early', n); if (x - old > 1) return prob('two', n); if (old >= 6) return; E.made++; E.here = 0; E.v.tray = x; }
      else if (k === 'tray' && x < old) { if (E.at !== 'counter') return prob('off', n); if (x < 0) return prob('empty', n); if (old - x > 1) return prob('many', n); E.gave++; E.v.tray = x; }
      else if (k === 'cash') { if (E.at !== 'counter') return prob('till', n); if (x < old) return prob('spend', n); if (x - old !== E.v.price) return prob('pay', n); E.paid++; E.v.cash = x; }
      else if (k === 'coffees') prob('arms', n); else if (k !== 'tray') E.v[k] = x;
    };
    if (s) { var g = exec(s.body, E), q, i = 0, out = false; while (E.t < span && i++ < 1500) { q = g.next(); if (q.done) { E.done = 1; break; } E.t += Math.max(.02, q.value); if (drain && !out && E.t > span / 2) { out = true; E.first = E.bring_.length; E.v.queue = 2; } } }
    E.any = !!(s && s.body.length); return E;
  };
  /* the cake helper's shift. Somebody always wants a cake, and it keeps the first thing that would go wrong */
  C.duty = function (v, span) {
    var s = C.script('helper'), E = { v: Object.assign({ cash: 100, cakes: 0, cake_price: 3 }, v), t: 0, at: '', beat: 0, bad: 0, trays: 0, gave: 0, paid: 0, spent: 0, got: 0, low: 0, prob: null }; function prob(k, n) { if (!E.prob) E.prob = { k: k, n: n, at: E.at, cakes: E.v.cakes }; }
    E.see = E.walk = function () {}; E.oops = function (n) { E.bad++; prob('gap', n); }; E.tick = function () { return .1; }; E.wait = function (n, x) { return Math.max(0, x); }; E.bring = function (n) { prob('bring', n); };
    E.goto = function (n, to) { var same = E.at === to; E.at = to; if (to === 'machine') prob('place', n); return same ? .05 : 1.5; };
    E.put = function (n, k, x) {
      var old = E.v[k] || 0; if (x === old) return;
      if (k === 'cakes' && x > old) { if (E.at !== 'fridge') return prob('away', n); if (x - old !== 6) return prob('tray', n); if (old > 3) return prob('full', n); E.got++; E.v.cakes = x; } else if (k === 'cakes') { if (E.at !== 'counter') return prob('off', n); if (x < 0) return prob('empty', n); if (old - x > 1) return prob('many', n); E.gave++; E.v.cakes = x; }
      else if (k === 'cash' && x < old) { if (E.at !== 'fridge') return prob('spend', n); if (old - x !== 6) return prob('cost', n); E.spent++; E.v.cash = x; } else if (k === 'cash') { if (E.at !== 'counter') return prob('till', n); if (x - old !== E.v.cake_price) return prob('pay', n); E.paid++; E.v.cash = x; } else prob('other', n);
    };
    if (s) { var g = exec(s.body, E), q, i = 0; while (E.t < span && i++ < 3000 && !E.prob) { q = g.next(); if (q.done) { E.done = 1; break; } E.t += Math.max(.02, q.value); if (Math.abs(E.spent - E.got) > 1 || Math.abs(E.gave - E.paid) > 1) break; if (v && v.eat && E.at !== 'counter' && E.v.cakes && i % 3 === 0) E.v.cakes--; } }
    E.any = !!(s && s.body.length); return E;
  };
  /* try a script on made-up numbers, with nothing happening in the shop */
  C.sim = function (h, v) { var s = script(h), E = { beat: 0, tick: function () { return 0; }, once: function () { return true; }, bring: function () { E.acts++; }, goto: function () { return 0; }, v: Object.assign({}, v), waited: 0, walked: 0, bad: 0, acts: 0, act: function () { E.acts++; }, see: function () {}, oops: function () { E.bad++; }, put: function (n, k, x) { if (E.first === undefined && (k === 'coffees' || k === 'toasties')) E.first = E.waited; E.acts++; E.v[k] = x; }, walk: function (x) { E.walked = x; }, wait: function (n, x) { E.waited += x; return 0; } }; if (s) { var g = exec(s.body, E), k = 0; while (!g.next().done && k++ < 200); } E.any = !!(s && s.body.length); return E; };

  var runs = {}, inside = {}, ctx = '', KEEP = 'shop:cafe', told = {}, COST = {}, NAME = { buyspeed: 'speed', buycarry: 'max_carry', buyprice: 'price', buymachine: 'make_time' }, LIM = { speed: 'speed', max_carry: 'carry', price: 'price', make_time: 'make_time' }, GO = { make_time: -1 };
  C.cost = COST; C.clear = function () { var o = C.v.coffees; C.v.coffees = 0; mon('coffees', -o, o); };
  function fresh() { return { since: {}, earned: 0, drag: 0, moved: 0, back: 0, sold: 0, paid: 0, air: 0, brought: 0, greeted: 0, full: 0, trayed: 0, staffSold: 0, staffPaid: 0, staffCash: 0, kept: 0, dear: 0, made: 0, spilt: 0, trays: 0, helped: 0, cakesold: 0, toastsold: 0, orders: 0, bought: {}, tried: {}, broke: 0 }; }
  C.bump = null; var paidNow = 0, tenT = 0;
  var quiet = false;
  function oops(n, t) { if (quiet) return; var now = performance.now(); C.log.since.oops = 1; C.bump = { n: n, t: t, at: C.now() }; if (n) { var e = el(n.id); if (e) { e.classList.add('oops'); setTimeout(function () { e.classList.remove('oops'); }, 900); } } told.t = now; }
  /* one script for everything that gets paid, once they've got the bigger shop */
  function take(g) { if (!C.lim.big || !script('till')) return g; var o = C.sim('till', Object.assign({}, C.v, { sale: g })); return Math.max(0, Math.min(g * C.v.bonus, Math.round(o.v.sale) || 0)); }
  C.take = take;
  function owed() { var v = C.v; return ctx === 'serve' ? v.price : ctx === 'cake' ? v.cake_price : ctx === 'toast' ? v.toast_price : ctx === 'order' ? (v.order_coffees * v.price || 0) + (v.order_cakes * v.cake_price || 0) + (v.order_toasties * v.toast_price || 0) : /^(happy|arrive|ten)$/.test(ctx) ? C.tip() : 0; }
  /* the most their own upgrade can hand over in one go, so that nobody can type in a million */
  C.tip = function () { return Math.max(5, C.v.price || 0); };
  var OWN = { price: 'levelup', level_cost: 'levelup', cake_price: 'cakeup', cake_level_cost: 'cakeup' }, STOCK = { cakes: ['fridge', 'You only get cakes from the fridge.'], toasties: ['grill', 'Toasties only come from the grill.'] };
  function put(n, k, x) {
    var v = C.v, old = v[k] || 0, up = x > old, g; x = Math.round(x * 100) / 100; if (x === old && k !== 'speed') return;
    if (/^(queue|order_\w+|toast_price|toast_time|bonus|sale)$/.test(k)) { oops(n, 'This script can’t change ' + k + '.'); return; }
    if (k === 'tray') {
      if (ctx !== 'staff') { oops(n, 'Only your barista’s script can change tray.'); return; } var at = SHOP.at('staff');
      if (up) { if (at !== 'machine') { oops(n, 'Your barista can’t pick up a coffee until they’re at the machine.'); return; } if (here < C.lim.make_time) { oops(n, 'The machine hasn’t finished making that coffee yet.'); return; } if (x - old > 1) { oops(n, 'The machine only makes 1 coffee at a time.'); return; } if (old >= 6) return; here = 0; C.log.trayed++; }
      else { if (at !== 'counter') { oops(n, 'Your barista can’t hand over a coffee until they’re at the counter.'); return; } if (x < 0) { oops(n, 'Your barista hasn’t got a coffee to hand over.'); return; } if (old - x > 1) { oops(n, 'Each customer only wants 1 coffee.'); return; } if (!SHOP.sell('cup', 1, 'staff')) return; C.log.staffSold++; }
      v.tray = x; SHOP.tray(x); mon(k, x - old, old); return;
    }
    if (ctx === 'staff') { if (k !== 'cash' || !up) { oops(n, 'Your barista can’t change that.'); return; } if (SHOP.at('staff') !== 'counter' || x - old > v.price + .01) { oops(n, 'Nobody can pay your barista here.'); return; } if (!SHOP.sell('cash', x - old, 'staff')) return; g = take(x - old); v.cash = old + g; C.log.earned += g; C.log.staffPaid++; mon(k, g, old); return; }
    if (ctx === 'helper') {
      var w = SHOP.at('helper'); if (k === 'cash' && !up) { if (w !== 'fridge' || old < old - x) { oops(n, 'Your helper can only buy cakes at the fridge.'); return; } v.cash = x; SHOP.spend('fridge'); } else if (k === 'cakes' && up) { if (w !== 'fridge') { oops(n, 'Your helper isn’t at the fridge.'); return; } v.cakes = Math.min(12, x); SHOP.stock('cakes', v.cakes, 'fridge'); C.log.helped++; }
      else if (k === 'cakes') { if (w !== 'counter' || x < 0 || !SHOP.sell('cup', 1, 'helper')) { oops(n, 'Your helper can’t hand over a cake here.'); return; } v.cakes = x; SHOP.stock('cakes', x); } else if (k === 'cash') { if (w !== 'counter' || x - old > v.cake_price + .01 || !SHOP.sell('cash', x - old, 'helper')) { oops(n, 'Nobody can pay your helper here.'); return; } g = take(x - old); v.cash = old + g; C.log.earned += g; mon(k, g, old); return; } else { oops(n, 'Your helper can’t change that.'); return; }
      mon(k, v[k] - old, old); return;
    }
    if (k === 'cash' && x < 0 && !NAME[ctx] && ctx !== 'fridge' && ctx !== 'cakeup') x = Math.min(0, old);               // a faulty script can empty the till, but never put them in debt
    if (k === 'cash' && up) { g = owed(); if (!g) { oops(n, 'Money only comes in when you serve a customer.'); return; } if (x - old > g + .01 - (paidNow || 0)) { oops(n, /^(happy|arrive|ten)$/.test(ctx) ? 'Your upgrade can only give you up to £' + g + ' each time.' : 'That customer will only pay £' + g + '.'); return; } if (!/^(happy|arrive|ten)$/.test(ctx)) { paidNow = (paidNow || 0) + x - old; x = old + take(x - old); } }
    if (k === 'coffees' && up && ctx !== 'machine') { oops(n, 'Coffees only come from the machine.'); return; }
    if (STOCK[k]) { if (up && ctx !== STOCK[k][0]) { oops(n, STOCK[k][1]); return; } if (!up && x < 0 && ctx === 'order') x = 0; if (up) x = Math.min(k === 'cakes' ? 30 : 6, x); }
    if (k === 'speed') { if (x < 0) { oops(n, 'speed can’t go below 0.'); return; } if (ctx === 'buyspeed' && x > C.lim.speed + 1) { oops(n, 'You can only go up by 1 level at a time.'); return; } if (ctx !== 'start' && ctx !== 'buyspeed') { oops(n, 'Your speed only changes in the Office.'); return; } }
    if (/^(price|make_time|max_carry|level_cost|cake_price|cake_level_cost)$/.test(k) && NAME[ctx] !== k && OWN[k] !== ctx) { oops(n, 'This script can’t change ' + k + '.'); return; }
    if (k === 'max_carry' && x < 0) { oops(n, 'max_carry can’t go below 0.'); return; }
    if (k === 'make_time' && x < 1) { oops(n, 'The machine can’t go any faster than 1 second.'); return; }
    if (k === 'price' && x < 0) { oops(n, 'Nobody can pay less than nothing.'); return; }
    v[k] = x; if (ctx === 'start' && SET3.indexOf(k) >= 0) return; if (k === 'cash' && up) C.log.earned += x - old; if (k === 'coffees') { if (up) C.log.made += x - old; SHOP.arms(x, ctx); } if (STOCK[k]) SHOP.stock(k, Math.max(0, x), up ? STOCK[k][0] : ''); if (k === 'cash' && !up && ctx === 'fridge') SHOP.spend('fridge'); mon(k, x - old, old);
  }
  /* what the shop does when a script reaches one of the later blocks */
  var here = 0, ctxBought = false, WHERE = { drag: 1, machine: 1, serve: 1, buyspeed: 1, buycarry: 1, buyprice: 1, buymachine: 1, fridge: 1, cake: 1, levelup: 1, cakeup: 1, grill: 1, toast: 1, order: 1, till: 1, happy: 1, arrive: 1, ten: 1 };
  var LIVE = { get v() { return C.v; }, beat: 0, tick: function () { return .03; },
    once: function (n) { if (!WHERE[ctx] || ctx === 'machine') return false; oops(n, 'This script doesn’t need forever, because it already runs again every time.'); return true; },
    /* nobody can finish a sale until there is somebody to sell to, so your barista stands at the counter and waits */
    hold: function (n) { var w = ctx, k, m = n.a[0], less = n.op !== 'set' && (typeof n.a[1] === 'number' ? n.a[1] < 0 : String(n.a[1])[0] === '-'); if (w !== 'staff' && w !== 'helper' || !/^(set|change)$/.test(n.op)) return null; if (w === 'helper' && m === 'cash' && less) return C.v.cash >= 6 ? null : { until: function () { return C.v.cash >= 6; } }; if (SHOP.at(w) !== 'counter') return null; k = m === (w === 'staff' ? 'tray' : 'cakes') ? 'cup' : m === 'cash' ? 'cash' : ''; if (!k || k === 'cup' && !(C.v[m] > 0) || SHOP.can(k, w)) return null; return { until: function () { return SHOP.can(k, w) || k === 'cup' && !(C.v[m] > 0) || w === 'helper' && C.v.cakes < 1; } }; },
    bring: function (n) { if (!C.crew.open) { oops(n, 'You can’t control the doors yet.'); return; } if (ctx === 'staff') { oops(n, 'Your barista can’t bring anybody in from behind the counter.'); return; } var r = SHOP.bring(); if (r === 'full') C.log.full++; if (!r) { C.log.brought++; } if (r !== 'soon') C.log.since.brought = (C.log.since.brought || 0) + 1; },
    goto: function (n, to) { var w = ctx; if (w === 'staff') here = 0; if (!WHO[w]) { oops(n, 'Only the people you hire can use this block.'); return null; } if (GOES[w].indexOf(to) < 0) { oops(n, 'They can’t go there.'); return null; } SHOP.send(w, to); return { until: function () { return SHOP.at(w) === to; } }; }, act: function (n) { if (n.op === 'party') SHOP.party(); else SHOP.cheer(); },
    see: flash, oops: oops, put: put, walk: function (x) { var m = ctxBought ? Math.max(C.lim.speed, C.v.speed || 0) : C.lim.speed; SHOP.walk(Math.max(-m, Math.min(m, x))); }, wait: function (n, x) { if (x < C.lim.make_time && ctx === 'machine') { oops(n, 'The machine needs ' + C.lim.make_time + ' seconds or more at the moment.'); x = C.lim.make_time; } if (x < C.v.toast_time && ctx === 'grill') x = C.v.toast_time; if (ctx === 'staff' && SHOP.at('staff') === 'machine') here += x; return x; } };
  function go(h) { var r = runs[h], q; ctx = h; paidNow = r.paid || 0; q = r.g.next(); ctx = ''; r.paid = paidNow; if (q.done) { delete runs[h]; ended[h] = C.now(); return; } if (q.value.until) { r.until = q.value.until; r.left = r.all = 0; } else { r.until = null; r.left = r.all = Math.max(.02, q.value); } }
  /* start one of the scripts that run by themselves, from the top */
  var ended = {}, sigs = {}; C.crew = {};
  function mine(h) { var s = script(h); if (!s || !C.crew[h]) return null; if (h !== 'start') return s.body.length ? s.body : null; var L = s.body.filter(function (n) { return /^(loop|bring|wait|if|goto)$/.test(n.op); }); return L.some(function (n) { return n.op === 'loop' || n.op === 'bring'; }) ? L : null; }
  function kick(h) { var L = mine(h); delete runs[h]; delete ended[h]; if (h === 'staff' && C.v.tray !== undefined) { here = 0; C.v.tray = 0; SHOP.tray(0); mon('tray', 0); } if (L) runs[h] = { g: exec(L, LIVE), left: .35, all: 0 }; }
  C.kick = kick; C.running = function (h) { return !!runs[h]; }; C.ended = function (h) { return ended[h] ? (C.now() - ended[h]) / 1000 : 0; };
  function fire(h) { var s = script(h); if (!s || !s.body.length || runs[h]) return false; runs[h] = { g: exec(s.body, LIVE), left: 0 }; go(h); return true; }
  var H = { get v() { return C.v; }, get log() { return C.log; }, get most() { return C.lim.price; },
    event: fire, spill: function (why) { var o = C.v.coffees; C.v.coffees = 0; C.log.spilt++; mon('coffees', -o, o); C.bump = why ? { fast: 1, at: C.now() } : { v: 'coffees', t: 'You tried to carry too many coffees and dropped the lot.', at: C.now() }; }, get carry() { return C.lim.carry; }, get pace() { return Math.min(C.v.speed || 3, C.lim.speed); },
    at: function (h, now, dt) {
      if (h === 'fridge' || h === 'grill') { var f = inside[h] = inside[h] || { rest: 0 }; f.rest -= dt; if (!now) { if (h === 'grill') delete runs.grill; f.was = 0; } else { f.was = (f.was || 0) + dt; if (!runs[h] && f.rest <= 0 && f.was > .25 && C.v.cash >= (h === 'fridge' ? 6 : 2) && (h === 'fridge' ? !C.lim.stock || C.v.cakes < 1 : C.v.toasties < 6)) { fire(h); if (h === 'fridge') { f.rest = .9; if (C.log.trays !== undefined) C.log.trays++; } } } C.on('zone', h, now, dt); return; }
      if (h !== 'machine') { C.on('zone', h, now, dt); return; } if (now && C.lim.auto && (C.v.coffees || 0) >= C.lim.carry) now = false;   /* the shop stops the machine for them until they've paid to carry more */ var i = inside[h] = inside[h] || { on: false, t: 0, rest: 0 }; if (!now) { i.on = false; i.t = 0; if (h === 'machine') delete runs.machine; return; } if (h === 'machine' || i.on) C.log.tried[h] = 1; C.log.since[h] = (C.log.since[h] || 0) + dt;
      if (h === 'machine') { i.rest -= dt; if (!runs.machine && i.rest <= 0) { fire('machine'); if (!runs.machine) i.rest = .14; } return; }
    },
    step: function (dt) { if (C.lim.own) { tenT += dt; if (tenT > 10) { tenT = 0; fire('ten'); } } Object.keys(runs).forEach(function (h) { var r = runs[h]; if (r.until) { if (r.until()) go(h); return; } r.left -= dt; if (r.left <= 0) go(h); }); }, queue: function (n) { if (!C.crew.open || C.v.queue === n) return; C.v.queue = n; if (C.vars.indexOf('queue') >= 0) mon('queue', 0); }, worth: function () { return Math.pow(2, (C.lim.coffee || 1) - 1); }, order: function (o) { C.v.order_coffees = o[0]; C.v.order_cakes = o[1]; C.v.order_toasties = o[2]; ['order_coffees', 'order_cakes', 'order_toasties'].forEach(function (k) { if ((C.seen || C.vars).indexOf(k) >= 0) mon(k, 0); }); }, tell: function (h) { if (C.lim.own) fire(h); }, busy: function (h) { var r = runs[h]; return r && r.all ? Math.max(.001, 1 - r.left / r.all) : 0; } };
  /* buying an Office upgrade runs that script once. Anything that did not go to plan is put back, so a mistake never costs them */
  C.buy = function (h, cost) {
    var k = NAME[h], v = C.v, was = v[k], cash = v.cash, up; if (!fire(h)) return false; up = v[k] === was + (GO[k] || 1) && cash - v.cash === cost && v.cash >= 0;
    if (up) { C.lim[LIM[k]] = v[k]; if (k === 'max_carry') C.lim.auto = false; C.log.bought[h] = (C.log.bought[h] || 0) + 1; } else { v[k] = was; v.cash = cash; } mon(k, 0); mon('cash', 0); return up;
  };
  /* standing on a level square runs that script once. If it paid the right amount and doubled the right thing, the level goes up */
  C.level = function (h) {
    var K = h === 'levelup' ? ['coffee', 'price', 'level_cost'] : ['cake', 'cake_price', 'cake_level_cost'], v = C.v, was = Object.assign({}, v), cost = v[K[2]], ok; if (!fire(h)) return false; ok = Math.abs(was.cash - v.cash - cost) < .01 && v[K[1]] === was[K[1]] * 2 && v.cash >= 0;
    if (ok) { C.lim[K[0]]++; v[K[2]] = cost * 2; } else ['cash', K[1], K[2]].forEach(function (k) { v[k] = was[k]; }); mon('cash', 0); mon(K[1], 0); mon(K[2], 0); return ok;
  };
  /* trying a script out: a pretend set of numbers, with the real ones kept safe */
  var safe = null; C.box = function (v) { if (!safe) safe = { v: C.v, log: C.log, lim: C.lim, runs: runs, on: C.on, crew: C.crew }; C.crew = Object.assign({}, safe.crew); C.v = Object.assign({}, v); C.log = fresh(); C.lim = Object.assign({}, safe.lim); runs = {}; inside = {}; C.on = function () {}; ctxBought = false; $('mons').innerHTML = ''; (C.seen || C.vars).forEach(function (k) { mon(k, 0); }); };
  C.unbox = function () { if (!safe) return; C.v = safe.v; C.log = safe.log; C.lim = safe.lim; runs = safe.runs; C.on = safe.on; C.crew = safe.crew; inside = {}; safe = null; ctxBought = false; C.bump = null; $('mons').innerHTML = ''; (C.seen || C.vars).forEach(function (k) { mon(k, 0); }); }; C.boxed = function () { return !!safe; }; C.mons = function (o) { var v = C.v; C.v = Object.assign({}, v, o || {}); $('mons').innerHTML = ''; (C.seen || C.vars).forEach(function (k) { mon(k, 0); }); C.v = v; };
  C.tryown = function (h) { fire(h); };
  C.still = function () { delete runs.machine; };
  C.trybuy = function (h) { fire(h); ctxBought = true; C.lim.carry = Math.max(0, C.v.max_carry); C.lim.make_time = C.v.make_time; };
  /* "set" lines under When the game starts happen as soon as they are added or changed */
  function said(h) { var L = mine(h); return L ? plain([{ hat: h, body: L }]) : ''; }
  function sig(n) { return plain([{ hat: 0, body: [n] }]); }        // by what it says, not which block it is, so typing in Python does not run old lines again
  /* Every edit starts the three settings again from the code, so an old number can never linger after its block has gone.
     Money, coffees and upgrades that have been paid for are kept. */
  var DEF = { cash: 0, coffees: 0, make_time: 3, price: 1, max_carry: 1, cakes: 0, toasties: 0, cake_price: 3, toast_price: 40, toast_time: 5, level_cost: 20, cake_level_cost: 60, bonus: 5 }, LIM0 = { price: 1, speed: 1, make_time: 3, carry: 1, auto: true, stock: true, coffee: 1, cake: 1, big: false, own: false };
  var began = {}, SET3 = ['speed'];
  function begin() {
    var s = script('start'), now = {}, old = {}, b = C.log.bought || {}; SET3.forEach(function (k) { old[k] = C.v[k]; delete C.v[k]; }); ctx = 'start';
    (s ? s.body : []).forEach(function (n) { var k = sig(n), three = /^(set|change)$/.test(n.op) && SET3.indexOf(n.a[0]) >= 0; now[k] = 1; if ((!began[k] || three) && n.a.indexOf(null) < 0) { quiet = !!began[k]; exec([n], LIVE).next(); quiet = false; } }); ctx = ''; began = now;
    /* set somewhere other than the start: it will get this value as soon as that script runs, so it may as well have it now */
    SET3.forEach(function (k) { if (C.v[k] !== undefined) return; var m = C.first(null, function (n) { return n.op === 'set' && n.a[0] === k && typeof n.a[1] === 'number'; }); if (m) { ctx = 'start'; quiet = true; exec([m], LIVE).next(); quiet = false; ctx = ''; } });
    if (b.buyspeed) C.v.speed = C.lim.speed; SET3.forEach(function (k) { var e = $('mons').querySelector('[data-v="' + k + '"]'), v = C.v[k]; if (v === undefined) { if (e) e.remove(); } else mon(k, old[k] === undefined ? 0 : v - old[k]); });
    /* somebody at work carries on, unless it was their script that changed */
    Object.keys(AUTO).forEach(function (h) { var t = said(h); if (t === sigs[h]) return; sigs[h] = t; kick(h); });
  }

  /* ---------- the variables, shown in the shop ---------- */
  function mon(k, d, old) {
    var box = $('mons'), e = box.querySelector('[data-v="' + k + '"]'); if (!e) { if (C.v[k] === undefined || (C.view && (C.seen || C.vars).indexOf(k) < 0)) return; e = mk('div', 'mon'); e.dataset.v = k; e.appendChild(mk('span', '', k)); e.appendChild(mk('b')); box.appendChild(e); [].slice.call(box.children).sort(function (a, b) { return VARS.indexOf(a.dataset.v) - VARS.indexOf(b.dataset.v); }).forEach(function (x) { box.appendChild(x); }); box.classList.toggle('many', box.children.length > 5); }
    var b = e.querySelector('b'); b.textContent = C.v[k]; e.classList.toggle('minus', C.v[k] < 0); if (d) { var f = mk('i', d > 0 ? 'up' : 'dn', (d > 0 ? '+' : '−') + Math.abs(Math.round(d * 100) / 100)); [].slice.call(e.querySelectorAll('i')).forEach(function (o) { o.remove(); }); e.appendChild(f); setTimeout(function () { f.remove(); }, 900); }
  }
  C.mon = mon;
  var sayT = 0; C.say = function (t, n) { var e = $('say'); clearTimeout(sayT); e.textContent = t; e.hidden = !t; if (t) sayT = setTimeout(function () { e.hidden = true; }, 6000); };

  /* ================= blocks ================= */
  var KIND = { bring: 'act', goto: 'act', loop: 'ask', set: 'var', change: 'var', walk: 'act', wait: 'ask', 'if': 'ask', ifelse: 'ask', mul: 'var', times: 'var', party: 'act', cheer: 'act' }, pal = [], hist = [], mode = 'blocks';
  function el(id) { return $('ws').querySelector('[data-id="' + id + '"]'); }
  var lit = {}; function flash(n) { var t = performance.now(); if (mode !== 'blocks' || lit[n.id] > t - 110) return; lit[n.id] = t; var e = el(n.id); if (!e) return; e.classList.add('run'); clearTimeout(e.off); e.off = setTimeout(function () { e.classList.remove('run'); }, 230); }
  function arg(n, i) { var x = n.a[i], b = mk('button', 'arg' + (x === null ? ' gap' : ''), x === null ? '?' : /^if/.test(n.op) && i === 1 ? CMP[x] : x === 'away' ? 'away from' : n.op === 'goto' ? PLACE[x] : String(x).replace('-', '−')); b.type = 'button'; b.dataset.i = i; return b; }
  function draw(n) {
    var e = mk('div', 'blk ' + KIND[n.op]), h = n.body ? mk('div', 'hd') : e; e.dataset.id = n.id; e.n = n; function w(t) { h.appendChild(mk('span', '', t)); } function a(i) { h.appendChild(arg(n, i)); }
    if (n.op === 'set') { w('set'); a(0); w('to'); a(1); } if (n.op === 'change') { w('change'); a(0); w('by'); a(1); } if (n.op === 'walk') { w('walk'); a(0); w('your finger at speed'); } if (n.op === 'wait') { w('wait'); a(0); w('seconds'); }
    if (n.op === 'bring') w('bring in a customer'); if (n.op === 'goto') { w('walk to'); a(0); } if (/^if/.test(n.op)) { w('if'); a(0); a(1); a(2); } if (n.op === 'mul') { w('multiply'); a(0); w('by'); a(1); } if (n.op === 'times') { w('change'); a(0); w('by'); a(1); w('×'); a(2); } if (n.op === 'party') w('throw confetti'); if (n.op === 'cheer') w('cheer everybody up'); if (n.op === 'loop') w('forever');
    if (n.body) { e.classList.add('c'); e.appendChild(h); var m = mk('div', 'mouth'); m.list = n.body; n.body.forEach(function (k) { m.appendChild(draw(k)); }); e.appendChild(m); if (n.other) { var el2 = mk('div', 'hd els'); el2.appendChild(mk('span', '', 'else')); e.appendChild(el2); m = mk('div', 'mouth'); m.list = n.other; n.other.forEach(function (k) { m.appendChild(draw(k)); }); e.appendChild(m); } e.appendChild(mk('div', 'ft')); } return e;
  }
  function hat(s) { var e = mk('div', 'script'), h = mk('div', 'blk hat', HATS[s.hat][0]), m = mk('div', 'stack'); h.s = s; e.dataset.hat = s.hat; m.list = s.body; s.body.forEach(function (n) { m.appendChild(draw(n)); }); e.appendChild(h); e.appendChild(m); return e; }
  function render() {
    var w = $('ws'), top = w.scrollTop; w.innerHTML = ''; if (!seen(P).length) w.appendChild(mk('p', 'none', 'Drag a yellow block here to start a script.')); seen(P).forEach(function (s) { w.appendChild(hat(s)); }); w.scrollTop = top;   // the script this quest is about comes first
    var p = $('pal'); p.innerHTML = ''; pal.forEach(function (t) { if (t.hat) { if (script(t.hat)) return; var h = mk('div', 'blk hat', HATS[t.hat][0]); h.t = t; p.appendChild(h); return; } var e = draw(node(t.op, t.a)); e.t = t; delete e.dataset.id; p.appendChild(e); }); $('undo').disabled = !hist.length; shelf();
  }
  function commit(fn, quiet) { var was = P.map(function (s) { return { hat: s.hat, body: s.body.map(function f(n) { var m = { id: n.id, op: n.op, a: n.a.slice() }; if (n.body) m.body = n.body.map(f); if (n.other) m.other = n.other.map(f); return m; }) }; }); fn(); hist.push(was); if (hist.length > 60) hist.shift(); changed(quiet); }
  function changed(quiet) { if (safe && C.halt) C.halt(); Object.keys(runs).forEach(function (h) { if (!AUTO[h]) delete runs[h]; }); C.bump = null; C.edited = C.now(); C.log.since = {}; C.say(''); if (!quiet) render(); else $('undo').disabled = !hist.length; if (mode === 'python') { if (!quiet) { $('ed').value = shown(); nums(); mark(0); } lines(); } begin(); save(); C.on('edit'); }

  /* ---------- dragging ---------- */
  var D = null;
  function lists() { return [].slice.call($('ws').querySelectorAll('.stack,.mouth')); }
  function find(x, y) {                                          // the nearest gap to the top left corner of the block being carried
    var best = null, bd = 1e9; lists().forEach(function (m) { var r = m.getBoundingClientRect(), K = [].slice.call(m.children).filter(function (k) { return k !== D.mark && k !== D.src; }); for (var i = 0; i <= K.length; i++) { var gy = K[i] ? K[i].getBoundingClientRect().top : K.length ? K[K.length - 1].getBoundingClientRect().bottom : r.top, inn = /mouth/.test(m.className), dx = x - r.left - (inn ? 15 : 0), dy = y - gy, d = Math.abs(dy) + Math.abs(dx) * .55 - (inn ? 7 : 0); /* a little easier to land inside an if or a forever than just below it */ if (dx > -90 && dx < 190 && Math.abs(dy) < 46 && d < bd) { bd = d; best = { m: m, i: i, b: K[i] || null }; } } }); return best;
  }
  function lift(e, b) {
    var r = b.getBoundingClientRect(); D.g = b.cloneNode(true); D.g.className += ' held'; D.g.style.width = r.width + 'px'; document.body.appendChild(D.g); D.ox = D.x0 - r.left; D.oy = D.y0 - r.top; D.on = true; pick(null); if (D.n) { D.src = b; b.classList.add('gone'); } if (D.s) { D.src = b.parentNode; D.src.classList.add('gone'); } $('ws').style.paddingBottom = 60 + r.height + 'px'; if (D.n || D.s) shelf(true); $('codep').classList.add('dragging'); move(e);   // keep the list the same length, so nothing jumps
  }
  function move(e) {
    var x = e.clientX - D.ox, y = e.clientY - D.oy; D.g.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(1.03)'; var w = $('ws'), q = w.getBoundingClientRect(), over = e.clientX > q.left && e.clientX < q.right && y > q.top - 40 && y < q.bottom - 6; D.over = over; w.classList.toggle('over', over && !!D.h);
    if (over && (D.n || D.s || e.clientY < q.bottom - 50)) D.well = true; if (over && D.well) { if (e.clientY < q.top + 16) w.scrollTop -= 6; if (e.clientY > q.bottom - 16) w.scrollTop += 6; }   // a new block has to come up past the bottom edge, and that should not scroll
    if (D.h) return; var f = over ? find(x, y) : null; D.f = f; if (!f) { if (D.mark && D.mark.parentNode) D.mark.remove(); return; } if (!D.mark) { D.mark = mk('div', 'mark'); } if (D.mark.parentNode !== f.m || D.mark.nextSibling !== f.b) f.m.insertBefore(D.mark, f.b);
  }
  /* the navy card. While they are holding a block of their own it says what will happen if they let go there */
  function shelf(bin) { document.body.classList.toggle('binning', !!bin); $('libt').textContent = bin ? 'Drop it here to take it away' : mode === 'python' ? 'Lines you can use' : 'Blocks you can use'; }
  function drop(e) {
    var d = D; D = null; if (!d) return; $('codep').classList.remove('dragging'); shelf(); $('ws').classList.remove('over'); $('ws').style.paddingBottom = ''; if (!d.on) { return; } d.g.remove(); if (d.mark) d.mark.remove(); if (d.src) d.src.classList.remove('gone');
    if (d.h) { if (d.s) { if (!d.over) commit(function () { P.splice(P.indexOf(d.s), 1); }); } else if (d.over) commit(function () { P.push({ hat: d.h, body: [] }); P.sort(function (a, b) { return ORDER.indexOf(a.hat) - ORDER.indexOf(b.hat); }); }); return; }
    if (d.f) { commit(function () { var n = d.n || node(d.t.op, d.t.a), L = d.f.m.list, i = d.f.b ? L.indexOf(d.f.b.n) : L.length; if (d.n) { var from = d.src.parentNode.list, j = from.indexOf(d.n); from.splice(j, 1); if (from === L && j < i) i--; } L.splice(i, 0, n); d.n = n; }); var k = el(d.n.id); if (k) { k.classList.add('snap'); } return; }
    if (d.n && !d.over) { commit(function () { d.src.parentNode.list.splice(d.src.parentNode.list.indexOf(d.n), 1); }); return; } if (!d.n) C.say(d.over ? 'Drop it so that it joins on under another block.' : '');
  }
  $('codep').addEventListener('pointerdown', function (e) {
    if (D && e.isPrimary) { if (D.g) D.g.remove(); if (D.mark) D.mark.remove(); D = null; shelf(); $('ws').classList.remove('over'); $('codep').classList.remove('dragging'); $('ws').style.paddingBottom = ''; render(); } var b = e.target.closest('.blk'); if (!b || D || e.button || mode !== 'blocks') return; var a = e.target.closest('.arg'); D = { x0: e.clientX, y0: e.clientY, id: e.pointerId, b: b, arg: a }; if (b.t) { D.t = b.t; D.h = b.t.hat; } else if (b.s) { D.s = b.s; D.h = b.s.hat; } else D.n = b.n; e.preventDefault();
  });
  window.addEventListener('pointermove', function (e) { if (!D || e.pointerId !== D.id) return; if (!D.on) { if (Math.hypot(e.clientX - D.x0, e.clientY - D.y0) < 6) return; lift(e, D.b); return; } move(e); });
  window.addEventListener('pointerup', function (e) { if (!D || e.pointerId !== D.id) return; if (!D.on) { var d = D; D = null; if (d.arg && d.n) pick(d.n, +d.arg.dataset.i, el(d.n.id).querySelectorAll('.arg')[+d.arg.dataset.i]); else if (d.t) C.say('Drag this block up into a script.'); else { pick(null); if (d.s && AUTO[d.s.hat] && d.s.hat !== 'start') { kick(d.s.hat); C.log.since = {}; d.b.classList.add('run'); setTimeout(function () { d.b.classList.remove('run'); }, 260); } } return; } drop(e); });
  window.addEventListener('pointercancel', function (e) { if (D && e.pointerId === D.id) { D.over = true; D.f = null; D.t = D.t || {}; if (D.h && !D.s) D.over = false; drop(e); C.say(''); } });

  /* ---------- choosing what goes in a gap ---------- */
  var REL = { cash: ['price', 'cake_price', 'toast_price', 'level_cost', 'cake_level_cost'], coffees: ['order_coffees', 'order_cakes'], cakes: ['order_cakes', 'order_coffees'], toasties: ['order_toasties', 'order_cakes'], tray: ['price'], price: ['price'], level_cost: ['level_cost'] };
  function choices(n, i) {
    var V = C.vars, N = C.nums || {}, k = n.a[0], big = k === 'cash', h; function two(x) { return [x, String(x).replace('-', '−')]; }
    if (n.op === 'goto') { h = (C.all(null, function (m) { return m === n; })[0] || {}).hat; return (GOES[h] || GOES.staff).map(function (x) { return [x, PLACE[x]]; }); } if (n.op === 'walk') return [['towards', 'towards'], ['away', 'away from']]; if (n.op === 'wait') return [[1, 1], [2, 2], [3, 3], [4, 4], [5, 5]].concat(V.filter(function (v) { return /_time$|^max_carry$/.test(v); }).map(two));
    if (i === 0) return V.filter(function (v) { return /^if/.test(n.op) || (!N.only || N.only.indexOf(v) >= 0) && !/^(queue|bonus|order_\w+|toast_time)$/.test(v); }).map(two); if (/^if/.test(n.op) && i === 1) return ['>', '<', '==', '>='].map(function (c) { return [c, CMP[c]]; });
    if (n.op === 'mul') return [2, 3, 5].map(two).concat(V.filter(function (v) { return v !== k && v === 'bonus'; }).map(two)); if (n.op === 'times') return V.filter(function (v) { return /^order_|price$/.test(v); }).map(two);
    if (n.op === 'set') return (big || /^(coffees|cakes|toasties|tray)$/.test(k) ? [0, 1, 5, 10] : [1, 2, 3, 4, 5, 6]).map(two);
    if (/^if/.test(n.op)) return (N['if ' + k] || (big ? [0, 3, 10, 15, 16, 17, 20] : k === 'queue' ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 5])).map(two).concat(V.filter(function (v) { return v !== k; }).map(two));
    var L = (N[k] || (big && C.dear ? [-16, -12, -8, -1, 1, 8, 12, 16] : [-2, -1, 1, 2])).map(two); (REL[k] || (V.indexOf('price') >= 0 ? ['price'] : [])).forEach(function (v) { if (V.indexOf(v) >= 0) L.push([v, v], ['-' + v, '−' + v]); }); return L;
  }
  function pick(n, i, at) {
    var p = $('pick'); p.hidden = !n; if (!n) return; pickY = $('ws').scrollTop; p.innerHTML = ''; choices(n, i).forEach(function (o) { var b = mk('button', n.a[i] === o[0] ? 'on' : '', o[1]); b.type = 'button'; b.onclick = function () { pick(null); commit(function () { n.a[i] = o[0]; }); }; p.appendChild(b); });
    var c = $('codep').getBoundingClientRect(), r = at.getBoundingClientRect(), W = p.offsetWidth, h = p.offsetHeight, y = r.bottom - c.top + 10; if (y + h > c.height - 8) y = Math.max(8, r.top - c.top - h - 10); p.style.left = Math.max(8, Math.min(c.width - W - 8, r.left - c.left + r.width / 2 - W / 2)) + 'px'; p.style.top = y + 'px';
  }
  document.addEventListener('pointerdown', function (e) { if (!$('pick').hidden && !e.target.closest('#pick') && !e.target.closest('.arg')) pick(null); }, true); var pickY = 0; $('ws').addEventListener('scroll', function () { if (!D && Math.abs($('ws').scrollTop - pickY) > 30) pick(null); });

  /* ================= Python ================= */
  function pv(x) { return x === null || x === undefined ? '?' : typeof x === 'number' ? String(x) : 'shop.' + x; }
  function line(n, d) {
    var s = '    '.repeat(d), a = n.a, L = 'shop.' + a[0]; if (a[0] === null) L = 'shop.?'; if (n.op === 'set') return s + L + ' = ' + pv(a[1]); if (n.op === 'change') { var x = a[1], m = typeof x === 'number' ? x < 0 : x && x[0] === '-'; return s + L + ' = ' + L + (m ? ' - ' : ' + ') + (typeof x === 'number' ? Math.abs(x) : pv(x && x.replace('-', ''))); }
    if (n.op === 'mul') return s + L + ' = ' + L + ' * ' + pv(a[1]); if (n.op === 'times') return s + L + ' = ' + L + ' + ' + pv(a[1]) + ' * ' + pv(a[2]); if (n.op === 'party') return s + 'shop.confetti()'; if (n.op === 'cheer') return s + 'shop.cheer()'; if (n.op === 'walk') return s + 'player.walk_' + (a[0] === null ? '?' : a[0]) + '(finger, shop.speed)'; if (n.op === 'wait') return s + 'wait(' + pv(a[0]) + ')'; if (n.op === 'bring') return s + 'shop.add_customer()'; if (n.op === 'goto') return s + (WHO[cur] || WHO[(C.view || [])[0]] || 'barista') + '.walk_to(' + (a[0] === null ? '?' : a[0]) + ')'; return s + (n.op === 'loop' ? 'while True' : 'if ' + (a[0] === null ? 'shop.?' : pv(a[0])) + ' ' + (a[1] || '?') + ' ' + pv(a[2])) + ':\n' + (n.body.length ? n.body.map(function (k) { return line(k, d + 1); }).join('\n') : s + '    pass') + (n.other ? '\n' + s + 'else:\n' + (n.other.length ? n.other.map(function (k) { return line(k, d + 1); }).join('\n') : s + '    pass') : '');
  }
  function shown() { return gen(seen(P)); }
  function gen(L) { L = L && L.map ? L : P; return L.map(function (s) { cur = s.hat; return 'def ' + HATS[s.hat][1] + '():\n' + (s.body.length ? s.body.map(function (n) { return line(n, 1); }).join('\n') : '    pass'); }).join('\n\n') + (L.length ? '\n' : ''); }
  function Err(n, m) { this.n = n; this.m = m; }
  var whole = false;
  function parse(t) {
    var out = [], st = [], need = null; t.split('\n').forEach(function (raw, i) {
      var N = i + 1, l = raw.replace(/\t/g, '    ').replace(/#.*$/, '').replace(/\s+$/, ''), s = l.trim().replace(/^if\s*\(([^()]*)\)\s*:$/, 'if $1:').replace(/^([^=<>!]*[^=<>!])=\s*\(([^()]*)\)$/, '$1= $2'), d = /^ */.exec(l)[0].length, m, n; if (!s) return; function no(x) { throw new Err(N, x); }
      if (d % 4) no('Press Indent to line this up, or use 4 spaces.'); d /= 4; if (need && d <= need.d) throw new Err(need.n, 'There’s nothing inside this yet. Move the next line in, or add a new one.');
      if (need && d > need.d + 1 || !need && d > st.length) no('This line is too far to the right.'); need = null; if (d > 0 && !st.length) no('This line needs to be inside a def.');
      if (/^[Dd]ef\b/.test(s)) { if (/^D/.test(s)) no('Write def with a small d, because Python’s fussy about capitals.'); if (d) no('def has to start at the left edge.'); m = /^def\s+(\w+)\s*\(\s*\)\s*(:?)$/.exec(s); if (!m) no('A def line looks like this: def on_drag():'); if (!m[2]) no('This line needs a colon at the end.'); var h = ORDER.filter(function (k) { return HATS[k][1] === m[1]; })[0]; if (!h) no('There’s no script called ' + m[1] + ', so check the spelling.'); if (C.view && !whole && C.view.indexOf(h) < 0) no('That script isn’t part of this one, so take this line out.'); if (out.some(function (x) { return x.hat === h; })) no('You’ve already got a def called ' + m[1] + '.'); var sc = { hat: h, body: [] }; out.push(sc); st = [sc.body]; need = { n: N, d: 0 }; return; }
      if (!d) no('Move this line in so that it’s inside a def.'); st.length = Math.min(st.length, d); var L = st[d - 1]; if (!L) no('This line is too far to the right.'); if (s === 'pass') return;
      function v(x) { x = x.trim(); if (x.indexOf('?') >= 0) no('Swap the ? for something.'); if (x === 'shop.variable') no('Swap the word variable for one of yours, like shop.speed.'); if (x === 'number') no('Swap the word number for a real number, or one of your variables.'); if (/^-?\d+(\.\d+)?$/.test(x)) return +x; var q = /^(-?)shop\.(\w+)$/.exec(x); if (q) { if (VARS.indexOf(q[2]) < 0) no('The shop hasn’t got a variable called ' + q[2] + '.'); return q[1] + q[2]; } if (VARS.indexOf(x) >= 0) no('You need shop. in front of ' + x + '.'); if (/^[A-Za-z_][\w.]*$/.test(x)) no('Python doesn’t know what ' + x + ' is.'); if (/[-+*\/]/.test(x.slice(1)) && !/["']/.test(x)) no('Your shop can’t do that many sums on one line. Split it into two lines.'); no('Your shop can only use one number or one variable here, not ' + x + '.'); }
      if (/^[Ii]f\b/.test(s)) { if (/^I/.test(s)) no('Write if with a small i, because Python’s fussy about capitals.'); if (!/:$/.test(s)) no('This line needs a colon at the end.'); if (/\bnot\b/.test(s)) no('Your shop can’t use not. Try >, <, >= or == instead.'); if (/\b(and|or)\b/.test(s)) no('Your shop can only check one thing in each if.'); if (/!=/.test(s)) no('That’s real Python, but your shop can’t use !=. Try >, <, >= or == instead.'); m = /^if\s+(.+?)\s*(>=|<=|==|>|<)\s*(.+?)\s*:$/.exec(s); if (!m) no(/[^=<>]=[^=]/.test(s) ? 'Use == to ask if two things are the same.' : 'An if line looks like this: if shop.coffees > 0:'); n = node('if', [v(m[1]), m[2], v(m[3])]); L.push(n); st[d] = n.body; need = { n: N, d: d }; return; }
      if (/^(else|elif)\b/i.test(s)) { if (/^E/.test(s)) no('Write else with a small e, because Python’s fussy about capitals.'); if (/^else\s+if\b|^elif\b/.test(s)) no('That’s real Python, but your shop can only use else on its own.'); if (!/^else\s*:$/.test(s)) no('This line needs a colon at the end, and nothing else.'); m = L[L.length - 1]; if (!m || m.op !== 'if') no('else has to line up with the if that it belongs to.'); m.op = 'ifelse'; m.other = []; st[d] = m.other; need = { n: N, d: d }; return; }
      if (/^for\s+\w+\s+in\b/.test(s)) no('That’s real Python, but the only loop your shop can use looks like this: while True:'); if (/^(forever|loop|while)\b/i.test(s)) { if (/^while\s+true\b/.test(s)) no('Write True with a capital T, because Python’s fussy about capitals.'); if (!/^while\s+True\s*:?$/.test(s)) no('The only loop your shop can use looks like this: while True:'); if (!/:$/.test(s)) no('This line needs a colon at the end.'); n = node('loop', []); L.push(n); st[d] = n.body; need = { n: N, d: d }; return; }
      if ((m = /^(\S+)\s*=([-+])\s+(\S+)$/.exec(s))) no('Swap the = and the ' + m[2] + ' round, so that it says ' + m[2] + '=.');
      if (/^Wait\b/.test(s)) no('Write wait with a small w, because Python’s fussy about capitals.'); if (/^wait\s*\(\s*\)$/.test(s)) no('Put how many seconds to wait inside the brackets.'); if (/^wait\s+[\w.]+$/.test(s)) no('wait needs brackets, like this: wait(3)');
      if (/^shop\.add_customer\b/.test(s)) { if (!/^shop\.add_customer\s*\(\s*\)$/.test(s)) no('This line needs empty brackets at the end, like this: shop.add_customer()'); L.push(node('bring', [])); return; }
      if ((m = /^shop\.(confetti|cheer)\b(.*)$/.exec(s))) { if (!/^\s*\(\s*\)$/.test(m[2])) no('This line needs empty brackets at the end, like this: shop.' + m[1] + '()'); L.push(node(m[1] === 'cheer' ? 'cheer' : 'party', [])); return; }
      if ((m = /^(\w+)\.walk_to\s*\((.*)\)$/.exec(s))) { var me2 = out[out.length - 1].hat, w = WHO[me2], to = m[2].trim().replace(/^['"]|['"]$/g, ''); if (!w) no('Only the people you hire can use walk_to, and only in their own scripts.'); if (m[1] !== w) no('This is your ' + w + '’s script, so use ' + w + '.walk_to.'); if (to.indexOf('?') >= 0 || !to || to === 'place') no('Put the place they should walk to inside the brackets.'); if (GOES[me2].indexOf(to) < 0) no('Write ' + GOES[me2][0] + ' or counter inside the brackets.'); L.push(node('goto', [to])); return; }
      if ((m = /^player\.walk_(\w+|\?)\s*\((.*)\)$/.exec(s))) { if (!/^(towards|away)$/.test(m[1])) no('player can walk_towards or walk_away.'); if (!/^\s*finger\s*,\s*shop\.speed\s*$/.test(m[2])) no('The brackets need to say (finger, shop.speed).'); L.push(node('walk', [m[1]])); return; }
      if ((m = /^(\S+)\s*\*=\s*(\S+)$/.exec(s))) { L.push(node('mul', [v(m[1]), v(m[2])])); return; }
      if ((m = /^(\S+)\s*=\s*(\S+)\s*\*\s*(\S+)$/.exec(s))) { var A1 = v(m[1]), B1 = v(m[2]), C1 = v(m[3]); if (C1 === A1) { C1 = B1; B1 = A1; } if (B1 !== A1) no('To multiply ' + A1 + ', put shop.' + A1 + ' after the equals sign as well.'); L.push(node('mul', [A1, C1])); return; }
      if ((m = /^(\S+)\s*(?:\+=|=\s*(\S+)\s*\+)\s*\(?\s*(\S+?)\s*\*\s*([\w.]+)\s*\)?$/.exec(s))) { var A2 = v(m[1]); if (m[2] && v(m[2]) !== A2) no('To change ' + A2 + ', put shop.' + A2 + ' after the equals sign as well.'); L.push(node('times', [A2, v(m[3]), v(m[4])])); return; }
      if ((m = /^(\S+)\s*=\s*(\S+)\s*\*\s*(\S+)\s*\+\s*(\S+)$/.exec(s))) { var A3 = v(m[1]); if (v(m[4]) !== A3) no('To change ' + A3 + ', put shop.' + A3 + ' after the equals sign as well.'); L.push(node('times', [A3, v(m[2]), v(m[3])])); return; }
      if ((m = /^wait\s*\((.*)\)$/.exec(s))) { L.push(node('wait', [v(m[1] || '?')])); return; } if ((m = /^(\S+)\s*([+-])=\s*(.+)$/.exec(s))) { var k = v(m[1]), y = v(m[3]); L.push(node('change', [k, m[2] === '-' ? neg(y) : y])); return; }
      if ((m = /^([^=]+?)\s*=\s*([^=].*)$/.exec(s))) { var a = m[1] === '?' ? no('Swap the ? for something.') : /^[A-Za-z_]\w*$/.test(m[1]) && VARS.indexOf(m[1]) < 0 ? no('Your shop can only use its own variables, like shop.cash.') : v(m[1]); if (typeof a === 'number') no('The variable goes on the left of the equals sign.'); var r = m[2], q = /^(\S+)\s*([+-])\s*(\S+)$/.exec(r); if (q) { var f = v(q[1]), g = v(q[3]), sw; if (f !== a && g === a && q[2] === '+') { sw = f; f = g; g = sw; } if (f !== a) no('To change ' + a + ', put shop.' + a + ' after the equals sign as well.'); L.push(node('change', [a, q[2] === '-' ? neg(g) : g])); return; } L.push(node('set', [a, v(r)])); return; }
      if (/\($|\([^)]*$/.test(s)) no('This line needs a closing bracket.'); no(/^(for|import|from|print|input|return|break|continue|global|time\.|random\.|\w+\s*\()/.test(s) ? 'That might be real Python, but your shop can’t use it. The lines below are the ones it knows.' : 'Your shop can’t use this line. The lines below are the ones it knows.');
    }); if (need) throw new Err(need.n, 'Add a line under this one, because there’s nothing inside it yet.'); return out; function neg(x) { return typeof x === 'number' ? -x : x[0] === '-' ? x.slice(1) : '-' + x; }
  }
  /* finding things, so that the helper can point at them */
  C.all = function (h, f) { var out = []; P.forEach(function (s) { if (h && s.hat !== h) return; (function go(L, up, no) { L.forEach(function (n) { if (!f || f(n, up, s.hat, no)) out.push({ n: n, up: up, hat: s.hat, no: !!no }); if (n.body) go(n.body, n); if (n.other) go(n.other, n, 1); }); })(s.body, null); }); return out; };
  C.first = function (h, f) { var r = C.all(h, f)[0]; return r && r.n; };
  C.idle = function () { return C.hurry ? 999 : D ? 0 : (C.now() - Math.max(C.edited || 0, C.typed || 0)) / 1000; }; C.busy = function () { return !!D || !$('pick').hidden; }; C.isPython = function () { return mode === 'python'; };
  C.spot = function (d) {                                        // the element, or the line of Python, that a message is about
    if (d.v) return $('mons').querySelector('[data-v="' + d.v + '"]'); if (d.shop) return $('stagewrap');
    if (mode === 'python') { var k = -1, T = ed.value.split('\n'); if (d.n) { var q = 0, s = C.all(null, function (n) { return n === d.n; })[0]; cur = s ? s.hat : ''; var want = line(d.n, 0).split('\n')[0]; T.forEach(function (l, i) { if (s && l.indexOf('def ' + HATS[s.hat][1]) === 0) q = 1; else if (/^def/.test(l)) q = 0; if (q && k < 0 && l.trim() === want) k = i; }); } else if (d.hat) T.forEach(function (l, i) { if (l.indexOf('def ' + HATS[d.hat][1]) === 0) k = i; }); if (k >= 0 && d.mouth === 2) { var ind = /^ */.exec(T[k])[0]; for (var j = k + 1; j < T.length; j++) if (T[j] === ind + 'else:') { k = j; break; } } if (k < 0) return $('ed').parentNode; return { line: k, box: ed }; }
    if (d.n) { var e = el(d.n.id); if (!e) return null; return d.arg !== undefined ? e.querySelectorAll('.arg')[d.arg] || e : d.mouth ? e.querySelectorAll('.mouth')[d.mouth - 1] || e.querySelector('.mouth') : e.querySelector('.hd') || e; }
    if (d.hat) return $('ws').querySelector('[data-hat="' + d.hat + '"] .hat'); if (d.pal) return [].filter.call($('pal').children, function (e) { return e.t && (e.t.hat || e.t.op) === d.pal; })[0] || null; return null;
  };
  /* one line of Python, with something in it changed */
  C.code = function (n, a) { var s = C.all(null, function (m) { return m === n; })[0]; cur = s ? s.hat : ''; return line({ op: n.op, a: a || n.a, body: [] }, 0).split('\n')[0]; };
  C.parse = parse; C.gen = gen; var edT = 0, ed = $('ed');
  function nums() { var n = ed.value.split('\n').length, s = ''; for (var i = 1; i <= n; i++) s += i + '\n'; $('ln').textContent = s; $('ln').scrollTop = ed.scrollTop; }
  function tall() { return parseFloat(getComputedStyle(ed).lineHeight) || 30; } C.tall = tall;
  function mark(n) { $('bad').hidden = !n; if (n) { $('bad').style.height = tall() + 'px'; $('bad').style.top = 14 + (n - 1) * tall() - ed.scrollTop + 'px'; $('bad').dataset.n = n; } }
  function read(show) { try { var q = parse(ed.value); q = P.filter(function (s) { return C.view && C.view.indexOf(s.hat) < 0; }).concat(q); q.sort(function (a, b) { return ORDER.indexOf(a.hat) - ORDER.indexOf(b.hat); }); mark(0); if (plain(q) !== plain(P)) { commit(function () { P = q; }, true); } $('say').classList.remove('py'); return true; } catch (x) { if (!(x instanceof Err)) throw x; if (show) { var y = (x.n - 1) * tall(); if (y < ed.scrollTop || y > ed.scrollTop + ed.clientHeight - 70) ed.scrollTop = Math.max(0, y - ed.clientHeight / 2); mark(x.n); C.say('Line ' + x.n + ': ' + x.m); clearTimeout(sayT); } return false; } }
  ed.addEventListener('input', function () { nums(); mark(0); C.typed = C.now(); clearTimeout(edT); edT = setTimeout(function () { if (read(false)) C.say(''); else edT = setTimeout(function () { read(true); }, 5000); }, 350); }); ed.addEventListener('scroll', function () { nums(); if (!$('bad').hidden) mark(+$('bad').dataset.n); });
  ed.addEventListener('keydown', function (e) { if (e.key === 'Tab') { e.preventDefault(); type('    '); } if (e.key === 'Enter') { e.preventDefault(); var b = ed.value.slice(0, ed.selectionStart), l = b.slice(b.lastIndexOf('\n') + 1), s = /^ */.exec(l)[0]; type('\n' + s + (/:\s*$/.test(l) ? '    ' : '')); } });
  function type(t) { var a = ed.selectionStart, z = ed.selectionEnd; ed.value = ed.value.slice(0, a) + t + ed.value.slice(z); ed.selectionStart = ed.selectionEnd = a + t.length; ed.dispatchEvent(new Event('input')); }
  [['Indent', '    '], [':', ':'], ['( )', '()'], ['=', ' = '], ['+', ' + '], ['−', ' - '], ['>', ' > '], ['<', ' < '], ['shop.', 'shop.']].forEach(function (k) { var b = mk('button', '', k[0]); b.type = 'button'; b.addEventListener('pointerdown', function (e) { e.preventDefault(); }); b.onclick = function () { ed.focus(); type(k[1]); if (k[0] === '( )') ed.selectionStart = ed.selectionEnd = ed.selectionEnd - 1; }; $('syms').appendChild(b); });
  var again = mk('button', '', 'Run again'); again.type = 'button'; again.hidden = true; again.onclick = function () { ['open', 'staff', 'helper'].forEach(kick); C.log.since = {}; }; $('syms').appendChild(again);
  /* examples of what a line looks like, with words where their own variables and numbers go */
  function lines() { again.hidden = !C.crew.open; var L = [], V2 = 'shop.variable'; pal.forEach(function (t) { if (t.hat) { if (!script(t.hat)) L.push('def ' + HATS[t.hat][1] + '():'); } else if (t.op === 'set') L.push(V2 + ' = number'); else if (t.op === 'change') L.push(V2 + ' = ' + V2 + ' + number', V2 + ' = ' + V2 + ' - number'); else if (t.op === 'if') L.push('if ' + V2 + ' > number:'); else if (t.op === 'ifelse') L.push('if ' + V2 + ' < number:', 'else:'); else if (t.op === 'mul') L.push(V2 + ' = ' + V2 + ' * number'); else if (t.op === 'times') L.push(V2 + ' = ' + V2 + ' + ' + V2 + ' * ' + V2); else if (t.op === 'wait') L.push('wait(number)'); else if (t.op === 'walk') L.push('player.walk_towards(finger, shop.speed)'); else if (t.op === 'goto') L.push((WHO[(C.view || [])[0]] || 'barista') + '.walk_to(place)'); else L.push(line({ op: t.op, a: [], body: [] }, 0).split('\n')[0]); }); var o = $('words'); o.innerHTML = ''; L.forEach(function (x) { o.appendChild(mk('code', '', x)); }); $('vars').textContent = C.vars.map(function (v) { return 'shop.' + v; }).join('   '); }
  C.mode = function (m) { if (m === mode) return true; if (m === 'blocks' && ed.value !== shown() && !read(true)) { C.say('Line ' + $('bad').dataset.n + ' needs fixing before you can go back to blocks.'); return false; } mode = m; pick(null); document.body.classList.toggle('python', m === 'python'); $('tb').classList.toggle('on', m === 'blocks'); $('tp').classList.toggle('on', m === 'python'); if (m === 'python') { ed.value = shown(); lines(); nums(); mark(0); } render(); return true; };
  $('tb').onclick = function () { C.mode('blocks'); }; $('tp').onclick = function () { C.mode('python'); };
  $('undo').onclick = function () { if (!hist.length) return; P = hist.pop(); changed(); nums(); };

  /* ================= starting, keeping and clearing ================= */
  function save() { try { localStorage.setItem(KEEP, JSON.stringify({ P: P, v: C.v, lim: C.lim, bought: C.log.bought, q: C.quest && C.quest(), day: new Date().toDateString() })); } catch (e) {} } C.save = save;
  C.fresh = function () { hist = []; render(); if (mode === 'python') { ed.value = shown(); nums(); mark(0); } }; C.sync = function () { return mode !== 'python' || read(true); };
  C.palette = function (L, vars, seen) { pal = L; C.pal = L; C.seen = seen; if (vars) C.vars = vars; render(); lines(); };
  C.add = function (h) { if (!script(h)) { P.push({ hat: h, body: [] }); P.sort(function (a, b) { return ORDER.indexOf(a.hat) - ORDER.indexOf(b.hat); }); render(); if (mode === 'python') { ed.value = shown(); nums(); mark(0); } } };
  C.show = function (h) { if (mode === 'python') { var k = ed.value.split('\n').findIndex(function (l) { return l.indexOf('def ' + HATS[h][1]) === 0; }); if (k >= 0) ed.scrollTop = Math.max(0, k * (parseFloat(getComputedStyle(ed).lineHeight) || 30) - 40); return; } var e = $('ws').querySelector('[data-hat="' + h + '"]'), w = $('ws'); if (e && (e.offsetTop < w.scrollTop || e.offsetTop + 150 > w.scrollTop + w.clientHeight)) w.scrollTo({ top: e.offsetTop - 14, behavior: 'smooth' }); };
  C.focus = function (h) { C.front = h; render(); C.show(h); };
  C.get = function () { return P; }; C.script = script; C.load = function (t) { whole = true; try { P = parse(t); } finally { whole = false; } hist = []; changed(); };
  C.uses = function (h, re) { var s = script(h); return !!s && re.test(s.body.map(function (n) { return line(n, 1); }).join('\n')); };
  C.wipe = function () { P = []; hist = []; began = {}; runs = {}; C.v = Object.assign({}, DEF); C.crew = {}; sigs = {}; ended = {}; here = 0; C.lim = Object.assign({}, LIM0); C.log = fresh(); $('mons').innerHTML = ''; };
  C.start = function () {
    C.wipe(); var o = null; try { o = JSON.parse(localStorage.getItem(KEEP)); } catch (e) {} if (o && o.day === new Date().toDateString() && o.P) { P = o.P; C.lim = Object.assign(C.lim, o.lim); (function f(L) { L.forEach(function (n) { uid = Math.max(uid, (n.id || 0) + 1); f(n.body || n.id ? n.body || [] : []); if (n.other) f(n.other); }); })(P); C.v = Object.assign(C.v, o.v); C.v.coffees = 0; C.view = null; ['queue', 'tray', 'order_coffees', 'order_cakes', 'order_toasties'].forEach(function (k) { delete C.v[k]; }); C.log.bought = o.bought || {}; } else o = null;
    var s = script('start'); (s ? s.body : []).forEach(function (n) { began[sig(n)] = 1; }); SHOP.start(H); render(); return o;
  };
  window.CODE = C;
})();
