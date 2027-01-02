/* The question at the end of each Spring 1 lesson, answered on iPads. The words come from the lesson's own last slide, so they only live in one place.
   Nobody types anything. A child taps their number, then an answer. */
(function () {
  'use strict';
  var URL_ = 'https://jpbehlvbrbalrrvmxsnn.supabase.co', KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpwYmVobHZicmJhbHJydm14c25uIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE0ODUxNjAsImV4cCI6MjA5NzA2MTE2MH0.g5feQT5m9sQcKMK_R98nHxIpwMc5w27PdvCkx8PzvMg';
  var UNITS = [['robot', 'K7QC1', '#/t/s1/y12/p'], ['sounds', 'K7QC3', '#/t/s1/y34/p'], ['scenes', 'K7QC3', '#/t/s1/y34/p'], ['variables', 'K7QC5', '#/t/s1/y56/p']];
  /* each answer has a shape and a colour as well as words, so the teacher can read them out and a child who can't read yet can still find theirs */
  var SHAPE = [['circle', '#1769d2', '<circle cx="50" cy="50" r="40"/>'], ['square', '#c2410c', '<rect x="13" y="13" width="74" height="74" rx="8"/>'], ['triangle', '#0c7f52', '<path d="M50 10l44 78H6z"/>']];
  function rpc(name, args) {
    var ctl = window.AbortController ? new AbortController() : null, t = ctl ? setTimeout(function () { ctl.abort(); }, 8000) : 0;
    return fetch(URL_ + '/rest/v1/rpc/' + name, { method: 'POST', cache: 'no-store', signal: ctl ? ctl.signal : undefined, headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY }, body: JSON.stringify(args) })
      .then(function (r) { clearTimeout(t); if (!r.ok) throw new Error(r.status); return r.json(); }, function (e) { clearTimeout(t); throw e; });
  }
  var L = (new URLSearchParams(location.search).get('l') || '').replace(/[^a-z0-9-]/g, ''), U = UNITS.filter(function (u) { return L.indexOf(u[0] + '-') === 0; })[0];
  /* the same mixed-up order on the board and on every iPad */
  function order(n) { var h = 7, i, a = [], j, t; for (i = 0; i < L.length; i++) h = (h * 31 + L.charCodeAt(i)) % 99991; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { h = (h * 137 + 41) % 99991; j = h % (i + 1); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function load() {
    if (!U) return Promise.reject(new Error('lesson'));
    return fetch(L + '.html').then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (t) {
      var d = new DOMParser().parseFromString(t, 'text/html'), q = d.querySelector('.exit-q'), o = [].slice.call(d.querySelectorAll('.opts .opt')), un = d.querySelector('.unit'), h = d.querySelector('h1');
      o = order(o.length).map(function (k) { var e = o[k], res = e.querySelector('.res').textContent; return { ok: e.classList.contains('yes'), why: res, t: [].map.call(e.childNodes, function (c) { return c.nodeType === 3 ? c.textContent : ''; }).join('').trim() }; });
      return { q: q.textContent.trim(), o: o, lesson: un.querySelector('b').textContent.trim(), title: h.textContent.trim() };
    });
  }
  window.QUICK = { l: L, room: U && U[1], hub: 'index.html' + (U ? U[2] : ''), rpc: rpc, load: load, shape: function (i, s) { return '<svg viewBox="0 0 100 100" width="' + s + '" height="' + s + '" style="fill:' + SHAPE[i][1] + '">' + SHAPE[i][2] + '</svg>'; }, name: function (i) { return SHAPE[i][0]; }, colour: function (i) { return SHAPE[i][1]; } };
})();
