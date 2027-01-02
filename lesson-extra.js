/* Shared by the Spring 1 lessons. Load it last.
   It fills the slide with what's on it, puts the quiz answers in a different order each time, tucks the screen buttons away, and adds the question on iPads. */
(function () {
  'use strict';
  var D = document, W = 1440, H = 660;
  /* ---------- quiz answers, in a new order every time the lesson opens ---------- */
  [].forEach.call(D.querySelectorAll('.opts'), function (o) { var l = [].slice.call(o.children), i, j, t; for (i = l.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = l[i]; l[i] = l[j]; l[j] = t; } l.forEach(function (e) { o.appendChild(e); }); });
  /* ---------- the question on iPads ---------- */
  var me = (/([^\/]+?)(\.html)?$/.exec(location.pathname) || [])[1], ex = D.querySelector('.exit-q');
  if (ex && me) { var a = D.createElement('a'); a.className = 'bt askb'; a.setAttribute('data-over', ''); a.href = 'quick-board.html?l=' + me; a.textContent = 'Ask on iPads'; ex.parentNode.insertBefore(a, ex); ex.parentNode.classList.add('hasask'); }
  /* ---------- full screen and reduce motion live behind one button ---------- */
  var top = D.querySelector('.top'), rms = top ? [].slice.call(top.querySelectorAll('.rm')) : [];
  if (rms.length) {
    var box = D.createElement('div'), b = D.createElement('button'), m = D.createElement('div'); box.className = 'scrm'; b.type = 'button'; b.className = 'rm dot'; b.title = 'Screen options'; b.innerHTML = '<svg class="i" viewBox="0 0 256 256" aria-hidden="true"><path d="M140,128a12,12,0,1,1-12-12A12,12,0,0,1,140,128Zm56-12a12,12,0,1,0,12,12A12,12,0,0,0,196,116ZM60,116a12,12,0,1,0,12,12A12,12,0,0,0,60,116Z" stroke="currentColor" stroke-width="14"/></svg>';
    m.className = 'scrl'; m.hidden = true; rms.forEach(function (r) { m.appendChild(r); }); box.appendChild(b); box.appendChild(m); top.appendChild(box);
    b.onclick = function (e) { e.stopPropagation(); m.hidden = !m.hidden; }; D.addEventListener('click', function (e) { if (!box.contains(e.target) || e.target.closest('.scrl .rm')) m.hidden = true; });
  }
  /* ---------- make the slide as big as the space allows ----------
     The heading stays one size. Everything under it grows together until it reaches the bottom or the side. */
  var MAX = 1.34;
  function wrap(p) {
    var h = p.querySelector(':scope > h2') || p.querySelector(':scope > .exit-q'); if (!h || p.querySelector('.al-split,[style*="position:absolute"]')) return null;
    var f = D.createElement('div'); f.className = 'fitb'; while (h.nextSibling) f.appendChild(h.nextSibling); p.appendChild(f); return [p, h, f];
  }
  function size(x) {
    var p = x[0], h = x[1], f = x[2], cs = getComputedStyle(h), y = h.offsetTop + h.offsetHeight + parseFloat(cs.marginBottom), room = H - y, z;
    for (z = MAX; z > .84; z -= .02) { f.style.width = W / z + 'px'; f.style.height = 'auto'; if (f.scrollHeight * z <= room && f.scrollWidth <= Math.ceil(W / z) + 8 && !clipped(f)) break; }
    if (z <= .84) { z = 1; f.style.width = W + 'px'; } f.style.transform = Math.abs(z - 1) < .01 ? '' : 'scale(' + z.toFixed(2) + ')'; f.dataset.z = z.toFixed(2);
  }
  /* anything that can't wrap, such as a line of code, mustn't be pushed out of its column */
  function clipped(f) { var r = f.getBoundingClientRect(); return [].some.call(f.querySelectorAll('.blk,.sblk,.bt,.tbl,.make2,.vm,.qrlink,.rb-col,.rb-cmd,.sd-col'), function (e) { var q = e.getBoundingClientRect(), u = (e.parentNode.closest('.split > *,.grid > *,.rb,.sc,.sx,.sf') || f).getBoundingClientRect(); return q.width && (q.right > u.right + 2 || q.right > r.right + 2); }); }
  var L = [].map.call(D.querySelectorAll('.part'), wrap).filter(Boolean);
  function all() { L.forEach(size); } window.LESSON_FIT = all; all(); if (D.fonts && D.fonts.ready) D.fonts.ready.then(all); addEventListener('load', all);
  var st = D.createElement('style'); st.textContent = '.title-pic{position:absolute;right:0;top:120px;width:500px;max-height:520px;object-fit:contain;z-index:2}.fitb .tap{font-size:28px}.fitb{transform-origin:0 0;position:relative}.scrm{position:relative}.rm.dot{width:64px;padding:0;display:grid;place-items:center;font-size:36px}.scrl{position:absolute;right:0;top:66px;z-index:9;display:grid;gap:10px;padding:14px;border-radius:22px;background:#fff;box-shadow:0 18px 50px rgba(0,10,30,.35)}.scrl[hidden]{display:none}.scrl .rm,.scrl .rm:hover{width:100%;justify-content:center;white-space:nowrap;color:#12203a;background:#e9effa;border:0;text-shadow:none}.hasask{position:absolute}.askb{position:absolute;right:0;top:0;text-decoration:none;color:inherit;min-height:72px}.hasask>.exit-q{padding-right:280px}'; D.head.appendChild(st);
})();
