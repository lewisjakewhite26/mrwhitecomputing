/* The pupil side of the coffee clicker. One shop, built one small step at a time.
   Each new idea goes: try it and see nothing happen, meet the block, add it, run it, read what it did.
   The next thing to tap glows for the first six jobs. After that "Show me" turns the glow on.
   A shop lives on this iPad only while it is being built. Finish gives a four character code to write down,
   then wipes the shop. The code brings it back on any iPad. */
(function () {
  'use strict';
  var BL = window.PY_BLOCKS, C = window.PY_COFFEE, G = window.PY_GAMES, $ = function (i) { return document.getElementById(i); }, api = null, S = null, note = '', shown = '', vk = '', dockH = true, held = -1, view = 'code', KEY = 'pc:shops2';
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function num(v) { return v && v.v !== undefined ? v.v : +v || 0; }
  function sq(l) { return l.replace(/\s/g, ''); }
  function ind(l) { return /^ */.exec(l)[0].length; }
  function all() { try { return (JSON.parse(localStorage.getItem(KEY)) || []).map(function (s) { if (!s.v) { if (s.job > 11) s.job++; s.v = 2; } if (s.cup && s.cup.pic === undefined) s.cup = { col: s.cup.col || '#015481', pic: 0 }; return s; }); } catch (e) { return []; } }
  function write() { if (!S || S.id === 'none') return; try { var L = all().filter(function (x) { return x.id !== S.id; }), o = {}; ['id', 'v', 'title', 'job', 'cash', 'own', 'cup', 'ticks', 'at', 'bug', 'broke', 'safe', 'said', 'judged'].forEach(function (k) { o[k] = S[k]; }); L.unshift(o); localStorage.setItem(KEY, JSON.stringify(L.slice(0, 40))); } catch (e) {} }
  var START = ['till.title = "Hartburn Coffee"', 'coffee_price = 0', 'cash = till.saved()', 'while True:', '    till.show(cash)'];
  function renamed(t) { t = String(t || '').trim(); return (t.match(/[a-z0-9]/gi) || []).length >= 2 && !/^hartburn\s*coffee$/i.test(t.replace(/[^a-z ]/gi, '').trim()); }
  function title(L) { for (var i = 0; i < L.length; i++) { var m = /^till\.title\s*=\s*(["'])(.*)\1/.exec(L[i]); if (m) return m[2]; } return ''; }
  function price(L) { for (var i = 0; i < L.length; i++) { var m = /^coffee_price\s*=\s*(\d+)\s*$/.exec(L[i]); if (m) return +m[1]; } return 0; }
  function drawn() { return !!S.cup; }
  function reasons(t, env) { var o = [], p = env && env.coffee_price !== undefined ? num(env.coffee_price) : price(api ? api.lines() : START); if (!renamed(t)) o.push('It needs its own name'); if (!drawn()) o.push('It needs a cup'); if (!(p >= 1 && p <= 5)) o.push('Coffee needs a price'); return o; }
  function running() { return api.mode() === 'run'; }

  /* ---------- what each line says in plain English. {v:0} is the first value on the line ---------- */
  var V0 = { v: 0 }, V1 = { v: 1 }, V2 = { v: 2 }, P0 = { v: 0, u: '£' }, P1 = { v: 1, u: '£' }, SAY = [
    [/^till\.title=/, 'shop', ['Call the shop ', V0]], [/^coffee_price=\d+$/, 'var', ['Set coffee_price to ', P0]], [/^cash=till\.saved\(\)$/, 'var', ['Set cash to the money in the till']],
    [/^whileTrue:$/, 'ask', ['Keep repeating']], [/^whilecash<\d+:$/, 'ask', ['Keep repeating while', '|', 'cash is less than ', P0]], [/^till\.show\(cash\)$/, 'shop', ['Show cash on the screen']],
    [/^ifcup\.tapped\(\):$/, 'ask', ['If the cup is tapped']], [/^cash=cash\+coffee_price$/, 'var', ['Add coffee_price to cash']], [/^cash=cash\+coffee_price\*double_shot\.power\(\)$/, 'var', ['Add coffee_price × power to cash']],
    [/^ifshop\.sold\(cash\):$/, 'ask', ['If a machine is bought']], [/^cash=cash-shop\.price\(\)$/, 'var', ['Take its price away from cash']], [/^cash=cash\+shop\.price\(\)$/, 'var', ['Add its price to cash']], [/^shop\.deliver\(\)$/, 'shop', ['Put it in the shop']],
    [/^cash=cash\+shop\.takings\(\)$/, 'var', ['Add the machine money to cash']], [/^cash=shop\.takings\(\)$/, 'var', ['Set cash to the machine money']],
    [/^double_shot\.sell\(\d+\)$/, 'shop', ['Sell a double shot for ', P0]], [/^ifdouble_shot\.sold\(cash\):$/, 'ask', ['If a double shot is bought']], [/^cash=cash-double_shot\.price\(\)$/, 'var', ['Take its price away from cash']], [/^double_shot\.deliver\(\)$/, 'shop', ['Put the double shot in']],
    [/^ifrandint\(1,\d+\)==1:$/, 'ask', ['If you’re lucky, 1 in ', V1]], [/^golden_bean\.appear\(\)$/, 'shop', ['Make a golden bean appear']], [/^ifgolden_bean\.tapped\(\):$/, 'ask', ['If the golden bean is tapped']], [/^cash=cash\+shop\.per_second\(\)\*\d+$/, 'var', ['Add ', V0, ' sec of machine money']],
    [/^ifcash<\d+:$/, 'ask', ['If cash is less than ', P0]], [/^ifcash==\d+:$/, 'ask', ['If cash is exactly ', P0]], [/^cash=cash-shop\.takings\(\)$/, 'var', ['Take the machine money away from cash']], [/^ifcash>\d+:$/, 'ask', ['If cash is more than ', P0]], [/^shop\.news\(["'].*["']\)$/, 'shop', ['Show the headline ', V0]], [/^print\(["'].*["']\)$/, 'shop', ['Write ', V0]], [/^shop\.double_every=\d+$/, 'shop', ['Double what a machine makes', '|', 'for every ', V0, ' you own']], [/^shop\.price_rise=\d+$/, 'shop', ['Put prices up ', V0, '% each time']]
  ], ART = { kettle: 'a kettle', moka_pot: 'a moka pot', espresso: 'an espresso maker', barista: 'a barista', van: 'a coffee van', cafe: 'a café', roastery: 'a roastery', moon_cafe: 'a Moon café' };
  function english(tx) {
    var s = sq(tx), m = /^(\w+)\.sell\(\d+,\d+,\d+\)$/.exec(s); if (m && ART[m[1]]) return { g: 'shop', p: ['Sell ' + ART[m[1]] + ' for ', P0, '|', 'Makes ', P1, ' every ', V2, ' sec'] };
    for (var i = 0; i < SAY.length; i++) if (SAY[i][0].test(s)) return { g: SAY[i][1], p: SAY[i][2] }; return null;
  }
  function label(tx, at) {
    var s = sq(tx), k = (tx.slice(0, at).match(/,/g) || []).length; if (/^double_shot/.test(s)) return 'Price in £'; if (/\.sell\(/.test(s)) return ['Price in £', 'Makes, in £', 'Seconds it takes'][k]; if (/^coffee_price/.test(s)) return 'Price of a coffee in £'; if (/randint/.test(s)) return 'Lucky 1 in'; if (/per_second/.test(s)) return 'Seconds of money'; if (/^while/.test(s)) return 'Your goal in £'; if (/^ifcash/.test(s)) return 'Cash in £'; return 'Number';
  }

  /* ---------- the blocks, and where each one belongs. "in" is the block it sits inside ---------- */
  var B = {
    /* the five blocks every shop starts with. They come back the same way if one goes missing */
    loop: { py: 'while True:', re: /^while.*:$/ }, name: { get py() { return 'till.title = "' + (S.title || 'Hartburn Coffee') + '"'; }, re: /^till\.title=/, top: 1 }, price: { get py() { return 'coffee_price = ' + (S.price0 || 1); }, re: /^coffee_price=/, top: 1 }, till: { py: 'cash = till.saved()', re: /^cash=till\.saved\(\)/, top: 1 }, show: { py: 'till.show(cash)', re: /^till\.show\(/ },
    cupif: { py: 'if cup.tapped():', re: /^ifcup\.tapped\(\):$/ }, cupadd: { py: 'cash = cash + coffee_price', re: /^cash=cash\+coffee_price/, in: 'cupif' },
    kettle: M('kettle', '20, 2, 1'), soldif: { py: 'if shop.sold(cash):', re: /^ifshop\.sold\(cash\):$/ }, payup: { py: 'cash = cash + shop.price()', re: /^cash=cash\+shop\.price\(\)$/ }, pay: { py: 'cash = cash - shop.price()', re: /^cash=cash-shop\.price\(\)$/, in: 'soldif' }, give: { py: 'shop.deliver()', re: /^shop\.deliver\(\)$/, in: 'soldif' },
    takeset: { py: 'cash = shop.takings()', re: /^cash=shop\.takings\(\)$/ }, take: { py: 'cash = cash + shop.takings()', re: /^cash=cash\+shop\.takings\(\)$/ }, moka_pot: M('moka_pot', '80, 5, 1'),
    shot: { py: 'double_shot.sell(100)', re: /^double_shot\.sell\(/, top: 1 }, shotif: { py: 'if double_shot.sold(cash):', re: /^ifdouble_shot\.sold\(cash\):$/ }, shotpay: { py: 'cash = cash - double_shot.price()', re: /^cash=cash-double_shot\.price\(\)$/, in: 'shotif' }, shotgive: { py: 'double_shot.deliver()', re: /^double_shot\.deliver\(\)$/, in: 'shotif' },
    strong: { py: 'cash = cash + coffee_price * double_shot.power()', re: /^cash=cash\+coffee_price\*double_shot\.power\(\)/, in: 'cupif', swap: /^cash=cash\+coffee_price$/ },
    espresso: M('espresso', '3000, 10, 20'), barista: M('barista', '25000, 100, 20'), van: M('van', '60000, 30000, 20'), cafe: M('cafe', '1000000, 2500, 20'), roastery: M('roastery', '3500000, 100000, 20'), moon_cafe: M('moon_cafe', '30000000, 500000, 20'),
    rand: { py: 'if randint(1, 900) == 1:', re: /^ifrandint\(1,\d+\)==1:$/ }, bean: { py: 'golden_bean.appear()', re: /^golden_bean\.appear\(\)$/, in: 'rand' }, beanif: { py: 'if golden_bean.tapped():', re: /^ifgolden_bean\.tapped\(\):$/ }, beanpay: { py: 'cash = cash + shop.per_second() * 30', re: /^cash=cash\+shop\.per_second\(\)\*\d+$/, in: 'beanif' },
    rich: { py: 'if cash > 5000:', re: /^ifcash>\d+:$/ }, news: { py: 'shop.news("Your headline")', re: /^shop\.news\(/, in: 'rich' },
    goal: { get py() { var c = Math.max(1e6, S.cash * 3), d = Math.pow(10, Math.floor(Math.log10(c))); return 'while cash < ' + Math.ceil(c / d) * d + ':'; }, re: /^whilecash<\d+:$/, swap: /^whileTrue:$/ }, bye: { py: 'print("You did it")', re: /^print\(/, end: 1 },
    doubles: { py: 'shop.double_every = 25', re: /^shop\.double_every=/, top: 1 }, rises: { py: 'shop.price_rise = 15', re: /^shop\.price_rise=/, top: 1 }
  };
  function M(k, n) { return { py: k + '.sell(' + n + ')', re: new RegExp('^' + k + '\\.sell\\('), top: 1 }; }
  function find(L, re) { for (var i = 0; i < L.length; i++) if (re.test(sq(L[i]))) return i; return -1; }
  function loopAt(L) { return find(L, /^while.*:$/); }
  function last(L, i) { var d = ind(L[i]), e = i; for (var j = i + 1; j < L.length && (!L[j].trim() || ind(L[j]) > d); j++) if (L[j].trim()) e = j; return e; }   // last line that belongs to line i
  var BASE = ['loop', 'name', 'price', 'till', 'show'];
  function there(k) {
    var L = api.lines(), b = B[k], i = find(L, b.re), w = loopAt(L); if (i < 0) return false; if (k === 'goal') return true; if (k === 'loop') { var n = L.slice(w + 1).filter(function (l) { return l.trim(); }); return ind(L[w]) === 0 && (!n.length || ind(n[0]) > 0 || !n.some(ind)); } if (w < 0) return false;
    if (b.end) return ind(L[i]) === 0 && i > last(L, w); if (b.top) return i < w && ind(L[i]) === 0;
    if (b.in) { var o = find(L, B[b.in].re); return o >= 0 && i > o && i <= last(L, o) && ind(L[i]) === ind(L[o]) + 4; } return i > w && i <= last(L, w) && ind(L[i]) === 4;
  }
  function add(k) {
    var L = api.lines(), b = B[k], i = b.swap ? find(L, b.swap) : -1; if (i >= 0) { api.place(i, ' '.repeat(ind(L[i])) + b.py, true); return; }
    i = find(L, b.re); if (i >= 0) { var had = L[i].trim(); api.edit(function () { api.lines().splice(i, 1); }); L = api.lines(); } var tx = had || b.py, w = loopAt(L), p;   // in the wrong place: move it
    if (k === 'loop') { for (p = 0; p < L.length && !ind(L[p]); p++); } else if (b.end) p = L.length; else if (b.top) { p = w < 0 ? L.length : w; while (p > 0 && !L[p - 1].trim()) p--; } else if (b.in) { var o = find(L, B[b.in].re); if (o < 0) { add(b.in); return; } p = last(L, o) + 1; api.place(p, ' '.repeat(ind(L[o]) + 4) + tx); return; } else { p = (w < 0 ? L.length - 1 : last(L, w)) + 1; tx = '    ' + tx; }
    api.place(p, tx);
  }

  /* ---------- the jobs ----------
     add: the step is done when that block is in its place. test: done once it has happened. is: done while it is true.
     at: what glows. */
  var T = window.PY_THINK({ S: function () { return S; }, job: function () { return J(); }, at: function () { return at(); }, api: function () { return api; }, ui: function () { ui(); }, write: write, there: function (k) { return there(k); }, lost: function () { return lost(); }, find: find, get B() { return B; }, BL: BL, english: english, bt: bt, rise: rise, esc: esc,
    card: function (x) { return card(x); }, shut: function () { shut(); }, note: function (t) { note = t; ui(); note = ''; }, cheer: function () { if (C.world && C.world.cheer) C.world.cheer(); } });
  function own(k) { return (S.own[k] || 0) > 0; }
  function pounds(n) { return '£' + com(n); }
  function limit() { var L = api.lines(), i = -1; for (var z = 0; z < L.length; z++) if (/^ifcash[<>]\d+:$/.test(sq(L[z]))) i = z; return pounds(i < 0 ? 5000 : +/\d+/.exec(L[i])[0]); }
  function nums(k) { var m = find(api.lines(), B[k].re), z = m < 0 ? null : /\(([^)]*)\)/.exec(api.lines()[m]); return z ? z[1].split(',').map(Number) : [1, 1, 1]; }
  function back(k) { var z = nums(k); return z[0] / z[1] * z[2]; }
  function com(v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ','); }
  function long(s) { return s < 100 ? Math.round(s) + ' seconds' : Math.round(s / 60) + ' minutes'; }
  function tune(k, max) { return { is: function () { return back(k) <= max; }, line: k, say: function () { return 'Change its numbers until it earns its price back in ' + max + ' seconds instead of ' + long(back(k)) + '.'; }, why: function () { var z = nums(k); return 'Price ÷ money made × seconds: ' + com(z[0]) + ' ÷ ' + com(z[1]) + ' × ' + z[2] + ' = ' + com(back(k)) + ' seconds'; } }; }
  function buy(k, t) { return { test: function () { return own(k); }, at: k, say: t, why: function () { return S.job > 6 && !own(k) ? 'If that is too much to save up, make its price lower.' : ''; } }; }
  var JOBS = [
    { t: 'Open your shop', blocks: [], steps: [
      { is: function () { return renamed(title(api.lines())); }, line: /^till\.title=/, say: function () { var t = title(api.lines()); return t === 'Hartburn Coffee' ? 'Tap Hartburn Coffee in the first block and give the shop a name of its own.' : /hartburn\s*coffee/i.test(t) ? 'That is still Hartburn Coffee, so tap the name again and think of a different one.' : 'That name is too short, so tap it again and use at least two letters.'; }, why: 'Each block is one instruction, and the Python says the same thing.' },
      { is: drawn, at: 'draw', say: 'Decorate your cup with a colour and a picture.' },
      { is: function () { var p = price(api.lines()); return p >= 1 && p <= 5; }, line: /^coffee_price=/, say: 'Tap £0 in the second block and choose a price for your coffee.', why: 'coffee_price is a variable, which is a name that stores something.' },
      { test: function (r) { return r.w.env && !reasons(r.w.sprites.till.title, r.env).length; }, at: 'run', say: 'Press Run and your blocks will open the shop, starting from the top one.' }],
      win: function () { return 'Your shop is open and coffee_price now stores ' + price(api.lines()) + '.'; } },
    { t: 'Make the cup work', blocks: ['cupif', 'cupadd'], steps: [
      { test: function (r) { return r.w.log.cup > 0; }, at: 'cup', say: 'Press Run, then tap the cup and see if your cash goes up.' },
      { add: 'cupif', say: 'Nothing happened because your code is missing this block, which checks for a tap.' },
      { add: 'cupadd', say: 'Fill the gap with this block, which says what a tap should do.', why: 'cash is a variable too, and it stores the money in your till.' },
      T.ask('What will cash store after three more taps?', function () { var p = price(api.lines()), c = Math.floor(S.cash); return [pounds(c + p), pounds(c + 3 * p), pounds(c)]; }, 1, function () { var p = price(api.lines()); return 'Each tap adds £' + p + ' to the old number, so three taps add £' + 3 * p + '.'; }),
      { test: function (r) { return r.w.log.cup > 2 && r.w.log.gain > 0; }, at: 'cup', say: 'Press Run, then tap the cup three times.' }],
      win: function () { var p = price(api.lines()) || 1; return 'If cash stores 10 and a coffee costs ' + p + ', one tap now makes cash store ' + (10 + p) + '.'; } },
    { t: 'Get a kettle', blocks: ['kettle'], steps: [
      { test: function (r) { return num(r.env.cash) >= 20; }, at: 'cup', say: 'Press Run and tap the cup until you have £20 for a kettle.', why: function () { return price(api.lines()) < 5 ? 'If that is too slow, tap the number in the coffee_price block and charge more.' : 'A kettle makes money without any tapping.'; } },
      { add: 'kettle', say: 'Add this block to put a kettle on sale.', why: 'Its numbers are the price, how much money it makes, and how many seconds that takes.' },
      { test: function (r) { return r.w.info().items.some(function (i) { return i.name === 'kettle'; }); }, at: 'run', say: 'Press Run and look for the kettle in your shop.' }],
      win: function () { var z = nums('kettle'); return 'Your kettle is on sale for £' + z[0] + ', and you can tap any number in its block to change it.'; } },
    { t: 'Buy the kettle', blocks: ['soldif', 'payup', 'pay', 'give'], steps: [
      { test: function (r) { return r.w.log.tried.kettle; }, at: 'kettle', say: 'Press Run, then tap Buy next to the kettle.' },
      { add: 'soldif', say: 'Nothing happened again because you need this block, which checks if someone is buying.' },
      { add: 'pay', no: { payup: 'That one gives you extra money for buying things, but paying should make cash go down.' }, choose: ['payup', 'pay'], say: 'Should cash go up or down when you buy something?' },
      { add: 'give', say: 'Now that you’ve paid, add the block that puts the kettle in your shop.' },
      buy('kettle', 'Press Run, then tap Buy next to the kettle.')],
      win: function () { return 'cash went down by £' + nums('kettle')[0] + ' when you paid, because your block takes the price away.'; } },
    { t: 'Collect the money', blocks: ['takeset', 'take'], steps: [
      { add: 'take', no: { takeset: 'Set throws away the cash you have and leaves only the kettle’s money, but you want both.' }, choose: ['takeset', 'take'], say: 'Which block adds the money your kettle makes to your cash?' },
      { test: function (r) { return r.w.log.banked > 0; }, at: 'run', say: 'Press Run and watch your cash go up without any tapping.' },
      T.book('Explain what a variable is in your book.', ['A variable is', 'My game needs a variable called cash because'])],
      win: function () { return 'Add puts more on top of the old number, but Set wipes the old number out.'; } },
    { t: 'Add a moka pot', blocks: ['moka_pot'], steps: [
      { add: 'moka_pot', say: 'Add a moka pot, which is a small coffee pot that sits on the hob.' },
      buy('moka_pot', function () { return 'Press Run, save up £' + nums('moka_pot')[0] + ' and buy the moka pot.'; })],
      win: function () { return 'You only needed one block, because the kettle’s buying blocks work for every machine.'; } },
    { t: 'Stronger coffee', blocks: ['shotgive', 'shot', 'strong', 'shotif', 'shotpay'], steps: [
      { add: 'shot', say: 'Choose the block that puts a double shot on sale, which makes every tap worth more.', nudge: 'Look for the block that sells a double shot.' },
      { add: 'shotif', say: 'Which of these comes first when someone buys a double shot?', nudge: 'Ask if a double shot is bought.' },
      { add: 'shotpay', say: 'What does the customer do next?', nudge: 'They have to pay before they get it.' },
      { add: 'shotgive', say: 'Hand over the double shot once they’ve paid.', nudge: 'Which block puts the double shot in?' },
      { add: 'strong', say: 'Make your taps stronger with the last block, which replaces your old tap block.', why: 'The * means times, so one double shot makes a tap worth 5 times more.' },
      T.ask('How much will one tap add once you own a double shot?', function () { var p = price(api.lines()) || 1; return [pounds(p), pounds(p + 5), pounds(p * 5)]; }, 2, function () { var p = price(api.lines()) || 1; return 'The * means times, and £' + p + ' times 5 is £' + p * 5 + '.'; }),
      { test: function (r) { return own('double_shot') && r.w.log.gain >= 5 * num(r.env.coffee_price); }, at: 'double_shot', say: function () { return own('double_shot') ? 'Press Run, then tap the cup.' : 'Press Run, save up £' + nums('shot')[0] + ' and buy a double shot.'; } }],
      win: function () { var p = price(api.lines()) || 1; return 'Each tap used to add £' + p + ', and now it adds £' + p * 5 + '.'; } },
    { t: 'Fix a bad deal', blocks: ['espresso'], steps: [{ add: 'espresso', say: 'Put an espresso maker on sale.' }, tune('espresso', 60), buy('espresso', function () { return 'Press Run, save up £' + com(nums('espresso')[0]) + ' and buy it now that it’s a good deal.'; })],
      win: function () { return 'Changing the numbers until a deal is fair is called balancing.'; } },
    { t: 'Hire a barista', blocks: ['barista'], steps: [{ add: 'barista', say: 'Hire a barista, who makes coffee for a job.' }, tune('barista', 60), buy('barista', function () { return 'Press Run, save up £' + com(nums('barista')[0]) + ' and hire your barista.'; })],
      win: function () { return 'You can stop tapping now, because your machines and your barista earn the money.'; } },
    { t: 'Golden beans', blocks: ['beanpay', 'rand', 'beanif', 'bean'], steps: [
      { add: 'rand', say: 'Choose the block that picks a random number.', why: 'It picks from 1 to 900 about 60 times a second, and a 1 means you’re lucky.', nudge: 'Look for the block about being lucky.' },
      { add: 'bean', say: 'When you’re lucky, a golden bean should appear.', nudge: 'Look for the block that makes the bean appear.' },
      { add: 'beanif', say: 'How will the game know that you caught it?', nudge: 'Ask if the bean is tapped.' },
      { add: 'beanpay', say: 'Give a bonus for catching it.' },
      T.ask('When will the first golden bean appear?', ['As soon as you press Run', 'After exactly 15 seconds', 'Nobody can tell'], 2, 'randint picks a random number, so a bean can come at any time.'),
      { test: function (r) { return r.w.log.goldBank > 0; }, at: 'run', say: 'Press Run, wait for a golden bean and tap it before it fades.' }],
      win: function () { return 'The number is random, so nobody can tell when the next bean will come.'; } },
    { t: 'Write a headline', blocks: ['rich', 'news'], steps: [
      { add: 'rich', say: 'Start with the question that checks if your shop is rich enough to be in the news.', nudge: 'Ask if there is enough cash first.' },
      { add: 'news', say: 'Add the headline inside it.' },
      { is: function () { var L = api.lines(), i = find(L, B.news.re); return i >= 0 && !/yourheadline/i.test(sq(L[i])) && /[a-z]{3}/i.test(L[i].split('(')[1] || ''); }, line: 'news', say: 'Tap the words Your headline and write a better one.' },
      T.ask('When will your headline show?', function () { return ['As soon as you press Run', 'When cash is more than ' + limit(), 'When you tap the cup']; }, 1, function () { return 'The if block checks cash first, and the headline only shows when the answer is yes.'; }),
      { test: function (r) { return !!r.w.log.news && !/your headline/i.test(r.w.log.news); }, at: 'run', say: 'Press Run and read the headline at the top of your shop.' },
      T.book('Explain what an if block does in your book.', ['My headline only shows if', 'My game needs if blocks because'])],
      win: function () { return 'To make your headline show sooner, lower the number in the question.'; } },
    { t: 'Fix the broken shop', blocks: ['van'], steps: T.bug({ k: 'take', into: 'cash = shop.takings()', seen: function () { return T.time() > 3; }, look: 'Someone has changed one of your blocks, so press Run and watch your cash.',
        clue: 'Your machines are still making money, so look for the block that puts it in cash.', opts: function (was) { return ['cash = cash - shop.takings()', was, 'cash = cash + coffee_price']; }, no: { 'cash = cash - shop.takings()': 'That one makes cash go down every time your machines earn something.', 'cash = cash + coffee_price': 'That one adds the price of a coffee, but this money comes from your machines.' },
        fixed: function (r) { return r.w.log.banked > 0 && T.time() > 2; }, check: 'Press Run and check that your cash is going up again.' })
      .concat(T.bug({ k: 'rich', into: function (was) { return was.replace('>', '<'); }, seen: function () { return T.time() > 4; }, look: function () { return 'Another block is wrong, so press Run and look for your headline.'; }, why: function () { return 'It should show when cash is more than ' + limit() + '.'; },
        clue: 'Something decides when the headline shows, so read that question carefully.', opts: function (was) { return [was.replace('>', '=='), 'if cup.tapped():', was]; }, no: { 'if cup.tapped():': 'That one would only show the headline when someone taps the cup.' },
        fixed: function (r) { return !!r.w.log.news; }, check: 'Press Run and check that your headline is back.' }),
        [{ add: 'van', say: 'Put a coffee van on sale now that your shop is working.' }, buy('van', function () { return 'Press Run, save up £' + com(nums('van')[0]) + ' and buy the van.'; })]),
      win: function () { return 'You found two bugs by watching what went wrong, which is called debugging.'; } },
    { t: 'Open a café', blocks: ['cafe'], steps: [{ add: 'cafe', say: 'Put a café on sale.' }, tune('cafe', 80), buy('cafe', function () { return 'Press Run, save up £' + com(nums('cafe')[0]) + ' and open your café.'; })],
      win: function () { return 'You have every machine you need, and the next job gives your game an ending.'; } },
    { t: 'Give it an ending', blocks: ['goal', 'bye'], steps: [
      { add: 'goal', say: 'Swap Keep repeating for a goal, because your game never ends without one.', why: 'The new block only repeats while cash is less than your goal.' },
      { add: 'bye', say: 'Add a message for when the player wins.', why: 'It goes after the repeating part and waits until the game is over.' },
      T.ask('What will happen when cash reaches your goal?', ['The game stops and your message shows', 'Your message shows and the game carries on', 'cash goes back to £0'], 0, 'The blue block only repeats while cash is less than your goal, so the game stops.'),
      { test: function (r) { return r.end && num(r.env.cash) >= 1e6; }, at: 'run', say: 'Press Run and reach your goal.' }],
      win: function () { return 'Your game has a goal now, so a player can win it.'; } },
    { t: 'Free build', free: 1, blocks: ['roastery', 'moon_cafe', 'doubles', 'rises', 'rich', 'news'], steps: [T.book('Plan what you’ll add to your game before you build it.', ['I’m going to add', 'My player will like it because'], 'Make a plan')], win: null }
  ];
  function J() { return JOBS[S.job]; }
  function done(j, i) { var s = JOBS[j].steps[i]; if (T.mine(s)) return j < S.job || T.done(s, !!(S.ticks[j] && S.ticks[j][i])); return s.add ? there(s.add) : s.is ? !!s.is() : !!(S.ticks[j] && S.ticks[j][i]); }
  function raw() { var n = J().steps.length; for (var i = 0; i < n; i++) if (!done(S.job, i)) return i; return n; }
  /* while a slider is open the step waits, so the page never changes under their finger */
  function at() { var i = raw(); return held >= 0 && held < i && !$('dock').hidden ? held : i; }
  /* a block from an earlier job has gone missing, or been moved somewhere it cannot work */
  function lost() { for (var z = 0; z < 5; z++) if (!there(BASE[z])) return BASE[z]; if (J().free) return null; for (var j = 1; j < S.job; j++) for (var i = 0; i < JOBS[j].steps.length; i++) { var k = JOBS[j].steps[i].add; if (k && !there(k) && !T.skip(k)) return k; } return null; }
  function val(x) { return typeof x === 'function' ? x() : x || ''; }
  function say(s) { if (s.line && s.is()) return 'Tap Done when you’re happy with it.'; var t = val(s.say); return running() ? t.replace(/Press Run(, then| and|,) (\w)/, function (a, b, c) { return c.toUpperCase(); }) : t; }
  function guided() { return S.job < 6 || S.show === S.job + ':' + at(); }

  /* ---------- one instruction bar, one button, and the blocks to add under the code ---------- */
  function bt(t, f, c) { var x = document.createElement('button'); x.type = 'button'; x.textContent = t; if (c) x.className = c; x.onclick = f; return x; }
  function draw() { api.stop(); C.decorate(S.cup, function (q) { S.cup = q; write(); ui(); }); }
  function rise(e, d) { if (e && e.animate && !BL.still) e.animate([{ opacity: 0, transform: 'translateY(7px)' }, { opacity: 1, transform: 'none' }], { duration: 240, delay: d || 0, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }); }
  function ui() {
    if (!S || !api || S.id === 'none') return; T.spoil(); var i = at(), n = J().steps.length, s = J().steps[i], gone = lost(), won = !gone && !s && !J().free, on = running(), a = $('act'), b = $('brief'), h, act = null, k;
    if (gone) h = ['Tap the block below to put it back, because it has gone missing or is in the wrong place.'];
    else if (J().free && !s) h = ['Add anything you like, using the other blocks or typing your own.', 'Let a friend play it and see where they get stuck.'];
    else if (won) h = [val(J().win), T.why(i, '')]; else h = [say(s), note || T.why(i, val(s.why))]; document.body.classList.toggle('asking', !gone && !!s && !!s.ask);
    if (b.dataset.job !== S.id + S.job) { b.dataset.job = S.id + S.job; b.innerHTML = '<p class="job"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l5 5L19 7" pathLength="1"/></svg><span>Job ' + (S.job + 1) + ' of ' + JOBS.length + ': ' + esc(J().t) + '</span></p><p class="do"></p><p class="why"></p>'; $('bar').innerHTML = J().steps.map(function () { return '<i></i>'; }).join(''); }
    [['.do', h[0]], ['.why', h[1] || '']].forEach(function (x, z) { var e = b.querySelector(x[0]); if (e.textContent !== x[1]) { var tick = e.textContent.replace(/[\d,]+/g, '') === x[1].replace(/[\d,]+/g, ''); e.textContent = x[1]; if (!tick) rise(e, z * 50); } }); b.querySelector('.why').classList.toggle('nudge', !!note && !won);
    $('strip').classList.toggle('won', won); [].forEach.call($('bar').children, function (e, z) { e.className = z < i ? 'ok' : ''; });
    badge(); if (won) act = ['Next job', next, 'main']; else if (!gone && s && s.book) act = ['Write it', function () { T.write(s); }, 'main']; else if (!gone && s && s.at === 'draw') act = ['Decorate cup', draw, 'main']; else if (!gone && s && s.add && !guided()) act = ['Show me', function () { S.show = S.job + ':' + i; ui(); }, ''];
$('go').disabled = $('stop').disabled = false; if (!act) act = on ? ['Stop', function () { $('stop').click(); }, ''] : ['Run', function () { $('go').click(); }, J().free || s && s.test && !gone ? 'main' : ''];
    a.onclick = act[1]; a.classList.toggle('main', act[2] === 'main'); if (a.textContent !== act[0]) { a.innerHTML = '<span></span>'; a.firstChild.textContent = act[0]; rise(a.firstChild); } $('redraw').hidden = !J().free;
    var y0 = BL.y(); tray(s, gone); var y1 = BL.y(); if (y0 !== null && y1 !== null) BL.glide(y0 - y1); glow(s, gone); k = S.job + ':' + i + ':' + on + ':' + !!gone; if (k !== vk) { vk = k; if (s && (s.add || s.line) || gone) setTimeout(reach, 0); see(gone || J().free && !on && !s || s && (s.line || s.add || T.codey(s)) ? 'code' : 'shop'); }
  }
  /* bring the place where the next block goes into view */
  function reach() {
    var s = J().steps[at()], c = $('code'), g = !lost() && s && s.line && c.querySelector('.v.glow'); if (g) { var q = c.getBoundingClientRect(), w = g.getBoundingClientRect(); if (q.height && (w.top < q.top + 8 || w.bottom > q.bottom - 8)) c.scrollTo({ top: c.scrollTop + w.top + w.height / 2 - q.top - q.height / 2, behavior: 'smooth' }); return; }
    var k = lost() || s && s.add, b = k && B[k], L = api.lines(), z, e; if (!b || !c.offsetParent) return; z = b.swap ? find(L, b.swap) : b.in ? find(L, B[b.in].re) : b.top ? loopAt(L) - 1 : L.length - 1; while (z > 0 && !L[z].trim()) z--; if (b.in && z >= 0) z = last(L, z); e = c.querySelector('[data-n="' + z + '"]'); if (!e) return; if (e.nextSibling && e.nextSibling.classList.contains('slot')) e = e.nextSibling; var y = e.offsetTop, h = e.offsetHeight + 34; if (y < c.scrollTop) c.scrollTo({ top: y - 20, behavior: 'smooth' }); else if (y + h > c.scrollTop + c.clientHeight) c.scrollTo({ top: y + h - c.clientHeight, behavior: 'smooth' }); }
  /* phones show the shop or the code, never both */
  function see(v) { view = v; document.body.classList.toggle('seeshop', v === 'shop'); $('view').textContent = v === 'shop' ? 'See the code' : 'See the shop'; if (v === 'code') { BL.redraw(); [].forEach.call($('tray').querySelectorAll('.row'), function (x) { BL.fitTray(x.b, x.C); }); } }
  function tray(s, gone) {
    if (!gone && T.tray($('tray'), s)) return; var t = $('tray'), L = gone ? [gone] : J().free || S.job >= 6 && s && s.add ? J().blocks.filter(function (k) { return !there(k); }) : s && s.add ? s.choose || [s.add] : [], key = L.join() + S.job + !!J().free; t.hidden = !L.length && !J().free; if (t.dataset.k === key) return; t.dataset.k = key;
    t.innerHTML = '<div class="th"><h2>' + (L.length > 1 ? 'Choose a block to add' : L.length ? 'Tap this block to add it' : 'You have used every block') + '</h2></div>'; if (J().free) t.firstChild.appendChild(bt('Type a line', function () { api.type(); }));
    L.forEach(function (k, z) { var e = english(B[k].py), v = (B[k].py.match(/"[^"]*"|\b\d+\b/g) || []).map(function (q) { return q.replace(/"/g, ''); }), x = bt('', function () { tapBlock(k, at() < J().steps.length ? J().steps[at()] : null, lost(), x); }, 'row'), c = document.createElement('span'), py = document.createElement('span'); c.className = 'cell'; py.className = 'py'; py.textContent = B[k].py; x.dataset.k = k; x.b = BL.block(e.g, e.p, v); var sm = document.createElement('span'); sm.className = 'small'; sm.textContent = B[k].py; x.b.appendChild(sm); c.appendChild(x.b); x.appendChild(c); x.appendChild(py); t.appendChild(x); x.C = /:$/.test(B[k].py); if (x.C) x.classList.add('wraps'); BL.fitTray(x.b, x.C); rise(x, 60 + z * 45); });
  }
  /* the block lifts out of the list, travels to its gap and drops in, while the rest move aside */
  function fly(k, x) {
    var a = x.b.getBoundingClientRect(), g = x.b.cloneNode(true); add(k); var n = find(api.lines(), B[k].re), r = BL.row(n); if (!r || !g.animate || BL.still || !a.width) return; r.el.classList.remove('in'); r.el.classList.add('wait'); var b = r.bl.getBoundingClientRect(); if (!b.width) { r.el.classList.remove('wait'); return; }
    g.classList.add('flying'); g.style.cssText = 'left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px'; document.body.appendChild(g); var dx = b.left - a.left, dy = b.top - r.dy - a.top, m = g.animate([{ transform: 'none', easing: 'cubic-bezier(.2,.8,.3,1)' }, { transform: 'translate(' + dx * .1 + 'px,' + (dy * .1 - 8) + 'px) scale(1.03)', offset: .16, easing: 'cubic-bezier(.4,0,.15,1)' }, { transform: 'translate(' + dx + 'px,' + dy + 'px)' }], { duration: 340 }), end = false;
    function land() { if (end) return; end = true; g.remove(); r.el.classList.remove('wait'); r.bl.animate([{ filter: 'brightness(1.12)' }, { filter: 'none' }], { duration: 320, easing: 'ease-out' }); rise(r.tx); } m.onfinish = land; setTimeout(land, 420);
  }
  function tapBlock(k, s, gone, x) {
    function no(t) { note = t; ui(); note = ''; x.classList.remove('shake'); void x.offsetWidth; x.classList.add('shake'); }
    if (gone || J().free || !s || s.add === k) { note = ''; fly(k, x); return; } if (s.no && s.no[k]) { no(s.no[k]); return; } no(s.nudge || 'You’ll need that one soon, but read the step again first.');
  }
  function glow(s, gone) {
    [].forEach.call(document.querySelectorAll('.glow'), function (e) { e.classList.remove('glow'); }); C.point = null; function on(e) { if (e) e.classList.add('glow'); } if (gone || !s) return; if (s.mend) { T.show(s, on); return; }
    if (s.add) { if (S.show === S.job + ':' + at()) on($('tray').querySelector('[data-k="' + s.add + '"] .bl')); return; }
    if (s.line) { var L = api.lines(), i = find(L, typeof s.line === 'string' ? B[s.line].re : s.line), r = $('code').querySelector('[data-n="' + i + '"]'); if (r) [].forEach.call(r.querySelectorAll('.v'), on); return; }
    if (running() && s.at !== 'run' && s.at !== 'draw') C.point = s.at === 'double_shot' && own('double_shot') ? 'cup' : s.at;
  }
  /* the slider opens out of the number it changes, and points at it */
  function pin(open) {
    var d = $('dock'), e = $('code').querySelector('.v.on') || $('code').querySelector('.ln.sel .bl'), p = $('codep'); if (d.hidden || !e) return; var a = e.getBoundingClientRect(), b = p.getBoundingClientRect(), f = (e.closest('.bl') || e).getBoundingClientRect(), y = f.bottom - b.top + 14, up = y + d.offsetHeight > b.height - 8, x = Math.max(24, Math.min(d.offsetWidth - 24, a.left + Math.min(a.width, 120) / 2 - b.left - d.offsetLeft)); if (up) y = f.top - b.top - d.offsetHeight - 14;
    d.style.top = Math.max(8, y) + 'px'; d.style.setProperty('--ax', x + 'px'); d.classList.toggle('above', up); if (open === true && !BL.still) d.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.22,1,.36,1)' });
  }
  function leave() { var d = $('dock'); if (d.hidden || BL.still || $('code').querySelector('.v.on,.ln.sel')) return; var g = d.cloneNode(true); g.removeAttribute('id'); g.style.pointerEvents = 'none'; d.parentNode.appendChild(g); g.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.97)' }], { duration: 130, easing: 'ease-out', fill: 'forwards' }).onfinish = function () { g.remove(); }; }
  function next() { S.job++; note = ''; api.say(''); write(); ui(); }
  function look(r) {                                             // called about three times a second while the shop is open
    var i = at(), s = J().steps[i], hit = false; if (S.id === 'none') return; if (s && s.test && !lost() && s.test(r)) { (S.ticks[S.job] = S.ticks[S.job] || {})[i] = true; hit = true; write(); T.move(J().steps[at()]); if (at() === J().steps.length && C.world && C.world.cheer) C.world.cheer(); }
    var k = S.job + ':' + at() + ':' + running() + ':' + own('double_shot'); if (hit || k !== shown) { shown = k; ui(); }
  }

  var GAME = { nav: '', t: '', p: '', code: START, make: function () { return (C.world = C.make()); }, brief: ui, pal: [], hello: function () { return ''; },
    play: function () { shown = ''; T.started(); var w = S.job ? [] : reasons(title(api.lines()), null); setTimeout(ui, 0); return w.length ? 'The shop is still closed, so finish this step first.' : ''; },
    check: function (r) { if (S && r.w) look(r); }, ended: function (r) { if (num(r.env.cash) < 1e6 && S.job === 13) api.say('That goal was too easy, so make it at least £1,000,000.'); else if (J().free) api.say('You reached your goal, and you can carry on by making the number in your blue block bigger.', 'good'); },
    again: function () { finish(); } };
  function begin(s) { S = s; S.write = write; S.reasons = reasons; S.price = function () { return price(api.lines()); }; C.save(S); G.key = 'pc2:' + S.id + ':'; note = vk = ''; $('choose').hidden = true; write(); $('tray').dataset.k = ''; api.open(0); }
  /* ---------- the save code ---------- */
  function code() { var c = S.cup || {}; return window.PY_CODE.make({ job: S.job, price: Math.max(1, Math.min(5, price(api.lines()) || S.price0 || 1)), cup: Math.max(0, C.CUPS.indexOf(c.col)), pic: c.pic || 0 }); }
  /* always in the top corner. It changes when they start a new job, and jumps so that they notice */
  function badge() { var e = $('save'), b = e.lastChild, t = S.job ? code() : ''; e.hidden = !t; if (b.textContent === t) return; b.textContent = t; if (e.animate && !BL.still) e.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.09)', offset: .35 }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' }); }
  /* four boxes and a key for every character a code can use. full(text) says what is wrong, or nothing if it is right */
  function pad(box, full) {
    var t = '', cells, msg; box.innerHTML = '<div class="cells"><i></i><i></i><i></i><i></i></div><p class="wrong" aria-live="polite"></p><div class="keypad"></div>'; cells = box.firstChild; msg = cells.nextSibling;
    function paint() { [].forEach.call(cells.children, function (e, i) { e.textContent = t[i] || ''; e.className = i === t.length ? 'here' : ''; }); }
    function tap(k) { if (k === '<') t = t.slice(0, -1); else if (t.length < 4) t += k; else return; msg.textContent = ''; cells.classList.remove('shake'); paint(); if (t.length === 4) { var w = full(t); if (w) { msg.textContent = w; void cells.offsetWidth; cells.classList.add('shake'); } } }
    (window.PY_CODE.keys + '<').split('').forEach(function (k) { var b = bt(k === '<' ? 'Delete' : k, function () { tap(k); }, k === '<' ? 'del' : ''); box.lastChild.appendChild(b); });
    box.type = function (e) { var k = e.key.toUpperCase(); if (e.key === 'Backspace') tap('<'); else if (k.length === 1 && window.PY_CODE.keys.indexOf(k) >= 0) tap(k); }; paint();
  }
  document.addEventListener('keydown', function (e) { if (e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey) return; var p = $('done').hidden ? $('choose').hidden ? null : $('pad') : $('done').querySelector('.pad'); if (p && p.type) p.type(e); });
  function card(h) { var d = $('done'); d.innerHTML = '<div class="panel">' + h + '</div>'; d.hidden = false; return function (q) { return d.querySelector(q); }; }
  function shut() { $('done').hidden = true; $('done').innerHTML = ''; }
  function cupIn(e, c, z) { var q = document.createElement('canvas'); C.thumb(q, c, z); e.appendChild(q); }
  /* Finish: write it down, prove it was copied correctly, and only then wipe the shop */
  function finish() {
    api.stop(); write(); if (!S.job) { var g = card('<h1>You don’t have a code yet</h1><p>You get one when you finish job 1, so if you leave now you’ll start from the beginning next time.</p><div class="go"></div>'); g('.go').appendChild(bt('Back to my shop', shut, 'main')); g('.go').appendChild(bt('Leave this shop', function () { wipe(S.id); shut(); show(); })); return; }
    if (T.judge(finish)) return; var k = code(), f = card('<h1>Write this in your book</h1><div class="ticket"><div class="cupbox"></div><div><p>' + esc(S.title) + '</p><b>' + k + '</b></div></div><p>Type your code on any iPad next time to come back to the start of job ' + (S.job + 1) + ', ' + esc(J().t) + '.</p><div class="go"></div>');
    cupIn(f('.cupbox'), S.cup, 2); f('.go').appendChild(bt('I’ve written it down', function () { check(k); }, 'main')); f('.go').appendChild(bt('Back to my shop', shut));
  }
  function check(k) {
    var f = card('<h1>Check your code</h1><p>Look in your book and type what you wrote.</p><div class="pad"></div><div class="go"></div>');
    pad(f('.pad'), function (t) { if (t !== k) return 'That doesn’t match, so tap Show my code again and fix what you wrote.'; setTimeout(function () { wipe(S.id); var g = card('<h1>You copied it correctly</h1><p>This iPad is ready for the next person.</p><div class="go"></div>'); g('.go').appendChild(bt('Done', function () { shut(); show(); }, 'main')); }, 350); });
    f('.go').appendChild(bt('Show my code again', finish));
  }
  function forget(id) { try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf('pc2:' + id + ':') === 0) localStorage.removeItem(k); }); } catch (e) {} }
  function wipe(id) { try { localStorage.setItem(KEY, JSON.stringify(all().filter(function (s) { return s.id !== id; }))); } catch (e) {} if (S.id === id) nobody(); forget(id); }
  function nobody() { C.save({ job: 0, cash: 0, own: {}, cup: null, write: function () {}, reasons: function () { return []; } }); S = { id: 'none', title: '', job: 0, cash: 0, own: {}, cup: null, ticks: {} }; G.key = 'pc2:none:'; }

  /* Rebuild a shop from its code: every block from the jobs before this one, machines at a fair price, one of each, and enough cash to carry on */
  var FAIR = { espresso: '3000, 1200, 20', barista: '25000, 10000, 20', van: '60000, 30000, 20', cafe: '1000000, 300000, 20' }, CASH = [0, 0, 0, 25, 10, 40, 50, 2000, 15000, 5000, 8000, 120000, 400000, 500000, 1000000];
  function rebuild(o, name) {
    begin({ id: 's' + Date.now().toString(36), v: 2, title: name, job: 0, cash: CASH[o.job], own: {}, cup: { col: C.CUPS[o.cup], pic: o.pic }, ticks: {}, at: Date.now() }); S.price0 = o.price;
    api.edit(function () { var L = api.lines(); L[0] = 'till.title = "' + name + '"'; L[1] = 'coffee_price = ' + o.price; });
    for (var j = 1; j < o.job; j++) JOBS[j].steps.forEach(function (s) { if (s.add && !there(s.add)) add(s.add); if (typeof s.at === 'string' && (B[s.at] || s.at === 'double_shot') && s.at !== 'cup') S.own[s.at] = 1; });
    api.edit(function () { var L = api.lines(), i; for (var k in FAIR) if ((i = find(L, B[k].re)) >= 0) L[i] = k + '.sell(' + FAIR[k] + ')'; if ((i = find(L, B.news.re)) >= 0) L[i] = '        shop.news("Queue outside ' + name + '")'; });
    S.job = o.job; S.ticks = {}; begin(S);                        // open it again, so Undo cannot take the rebuilt blocks away
  }
  function welcome(o) {
    var f = card('<h1>Is this your shop?</h1><div class="ticket"><div class="cupbox"></div><div><p>Job ' + (o.job + 1) + ' of ' + JOBS.length + '</p><b class="t">' + esc(JOBS[o.job].t) + '</b><p>£' + o.price + ' for a coffee</p></div></div><label for="nm">Type your shop name, which is next to your code.</label><input id="nm" maxlength="28" autocomplete="off" autocorrect="off" spellcheck="false"><p class="wrong" aria-live="polite"></p><div class="go"></div>');
    cupIn(f('.cupbox'), { col: C.CUPS[o.cup], pic: o.pic }, 2); function go() { var n = f('#nm').value.replace(/["\\]/g, '').trim(); if (!renamed(n)) { f('.wrong').textContent = n ? 'Your shop needs its own name, with at least two letters.' : 'Type your shop name first.'; return; } shut(); rebuild(o, n); }
    f('#nm').onkeydown = function (e) { if (e.key === 'Enter') go(); }; f('.go').appendChild(bt('Open my shop', go, 'main')); f('.go').appendChild(bt('This isn’t mine', function () { shut(); show(); }));
  }

  function show() {
    if (S.id !== 'none') { api.stop(); G.big(false); write(); } var c = $('choose'), g = c.querySelector('.shops'), today = new Date().toDateString(), old = all().filter(function (s) { return new Date(s.at || 0).toDateString() !== today; }), L; old.forEach(function (s) { wipe(s.id); }); L = all(); c.hidden = false; g.innerHTML = '';
    pad($('pad'), function (t) { var o = window.PY_CODE.read(t); if (!o) return 'That code isn’t right, so check each letter and number in your book.'; setTimeout(function () { welcome(o); }, 200); });
    var n = bt('', function () { begin({ id: 's' + Date.now().toString(36), v: 2, title: 'Hartburn Coffee', job: 0, cash: 0, own: {}, cup: null, ticks: {}, at: Date.now() }); }, 'new'); n.innerHTML = '<b>Start a new shop</b>'; g.appendChild(n);
    if (L.length) { var h = document.createElement('h3'); h.textContent = 'Left open on this iPad today'; g.appendChild(h); }   // somebody forgot to finish, or the page was closed by mistake
    L.forEach(function (s) { var x = bt('', function () { begin(s); }); x.innerHTML = '<b>' + esc(s.title) + '</b><span>Job ' + (s.job + 1) + ' of ' + JOBS.length + '</span>'; cupIn(x, s.cup); g.appendChild(x); });
  }
  window.CLICK_TEST = { JOBS: JOBS, S: function () { return S; }, at: function () { return at(); }, lost: function () { return lost(); }, add: add, there: there, api: function () { return api; }, begin: begin, rebuild: rebuild, T: T };
  window.PY_JOBS = function (a) {
    api = a; document.body.classList.add('jobs');
    G.onedit = function (L) { if (!S || S.id === 'none') return; S.title = title(L) || S.title; if (price(L)) S.price0 = price(L); S.at = Date.now(); note = ''; write(); ui(); };
    G.ondraw = function () { if (S && S.id !== 'none') glow(J().steps[at()], lost()); leave(); requestAnimationFrame(function () { pin(); }); setTimeout(function () { var h = $('dock').hidden; if (h !== dockH) { dockH = h; if (h) held = -1; else { held = -1; var i = raw(), q = J().steps[i]; if (q && q.line) held = i; } ui(); } }, 0); }; G.simple = function () { return S.job < 6; }; $('code').addEventListener('scroll', function () { pin(); }); var seen = true; new MutationObserver(function () { var h = $('dock').hidden; if (!h) pin(seen); seen = h; }).observe($('dock'), { childList: true, attributes: true, attributeFilter: ['hidden'] }); $('redraw').onclick = draw;
    G.onstop = function () { if (S && C.world && C.world.keep) C.world.keep(); shown = ''; setTimeout(ui, 0); };
    G.onerror = function () { if (document.body.classList.contains('bigstage')) G.big(false); setTimeout(ui, 0); };
    window.addEventListener('pagehide', G.onstop); $('view').onclick = function () { see(view === 'shop' ? 'code' : 'shop'); }; show();
  };
  if (!window.PC_DEMO) { nobody(); G.games = [GAME]; G.dual = english; G.label = label; G.idle = 'Variables store things for your code, and yours show here when the shop is open.'; }
})();
