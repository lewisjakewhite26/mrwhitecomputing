/* Full screen for the Spring 1 slides. It adds a button to the top bar, and opens the coding tool or the game on top of the slides, because going to another page always ends full screen. Load it after the lesson engine. */
(function () {
  'use strict';
  var D = document, R = D.documentElement, ask = R.requestFullscreen || R.webkitRequestFullscreen, out = D.exitFullscreen || D.webkitExitFullscreen, able = ask && out && (D.fullscreenEnabled || D.webkitFullscreenEnabled);
  function full() { return D.fullscreenElement || D.webkitFullscreenElement; }
  function ic(p) { return '<svg class="i" viewBox="0 0 256 256" aria-hidden="true"><path d="' + p + '"/></svg>'; }
  var OUT = 'M220,48V88a12,12,0,0,1-24,0V60H168a12,12,0,0,1,0-24h40A12,12,0,0,1,220,48ZM88,196H60V168a12,12,0,0,0-24,0v40a12,12,0,0,0,12,12H88a12,12,0,0,0,0-24Zm120-40a12,12,0,0,0-12,12v28H168a12,12,0,0,0,0,24h40a12,12,0,0,0,12-12V168A12,12,0,0,0,208,156ZM88,36H48A12,12,0,0,0,36,48V88a12,12,0,0,0,24,0V60H88a12,12,0,0,0,0-24Z', IN = 'M148,96V48a12,12,0,0,1,24,0V84h36a12,12,0,0,1,0,24H160A12,12,0,0,1,148,96ZM96,148H48a12,12,0,0,0,0,24H84v36a12,12,0,0,0,24,0V160A12,12,0,0,0,96,148Zm112,0H160a12,12,0,0,0-12,12v48a12,12,0,0,0,24,0V172h36a12,12,0,0,0,0-24ZM96,36A12,12,0,0,0,84,48V84H48a12,12,0,0,0,0,24H96a12,12,0,0,0,12-12V48A12,12,0,0,0,96,36Z';
  var top = D.querySelector('.top'), rm = D.getElementById('rm');
  if (able && top) {
    var b = D.createElement('button'); b.type = 'button'; b.className = 'rm fs'; top.insertBefore(b, rm || null);
    b.onclick = function () { try { var p = full() ? out.call(D) : ask.call(R); if (p && p.catch) p.catch(function () {}); } catch (e) {} };
    var show = function () { b.innerHTML = full() ? ic(IN) + 'Leave full screen' : ic(OUT) + 'Full screen'; };
    D.addEventListener('fullscreenchange', show); D.addEventListener('webkitfullscreenchange', show); show();
  }
  /* the tool, over the slides */
  var box = null;
  function shut() { if (box) { box.remove(); box = null; } }
  D.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="code-engine.html"],a[href*="school-course.html"],a[data-over]'); if (!a) return; e.preventDefault(); shut();
    box = D.createElement('div'); box.className = 'toolbox'; box.innerHTML = '<button type="button" class="tback">Back to the slides</button><iframe title="' + (/code-engine/.test(a.href) ? 'Coding tool' : 'Game') + '" allow="fullscreen"></iframe>'; box.querySelector('iframe').src = a.href; box.querySelector('.tback').onclick = shut; D.body.appendChild(box);
  });
  /* keys belong to the tool while it's open, so the slides don't move underneath it */
  addEventListener('keydown', function (e) { if (box) { if (e.key === 'Escape') shut(); e.stopImmediatePropagation(); } }, true);
  var st = D.createElement('style'); st.textContent = '.rm.fs{display:inline-flex;align-items:center;gap:12px;white-space:nowrap}.rm.fs .i{font-size:26px}.toolbox{position:fixed;inset:0;z-index:50;display:flex;flex-direction:column;background:#0c1c2c}.toolbox iframe{flex:1;width:100%;border:0}.tback{flex:none;height:46px;border:0;background:#fff;color:#12203a;font:650 18px system-ui,sans-serif;cursor:pointer}.game img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:24px}.game p{margin-top:18px;font-size:34px;line-height:1.25}.make2{display:flex;align-items:center;gap:26px}.make2 .bt{min-height:76px;padding:0 22px;font-size:27px;text-decoration:none;white-space:nowrap;color:inherit}.qrlink{display:block;flex:none;padding:18px;border-radius:20px;background:#fff}.qrlink canvas,.qrlink img{display:block}'; D.head.appendChild(st);
})();
