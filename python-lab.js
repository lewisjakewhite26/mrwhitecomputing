/* Python tool: missions, stage and editor. Needs code-art.js and python-core.js. */
(function () {
  'use strict';
  var P = window.PyCore, $ = function (id) { return document.getElementById(id); };
  var TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="#0c1c2c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l5 5L19 7"/></svg>';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  /* ---------- missions ---------- */
  var SPACE = { rocket: { x: -180, y: 0, dir: 90, size: 60 }, planet: { x: 150, y: 0, show: true } };
  var GAME = { rocket: { x: 0, y: -120, dir: 0, size: 70 }, star: { show: true, x: 60, y: 150 } };
  var DRAW = { rocket: { x: -45, y: 105, dir: 90, size: 44 } };
  function near(w) { var r = w.sprites.rocket, p = w.sprites.planet; return Math.hypot(r.x - p.x, r.y - p.y) < (r.size + p.size) * .36; }
  function has(re) { return function (r) { return re.test(r.src); }; }
  var GM = window.PY_GAMES || null, DU = GM && GM.dual;      // dual: every line is a block with its Python underneath
  var M = GM ? GM.games : [
    { t: 'Fly the rocket', p: 'Tap a green number and slide it, then press Run to fly.', w: SPACE,
      code: ['rocket.size = 60', 'rocket.say("Ready")', 'rocket.move(80)'],
      tasks: [['Reach the planet', function (r) { return near(r.w); }], ['Make the rocket bigger than 100', function (r) { return r.w.sprites.rocket.size > 100; }], ['Change what the rocket says', function (r) { return r.w.log.said.some(function (s) { return s[1] && s[1] !== 'Ready'; }); }]] },
    { t: 'Use your variables', p: 'Press Step to run one line at a time and see what pilot and fuel store.', w: SPACE,
      code: ['pilot = "Ava"', 'fuel = 2', '', 'rocket.say("Hello " + pilot)', 'rocket.move(fuel * 40)', 'fuel = 0'],
      tasks: [['Store your own name in pilot', function (r) { return r.env.pilot && r.env.pilot !== 'Ava' && r.w.log.said.some(function (s) { return s[1].indexOf(r.env.pilot) > -1; }); }], ['Change only fuel to reach the planet', function (r) { return near(r.w) && /move\(fuel \* 40\)/.test(r.src); }], ['Step through and watch the boxes', function (r) { return r.steps >= 4; }]] },
    { t: 'Predict it', w: { rocket: { show: false } }, lock: true,
      rounds: [
        { p: 'What will Python print?', code: ['score = 0', 'score = score + 5', 'score = score + 5', 'print(score)'], opts: ['5', '10', '0'], ok: '10', why: 'each line adds 5 to whatever is already stored.' },
        { p: 'Look closely at line 3 and work out what Python will print.', code: ['score = 4', 'score = score + 2', 'score = 1', 'print(score)'], opts: ['7', '6', '1'], ok: '1', why: 'score = 1 throws the old value away and stores 1.' },
        { p: 'What will Python print once it has made a decision?', code: ['lives = 3', 'if lives > 2:', '    lives = lives - 1', 'print(lives)'], opts: ['3', '2', '1'], ok: '2', why: '3 is more than 2, so the line inside the if runs once.' }] },
    { t: 'Draw with code', p: 'Change sides and watch the shape change as you slide.', w: DRAW,
      code: ['sides = 4', 'rocket.colour = "yellow"', 'rocket.pen_down()', '', 'for side in range(sides):', '    rocket.move(90)', '    rocket.turn(360 / sides)'],
      tasks: [['Draw a triangle', function (r) { return r.env.sides === 3 && r.w.lines.length === 3 && shut(r.w); }], ['Draw a shape with 8 or more sides', function (r) { return r.w.lines.length >= 8 && shut(r.w); }], ['Draw a star: use 5 sides and turn 720 / sides', function (r) { return r.w.lines.length === 5 && shut(r.w) && /720/.test(r.src); }]] },
    { t: 'Change the game', p: 'Press Run, then drag the rocket to catch the star.', w: GAME, game: true,
      code: ['score = 0', 'speed = 4', '', 'while score < 5:', '    star.fall(speed)', '    if star.touching(rocket):', '        score = score + 1', '        star.go_to_top()', '', 'rocket.say("You win")'],
      tasks: [['Win the game', function (r) { return r.end && r.w.log.catches > 0; }], ['Win with the speed at 8 or more', function (r) { return r.end && r.w.log.catches > 0 && r.env.speed >= 8; }], ['Make one catch worth more than 1', function (r) { return r.gain > 1; }]] },
    { t: 'Fix the bugs', w: GAME, game: true,
      rounds: [
        { p: 'Bug 1 of 3: which line makes the score stick at 1 when you catch a star?', code: ['score = 0', '', 'while score < 3:', '    star.fall(5)', '    if star.touching(rocket):', '        score = 1', '        star.go_to_top()', '', 'rocket.say("You win")'], hint: 'Tap the 6 at the start of line 6, then Edit, and make the new score the old score + 1.', win: function (r) { return r.end && r.w.log.catches >= 3; } },
        { p: 'Bug 2 of 3: press Run and read the message to find out why this one won’t start.', code: ['score = 0', '', 'while score < 3:', '    star.fall(5)', '    if star.touching(rocket)', '        score = score + 1', '        star.go_to_top()', '', 'rocket.say("You win")'], hint: 'Tap the 5 at the start of line 5, then Edit, and add the missing colon at the end.', win: function (r) { return r.end && r.w.log.catches >= 3; } },
        { p: 'Bug 3 of 3: why does the rocket say You win before the game has started?', code: ['score = 0', '', 'while score > 3:', '    star.fall(5)', '    if star.touching(rocket):', '        score = score + 1', '        star.go_to_top()', '', 'rocket.say("You win")'], hint: 'Read line 3 out to a partner and decide if 0 is more than 3.', win: function (r) { return r.end && r.w.log.catches >= 3; } }] },
    { t: 'Add lives', p: 'Tap the grey line and add the missing code, because this game never ends without it.', w: GAME, game: true,
      code: ['score = 0', 'lives = 3', '', 'while lives > 0:', '    star.fall(6)', '    if star.touching(rocket):', '        score = score + 1', '        star.go_to_top()', '    # add your lines here', '', 'rocket.say("Game over")'],
      tasks: [['Lose a life when you miss a star', function (r) { return r.lost; }], ['The game ends at 0 lives', function (r) { return r.end && r.lost && r.env.lives <= 0; }], ['Say the score at the end', function (r) { return r.end && r.w.log.said.length && r.w.log.said[r.w.log.said.length - 1][1].indexOf(P.str(r.env.score)) > -1; }]] },
    { t: 'Make your own', p: 'Pick a starter to replace the code you have here, which Undo can bring back.', w: SPACE, own: true,
      code: ['rocket.say("My program")', 'rocket.move(100)'],
      starters: {
        Game: { w: 'GAME', code: M5() },
        Drawing: { w: 'DRAW', code: ['stage.sky = "purple"', 'rocket.pen_down()', 'length = 10', '', 'for line in range(30):', '    rocket.colour = "pink"', '    rocket.move(length)', '    rocket.turn(91)', '    length = length + 6'] },
        Story: { w: 'STORY', code: ['stage.sky = "sunset"', 'planet.hide()', 'alien.show()', '', 'rocket.move(140)', 'rocket.say("Is this Mars?")', 'wait(1)', 'alien.say("No, this is Stockton")', 'wait(1)', 'rocket.turn(180)', 'rocket.move(100)'] }
      } }
  ];
  function M5() { return ['score = 0', 'lives = 3', '', 'while lives > 0:', '    star.fall(5)', '    if star.touching(rocket):', '        score = score + 1', '        star.go_to_top()', '    if star.missed():', '        lives = lives - 1', '', 'rocket.say("Score " + str(score))']; }
  var WORLDS = { SPACE: SPACE, GAME: GAME, DRAW: { rocket: { x: 0, y: 0, dir: 0, size: 34 } }, STORY: { rocket: { x: -180, y: 0, dir: 90, size: 70 }, alien: { x: 130, y: -20, size: 90 } } };
  function shut(w) { var a = w.lines[0], b = w.lines[w.lines.length - 1]; return a && Math.hypot(a.x0 - b.x1, a.y0 - b.y1) < 3; }

  /* what each word does, shown when it is tapped */
  var HELP = {
    'while': 'Repeats the lines moved in below it for as long as the question is true.', 'for': 'Repeats the lines moved in below it a set number of times.', 'in': 'Goes with for, and takes the next number from range each time.', 'if': 'Asks a question, and only runs the lines moved in below when the answer is yes.', 'else': 'Runs when the answer to the if was no.', 'elif': 'Asks another question when the first answer was no.', 'and': 'Both parts have to be true.', 'or': 'One part has to be true.', 'not': 'Swaps true and false.', 'True': 'Always yes.', 'False': 'Always no.', 'break': 'Jumps out of the repeat.', 'continue': 'Skips to the next repeat.', 'pass': 'Does nothing.',
    rocket: 'The rocket sprite, which takes a command after a dot.', star: 'The star sprite, which takes a command after a dot.', planet: 'The planet sprite.', alien: 'The alien sprite, which alien.show() brings on.', stage: 'The background, which you change with stage.sky.',
    size: 'How big the sprite is.', x: 'How far across the stage the sprite is, with 0 in the middle.', y: 'How far up the stage the sprite is, with 0 in the middle.', colour: 'The colour of the line the sprite draws, which real Python tools usually spell color.', sky: 'The colour of the background.',
    move: 'Moves the sprite forwards by the number in the brackets.', turn: 'Turns the sprite to its right by the number of degrees in the brackets.', say: 'Shows a speech bubble.', go_to: 'Jumps to a place, where the first number is across and the second is up.', pen_down: 'Starts drawing a line behind the sprite.', pen_up: 'Stops drawing.', show: 'Makes the sprite appear.', hide: 'Makes the sprite disappear.', fall: 'Moves the sprite down a little, and faster if the number is bigger.', go_to_top: 'Puts the sprite back at the top in a random place.', touching: 'Asks if two sprites are touching.', missed: 'Asks if the sprite reached the bottom.',
    print: 'Shows a value on the screen.', str: 'Turns a number into text, so you can join it to words.', int: 'Turns text into a whole number.', range: 'Counts from 0. range(4) gives 0, 1, 2, 3.', randint: 'Picks a random whole number between the two.', wait: 'Pauses for this many seconds.', round: 'Rounds to the nearest whole number.', len: 'Counts the letters.'
  };
  var SIGN = { '=': 'Puts the value on the right into the name on the left.', ':': 'Ends an if, a while or a for, with the lines that belong to it moved in below.', '(': 'What goes inside the brackets is what the command uses.', ')': 'Closes the brackets.', '.': 'Joins a sprite to its command.', ',': 'Separates two values.' };
  var PAL = [
    ['Rocket', [['rocket.move(50)', 'Move forwards'], ['rocket.turn(90)', 'Turn right'], ['rocket.say("Hello")', 'Speech bubble'], ['rocket.size = 80', 'Change the size'], ['rocket.go_to(0, 0)', 'Jump to a place']]],
    ['Star', [['star.fall(5)', 'Fall a little'], ['star.go_to_top()', 'Back to the top']]],
    ['Variables', [['score = 0', 'Make a variable'], ['score = score + 1', 'Add 1 to it'], ['lives = lives - 1', 'Take 1 away'], ['rocket.say("Score " + str(score))', 'Say what is stored']]],
    ['Decide', [['if star.touching(rocket):', 'If they touch'], ['if star.missed():', 'If the star reaches the bottom'], ['if score > 5:', 'If score is more than 5'], ['else:', 'If not']]],
    ['Repeat', [['for side in range(4):', 'Repeat 4 times'], ['while lives > 0:', 'Repeat while this is true']]],
    ['Drawing', [['rocket.pen_down()', 'Start drawing'], ['rocket.pen_up()', 'Stop drawing'], ['rocket.colour = "pink"', 'Line colour']]],
    ['Stage', [['stage.sky = "sunset"', 'Background colour'], ['alien.show()', 'Bring on the alien'], ['alien.say("Hi")', 'The alien talks'], ['wait(1)', 'Pause for a second'], ['print("Hello")', 'Show some text'], ['rocket.x = randint(-150, 150)', 'Random place']]]
  ];

  if (GM) Object.assign(HELP, GM.help);

  /* ---------- saved work (this iPad only) ---------- */
  var who = ''; try { who = (localStorage.getItem('ce:name') || '').trim().toLowerCase().replace(/[^a-z0-9]/g, ''); } catch (e) {}
  function get(k) { try { return JSON.parse(localStorage.getItem((GM ? GM.key || 'pg:' : 'py:') + who + ':' + k)); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem((GM ? GM.key || 'pg:' : 'py:') + who + ':' + k, JSON.stringify(v)); } catch (e) {} }

  var mi = 0, rd = 0, m, lines = [], hist = [], ast = null, world, run = null, mode = 'idle', sel = null, showB = false, done = get('done') || {}, ticks = {}, picked = null, wname = null, runId = 0;
  var rec = {}, errLine = -1, fresh = -1;

  function key() { return mi + (m.rounds ? '-' + rd : ''); }
  function part() { return m.rounds ? m.rounds[rd] : m; }
  function locked() { return !!m.lock; }
  function setup() { return m.own && wname ? WORLDS[wname] : m.w; }
  function isGame() { return !!GM || /\.fall\(/.test(lines.join('\n')); }

  function open(i, r) {
    mi = i; m = M[i]; halt(); rd = r || 0; sel = null; hist = []; picked = null; errLine = -1; fresh = -1;
    ticks = m.tasks ? (get('t' + i) || {}) : {};
    wname = m.own ? get('own-w') : null;
    lines = (!m.lock && get('c' + key())) || part().code.slice();
    put('last', i); if (location.hash !== '#' + (i + 1)) history.replaceState(null, '', '#' + (i + 1));
    closePal(); bits = []; reset(); nav(); brief(); draw(); dock(); preview(); buttons();
    say(m.hello ? m.hello() : m.lock ? 'Choose your answer, then watch the program run.' : m.own ? 'This program is yours to change, and Undo is there if it stops working.' : 'Tap anything with a line under it to change it.');
  }
  function nav() {
    $('lv').innerHTML = ''; M.forEach(function (x, i) { var b = mk('button', (i === mi ? 'on ' : '') + (done[i] ? 'done' : ''), x.nav || i + 1); b.type = 'button'; b.setAttribute('aria-label', x.t); b.onclick = function () { open(i); }; $('lv').appendChild(b); });
  }
  function brief() {
    if (m.brief) { m.brief($('brief')); return; }
    var b = $('brief'), q = part(); b.innerHTML = '<h2>' + esc(m.t) + '</h2><p>' + esc(q.p) + '</p>';
    if (m.tasks) b.appendChild(mk('ul', '', m.tasks.map(function (t, i) { return '<li class="' + (ticks[i] ? 'ok' : '') + '"><i>' + TICK + '</i><span>' + esc(t[0]) + '</span></li>'; }).join('')));
    if (q.opts) { var o = mk('div', 'opts'); q.opts.forEach(function (v) { var x = mk('button', picked === v ? (mode === 'after' ? (v === q.ok ? 'ok' : 'no') : 'pick') : (mode === 'after' && v === q.ok ? 'ok' : ''), esc(v)); x.type = 'button'; x.disabled = picked !== null; x.onclick = function () { picked = v; brief(); say('Watch the boxes, which show what each line stores.'); start(); }; o.appendChild(x); }); b.appendChild(o); }
    if (m.design) { var g = mk('div', 'picks one'), y = mk('button', '', esc(m.design)); y.type = 'button'; y.onclick = function () { halt(); GM.design(m, function () { if (m.tasks) { ticks[0] = 1; put('t' + mi, ticks); } brief(); preview(); say('Press Run to play the game with your drawing in it.'); }, run ? run.env : num0()); }; g.appendChild(y); b.appendChild(g); }
    if (m.own) { var s = mk('div', 'picks'); Object.keys(m.starters).forEach(function (k) { var x = mk('button', '', k); x.type = 'button'; x.onclick = function () { edit(function () { wname = m.starters[k].w; put('own-w', wname); lines = m.starters[k].code.slice(); }); say('That is the ' + k.toLowerCase() + ' starter, so press Run and see what it does before you change it.'); }; s.appendChild(x); }); b.appendChild(s); }
  }
  function num0() { var o = {}; lines.forEach(function (l) { var x = /^(\w+) = (\d+)$/.exec(l); if (x) o[x[1]] = +x[2]; }); return o; }
  function say(t, kind, btn) {
    var e = $('msg'); e.hidden = !!DU && !t; e.className = 'msg ' + (kind || ''); e.innerHTML = '<span>' + esc(t) + '</span>';
    if (btn) { var b = mk('button', '', btn[0]); b.type = 'button'; b.onclick = btn[1]; e.appendChild(b); }
  }

  /* ---------- editing ---------- */
  function edit(fn, soft) {
    if (!soft) { hist.push({ l: lines.slice(), w: wname }); if (hist.length > 60) hist.shift(); }
    if (mode !== 'idle') halt(); fn(); errLine = -1; put('c' + key(), lines); if (DU) say(''); draw(); preview(); $('undo').disabled = !hist.length; if (GM && GM.onedit) GM.onedit(lines);
  }
  function setTok(n, t, v) { var L = lines[n]; lines[n] = L.slice(0, t.s) + v + L.slice(t.e); }
  function tokAt(n, k) { return P.tokens(lines[n], n)[k]; }

  function draw() {
    var c = $('code'), top = c.scrollTop, B = null; ast = null;
    try { ast = P.parse(lines); if (showB) B = P.blocks(ast); } catch (e) { if (!(e instanceof P.PyErr)) throw e; }
    if (showB && !B) { showB = false; $('blk').setAttribute('aria-pressed', 'false'); $('blk').textContent = 'Show blocks'; say('Fix the code first, then you can see it as blocks.', 'bad'); }
    if (DU) { window.PY_BLOCKS.render({ box: c, lines: lines, sel: sel, err: errLine, say: DU, tokens: P.tokens, tap: tapTok, pick: pickLine }); fresh = -1; if (GM.ondraw) GM.ondraw(); return; }
    c.innerHTML = ''; c.classList.toggle('locked', locked());
    lines.forEach(function (tx, n) {
      var d = mk('div', 'ln' + (sel && sel.n === n && sel.k === undefined ? ' sel' : '') + (n === errLine ? ' err' : '') + (n === fresh ? ' new' : '')), no = mk('button', 'no', n + 1), x = mk('div', 'tx');
      d.dataset.n = n; no.type = 'button'; no.setAttribute('aria-label', 'Line ' + (n + 1)); no.onclick = function () { pickLine(n); };
      if (B && B[n]) { x.innerHTML = esc(/^\s*/.exec(tx)[0]) + '<span class="bk ' + B[n].g + '">' + esc(B[n].t) + '</span>'; }
      else {
        var at = 0, T = P.tokens(tx, n);
        T.forEach(function (t, k) {
          if (t.s > at) x.appendChild(document.createTextNode(tx.slice(at, t.s)));
          var fn = t.t === 'name' && (HELP[t.v] && !/^(rocket|star|planet|alien|stage)$/.test(t.v)) && (T[k - 1] && T[k - 1].v === '.' || T[k + 1] && T[k + 1].v === '('), ed = !locked() && editable(t);
          var s = mk('span', 't ' + (t.gap ? 'gap' : fn ? 'fn' : t.t) + (ed ? ' ed' : '') + (sel && sel.n === n && sel.k === k ? ' on' : ''), esc(tx.slice(t.s, t.e)));
          s.onclick = function (ev) { ev.stopPropagation(); tapTok(n, k, t); };
          x.appendChild(s); at = t.e;
        });
        if (!T.length) x.innerHTML = '&nbsp;';
      }
      d.appendChild(no); d.appendChild(x); d.onclick = function (ev) { if (ev.target === d || ev.target === x) pickLine(n); };
      c.appendChild(d);
    });
    fresh = -1; c.scrollTop = top; if (GM && GM.ondraw) GM.ondraw();
  }
  function tapTok(n, k, t) {
    if (t.t === 'com' && !locked()) { sel = { n: n }; draw(); openPal(); return; } if (t.gap) { sheet('What goes in the gap?', '', false, function (v) { v = v.trim(); if (v) edit(function () { setTok(n, tokAt(n, k), v); }); }); return; }
    if (t.t === 'bad') { pickLine(n); return; } sel = { n: n, k: k }; draw(); dock();
  }
  function editable(t) { return t.t === 'num' || t.t === 'str' || t.t === 'op' && OPS.some(function (o) { return o.indexOf(t.v) > -1; }); }
  var OPS = [['+', '-', '*', '/'], ['<', '>', '==', '!=', '<=', '>=']];
  function pickLine(n) {
    if (locked()) return; if (DU && GM.simple()) { var v = P.tokens(lines[n], n).map(function (t, k) { return t.t === 'num' || t.t === 'str' ? k : -1; }).filter(function (k) { return k >= 0; }); if (!v.length) return; sel = { n: n, k: v[0] }; draw(); dock(); return; }
    sel = { n: n }; draw(); dock(); }

  function span(n, k) {                                        // a sensible slider range for this number
    var tx = lines[n], t = tokAt(n, k), v = +t.v, name = (/^\s*([\w.]+)\s*=/.exec(tx) || [])[1] || '', cmd = (/\.(\w+)\([^)]*$/.exec(tx.slice(0, t.s)) || [])[1] || '';
    if (m.ranges && m.ranges[name]) return m.ranges[name]; if (GM && GM.range) { var gr = GM.range(v, name, cmd, tx, t.s); if (gr) return gr; } if (/size$/.test(name)) return [10, 200, 5]; if (name === 'sides') return [3, 12, 1]; if (name === 'fuel') return [0, 12, 1]; if (name === 'speed' || cmd === 'fall') return [1, 20, 1];
    if (cmd === 'turn') return v > 200 ? [0, 1080, 30] : [0, 360, 5]; if (cmd === 'move') return /[*]/.test(tx) ? [0, 100, 5] : [0, 400, 10]; if (cmd === 'go_to' || /\.[xy]$/.test(name)) return [0, 200, 10];
    if (/wait\(/.test(tx)) return [0, 5, 1]; return v > 60 ? [0, Math.max(200, v * 2), 5] : v > 20 ? [0, 100, 1] : [0, 20, 1];
  }
  function dock() {
    var d = $('dock'); d.innerHTML = ''; if (DU) { d.hidden = !sel; if (!sel) return; }
    function p(h) { d.appendChild(mk('p', '', h)); }
    function btn(t, fn, cls) { var b = mk('button', cls || '', t); b.type = 'button'; b.onclick = fn; d.appendChild(b); return b; }
    if (!sel || !lines[sel.n] && lines[sel.n] !== '') {
      p(locked() ? 'Tap any word to find out what it does.' : 'Tap any word to see what it does, or a line number to edit that line.'); if (!locked()) btn('Add a line', openPal, 'add'); return;
    }
    if (sel.k === undefined) {
      var w = mk('div', 'tools'); (DU ? [['Up', function () { shift(-1); }], ['Down', function () { shift(1); }], ['Move in', function () { ind(4); }], ['Move out', function () { ind(-4); }], ['Type', function () { typeLine(sel.n); }], ['Delete', del], ['Done', shutDock]] : [['Edit', function () { typeLine(sel.n); }], ['Add', openPal], ['In', function () { ind(4); }], ['Out', function () { ind(-4); }], ['Up', function () { shift(-1); }], ['Down', function () { shift(1); }], ['Delete', del]]).forEach(function (x) { var b = mk('button', '', x[0]); b.type = 'button'; b.onclick = x[1]; w.appendChild(b); }); d.appendChild(w); return;
    }
    var n = sel.n, k = sel.k, t = tokAt(n, k); if (!t) { sel = null; return dock(); }
    if (locked() || !editable(t)) {
      var h = '<b>' + esc(t.v) + '</b> &nbsp;';
      if (HELP[t.v]) h += esc(HELP[t.v]); else if (SIGN[t.v]) h += esc(SIGN[t.v]);
      else if (t.t === 'name') h += 'A variable' + (run && t.v in run.env ? ', which stores ' + esc(P.str(run.env[t.v])) + ' right now.' : ', which stores a value and gives it a name.');
      else if (t.t === 'num') h += 'A number.'; else if (t.t === 'str') h += 'Text, which always goes in speech marks.'; else h += { '+': 'Adds two numbers, or joins two bits of text.', '-': 'Takes away.', '*': 'Multiplies.', '/': 'Divides.', '>': 'Is the first one more than the second?', '<': 'Is the first one less than the second?', '==': 'Are they the same?' }[t.v] || 'Part of the Python code.';
      p(h); if (DU) btn('Done', shutDock, 'end'); return;
    }
    if (t.t === 'num') {
      if (DU && GM.label) p(esc(GM.label(lines[n], t.s)));
      var r = span(n, k), v = +t.v, lo = r[0], hi = Math.max(r[1], v), started = false;
      var minus = btn('&minus;', function () { set(v - (r[2] > 10 ? r[2] : 1)); }, 'big'), rg = document.createElement('input'); minus.setAttribute('aria-label', 'Less');
      rg.type = 'range'; rg.min = lo; rg.max = hi; rg.step = r[2]; rg.value = v; rg.setAttribute('aria-label', 'Number'); d.appendChild(rg);
      btn('+', function () { set(v + (r[2] > 10 ? r[2] : 1)); }, 'big').setAttribute('aria-label', 'More'); var out = mk('div', 'val', v); d.appendChild(out);
      var fill = function () { rg.style.setProperty('--p', Math.max(0, Math.min(100, (v - lo) / (hi - lo) * 100)) + '%'); }; fill();
      var set = function (x) { x = DU ? Math.max(Math.min(lo, v), Math.min(hi, x)) : Math.max(0, x); if (x === v) return; v = x; edit(function () { setTok(n, tokAt(n, k), String(v)); }, started); started = true; out.textContent = v; rg.value = v; fill(); };
      rg.oninput = function () { set(+rg.value); }; rg.onchange = function () { started = false; }; if (DU) btn('Done', shutDock, 'end'); return;
    }
    if (t.t === 'str') {
      if (DU) { sel = null; d.hidden = true; draw(); sheet('Type your own words', t.v, false, function (v) { if (v.trim()) edit(function () { setTok(n, tokAt(n, k), '"' + v.replace(/["\u201c\u201d]/g, '') + '"'); }); }); return; }
      var L = /colour\s*=/.test(lines[n]) ? P.COLOURS : /sky\s*=/.test(lines[n]) ? P.SKIES : null;
      if (L) { var sw = mk('div', 'sw'); Object.keys(L).forEach(function (c) { var b = mk('button', c === t.v ? 'on' : ''); b.type = 'button'; b.setAttribute('aria-label', c); b.style.background = Array.isArray(L[c]) ? 'linear-gradient(' + L[c].join(',') + ')' : L[c]; b.onclick = function () { edit(function () { setTok(n, tokAt(n, k), '"' + c + '"'); }); dock(); }; sw.appendChild(b); }); d.appendChild(sw); return; }
      p('Text goes in speech marks, and you can change the words to anything.'); btn('Change the words', function () { sheet('New words', t.v, false, function (v) { edit(function () { setTok(n, tokAt(n, k), '"' + v.replace(/["\u201c\u201d]/g, '') + '"'); }); dock(); }); }, 'add'); if (DU) btn('Done', shutDock, 'end'); return;
    }
    var g = OPS.filter(function (o) { return o.indexOf(t.v) > -1; })[0], many = mk('div', 'many');
    g.forEach(function (o) { var b = mk('button', o === t.v ? 'on' : '', esc(o)); b.type = 'button'; b.onclick = function () { edit(function () { setTok(n, tokAt(n, k), o); }); dock(); }; many.appendChild(b); }); d.appendChild(many); if (DU) btn('Done', shutDock, 'end');
  }
  function shutDock() { sel = null; draw(); dock(); }
  function indOf(s) { return /^ */.exec(s)[0].length; }
  function ind(x) { var n = sel.n; if (x < 0 && indOf(lines[n]) === 0) return; edit(function () { lines[n] = x > 0 ? '    ' + lines[n] : lines[n].slice(Math.min(4, indOf(lines[n]))); }); }
  function shift(x) { var n = sel.n, o = n + x; if (o < 0 || o >= lines.length) return; edit(function () { var t = lines[n]; lines[n] = lines[o]; lines[o] = t; sel = { n: o }; }); dock(); }
  function del() { var n = sel.n; edit(function () { lines.splice(n, 1); if (!lines.length) lines = ['']; sel = null; }); dock(); }
  function insert(txt, at) {
    if (at) {                                                  // this line knows where it belongs
      var w = lines.findIndex(function (l) { return /^while\b/.test(l); }), pos = lines.length; if (w < 0) w = lines.length;
      if (at.top) { pos = w; while (pos > 0 && !lines[pos - 1].trim()) pos--; } else for (var q = lines.length - 1; q > w; q--) if (lines[q].trim() && indOf(lines[q]) >= 4) { pos = q + 1; break; } else pos = w + 1;
      edit(function () { lines.splice(pos, 0, ' '.repeat(at.ind || 0) + txt); sel = { n: pos }; fresh = pos; }); dock(); say(/_{2,}/.test(txt) ? 'Tap the gap and fill it in.' : 'Check that your new line is in the right place.'); var z = $('code').children[pos]; if (z) z.scrollIntoView({ block: 'nearest' }); return;
    }
    var n = sel ? sel.n : lines.length - 1, cur = lines[n] || '', gap = /^\s*#/.test(cur), base = indOf(cur);
    if (!cur.trim()) for (var i = n; i >= 0; i--) if (lines[i].trim()) { base = sel ? indOf(lines[i]) : 0; break; }
    if (/:\s*$/.test(cur)) base += 4; if (/^(else|elif)/.test(txt)) base = Math.max(0, base - 4);
    edit(function () { var L = ' '.repeat(base) + txt; if (gap || !cur.trim() && sel) { lines[n] = L; fresh = n; } else { lines.splice(n + 1, 0, L); n++; fresh = n; } sel = { n: n }; });
    dock(); if (/:\s*$/.test(txt)) say('Now add the line that goes inside it.'); else say('Press Run to try your new line, or tap its number to change it.'); var e = $('code').children[n]; if (e) e.scrollIntoView({ block: 'nearest' });
  }
  function place(pos, txt, swap) {                            // the job tray says exactly where its block goes
    edit(function () { if (swap) lines[pos] = txt; else lines.splice(pos, 0, txt); sel = null; fresh = pos; }); dock(); var z = $('code').querySelector('[data-n="' + pos + '"]'); if (z && z.nextSibling && z.nextSibling.className === 'ln slot') z = z.nextSibling; if (z) z.scrollIntoView({ block: 'nearest' });
  }
  function openPal() {
    var mp = typeof m.pal === 'function' ? m.pal() : m.pal; if (mp && !mp.length) { insert('pass'); typeLine(sel.n, true); return; }
    var p = $('pal'); p.hidden = false; p.innerHTML = '<header><h2>Add a line</h2><button type="button">Close</button></header>'; p.querySelector('button').onclick = closePal;
    var l = mk('div', 'list'), ty = mk('button', 'it', '<code>Type it myself</code><span>Use the keyboard</span>'); ty.type = 'button'; ty.onclick = function () { closePal(); insert('pass'); var n = sel.n; typeLine(n, true); }; l.appendChild(ty);
    var G = (mp || PAL).slice(); if (!GM && isGame()) G.sort(function (a, b) { var o = ['Decide', 'Variables', 'Star']; function r(x) { var i = o.indexOf(x[0]); return i < 0 ? 9 : i; } return r(a) - r(b); });
    G.forEach(function (g) { l.appendChild(mk('h3', '', g[0])); g[1].forEach(function (c) { var b = mk('button', 'it', '<code>' + esc(c[0]) + '</code><span>' + esc(c[1]) + '</span>'); b.type = 'button'; b.onclick = function () { closePal(); insert(c[0], c[2]); }; l.appendChild(b); }); }); p.appendChild(l);
  }
  function closePal() { $('pal').hidden = true; }

  function typeLine(n, isNew) {
    sheet('Line ' + (n + 1), isNew ? '' : lines[n].trim(), true, function (v) {
      v = v.replace(/[\u201c\u201d]/g, '"').replace(/[\u2018\u2019]/g, "'").replace(/[\u2013\u2014]/g, '-').trim(); var i = ' '.repeat(indOf(lines[n]));
      if (isNew && !v) { undo(); return; } edit(function () { lines[n] = v ? i + v : ''; }, isNew); sel = { n: n }; draw(); dock();
      try { P.parse(lines); say(DU ? '' : 'Press Run to try your line.'); } catch (e) { if (e.line === n) { errLine = n; draw(); say('Line ' + (n + 1) + ': ' + e.msg, 'bad'); } }
    }, function () { if (isNew) undo(); });
  }
  function sheet(label, val, keys, ok, no) {
    var s = $('sheet'); s.hidden = false; s.innerHTML = '<div class="in"><label for="tin">' + esc(label) + '</label><input id="tin" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done">' + (keys ? '<div class="keys"></div>' : '') + '<div class="row"><button type="button" class="no">Cancel</button><button type="button" class="ok">Done</button></div></div>';
    var i = $('tin'); i.value = val; i.maxLength = keys ? 70 : 28;
    if (keys) ['"', '(', ')', ':', '=', '+', '-', '<', '>', '.'].forEach(function (k) { var b = mk('button', '', esc(k)); b.type = 'button'; b.onpointerdown = function (e) { e.preventDefault(); }; b.onclick = function () { var a = i.selectionStart, z = i.selectionEnd; i.value = i.value.slice(0, a) + k + i.value.slice(z); i.focus(); i.setSelectionRange(a + 1, a + 1); }; s.querySelector('.keys').appendChild(b); });
    function shut2() { s.hidden = true; s.innerHTML = ''; window.scrollTo(0, 0); }
    s.querySelector('.no').onclick = function () { shut2(); if (no) no(); }; s.querySelector('.ok').onclick = function () { var v = i.value; shut2(); ok(v); };
    i.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); s.querySelector('.ok').click(); } }; i.focus(); if (!keys) i.select();
  }
  function undo() { var h = hist.pop(); if (!h) return; halt(); lines = h.l; wname = h.w; sel = null; errLine = -1; put('c' + key(), lines); if (m.own) put('own-w', wname); draw(); dock(); preview(); $('undo').disabled = !hist.length; }

  /* ---------- running ---------- */
  function reset() { world = m.make ? m.make() : new P.World(setup()); shown = {}; bubs(); vars(null); printed(); }
  function halt() { if (GM && GM.onstop) GM.onstop(); mode = 'idle'; run = null; runId++; clearNow(); buttons(); }
  function buttons() { document.body.classList.toggle('playing', mode === 'run'); $('go').disabled = mode === 'run' || m && m.lock && picked === null; $('step').disabled = mode === 'run' || m && m.lock && picked === null; $('stop').disabled = mode !== 'run' && mode !== 'step'; $('undo').disabled = !hist.length || locked(); $('again').hidden = locked(); }
  function compile() {
    try { errLine = -1; ast = P.parse(lines); } catch (e) { return oops(e); }
    reset(); rec = { w: world, src: lines.join('\n'), env: {}, steps: 0, gain: 0, lost: false, end: false, prev: {}, last: null };
    run = new P.Run(ast, world); rec.env = run.env; world.env = run.env; frames = 0; if (!GM && isGame()) steer = world.sprites.rocket.x; return true;
  }
  function oops(e) {
    if (!(e instanceof P.PyErr)) throw e; mode = 'idle'; runId++; clearNow(); errLine = e.line; draw(); buttons(); if (GM && GM.onerror) GM.onerror(e);
    say('Line ' + (e.line + 1) + ': ' + e.msg, 'bad', m.rounds && !m.lock && part().hint ? ['Hint', function () { say(part().hint); }] : null);
    var el = $('code').querySelector('[data-n="' + e.line + '"]'); if (el) el.scrollIntoView({ block: 'nearest' }); return false;
  }
  function start() { closePal(); if (!compile()) return; sel = null; draw(); dock(); mode = 'run'; buttons(); if (!m.lock) say((typeof m.play === 'function' ? m.play() : m.play) || (DU ? '' : isGame() ? 'Drag the rocket with your finger.' : 'Running.')); wait = 0; last = performance.now(); }
  function stepOne() {
    if (mode !== 'step') { if (!compile()) return; sel = null; draw(); dock(); mode = 'step'; buttons(); say('Keep pressing Step to run one line at a time.'); }
    finishTween(); rec.steps++; advance(true);
  }
  var FR = GM ? 16.6 : 33;
  function advance(slow) {                                      // runs one line, returns how long to stay on it
    var r; try { r = run.go.next(); } catch (e) { oops(e); return -1; }
    if (r.done) { finish(); return -1; }
    var s = r.value, g = isGame() && !slow; if (s.kind === 'loop') return g ? (rec.fr ? (rec.fr = false, 0) : FR) : 0;
    if (s.set) note(s.set);
    if (!g || s.kind === 'deep' || s.kind === 'line') { if (!GM || s.kind === 'deep' || !g) light(s.line, g ? 420 : 0); }
    if (s.tw) { tween = s.tw; tween.t0 = performance.now(); if (g && s.tw.k !== 'wait') tween.d = Math.min(tween.d, 200); }
    bubs(); printed(); if (s.frame && g) { rec.fr = true; return FR; }
    if (g) return s.tw ? (s.tw.k === 'wait' || s.kind === 'line' ? s.tw.d : 0) : 0;
    return Math.max(s.tw ? s.tw.d : 0, m.lock ? 950 : world.lines.length > 14 ? 60 : 340);
  }
  function note(name) {
    var v = run.env[name], p = rec.prev[name], n = typeof v === 'number';
    if (name === 'score' && n && typeof p === 'number' && world.log.catches) rec.gain = Math.max(rec.gain, v - p);
    if (name === 'lives' && n && typeof p === 'number' && v === p - 1 && world.log.misses > 0) rec.lost = true;
    rec.prev[name] = v; if (!GM || p !== v) vars(name); if (rec.lost) check();
  }
  function finish() {
    mode = m.lock ? 'after' : 'idle'; rec.end = true; runId++; clearNow(); buttons(); bubs(); printed();
    if (m.lock) { var q = part(), ok = picked === q.ok; brief(); say((ok ? 'You got it right, because ' : 'It printed ' + q.ok + ', because ') + q.why, ok ? 'good' : '', nextRound()); return; }
    if (m.rounds) { var w = part().win(rec); say(w ? (rd < m.rounds.length - 1 ? 'You fixed it, and the next bug is ready.' : 'You found and fixed all three bugs.') : 'It ran, but the bug is still there.', w ? 'good' : '', w ? nextRound() : ['Hint', function () { say(part().hint); }]); if (w) burst(0, 0, 40); return; }
    if (m.check) { check(); if (m.ended) m.ended(rec); return; }
    var before = Object.keys(ticks).length; check(); var all = m.tasks && Object.keys(ticks).length === m.tasks.length;
    if (all) { say(mi < M.length - 1 ? 'You’ve ticked off everything, and you can try the next one or keep changing this one.' : 'You’ve ticked off everything.', 'good', ['Next', function () { open(mi + 1); }]); if (Object.keys(ticks).length > before) burst(0, 0, 60); }
    else say(Object.keys(ticks).length > before ? 'You ticked one off, and you can change the code to get the next.' : m.own ? 'Change something and run it again.' : 'Look at your list, change the code and run it again.');
  }
  function nextRound() {
    if (rd < m.rounds.length - 1) return ['Next', function () { open(mi, rd + 1); }];
    done[mi] = 1; put('done', done); nav(); return ['Next', function () { open(mi + 1); }];
  }
  function check() {
    if (m.check) { if (run) { rec.env = run.env; m.check(rec, mode); } return; }
    if (!m.tasks) return; var hit = false; rec.env = run ? run.env : rec.env;
    m.tasks.forEach(function (t, i) { if (!ticks[i] && t[1](rec)) { ticks[i] = 1; hit = true; } });
    if (hit && GM && mode === 'run') { var al = m.tasks.every(function (t, i) { return ticks[i]; }); say(al ? 'You’ve ticked off everything, and you can carry on playing or move on.' : 'You ticked one off.', 'good', al && mi < M.length - 1 ? ['Next', function () { open(mi + 1); }] : null); }
    if (hit) { put('t' + mi, ticks); [].forEach.call($('brief').querySelectorAll('li'), function (l, i) { l.classList.toggle('ok', !!ticks[i]); }); if (Object.keys(ticks).length === m.tasks.length) { done[mi] = 1; put('done', done); nav(); } }
  }
  /* Slide a number and the finished picture updates at once. Games only show their starting stage. */
  function filled() { var o = []; lines.forEach(function (l, i) { o.push(l); var nx = lines.slice(i + 1).filter(function (q) { return q.trim(); })[0]; if (/:\s*$/.test(l) && !(nx && indOf(nx) > indOf(l))) o.push(' '.repeat(indOf(l) + 4) + 'pass'); }); return o; }   // a question with nothing in it yet still shows the shop
  function preview() {
    if (mode !== 'idle') return; reset(); var tree = ast; if (DU && !tree) try { tree = P.parse(filled()); } catch (e) { tree = null; } if (!tree || locked()) return; var g = isGame(), r = new P.Run(tree, world), n = 0;
    try { for (;;) { var s = r.go.next(); if (s.done || ++n > 3000) break; if (g && s.value.kind === 'head') break; } } catch (e) { if (!(e instanceof P.PyErr)) throw e;  if (GM && GM.live) say('Line ' + (e.line + 1) + ': ' + e.msg, 'bad'); }
    if (GM) { world.tw = null; world.out = []; tween = null; return; }
    ['rocket', 'alien', 'star', 'planet'].forEach(function (k) { if (g) world.sprites[k].say = ''; }); world.tw = null; world.out = []; world.ghost = !g; bubs(); tween = null;
  }

  /* ---------- highlight, variables, output ---------- */
  var nowT = null; function clearNow() { [].forEach.call(document.querySelectorAll('.ln.now'), function (e) { e.classList.remove('now'); }); }
  function light(n, ms) { clearTimeout(nowT); clearNow(); var e = DU ? $('code').querySelector('[data-n="' + n + '"]') : $('code').children[n]; if (!e) return; e.classList.add('now'); if (!DU) e.scrollIntoView({ block: 'nearest' }); if (ms) nowT = setTimeout(clearNow, ms); }
  var shown = {};
  function vars(hit) {
    var v = $('vars'), E = run ? run.env : {}, ks = Object.keys(E);
    if (!ks.length) { v.innerHTML = '<h3>Variables</h3><p>' + (GM && GM.idle ? GM.idle : /^\s*\w+ = /m.test(lines.join('\n')) ? 'Your variables will show here when the program runs.' : 'This program has no variables yet.') + '</p>'; shown = {}; return; }
    if (!Object.keys(shown).length) v.innerHTML = '<h3>Variables</h3>';
    ks.forEach(function (k) { var b = shown[k]; if (!b) { b = shown[k] = mk('div', 'vb', '<b>' + esc(k) + '</b><span></span>'); v.appendChild(b); } var s = P.str(E[k]); if (typeof E[k] === 'string') s = '"' + s + '"'; b.lastChild.textContent = s; });
    if (hit && shown[hit]) { [].forEach.call(v.children, function (b) { b.classList.remove('hit'); }); void shown[hit].offsetWidth; shown[hit].classList.add('hit'); }
  }
  function printed() { var e = $('printed'), o = world.out.slice(-4); e.hidden = !o.length; if (o.length) e.innerHTML = '<small>Printed</small>' + o.map(esc).join('\n'); }

  /* ---------- stage ---------- */
  var cv = $('cv'), cx = cv.getContext('2d'), IM = {}, sc = 1, tween = null, wait = 0, last = 0, steer = null, bits = [], dust = [], frames = 0;
  ['rocket', 'star', 'planet', 'alien'].forEach(function (k) { IM[k] = window.CE_ART.sprites[k].map(function (s) { var i = new Image(); i.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(s.replace('<svg ', '<svg width="300" height="300" ')); return i; }); });
  for (var i = 0; i < 70; i++) dust.push({ x: Math.random() * 480, y: Math.random() * 360, r: .5 + Math.random() * 1.3, p: Math.random() * 6 });
  function size() { var w = $('stagewrap'), W = w.clientWidth, H = w.clientHeight; if (GM && GM.fluid) { if (!W || !H) return; sc = GM.fluid(W, H); var q = Math.min(3, window.devicePixelRatio || 1); cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.width = Math.round(W * q); cv.height = Math.round(H * q); cx.setTransform(sc * q, 0, 0, sc * q, 0, 0); return; } sc = Math.max(.1, Math.min(W / 480, H / 360)); var d = Math.min(3, window.devicePixelRatio || 1); cv.style.width = 480 * sc + 'px'; cv.style.height = 360 * sc + 'px'; cv.width = Math.round(480 * sc * d); cv.height = Math.round(360 * sc * d); cx.setTransform(sc * d, 0, 0, sc * d, 0, 0); bubs(); }
  if (window.ResizeObserver) new ResizeObserver(size).observe($('stagewrap')); window.addEventListener('resize', size);
  function finishTween() { tween = null; }
  function burst(x, y, n) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.28, v = 1 + Math.random() * 4; bits.push({ x: x, y: y, a: Math.cos(a) * v, b: Math.sin(a) * v + 1, l: 1, c: ['#ffd23f', '#ff8fc7', '#4aa8ff', '#3fe0a0', '#fff'][i % 5] }); } }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  var skyA = null;
  function paint(now) {
    if (world.paint) { cx.globalAlpha = 1; world.paint(cx, now, mode === 'run'); sparks(); return; }
    var sky = P.SKIES[world.sky], g = cx.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); cx.globalAlpha = 1; cx.fillStyle = g; cx.fillRect(0, 0, 480, 360);
    cx.fillStyle = '#fff'; dust.forEach(function (d) { cx.globalAlpha = .35 + .45 * Math.abs(Math.sin(now / 900 + d.p)); cx.beginPath(); cx.arc(d.x, d.y, d.r, 0, 7); cx.fill(); }); cx.globalAlpha = 1;
    var tt = tween && tween.d ? Math.min(1, (now - tween.t0) / tween.d) : 1, e = ease(tt); cx.lineWidth = 4; cx.lineCap = 'round'; cx.lineJoin = 'round';
    world.lines.forEach(function (l, i) { var x1 = l.x1, y1 = l.y1; if (tween && tween.ln === i && tt < 1) { x1 = l.x0 + (l.x1 - l.x0) * e; y1 = l.y0 + (l.y1 - l.y0) * e; } cx.strokeStyle = P.COLOURS[l.c] || '#fff'; cx.beginPath(); cx.moveTo(240 + l.x0, 180 - l.y0); cx.lineTo(240 + x1, 180 - y1); cx.stroke(); });
    ['planet', 'alien', 'star', 'rocket'].forEach(function (k) {
      var s = world.sprites[k]; if (!s.show) return; var x = s.x, y = s.y, d = s.dir, mv = false;
      if (tween && tween.s === s && tt < 1) { if (tween.k === 'move') { x = tween.x0 + (s.x - tween.x0) * e; y = tween.y0 + (s.y - tween.y0) * e; mv = true; } if (tween.k === 'turn') d = tween.d0 + (s.dir - tween.d0) * e; }
      s.vx = x; s.vy = y; var im = IM[k][mv || k === 'alien' && s.say && now % 400 < 200 ? IM[k].length - 1 : 0]; if (!im.complete) return;
      cx.save(); cx.translate(240 + x, 180 - y); if (k === 'star' && mode === 'run') cx.rotate(now / 700); else if (k !== 'planet') cx.rotate(d * Math.PI / 180); cx.drawImage(im, -s.size / 2, -s.size / 2, s.size, s.size); cx.restore();
    });
    sparks();
  }
  function sparks() {
    bits = bits.filter(function (b) { b.x += b.a; b.y += b.b; b.b -= .12; b.l -= .018; if (b.l <= 0) return false; cx.globalAlpha = b.l; cx.fillStyle = b.c; cx.fillRect(240 + b.x - 3, 180 - b.y - 3, 6, 6); return true; }); cx.globalAlpha = 1;
  }
  var bubEl = {};
  function bubs() {
    if (!world || world.custom) return; var ox = cv.offsetLeft, oy = cv.offsetTop, W = $('stagewrap').clientWidth;
    ['rocket', 'alien', 'star', 'planet'].forEach(function (k) {
      var s = world.sprites[k], e = bubEl[k]; if (!s.say || !s.show) { if (e) { e.remove(); bubEl[k] = null; } return; }
      if (!e || e.textContent !== s.say) { if (e) e.remove(); e = bubEl[k] = mk('div', 'bub'); e.textContent = s.say; $('bubs').appendChild(e); }
      var hw = e.offsetWidth / 2 + 6, x = ox + (240 + (s.vx === undefined ? s.x : s.vx)) * sc, y = oy + (180 - (s.vy === undefined ? s.y : s.vy) - s.size / 2 - 6) * sc; e.style.left = Math.max(hw, Math.min(W - hw, x)) + 'px'; e.style.top = Math.max(e.offsetHeight + 8, y) + 'px';
    });
  }
  var catches = 0, beat = 0;
  function loop(now) {
    requestAnimationFrame(loop); if (!world) return; var dt = Math.min(100, now - last); last = now;
    if (mode === 'run') {
      if (!GM && isGame() && steer !== null) { var R = world.sprites.rocket; R.x += Math.max(-26, Math.min(26, Math.max(-215, Math.min(215, steer)) - R.x)); }
      wait -= dt; var id = runId, guard = 0; while (mode === 'run' && id === runId && wait <= 0 && guard++ < 400) { var w = advance(false); if (w < 0) break; wait += w; }
      if (guard > 399) wait = 16; if (!GM && world.log.catches > catches) burst(world.sprites.rocket.x, world.sprites.rocket.y + 20, 22);
    }
    if (GM && GM.live && mode === 'run' && ++beat % 20 === 0) check();
    catches = world.log.catches; paint(now); if (tween || mode === 'run') bubs();
  }
  function drag(e) { var b = cv.getBoundingClientRect(); steer = Math.max(-215, Math.min(215, (e.clientX - b.left) / sc - 240)); }
  function pt(e, k) { var b = cv.getBoundingClientRect(); if (mode === 'run' || GM.fluid) world.pointer(k, (e.clientX - b.left) / sc, (e.clientY - b.top) / sc); }
  if (GM) [['pointerdown', 'down'], ['pointermove', 'move'], ['pointerup', 'up'], ['pointercancel', 'up']].forEach(function (x) { $('stagewrap').addEventListener(x[0], function (e) { if (e.target.closest('button')) return; if (x[1] === 'down') { try { this.setPointerCapture(e.pointerId); } catch (z) {} } pt(e, x[1]); }); });
  var held = false; if (!GM) $('stagewrap').addEventListener('pointerdown', function (e) { if (isGame()) { held = true; drag(e); try { this.setPointerCapture(e.pointerId); } catch (x) {} } });
  $('stagewrap').addEventListener('pointermove', function (e) { if (held) drag(e); }); ['pointerup', 'pointercancel'].forEach(function (k) { $('stagewrap').addEventListener(k, function () { held = false; }); });

  $('go').onclick = function () { if (mode === 'step') { mode = 'run'; wait = 0; last = performance.now(); buttons(); say((typeof m.play === 'function' ? m.play() : m.play) || (DU ? '' : isGame() ? 'Drag the rocket with your finger.' : 'Running.')); return; } start(); };
  $('step').onclick = stepOne;
  $('stop').onclick = function () { halt(); if (m.lock) { picked = null; brief(); buttons(); } say(DU ? '' : 'The boxes show what was stored when you pressed Stop.'); };
  $('undo').onclick = undo;
  $('again').onclick = function () { if (m.again) { m.again(this); return; } edit(function () { lines = part().code.slice(); if (m.own) { wname = null; put('own-w', null); } sel = null; }); dock(); say('You’re back to the first version, and Undo brings your own code back.'); };
  $('blk').onclick = function () { showB = !showB; this.setAttribute('aria-pressed', showB); this.textContent = showB ? 'Show Python' : 'Show blocks'; sel = null; draw(); dock(); };

  if (GM) GM.ready({ place: place, insert: insert, edit: edit, type: function () { insert('pass'); typeLine(sel.n, true); }, open: open, burst: burst, size: size, start: function () { $('go').click(); }, say: say, brief: function () { brief(); }, lines: function () { return lines; }, stop: function () { halt(); }, mode: function () { return mode; } });
  size(); var h = parseInt(location.hash.slice(1), 10); open(h >= 1 && h <= M.length ? h - 1 : Math.min(M.length - 1, get('last') || 0)); requestAnimationFrame(loop);
  window.PYLAB = { state: function () { return { mi: mi, rd: rd, mode: mode, lines: lines.slice(), ticks: Object.keys(ticks).length, done: Object.keys(done).length, env: run && run.env, star: world.sprites.star, rocket: world.sprites.rocket, world: GM ? null : undefined, log: world.log }; }, steer: function (x) { steer = x; }, world: function () { return world; } };
})();
