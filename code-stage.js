/* Stage mode (Years 3/4 and 5/6): sprites, backdrops, variables. Loaded after code-engine.js and code-art.js */
(function () {
  if (window.CE_CORE.CFG.mode !== 'stage') return;
  var K = window.CE_CORE, $ = K.$, mk = K.mk, wait = K.wait, CFG = K.CFG, LES = K.LES, ART = window.CE_ART;
  var W = 480, H = 360;
  var FLAGIMG = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M6 21V4" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M6 5c4-2 7 2 12 0v9c-5 2-8-2-12 0z" fill="#3fe0a0" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>');
  var C = { event: '#e0a800', motion: '#3b82f6', looks: '#9b6bff', ctrl: '#e07b1a', vars: '#e0482f', sense: '#17a2b8' };
  var sprites = {}, order = [], cur, vars = {}, backdrop = 0, running = false, hasRun = false, stageEl, bdEl, varEl, saved = {};
  var spriteNames = [];

  function names() { return order.map(function (id) { return [sprites[id].name, id]; }); }
  function defineBlocks() {
    var varOpts = (LES.vars || []).map(function (v) { return [v, v]; }); if (!varOpts.length) varOpts = [['score', 'score']];
    var D = [
      { type: 's_flag', message0: 'when %1 clicked', args0: [{ type: 'field_image', src: FLAGIMG, width: 24, height: 24 }], nextStatement: null, colour: C.event },
      { type: 's_key', message0: 'when %1 key pressed', args0: [{ type: 'field_dropdown', name: 'K', options: [['left arrow', 'left'], ['right arrow', 'right'], ['up arrow', 'up'], ['down arrow', 'down'], ['space', 'space']] }], nextStatement: null, colour: C.event },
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
      { type: 's_top', message0: 'go to the top at a random place', previousStatement: null, nextStatement: null, colour: C.motion },
      { type: 's_edge', message0: 'if at the bottom then', message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], previousStatement: null, nextStatement: null, colour: C.sense },
      { type: 's_ifvar', message0: 'if %1 %2 %3 then', args0: [{ type: 'field_dropdown', name: 'V', options: varOpts }, { type: 'field_dropdown', name: 'OP', options: [['is less than', '<'], ['is', '='], ['is more than', '>']] }, { type: 'field_number', name: 'N', value: 0 }], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], previousStatement: null, nextStatement: null, colour: C.vars },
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
    varEl = mk('div', 'stg-vars'); wrap.appendChild(varEl);
    K.elStage.appendChild(wrap);
    order.forEach(function (id) { var s = sprites[id]; s.el = mk('div', 'stg-sp'); s.img = mk('div', 'stg-img', ART.sprites[s.art][0]); s.bub = mk('div', 'stg-bub'); s.el.appendChild(s.img); s.el.appendChild(s.bub); stageEl.appendChild(s.el); });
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
  function paintVars() {
    varEl.innerHTML = ''; (LES.vars || []).forEach(function (v) { if (vars[v] === undefined) return; varEl.appendChild(mk('div', 'stg-v', v + ' <b>' + vars[v] + '</b>')); });
  }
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
    var c = []; (LES.blocks || []).forEach(function (t) { c.push({ kind: 'block', type: t }); }); return { kind: 'flyoutToolbox', contents: c };
  }
  function allSpritesJson() { saveCur(); return saved; }
  function saveCur() { saved[cur] = Blockly.serialization.workspaces.save(K.ws); K.save(K.pk + K.unit + ':' + carryKey(), saved); }
  function switchTo(id) {
    if (id === cur) return; saveCur(); cur = id; K.ws.clear(); loadCur(); drawTabs();
  }
  function loadCur() { if (saved[cur]) Blockly.serialization.workspaces.load(saved[cur], K.ws); else if (sprites[cur].prefill) Blockly.serialization.workspaces.load(toSer(sprites[cur].prefill), K.ws); K.ws.scroll(0, 0); refreshChecks(); }
  function drawTabs() {
    K.elTabs.innerHTML = ''; if (order.length < 2) return;
    order.forEach(function (id) { var b = mk('button', id === cur ? 'on' : '', sprites[id].name); b.addEventListener('click', function () { if (!running) switchTo(id); }); K.elTabs.appendChild(b); });
  }

  /* ---------- checks ---------- */
  var manual = {}, asked = {};
  var HATS = ['s_flag', 's_key'];
  function hatBlocks() {
    saveCur(); var out = [];
    function walk(b) { while (b) { out.push(b); if (b.inputs) Object.keys(b.inputs).forEach(function (k) { walk(b.inputs[k].block); }); b = b.next && b.next.block; } }
    Object.keys(saved).forEach(function (id) { ((saved[id].blocks || {}).blocks || []).forEach(function (t) { if (HATS.indexOf(t.type) >= 0) walk(t); }); });
    return out;
  }
  function countTypes(types) { return hatBlocks().filter(function (b) { return types.indexOf(b.type) >= 0; }).length; }
  function tok(v) { if (v === '$win') return design.win; if (v === '$lives') return design.lives; if (v === '$speed') return -design.speed; return v; }
  function matchOk(m) { return hatBlocks().some(function (b) { return b.type === m.type && Object.keys(m.fields).every(function (k) { return String((b.fields || {})[k]) === String(tok(m.fields[k])); }); }); }
  function orderOk(seq) {
    saveCur(); var ok = false;
    function flat(b, out) { while (b) { out.push(b.type); if (b.inputs && b.inputs.DO) flat(b.inputs.DO.block, out); b = b.next && b.next.block; } return out; }
    Object.keys(saved).forEach(function (id) { ((saved[id].blocks || {}).blocks || []).forEach(function (t) { if (HATS.indexOf(t.type) < 0) return; var f = flat(t, []), a = f.indexOf(seq[0]), z = f.lastIndexOf(seq[1]); if (a >= 0 && z > a) ok = true; }); });
    return ok;
  }
  function askOk() { return (LES.ask || []).every(function (q, i) { return asked[i] === q.ok; }); }
  function refreshChecks() {
    if (!LES.checks) return; var ul = $('.ce-checks', K.elBrief); if (!ul) return;
    [].forEach.call(ul.children, function (li, i) {
      var c = LES.checks[i], ok = c.manual ? !!manual[i] : c.ran ? hasRun : c.asked ? askOk() : c.match ? matchOk(c.match) : c.order ? orderOk(c.order) : countTypes(c.any) >= (c.n || 1); li.classList.toggle('ok', ok);
    });
  }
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
      [].forEach.call(d.children, function (b, j) { b.addEventListener('click', function () { asked[i] = j; K.save(K.pk + K.unit + ':ask' + K.lessonNo, asked); paint(); refreshChecks(); }); }); paint(); });
    $('.done', ov).addEventListener('click', function () { ov.remove(); });
    (window.innerHeight > window.innerWidth ? K.root : $('.ce-right', K.root)).appendChild(ov);
  }
  function brief() {
    var h = '<h2>' + (LES.task || LES.title) + '</h2><p class="bp">' + LES.brief + '</p>';
    if (LES.design) h += '<p class="dsum">Your design: ' + design.theme + ', win at ' + design.win + ', ' + design.lives + ' lives, star speed ' + ({ 5: 'slow', 8: 'medium', 12: 'fast' }[design.speed] || 'medium') + '. <button type="button" class="chg">Change</button></p>';
    if (LES.checks) { h += '<ul class="ce-checks' + (LES.checks.length > 3 ? ' many' : '') + '">'; LES.checks.forEach(function (c) { h += '<li><span class="bx">&#10003;</span>' + c.label + '</li>'; }); h += '</ul>'; }
    if (LES.ask) h += '<button type="button" class="qbtn">Answer the questions</button>';
    K.elBrief.innerHTML = h;
    var chg = $('.chg', K.elBrief); if (chg) chg.addEventListener('click', overlay);
    if (LES.design && !K.load(K.pk + K.unit + ':designdone')) overlay();
    var qb = $('.qbtn', K.elBrief); if (qb) qb.addEventListener('click', askOverlay);
    var bp = $('.bp', K.elBrief); if (bp) bp.addEventListener('click', function () { K.elBrief.classList.toggle('open'); });
    [].forEach.call(K.elBrief.querySelectorAll('.ce-checks li'), function (li, i) { if (LES.checks && LES.checks[i].manual) { li.style.cursor = 'pointer'; li.addEventListener('click', function () { manual[i] = !manual[i]; K.save(K.pk + K.unit + ':man' + K.lessonNo, manual); refreshChecks(); }); } });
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
      case 's_set': vars[b.getFieldValue('V')] = +b.getFieldValue('N'); paintVars(); await wait(60); break;
      case 's_change': vars[b.getFieldValue('V')] = (vars[b.getFieldValue('V')] || 0) + +b.getFieldValue('N'); paintVars(); await wait(60); break;
      case 's_repeat': var cnt = +b.getFieldValue('N'); for (var i = 0; i < cnt; i++) { if (my !== K.token) return; await run(b.getInputTargetBlock('DO'), s, my); } break;
      case 's_forever': while (my === K.token) { await run(b.getInputTargetBlock('DO'), s, my); await wait(40); } break;
      case 's_ifvar': var vv = vars[b.getFieldValue('V')] || 0, nn = +b.getFieldValue('N'), op = b.getFieldValue('OP'); if (op === '<' ? vv < nn : op === '>' ? vv > nn : vv === nn) await run(b.getInputTargetBlock('DO'), s, my); break;
      case 's_end': K.nextToken(); running = false; endRun(b.getFieldValue('R') === 'win'); break;
      case 's_if': var o = sprites[b.getFieldValue('T')]; if (o && touching(s, o)) await run(b.getInputTargetBlock('DO'), s, my); break;
    }
  }
  async function run(first, s, my) { var b = first; while (b && my === K.token) { await exec(b, s, my); b = b.getNextBlock(); } }
  function endRun(won) { K.btnGo.disabled = false; K.say(won ? 'You won.' : 'Game over.', won ? 'good' : 'bad'); }

  async function go() {
    if (running) return; saveCur(); resetState(); running = true; hasRun = true; K.btnGo.disabled = true; var my = K.nextToken();
    var starts = [], any = false;
    var holder = new Blockly.Workspace(); var runs = [];
    Object.keys(saved).forEach(function (id) {
      holder.clear(); Blockly.serialization.workspaces.load(saved[id], holder);
      holder.getTopBlocks(true).forEach(function (t) { if (t.type === 's_flag') { any = true; runs.push(run(t.getNextBlock(), sprites[id], my)); } });
      // keep blocks alive: blocks are read during run, so keep this holder (one per sprite)
      sprites[id]._holder = holder; holder = new Blockly.Workspace();
    });
    if (!any) { running = false; K.btnGo.disabled = false; K.say('Nothing ran. Add a green flag block to start a program.', 'bad'); refreshChecks(); return; }
    K.say('Running.');
    // collect key hats
    keyHats = {}; order.forEach(function (id) { var h = sprites[id]._holder; if (h) h.getTopBlocks(true).forEach(function (t) { if (t.type === 's_key') { (keyHats[t.getFieldValue('K')] = keyHats[t.getFieldValue('K')] || []).push([t, id]); } }); });
    await Promise.all(runs.map(function (p) { return p.catch(function () {}); }));
    if (my !== K.token) { refreshChecks(); return; }
    if (!hasForever()) { running = false; K.btnGo.disabled = false; K.say(LES.vars ? 'The program finished.' : 'The program finished. Check the list on the left.', 'good'); }
    refreshChecks();
  }
  var keyHats = {};
  function hasForever() { return Object.keys(sprites).some(function (id) { var h = sprites[id]._holder; return h && h.getAllBlocks(false).some(function (b) { return b.type === 's_forever'; }); }); }
  function press(k) {
    if (!running) return; var my = K.token; (keyHats[k] || []).forEach(function (p) { run(p[0].getNextBlock(), sprites[p[1]], my).catch(function () {}); });
  }
  function stop() { K.nextToken(); running = false; K.btnGo.disabled = false; order.forEach(function (id) { sprites[id].bub.style.display = 'none'; }); K.say('Stopped.'); }
  function reset() { stop(); resetState(); K.say('Everything is back at the start.'); }

  function buildPad() {
    if (!LES.keys) return; K.elTap.hidden = false; K.elTap.innerHTML = '';
    var map = [['left', 'Left'], ['up', 'Up'], ['down', 'Down'], ['right', 'Right']];
    map.forEach(function (m) { var b = mk('button', '', m[1]); b.style.background = '#3b82f6'; b.addEventListener('click', function () { press(m[0]); }); K.elTap.appendChild(b); });
    window.addEventListener('keydown', function (e) { var k = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', ' ': 'space' }[e.key]; if (k) { e.preventDefault(); press(k); } });
  }

  K.setApi({
    fit: fitStage,
    start: function () {
      defineBlocks();
      var TH = design && LES.themes && LES.themes[design.theme];
      if (TH) { LES = Object.assign({}, LES, { backdrops: [TH.backdrop] }); }
      (LES.sprites || []).forEach(function (d) { var id = d.id; if (TH && TH.art[id]) d = Object.assign({}, d, { art: TH.art[id] }); sprites[id] = { id: id, name: d.name, art: d.art, size: d.size || 60, init: { x: d.x || 0, y: d.y || 0, dir: d.dir || 0 }, prefill: d.prefill }; order.push(id); });
      cur = order[0];
      var sv = K.load(K.pk + K.unit + ':' + carryKey()); if (sv) saved = sv;
      if (LES.themes) design = K.load(K.pk + K.unit + ':design') || { theme: 'space', win: 5, lives: 3, speed: 8 };
      order.forEach(function (id) { if (!saved[id] && sprites[id].prefill) saved[id] = toSer(sprites[id].prefill); });
      K.inject(toolbox()); buildStage(); resetState(); manual = K.load(K.pk + K.unit + ':man' + K.lessonNo) || {}; asked = K.load(K.pk + K.unit + ':ask' + K.lessonNo) || {}; brief(); drawTabs(); buildPad();
      K.ws.addChangeListener(function (e) { if (e.isUiEvent) return; refreshChecks(); });
      loadCur();
      K.btnGo.innerHTML = 'Green flag';
      K.btnGo.addEventListener('click', go); K.btnStop.addEventListener('click', stop); K.btnReset.addEventListener('click', reset);
      K.say(LES.hint || 'Build your program, then press the green flag button.');
    }
  });
})();
