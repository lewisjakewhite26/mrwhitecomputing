/* Year 3 and 4 demo widgets: .sq (sequence), .sx (click a block), .sf (green flag), .sc (a scene with sprites) */
(function () {
  var ph = window.PHX || function () { return ''; };
  var FREQ = { C: 523.25, E: 659.25, G: 783.99 }, actx = null;
  function tone(n, f) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var o = actx.createOscillator(), g = actx.createGain(); o.type = 'triangle'; o.frequency.value = f || FREQ[n];
      g.gain.setValueAtTime(0.0001, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.35, actx.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + 0.7);
      o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.75);
    } catch (e) {}
  }
  function calm() { return document.body.classList.contains('calm'); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, calm() ? Math.min(ms, 150) : ms); }); }
  function SPRITE(cls) {
    return '<svg class="spr ' + (cls || '') + '" viewBox="0 0 150 150" aria-hidden="true"><ellipse cx="75" cy="136" rx="40" ry="8" fill="rgba(0,10,20,.35)"/>' +
      '<path d="M30 92 C30 44 52 24 75 24 C98 24 120 44 120 92 C120 118 102 128 75 128 C48 128 30 118 30 92 Z" fill="#ffb98a" stroke="#fff" stroke-width="3"/>' +
      '<circle cx="58" cy="70" r="12" fill="#fff"/><circle cx="92" cy="70" r="12" fill="#fff"/><circle cx="60" cy="72" r="6" fill="#18293d"/><circle cx="90" cy="72" r="6" fill="#18293d"/>' +
      '<ellipse class="mouth" cx="75" cy="98" rx="11" ry="6" fill="#7a2f2f"/></svg>';
  }
  function ACT(k) { return '<div class="spr act">' + window.CE_ART.sprites[k][0] + '</div>'; }
  function cfgOf(el) { try { return JSON.parse(el.getAttribute('data-cfg') || '{}'); } catch (e) { return {}; } }
  function msg(say, kind, icon, text) { say.className = 'sd-say panel ' + kind; say.innerHTML = ph(icon) + '<span>' + text + '</span>'; }

  /* ---------- A: sequence of notes ---------- */
  function initSq(root) {
    var cfg = cfgOf(root), levels = cfg.levels || [{}], li = 0, L, prog, guess, running = false, lastLen = 0;
    root.innerHTML =
      '<div class="sd-stage panel"><div class="scr"><div class="floor"></div><div class="sprite">' + SPRITE() + '</div>' +
      '<div class="pads"><div class="pad" data-n="C" style="--c:var(--nc)">C<span class="gm">' + ph('question') + '</span></div><div class="pad" data-n="E" style="--c:var(--ne)">E<span class="gm">' + ph('question') + '</span></div><div class="pad" data-n="G" style="--c:var(--ng)">G<span class="gm">' + ph('question') + '</span></div></div></div></div>' +
      '<div class="sd-col"><div class="panel sd-script"><div class="lbl"><span class="sl">Your script</span><span class="lv"></span></div><div class="stack"></div></div>' +
      '<div class="panel sd-pal">' + ['C', 'E', 'G'].map(function (k, i) { return '<button class="cmd" type="button" data-k="' + k + '"><span class="t">play note ' + k + '</span><span class="s">' + ['low', 'middle', 'high'][i] + '</span></button>'; }).join('') + '</div>' +
      '<div class="sd-acts"><button class="sd-go" type="button">' + ph('flag') + 'Go</button><button class="sd-clear" type="button">' + ph('arrow-counter-clockwise') + 'Clear</button><button class="sd-next" type="button" hidden>Next challenge' + ph('arrow-right') + '</button></div>' +
      '<div class="sd-say panel"></div></div>';
    var stack = root.querySelector('.stack'), sprite = root.querySelector('.sprite'), pads = root.querySelector('.pads'), goBtn = root.querySelector('.sd-go'), say = root.querySelector('.sd-say'), nextBtn = root.querySelector('.sd-next'), pal = root.querySelector('.sd-pal'), scr = root.querySelector('.scr');
    function padEl(n) { return pads.querySelector('.pad[data-n="' + n + '"]'); }
    function moveSprite(n) {
      var p = padEl(n), sc = scr.getBoundingClientRect(), pr = p.getBoundingClientRect(), k = sc.width / scr.offsetWidth;
      sprite.style.transform = 'translate(' + ((pr.left - sc.left) / k + pr.width / k / 2 - 75) + 'px,150px)';
    }
    function home() { sprite.style.transition = 'none'; sprite.style.transform = 'translate(' + ((scr.offsetWidth - 150) / 2) + 'px,150px)'; void sprite.offsetWidth; sprite.style.transition = ''; }
    function idle() { msg(say, '', 'hand-pointing', L.prompt || (L.guess ? (guess ? 'Now press Go and see if you are right.' : 'Tap the note you think plays last.') : 'Add blocks, then press Go.')); }
    function draw() {
      stack.innerHTML = '<div class="sblk hat">' + 'when ' + ph('flag') + ' clicked</div>';
      if (!prog.length) stack.insertAdjacentHTML('beforeend', '<div class="empty">Add blocks from below.</div>');
      prog.forEach(function (k, i) {
        var b = document.createElement('div'); b.className = 'sblk s' + (i >= lastLen ? ' new' : '') + (L.lock ? ' lk' : ''); b.dataset.i = i;
        b.innerHTML = '<span class="n">' + (i + 1) + '</span>play note ' + k; stack.appendChild(b);
      });
      lastLen = prog.length; goBtn.disabled = !prog.length;
    }
    function load(i) {
      li = i; L = levels[i]; prog = (L.prefill || '').split('').filter(Boolean); guess = null; lastLen = 0; nextBtn.hidden = true;
      [].forEach.call(pads.children, function (x) { x.classList.remove('guess'); });
      pads.classList.toggle('pickable', !!L.guess); pal.classList.toggle('off', !!L.lock);
      root.querySelector('.lv').textContent = levels.length > 1 ? 'Challenge ' + (i + 1) + ' of ' + levels.length : '';
      home(); draw(); idle();
    }
    pal.addEventListener('click', function (e) { var b = e.target.closest('.cmd'); if (!b || running || L.lock || prog.length >= (L.max || 3)) return; prog.push(b.dataset.k); draw(); tone(b.dataset.k); });
    stack.addEventListener('click', function (e) { var b = e.target.closest('.sblk.s'); if (!b || running || L.lock) return; prog.splice(+b.dataset.i, 1); draw(); });
    root.querySelector('.sd-clear').addEventListener('click', function () { if (running) return; load(li); });
    pads.addEventListener('click', function (e) {
      var p = e.target.closest('.pad'); if (!p || running) return;
      if (L.guess) { [].forEach.call(pads.children, function (x) { x.classList.remove('guess'); }); p.classList.add('guess'); guess = p.dataset.n; idle(); }
      else tone(p.dataset.n);
    });
    nextBtn.addEventListener('click', function () { load(li + 1); });
    goBtn.addEventListener('click', async function () {
      if (running || !prog.length) return; running = true; goBtn.disabled = true; home(); await wait(300);
      var blocks = stack.querySelectorAll('.sblk.s');
      for (var i = 0; i < prog.length; i++) {
        var n = prog[i]; blocks[i].classList.add('run'); moveSprite(n);
        await wait(380); sprite.classList.add('hopping', 'sing'); var p = padEl(n); p.classList.add('lit'); tone(n);
        await wait(600); p.classList.remove('lit'); sprite.classList.remove('hopping', 'sing'); blocks[i].classList.remove('run'); await wait(120);
      }
      var last = prog[prog.length - 1], text = 'The notes played in this order: ' + prog.join(', ') + '.';
      if (L.guess && guess) text += guess === last ? ' You predicted the last note.' : ' The last note was ' + last + '.';
      msg(say, 'win', 'music-note', text);
      running = false; goBtn.disabled = false;
      if (li < levels.length - 1) nextBtn.hidden = false;
    });
    load(0);
  }

  /* ---------- B: click a block ---------- */
  function initSx(root) {
    var x = 0, rot = 90, big = 1, running = false;
    var BL = [
      { k: 'mo', t: 'move 10 steps', o: 'The rocket moved a little to the right.' },
      { k: 'mo', t: 'turn 15 degrees', o: 'The rocket turned a little to the right.' },
      { k: 'lk', t: 'say Hello!', o: 'The rocket said Hello in a speech bubble.' },
      { k: 'lk', t: 'change size by 10', o: 'The rocket got a bit bigger.' }];
    root.innerHTML =
      '<div class="sd-stage panel"><div class="scr" style="' + window.CE_ART.backdrops.night.replace(/"/g, "&quot;") + '"><div class="sprite" style="transform:translate(265px,170px)"><div class="rot">' + ACT('rocket') + '</div><div class="bub" hidden>Hello!</div></div></div></div>' +
      '<div class="sd-col"><div class="panel sd-script" style="height:auto"><div class="lbl"><span class="sl">Blocks</span></div><div class="sx-pal">' +
      BL.map(function (b, i) { return '<button class="sx-blk ' + b.k + '" type="button" data-i="' + i + '">' + b.t + '</button>'; }).join('') + '</div></div>' +
      '<div class="sd-acts"><button class="sd-clear" type="button" style="width:100%">' + ph('arrow-counter-clockwise') + 'Start again</button></div>' +
      '<div class="sd-say panel"></div></div>';
    var sprite = root.querySelector('.sprite'), rotEl = root.querySelector('.rot'), bub = root.querySelector('.bub'), say = root.querySelector('.sd-say'), scr = root.querySelector('.scr');
    function place() { sprite.style.transform = 'translate(' + (265 + x) + 'px,170px)'; rotEl.style.transform = 'rotate(' + rot + 'deg) scale(' + big + ')'; } place();
    msg(say, '', 'hand-pointing', 'Tap a block. Watch the stage.');
    root.querySelector('.sx-pal').addEventListener('click', async function (e) {
      var b = e.target.closest('.sx-blk'); if (!b || running) return; var i = +b.dataset.i;
      b.classList.add('run'); setTimeout(function () { b.classList.remove('run'); }, 350);
      if (i === 0) { x = Math.min(x + 40, 220); place(); }
      else if (i === 1) { rot += 15; place(); }
      else if (i === 2) { bub.hidden = false; running = true; msg(say, 'win', 'chat-dots', BL[i].o); await wait(1800); bub.hidden = true; running = false; return; }
      else { big = Math.min(big + .1, 1.6); place(); }
      msg(say, 'win', ['arrow-right', 'arrows-clockwise', 'chat-dots', 'plus'][i], BL[i].o);
    });
    root.querySelector('.sd-clear').addEventListener('click', function () { x = 0; rot = 90; big = 1; bub.hidden = true; running = false; place(); msg(say, '', 'hand-pointing', 'Tap a block. Watch the stage.'); });
  }

  /* ---------- C: two sprites and the green flag ---------- */
  function initSf(root) {
    var on = [true, true], who = ['Rocket', 'Alien'], says = ['Hello', 'Welcome'], running = false;
    root.innerHTML =
      '<div class="sd-stage panel"><div class="scr" style="' + window.CE_ART.backdrops.night.replace(/"/g, "&quot;") + '">' +
      '<div class="sprite s0" style="transform:translate(110px,170px)">' + ACT('rocket') + '<div class="bub" hidden>Hello</div><span class="nm">Rocket</span></div>' +
      '<div class="sprite s1" style="transform:translate(420px,170px)">' + ACT('alien') + '<div class="bub" hidden>Welcome</div><span class="nm">Alien</span></div></div></div>' +
      '<div class="sd-col"><div class="panel sd-script" style="height:auto;padding-bottom:20px"><div class="lbl"><span class="sl">Scripts</span><span class="lv">Tap a yellow block to remove it</span></div>' +
      [0, 1].map(function (i) { return '<div class="sf-sc"><span class="sf-nm">' + who[i] + '</span><div class="stack" data-i="' + i + '"></div></div>'; }).join('') + '</div>' +
      '<div class="sd-acts"><button class="sd-go" type="button">' + ph('flag') + 'Green flag</button></div>' +
      '<div class="sd-say panel"></div></div>';
    var say = root.querySelector('.sd-say'), goBtn = root.querySelector('.sd-go');
    function draw() {
      [0, 1].forEach(function (i) {
        var st = root.querySelector('.stack[data-i="' + i + '"]');
        st.innerHTML = (on[i] ? '<button class="sblk hat tg" type="button" data-i="' + i + '">' + 'when ' + ph('flag') + ' clicked</button>' : '<div class="sblk gone">block removed</div>') + '<div class="sblk s" style="--c:#9b6bff">say ' + says[i] + ' for 2 seconds</div>';
      });
    }
    msg(say, '', 'hand-pointing', 'Tap the green flag and watch both sprites.');
    root.addEventListener('click', function (e) { var t = e.target.closest('.tg'); if (!t || running) return; on[+t.dataset.i] = false; draw(); msg(say, '', 'hand-pointing', 'You removed the yellow block. Now tap the green flag.'); });
    goBtn.addEventListener('click', async function () {
      if (running) return; running = true; goBtn.disabled = true;
      var ran = [];
      [0, 1].forEach(function (i) { if (on[i]) { ran.push(i); root.querySelector('.s' + i).classList.add('hopping'); root.querySelector('.s' + i + ' .bub').hidden = false; } });
      await wait(2000);
      [0, 1].forEach(function (i) { root.querySelector('.s' + i).classList.remove('hopping'); root.querySelector('.s' + i + ' .bub').hidden = true; });
      var t;
      if (ran.length === 2) t = 'Both sprites ran. Both scripts start with when green flag clicked.';
      else if (ran.length === 1) t = 'Only the ' + who[ran[0]].toLowerCase() + ' ran. The other script has no starting block.';
      else t = 'Nothing happened. No script starts with when green flag clicked.';
      msg(say, 'win', 'flag', t);
      if (ran.length < 2) { on = [true, true]; await wait(2200); draw(); msg(say, '', 'hand-pointing', 'The blocks are back. Try removing a different one.'); }
      running = false; goBtn.disabled = false;
    });
    draw();
  }


  /* ---------- D: a scene with sprites from the coding tool (needs code-art.js) ----------
     <div class="sc" data-cfg='{"levels":[{"bd":["moon"],"sprites":[{"n":"Rocket","art":"rocket","x":-170,"y":0,"dir":90,"do":[["say","Hi",2],["move",200]],"want":"move,say"}],"prompt":"","after":"","no":""}]}'></div>
     Commands: move, turn, say, wait, costume, backdrop, repeat (with a list inside). With "want", two blocks can be swapped by tapping them. */
  function initSc(root) {
    var cfg = cfgOf(root), A = window.CE_ART, li = 0, L, U = 680 / 480, run = 0, pick = null, spr;
    root.innerHTML = '<div class="sd-stage panel"><div class="scr"><div class="sc-bd"></div></div></div><div class="sd-col"><div class="panel sd-script sc-sc"></div><div class="sd-acts"><button class="sd-go" type="button">' + ph('flag') + 'Go</button><button class="sd-clear" type="button">' + ph('arrow-counter-clockwise') + 'Reset</button><button class="sd-next" type="button" hidden>Next' + ph('arrow-right') + '</button></div><div class="sd-say panel"></div></div>';
    var scr = root.querySelector('.scr'), bd = root.querySelector('.sc-bd'), sc = root.querySelector('.sc-sc'), say = root.querySelector('.sd-say'), goBtn = root.querySelector('.sd-go'), nextBtn = root.querySelector('.sd-next'), clr = root.querySelector('.sd-clear'), bi;
    function paint(s, still) { if (still) s.el.style.transition = 'none'; s.el.style.transform = 'translate(' + ((s.px + 240) * U - s.w / 2) + 'px,' + ((180 - s.py) * U - s.w / 2) + 'px)'; s.im.style.transform = 'rotate(' + (s.d.rot === undefined ? s.a : s.d.rot + s.a - (s.d.dir || 0)) + 'deg)'; if (still) { void s.el.offsetWidth; s.el.style.transition = ''; } }
    function look(s) { var l = A.sprites[s.d.art]; s.im.innerHTML = l[s.c % l.length]; }
    function back() { bd.setAttribute('style', A.backdrops[L.bd[bi % L.bd.length]]); }
    function home() { bi = 0; back(); spr.forEach(function (s) { s.px = s.d.x || 0; s.py = s.d.y || 0; s.a = s.d.dir || 0; s.c = 0; s.bub.hidden = true; look(s); paint(s, true); }); }
    var TX = { move: function (q) { return 'move ' + q[1] + ' steps'; }, turn: function (q) { return 'turn right ' + q[1] + ' degrees'; }, say: function (q) { return 'say ' + q[1] + ' for ' + q[2] + (q[2] === 1 ? ' second' : ' seconds'); }, wait: function (q) { return 'wait ' + q[1] + (q[1] === 1 ? ' second' : ' seconds'); }, costume: function () { return 'next costume'; }, backdrop: function () { return 'next backdrop'; }, repeat: function (q) { return 'repeat ' + q[1] + ' times'; } };
    var CO = { move: '#4c97ff', turn: '#4c97ff', say: '#9b6bff', costume: '#9b6bff', backdrop: '#9b6bff', wait: '#ffab19', repeat: '#ffab19' };
    function draw() {
      sc.innerHTML = spr.map(function (s, i) {
        function ln(l, d, path) { return l.map(function (q, j) { var id = path + j; return '<div class="sblk sc-b' + (s.d.want && !d ? ' sw' : '') + (pick === id ? ' pk' : '') + '" data-p="' + id + '" style="--c:' + CO[q[0]] + ';margin-left:' + d * 34 + 'px">' + TX[q[0]](q) + '</div>' + (q[0] === 'repeat' ? ln(q[2], d + 1, id + '.') : ''); }).join(''); }
        return '<div class="sc-one">' + (spr.length > 1 ? '<span class="sf-nm">' + s.d.n + '</span>' : '') + '<div class="stack"><div class="sblk hat">when ' + ph('flag') + ' clicked</div>' + ln(s.l, 0, i + ':') + '</div></div>';
      }).join(''); sc.classList.toggle('two', spr.length > 1);
    }
    function idle() { msg(say, '', 'hand-pointing', L.prompt); }
    function load(i) {
      run++; li = i; L = cfg.levels[i]; pick = null; nextBtn.hidden = true; clr.hidden = false; goBtn.disabled = false; [].forEach.call(scr.querySelectorAll('.sprite'), function (e) { e.remove(); });
      spr = L.sprites.map(function (d) { var e = document.createElement('div'); e.className = 'sprite sc-s'; e.innerHTML = '<div class="sc-im"></div><div class="bub" hidden></div>'; scr.appendChild(e); var s = { d: d, el: e, im: e.firstChild, bub: e.lastChild, w: (d.size || 80) * U, l: JSON.parse(JSON.stringify(d.do)) }; e.style.width = e.style.height = s.w + 'px'; return s; });
      home(); draw(); idle();
    }
    function mark(id, on) { var e = sc.querySelector('[data-p="' + id + '"]'); if (e) e.classList.toggle('run', on); }
    async function go(s, l, path, my) {
      for (var j = 0; j < l.length; j++) {
        var q = l[j], id = path + j; if (my !== run) return; mark(id, true);
        if (q[0] === 'move') { var r = s.a * Math.PI / 180; s.px += Math.sin(r) * q[1]; s.py += Math.cos(r) * q[1]; paint(s); await wait(750); }
        else if (q[0] === 'turn') { s.a += q[1]; paint(s); await wait(600); }
        else if (q[0] === 'say') { s.bub.textContent = q[1]; s.bub.hidden = false; await new Promise(function (z) { setTimeout(z, q[2] * 1000); }); if (my !== run) return; s.bub.hidden = true; }
        else if (q[0] === 'wait') await new Promise(function (z) { setTimeout(z, q[1] * 1000); });
        else if (q[0] === 'costume') { s.c++; look(s); await wait(250); }
        else if (q[0] === 'backdrop') { bi++; back(); await wait(250); }
        else if (q[0] === 'repeat') for (var k = 0; k < q[1]; k++) { if (my !== run) return; await go(s, q[2], id + '.', my); }
        if (my !== run) return; mark(id, false);
      }
    }
    goBtn.onclick = async function () {
      var my = ++run; pick = null; draw(); home(); goBtn.disabled = true; msg(say, '', 'eye', 'Watch the stage.'); await wait(250);
      await Promise.all(spr.map(function (s, i) { return go(s, s.l, i + ':', my); })); if (my !== run) return; goBtn.disabled = false;
      var ok = spr.every(function (s) { return !s.d.want || s.l.map(function (q) { return q[0]; }).join() === s.d.want; });
      msg(say, ok ? 'win' : '', ok ? 'check' : 'question', ok ? L.after : L.no); if (ok && li < cfg.levels.length - 1) { nextBtn.hidden = false; clr.hidden = true; }
    };
    clr.onclick = function () { load(li); }; nextBtn.onclick = function () { load(li + 1); };
    sc.addEventListener('click', function (e) {
      var t = e.target.closest('.sw'); if (!t || goBtn.disabled) return; var id = t.dataset.p, a, b, l; if (pick === null || pick.split(':')[0] !== id.split(':')[0]) { pick = id; draw(); msg(say, '', 'hand-pointing', 'Now tap the block to swap it with.'); return; }
      if (pick !== id) { l = spr[+id.split(':')[0]].l; a = +pick.split(':')[1]; b = +id.split(':')[1]; var z = l[a]; l[a] = l[b]; l[b] = z; } pick = null; draw(); home(); msg(say, '', 'flag', 'Press Go and check.');
    });
    load(0);
  }

  [].forEach.call(document.querySelectorAll('.sq'), initSq);
  [].forEach.call(document.querySelectorAll('.sc'), initSc);
  [].forEach.call(document.querySelectorAll('.sx'), initSx);
  [].forEach.call(document.querySelectorAll('.sf'), initSf);
})();
