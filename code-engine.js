/* Shared coding tool. Needs Blockly (vendor/blockly/blockly.min.js) and window.CE_CONFIGS from code-configs.js.
   Modes: maze (Years 1/2), stage (Years 3/4), game (Years 5/6). */
(function () {
  'use strict';
  var params = new URLSearchParams(location.search);
  var unit = params.get('u') || document.body.getAttribute('data-unit');
  var lessonNo = params.get('l') || document.body.getAttribute('data-l') || '1';
  if (!window.CE_CONFIGS[unit]) unit = 'robot';
  var CFG = window.CE_CONFIGS[unit];
  if (!CFG.lessons[lessonNo]) lessonNo = Object.keys(CFG.lessons)[0];
  var LES = CFG.lessons[lessonNo];
  var MODE = CFG.mode, SKIN = CFG.skin;
  document.body.classList.add(SKIN);
  /* Work is saved on this iPad. If it was opened from Mr White's QR code, code-link.js sends a copy to his laptop too. There are no names */
  var LINK = window.CE_LINK, pk = LINK ? LINK.pk : 'ce:'; try { localStorage.removeItem('ce:name'); localStorage.removeItem('ce:class'); } catch (e) {}
  var KEY = pk + unit + ':' + lessonNo;
  var root = document.getElementById('ce');
  var ws, token = 0, running = false, hasRun = false;

  function $(s, r) { return (r || document).querySelector(s); }
  function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  var wiped = false;
  function save(k, v) { if (wiped) return; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} if (LINK) LINK.changed(); }
  function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function icon(name, size) { return (CFG.icons && CFG.icons[name]) || ''; }

  /* ---------- layout ---------- */
  root.innerHTML =
    '<header class="ce-top"><a class="back" href="' + CFG.hub + '">' + CFG.icons.back + 'Unit</a><h1></h1><button class="ce-new" type="button">Start again</button><div class="ce-lv"></div></header>' +
    '<main class="ce-main"><section class="ce-left"><div class="ce-brief panel"></div><div class="ce-stagewrap panel"></div>' +
    '<div class="ce-bar"><button class="go" type="button"></button><button class="stop" type="button">Stop</button><button class="reset" type="button">Reset</button></div>' +
    '<div class="ce-msg panel"></div></section>' +
    '<section class="ce-right panel"><div class="ce-tabs"></div><div id="ce-ws"></div><div class="ce-tap" hidden></div></section></main>';
  var elTitle = $('h1', root), elBrief = $('.ce-brief', root), elStage = $('.ce-stagewrap', root), elMsg = $('.ce-msg', root), elTap = $('.ce-tap', root), elTabs = $('.ce-tabs', root);
  var btnGo = $('.go', root), btnStop = $('.stop', root), btnReset = $('.reset', root);
  elTitle.textContent = LES.title;
  /* iPads are shared, so a pupil can clear the work the last one left. It takes two taps */
  var fresh = $('.ce-new', root), sure = 0;
  fresh.addEventListener('click', function () {
    if (!sure) { fresh.textContent = 'Tap again to clear'; fresh.classList.add('sure'); sure = setTimeout(function () { sure = 0; fresh.textContent = 'Start again'; fresh.classList.remove('sure'); }, 4000); return; }
    wiped = true; try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(pk + unit + ':') === 0) localStorage.removeItem(k); }); } catch (e) {} if (LINK && LINK.wipe) LINK.wipe(); location.reload();
  });
  /* a short burst over the stage when something works. It clears itself away */
  window.CE_BURST = function (host) {
    if (!host) return; var c = mk('canvas', 'ce-burst'), r = host.getBoundingClientRect(), x = c.getContext('2d'), P = [], i, t0 = performance.now(), COLS = ['#ffc933', '#3fe0a0', '#2f8bff', '#ff7a59', '#9b6bff'];
    c.width = r.width; c.height = r.height; host.appendChild(c);
    for (i = 0; i < 90; i++) { var a = Math.random() * 6.283, v = 2.5 + Math.random() * 7; P.push({ x: r.width / 2, y: r.height * .55, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, s: 5 + Math.random() * 8, r: a, c: COLS[i % 5], q: i % 3 }); }
    (function f(t) { var k = (t - t0) / 1500; if (k >= 1) { c.remove(); return; } x.clearRect(0, 0, c.width, c.height); P.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.vy += .22; p.vx *= .985; p.r += .12; x.save(); x.globalAlpha = Math.min(1, (1 - k) * 2); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; if (p.q) x.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); else { x.beginPath(); x.arc(0, 0, p.s / 2, 0, 7); x.fill(); } x.restore(); }); requestAnimationFrame(f); })(t0);
  };
  function say(t, kind, extra) { elMsg.className = 'ce-msg panel ' + (kind || ''); elMsg.innerHTML = '<span>' + t + '</span>' + (extra || ''); }
  // lesson buttons
  var lv = $('.ce-lv', root);
  Object.keys(CFG.lessons).sort(function (a, b) { return (CFG.lessons[a].no || a) - (CFG.lessons[b].no || b); }).forEach(function (n) {
    if (!CFG.lessons[n].tool) return;
    var b = mk('button', n === lessonNo ? 'on' : '', CFG.lessons[n].no || n); b.title = CFG.lessons[n].title;
    b.addEventListener('click', function () { location.search = '?u=' + unit + '&l=' + n; });
    lv.appendChild(b);
  });

  /* ---------- blockly theme ---------- */
  function theme() {
    var dark = SKIN === 'dusk';
    return Blockly.Theme.defineTheme('ce' + SKIN, { name: 'ce' + SKIN, base: Blockly.Themes.Classic,
      componentStyles: { workspaceBackgroundColour: dark ? '#0f2a3f' : '#f6f9ff', toolboxBackgroundColour: dark ? '#0a1b2b' : '#e3ecfc', flyoutBackgroundColour: dark ? '#102e45' : '#e3ecfc', flyoutOpacity: 1, scrollbarColour: '#6f8ba3', scrollbarOpacity: .5, insertionMarkerColour: '#fff', insertionMarkerOpacity: .35 },
      fontStyle: { family: 'Inter, system-ui, sans-serif', weight: '650', size: MODE === 'maze' ? 15 : 12 } });
  }
  function inject(toolbox) {
    /* the list of blocks is drawn a bit smaller than the script, so the script gets the room */
    var wide = innerWidth > innerHeight, big = MODE === 'maze' ? (innerHeight <= 800 && wide ? 1.15 : 1.35) : (innerHeight <= 700 && wide ? 1 : 1.12);
    if (Blockly.FlyoutButton) { Blockly.FlyoutButton.TEXT_MARGIN_X = 18; Blockly.FlyoutButton.TEXT_MARGIN_Y = 14; }
    if (MODE !== 'maze') Blockly.Flyout.prototype.getFlyoutScale = function () { return .95; };
    ws = Blockly.inject('ce-ws', { renderer: 'zelos', theme: theme(), media: 'vendor/blockly/media/', sounds: false, toolbox: toolbox || undefined, trashcan: MODE !== 'maze',
      move: { scrollbars: true, drag: true, wheel: false }, zoom: { controls: false, wheel: false, startScale: big },
      grid: { spacing: 28, length: 2, colour: SKIN === 'dusk' ? 'rgba(255,255,255,.08)' : 'rgba(60,100,180,.12)', snap: true } });
    window.addEventListener('resize', function () { Blockly.svgResize(ws); fit(); });
    return ws;
  }
  /* a tap on a block in the list adds it. Dragging still works */
  function tapFlyout(add) {
    var f = ws.getFlyout && ws.getFlyout(); if (!f) return;
    f.getWorkspace().addChangeListener(function (e) { if (e.type !== 'click' || e.targetType !== 'block') return; var b = f.getWorkspace().getBlockById(e.blockId); if (b) add(b.getRootBlock().type); });
  }
  /* numbers are typed on big keys of our own, because the iPad's box for them is small and covers the script */
  Blockly.FieldNumber.prototype.showEditor_ = function () {
    var f = this, v = String(f.getValue()), fresh = true, low = f.getMin(), high = f.getMax(), neg = low < 0, old = $('.ce-num'); if (old) old.remove();
    var e = mk('div', 'ce-num', '<div class="box"><div class="scrn"><button type="button" data-k="dec">−</button><output></output><button type="button" data-k="inc">+</button></div><div class="keys">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button type="button" data-k="' + n + '">' + n + '</button>'; }).join('') + '<button type="button" data-k="neg"' + (neg ? '' : ' disabled') + '>+/−</button><button type="button" data-k="0">0</button><button type="button" data-k="del" title="Rub out"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 5H9l-7 7 7 7h12zM17 9l-6 6M11 9l6 6"/></svg></button></div><button type="button" class="ok" data-k="ok">Done</button></div>');
    var out = $('output', e); function show() { out.textContent = v === '' || v === '-' ? (v === '-' ? '−' : '0') : v.replace('-', '−'); } function set(n) { v = String(Math.max(low, Math.min(high, n))); }
    function shut() { var n = parseFloat(v); if (!isNaN(n)) { set(n); f.setValue(+v); } e.remove(); }
    e.addEventListener('click', function (ev) {
      if (ev.target === e) { shut(); return; } var b = ev.target.closest('button'); if (!b) return; var k = b.dataset.k, n = parseFloat(v) || 0;
      if (k === 'ok') { shut(); return; } if (k === 'inc') set(n + 1); else if (k === 'dec') set(n - 1); else if (k === 'neg') v = v.charAt(0) === '-' ? v.slice(1) : '-' + (fresh && n === 0 ? '' : v); else if (k === 'del') v = fresh ? '' : v.slice(0, -1); else { if (fresh || v === '0') v = v === '-' ? '-' + k : k; else if (v.replace('-', '').length < 3) v += k; } fresh = false; show();
    });
    show(); root.appendChild(e);
  };
  function fit() { if (MODE_API.fit) MODE_API.fit(); }
  function chainOf(b) { var a = []; while (b) { a.push(b); b = b.getNextBlock(); } return a; }
  function hl(b) { try { b.select(); } catch (e) {} }
  function unhl() { try { Blockly.common.setSelected(null); } catch (e) {} [].forEach.call(root.querySelectorAll('.blocklySelected'), function (e) { e.classList.remove('blocklySelected'); }); }

  var MODE_API = {};
  window.CE_CORE = { $: $, mk: mk, wait: wait, save: save, load: load, say: say, inject: inject, tapFlyout: tapFlyout, chainOf: chainOf, hl: hl, unhl: unhl,
    get ws() { return ws; }, get token() { return token; }, nextToken: function () { return ++token; }, root: root, elStage: elStage, elBrief: elBrief, elTap: elTap, elTabs: elTabs,
    pk: pk, btnGo: btnGo, btnStop: btnStop, btnReset: btnReset, LES: LES, CFG: CFG, KEY: KEY, unit: unit, lessonNo: lessonNo, setApi: function (a) { MODE_API = a; }, params: params };
  window.CE_START = function () { MODE_API.start(); if (window.ResizeObserver) new ResizeObserver(fit).observe(elStage); };
})();
