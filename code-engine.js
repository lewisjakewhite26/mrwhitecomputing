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
  /* Work is saved on this iPad only. There are no names, and nothing goes online */
  var pk = 'ce:'; try { localStorage.removeItem('ce:name'); localStorage.removeItem('ce:class'); } catch (e) {}
  var KEY = pk + unit + ':' + lessonNo;
  var root = document.getElementById('ce');
  var ws, token = 0, running = false, hasRun = false;

  function $(s, r) { return (r || document).querySelector(s); }
  function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  var wiped = false;
  function save(k, v) { if (wiped) return; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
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
    wiped = true; try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(pk + unit + ':') === 0) localStorage.removeItem(k); }); } catch (e) {} location.reload();
  });
  function say(t, kind, extra) { elMsg.className = 'ce-msg panel ' + (kind || ''); elMsg.innerHTML = '<span>' + t + '</span>' + (extra || ''); }
  // lesson buttons
  var lv = $('.ce-lv', root);
  Object.keys(CFG.lessons).forEach(function (n) {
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
      fontStyle: { family: 'Inter, system-ui, sans-serif', weight: '650', size: MODE === 'maze' ? 14 : 12 } });
  }
  function inject(toolbox) {
    ws = Blockly.inject('ce-ws', { renderer: 'zelos', theme: theme(), media: 'vendor/blockly/media/', sounds: false, toolbox: toolbox, trashcan: true,
      move: { scrollbars: true, drag: true, wheel: false }, zoom: { controls: false, wheel: false, startScale: MODE === 'maze' ? ((innerHeight <= 800 && innerWidth > innerHeight) ? 1.1 : 1.35) : 0.85 },
      grid: { spacing: 28, length: 2, colour: SKIN === 'dusk' ? 'rgba(255,255,255,.08)' : 'rgba(60,100,180,.12)', snap: true } });
    window.addEventListener('resize', function () { Blockly.svgResize(ws); fit(); });
    return ws;
  }
  function fit() { if (MODE_API.fit) MODE_API.fit(); }
  function chainOf(b) { var a = []; while (b) { a.push(b); b = b.getNextBlock(); } return a; }
  function hl(b) { try { b.select(); } catch (e) {} }
  function unhl() { try { var x = Blockly.common.getSelected(); if (x && x.unselect) x.unselect(); } catch (e) {} }

  var MODE_API = {};
  window.CE_CORE = { $: $, mk: mk, wait: wait, save: save, load: load, say: say, inject: inject, chainOf: chainOf, hl: hl, unhl: unhl,
    get ws() { return ws; }, get token() { return token; }, nextToken: function () { return ++token; }, root: root, elStage: elStage, elBrief: elBrief, elTap: elTap, elTabs: elTabs,
    pk: pk, btnGo: btnGo, btnStop: btnStop, btnReset: btnReset, LES: LES, CFG: CFG, KEY: KEY, unit: unit, lessonNo: lessonNo, setApi: function (a) { MODE_API = a; }, params: params };
  window.CE_START = function () { MODE_API.start(); if (window.ResizeObserver) new ResizeObserver(fit).observe(elStage); };
})();
