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
  var pname = ''; try { pname = (localStorage.getItem('ce:name') || '').trim().toLowerCase().replace(/[^a-z0-9]/g, ''); } catch (e) {}
  var pk = 'ce:' + (pname ? pname + ':' : '');
  var KEY = pk + unit + ':' + lessonNo;
  var root = document.getElementById('ce');
  var ws, token = 0, running = false, hasRun = false;

  function $(s, r) { return (r || document).querySelector(s); }
  function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  var FN = 'https://jpbehlvbrbalrrvmxsnn.supabase.co/functions/v1/coding-saves', AK = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpwYmVobHZicmJhbHJydm14c25uIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE0ODUxNjAsImV4cCI6MjA5NzA2MTE2MH0.g5feQT5m9sQcKMK_R98nHxIpwMc5w27PdvCkx8PzvMg';
  var cls = ''; try { cls = (localStorage.getItem('ce:class') || '').trim().toLowerCase().replace(/[^a-z0-9]/g, ''); } catch (e) {}
  var remoteOn = function () { return cls.length >= 2 && pname.length >= 1; };
  var pend = {}, tmr = null, status = null;
  function api(body) { return fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: AK, Authorization: 'Bearer ' + AK }, body: JSON.stringify(Object.assign({ class_code: cls, pupil: pname }, body)) }).then(function (r) { if (!r.ok) throw new Error('x'); return r.json(); }); }
  function setStatus(t) { if (status) status.textContent = t; }
  function flush() {
    tmr = null; var keys = Object.keys(pend); if (!keys.length || !remoteOn()) return;
    var batch = pend; pend = {}; setStatus('Saving...');
    Promise.all(keys.map(function (k) { return api({ op: 'put', slot: k, data: batch[k] }); })).then(function () { setStatus('Saved'); }).catch(function () { keys.forEach(function (k) { if (!(k in pend)) pend[k] = batch[k]; }); setStatus('Saved on this iPad only'); tmr = setTimeout(flush, 15000); });
  }
  function save(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
    if (remoteOn() && k.indexOf(pk) === 0) { pend[k.slice(pk.length)] = v; if (!tmr) tmr = setTimeout(flush, 1500); }
  }
  function pull() {
    if (!remoteOn()) return Promise.resolve();
    return Promise.race([api({ op: 'get' }), new Promise(function (_, rej) { setTimeout(rej, 3000); })]).then(function (r) {
      (r.saves || []).forEach(function (x) { try { if (localStorage.getItem(pk + x.slot) === null) localStorage.setItem(pk + x.slot, JSON.stringify(x.data)); } catch (e) {} });
    }).catch(function () {});
  }
  function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function icon(name, size) { return (CFG.icons && CFG.icons[name]) || ''; }

  /* ---------- layout ---------- */
  root.innerHTML =
    '<header class="ce-top"><a class="back" href="' + CFG.hub + '">' + CFG.icons.back + 'Unit</a><h1></h1><span class="ce-st"></span><input class="ce-class" type="text" maxlength="12" placeholder="Class code" aria-label="Class code"><input class="ce-name" type="text" maxlength="12" placeholder="Your name" aria-label="Your name"><div class="ce-lv"></div></header>' +
    '<main class="ce-main"><section class="ce-left"><div class="ce-brief panel"></div><div class="ce-stagewrap panel"></div>' +
    '<div class="ce-bar"><button class="go" type="button"></button><button class="stop" type="button">Stop</button><button class="reset" type="button">Reset</button></div>' +
    '<div class="ce-msg panel"></div></section>' +
    '<section class="ce-right panel"><div class="ce-tabs"></div><div id="ce-ws"></div><div class="ce-tap" hidden></div></section></main>';
  var elTitle = $('h1', root), elBrief = $('.ce-brief', root), elStage = $('.ce-stagewrap', root), elMsg = $('.ce-msg', root), elTap = $('.ce-tap', root), elTabs = $('.ce-tabs', root);
  var btnGo = $('.go', root), btnStop = $('.stop', root), btnReset = $('.reset', root);
  elTitle.textContent = LES.title;
  status = $('.ce-st', root);
  var nm = $('.ce-name', root), cc = $('.ce-class', root); try { nm.value = localStorage.getItem('ce:name') || ''; cc.value = localStorage.getItem('ce:class') || ''; } catch (e) {}
  [[nm, 'ce:name'], [cc, 'ce:class']].forEach(function (x) { x[0].addEventListener('change', function () { try { localStorage.setItem(x[1], x[0].value); } catch (e) {} location.reload(); }); });
  if (!remoteOn()) setStatus('Add a class code and name to save work');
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
  window.CE_START = function () { pull().then(function () { MODE_API.start(); if (window.ResizeObserver) new ResizeObserver(fit).observe(elStage); if (remoteOn()) setStatus('Saved'); }); };
})();
