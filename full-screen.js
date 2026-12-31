/* Full screen for the whole page, so the browser bars go and everything else stays where it was. Any element with data-full gets the button. */
(function () {
  'use strict';
  var D = document, R = D.documentElement, ask = R.requestFullscreen || R.webkitRequestFullscreen, out = D.exitFullscreen || D.webkitExitFullscreen, able = D.fullscreenEnabled || D.webkitFullscreenEnabled; if (!ask || !able) return;   // iPhones have no full screen for web pages
  var OUT = 'M220,48V88a12,12,0,0,1-24,0V60H168a12,12,0,0,1,0-24h40A12,12,0,0,1,220,48ZM88,196H60V168a12,12,0,0,0-24,0v40a12,12,0,0,0,12,12H88a12,12,0,0,0,0-24Zm120-40a12,12,0,0,0-12,12v28H168a12,12,0,0,0,0,24h40a12,12,0,0,0,12-12V168A12,12,0,0,0,208,156ZM88,36H48A12,12,0,0,0,36,48V88a12,12,0,0,0,24,0V60H88a12,12,0,0,0,0-24Z', IN = 'M148,96V48a12,12,0,0,1,24,0V84h36a12,12,0,0,1,0,24H160A12,12,0,0,1,148,96ZM96,148H48a12,12,0,0,0,0,24H84v36a12,12,0,0,0,24,0V160A12,12,0,0,0,96,148Zm112,0H160a12,12,0,0,0-12,12v48a12,12,0,0,0,24,0V172h36a12,12,0,0,0,0-24ZM96,36A12,12,0,0,0,84,48V84H48a12,12,0,0,0,0,24H96a12,12,0,0,0,12-12V48A12,12,0,0,0,96,36Z';
  function full() { return D.fullscreenElement || D.webkitFullscreenElement; }
  var all = [].map.call(D.querySelectorAll('[data-full]'), function (h) { var b = D.createElement('button'); b.type = 'button'; b.className = 'fullb'; b.innerHTML = '<svg viewBox="0 0 256 256" aria-hidden="true"><path/></svg>'; h.appendChild(b); b.onclick = function () { try { var p = full() ? out.call(D) : ask.call(R); if (p && p.catch) p.catch(function () {}); } catch (x) {} }; return b; });
  function show() { var v = !!full(); all.forEach(function (b) { b.querySelector('path').setAttribute('d', v ? IN : OUT); b.setAttribute('aria-label', v ? 'Leave full screen' : 'Full screen'); }); }
  D.addEventListener('fullscreenchange', show); D.addEventListener('webkitfullscreenchange', show); show();
})();
