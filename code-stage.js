/* Stage mode (Years 3/4 and 5/6): sprites, backdrops, variables. Loaded after code-engine.js and code-art.js */
(function () {
  if (window.CE_CORE.CFG.mode !== 'stage') return;
  var K = window.CE_CORE, $ = K.$, mk = K.mk, wait = K.wait, CFG = K.CFG, LES = K.LES, ART = window.CE_ART;
  var W = 480, H = 360;
  var FLAGIMG = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M6 21V4" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M6 5c4-2 7 2 12 0v9c-5 2-8-2-12 0z" fill="#3fe0a0" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>');
  var C = { event: '#e0a800', motion: '#3b82f6', looks: '#9b6bff', ctrl: '#e07b1a', vars: '#e0482f', sense: '#17a2b8' };
  var sprites = {}, order = [], cur, vars = {}, backdrop = 0, running = false, stageEl, bdEl, varEl, echoEl, saved = {};
  var spriteNames = [];

  function names() { return order.map(function (id) { return [sprites[id].name, id]; }); }
  function defineBlocks() {
    var varOpts = function () { var l = LES.vars || []; return (l.length ? l : ['score']).map(function (v) { return [v, v]; }); };
    var D = [
      { type: 's_flag', message0: 'when %1 clicked', args0: [{ type: 'field_image', src: FLAGIMG, width: 24, height: 24 }], nextStatement: null, colour: C.event },
      { type: 's_key', message0: 'when %1 pressed', args0: [{ type: 'field_dropdown', name: 'K', options: [['left', 'left'], ['right', 'right'], ['up', 'up'], ['down', 'down']] }], nextStatement: null, colour: C.event },
      { type: 's_tap', message0: 'when this sprite tapped', nextStatement: null, colour: C.event },
      { type: 's_move', message0: 'move %1 steps', args0: [{ type: 'field_number', name: 'N', value: 10 }], previousStatement: null, nextStatement: null, colour: C.motion },
      { type: 's_turn', message0: 'turn right %1 degrees', args0: [{ type: 'field_number', name: 'N', value: 15 }], previousStatement: null, nextStatement: null, colour: C.motion },
      { type: 's_goto', message0: 'go to x %1 y %2', args0: [{ type: 'field_number', name: 'X', value: 0 }, { type: 'field_number', name: 'Y', value: 0 }], previousStatement: null, nextStatement: null, colour: C.motion },
      { type: 's_chx', message0: 'change x by %1', args0: [{ type: 'field_number', name: 'N', value: 10 }], previousStatement: null, nextStatement: null, colour: C.motion },
      { type: 's_chy', message0: 'change y by %1', args0: [{ type: 'field_number', name: 'N', value: 10 }], previousStatement: null, nextStatement: null, colour: C.motion },
      { type: 's_rand', message0: 'go to a random place', previousStatement: null, nextStatement: null, colour: C.motion },
      { type: 's_say', message0: 'say %1 for %2 seconds', args0: [{ type: 'field_input', name: 'T', text: 'Hello.' }, { type: 'field_number', name: 'S', value: 2, min: 0 }], previousStatement: null, nextStatement: null, colour: C.looks },
      { type: 's_costume', message0: 'next costume', previousStatement: null, nextStatement: null, colour: C.looks },
      { type: 's_backdrop', message0: 'next backdrop', previousStatement: null, nextStatement: null, colour: C.looks },
      { type: 's_wait', message0: 'wait %1 seconds', args0: [{ type: 'field_number', name: 'S', value: 1, min: 0 }], previousStatement: null, nextStatement: null, colour: C.ctrl },
      { type: 's_repeat', message0: 'repeat %1 times', args0: [{ type: 'field_number', name: 'N', value: 4, min: 1, max: 99 }], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], previousStatement: null, nextStatement: null, colour: C.ctrl },
      { type: 's_forever', message0: 'forever', message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], previousStatement: null, colour: C.ctrl },
      { type: 's_if', message0: 'if touching %1 then', args0: [{ type: 'field_dropdown', name: 'T', options: function () { var o = names(); return o.length ? o : [['none', '']]; } }], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], previousStatement: null, nextStatement: null, colour: C.sense },
      { type: 's_top', message0: 'go to the top', previousStatement: null, nextStatement: null, colour: C.motion },
      { type: 's_edge', message0: 'if at the bottom then', message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], previousStatement: null, nextStatement: null, colour: C.sense },
      { type: 's_ifvar', message0: 'if %1 %2 %3 then', args0: [{ type: 'field_dropdown', name: 'V', options: varOpts }, { type: 'field_dropdown', name: 'OP', options: [['is', '='], ['is less than', '<'], ['is more than', '>']] }, { type: 'field_number', name: 'N', value: 0 }], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], previousStatement: null, nextStatement: null, colour: C.vars },
      { type: 's_end', message0: 'end the game: %1', args0: [{ type: 'field_dropdown', name: 'R', options: [['you win', 'win'], ['game over', 'lose']] }], previousStatement: null, colour: C.vars },
      { type: 's_set', message0: 'set %1 to %2', args0: [{ type: 'field_dropdown', name: 'V', options: varOpts }, { type: 'field_number', name: 'N', value: 0 }], previousStatement: null, nextStatement: null, colour: C.vars },
      { type: 's_change', message0: 'change %1 by %2', args0: [{ type: 'field_dropdown', name: 'V', options: varOpts }, { type: 'field_number', name: 'N', value: 1 }], previousStatement: null, nextStatement: null, colour: C.vars }
    ];
    Blockly.common.defineBlocksWithJsonArray(D);
  }

  /* ---------- stage ---------- */
  function buildStage() {
    K.elStage.innerHTML = '';
    var wrap = mk('div', 'stg'); wrap.style.aspectRatio = '4/3';
    bdEl = mk('div', 'stg-bd'); wrap.appendChild(bdEl);
    stageEl = mk('div', 'stg-in'); wrap.appendChild(stageEl);
    varEl = mk('div', 'stg-vars'); wrap.appendChild(varEl); echoEl = mk('div', 'stg-echo'); wrap.appendChild(echoEl);
    K.elStage.appendChild(wrap);
    order.forEach(function (id) { var s = sprites[id]; s.el = mk('div', 'stg-sp'); s.img = mk('div', 'stg-img', ART.sprites[s.art][0]); s.bub = mk('div', 'stg-bub'); if (LES.taps) { s.img.classList.add('tapme'); s.img.addEventListener('pointerdown', function (e) { e.preventDefault(); tapped(id); }); } s.el.appendChild(s.img); s.el.appendChild(s.bub); stageEl.appendChild(s.el); });
    fitStage();
  }
  function fitStage() {
    var w = K.elStage.clientWidth - 20, h = K.elStage.clientHeight - 20, bw = Math.min(w, h * 4 / 3), box = $('.stg', K.elStage); if (!box) return;
    box.style.width = bw + 'px'; box.style.height = (bw * 3 / 4) + 'px'; box.style.setProperty('--u', bw / W + 'px');
  }
  function paint(s) {
    var u = 1; s.el.style.width = (s.size || 60) / W * 100 + '%'; s.el.style.height = (s.size || 60) / H * 100 + '%';
    s.el.style.left = ((s.x + W / 2) / W * 100) + '%'; s.el.style.top = ((H / 2 - s.y) / H * 100) + '%';
    s.img.style.transform = 'translate(-50%,-50%) rotate(' + s.dir + 'deg)';
    s.img.innerHTML = ART.sprites[s.art][s.costume % ART.sprites[s.art].length];
    s.el.style.display = s.visible === false ? 'none' : '';
  }
  function paintVars(hit, by) {
    varEl.innerHTML = ''; (LES.vars || []).forEach(function (v) { if (vars[v] === undefined) return; var e = mk('div', 'stg-v' + (v === hit ? ' bump' : ''), v + ' <b>' + vars[v] + '</b>' + (v === hit && by ? '<i class="by' + (by < 0 ? ' dn' : '') + '">' + (by > 0 ? '+' : '−') + Math.abs(by) + '</i>' : '')); varEl.appendChild(e); });
  }
  /* shows the block that has just changed a variable, so children can match the block to the number */
  var echoT = 0;
  function echo(t) { if (!echoEl) return; echoEl.textContent = t; echoEl.classList.add('on'); clearTimeout(echoT); echoT = setTimeout(function () { echoEl.classList.remove('on'); }, 1100); }
  function paintBackdrop() { bdEl.setAttribute('style', ART.backdrops[LES.backdrops[backdrop % LES.backdrops.length]]); }
  function resetState() {
    order.forEach(function (id) { var s = sprites[id], d = s.init; s.x = d.x; s.y = d.y; s.dir = d.dir || 0; s.costume = 0; s.bub.style.display = 'none'; s.visible = true; paint(s); });
    vars = {}; backdrop = 0; paintBackdrop(); paintVars();
  }

  var design = null;
  function carryKey() { return LES.carry || 'l' + K.lessonNo; }
  function chainJson(specs) {
    var first = null, prev = null;
    specs.forEach(function (sp) {
      var o = { type: sp.type, fields: {} }; Object.keys(sp).forEach(function (k) { if (k !== 'type' && k !== 'do') o.fields[k] = sp[k]; });
      if (sp.do) o.inputs = { DO: { block: chainJson(sp.do) } };
      if (!first) first = o; else prev.next = { block: o }; prev = o;
    });
    return first;
  }
  function toSer(stacks) { return { blocks: { languageVersion: 0, blocks: stacks.map(function (st, i) { var j = chainJson(st); j.x = 24; j.y = 24 + i * 130; return j; }) } }; }
  /* ---------- toolbox / tabs ---------- */
  function toolbox() {
    var c = [], VB = ['s_set', 's_change', 's_ifvar']; if (LES.make) c.push({ kind: 'button', text: 'Make a variable', callbackKey: 'MAKEVAR' }); (LES.blocks || []).forEach(function (t) { if (LES.make && !LES.vars.length && VB.indexOf(t) > -1) return; c.push({ kind: 'block', type: t }); }); return { kind: 'flyoutToolbox', contents: c };
  }
  function allSpritesJson() { saveCur(); return saved; }
  function saveCur() { saved[cur] = Blockly.serialization.workspaces.save(K.ws); K.save(K.pk + K.unit + ':' + carryKey(), saved); }
  /* loading a script isn't the child changing it, so the ticks stay */
  var quiet = false, quietT = 0; function hush() { quiet = true; clearTimeout(quietT); quietT = setTimeout(function () { quiet = false; }, 350); }
  function switchTo(id) {
    if (id === cur) return; saveCur(); cur = id; hush(); K.ws.clear(); loadCur(); drawTabs();
  }
  function loadCur() { if (saved[cur]) Blockly.serialization.workspaces.load(saved[cur], K.ws); else if (sprites[cur].prefill) Blockly.serialization.workspaces.load(toSer(sprites[cur].prefill), K.ws); K.ws.scroll(0, 0); refreshChecks(); }
  function drawTabs() {
    K.elTabs.innerHTML = ''; if (order.length < 2) return;
    order.forEach(function (id) { var b = mk('button', id === cur ? 'on' : '', sprites[id].name); b.addEventListener('click', function () { if (!running) switchTo(id); }); K.elTabs.appendChild(b); });
  }

  /* ---------- checks ---------- */
  var manual = {}, asked = {};
  function tok(v) { return typeof v === 'string' ? v.replace(/\$(win|lives|speed)/g, function (m, k) { return design[k]; }) : v; }
  /* The list is worked out by playing the program, not by looking for blocks. Changing a block clears it, because the new program hasn't been tested yet */
  var results = null;
  function judge() {
    saveCur(); var x = window.CE_RUNS(LES.sprites, saved);
    results = LES.checks.map(function (c) { if (!c.test) return null; try { return !!window.CE_TESTS[c.test](x, Object.assign({}, c, { n: c.n === undefined ? undefined : +tok(c.n) })); } catch (e) { return false; } });
    note();
  }
  /* the best they've done on each lesson's list, so Mr White can see it on his saves page */
  function note() { var k = K.pk + K.unit + ':res' + K.lessonNo, old = K.load(k), now = LES.checks.map(function (c, i) { return okAt(i) ? 1 : 0; }), sum = function (l) { return l.reduce(function (a, b) { return a + b; }, 0); }; if (!old || !old.r || old.r.length !== now.length || sum(now) >= sum(old.r)) { if (!old || JSON.stringify(old.r) !== JSON.stringify(now)) K.save(k, { r: now }); } }
  function passes(names, saved) { var x = window.CE_RUNS(LES.sprites, saved); return names.every(function (n) { try { return window.CE_TESTS[n](x, n === 'startsAt' ? { v: 'score', n: 0 } : { v: 'score', n: 1 }); } catch (e) { return false; } }); }
  function okAt(i) { var c = LES.checks[i]; return c.manual ? !!manual[i] : c.asked ? askOk() : !!(results && results[i]); }
  function askOk() { return (LES.ask || []).every(function (q, i) { return asked[i] === q.ok; }); }
  function refreshChecks() {
    if (!LES.checks) return; var ul = $('.ce-checks', K.elBrief); if (!ul) return;
    [].forEach.call(ul.children, function (li, i) { li.classList.toggle('ok', okAt(i)); li.classList.toggle('no', !!(results && results[i] === false)); });
  }
  function allDone() { return !LES.quiet && LES.checks.every(function (c, i) { return okAt(i); }); }
  /* what the program got wrong first, in words */
  function firstWrong() { for (var i = 0; i < LES.checks.length; i++) if (results && results[i] === false) return tok(LES.checks[i].no); return ''; }
  function overlay() {
    var ov = mk('div', 'ce-ov panel'); var o = function (list, key) { return list.map(function (v) { return '<button type="button" data-k="' + key + '" data-v="' + v[0] + '" class="' + (String(design[key]) === String(v[0]) ? 'on' : '') + '">' + v[1] + '</button>'; }).join(''); };
    ov.innerHTML = '<h2>Design your game</h2><div class="row"><span>Theme</span>' + o([['space', 'Space'], ['sea', 'Sea'], ['football', 'Football']], 'theme') + '</div><div class="row"><span>Win at</span>' + o([[5, '5'], [10, '10'], [15, '15']], 'win') + '</div><div class="row"><span>Lives</span>' + o([[1, '1'], [3, '3'], [5, '5']], 'lives') + '</div><div class="row"><span>Star speed</span>' + o([[5, 'Slow'], [8, 'Medium'], [12, 'Fast']], 'speed') + '</div><button class="done" type="button">Done</button>';
    [].forEach.call(ov.querySelectorAll('.row button'), function (b) { b.addEventListener('click', function () { var k = b.getAttribute('data-k'); design[k] = k === 'theme' ? b.getAttribute('data-v') : +b.getAttribute('data-v'); [].forEach.call(b.parentNode.querySelectorAll('button'), function (x) { x.classList.toggle('on', x === b); }); }); });
    $('.done', ov).addEventListener('click', function () { K.save(K.pk + K.unit + ':design', design); K.save(K.pk + K.unit + ':designdone', 1); location.reload(); });
    (window.innerHeight > window.innerWidth ? K.root : $('.ce-right', K.root)).appendChild(ov);
  }
  function askOverlay() {
    var ov = mk('div', 'ce-ov panel'), h = '<h2>Questions</h2>';
    LES.ask.forEach(function (q, i) { h += '<div class="ask"><b>' + q.q + '</b><div data-q="' + i + '">' + q.opts.map(function (t, j) { return '<button type="button" data-j="' + j + '">' + t + '</button>'; }).join('') + '</div></div>'; });
    ov.innerHTML = h + '<button class="done" type="button">Close</button>';
    [].forEach.call(ov.querySelectorAll('.ask div'), function (d) { var i = +d.getAttribute('data-q');
      var paint = function () { if (asked[i] === undefined) return; [].forEach.call(d.children, function (x, jj) { x.className = jj === asked[i] ? (asked[i] === LES.ask[i].ok ? 'ok' : 'no') : ''; }); };
      [].forEach.call(d.children, function (b, j) { b.addEventListener('click', function () { asked[i] = j; K.save(K.pk + K.unit + ':ask' + K.lessonNo, asked); paint(); refreshChecks(); if (results) note(); }); }); paint(); });
    $('.done', ov).addEventListener('click', function () { ov.remove(); if (allDone()) party(); });
    (window.innerHeight > window.innerWidth ? K.root : $('.ce-right', K.root)).appendChild(ov);
  }
  function brief() {
    var h = '<h2>' + (LES.task || LES.title) + (LES.design ? '<button type="button" class="chg">Change design</button>' : '') + '</h2>';
    if (LES.checks && !LES.quiet) { h += '<ul class="ce-checks' + (LES.checks.length > 3 ? ' many' : '') + '">'; LES.checks.forEach(function (c) { h += '<li' + (c.manual ? ' class="tap"' : '') + '><span class="bx">&#10003;</span><span>' + (LES.design && c.v === undefined && c.test === 'fallsAt' ? 'Stars fall at speed ' + design.speed : tok(c.label)) + '</span></li>'; }); h += '</ul>'; }
    if (LES.ask) h += '<button type="button" class="qbtn">Answer the questions</button>';
    K.elBrief.innerHTML = h;
    var chg = $('.chg', K.elBrief); if (chg) chg.addEventListener('click', overlay);
    if (LES.design && !K.load(K.pk + K.unit + ':designdone')) overlay();
    var qb = $('.qbtn', K.elBrief); if (qb) qb.addEventListener('click', askOverlay);
    [].forEach.call(K.elBrief.querySelectorAll('.ce-checks li'), function (li, i) { if (LES.checks && LES.checks[i].manual) { li.style.cursor = 'pointer'; li.addEventListener('click', function () { manual[i] = !manual[i]; K.save(K.pk + K.unit + ':man' + K.lessonNo, manual); refreshChecks(); if (results) note(); if (allDone()) party(); }); } });
  }

  /* ---------- interpreter ---------- */
  function say(s, text, secs) { s.bub.textContent = text; s.bub.style.display = 'block'; return wait(secs * 1000).then(function () { if (K.token !== s._t) { return; } s.bub.style.display = 'none'; }); }
  function touching(a, b) { var ra = (a.size || 60) * .35, rb = (b.size || 60) * .35, dx = a.x - b.x, dy = a.y - b.y; return Math.sqrt(dx * dx + dy * dy) < ra + rb; }
  function clamp(s) { s.x = Math.max(-W / 2 + 10, Math.min(W / 2 - 10, s.x)); s.y = Math.max(-H / 2 + 10, Math.min(H / 2 - 10, s.y)); }
  async function exec(b, s, my) {
    var t = b.type;
    switch (t) {
      case 's_move': var r = (s.dir - 0) * Math.PI / 180, n = +b.getFieldValue('N'); s.x += Math.sin(r) * n; s.y += Math.cos(r) * n; clamp(s); paint(s); await wait(160); break;
      case 's_turn': s.dir += +b.getFieldValue('N'); paint(s); await wait(160); break;
      case 's_goto': s.x = +b.getFieldValue('X'); s.y = +b.getFieldValue('Y'); clamp(s); paint(s); await wait(160); break;
      case 's_chx': s.x += +b.getFieldValue('N'); clamp(s); paint(s); await wait(120); break;
      case 's_chy': s.y += +b.getFieldValue('N'); clamp(s); paint(s); await wait(120); break;
      case 's_top': s.x = Math.round((Math.random() - .5) * (W - 100)); s.y = H / 2 - 20; paint(s); await wait(60); break;
      case 's_edge': if (s.y <= -H / 2 + 24) await run(b.getInputTargetBlock('DO'), s, my); break;
      case 's_rand': s.x = Math.round((Math.random() - .5) * (W - 80)); s.y = Math.round((Math.random() - .5) * (H - 80)); paint(s); await wait(160); break;
      case 's_say': s._t = my; await say(s, b.getFieldValue('T'), +b.getFieldValue('S')); break;
      case 's_costume': s.costume++; paint(s); await wait(250); break;
      case 's_backdrop': backdrop++; paintBackdrop(); await wait(250); break;
      case 's_wait': await wait(+b.getFieldValue('S') * 1000); break;
      case 's_set': vars[b.getFieldValue('V')] = +b.getFieldValue('N'); paintVars(b.getFieldValue('V')); echo('set ' + b.getFieldValue('V') + ' to ' + b.getFieldValue('N')); await wait(60); break;
      case 's_change': vars[b.getFieldValue('V')] = (vars[b.getFieldValue('V')] || 0) + +b.getFieldValue('N'); paintVars(b.getFieldValue('V'), +b.getFieldValue('N')); echo('change ' + b.getFieldValue('V') + ' by ' + b.getFieldValue('N')); await wait(60); break;
      case 's_repeat': var cnt = +b.getFieldValue('N'); for (var i = 0; i < cnt; i++) { if (my !== K.token) return; await run(b.getInputTargetBlock('DO'), s, my); } break;
      case 's_forever': while (my === K.token) { await run(b.getInputTargetBlock('DO'), s, my); await wait(40); } break;
      case 's_ifvar': var vv = vars[b.getFieldValue('V')] || 0, nn = +b.getFieldValue('N'), op = b.getFieldValue('OP'); if (op === '<' ? vv < nn : op === '>' ? vv > nn : vv === nn) await run(b.getInputTargetBlock('DO'), s, my); break;
      case 's_end': K.nextToken(); running = false; endRun(b.getFieldValue('R') === 'win'); break;
      case 's_if': var o = sprites[b.getFieldValue('T')]; if (o && touching(s, o)) await run(b.getInputTargetBlock('DO'), s, my); break;
    }
  }
  function glow(b, s, on) { if (LES.keys || LES.taps || s.id !== cur) return; var o = K.ws.getBlockById(b.id), r = o && o.getSvgRoot(); if (r) r.classList.toggle('runs', on); }
  async function run(first, s, my) { var b = first; while (b && my === K.token) { glow(b, s, true); await exec(b, s, my); glow(b, s, false); b = b.getNextBlock(); } }
  function unglow() { [].forEach.call(K.root.querySelectorAll('.runs'), function (e) { e.classList.remove('runs'); }); }
  /* a game is played on the whole screen. Afterwards it says how it went, then the code comes back with the list filled in */
  function playing(on) { K.root.classList.toggle('playing', on); setTimeout(fitStage, 30); }
  function card(title, text, buttons, kind) {
    shutCard(); var e = mk('div', 'stg-card ' + (kind || ''), '<div><b>' + title + '</b>' + (text ? '<p>' + text + '</p>' : '') + '<div class="cb"></div></div>');
    buttons.forEach(function (q) { var b = mk('button', q[2] || '', q[0]); b.type = 'button'; b.addEventListener('click', function () { shutCard(); if (q[1]) q[1](); }); $('.cb', e).appendChild(b); }); $('.stg', K.elStage).appendChild(e);
  }
  function shutCard() { var e = $('.stg-card', K.elStage); if (e) e.remove(); }
  function back() { playing(false); refreshChecks(); feedback(); }
  function feedback() { if (LES.quiet) { K.say('Test it after every script. Does each tap do what you planned?'); return; } var w = firstWrong(); if (allDone()) party(); else K.say(w || (LES.checks.some(function (c) { return c.manual || c.asked; }) ? 'Your program works. Finish the list.' : 'Your program works.'), w ? 'bad' : 'good'); }
  function endRun(won) { K.btnGo.disabled = false; if (won) window.CE_BURST($('.stg', K.elStage)); card(won ? 'You win!' : 'Game over', '', [['Play again', go, 'main'], ['Back to my code', back]], won ? 'win' : ''); }
  var partied = '';
  function party() { var k = JSON.stringify(saved); K.say(LES.keys ? 'Everything on the list works.' : 'You’ve done everything on the list.', 'good'); if (partied === k) return; partied = k; window.CE_BURST($('.stg', K.elStage)); [].forEach.call(K.elBrief.querySelectorAll('.ce-checks li'), function (e, i) { e.style.animationDelay = i * 120 + 'ms'; e.classList.add('pop'); }); }

  async function go() {
    if (running) return; shutCard(); closeTip(); judge(); resetState(); running = true; K.btnGo.disabled = true; var my = K.nextToken();
    var starts = [], any = false;
    var holder = new Blockly.Workspace(); var runs = [];
    Object.keys(saved).forEach(function (id) {
      holder.clear(); Blockly.serialization.workspaces.load(saved[id], holder);
      holder.getTopBlocks(true).forEach(function (t) { if (t.type === 's_flag') { any = true; runs.push(run(t.getNextBlock(), sprites[id], my)); } });
      // keep blocks alive: blocks are read during run, so keep this holder (one per sprite)
      sprites[id]._holder = holder; holder = new Blockly.Workspace();
    });
    if (!any) { running = false; K.btnGo.disabled = false; K.say('Nothing ran. Start with the yellow flag block.', 'bad'); refreshChecks(); return; }
    keyHats = {}; order.forEach(function (id) { var h = sprites[id]._holder; if (h) h.getTopBlocks(true).forEach(function (t) { if (t.type === 's_key') { (keyHats[t.getFieldValue('K')] = keyHats[t.getFieldValue('K')] || []).push([t, id]); } }); });
    tapHats = {}; order.forEach(function (id) { var h = sprites[id]._holder; tapHats[id] = h ? h.getTopBlocks(true).filter(function (t) { return t.type === 's_tap'; }) : []; });
    K.say(LES.keys ? 'Hold the arrows to move.' : 'Watch the stage.'); if (LES.taps || LES.keys && hasForever()) playing(true); buildPad();
    await Promise.all(runs.map(function (p) { return p.catch(function () {}); }));
    unglow(); if (my !== K.token) { refreshChecks(); return; }
    if (!hasForever() && !LES.taps) { running = false; K.btnGo.disabled = false; refreshChecks(); feedback(); }
  }
  var keyHats = {};
  function hasForever() { return Object.keys(sprites).some(function (id) { var h = sprites[id]._holder; return h && h.getAllBlocks(false).some(function (b) { return b.type === 's_forever'; }); }); }
  var tapHats = {}, busyTap = {};
  function tapped(id) { if (!running || busyTap[id]) return; var my = K.token; busyTap[id] = true; var e = sprites[id].img; e.classList.remove('hitme'); void e.offsetWidth; e.classList.add('hitme'); Promise.all((tapHats[id] || []).map(function (t) { return run(t.getNextBlock(), sprites[id], my); })).catch(function () {}).then(function () { busyTap[id] = false; }); }
  function press(k) {
    if (!running) return; var my = K.token; (keyHats[k] || []).forEach(function (p) { run(p[0].getNextBlock(), sprites[p[1]], my).catch(function () {}); });
  }
  function stop() { K.nextToken(); running = false; K.btnGo.disabled = false; order.forEach(function (id) { sprites[id].bub.style.display = 'none'; }); unglow(); shutCard(); var was = K.root.classList.contains('playing'); playing(false); refreshChecks(); if (was) feedback(); else K.say('Stopped.'); }
  function reset() { stop(); resetState(); K.say('Everything is back at the start.'); }

  /* the arrows sit either side of the game, and moving goes on for as long as a finger is down */
  var ARW = { left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', up: 'M5 15l7-7 7 7', down: 'M5 9l7 7 7-7' };
  function buildPad() {
    [].forEach.call(K.root.querySelectorAll('.ce-arw'), function (e) { e.remove(); }); if (!LES.keys) return;
    ['left', 'right', 'up', 'down'].forEach(function (k) {
      if (!keyHats[k]) return; var b = mk('button', 'ce-arw ' + k, '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="' + ARW[k] + '"/></svg>'), t = 0; b.type = 'button'; b.title = k;
      function off() { clearInterval(t); t = 0; b.classList.remove('dn'); }
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); off(); b.classList.add('dn'); press(k); t = setInterval(function () { press(k); }, 130); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { b.addEventListener(n, off); }); K.elStage.appendChild(b);
    });
  }
  window.addEventListener('keydown', function (e) { var k = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key]; if (k && running && LES.keys) { e.preventDefault(); press(k); } });

  /* ---------- tapping a block adds it ----------
     It goes under the block that's picked, or inside it if that one is empty and has room inside. With nothing picked it goes at the end. */
  var picked = null;
  function door(b) { var i = b.getInput('DO'); return i && i.connection; }
  function tail(b) { while (b.getNextBlock()) b = b.getNextBlock(); return b; }
  function addBlock(type) {
    if (running) return; var ws = K.ws, b = ws.newBlock(type), pick = picked && ws.getBlockById(picked), at; b.initSvg(); b.render();
    if (!b.previousConnection) { var low = 24; ws.getTopBlocks(false).forEach(function (t) { if (t !== b) low = Math.max(low, t.getBoundingRectangle().bottom + 28); }); b.moveBy(24, low); }
    else {
      at = pick; if (!at) { at = ws.getTopBlocks(true).filter(function (t) { return t !== b && !t.previousConnection; })[0]; if (at) { at = tail(at); if (!at.nextConnection) { b.dispose(); K.say('Tap the block it should go under, then tap the new one.'); return; } } }
      if (at) {
        if (door(at) && !at.getInputTargetBlock('DO')) door(at).connect(b.previousConnection);
        else if (!at.nextConnection) { b.dispose(); K.say('Nothing can go under that block. Tap a different one.'); return; }
        else at.nextConnection.connect(b.previousConnection);
      } else b.moveBy(24, 24);
    }
    picked = b.id; Blockly.common.setSelected(b); try { ws.centerOnBlock && !inView(b) && ws.centerOnBlock(b.id, true); } catch (e) {}
  }
  function inView(b) { var r = b.getSvgRoot().getBoundingClientRect(), w = $('#ce-ws').getBoundingClientRect(); return r.bottom < w.bottom && r.top > w.top; }

  /* in lesson 4 a variable has to be made before there are any blocks for it. Names come from a list, so nobody types one */
  function makeVar() {
    var ov = mk('div', 'ce-ov panel ce-ready', '<h2>Make a variable</h2><p>What will it store?</p><div class="row">' + LES.make.map(function (v) { return '<button type="button" data-v="' + v + '"' + (LES.vars.indexOf(v) > -1 ? ' disabled' : '') + '>' + v + '</button>'; }).join('') + '</div><div class="row"><button type="button" class="keep">Cancel</button></div>');
    ov.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.v) { LES.vars.push(b.dataset.v); K.save(K.pk + K.unit + ':vars' + K.lessonNo, LES.vars); K.ws.updateToolbox(toolbox()); K.say('You’ve made ' + b.dataset.v + '. Now it needs a starting value.'); } ov.remove(); });
    (window.innerHeight > window.innerWidth ? K.root : $('.ce-right', K.root)).appendChild(ov);
  }

  /* ---------- this iPad might not have their last game on it ---------- */
  function closeTip() { var e = $('.ce-ready', K.root); if (e) e.remove(); }
  function offerReady() {
    if (!LES.ready || passes(LES.ready.need, saved)) return; closeTip();
    var ov = mk('div', 'ce-ov panel ce-ready', '<h2>Choose a game to start with</h2><p>The game on this iPad isn’t finished. You can use ' + LES.ready.say + ', or carry on with the one that’s here.</p><div class="row"><button type="button" class="done">Use the finished one</button><button type="button" class="keep">Keep this one</button></div>');
    $('.done', ov).addEventListener('click', function () { var on = cur; saved.star = toSer(LES.ready.star); K.save(K.pk + K.unit + ':' + carryKey(), saved); if (on === 'star') { K.ws.clear(); loadCur(); } else { K.ws.clear(); cur = 'star'; loadCur(); drawTabs(); } closeTip(); });
    $('.keep', ov).addEventListener('click', closeTip); (window.innerHeight > window.innerWidth ? K.root : $('.ce-right', K.root)).appendChild(ov);
  }

  K.setApi({
    fit: fitStage,
    start: function () {
      if (LES.make) LES = Object.assign({}, LES, { vars: (K.load(K.pk + K.unit + ':vars' + K.lessonNo) || []).filter(function (v) { return LES.make.indexOf(v) > -1; }) });
      defineBlocks();
      var TH = design && LES.themes && LES.themes[design.theme];
      if (TH) { LES = Object.assign({}, LES, { backdrops: [TH.backdrop] }); }
      (LES.sprites || []).forEach(function (d) { var id = d.id; if (TH && TH.art[id]) d = Object.assign({}, d, { art: TH.art[id] }); sprites[id] = { id: id, name: d.name, art: d.art, size: d.size || 60, init: { x: d.x || 0, y: d.y || 0, dir: d.dir || 0 }, prefill: d.prefill }; order.push(id); });
      cur = LES.open || order[0];
      var sv = K.load(K.pk + K.unit + ':' + carryKey()); if (sv) saved = sv;
      if (LES.themes) design = K.load(K.pk + K.unit + ':design') || { theme: 'space', win: 5, lives: 3, speed: 8 };
      order.forEach(function (id) { if (!saved[id] && sprites[id].prefill) saved[id] = toSer(sprites[id].prefill); });
      K.inject(toolbox()); if (LES.make) K.ws.registerButtonCallback('MAKEVAR', makeVar); buildStage(); resetState(); manual = K.load(K.pk + K.unit + ':man' + K.lessonNo) || {}; asked = K.load(K.pk + K.unit + ':ask' + K.lessonNo) || {}; brief(); drawTabs();
      hush(); loadCur();
      K.ws.addChangeListener(function (e) { if (e.isUiEvent || quiet) return; results = null; saveCur(); refreshChecks(); });
      K.tapFlyout(addBlock); K.ws.addChangeListener(function (e) { if (e.type === 'click') picked = e.targetType === 'workspace' ? null : e.blockId || picked; else if (e.type === 'selected' && e.newElementId && K.ws.getBlockById(e.newElementId)) picked = e.newElementId; }); offerReady();
      K.btnGo.innerHTML = 'Green flag';
      K.btnGo.addEventListener('click', go); K.btnStop.addEventListener('click', stop); K.btnReset.addEventListener('click', reset);
      K.say(LES.hint);
    }
  });
})();
