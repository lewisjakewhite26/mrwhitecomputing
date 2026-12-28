/* Year 3 and 4 demo widgets: .sq (sequence), .sx (click a block), .sf (green flag) */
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
    var x = 0, rot = 0, running = false;
    var BL = [
      { k: 'mo', t: 'move 10 steps', o: 'move 10 steps: the sprite moved a little to the right.' },
      { k: 'mo', t: 'turn 15 degrees', o: 'turn 15 degrees: the sprite turned a little clockwise.' },
      { k: 'lk', t: 'say Hello!', o: 'The sprite said Hello in a speech bubble.' },
      { k: 'snd', t: 'start sound Meow', o: 'The sprite made a sound. You should hear a beep.' }];
    root.innerHTML =
      '<div class="sd-stage panel"><div class="scr back"><div class="floor"></div><div class="sprite" style="transform:translate(265px,170px)"><div class="rot">' + SPRITE() + '</div><div class="bub" hidden>Hello!</div></div></div></div>' +
      '<div class="sd-col"><div class="panel sd-script" style="height:auto"><div class="lbl"><span class="sl">Blocks</span></div><div class="sx-pal">' +
      BL.map(function (b, i) { return '<button class="sx-blk ' + b.k + '" type="button" data-i="' + i + '">' + b.t + '</button>'; }).join('') + '</div></div>' +
      '<div class="sd-acts"><button class="sd-clear" type="button" style="width:100%">' + ph('arrow-counter-clockwise') + 'Start again</button></div>' +
      '<div class="sd-say panel"></div></div>';
    var sprite = root.querySelector('.sprite'), rotEl = root.querySelector('.rot'), bub = root.querySelector('.bub'), say = root.querySelector('.sd-say'), scr = root.querySelector('.scr');
    function place() { sprite.style.transform = 'translate(' + (265 + x) + 'px,170px)'; rotEl.style.transform = 'rotate(' + rot + 'deg)'; }
    msg(say, '', 'hand-pointing', 'Click a block. Watch the stage.');
    root.querySelector('.sx-pal').addEventListener('click', async function (e) {
      var b = e.target.closest('.sx-blk'); if (!b || running) return; var i = +b.dataset.i;
      b.classList.add('run'); setTimeout(function () { b.classList.remove('run'); }, 350);
      if (i === 0) { x = Math.min(x + 40, 220); place(); }
      else if (i === 1) { rot += 15; place(); }
      else if (i === 2) { bub.hidden = false; running = true; msg(say, 'win', 'chat-dots', BL[i].o); await wait(1800); bub.hidden = true; running = false; return; }
      else { tone(0, 440); rotEl.classList.add('sing'); setTimeout(function () { rotEl.classList.remove('sing'); }, 500); }
      msg(say, 'win', ['arrow-right', 'arrows-clockwise', 'chat-dots', 'speaker-high'][i], BL[i].o);
    });
    root.querySelector('.sd-clear').addEventListener('click', function () { x = 0; rot = 0; bub.hidden = true; running = false; place(); msg(say, '', 'hand-pointing', 'Click a block. Watch the stage.'); });
  }

  /* ---------- C: two sprites and the green flag ---------- */
  function initSf(root) {
    var on = [true, true], notes = ['C', 'G'], running = false;
    root.innerHTML =
      '<div class="sd-stage panel"><div class="scr back"><div class="floor"></div>' +
      '<div class="sprite s0" style="transform:translate(110px,170px)">' + SPRITE() + '<span class="nm">Sprite 1</span></div>' +
      '<div class="sprite s1" style="transform:translate(420px,170px)">' + SPRITE('alt') + '<span class="nm">Sprite 2</span></div></div></div>' +
      '<div class="sd-col"><div class="panel sd-script" style="height:auto;padding-bottom:20px"><div class="lbl"><span class="sl">Scripts</span><span class="lv">Tap a yellow block to remove it</span></div>' +
      [0, 1].map(function (i) { return '<div class="sf-sc"><span class="sf-nm">Sprite ' + (i + 1) + '</span><div class="stack" data-i="' + i + '"></div></div>'; }).join('') + '</div>' +
      '<div class="sd-acts"><button class="sd-go" type="button">' + ph('flag') + 'Click the green flag</button></div>' +
      '<div class="sd-say panel"></div></div>';
    var say = root.querySelector('.sd-say'), goBtn = root.querySelector('.sd-go');
    function draw() {
      [0, 1].forEach(function (i) {
        var st = root.querySelector('.stack[data-i="' + i + '"]');
        st.innerHTML = (on[i] ? '<button class="sblk hat tg" type="button" data-i="' + i + '">' + 'when ' + ph('flag') + ' clicked</button>' : '<div class="sblk gone">block removed</div>') + '<div class="sblk s">play note ' + notes[i] + '</div>';
      });
    }
    msg(say, '', 'hand-pointing', 'Click the green flag and watch both sprites.');
    root.addEventListener('click', function (e) { var t = e.target.closest('.tg'); if (!t || running) return; on[+t.dataset.i] = false; draw(); msg(say, '', 'hand-pointing', 'You removed the yellow block. Now click the green flag.'); });
    goBtn.addEventListener('click', async function () {
      if (running) return; running = true; goBtn.disabled = true;
      var ran = [];
      [0, 1].forEach(function (i) { if (on[i]) { ran.push(i); root.querySelector('.s' + i).classList.add('hopping', 'sing'); tone(notes[i]); } });
      await wait(700);
      [0, 1].forEach(function (i) { root.querySelector('.s' + i).classList.remove('hopping', 'sing'); });
      var t;
      if (ran.length === 2) t = 'Both sprites ran. Both scripts start with when green flag clicked.';
      else if (ran.length === 1) t = 'Only Sprite ' + (ran[0] + 1) + ' ran. The other script has no starting block.';
      else t = 'Nothing happened. No script starts with when green flag clicked.';
      msg(say, 'win', 'flag', t);
      if (ran.length < 2) { on = [true, true]; await wait(2200); draw(); msg(say, '', 'hand-pointing', 'The blocks are back. Try removing a different one.'); }
      running = false; goBtn.disabled = false;
    });
    draw();
  }

  [].forEach.call(document.querySelectorAll('.sq'), initSq);
  [].forEach.call(document.querySelectorAll('.sx'), initSx);
  [].forEach.call(document.querySelectorAll('.sf'), initSf);
})();
