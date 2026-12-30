/* The screens of the full screen coffee shop game: the shop, the prompt that sends you to the code screen, the code screen itself and the Office.
   It also decides what the shop needs next. What each step teaches and how it is checked is in cafe-steps.js. */
(function () {
  'use strict';
  var C = window.CODE, SHOP = window.SHOP, B = window.BUDDY, FOLK = window.FOLK, Q = window.CAFE_STEPS, D = document, $ = function (i) { return D.getElementById(i); }; if (!C || !Q) return;
  var ICON = {"code": "M71.68,97.22,34.74,128l36.94,30.78a12,12,0,1,1-15.36,18.44l-48-40a12,12,0,0,1,0-18.44l48-40A12,12,0,0,1,71.68,97.22Zm176,21.56-48-40a12,12,0,1,0-15.36,18.44L221.26,128l-36.94,30.78a12,12,0,1,0,15.36,18.44l48-40a12,12,0,0,0,0-18.44ZM164.1,28.72a12,12,0,0,0-15.38,7.18l-64,176a12,12,0,0,0,7.18,15.37A11.79,11.79,0,0,0,96,228a12,12,0,0,0,11.28-7.9l64-176A12,12,0,0,0,164.1,28.72Z", "menu": "M228,128a12,12,0,0,1-12,12H40a12,12,0,0,1,0-24H216A12,12,0,0,1,228,128ZM40,76H216a12,12,0,0,0,0-24H40a12,12,0,0,0,0,24ZM216,180H40a12,12,0,0,0,0,24H216a12,12,0,0,0,0-24Z", "lock": "M208,76H180V56A52,52,0,0,0,76,56V76H48A20,20,0,0,0,28,96V208a20,20,0,0,0,20,20H208a20,20,0,0,0,20-20V96A20,20,0,0,0,208,76ZM100,56a28,28,0,0,1,56,0V76H100ZM204,204H52V100H204Z", "back": "M228,128a12,12,0,0,1-12,12H69l51.52,51.51a12,12,0,0,1-17,17l-72-72a12,12,0,0,1,0-17l72-72a12,12,0,0,1,17,17L69,116H216A12,12,0,0,1,228,128Z", "cash": "M240,52H16A12,12,0,0,0,4,64V192a12,12,0,0,0,12,12H240a12,12,0,0,0,12-12V64A12,12,0,0,0,240,52ZM181.21,180H74.79A60.18,60.18,0,0,0,28,133.21V122.79A60.18,60.18,0,0,0,74.79,76H181.21A60.18,60.18,0,0,0,228,122.79v10.42A60.18,60.18,0,0,0,181.21,180ZM228,97.94A36.23,36.23,0,0,1,206.06,76H228ZM49.94,76A36.23,36.23,0,0,1,28,97.94V76ZM28,158.06A36.23,36.23,0,0,1,49.94,180H28ZM206.06,180A36.23,36.23,0,0,1,228,158.06V180ZM128,88a40,40,0,1,0,40,40A40,40,0,0,0,128,88Zm0,56a16,16,0,1,1,16-16A16,16,0,0,1,128,144Z", "full": "M220,48V88a12,12,0,0,1-24,0V60H168a12,12,0,0,1,0-24h40A12,12,0,0,1,220,48ZM88,196H60V168a12,12,0,0,0-24,0v40a12,12,0,0,0,12,12H88a12,12,0,0,0,0-24Zm120-40a12,12,0,0,0-12,12v28H168a12,12,0,0,0,0,24h40a12,12,0,0,0,12-12V168A12,12,0,0,0,208,156ZM88,36H48A12,12,0,0,0,36,48V88a12,12,0,0,0,24,0V60H88a12,12,0,0,0,0-24Z", "again": "M228,128a100,100,0,0,1-98.66,100H128a99.39,99.39,0,0,1-68.62-27.29,12,12,0,0,1,16.48-17.45,76,76,0,1,0-1.57-109c-.13.13-.25.25-.39.37L54.89,92H72a12,12,0,0,1,0,24H24a12,12,0,0,1-12-12V56a12,12,0,0,1,24,0V76.72L57.48,57.06A100,100,0,0,1,228,128Z", "speed": "M152,92a36,36,0,1,0-36-36A36,36,0,0,0,152,92Zm0-48a12,12,0,1,1-12,12A12,12,0,0,1,152,44Zm76,93.4a12,12,0,0,1-7,10.91,66,66,0,0,1-21.47,3.78c-14,0-34.25-3.82-59.77-19a177,177,0,0,1-10.27,21C153.12,162.83,188,183.8,188,232a12,12,0,0,1-24,0c0-18.69-6.95-33.06-21.26-43.94-9.16-7-19.55-11-27.43-13.34-.81,1-1.64,2-2.5,2.95-20,22.87-44.82,34.76-72.25,34.76a97.33,97.33,0,0,1-9.75-.49,12,12,0,1,1,2.39-23.88c52.3,5.22,77.48-45.92,85.79-67.75C84.8,102.46,63.74,118.78,63.51,119a12,12,0,0,1-15-18.72C50.08,99,88,69.44,142.75,106.62c43.1,29.31,68.1,19.92,68.5,19.76a12,12,0,0,1,16.75,11Z", "carry": "M212,76H32A12,12,0,0,0,20,88v48a100.24,100.24,0,0,0,26.73,68H32a12,12,0,0,0,0,24H208a12,12,0,0,0,0-24H193.27a100.75,100.75,0,0,0,20-32A44,44,0,0,0,256,128v-8A44.05,44.05,0,0,0,212,76Zm-16,60a76.27,76.27,0,0,1-42,68H86a76.27,76.27,0,0,1-42-68V100H196Zm36-8a20,20,0,0,1-12.57,18.55A97.17,97.17,0,0,0,220,136V101.68A20,20,0,0,1,232,120ZM68,48V24a12,12,0,0,1,24,0V48a12,12,0,0,1-24,0Zm40,0V24a12,12,0,0,1,24,0V48a12,12,0,0,1-24,0Zm40,0V24a12,12,0,0,1,24,0V48a12,12,0,0,1-24,0Z", "price": "M246.15,133.18,146.83,33.86A19.85,19.85,0,0,0,132.69,28H40A12,12,0,0,0,28,40v92.69a19.85,19.85,0,0,0,5.86,14.14l99.32,99.32a20,20,0,0,0,28.28,0l84.69-84.69A20,20,0,0,0,246.15,133.18Zm-98.83,93.17L52,131V52h79l95.32,95.32ZM104,88A16,16,0,1,1,88,72,16,16,0,0,1,104,88Z", "play": "M234.49,111.07,90.41,22.94A20,20,0,0,0,60,39.87V216.13a20,20,0,0,0,30.41,16.93l144.08-88.13a19.82,19.82,0,0,0,0-33.86ZM84,208.85V47.15L216.16,128Z", "close": "M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z", "machine": "M209.88,69.83A115.19,115.19,0,0,0,128,36h-.41C63.85,36.22,12,88.76,12,153.13V176a20,20,0,0,0,20,20H224a20,20,0,0,0,20-20V152A115.25,115.25,0,0,0,209.88,69.83ZM220,172H127.32l46.44-65A12,12,0,1,0,154.24,93L97.82,172H36V153.13c0-1.72,0-3.43.14-5.13H56a12,12,0,0,0,0-24H40.62c10.91-33.39,40-58.52,75.38-63.21V80a12,12,0,0,0,24,0V60.8A92,92,0,0,1,215.66,124H200a12,12,0,0,0,0,24h19.9c.06,1.33.1,2.66.1,4Z"};
  function icon(k) { return '<svg viewBox="0 0 256 256" aria-hidden="true"><path d="' + ICON[k] + '"/></svg>'; }
  function mk(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }
  function bt(t, f, c) { var e = mk('button', c, t); e.type = 'button'; e.onclick = f; return e; }
  var S = { i: 0, ready: false, look: null, col: 0, paid: 0, office: false, coded: {}, good: {}, got: {}, have: {}, part: {} }, OFFICE = 5;
  /* a step is finished once its script works, and for an Office upgrade once it has been bought too. Some are only needed if an older script has a number in it */
  function done(q) { return q.level ? !!S.coded[q.id] && C.lim[q.level[0]] >= q.level[1] : q.up ? !!S.got[q.up] : !!S.coded[q.id] || !!(q.skip && q.skip()); }
  function at() { var i = Q.findIndex(function (q) { return !done(q); }); return i < 0 ? Q.length : i; }
  function id() { var q = Q[S.i]; return q ? q.id : ''; }
  function gbp(n) { return '£' + Math.round(n || 0).toLocaleString('en-GB'); }
  /* things you buy by standing on a square: the square, its name, what it costs, and how the goal says it */
  var BUY = { cake: ['buycake', 'Cake fridge', 20, 'for a cake fridge'], staff: ['buystaff', 'Barista', 100, 'for a barista'], helper: ['buyhelper', 'Cake helper', 180, 'for a cake helper'], grill: ['buygrill', 'Grill', 250, 'for a grill'], big: ['buybig', 'Bigger shop', 1500, 'for a bigger shop'] }, SQUARE = {}, TOP = 6; Object.keys(BUY).forEach(function (k) { SQUARE[BUY[k][0]] = k; });
  $('menub').innerHTML = icon('menu'); $('codeb').innerHTML = icon('code'); $('back').innerHTML = icon('back'); $('cash').insertAdjacentHTML('afterbegin', icon('cash')); $('test').innerHTML = icon('play') + '<span>Test</span>';
  $('askf').appendChild(D.querySelector('#buddy svg').cloneNode(true));

  /* ================= full screen. It needs a tap, and on an iPad a swipe down can close it, so the next tap opens it again ================= */
  var R = D.documentElement, ask = R.requestFullscreen || R.webkitRequestFullscreen, quit = D.exitFullscreen || D.webkitExitFullscreen, wantFull = !!ask, drops = 0;
  function isFull() { return !!(D.fullscreenElement || D.webkitFullscreenElement); }
  function goFull() { if (!wantFull || isFull() || !ask) return; try { var p = ask.call(R, { navigationUI: 'hide' }); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
  D.addEventListener('pointerup', goFull, true); D.addEventListener('click', goFull, true);
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (e) { D.addEventListener(e, function () { if (!isFull() && wantFull) drops++; }); });
  ['gesturestart', 'dblclick', 'contextmenu'].forEach(function (e) { D.addEventListener(e, function (x) { x.preventDefault(); }); });

  /* ================= sliding a screen in over the shop ================= */
  var open = '', step = null, review = false, won = false, coolS = 0;
  function side(id) { ['codeside', 'office', 'dress'].forEach(function (k) { $(k).hidden = k !== id; }); $('split').className = id || ''; $('test').hidden = id !== 'codeside'; }
  function slide(id) { var was = open; open = id; SHOP.hold = true; $('ask').hidden = true; side(id); if (!$('view').contains($('stagewrap'))) { SHOP.into($('view')); $('split').getAnimations().forEach(function (a) { a.cancel(); }); } if ($('split').hidden) { $('split').hidden = false; $('split').animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)' }); } else if (was !== id) $(id).animate([{ opacity: 0, transform: 'translateX(' + (id === 'office' ? -24 : 24) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'ease-out' }); }
  function away() { open = ''; B.show(null); SHOP.look(null); var a = $('split').animate([{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: 230, easing: 'cubic-bezier(.4,0,1,1)' }); SHOP.into($('game')); a.onfinish = function () { if (!open) { $('split').hidden = true; } }; SHOP.hold = false; coolS = 1.2; hud(); }

  /* ================= the code screen ================= */
  function idle() { var o = step.scene(); SHOP.stage(Object.assign({}, o)); if (step.id === 'fast') SHOP.quick(false); SHOP.freeze(); C.mons(step.box); }
  function code(q, again) {
    if (q.own) { var OWN = window.CAFE_OWN, any = Object.keys(OWN.hats).filter(function (h) { return C.script(h); })[0]; if (!any) { sheet('When should your upgrade happen?', Object.keys(OWN.hats).map(function (h) { return [OWN.hats[h], function () { shut(); q.hats = [h]; C.add(h); code(q, again); }]; }).concat([['Not yet', shut]])); return; } q.hats = [any]; }
    C.still(); step = q; review = !!again; won = false; if (C.mode && !q.hats.every(function (h) { return C.script(h); })) q.hats.forEach(function (h) { C.add(h); }); C.view = q.hats; C.dear = q.cost; C.nums = q.nums; if (q.show) q.show(!!again); C.mode(S.py ? 'python' : 'blocks'); C.palette(q.pal, q.vars, q.seen); C.fresh(); slide('codeside'); idle(); SHOP.look(q.look);
    $('qt').textContent = q.title; state(''); B.forget(); $('ws').scrollTop = 0;
  }
  function state(k) { won = k === 'won'; $('top').className = k; window.WORDS.draw($('goal'), won ? (C.isPython() ? window.WORDS(step.win, null, 'bar') : step.win) : (C.isPython() ? window.WORDS(step.goal, null, 'bar') : step.goal)); $('help').hidden = won; $('done').hidden = !won && !review; $('done').textContent = step.room ? 'Back to the Office' : 'Back to the shop'; $('test').disabled = false; $('test').lastChild.textContent = won ? 'Test it again' : 'Test'; }
  function cap(t) { $('cap').textContent = t || ''; $('cap').hidden = !t; }
  var testing = false;
  function stop() { if (!testing) return; testing = false; SHOP.look(step.look); SHOP.drag(0, 0); C.unbox(); cap(''); idle(); $('test').disabled = false; $('split').classList.remove('testing'); }
  C.halt = stop;
  function test() {
    if (testing) return; B.show(null); if (!C.sync()) return; testing = true; $('test').disabled = true; $('split').classList.add('testing'); var q = step, t = 0, L = (q.run || []).slice(), end = q.time, early = 0; C.box(Object.assign({}, C.v, q.box || {})); cap(q.cap);
    function scene(o, v, c) { if (v) C.box(Object.assign({}, C.v, v)); if (c) cap(c); SHOP.stage(Object.assign({}, o, { step: tick })); }
    function tick(dt) { if (!testing) return; t += dt; while (L.length && L[0][0] <= t) L.shift()[1](scene, cap); if (q.until && !early && q.until()) { early = 1; end = Math.min(end, t + .9); } if (t >= end) { stop(); judge(); } }
    scene(q.scene());
  }
  function judge() {
    if (step.ok()) { if (!won) { state('won'); step.hats.forEach(function (h) { S.good[h] = C.gen([C.script(h)]); }); S.coded[step.id] = 1; C.save(); $('done').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 380 }); } return; }
    state(''); var d = step.diag(); if (d) { asked = d; B.forget(); B.show(d, true); }
  }
  var asked = null;
  ['tb', 'tp'].forEach(function (k) { $(k).addEventListener('click', function () { S.py = C.isPython(); C.save(); }); });
  $('test').onclick = test;
  $('help').onclick = function () { stop(); if (B.now()) { B.hint(); return; } if (asked) { B.show(asked, true); return; } var h = step.help, p = step.py, w = p ? { t: p[0], ask: p[1], tell: p[2] } : window.WORDS_HELP(h, null); B.forget(); B.show({ t: h[0], ask: h[1], tell: h[2], py: w, hat: step.hats[step.hats.length - 1] }, true); };
  $('done').onclick = leave; $('back').onclick = leave;
  function leave() {
    stop(); if (!C.sync()) { broken('There’s a mistake in your Python.'); return; } if (review && !step.ok()) { broken(); return; } var q = step, w = won && !review; SHOP.unstage(); SHOP.quick(!!S.got.machine); C.view = null; ['staff', 'helper'].forEach(function (h) { if (C.crew[h]) C.kick(h); }); step = null; asked = null; if (q.room) { office(); if (w) next(); return; } away(); if (w) next();
  }
  /* an old script that has stopped working would stop the whole shop, so it gets mended or put back */
  function broken(t) { sheet(t || 'This script doesn’t work any more.', [['Keep fixing it', shut, 'main'], [t && !review ? 'Leave it for now' : 'Put it back how it was', function () { shut(); var o = {}; Object.keys(S.good).forEach(function (h) { o[h] = S.good[h]; }); var py = C.isPython(); C.fresh(); C.mode('blocks'); C.load(C.get().map(function (s) { return step.hats.indexOf(s.hat) >= 0 && o[s.hat] ? o[s.hat] : C.gen([s]); }).join('\n')); if (py) C.mode('python'); leave(); }]]); }
  C.on = function (e, k, now, dt) { if (e === 'zone') { zone(k, now, dt); return; } if (e === 'edit' && step) { asked = null; B.show(null); if (won) state(''); } };

  /* ================= what the shop needs next ================= */
  function next() { var was = S.i; S.i = at(); begin(); C.save(); hud(); if (S.i > was) SHOP.party(); }
  var since = {}, target = 'machine';
  function begin() {
    var k = S.coded, h = S.have; if (k.walk) SHOP.show('machine'); if (k.coffee) { SHOP.show('serve'); SHOP.customers(!S.got.machine || id() === 'soon'); } if (k.soldout) { if (C.v.coffees < 0) C.clear(); if (!S.office) SHOP.pad('office', 'Office', OFFICE, S.paid); }
    if (S.office) SHOP.show('desk'); SHOP.quick(!!S.got.machine); if (k.open && !C.crew.open) { C.crew.open = 1; C.kick('open'); }
    if (h.cake) { SHOP.room('tables', 1); SHOP.room('cake', 1); SHOP.show('fridge'); } if (h.grill) { SHOP.room('grill', 1); SHOP.show('grill'); } if (h.big) { SHOP.room('big', 1); C.lim.big = true; C.v.sale = 0; } SHOP.crewOn(h.staff, h.helper);
    if (k.cake) SHOP.sells('cake'); if (k.sellcake) C.lim.stock = false; if (k.toast) SHOP.sells('toast'); if (k.order) SHOP.sells('order'); if (k.own) C.lim.own = true; SHOP.stock('cakes', Math.max(0, C.v.cakes || 0)); SHOP.stock('toasties', Math.max(0, C.v.toasties || 0));
    [['staff', k.staff1], ['helper', k.help1]].forEach(function (q) { if (q[1] && !C.crew[q[0]]) { C.crew[q[0]] = 1; if (q[0] === 'staff') C.v.tray = 0; C.kick(q[0]); } });
    squares(); since = { paid: C.log.paid, spilt: C.log.spilt, trays: C.log.trays, staff: C.log.staffPaid, helped: C.log.helped, toast: C.log.toastsold, cash: C.v.cash }; wait = {};
  }
  function squares() {
    var q = Q[S.i], k; Object.keys(BUY).forEach(function (x) { var B1 = BUY[x]; if (q && q.buy === x && !S.have[x]) SHOP.pad(B1[0], B1[1], B1[2], S.part[x] || 0); else SHOP.hide(B1[0]); });
    k = S.coded.restock; if (k && C.lim.coffee < TOP) SHOP.pad('levelup', 'Level ' + (C.lim.coffee + 1), C.v.level_cost, 0); else SHOP.hide('levelup'); if (S.coded.every && C.lim.coffee > 2 && C.lim.cake < TOP) SHOP.pad('cakeup', 'Level ' + (C.lim.cake + 1), C.v.cake_level_cost, 0); else SHOP.hide('cakeup');
  }
  /* the goal, how far along it is, and where the arrow points */
  var SAVING = { carry: 'to carry 2 coffees', price: 'to charge more', fast: 'for a faster machine' };
  /* the next useful place to stand while you're earning */
  function sell() { var w = SHOP.waiting(), it = w && w.item, v = C.v; if (it === 'cake') return S.coded.help2 ? null : v.cakes > 0 ? 'serve' : 'fridge'; if (it === 'toast') return v.toasties > 0 ? 'serve' : 'grill'; if (it === 'order') { var o = w.wants; return v.cakes < o[1] ? S.coded.help1 ? null : 'fridge' : v.toasties < o[2] ? 'grill' : v.coffees < o[0] ? 'machine' : 'serve'; } return S.coded.staff3 && !(v.coffees > 0) ? null : target; }
  function want() {
    var c = C.v.coffees || 0, L = C.log, cash = C.v.cash || 0, k = id(), q = Q[S.i], x, n; if (c < 1) target = 'machine'; else if (c >= C.lim.carry) target = 'serve'; function earn(cost, why, got) { return { t: 'Earn ' + gbp(cost) + ' ' + why + '.', n: Math.max(0, cash + (got || 0)), of: cost, p: sell() }; }
    if (C.log.snub > 5) return { t: 'Hardly anybody will pay ' + gbp(C.v.price) + '. Try a different price.', p: 'desk' };
    if (k === 'walk') return { t: 'Drag anywhere to walk.' };
    if (k === 'coffee') return { t: 'Walk to the coffee machine.', p: 'machine' };
    if (k === 'sell') return c > 0 ? { t: 'Take your coffee to the counter.', p: 'serve' } : { t: 'Make a coffee.', p: 'machine' };
    if (k === 'soldout') return L.paid < 3 ? { t: 'Sell 3 coffees.', n: L.paid, of: 3, p: L.paid + L.air ? sell() : 'serve' } : { t: 'Serve a customer when you’ve got no coffee.', p: 'serve' };
    if (k === 'speed2' && !S.office) return cash + S.paid < OFFICE ? earn(OFFICE, 'for an Office', S.paid) : { t: 'Stand on the Office square to buy it.', n: S.paid, of: OFFICE, p: 'office' };
    if (k === 'speed2') return { t: S.coded.speed2 ? 'Buy Speed 2 at your desk.' : 'Go to the desk in your Office.', p: 'desk' };
    if (q && q.up) return cash < q.cost ? earn(q.cost, SAVING[k]) : { t: 'You’ve got £' + q.cost + '. Go to the desk in your Office.', p: 'desk' };
    if (k === 'drop') return { t: 'Stay at the machine and see how many coffees you can carry.', p: 'machine' };
    if (k === 'till') return { t: 'Sell a coffee for ' + gbp(C.v.price) + '.', p: sell() };
    if (k === 'soon') return { t: 'Try out your faster machine.', p: 'machine' };
    if (k === 'open') return { t: 'Serve the last of your customers.', p: sell() };
    if (q && q.buy && !S.have[q.buy]) { x = BUY[q.buy]; n = S.part[q.buy] || 0; if (cash + n < x[2]) { if (S.coded.every && C.lim.coffee > 2 && C.lim.coffee < TOP && cash >= C.v.level_cost && C.v.level_cost < x[2] * .35) return { t: 'Level up your coffee to earn more.', p: 'levelup' }; if (S.coded.cakeup && C.lim.cake < TOP && cash >= C.v.cake_level_cost && C.v.cake_level_cost < x[2] * .35) return { t: 'Level up your cakes to earn more.', p: 'cakeup' }; } return cash + n < x[2] ? earn(x[2], x[3], n) : { t: 'Stand on the ' + x[1] + ' square to buy it.', n: n, of: x[2], p: x[0] }; }
    if (k === 'cake') return cash < 6 ? earn(6, 'for a tray of cakes') : { t: 'Stand at your cake fridge.', p: 'fridge' };
    if (k === 'sellcake' && C.v.cakes < 1) return cash < 6 ? earn(6, 'for a tray of cakes') : { t: 'Buy a tray of cakes.', p: 'fridge' };
    if (k === 'sellcake') return SHOP.waiting('cake') ? { t: 'They want a cake. Go to the counter.', p: 'serve' } : { t: 'Keep serving until somebody wants a cake.', p: sell() };
    if (k === 'restock' && (since.back || C.v.cakes < 3 && cash >= 18)) { since.back = 1; return { t: 'Stay at the fridge until you’ve got plenty of cakes.', p: 'fridge' }; }
    if (k === 'restock') return C.v.cakes > 2 ? { t: 'Sell some of your cakes.', p: sell() } : earn(18, 'to buy more cakes');
    if (q && q.level) { x = q.level[0] === 'coffee' ? 'level_cost' : 'cake_level_cost'; return cash < C.v[x] ? earn(C.v[x], 'to level up your ' + (q.level[0] === 'coffee' ? 'coffee' : 'cakes')) : { t: 'Stand on the Level ' + (C.lim[q.level[0]] + 1) + ' square by your ' + (q.level[0] === 'coffee' ? 'coffee' : 'cakes') + '.', p: q.level[0] === 'coffee' ? 'levelup' : 'cakeup' }; }
    if (k === 'staff1' || k === 'staff2' || k === 'staff3') return { t: 'See what your barista does.', p: sell() }; if (k === 'help1' || k === 'help2') return { t: 'See what your cake helper does.', p: null };
    if (k === 'toast') return { t: 'Stand at your grill.', p: 'grill' }; if (k === 'order' && L.toastsold - since.toast < 3) return { t: 'Sell 3 toasties.', n: L.toastsold - since.toast, of: 3, p: sell() }; if (k === 'order') return SHOP.waiting('order') ? { t: 'Go and see what this customer wants.', p: 'serve' } : { t: 'Look out for a big order.', p: sell() }; if (k === 'big') return { t: 'Sell something in your bigger shop.', p: sell() }; if (k === 'own') return { t: 'Make £1,000 in your bigger shop.', n: Math.max(0, cash - since.cash), of: 1000, p: sell() };
    return C.lim.coffee < TOP && cash >= C.v.level_cost ? { t: 'Level up your coffee.', p: 'levelup' } : C.lim.cake < TOP && cash >= C.v.cake_level_cost ? { t: 'Level up your cakes.', p: 'cakeup' } : { t: 'See how much money you can make.', p: sell() };
  }
  var hudWas = '', cashWas = null;
  function hud() {
    var w = want(), k = w.t + '|' + w.n; if (k !== hudWas) { var jump = hudWas && hudWas.split('|')[0] !== w.t; hudWas = k; $('gt').textContent = w.t; $('gb').hidden = !w.of; if (w.of) $('gb').firstChild.style.width = Math.min(100, 100 * w.n / w.of) + '%'; if (jump) $('goalc').animate([{ transform: 'translateY(-10px)', opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'ease-out' }); }
    var m = Math.round(C.v.cash || 0); if (m !== cashWas) { $('cash').lastChild.textContent = gbp(m); if (cashWas !== null && m > cashWas) $('cash').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 240 }); cashWas = m; } $('cash').hidden = !S.coded.coffee && !m; $('codeb').hidden = !Object.keys(S.coded).length; badge(); SHOP.point = open || !$('ask').hidden ? null : w.p || null;
  }
  var wait = {}, slow = 0, keep = 0;
  function prompt(q) { if (open || !$('ask').hidden) return; SHOP.hold = true; SHOP.point = null; $('ask').children[1].textContent = typeof q.prompt === 'function' ? q.prompt() : q.prompt; $('ask').lastChild.onclick = function () { code(q); }; $('ask').hidden = false; $('ask').animate([{ transform: 'translate(-50%,40px)', opacity: 0 }, { transform: 'translate(-50%,0)', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.34,1.4,.64,1)' }); }
  function zone(k, now, dt) {
    if (open || !$('ask').hidden) return; wait[k] = now ? (wait[k] || 0) + dt : 0; if (!now) { if (k === 'desk') S.away = 1; return; }
    if (k === 'desk' && wait[k] > .35 && S.away) { S.away = 0; office(); }
    var b1 = SQUARE[k], c1, need, amt; if (b1 && !S.have[b1] && wait[k] > .4) { slow -= dt; c1 = BUY[b1][2]; need = c1 - (S.part[b1] || 0); if (slow <= 0 && C.v.cash >= 1) { slow = .07; amt = Math.min(need, Math.floor(C.v.cash), Math.ceil(c1 / 28)); C.v.cash -= amt; S.part[b1] = (S.part[b1] || 0) + amt; SHOP.spend(k); if (S.part[b1] >= c1) { S.have[b1] = 1; SHOP.hide(k); begin(); SHOP.party(); C.save(); coolS = 1.4; } else SHOP.pad(k, BUY[b1][1], c1, S.part[b1]); hud(); } }
    if ((k === 'levelup' || k === 'cakeup') && wait[k] > .4) { var q = Q[S.i], cof = k === 'levelup', price = C.v[cof ? 'level_cost' : 'cake_level_cost']; if (q && q.level && !S.coded[q.id] && q.hats[0] === k) { if (C.v.cash >= price) prompt(q); return; } if (!C.script(k) || cof && C.v.cash < price) return; if ((wait[k + '2'] = (wait[k + '2'] || 0) - dt) > 0) return; wait[k + '2'] = 1.1; if (C.level(k)) { squares(); SHOP.party(); C.save(); if (at() !== S.i) next(); hud(); } }
    if (k === 'office' && !S.office && wait[k] > .4) { slow -= dt; if (slow <= 0 && C.v.cash >= 1) { slow = .17; C.v.cash -= 1; S.paid++; SHOP.spend('office'); SHOP.pad('office', 'Office', OFFICE, S.paid); hud(); if (S.paid >= OFFICE) { S.office = true; S.away = 1; SHOP.hide('office'); SHOP.unlock('office'); SHOP.show('desk'); SHOP.party(); C.save(); hud(); } } }
  }
  /* watching for the moment something goes wrong */
  function watch() {
    if (!S.ready) return; hud(); if (!open && !C.boxed() && ++keep > 40) { keep = 0; C.save(); } if (coolS > 0) { coolS -= .1; return; } if (open || !$('ask').hidden || !$('sheet').hidden) return; var q = Q[S.i], L = C.log, me = SHOP.me().position; if (!q || S.coded[q.id]) return;
    function stay(k, yes, t) { wait[k] = yes ? (wait[k] || 0) + .1 : 0; if (wait[k] > t) { wait[k] = 0; prompt(q); } } var k = q.id, mach = SHOP.z.machine.in(me);
    if (k === 'walk' && L.drag > 1.1) prompt(q); if (k === 'coffee') stay('m', mach, .6); if (k === 'sell') stay('s', SHOP.z.serve.in(me) && C.v.coffees > 0 && SHOP.waiting(), .7);
    if (k === 'soldout' && L.air > 0 && C.v.coffees < 0) prompt(q); if (k === 'drop') { if (L.spilt > since.spilt) stay('d', true, .7); else stay('m', mach && q.stuck() && C.v.coffees > 0, 4.5); }
    if (k === 'till' && L.paid > since.paid) stay('t', true, .5); if (k === 'soon') stay('m', mach && C.v.coffees < C.lim.carry, 1.6); if (k === 'open') stay('o', !SHOP.busyPeople(), 1.6);
    if (q.buy && !S.have[q.buy]) return; var serving = SHOP.z.serve.in(me); if (k === 'cake') stay('c', SHOP.z.fridge.in(me) && C.v.cash >= 6, .6); if (k === 'sellcake') stay('c', serving && SHOP.waiting('cake') && C.v.cakes > 0, .7); if (k === 'restock') stay('c', L.trays - since.trays > 1 && SHOP.z.fridge.in(me) && C.v.cakes > 11, .5);
    if (k === 'staff1' || k === 'help1' ) stay('c', true, 1); if (k === 'own') stay('c', C.v.cash - since.cash >= 1000, .4); if (k === 'staff2') stay('c', SHOP.at('staff') === 'counter' && C.v.tray > 0, 1.4); if (k === 'staff3') stay('c', L.staffPaid > since.staff && !C.running('staff'), 1.2); if (k === 'help2') stay('c', C.v.cakes > 0 && SHOP.waiting('cake'), 2.2);
    if (k === 'toast') stay('c', SHOP.z.grill.in(me), .6); if (k === 'order' && L.toastsold - since.toast >= 3) SHOP.sells('order'); if (k === 'order') stay('c', serving && SHOP.waiting('order'), .7); if (k === 'big') stay('c', L.paid > since.paid || L.staffPaid > since.staff, .4);
  }
  setInterval(watch, 100);

  /* ================= the Office ================= */
  var CARD = [['speed', 'Speed', 'Walk faster', function () { return C.lim.speed; }], ['carry', 'Carrying', 'Hold more coffees', function () { return C.lim.carry; }], ['price', 'Price', 'Charge more', function () { return C.lim.price; }], ['machine', 'Machine', 'Make coffee quicker', function () { return 4 - C.lim.make_time; }]];
  function office(note) {
    S.away = 0; slide('office'); SHOP.look({ face: 1 }); var o = $('office'), h = mk('header', 'ohead'), g = mk('div', 'cards'), x = bt('', function () { away(); }, 'sq'), m = mk('div', 'till'); o.innerHTML = ''; x.innerHTML = icon('back'); x.setAttribute('aria-label', 'Back to the shop'); m.innerHTML = icon('cash') + '<b>' + gbp(C.v.cash) + '</b>'; h.appendChild(x); h.appendChild(mk('h1', '', 'Office')); h.appendChild(m); o.appendChild(h); o.appendChild(g);
    CARD.forEach(function (c) {
      var q = Q.filter(function (y) { return y.up === c[0]; })[0], got = S.got[c[0]], live = got || Q.indexOf(q) === S.i, e = mk('div', 'card' + (live ? '' : ' shut')), t = mk('div'), bar = mk('div', 'lv'), r = mk('div', 'buy'), lv = c[3](), pick = got && c[0] === 'price', short = live && !got ? (q.cost || 0) - Math.round(C.v.cash || 0) : 0; e.dataset.k = c[0];
      e.insertAdjacentHTML('beforeend', '<span class="pic">' + icon(c[0]) + '</span>'); t.appendChild(mk('b', '', c[1])); t.appendChild(mk('span', note && note.k === c[0] || short > 0 ? 'said' : '', note && note.k === c[0] ? note.t : short > 0 ? 'You need £' + short + ' more' : pick ? 'Choose what to charge' : c[2])); if (!pick) { for (var k = 0; k < 3; k++) bar.appendChild(mk('i', k < lv ? 'on' : '')); t.appendChild(bar); } e.appendChild(t); e.appendChild(r);
      if (!live) r.innerHTML = '<span class="lk">' + icon('lock') + '</span>'; else if (got) r.appendChild(bt('See code', function () { code(q, true); }));
      else { r.appendChild(mk('em', '', q.cost ? '£' + q.cost : 'Free')); if (!S.coded[q.id]) { var z = bt('Code it', function () { code(q); }, 'main'); z.disabled = short > 0; r.appendChild(z); } else { var y = bt('Buy', function () { buy(q); }, 'main'); y.disabled = !q.check && (C.v.cash || 0) < q.cost; r.appendChild(y); } }
      if (pick) { e.classList.add('wide'); var w = mk('div', 'cost'); [1, 2, 3, 4, 5].map(function (n) { return n * Math.pow(2, C.lim.coffee - 1); }).forEach(function (n) { w.appendChild(bt('£' + n, function () { C.v.price = n; C.log.snub = 0; C.save(); office(); }, C.v.price === n ? 'main' : '')); }); e.appendChild(w); } g.appendChild(e);
    });
  }
  function buy(q) {
    var had = C.v.cash; if (!C.buy(q.hats[0], q.cost)) { office({ k: q.up, t: had < q.cost ? 'Your if said no, because you’ve only got £' + had + '.' : 'That didn’t work, so you’ve got your money back.' }); $('office').querySelector('[data-k="' + q.up + '"]').animate([{ transform: 'none' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(9px)' }, { transform: 'none' }], { duration: 260 }); return; }
    S.got[q.up] = 1; S.i = at(); begin(); C.save(); office(); SHOP.party(); hud(); var c = $('office').querySelector('[data-k="' + q.up + '"]'), L = c.querySelectorAll('.lv .on'); if (L.length) L[L.length - 1].animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); c.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }], { duration: 300 });
  }

  /* ================= the menu, and the scripts they have written ================= */
  function sheet(t, L, extra) { var b = $('sheetin'); b.className = ''; b.innerHTML = ''; b.appendChild(mk('h1', '', t)); if (extra) b.appendChild(mk('p', '', extra)); L.forEach(function (l) { b.appendChild(bt(l[0], l[1], l[2])); }); $('sheet').hidden = false; b.animate([{ transform: 'scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 170, easing: 'ease-out' }); if (!open) SHOP.hold = true; }
  function shut() { $('sheet').hidden = true; if (!open && $('ask').hidden) SHOP.hold = false; }
  $('sheet').onclick = function (e) { if (e.target === $('sheet')) shut(); };
  $('menub').onclick = function () { var L = [['Keep playing', shut, 'main']]; if (ask) L.push([isFull() ? 'Leave full screen' : 'Go full screen', function () { if (isFull()) { wantFull = false; quit.call(D); } else { wantFull = true; goFull(); } shut(); }]); L.push(['Type a code', typeIn]); L.push(['Start again', function () { sheet('Start again from the beginning?', [['Keep playing', shut, 'main'], ['Start again', restart]], 'You’ll lose your scripts and your money.'); }]); sheet('Paused', L); };
  $('codeb').onclick = function () { var L = [], done = {}; Q.forEach(function (q) { if (S.coded[q.id]) done[q.name] = q; }); Object.keys(done).forEach(function (n) { L.push([n, function () { shut(); var now = Q[S.i]; if (now && !now.up && !S.coded[now.id] && now.name === n) code(now); else code(done[n], true); }]); }); L.push(['Back to the shop', shut, 'main']); sheet('Your scripts', L); };
  /* ================= codes. The save code holds the step, the price, the two levels and what they look like, and nothing about who they are ================= */
  var W1 = FOLK.SIZE * 6, code8 = '';
  function pack() { var w = Math.pow(2, C.lim.coffee - 1), p = Math.max(1, Math.min(5, Math.round((C.v.price || 1) / w))); return !S.ready || S.i < 1 ? '' : FOLK.make((((S.i - 1) * 5 + p - 1) * 6 + C.lim.coffee - 1) * 6 * W1 + (C.lim.cake - 1) * W1 + FOLK.num(S.look) * 6 + S.col); }
  function unpack(t) { var n = FOLK.read(t), w, o; if (n === null) return null; w = n % W1; n = Math.floor(n / W1); if (n >= Q.length * 180) return null; o = { cake: n % 6 + 1 }; n = Math.floor(n / 6); o.coffee = n % 6 + 1; n = Math.floor(n / 6); o.price = n % 5 + 1; o.i = Math.floor(n / 5) + 1; o.look = FOLK.from(Math.floor(w / 6)); o.col = w % 6; return o; }
  function badge() { var e = $('save'), t = pack(); if (t === code8) return; code8 = t; e.hidden = !t; e.lastChild.textContent = t.slice(0, 4) + ' ' + t.slice(4); }
  $('save').onclick = function () { sheet('Write this in your book', [['Keep playing', shut, 'main']], 'Type it in next time, on any iPad, and you’ll carry on from here. Your money isn’t saved, but your shop and your scripts are.'); var c = mk('b', 'big', code8.slice(0, 4) + ' ' + code8.slice(4)); $('sheetin').insertBefore(c, $('sheetin').children[1]); };
  function typeIn() {
    sheet('Type your code', [[S.ready ? 'Keep playing' : 'Back', shut]]); var d = mk('div', 'pad'), t = '', cells, msg, b2 = $('sheetin'); b2.classList.add('keys'); d.innerHTML = '<div class="cells"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><p class="wrong"></p><div class="keypad"></div>'; b2.insertBefore(d, b2.children[1]); cells = d.firstChild; msg = cells.nextSibling;
    function draw() { [].forEach.call(cells.children, function (e, i) { e.textContent = t[i] || ''; e.className = i === t.length ? 'here' : ''; }); }
    ('1' + FOLK.keys + '<').split('').forEach(function (k) { d.lastChild.appendChild(bt(k === '<' ? 'Delete' : k, function () { if (k === '<') t = t.slice(0, -1); else if (t.length < 8) t += k; if (t === '6212') { list(); return; } msg.textContent = ''; draw(); if (t.length === 8) { var o = unpack(t); if (o) setTimeout(function () { shut(); S.look = o.look; S.col = o.col; jump(o.i, o); }, 200); else { msg.textContent = 'That code doesn’t work, so check it against your book.'; cells.animate([{ transform: 'none' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(9px)' }, { transform: 'none' }], { duration: 240 }); } } }, k === '<' ? 'del' : '')); }); draw();
  }
  /* the teacher's code lists every step and jumps to it with the earlier scripts already written */
  function list() { sheet('Jump to a step', Q.map(function (q, i) { return q.skip ? null : [q.title, function () { shut(); jump(i); }]; }).filter(Boolean).concat([['Finished shop', function () { shut(); jump(Q.length); }], ['Cancel', shut, 'main']])); $('sheetin').classList.add('steps'); }
  /* tidy versions of every script that comes before a step */
  function tidy(n) {
    var had = function (k) { return Q.findIndex(function (q) { return q.id === k; }) < n; }, I = '    ', P = []; function def(name, L) { P.push('def ' + name + '():\n' + L.map(function (l) { return I + l; }).join('\n') + '\n'); } function put(l) { return l.map(function (x) { return I + x; }); }
    var make = ['wait(shop.make_time)', 'shop.coffees = shop.coffees + 1'], serve = ['shop.cash = shop.cash + shop.price', 'shop.coffees = shop.coffees - 1'], tray = ['shop.cash = shop.cash - 6', 'shop.cakes = shop.cakes + 6'];
    if (had('walk')) { def('on_start', ['shop.speed = 1']); def('on_drag', ['player.walk_towards(finger, shop.speed)']); } if (had('coffee')) def('at_machine', had('drop') ? ['if shop.coffees < shop.max_carry:'].concat(put(make)) : make); if (had('sell')) def('on_serve', had('soldout') ? ['if shop.coffees > 0:'].concat(put(serve)) : serve);
    if (had('speed2')) def('buy_speed', ['shop.speed = shop.speed + 1']); if (had('carry')) def('buy_carry', ['shop.cash = shop.cash - 8', 'shop.max_carry = shop.max_carry + 1']); if (had('price')) def('buy_price', ['shop.cash = shop.cash - 12', 'shop.price = shop.price + 1']); if (had('fast')) def('buy_machine', ['if shop.cash >= 16:'].concat(put(['shop.cash = shop.cash - 16', 'shop.make_time = shop.make_time - 1']))); if (had('open')) def('on_open', ['while True:', I + 'shop.add_customer()', I + 'wait(3)']);
    if (had('cake')) def('at_fridge', had('restock') ? ['if shop.cakes < 1:'].concat(put(tray)) : tray); if (had('sellcake')) def('on_cake', ['if shop.cakes > 0:', I + 'shop.cakes = shop.cakes - 1', I + 'shop.cash = shop.cash + shop.cake_price']); if (had('level')) def('level_up_coffee', had('every') ? ['shop.cash = shop.cash - shop.level_cost', 'shop.price = shop.price * 2', 'shop.level_cost = shop.level_cost * 2'] : ['shop.cash = shop.cash - 20', 'shop.price = shop.price * 2']);
    if (had('cakeup')) def('level_up_cakes', ['if shop.cash >= shop.cake_level_cost:', I + 'shop.cash = shop.cash - shop.cake_level_cost', I + 'shop.cake_price = shop.cake_price * 2', I + 'shop.cake_level_cost = shop.cake_level_cost * 2']);
    if (had('staff1')) { var j = ['barista.walk_to(machine)', 'wait(shop.make_time)', 'shop.tray = shop.tray + 1', 'barista.walk_to(counter)'].concat(had('staff2') ? ['shop.tray = shop.tray - 1', 'shop.cash = shop.cash + shop.price'] : []); def('on_barista_start', had('staff3') ? ['while True:'].concat(put(j)) : j); }
    if (had('help1')) def('on_helper_start', ['while True:', I + 'if shop.cakes < 1:', I + I + 'helper.walk_to(fridge)'].concat(tray.map(function (x) { return I + I + x; }), had('help2') ? [I + 'else:', I + I + 'helper.walk_to(counter)', I + I + 'shop.cakes = shop.cakes - 1', I + I + 'shop.cash = shop.cash + shop.cake_price'] : []));
    if (had('toast')) { def('at_grill', ['wait(shop.toast_time)', 'shop.cash = shop.cash - 2', 'shop.toasties = shop.toasties + 1']); def('on_toastie', ['if shop.toasties > 0:', I + 'shop.toasties = shop.toasties - 1', I + 'shop.cash = shop.cash + shop.toast_price']); } if (had('order')) def('on_big_order', [].concat.apply([], [['coffees', 'price'], ['cakes', 'cake_price'], ['toasties', 'toast_price']].map(function (x) { return ['shop.cash = shop.cash + shop.order_' + x[0] + ' * shop.' + x[1], 'shop.' + x[0] + ' = shop.' + x[0] + ' - shop.order_' + x[0]]; }))); if (had('big')) def('on_payment', ['shop.sale = shop.sale * shop.bonus']);
    return P.join('\n');
  }
  function jump(n, o) {
    var had = function (k) { return Q.findIndex(function (q) { return q.id === k; }) < n; }, t = tidy(n), q = Q[n], cof, cak; C.fresh(); C.mode('blocks'); C.view = null; if (open) { $('dress').innerHTML = ''; SHOP.unpose(); away(); } SHOP.reset(); C.wipe(); S.ready = true; S.coded = {}; S.got = {}; S.good = {}; S.have = {}; S.part = {}; S.paid = 0; S.office = false; hudWas = ''; cashWas = null; $('ask').hidden = true; looks(-1); if (t) C.load(t); C.fresh();
    Q.slice(0, n).forEach(function (x) { if (x.skip) return; if (!x.own) S.coded[x.id] = 1; if (x.up) S.got[x.up] = 1; if (x.buy) S.have[x.buy] = 1; }); if (n >= Q.length) S.coded.own = 1; if (had('speed2')) { S.office = true; S.paid = OFFICE; SHOP.unlock('office'); C.log.bought.buyspeed = 1; C.lim.speed = C.v.speed = 2; } if (had('carry')) { C.lim.carry = C.v.max_carry = 2; C.lim.auto = false; } if (had('fast')) C.lim.make_time = C.v.make_time = 2;
    cof = Math.max(had('every') ? 3 : had('level') ? 2 : 1, o ? o.coffee : 1); cak = Math.max(had('cakeup') ? 2 : 1, o ? o.cake : 1); C.lim.coffee = cof; C.lim.cake = cak; C.v.level_cost = 20 * Math.pow(2, cof - 1); C.v.cake_level_cost = 60 * Math.pow(2, cak - 1); C.v.cake_price = 3 * Math.pow(2, cak - 1); if (had('price')) { C.lim.price = 2; C.v.price = (o ? o.price : 2) * Math.pow(2, cof - 1); }
    C.v.cash = !q ? 0 : q.id === 'speed2' ? OFFICE : q.buy ? BUY[q.buy][2] + 10 : q.level ? C.v[q.level[0] === 'coffee' ? 'level_cost' : 'cake_level_cost'] : q.id === 'restock' ? 20 : q.cost || 0; if (n > Q.findIndex(function (x) { return x.id === 'cake'; })) C.v.cakes = q && q.id === 'restock' ? 0 : 6; C.get().forEach(function (x) { S.good[x.hat] = C.gen([x]); }); S.i = at(); C.log.sold = 1; begin(); C.save(); hud();
  }
  function restart() { shut(); $('ed').value = C.gen(); C.mode('blocks'); C.view = null; SHOP.reset(); C.wipe(); C.fresh(); blank(); who(); C.save(); }

  /* ================= who you are ================= */
  function blank() { S.i = 0; S.ready = false; S.paid = 0; S.office = false; S.got = {}; S.have = {}; S.part = {}; S.py = false; S.coded = {}; S.good = {}; S.look = FOLK.copy(FOLK.LIST[Math.floor(Math.random() * 24)]); S.col = Math.floor(Math.random() * 6); hudWas = ''; cashWas = null; $('ask').hidden = true; }
  function looks(k) { SHOP.dress({ me: FOLK.spec(S.look), col: FOLK.APRON[S.col], hire: [], on: 0 }, k); }
  function who() { slide('dress'); looks(0); FOLK.build($('dress'), S.look, { col: S.col, turn: function (c) { S.col = c; looks(0); }, code: typeIn, start: function () { S.ready = true; looks(-1); $('dress').innerHTML = ''; SHOP.unpose(); away(); begin(); hud(); C.save(); } }); }

  /* ================= starting ================= */
  C.quest = function () { return S; }; var o = C.start(); if (o && o.q && o.q.look) Object.keys(S).concat(['py']).forEach(function (k) { if (o.q[k] !== undefined) S[k] = o.q[k]; }); else blank(); if (o && o.q && o.q.bought) S.got.speed = 1; if (o && !S.have) S.have = {}; if (!S.part) S.part = {}; S.i = at();
  if (S.office) SHOP.unlock('office'); if (!S.ready) who(); else { looks(-1); C.crew = {}; begin(); hud(); sheet('Is this your shop?', [['Yes, keep playing', shut, 'main'], ['No, start a new one', restart], ['I’ve got a code', typeIn]]); }   // iPads are shared, and somebody else might have left this open
  window.CAFE = { fin: function () { won = true; review = false; leave(); }, begin: begin, watch: watch, tidy: tidy, jump: jump, pack: pack, unpack: unpack, BUY: BUY, S: S, code: code, test: test, leave: leave, office: office, want: want, state: function () { return { open: open, testing: testing, won: won, ask: !$('ask').hidden, drops: drops }; } };
})();
