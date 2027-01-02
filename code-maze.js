/* Years 1/2 maze mode. Loaded after code-engine.js */
(function () {
  if (window.CE_CORE.CFG.mode !== 'maze') return;
  var K = window.CE_CORE, $ = K.$, mk = K.mk, wait = K.wait, CFG = K.CFG, LES = K.LES;
  var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  var COL = { m_f: '#1fb98a', m_b: '#f27d36', m_l: '#2f8bff', m_r: '#8460ee', m_rep: '#e0a800', m_start: '#12203a' };
  var NAME = { m_f: 'Forwards', m_b: 'Backwards', m_l: 'Turn left', m_r: 'Turn right' };
  var LETTER = { F: 'm_f', B: 'm_b', L: 'm_l', R: 'm_r' };
  var ARR = {
    m_f: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V5M5 11l7-7 7 7"/></svg>',
    m_b: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v15M5 13l7 7 7-7"/></svg>',
    m_l: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 6 6v4"/></svg>',
    m_r: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0-6 6v4"/></svg>'
  };
  var RPT = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg>', UNDO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5L3 10l5 5"/><path d="M3 10h11a6 6 0 0 1 0 12h-3"/></svg>';
  function uri(svg) { return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg); }
  var ROBOT = '<svg viewBox="0 0 124 124" width="100%" height="100%" aria-hidden="true"><defs><linearGradient id="rbm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfe0ff"/></linearGradient></defs><ellipse cx="62" cy="68" rx="46" ry="46" fill="rgba(40,70,140,.18)" filter="blur(6px)"/><rect x="17" y="30" width="12" height="66" rx="6" fill="#5b6d92"/><rect x="95" y="30" width="12" height="66" rx="6" fill="#5b6d92"/><rect x="24" y="22" width="76" height="86" rx="26" fill="url(#rbm)" stroke="#fff" stroke-width="3"/><rect x="24" y="22" width="76" height="86" rx="26" fill="none" stroke="#9db8ee" stroke-width="1.5"/><rect x="36" y="38" width="52" height="36" rx="14" fill="#14233f"/><circle cx="51" cy="56" r="6" fill="#5fe3ff"/><circle cx="73" cy="56" r="6" fill="#5fe3ff"/><path d="M62 4 L74 24 L50 24 Z" fill="#ff7a59" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><rect x="46" y="88" width="32" height="8" rx="4" fill="#9db8ee"/></svg>';
  var STAR = '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" fill="#ffc933" stroke="#e09b00" stroke-width="1.2" stroke-linejoin="round"/></svg>';

  var NEXT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>';
  var L, li = 0, pos, trail, ws, running = false, boardEl, botEl, done = load();
  function load() { return K.load(K.KEY + ':done') || {}; }

  function defineBlocks() {
    var defs = [{ type: 'm_start', message0: 'When Go is pressed', nextStatement: null, colour: COL.m_start }];
    ['m_f', 'm_b', 'm_l', 'm_r'].forEach(function (t) { defs.push({ type: t, message0: '%1 ' + NAME[t], args0: [{ type: 'field_image', src: uri(ARR[t]), width: 30, height: 30 }], previousStatement: null, nextStatement: null, colour: COL[t] }); });
    defs.push({ type: 'm_rep', message0: 'repeat %1 times', args0: [{ type: 'field_number', name: 'N', value: 2, min: 1, max: 9 }], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], previousStatement: null, nextStatement: null, colour: COL.m_rep });
    Blockly.common.defineBlocksWithJsonArray(defs);
    /* A small cross on every command block: tap it to remove that block, even from the middle of the list. */
    var XSVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    ['m_f', 'm_b', 'm_l', 'm_r', 'm_rep'].forEach(function (t) {
      var orig = Blockly.Blocks[t].init;
      Blockly.Blocks[t].init = function () {
        orig.call(this);
        if (this.workspace && this.workspace.isFlyout) return;
        var self = this;
        this.inputList[0].appendField(new Blockly.FieldImage(uri(XSVG), 24, 24, 'Remove this block', function () {
          if (running || designing) return; self.dispose(true); updateCount();
        }));
      };
    });
  }

  function totalBlocks() { var n = 0; ws.getAllBlocks(false).forEach(function (b) { if (b.type !== 'm_start') n++; }); return n; }
  function right() { [].forEach.call(K.root.querySelectorAll('.wrongb'), function (e) { e.classList.remove('wrongb'); }); }
  function updateCount() {
    if (!running) right();
    var c = $('.ce-count', K.root); if (!c) { c = mk('div', 'ce-count'); $('.ce-right', K.root).appendChild(c); }
    var n = totalBlocks(); c.textContent = L.max ? 'Blocks ' + n + ' of ' + L.max : 'Blocks ' + n;
    c.className = 'ce-count' + (L.max && n > L.max ? ' over' : '');
    K.btnGo.disabled = running || (L.max && n > L.max) || n === 0;
  }
  /* Every block is added with a tap. After Repeat, the next commands go inside it until the child taps Close repeat */
  var open = null;
  function lastIn(b) { while (b && b.getNextBlock()) b = b.getNextBlock(); return b; }
  function isOpen() { return open && !open.isDisposed() ? open : (open = null); }
  function addBlock(type) {
    var start = ws.getTopBlocks(true).filter(function (b) { return b.type === 'm_start'; })[0], rp = isOpen(), b = ws.newBlock(type); b.initSvg(); b.render();
    if (rp && type !== 'm_rep') { var i = rp.getInputTargetBlock('DO'); (i ? lastIn(i).nextConnection : rp.getInput('DO').connection).connect(b.previousConnection); }
    else { if (rp) { b.dispose(); return; } lastIn(start).nextConnection.connect(b.previousConnection); if (type === 'm_rep') open = b; }
    updateCount(); repBtn(); try { var r = b.getSvgRoot().getBoundingClientRect(), w = document.getElementById('ce-ws').getBoundingClientRect(); if (r.bottom > w.bottom - 10) ws.scroll(ws.scrollX, ws.scrollY - (r.bottom - w.bottom) - 60); } catch (e) {}
  }
  function repBtn() { var b = $('.rep', K.elTap), o = isOpen(); if (!b) return; b.innerHTML = RPT + (o ? 'Close' : 'Repeat'); b.classList.toggle('on', !!o); [].forEach.call(K.root.querySelectorAll('.opened'), function (e) { e.classList.remove('opened'); }); if (o) o.getSvgRoot().classList.add('opened'); }
  function buildTap() {
    K.elTap.hidden = false; K.elTap.innerHTML = '';
    (L.tools || 'FBLR').split('').forEach(function (k) {
      if (!LETTER[k]) return;
      var t = LETTER[k], b = mk('button', '', ARR[t] + NAME[t]); b.style.background = COL[t];
      b.addEventListener('click', function () { if (!running) addBlock(t); }); K.elTap.appendChild(b);
    });
    if ((L.tools || '').indexOf('P') >= 0) { var r = mk('button', 'rep', ''); r.style.background = COL.m_rep; r.addEventListener('click', function () { if (running) return; if (isOpen()) { if (!open.getInputTargetBlock('DO')) { K.say('Tap a command to put inside the repeat.'); return; } open = null; repBtn(); K.say('The repeat is closed. Tap its number to change it.'); } else { addBlock('m_rep'); K.say('Now tap the commands to repeat.'); } }); K.elTap.appendChild(r); }
    var u = mk('button', 'un', UNDO + 'Undo'); u.addEventListener('click', function () {
      if (running) return; var start = ws.getTopBlocks(true).filter(function (b) { return b.type === 'm_start'; })[0], o = isOpen(), i = o && o.getInputTargetBlock('DO'), last = i ? lastIn(i) : lastIn(start);
      if (last !== start) { if (last.type === 'm_rep' && !i) { var n = last.getInputTargetBlock('DO'); if (n && last !== o) { open = last; last = lastIn(n); } else open = null; } last.dispose(true); updateCount(); repBtn(); }
    }); K.elTap.appendChild(u); open = null; repBtn(); K.elTap.classList.toggle('lots', K.elTap.children.length > 4);
  }
  /* board */
  function drawBoard() {
    K.elStage.innerHTML = '';
    var cols = L.cols || 5, rows = L.rows || 5;
    boardEl = mk('div', 'mz'); boardEl.style.setProperty('--ar', cols / rows);
    var g = mk('div', 'mz-g'); g.style.gridTemplateColumns = 'repeat(' + cols + ',1fr)'; g.style.gridTemplateRows = 'repeat(' + rows + ',1fr)';
    var walls = {}; (L.walls || []).forEach(function (w) { walls[w[0] + ',' + w[1]] = 1; });
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) g.appendChild(mk('div', 'mz-c' + (walls[c + ',' + r] ? ' w' : '')));
    boardEl.appendChild(g);
    var s = mk('div', 'mz-star', STAR); place(s, L.goal[0], L.goal[1]); boardEl.appendChild(s);
    botEl = mk('div', 'mz-bot', ROBOT); boardEl.appendChild(botEl);
    K.elStage.appendChild(boardEl);
    fitBoard();
  }
  function place(e, c, r) { var cols = L.cols || 5, rows = L.rows || 5; e.style.left = (c * 100 / cols) + '%'; e.style.top = (r * 100 / rows) + '%'; e.style.width = (100 / cols) + '%'; e.style.height = (100 / rows) + '%'; }
  function fitBoard() {
    if (!boardEl) return; var cols = L.cols || 5, rows = L.rows || 5, w = K.elStage.clientWidth - 20, h = K.elStage.clientHeight - 20, ar = cols / rows;
    var bw = Math.min(w, h * ar); boardEl.style.width = bw + 'px'; boardEl.style.height = (bw / ar) + 'px';
  }
  function paintBot() { place(botEl, pos.c, pos.r); botEl.firstChild.style.transform = 'rotate(' + (pos.d * 90) + 'deg)'; }
  function resetBot() {
    pos = { c: L.start[0], r: L.start[1], d: L.start[2], a: L.start[2] * 90 }; paintBot(); K.unhl();
    [].forEach.call(boardEl.querySelectorAll('.mz-c.t'), function (e) { e.classList.remove('t'); }); botEl.classList.remove('won'); var w = boardEl.querySelector('.mz-win'), g = boardEl.querySelector('.mz-star'); if (w) w.remove(); if (g) g.classList.remove('hit');
  }
  function blocked(c, r) { var cols = L.cols || 5, rows = L.rows || 5; if (c < 0 || r < 0 || c >= cols || r >= rows) return true; return (L.walls || []).some(function (w) { return w[0] === c && w[1] === r; }); }
  async function step(b, my) {
    K.unhl(); K.hl(b); var t = b.type;
    if (t === 'm_f' || t === 'm_b') {
      var s = t === 'm_f' ? 1 : -1, nc = pos.c + DX[pos.d] * s, nr = pos.r + DY[pos.d] * s;
      if (blocked(nc, nr)) { botEl.classList.add('bump'); await wait(350); botEl.classList.remove('bump'); var rt = b.getSvgRoot(); if (rt) setTimeout(function () { rt.classList.add('wrongb'); }, 30); return 'bump'; }
      pos.c = nc; pos.r = nr; markTrail(); paintBot();
    } else if (t === 'm_l' || t === 'm_r') {
      pos.a += (t === 'm_r' ? 90 : -90); pos.d = ((pos.a % 360) + 360) % 360 / 90; botEl.firstChild.style.transform = 'rotate(' + pos.a + 'deg)';
    }
    await wait(520); return null;
  }
  var visited = {};
  function markTrail() { visited[pos.c + ',' + pos.r] = 1; var cols = L.cols || 5, idx = pos.r * cols + pos.c, cell = boardEl.querySelector('.mz-g').children[idx]; if (cell) cell.classList.add('t'); }
  async function runList(first, my) {
    var b = first;
    while (b) {
      if (my !== K.token) return 'stop';
      if (b.type === 'm_rep') { var n = +b.getFieldValue('N'), inner = b.getInputTargetBlock('DO'); for (var i = 0; i < n; i++) { var r = await runList(inner, my); if (r) return r; } }
      else { var res = await step(b, my); if (res) return res; }
      b = b.getNextBlock();
    }
    return null;
  }
  var predicting = false, pred = null, predDone = {}, pnote = '';
  function markPred() { var cols = L.cols || 5, g = boardEl.querySelector('.mz-g'); [].forEach.call(g.children, function (c) { c.classList.remove('pr'); }); if (pred) g.children[pred[1] * cols + pred[0]].classList.add('pr'); }
  function cellTap(idx) { if (!predicting) return; var cols = L.cols || 5; pred = [idx % cols, (idx / cols) | 0]; predicting = false; predDone[li] = 1; markPred(); go(); }
  async function go() {
    if (running || designing) return;
    if (L.predict && !predDone[li] && !predicting) { predicting = true; K.say('Tap the square where the robot will stop.'); [].forEach.call(boardEl.querySelectorAll('.mz-c'), function (c, i) { c.onclick = function () { cellTap(i); }; }); return; } running = true; K.btnGo.disabled = true; var my = K.nextToken(); right(); resetBot();
    var start = ws.getTopBlocks(true).filter(function (b) { return b.type === 'm_start'; })[0];
    await wait(250);
    visited = {}; visited[pos.c + ',' + pos.r] = 1;
    var res = await runList(start.getNextBlock(), my);
    if (my !== K.token) { running = false; updateCount(); return; }
    K.unhl(); running = false;
    var atGoal = pos.c === L.goal[0] && pos.r === L.goal[1];
    pnote = pred ? (pred[0] === pos.c && pred[1] === pos.r ? ' You predicted it.' : ' You predicted a different square.') : '';
    var needOk = !L.need || L.need.split('').every(function (k) { return ws.getAllBlocks(false).some(function (b) { return b.type === LETTER[k]; }); });
    if (res === 'bump') K.say('The robot bumped into something. Change the red one.', 'bad');
    else if (atGoal && needOk) win();
    else if (atGoal) K.say('The robot reached the star, but the plan needs ' + L.need.split('').map(function (k) { return NAME[LETTER[k]]; }).join(' and ') + ' too.', 'bad');
    else K.say('The robot stopped here.' + pnote + ' Check your commands.', 'bad');
    updateCount();
  }
  var sigs = {};
  function sig() { return ws.getTopBlocks(true).filter(function (b) { return b.type === 'm_start'; }).map(function (st) { return K.chainOf(st.getNextBlock()).map(function (b) { return b.type + (b.type === 'm_rep' ? b.getFieldValue('N') : ''); }).join(','); })[0]; }
  function win() {
    if (L.routes) { sigs[li] = sigs[li] || {}; var rs = Object.keys(visited).sort().join('|');
      if (sigs[li][rs]) { K.say('You’ve found that way already. Try different squares.', 'bad'); return; }
      sigs[li][rs] = totalBlocks(); var n = Object.keys(sigs[li]).length;
      if (n < L.routes) { K.say('That is route ' + n + '. Now find a different way.', 'good'); return; }
      if (L.compare) { var cs = Object.keys(sigs[li]).map(function (k) { return sigs[li][k]; });
        pnote = cs[0] === cs[1] ? ' Both routes used ' + cs[0] + ' blocks.' : ' Route 1 used ' + cs[0] + ' blocks. Route 2 used ' + cs[1] + ' blocks. Route ' + (cs[0] < cs[1] ? '1' : '2') + ' is shorter.'; } }
    done[li] = 1; K.save(K.KEY + ':done', done); refreshDots();
    var nx = !LES.designer && li < LES.levels.length - 1;
    botEl.classList.add('won'); var st = boardEl.querySelector('.mz-star'); if (st) st.classList.add('hit'); window.CE_BURST(boardEl); K.say('The robot reached the star.' + pnote, 'good');
    var at = li; setTimeout(function () {
      if (at !== li || running || !boardEl.isConnected || designing) return; var old = boardEl.querySelector('.mz-win'); if (old) old.remove();
      var c = mk('div', 'mz-win', (LES.designer ? '<b>It works!</b>' : nx ? '<button class="nx" type="button">Next level' + NEXT + '</button>' : '<b>You’ve done every level.</b>')); boardEl.appendChild(c);
      var b = $('.nx', c); if (b) b.addEventListener('click', function () { setLevel(li + 1); }); c.addEventListener('click', function (e) { if (e.target === c) c.remove(); });
    }, 1100);
  }
  function refreshDots() { /* level dots live in the brief */ var d = $('.dots', K.elBrief); if (!d) return; [].forEach.call(d.children, function (e, i) { e.className = (i === li ? 'on ' : '') + (done[i] ? 'done' : ''); }); }
  function brief2() { K.elBrief.innerHTML = '<h2>Design a level</h2><p>Tap Wall, Star or Robot, then tap a square.</p>'; K.say('Tap Play it when it’s ready.'); }
  function brief() {
    K.elBrief.innerHTML = '<h2>Level ' + (li + 1) + ' of ' + LES.levels.length + (L.t ? ': ' + L.t : '') + '</h2><p>' + L.s + '</p>';
  }
  /* level designer (lesson 6) */
  var dz = null, dmode = 'wall';
  function solvable(L2) {
    var cols = L2.cols || 5, rows = L2.rows || 5, walls = {}; L2.walls.forEach(function (w) { walls[w[0] + ',' + w[1]] = 1; });
    var q = [[L2.start[0], L2.start[1], L2.start[2]]], seen = {}; seen[q[0].join()] = 1;
    while (q.length) { var c = q.shift(); if (c[0] === L2.goal[0] && c[1] === L2.goal[1]) return true;
      [[c[0] + DX[c[2]], c[1] + DY[c[2]], c[2]], [c[0] - DX[c[2]], c[1] - DY[c[2]], c[2]], [c[0], c[1], (c[2] + 3) % 4], [c[0], c[1], (c[2] + 1) % 4]].forEach(function (n) {
        if (n[0] < 0 || n[1] < 0 || n[0] >= cols || n[1] >= rows || walls[n[0] + ',' + n[1]] || seen[n.join()]) return; seen[n.join()] = 1; q.push(n); }); }
    return false;
  }
  function designStart() {
    dz = K.load(K.KEY + ':level') || { cols: 5, rows: 5, walls: [], start: [0, 4, 0], goal: [4, 0], t: 'My level', s: 'Reach the star.', tools: 'FBLR', max: 20 };
    L = dz; K.elTap.hidden = false; K.elTap.innerHTML = ''; K.elTap.classList.remove('lots');
    [['wall', 'Wall'], ['star', 'Star'], ['robot', 'Robot'], ['clear', 'Clear']].forEach(function (m) {
      var b = mk('button', '', m[1]); b.style.background = m[0] === 'wall' ? '#5b6b8c' : m[0] === 'star' ? '#e0a800' : m[0] === 'robot' ? '#2f8bff' : '#d9502f'; b.setAttribute('data-m', m[0]);
      b.addEventListener('click', function () { if (m[0] === 'clear') { dz.walls = []; K.save(K.KEY + ':level', dz); drawBoard(); resetBot(); designTaps(); return; } dmode = m[0]; K.say('Tap a square to place the ' + m[1].toLowerCase() + '.'); });
      K.elTap.appendChild(b); });
    var d = mk('button', 'un', 'Play it'); d.addEventListener('click', function () {
      if (!solvable(dz)) { K.say('Nobody can reach the star yet. Move a wall or the star.', 'bad'); return; }
      K.save(K.KEY + ':level', dz); K.elTap.hidden = true; designing = false; boardEl.classList.remove('edit'); setLevel(0, true); K.say('Your level can be solved. Solve it, then pass the iPad to a friend.', 'good'); }); K.elTap.appendChild(d);
    drawBoard(); resetBot(); designTaps();
  }
  var designing = false;
  function designTaps() {
    boardEl.classList.add('edit'); var cols = L.cols, g = boardEl.querySelector('.mz-g');
    [].forEach.call(g.children, function (cell, idx) {
      cell.addEventListener('click', function () {
        var c = idx % cols, r = (idx / cols) | 0, isW = dz.walls.some(function (w) { return w[0] === c && w[1] === r; });
        if (dmode === 'wall') { if (dz.start[0] === c && dz.start[1] === r || dz.goal[0] === c && dz.goal[1] === r) return; dz.walls = isW ? dz.walls.filter(function (w) { return !(w[0] === c && w[1] === r); }) : dz.walls.concat([[c, r]]); }
        else if (dmode === 'star' && !isW) dz.goal = [c, r]; else if (dmode === 'robot' && !isW) dz.start = [c, r, 0];
        K.save(K.KEY + ':level', dz); drawBoard(); resetBot(); designTaps(); });
    });
  }
  var loading = true;
  function saveWs() { if (loading || designing || running) return; K.save(K.KEY + ':ws' + li, Blockly.serialization.workspaces.save(ws)); }
  function setLevel(i, own) {
    if (LES.designer && !own) { designing = true; li = 0; K.nextToken(); running = false; ws.clear(); var st = ws.newBlock('m_start'); st.initSvg(); st.render(); st.setDeletable(false); st.moveBy(24, 24); brief2(); designStart(); return; }
    if (LES.designer && own) { i = 0; LES.levels[0] = Object.assign({}, dz, { t: 'Your level', s: 'Solve the level you made.' }); }
    li = i; L = LES.levels[i]; K.nextToken(); running = false; sigs[i] = {}; predicting = false; pred = null;
    loading = true; ws.clear();
    var start = ws.newBlock('m_start'); start.initSvg(); start.render(); start.setDeletable(false); start.moveBy(24, 24);
    var prev = start;
    (L.prefill || '').split('').forEach(function (k) { var b = ws.newBlock(LETTER[k]); b.initSvg(); b.render(); prev.nextConnection.connect(b.previousConnection); prev = b; }); loading = false;
    var sv = K.load(K.KEY + ':ws' + i); if (sv && !LES.designer) { loading = true; ws.clear(); Blockly.serialization.workspaces.load(sv, ws); loading = false; }
    buildTap(); drawBoard(); resetBot(); brief(); updateCount();
    K.say((L.hint || (L.predict ? 'Add commands.' : 'Add commands, then press Go.')) + (L.predict ? '' : ''));
    ws.scroll(0, 0);
  }
  K.setApi({
    fit: fitBoard,
    start: function () {
      defineBlocks(); L = LES.levels[0];
      ws = K.inject(null);
      ws.addChangeListener(function (e) { if (e.type === Blockly.Events.BLOCK_MOVE || e.type === Blockly.Events.BLOCK_DELETE || e.type === Blockly.Events.BLOCK_CREATE) { updateCount(); saveWs(); } });
      K.btnGo.innerHTML = 'Go';
      K.btnGo.addEventListener('click', go);
      K.btnStop.addEventListener('click', function () { K.nextToken(); running = false; K.unhl(); updateCount(); K.say('Stopped.'); });
      K.btnReset.addEventListener('click', function () { if (designing) return; K.nextToken(); running = false; resetBot(); updateCount(); K.say('The robot is back at the start.'); });
      var p = +(K.params.get('lv') || 0); setLevel(Math.min(p, LES.levels.length - 1)); loading = false;
    }
  });
})();
