/* Year 1 and 2: the on-screen robot. One widget, configured per slide.
   <div class="rb" data-cfg='{"levels":[{"start":[0,3,0],"goal":[3,1],"max":6}]}'></div>
   Level keys: start [col,row,dir 0 up 1 right 2 down 3 left], goal [col,row] or none,
   max, cols, rows, walls [[col,row]], prefill "FFR", lock true (no editing), guess true (predict first), explore true (each press runs at once). */
(function () {
  var ph = window.PHX || function () { return ''; };
  var ROBOT = '<svg viewBox="0 0 124 124" width="100%" height="100%" aria-hidden="true"><defs><linearGradient id="rb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfe0ff"/></linearGradient></defs><ellipse cx="62" cy="68" rx="46" ry="46" fill="rgba(40,70,140,.18)" filter="blur(6px)"/><rect x="17" y="30" width="12" height="66" rx="6" fill="#5b6d92"/><rect x="95" y="30" width="12" height="66" rx="6" fill="#5b6d92"/><rect x="24" y="22" width="76" height="86" rx="26" fill="url(#rb)" stroke="#fff" stroke-width="3"/><rect x="24" y="22" width="76" height="86" rx="26" fill="none" stroke="#9db8ee" stroke-width="1.5"/><rect x="36" y="38" width="52" height="36" rx="14" fill="#14233f"/><circle cx="51" cy="56" r="6" fill="#5fe3ff"/><circle cx="73" cy="56" r="6" fill="#5fe3ff"/><path d="M62 4 L74 24 L50 24 Z" fill="#ff7a59" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><rect x="46" y="88" width="32" height="8" rx="4" fill="#9db8ee"/></svg>';
  var CELL = 116, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  var COL = { F: 'var(--fwd)', B: 'var(--bck)', L: 'var(--lft)', R: 'var(--rgt)' };
  var STROKE = { F: '#1fb98a', B: '#f27d36', L: '#2f8bff', R: '#8460ee' };
  var ICON = { F: 'arrow-up', B: 'arrow-down', L: 'arrow-arc-left', R: 'arrow-arc-right' };
  var NAME = { F: 'Forwards', B: 'Backwards', L: 'Turn left', R: 'Turn right' };
  var EXPLAIN = {
    F: 'Forwards: the robot moved one square the way it is facing.',
    B: 'Backwards: the robot moved one square back. It still faces the same way.',
    L: 'Turn left: the robot turned to the left. It did not move.',
    R: 'Turn right: the robot turned to the right. It did not move.'
  };
  function calm() { var s = document.getElementById('stage'); return s && s.classList.contains('calm'); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, calm() ? Math.min(ms, 120) : ms); }); }

  function build(el) {
    var cfg = JSON.parse(el.getAttribute('data-cfg')), levels = cfg.levels, li = 0, L, prog, guess, running, pos, ang, lastLen;
    var cmds = (cfg.cmds || 'FBLR').split('');
    el.innerHTML = '<div class="panel rb-board"><div class="rb-grid"></div></div><div class="rb-col"></div>';
    var hitWall = false, panel = el.querySelector('.rb-board'), grid = el.querySelector('.rb-grid'), col = el.querySelector('.rb-col');
    var progP, slotsEl, lvlEl, goBtn, clearBtn, nextBtn, say, sayI, sayT, trail, robot, turn;

    function wall(c, r) { return (L.walls || []).some(function (w) { return w[0] === c && w[1] === r; }); }
    function layout() {
      L = levels[li]; var cols = L.cols || 5, rows = L.rows || 4;
      panel.style.width = (cols * CELL + 36) + 'px'; panel.style.height = (rows * CELL + 36) + 'px';
      grid.style.width = cols * CELL + 'px'; grid.style.height = rows * CELL + 'px';
      grid.style.gridTemplateColumns = 'repeat(' + cols + ',' + CELL + 'px)'; grid.style.gridTemplateRows = 'repeat(' + rows + ',' + CELL + 'px)';
      grid.innerHTML = '';
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
        var d = document.createElement('div'); d.className = 'rb-cell'; d.dataset.c = c; d.dataset.r = r;
        if (c === L.start[0] && r === L.start[1]) { d.classList.add('start'); d.innerHTML = ph('flag'); }
        if (L.goal && c === L.goal[0] && r === L.goal[1]) { d.classList.add('goal'); d.innerHTML = ph('star'); }
        if (wall(c, r)) d.classList.add('wall');
        d.insertAdjacentHTML('beforeend', '<span class="gm">' + ph('question') + '</span>');
        grid.appendChild(d);
      }
      grid.insertAdjacentHTML('beforeend', '<svg class="rb-trail" viewBox="0 0 ' + cols * CELL + ' ' + rows * CELL + '" width="' + cols * CELL + '" height="' + rows * CELL + '"></svg><div class="rb-robot"><div class="rb-turn">' + ROBOT + '</div></div>');
      trail = grid.querySelector('.rb-trail'); robot = grid.querySelector('.rb-robot'); turn = grid.querySelector('.rb-turn');
      robot.style.width = robot.style.height = turn.style.width = turn.style.height = CELL + 'px';
      // right-hand column
      var explore = !!L.explore, lock = !!L.lock, h = '';
      if (!explore) h += '<div class="panel rb-prog"><div class="rb-lbl"><span>' + (cfg.word === 'commands' ? 'Your commands' : 'Your program') + '</span><span class="rb-lv"></span></div><div class="rb-slots"></div></div>';
      if (!lock) h += '<div class="panel rb-pad' + (explore ? ' big' : '') + '" style="grid-template-columns:repeat(' + cmds.length + ',1fr)">' + cmds.map(function (k) { return '<button class="rb-cmd" type="button" data-k="' + k + '" style="--c:' + COL[k] + ';--b:var(--' + ({ F: 'fwd', B: 'bck', L: 'lft', R: 'rgt' })[k] + 'b)">' + ph(ICON[k]) + '<span class="t">' + NAME[k] + '</span></button>'; }).join('') + '</div>';
      h += '<div class="rb-acts">' + (explore ? '' : '<button class="rb-go" type="button">' + ph('play') + 'Go</button>') + '<button class="rb-clear" type="button">' + ph('arrow-counter-clockwise') + (explore ? 'Start again' : 'Clear') + '</button><button class="rb-next" type="button" hidden>Next challenge' + ph('arrow-right') + '</button></div>';
      h += '<div class="panel rb-say' + (explore ? ' big' : '') + '"><span class="si"></span><span class="st"></span></div>';
      col.innerHTML = h; col.className = 'rb-col' + (explore ? ' explore' : '') + (lock ? ' lock' : '');
      progP = col.querySelector('.rb-prog'); slotsEl = col.querySelector('.rb-slots'); lvlEl = col.querySelector('.rb-lv');
      goBtn = col.querySelector('.rb-go'); clearBtn = col.querySelector('.rb-clear'); nextBtn = col.querySelector('.rb-next');
      say = col.querySelector('.rb-say'); sayI = say.querySelector('.si'); sayT = say.querySelector('.st');
      if (lvlEl && levels.length > 1) lvlEl.textContent = 'Challenge ' + (li + 1) + ' of ' + levels.length;
      prog = (L.prefill || '').split('').filter(Boolean); guess = null; lastLen = prog.length; running = false;
      reset(); draw(); idle();
    }
    function place(animate) {
      robot.style.transition = animate ? '' : 'none'; turn.style.transition = animate ? '' : 'none';
      robot.style.transform = 'translate(' + pos.c * CELL + 'px,' + pos.r * CELL + 'px)'; turn.style.transform = 'rotate(' + ang + 'deg)';
      if (!animate) { void robot.offsetWidth; robot.style.transition = ''; turn.style.transition = ''; }
    }
    function reset() { pos = { c: L.start[0], r: L.start[1], d: L.start[2] || 0 }; ang = pos.d * 90; trail.innerHTML = ''; var g = grid.querySelector('.goal'); if (g) g.classList.remove('hit'); place(false); }
    function msg(kind, icon, text) { say.className = 'panel rb-say' + (L.explore ? ' big' : '') + (kind ? ' ' + kind : ''); sayI.innerHTML = ph(icon); sayT.textContent = text; }
    function idle() {
      if (L.explore) return msg('', 'hand-pointing', L.prompt || 'Press a button. Watch what the robot does.');
      if (L.guess && !guess) return msg('', 'hand-pointing', 'Tap the square where the robot will stop.');
      if (L.lock) return msg('', 'play', L.prompt || 'Press Go and watch.');
      msg('', 'hand-pointing', L.prompt || (L.goal ? 'Add commands to reach the star.' : 'Add commands, then press Go.'));
    }
    function draw() {
      if (!slotsEl) return;
      var max = L.max || 6; slotsEl.innerHTML = '';
      for (var i = 0; i < max; i++) {
        var s = document.createElement('div');
        if (prog[i]) { s.className = 'rb-slot f' + (i >= lastLen ? ' new' : ''); s.style.setProperty('--c', COL[prog[i]]); s.innerHTML = '<span class="n">' + (i + 1) + '</span>' + ph(ICON[prog[i]]); s.dataset.i = i; }
        else s.className = 'rb-slot';
        slotsEl.appendChild(s);
      }
      lastLen = prog.length; if (goBtn) goBtn.disabled = !prog.length;
    }
    function applyMove(k) {
      // returns false if the robot hit the edge
      var cols = L.cols || 5, rows = L.rows || 4;
      if (k === 'L' || k === 'R') { ang += k === 'R' ? 90 : -90; pos.d = (pos.d + (k === 'R' ? 1 : 3)) % 4; place(true); return true; }
      var s = k === 'F' ? 1 : -1, nc = pos.c + DX[pos.d] * s, nr = pos.r + DY[pos.d] * s;
      hitWall = wall(nc, nr); if (hitWall || nc < 0 || nc >= cols || nr < 0 || nr >= rows) { robot.classList.add('bump'); setTimeout(function () { robot.classList.remove('bump'); }, 420); return false; }
      var ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      ln.setAttribute('x1', pos.c * CELL + CELL / 2); ln.setAttribute('y1', pos.r * CELL + CELL / 2); ln.setAttribute('x2', nc * CELL + CELL / 2); ln.setAttribute('y2', nr * CELL + CELL / 2); ln.setAttribute('stroke', STROKE[k]);
      trail.appendChild(ln); pos.c = nc; pos.r = nr; place(true); return true;
    }
    col.addEventListener('click', async function (e) {
      var b = e.target.closest('.rb-cmd');
      if (b && !running) {
        var k = b.dataset.k;
        if (L.explore) { var ok = applyMove(k); msg('', ok ? 'robot' : 'warning', ok ? EXPLAIN[k] : 'The robot is at the edge. It cannot go any further that way.'); return; }
        if (prog.length >= (L.max || 6)) return; prog.push(k); reset(); draw(); if (!guess || !L.guess) idle(); return;
      }
      var sl = e.target.closest('.rb-slot.f'); if (sl && !running && !L.lock) { prog.splice(+sl.dataset.i, 1); reset(); draw(); return; }
      if (e.target.closest('.rb-clear') && !running) { prog = (L.prefill || '').split('').filter(Boolean); guess = null; [].forEach.call(grid.querySelectorAll('.rb-cell.guess'), function (x) { x.classList.remove('guess'); }); reset(); lastLen = prog.length; draw(); idle(); return; }
      if (e.target.closest('.rb-next') && !running) { li++; layout(); return; }
      if (e.target.closest('.rb-go') && !running && prog.length) run();
    });
    grid.addEventListener('click', function (e) {
      var cl = e.target.closest('.rb-cell'); if (!cl || running || !L.guess) return;
      [].forEach.call(grid.querySelectorAll('.rb-cell.guess'), function (x) { x.classList.remove('guess'); });
      cl.classList.add('guess'); guess = { c: +cl.dataset.c, r: +cl.dataset.r }; msg('', 'hand-pointing', L.lock ? 'Now press Go and see if you are right.' : 'Now add commands and press Go.');
    });
    async function run() {
      running = true; goBtn.disabled = true; reset(); await wait(250);
      var hitEdge = false, tiles = slotsEl.querySelectorAll('.rb-slot.f');
      for (var i = 0; i < prog.length; i++) {
        tiles[i].classList.add('run'); var ok = applyMove(prog[i]);
        if (!ok) { hitEdge = true; await wait(450); tiles[i].classList.remove('run'); break; }
        await wait(700); tiles[i].classList.remove('run');
      }
      var win = L.goal && pos.c === L.goal[0] && pos.r === L.goal[1];
      var missing = win && L.need && L.need.split('').some(function (k) { return prog.indexOf(k) < 0; });
      if (win) grid.querySelector('.goal').classList.add('hit');
      var said = guess ? (guess.c === pos.c && guess.r === pos.r ? ' You predicted it.' : ' You predicted a different square.') : '';
      if (hitEdge) msg('no', 'warning', (hitWall ? 'The robot hit the wall and stopped.' : 'The robot reached the edge and stopped.') + said);
      else if (!L.goal) msg('win', 'robot', 'The robot finished.' + said);
      else if (missing) msg('no', 'star', 'The robot reached the star. Now use ' + L.need.split('').map(function (k) { return NAME[k]; }).join(' and ') + ' too.');
      else if (win) msg('win', 'star', (li < levels.length - 1 ? 'The robot reached the star.' : 'The robot reached the star. All done.') + said);
      else msg('no', 'question', 'The robot stopped here, not on the star.' + said);
      running = false; goBtn.disabled = false;
      var done = L.goal ? (win && !missing) : !hitEdge;
      if (done && li < levels.length - 1) { nextBtn.hidden = false; clearBtn.hidden = true; goBtn.disabled = true; }
    }
    layout();
  }
  [].forEach.call(document.querySelectorAll('.rb[data-cfg]'), build);
})();
