/* The block editor every ride uses. Tap a block to add it, drag it to where it should go, or drag it back to the dark side to throw it away.
   EDITOR.open({ blocks: { key: { t: words, d: icon path, c: colour, e: edge, num: [low, high, start], pre: '£', after: [one, many], mouth: true } }, hat, code, max, check, change, wrap })
   A script is a list of { k: key, n: number, in: [blocks inside] }. When wrap is set, the script is the older kind: a list of keys, with a list inside it for each join. */
(function () {
  'use strict';
  function $(i) { return document.getElementById(i); }
  var O = null, code = [], flat = [], team = [], nodes = [], marked = [], bad = null, locked = false, D = null, cur = null, pick = null, mark = document.createElement('div'); mark.className = 'mark';
  function def(k) { return O.blocks[k]; } function mouth(k) { return !!def(k).mouth || k === O.wrap; }
  function fresh(k) { var q = { k: k }; if (def(k).num) q.n = def(k).num[2]; if (mouth(k)) q.in = []; return q; }
  function words(k, n) { var b = def(k); return '<svg viewBox="0 0 30 30"><path d="' + b.d + '"/></svg><span>' + b.t + '</span>' + (b.num ? '<b class="num">' + (b.pre || '') + n + '</b>' : '') + (b.after ? '<span>' + b.after[n === 1 ? 0 : 1] + '</span>' : ''); }
  function blk(q) { if (typeof q === 'string') q = fresh(q); var b = def(q.k), d = document.createElement('div'); d.className = 'blk'; d.dataset.k = q.k; d.node = q; d.style.setProperty('--c', b.c); d.style.setProperty('--c2', b.e); if (mouth(q.k)) { d.classList.add('c'); d.innerHTML = '<div class="hd">' + words(q.k, q.n) + '</div><div class="mouth"></div><div class="ft"></div>'; } else d.innerHTML = words(q.k, q.n); return d; }
  function read(l) { return l.map(function (q) { return typeof q === 'string' ? fresh(q) : Array.isArray(q) ? { k: O.wrap, in: read(q) } : { k: q.k, n: q.n, in: q.in ? read(q.in) : undefined }; }); }
  function give(l) { return l.map(function (q) { return O.old ? q.in ? give(q.in) : q.k : q.in ? { k: q.k, n: q.n, in: give(q.in) } : { k: q.k, n: q.n }; }); }
  function count(l) { return (l || code).reduce(function (n, q) { return n + 1 + (q.in ? count(q.in) : 0); }, 0); }
  function say(t) { $('say').hidden = !t; $('say').textContent = t || ''; }
  function draw(snap, quiet) {
    unpick(); flat = []; team = []; nodes = []; var g = 0; (function walk(l, t) { l.forEach(function (q) { if (O.old && q.in) { walk(q.in, ++g); return; } nodes.push(q); flat.push(q.k); team.push(t); if (q.in) walk(q.in, t); }); })(code, 0);
    bad = O.check ? O.check(flat, team, give(code)) : null; var l = $('list'), h = document.createElement('div'); l.innerHTML = ''; l.list = code; h.className = 'blk hat'; h.innerHTML = '<svg viewBox="0 0 30 30"><path d="M7 27V4M7 5h16l-4 5 4 5H7"/></svg><span>' + O.hat + '</span>'; l.appendChild(h);
    if (cur && !cur.list) cur = null; (function put(list, box) { if (cur && cur.list === list && !cur.node && !(list === code && !code.length)) box.appendChild(bar()); list.forEach(function (q, j) { var b = blk(q), i = nodes.indexOf(q); if (i > -1) b.dataset.n = i; if (i > -1 && bad && i > bad.i) b.classList.add('unlaid'); if (i > -1 && bad && i === bad.i) b.classList.add('oops'); if (i > -1 && marked.indexOf(i) > -1) b.classList.add('look'); if (q === snap) b.classList.add('snap'); if (q.in) { b.children[1].list = q.in; put(q.in, b.children[1]); } box.appendChild(b); if (cur && cur.list === list && cur.node === q && !(list === code && j === code.length - 1)) box.appendChild(bar()); }); })(code, l);
    say(bad ? bad.t : ''); $('go').disabled = !!bad || !flat.length && !O.blank; if (!quiet && O.change) O.change(give(code), flat, team);
  }
  /* the line that shows where the next tapped block will go, whenever that isn't the end */
  function bar() { var d = document.createElement('div'); d.className = 'cur'; return d; }

  /* ---------- changing a number ---------- */
  function unpick() { if (pick) { pick.remove(); pick = null; } }
  function number(b) { var q = b.node, r = b.querySelector('.num').getBoundingClientRect(), n = def(q.k).num, h = ''; unpick(); pick = document.createElement('div'); pick.id = 'pick'; for (var i = n[0]; i <= n[1]; i++) h += '<button type="button"' + (i === q.n ? ' class="on"' : '') + ' data-v="' + i + '">' + (def(q.k).pre || '') + i + '</button>'; pick.innerHTML = h; document.body.appendChild(pick); var w = pick.offsetWidth, t = pick.offsetHeight; pick.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; pick.style.top = Math.min(innerHeight - t - 10, r.bottom + t + 14 < innerHeight ? r.bottom + 10 : Math.max(8, r.top - t - 10)) + 'px'; pick.onclick = function (e) { var x = e.target.closest('button'); if (!x) return; q.n = +x.dataset.v; marked = []; draw(q); }; }

  /* ---------- tapping and dragging ---------- */
  document.addEventListener('pointerdown', function (e) { if (!O || locked || D) return; if (pick && !e.target.closest('#pick')) { unpick(); } var b = e.target.closest('.blk'); if (!b || b.classList.contains('hat') || !b.closest('#pal,#list')) { D = e.target.closest('#work') ? { id: e.pointerId, empty: true, x: e.clientX, y: e.clientY } : null; return; } var r = b.getBoundingClientRect(); D = { id: e.pointerId, b: b, q: b.node, mine: !!b.closest('#list'), num: !!e.target.closest('.num'), foot: !!e.target.closest('.ft'), x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, go: false, to: null }; });
  function kids(box) { return [].filter.call(box.children, function (q) { return q.node && !q.classList.contains('gone'); }); }
  document.addEventListener('pointermove', function (e) {
    if (!D || e.pointerId !== D.id || D.empty) return; if (!D.go) { if (Math.hypot(e.clientX - D.x, e.clientY - D.y) < 8) return; D.go = true; D.f = D.b.cloneNode(true); D.f.classList.add('held'); D.f.classList.remove('snap'); document.body.appendChild(D.f); [].forEach.call(document.querySelectorAll('.cur'), function (c) { c.remove(); }); if (D.mine) { D.b.classList.add('gone'); document.body.classList.add('bin'); } }
    D.f.style.transform = 'translate(' + (e.clientX - D.dx) + 'px,' + (e.clientY - D.dy) + 'px)'; var w = $('work').getBoundingClientRect(), inn = e.clientX > w.left - 20 && e.clientX < w.right + 30 && e.clientY > w.top - 40 && e.clientY < w.bottom + 20; mark.remove(); D.to = null; if (!inn) return;
    /* the middle of the first line of the block being held decides where it goes, looking inside each wrap in turn */
    var y = e.clientY - D.dy + 24, box = $('list'), found = true, none = D.q.k === O.wrap; while (found && !none) { found = false; kids(box).some(function (q) { if (!q.node.in) return false; var a = q.children[0].getBoundingClientRect(), z = q.children[2].getBoundingClientRect(); if (y > a.top + a.height * .5 && y < z.top + z.height * .7) { box = q.children[1]; found = true; return true; } return false; }); }
    var all = kids(box), n = 0; while (n < all.length) { var q = all[n].getBoundingClientRect(); if (y < q.top + (all[n].node.in ? 24 : q.height / 2)) break; n++; } D.to = { list: box.list, before: n < all.length ? all[n].node : null }; if (n < all.length) box.insertBefore(mark, all[n]); else box.appendChild(mark);
    if (e.clientY > w.bottom - 46) $('work').scrollTop += 8; else if (e.clientY < w.top + 46) $('work').scrollTop -= 8;
  });
  function take(l, q) { var i = l.indexOf(q); if (i > -1) { l.splice(i, 1); return true; } return l.some(function (z) { return z.in && take(z.in, q); }); }
  function home(l, q) { if (l.indexOf(q) > -1) return l; for (var i = 0; i < l.length; i++) { var r = l[i].in && home(l[i].in, q); if (r) return r; } return null; }
  function room() { if (count() < O.max) return true; say('You’ve used all ' + O.max + ' blocks. ' + (O.full || 'Take one out if you want to add another.')); return false; }
  function show(q) { var b = [].filter.call($('list').querySelectorAll('.blk'), function (z) { return z.node === q; })[0], w = $('work').getBoundingClientRect(); if (!b) return; var r = b.getBoundingClientRect(); if (r.bottom > w.bottom - 30) $('work').scrollTop += r.bottom - w.bottom + 60; else if (r.top < w.top + 6) $('work').scrollTop -= w.top - r.top + 30; }
  function drop(e, off) {
    if (!D || e.pointerId !== D.id) return; var d = D, q; D = null; mark.remove(); if (d.f) d.f.remove(); document.body.classList.remove('bin'); if (d.empty) { if (!off && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8 && cur) { cur = null; draw(null, true); } return; } if (off) { draw(null, true); return; }
    if (!d.go) {
      if (d.mine) { if (d.num) { number(d.b); return; } if (O.old && !d.q.in) return; cur = d.q.in && !d.foot ? { list: d.q.in, node: null } : { list: home(code, d.q), node: d.q }; draw(null, true); return; }
      if (!room()) return; marked = []; q = fresh(d.q.k); if (q.k === O.wrap && cur && cur.list !== code) cur = null; var l = cur ? cur.list : code; l.splice(cur ? cur.node ? l.indexOf(cur.node) + 1 : 0 : l.length, 0, q); cur = q.in ? { list: q.in, node: null } : cur ? { list: l, node: q } : null; draw(q); show(q); return;
    }
    if (!d.mine && (!d.to || !room())) return; marked = []; q = d.mine ? d.q : fresh(d.q.k); if (d.mine) { if (d.to && d.to.before === q) d.to = null; take(code, q); }
    if (d.to) { var t = d.to.list, i = d.to.before ? t.indexOf(d.to.before) : t.length; if (!O.old && !d.mine && q.in && q.k !== O.wrap && d.to.before) q.in = t.splice(i);      /* like Scratch, a new repeat dropped above some blocks wraps round them */
      t.splice(i, 0, q); cur = q.in && !q.in.length ? { list: q.in, node: null } : null; } else cur = null; draw(q);
  }
  window.addEventListener('pointerup', function (e) { drop(e); }); window.addEventListener('pointercancel', function (e) { drop(e, true); });
  window.EDITOR = {
    open: function (o) { O = o; O.old = !Object.keys(o.blocks).some(function (k) { return o.blocks[k].num; }); code = read(o.code); marked = []; cur = null; locked = false; $('pal').innerHTML = ''; Object.keys(o.blocks).forEach(function (k) { $('pal').appendChild(blk(k)); }); $('pal').scrollTop = $('work').scrollTop = 0; draw(); },
    mark: function (l) { marked = l; draw(null, true); if (l.length && nodes[l[0]]) show(nodes[l[0]]); }, lock: function (v) { locked = v; unpick(); document.body.classList.toggle('running', v); },
    now: function (i) { [].forEach.call($('list').querySelectorAll('[data-n]'), function (b) { var on = +b.dataset.n === i; b.classList.toggle('now', on); if (on) { var w = $('work').getBoundingClientRect(), r = (b.classList.contains('c') ? b.children[0] : b).getBoundingClientRect(); if (r.bottom > w.bottom - 10) $('work').scrollTop += r.bottom - w.bottom + 40; else if (r.top < w.top + 6) $('work').scrollTop -= w.top - r.top + 30; } }); },
    code: function () { return give(code); }, flat: function () { return flat; }, team: function () { return team; }, count: function () { return count(); }, blk: function (k) { return blk(k); }, set: function (c) { cur = null; code = read(c); draw(); }
  };
})();
