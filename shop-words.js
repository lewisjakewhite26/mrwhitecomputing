/* The same help, said in Python. Everything is written for blocks first, and this turns it into the line of code they would type.
   Anything between ` marks is code. Set window.WORDS_CHECK to a function to be told about block words that slip through. */
(function () {
  'use strict';
  var C = window.CODE, S = 'shop.'; if (!C) return;
  var AT, DEF = { 'When the game starts': 'on_start', 'When you drag across the shop': 'on_drag', 'When you stand at the machine': 'at_machine', 'When you serve a customer': 'on_serve', 'When you step on the price square': 'on_price_square', 'When you step on the speed square': 'on_speed_square', 'When you buy more speed': 'buy_speed', 'When you pay to carry more': 'buy_carry', 'When you put your price up': 'buy_price', 'When you buy a faster machine': 'buy_machine', 'When you step on the machine square': 'on_machine_square', 'When the shop opens': 'on_open', 'When your barista starts work': 'on_barista_start', 'When your greeter starts work': 'on_greeter_start', 'When you stand at the cake fridge': 'at_fridge', 'When somebody asks for a cake': 'on_cake', 'When you level up your coffee': 'level_up_coffee', 'When you level up your cakes': 'level_up_cakes', 'When you stand at the grill': 'at_grill', 'When somebody asks for a toastie': 'on_toastie', 'When somebody has a big order': 'on_big_order', 'When somebody pays you': 'on_payment', 'When a customer’s happy': 'on_happy', 'When a customer walks in': 'on_arrive', 'Every 10 seconds': 'every_10_seconds', 'When your cake helper starts work': 'on_helper_start' };
  var HAT = { start: 'on_start', drag: 'on_drag', machine: 'at_machine', serve: 'on_serve', price: 'on_price_square', speed: 'on_speed_square', buyspeed: 'buy_speed', buycarry: 'buy_carry', buyprice: 'buy_price', buymachine: 'buy_machine', time: 'on_machine_square', open: 'on_open', staff: 'on_barista_start', street: 'on_greeter_start', fridge: 'at_fridge', cake: 'on_cake', levelup: 'level_up_coffee', cakeup: 'level_up_cakes', grill: 'at_grill', toast: 'on_toastie', order: 'on_big_order', till: 'on_payment', happy: 'on_happy', arrive: 'on_arrive', ten: 'every_10_seconds', helper: 'on_helper_start' };
  var VAR = 'cash|coffees|price|speed|make_time|tray|queue|max_carry|cakes|toasties|cake_price|toast_price|toast_time|level_cost|cake_level_cost|sale|bonus', FIRST = { price: 1, speed: 3, make_time: 3 };
  function q(x) { return '`' + x + '`'; } function num(x) { x = String(x).replace('−', '-'); return /^-?\d+(\.\d+)?$/.test(x) ? +x : x; }
  function val(x) { x = num(x); return typeof x === 'number' ? String(x) : x[0] === '-' ? '-' + S + x.slice(1) : S + x; }
  function change(v, x) { x = num(x); var neg = typeof x === 'number' ? x < 0 : x[0] === '-', a = typeof x === 'number' ? Math.abs(x) : S + x.replace('-', ''); return S + v + ' = ' + S + v + (neg ? ' - ' : ' + ') + a; }
  function def(h) { return q('def ' + (DEF[h] || HAT[h]) + '():'); }
  function home(d) { return d.hat || (d.n && (C.all(null, function (x) { return x === d.n; })[0] || {}).hat); }   // which script the thing being pointed at is in
  var SOLD = { cake: 'cakes', toast: 'toasties' };
  /* the whole line, as it should look once the bit being pointed at has been put right */
  function fixed(d, arg, x, op) { var a = d.n.a.slice(); a[arg] = num(x); if (op) a[1] = op; return q(C.code(d.n, a)); }
  function to(d, arg, x, op) { return 'Change this line to ' + fixed(d, arg, x, op) + '.'; }
  var OP = { 'is more than': '>', 'is less than': '<', 'is exactly': '==', 'is at least': '>=' }, HATS = Object.keys(DEF).join('|');
  /* what "show me how" says, matched from the top */
  var TELL = [
    [/^(?:Change it to|Swap the number for|Change the number to|Change is exactly to is more than, and make the number) (−?[\w]+)\.$/, function (d, m) { var n = d.n; if (!n) return null; if (n.op === 'if') return to(d, 2, m[1], /exactly/.test(m[0]) ? '>' : null); return to(d, n.op === 'wait' ? 0 : 1, m[1]); }],
    [/^(?:Make it say|Change it to|Change is exactly to)(?: (?:\w+))? ?(is more than|is less than|is at least),?(?: and make the number)? (\w+)\.$/, function (d, m) { var v = /say (\w+) is/.exec(m[0]), a = d.n.a.slice(); if (v) a[0] = v[1]; a[1] = OP[m[1]]; a[2] = num(m[2]); return 'Change this line to ' + q(C.code(d.n, a)) + '.'; }],
    [/^Change the wait to (\d) seconds\.$/, function (d, m) { return to(d, 0, m[1]); }],
    [/^Change (\w+) to (cash|coffees|tray|queue)\.$/, function (d, m) { var a = d.n.a.slice(), i = a[0] === m[1] ? 0 : a[2] === m[1] ? 2 : 0; a[i] = m[2]; return 'Change this line to ' + q(C.code(d.n, a)) + '.'; }],
    [/^(?:Change|Set) (\w+) to (\d+)\.$/, function (d, m) { return (d.n && d.n.op === 'set' ? 'Change this line to ' : 'Under ' + q('def on_start():') + ', type ') + q(S + m[1] + ' = ' + m[2]) + '.'; }],
    [/^Put the price back to (\d+)\.$/, function (d, m) { return d.n && d.n.op === 'set' ? to(d, 1, m[1]) : 'Make sure that price only ever gets to ' + m[1] + '.'; }],
    [/^Change away from to towards\.$/, function () { return 'Change ' + q('walk_away') + ' to ' + q('walk_towards') + '.'; }],
    [/^Choose the (street)\.$/, function (d, m) { return to(d, 0, m[1]); }], [/^Choose the machine or the counter\.$/, function () { return 'Write machine or counter inside the brackets.'; }],
    [/^Put a set block for (\w+) under When the game starts\.$/, function (d, m) { return 'Under ' + def('start') + ', type ' + q(S + m[1] + ' = ' + (FIRST[m[1]] || 0)) + '.'; }],
    [/^Put set speed under When the game starts\.$/, function () { return 'Under ' + def('start') + ', type ' + q('shop.speed = 3') + '.'; }],
    [/^Set price to 1 under When the game starts(, then use price here)?\.$/, function (d, m) { return 'Under ' + def('start') + ', type ' + q('shop.price = 1') + (m[1] ? ', then use ' + q('shop.price') + ' on this line.' : '.'); }],
    [/^Drag blocks from the bottom/, function (d) { return 'Type your lines under ' + def(d.hat) + ', and use Indent to move them in.'; }], [/^Drag this yellow block up/, function (d) { return 'Start a new script by typing ' + def(d.pal) + ' at the left edge.'; }],
    [/^Move it under (When [\w ]+?), so that it only runs once\.$/, function (d, m) { return 'Move this line so that it’s under ' + def(m[1]) + ', where it only runs once.'; }],
    [/^Move it under When you serve a customer, with the selling/, function () { return 'Move it under ' + def('serve') + ', with the selling lines inside it.'; }],
    [/^Move it under (When [\w ]+)\.$/, function (d, m) { return 'Move this line so that it’s under ' + def(m[1]) + '.'; }],
    [/^Take this block away and use change coffees at the machine\.$/, function () { return 'Take this line out, then type ' + q(change('coffees', 1)) + ' under ' + def('machine') + '.'; }],
    [/^Take it away and use change cash when you serve a customer\.$/, function () { return 'Take this line out, then type ' + q(change('cash', 'price')) + ' under ' + def('serve') + '.'; }],
    [/^Take this block away, because change (\w+) does the job\.$/, function (d, m) { return 'Take this line out, because you’ve already got a line that changes ' + m[1] + '.'; }],
    [/^Take this block away, or move it to the script where it belongs\.$/, function () { return 'Take this line out, or move it under the def where it belongs.'; }], [/^(?:Take this block away|Drag this block back down to the bottom|Drag this block down to the bottom to take it away)\.$/, function () { return 'Take this line out.'; }],
    [/^Drag this yellow block down to the bottom/, function () { return 'Delete ' + def('open') + ' and all the lines under it.'; }],
    [/^Take this block out of your barista’s script\.$/, function () { return 'Take this line out of your barista’s script.'; }],
    [/^Keep one block that changes coffees by 1/, function () { return 'Keep one line that says ' + q(change('coffees', 1)) + ' and take the others out.'; }],
    [/^Put a wait block above this one\.$/, function () { return 'Type ' + q('wait(3)') + ' above this line.'; }],
    [/^You need change blocks for cash and (\w+)\.$/, function (d, m) { return 'You need one line that changes ' + q('shop.cash') + ' and another that changes ' + q(S + m[1]) + '.'; }],
    [/^Drag an if block in here/, function (d) { return 'Type ' + q('if shop.' + (SOLD[home(d)] || 'coffees') + ' > 0:') + ' above these lines, then use Indent to move both of them in.'; }],
    [/^Put both change blocks inside an if block that checks cash\.$/, function (d) { return 'Type ' + q('if shop.cash > ' + ((d.cost || 10) - 1) + ':') + ' above these lines, then use Indent to move both of them in.'; }],
    [/^Drag it inside the if block\.$/, function () { return 'Use Indent to move this line in, so that it’s inside the if.'; }],
    [/^Put bring in a customer inside an if block that checks queue\.$/, function () { return 'Type ' + q('if shop.queue < 4:') + ' above this line, then use Indent to move this line in.'; }],
    [/^Drag it inside the forever block\.$/, function () { return 'Put this line underneath ' + q('while True:') + ' and use Indent to move it in.'; }],
    [/^Put the if inside the forever block, not around it\.$/, function () { return 'Put ' + q('while True:') + ' first, then move the if in underneath it.'; }],
    [/^Drag a forever block in, then put the if inside it\.$/, function () { return 'Type ' + q('while True:') + ' at the top of this script, then use Indent to move everything else in.'; }],
    [/^Drag an if else block in\./, function () { return 'Type ' + q('else:') + ' underneath your if, lined up with it. The selling goes inside the else.'; }], [/^Drag those blocks into the space under else\.$/, function () { return 'Put those lines underneath ' + q('else:') + ' and use Indent to move them in.'; }],
    [/^Put the whole job inside an if that says cakes is less than 1\.$/, function () { return 'Type ' + q('if shop.cakes < 1:') + ' above this, then use Indent to move the whole job in.'; }],
    [/^Keep one change cash and one change (\w+), and take the others away\.$/, function (d, m) { return 'Keep one line that changes ' + q('shop.cash') + ' and one that changes ' + q(S + m[1]) + ', and take the others out.'; }],
    [/^Under else, keep one change cakes by −1 and one change cash by cake_price\.$/, function () { return 'Inside the else, keep one ' + q(change('cakes', -1)) + ' and one ' + q(change('cash', 'cake_price')) + '.'; }],
    [/^Take this block out of your (barista|helper)’s script/, function (d, m) { return 'Take this line out of your ' + m[1] + '’s script.'; }],
    [/^Move the wait to the top\.$/, function (d) { return 'Move ' + q(C.code(d.n, d.n.a)) + ' to the top.'; }],
    [/^Drag a forever block in, then put/, function () { return 'Type ' + q('while True:') + ', then put ' + q('shop.add_customer()') + ' and ' + q('wait(3)') + ' inside it.'; }],
    [/^Put the wait, the if and bring in a customer inside/, function () { return 'Type ' + q('while True:') + ' above the wait and the if, then use Indent to move them in.'; }],
    [/^Drag a forever block in, then move the whole job inside it\.$/, function () { return 'Type ' + q('while True:') + ' at the top of this script, then use Indent to move the whole job in.'; }],
    [/^Put wait (\d) seconds inside the forever block\.$/, function (d, m) { return 'Type ' + q('wait(' + m[1] + ')') + ' inside the ' + q('while True:') + ' loop.'; }],
    [/^Drag the blocks out of the forever, then take it away\.$/, function () { return 'Take ' + q('while True:') + ' out, then move the lines that were inside it back to the left.'; }],
    [/^Drag those blocks into the space inside the (forever|if)\.$/, function (d, m) { return 'Put those lines underneath this one and use Indent to move them in.'; }],
    [/^Keep one bring in a customer block and take the others away\.$/, function () { return 'Keep one ' + q('shop.add_customer()') + ' and take the others out.'; }],
    [/^Move walk to the street above the forever block\.$/, function () { return 'Move ' + q('greeter.walk_to(street)') + ' above ' + q('while True:') + '.'; }],
    [/^Move walk to the counter so that it’s under change tray by 1\.$/, function () { return 'Move ' + q('barista.walk_to(counter)') + ' so that it’s under ' + q(change('tray', 1)) + '.'; }],
    [/^Put this under walk to the machine, and keep the wait in between them\.$/, function () { return 'Put this line under ' + q('barista.walk_to(machine)') + ', and keep the wait in between them.'; }],
    [/^If this is where the coffee is made, change it to 1\.$/, function (d) { return 'If this is where the coffee is made, change this line to ' + fixed(d, 1, 1) + '.'; }],
    [/^Use tray here instead\.$/, function () { return 'Use ' + q('shop.tray') + ' here instead.'; }], [/^Choose (\d) or more/, function (d, m) { return to(d, 1, m[1]).slice(0, -1) + ', and you can buy a faster machine later.'; }]
  ];
  /* anything left over: phrases first, then single words */
  var BITS = [
    [new RegExp('change (' + VAR + ') by (\\w+) × (\\w+)', 'g'), function (m, v, x, y) { return q(S + v + ' = ' + S + v + ' + ' + S + x + ' * ' + S + y); }], [new RegExp('multiply (' + VAR + ') by (\\w+)', 'g'), function (m, v, x) { return q(S + v + ' = ' + S + v + ' * ' + val(x)); }],
    [/\bwait (\d+) seconds?/g, function (m, x) { return q('wait(' + x + ')'); }],
    [/wait (make_time|toast_time)( seconds)?/g, function (m, v) { return q('wait(shop.' + v + ')'); }], [/walk to the fridge/gi, q('helper.walk_to(fridge)')],
    [new RegExp('change (' + VAR + ') by (−?\\w+)', 'gi'), function (m, v, x) { return q(change(v, x)); }], [new RegExp('\\bset (' + VAR + ') to (\\w+)', 'gi'), function (m, v, x) { return q(S + v + ' = ' + val(x)); }],
    [/walk to the (machine|counter|street)/gi, function (m, p) { return q((AT === 'helper' ? 'helper' : p === 'street' ? 'greeter' : 'barista') + '.walk_to(' + p + ')'); }], [/\bbring in a customer\b/g, q('shop.add_customer()')],
    [new RegExp('\\b(' + HATS + ')\\b', 'g'), function (m) { return def(m); }], [/^This forever block/, 'The ' + q('while True:') + ' loop'], [/inside (?:the|a|this) forever(?: block)?/g, 'inside the ' + q('while True:') + ' loop'], [/\b(?:the|a|this) forever(?: block)?\b/g, 'the ' + q('while True:') + ' loop'], [/\bforever\b/g, q('while True:')],
    [/\bif block\b/g, 'if'], [/\bblocks\b/g, 'lines'], [/\bBlocks\b/g, 'Lines'], [/\bblock\b/g, 'line'], [/^Use (`[^`]+`) instead of this\.$/, 'Swap this line for $1.'], [/^Add (`[^`]+`) to this/, 'Type $1 in this'], [/^Add (`)/, 'Type $1'], [/\btake the others away\b/g, 'take the others out'], [/the yellow box/g, 'the gap']
  ];
  /* the three steps of help for each quest, found by the first one */
  var HELP = {
    'Which of your two scripts': [0, 'Nobody can walk until you’ve set `shop.speed`, and the best place to do that is under `def on_start():`.', 'Type `shop.speed = 3` under `def on_start():`, then `player.walk_towards(finger, shop.speed)` under `def on_drag():`.'],
    'What has to happen before you get': [0, 'Under `def at_machine():` you need one line that waits and another that changes `shop.coffees`.', 'Under `def at_machine():`, type `wait(3)` and then `shop.coffees = shop.coffees + 1`.'],
    'What swaps hands': [0, 'You’ll need two lines under `def on_serve():`, because `shop.coffees` goes down and `shop.cash` goes up.', 'Type `shop.price = 1` under `def on_start():`. Under `def on_serve():`, type `shop.coffees = shop.coffees - 1` and `shop.cash = shop.cash + shop.price`.'],
    'When should you be able to sell': [0, 'Both of the lines that sell a coffee need to be inside an if that checks `shop.coffees`.', 'Type `if shop.coffees > 0:` above the two selling lines, then use Indent to move both of them in.'],
    'What could make one block': ['What could make one line bring in customers again and again?', 'You need `wait` and `shop.add_customer()`, and both of them have to be inside a loop.', 'Under `def on_open():`, type `while True:`. Inside it, type `shop.add_customer()` and then `wait(3)`.'],
    'If you were the barista': [0, 'It’s like `def at_machine():`, but your barista has to walk to the machine first and walk to the counter after.', 'Type `barista.walk_to(machine)`, `wait(shop.make_time)`, `shop.tray = shop.tray + 1` and `barista.walk_to(counter)`, each on its own line.'],
    'What changed in your own script': [0, 'What goes down when the coffee leaves the tray, and what goes up when the customer pays?', 'At the end of the script, type `shop.tray = shop.tray - 1` and `shop.cash = shop.cash + shop.price`.'],
    'Which block kept the customers': ['What kept the customers coming in?', 'The whole job needs to go inside `while True:`, in the same order.', 'Type `while True:` at the top of the script, then use Indent to move the whole job in.'],
    'Which script brings customers in': [0, 'Look for `def on_open():`.', 'Delete `def on_open():` and all the lines under it.'],
    'What does your greeter do once': [0, 'Walking to the street only happens once, which is why it goes above `while True:`. The wait and the if go inside the loop, with `shop.add_customer()` inside the if.', 'Type `greeter.walk_to(street)`, then `while True:`. Inside the loop, type `wait(2)` and `if shop.queue < 4:`, with `shop.add_customer()` inside the if.']
  };
  /* a = the first step in blocks. cost and v are for the upgrade squares */
  window.WORDS_HELP = function (h, up) { if (up) return { t: h[0], ask: 'Use an if to check that you’ve got enough `shop.cash`, then put the two lines that change things inside it.', tell: 'Type `if shop.cash > ' + (up.cost - 1) + ':`. Inside it, type `' + change('cash', -up.cost) + '` and `' + change(up.v, up.by) + '`.' }; for (var k in HELP) if (h[0].indexOf(k) === 0) return { t: HELP[k][0] || h[0], ask: HELP[k][1], tell: HELP[k][2] }; return null; };
  var BAR = { 'You can use every block now. Change whatever you like and see what happens.': 'You can use every kind of line now. Change whatever you like and see what happens.' };
  window.WORDS = function (t, d, k) {
    if (!t) return t; t = t.replace(/[“”]/g, ''); var out = BAR[t] || null, i, m; d = d || {}; t = t.replace(/Tap the yellow block to run the script again\./, 'Press Run again to start the script from the top.').replace(/^Tap the yellow block to run your script again\./, 'Press Run again to try your script.');
    if (k === 'tell') for (i = 0; i < TELL.length && !out; i++) { m = TELL[i][0].exec(t); if (m) out = TELL[i][1](d, m); }
    if (!out) { out = t === 'Which yellow block do you need?' ? 'Which def do you need?' : t === 'Which green block brings in a customer?' ? 'Which line lets somebody in?' : t; AT = home(d); BITS.slice(k === 'bar' ? 10 : 0).forEach(function (b) { out = out.replace(b[0], b[1]); });   // goals stay in plain English, with only the word for a block changed
      if (/^`/.test(out) && k !== 'tell') out = out.replace(/^(`[^`]+`)/, '$1'); }
    if (window.WORDS_CHECK) window.WORDS_CHECK(t, out, k); return out;
  };
  /* puts the code bits in a code font */
  window.WORDS.draw = function (e, t) { t = String(t).replace(/:`\.$/, ':`');   /* no full stop after a colon, because somebody would type it */
    if (e.said === t) return; e.said = t; e.textContent = ''; t.split('`').forEach(function (x, i) { if (!x) return; if (i % 2) { var c = document.createElement('code'); c.textContent = x; e.appendChild(c); } else e.appendChild(document.createTextNode(x)); }); };
})();
