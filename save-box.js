/* The laptop's side. Keeps children's work in this browser and gives it back when they scan again. Any page that loads this can do the listening, and only one does at a time.
   Everything here stays on the laptop: classes have a label Mr White types, and work is filed under a number. */
(function () {
  'use strict';
  var N = window.SAVENET, NAME = 'hb-saves', DB = null, OLDS = 6, GAP = 6e5, seen = {}, passes = {}, line = null, state = { on: false, mine: false }, subs = [], BC = window.BroadcastChannel ? new BroadcastChannel('hb-saves') : null;
  function db() { return DB || (DB = new Promise(function (ok, no) { var r = indexedDB.open(NAME, 1); r.onupgradeneeded = function () { r.result.createObjectStore('classes', { keyPath: 'id' }); r.result.createObjectStore('work', { keyPath: 'key' }); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { DB = null; no(r.error); }; })); }
  function tx(store, mode, f) { return db().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction(store, mode), r = f(t.objectStore(store)); t.oncomplete = function () { ok(r && r.result); }; t.onerror = t.onabort = function () { no(t.error); }; }); }); }
  function all(s) { return tx(s, 'readonly', function (o) { return o.getAll(); }); }
  function one(k) { return tx('work', 'readonly', function (o) { return o.get(k); }); }
  function tell(what) { subs.forEach(function (f) { f(what); }); } function shout(what) { tell(what); if (BC) BC.postMessage(what); }
  if (BC) BC.onmessage = function (e) { var m = e.data; if (m.t === 'state' && !state.mine) { state.on = m.on; tell(m); } else if (m.t === 'ask') { if (state.mine) BC.postMessage({ t: 'state', on: state.on, seen: seen }); } else if (m.t === 'classes') { if (state.mine) restart(); tell(m); } else tell(m); if (m.seen && !state.mine) seen = m.seen; };
  function classes() { return all('classes').then(function (l) { return l.sort(function (a, b) { return a.name.localeCompare(b.name, 'en', { numeric: true }); }); }); }
  function addClass(name) { name = String(name).trim().slice(0, 30); var c = { id: N.rand(6), name: name, k: N.rand(18), made: Date.now() }; return tx('classes', 'readwrite', function (o) { return o.put(c); }).then(function () { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); if (state.mine) restart(); shout({ t: 'classes' }); return c; }); }

  /* ---------- keeping a piece of work ----------
     An earlier copy goes to one side every ten minutes, and straight away if a different iPad starts sending, if the work's been cleared, or if the iPad hadn't seen the newest copy. */
  function file(c, m) {
    var key = c.id + '|' + m.n + '|' + m.u; return new Promise(function (ok, no) { db().then(function (d) { var t = d.transaction('work', 'readwrite'), s = t.objectStore('work'), g = s.get(key), w; g.onsuccess = function () {
      w = g.result || { key: key, cid: c.id, n: m.n, u: m.u, rev: 0, at: 0, olds: [] }; var now = Date.now(), same = JSON.stringify(w.data) === JSON.stringify(m.data);
      if (!same) { if (w.data && Object.keys(w.data).length && (!w.olds[0] || now - w.olds[0].put > GAP || w.dev !== m.id || m.wipe || m.rev !== w.rev)) { w.olds.unshift({ at: w.at, put: now, data: w.data }); w.olds.length = Math.min(w.olds.length, OLDS); } w.data = m.data; w.rev++; w.at = now; }
      w.dev = m.id; s.put(w);
    }; t.oncomplete = function () { ok(w); }; t.onerror = t.onabort = function () { no(t.error); }; }, no); });
  }
  var KEYS = /^\w{1,24}$/; function fine(m) { return m && typeof m === 'object' && /^[A-Za-z0-9]{6,20}$/.test(m.id) && m.n >= 1 && m.n <= 32 && m.n % 1 === 0 && /^(scene|game)$/.test(m.u); }
  function okData(d) { if (!d || typeof d !== 'object' || Array.isArray(d)) return false; var k = Object.keys(d), z = 0; return k.length <= 40 && k.every(function (x) { z += String(d[x]).length; return KEYS.test(x) && typeof d[x] === 'string'; }) && z < 160000; }
  function near(c, m) { var s = (seen[c.id] = seen[c.id] || {})[m.n + m.u]; return !!(s && s.id !== m.id && Date.now() - s.at < 15e4); }
  function mark(c, m) { seen[c.id] = seen[c.id] || {}; seen[c.id][m.n + m.u] = { id: m.id, at: Date.now(), n: m.n, u: m.u }; shout({ t: 'seen', seen: seen }); }
  /* one at a time, so two copies for the same number can't trip over each other */
  var turn = Promise.resolve(); function got(p, m) { turn = turn.then(function () { return handle(p, m); }).catch(function () {}); }
  function handle(p, m) {
    var c = p.c; if (!fine(m)) return; function back(o) { return N.post(p, p.dev(m.id), o).catch(function () {}); }
    if (m.t === 'hi') { var busy = near(c, m); return one(c.id + '|' + m.n + '|' + m.u).then(function (w) { if (!m.pick) mark(c, m); back({ t: 'here', n: m.n, u: m.u, busy: busy, rev: w ? w.rev : 0, at: w ? w.at : 0, data: w ? w.data : null }); }); }
    if (m.t === 'bye') { if (seen[c.id] && seen[c.id][m.n + m.u] && seen[c.id][m.n + m.u].id === m.id) { delete seen[c.id][m.n + m.u]; shout({ t: 'seen', seen: seen }); } return; }
    if (m.t === 'save' && okData(m.data)) return file(c, m).then(function (w) { mark(c, m); shout({ t: 'work', cid: c.id, n: m.n }); back({ t: 'got', q: m.q, rev: w.rev }); });
  }
  function run() {
    classes().then(function (l) { return Promise.all(l.map(function (c) { return passes[c.id] ? passes[c.id] : N.pass(c.k).then(function (p) { p.c = c; return (passes[c.id] = p); }); })); }).then(function (ps) {
      if (line) line.close(); line = null; if (!ps.length) { state.on = false; shout({ t: 'state', on: false }); return; }
      line = N.listen(ps.map(function (p) { return [p, p.inbox]; }), got, function (v) { state.on = v; shout({ t: 'state', on: v }); if (v) ps.forEach(function (p) { N.post(p, p.all, { t: 'up' }).catch(function () {}); }); });
    }).catch(function () { state.on = false; shout({ t: 'state', on: false }); });
  }
  function restart() { passes = {}; run(); }
  function start() {
    if (!N || !N.able || !window.indexedDB) return; function go() { state.mine = true; run(); return new Promise(function () {}); }
    if (navigator.locks) navigator.locks.request('hb-saves', go); else go(); if (BC) BC.postMessage({ t: 'ask' });
  }

  /* ---------- a copy of everything, as one file ---------- */
  function backup() { return Promise.all([all('classes'), all('work')]).then(function (r) { return JSON.stringify({ hartburn: 'saves', v: 1, made: Date.now(), classes: r[0], work: r[1] }); }); }
  /* loading a file keeps whichever copy of each piece of work is newer, and puts the other to one side */
  function load(text) {
    var d; try { d = JSON.parse(text); } catch (e) { return Promise.reject(new Error('file')); } if (!d || d.hartburn !== 'saves' || !Array.isArray(d.classes) || !Array.isArray(d.work)) return Promise.reject(new Error('file'));
    var cs = d.classes.filter(function (c) { return c && typeof c.id === 'string' && typeof c.k === 'string' && typeof c.name === 'string'; }), ids = {}; cs.forEach(function (c) { ids[c.id] = 1; });
    return tx('classes', 'readwrite', function (o) { cs.forEach(function (c) { o.put({ id: c.id, name: c.name.slice(0, 30), k: c.k, made: +c.made || 0 }); }); }).then(function () { return all('work'); }).then(function (have) {
      var by = {}; have.forEach(function (w) { by[w.key] = w; }); var put = d.work.filter(function (w) { return w && ids[w.cid] && w.key === w.cid + '|' + w.n + '|' + w.u && okData(w.data || {}) && Array.isArray(w.olds); }).map(function (w) { var h = by[w.key]; if (!h) return w; if (JSON.stringify(h.data) === JSON.stringify(w.data)) return h; var a = h.at >= w.at ? h : w, b = a === h ? w : h; a.olds = [{ at: b.at, put: Date.now(), data: b.data }].concat(a.olds).slice(0, OLDS); a.rev = Math.max(h.rev, w.rev) + 1; return a; });
      return tx('work', 'readwrite', function (o) { put.forEach(function (w) { o.put(w); }); }).then(function () { if (state.mine) restart(); shout({ t: 'classes' }); return put.length; });
    });
  }
  function older(key, i) { return one(key).then(function (w) { var o = w.olds[i]; if (!o) return; w.olds.splice(i, 1); w.olds.unshift({ at: w.at, put: Date.now(), data: w.data }); w.data = o.data; w.at = Date.now(); w.rev++; w.dev = ''; return tx('work', 'readwrite', function (s) { return s.put(w); }); }).then(function () { shout({ t: 'work' }); }); }
  function removeClass(id) { return all('work').then(function (l) { return tx('work', 'readwrite', function (o) { l.forEach(function (w) { if (w.cid === id) o.delete(w.key); }); }); }).then(function () { return tx('classes', 'readwrite', function (o) { o.delete(id); }); }).then(function () { if (state.mine) restart(); shout({ t: 'classes' }); }); }
  /* which class is in today. It's asked again each day, so one class's QR code can't be left up for the next */
  function day() { return new Date().toDateString(); }
  function pick(id) { try { if (id) localStorage.setItem('hb:class', JSON.stringify({ id: id, day: day() })); else localStorage.removeItem('hb:class'); } catch (e) {} shout({ t: 'pick' }); }
  function picked() { var p = null; try { p = JSON.parse(localStorage.getItem('hb:class')); } catch (e) {} if (!p || p.day !== day()) return Promise.resolve(null); return classes().then(function (l) { return l.filter(function (c) { return c.id === p.id; })[0] || null; }); }
  window.SAVEBOX = { start: start, classes: classes, add: addClass, remove: removeClass, pick: pick, picked: picked, work: function () { return all('work'); }, backup: backup, load: load, older: older, on: function (f) { subs.push(f); }, state: state, here: function (cid) { var s = seen[cid] || {}, n = {}; Object.keys(s).forEach(function (k) { if (Date.now() - s[k].at < 15e4) n[s[k].n] = 1; }); return Object.keys(n).length; } };
})();
