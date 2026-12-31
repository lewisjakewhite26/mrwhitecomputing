/* Saving parks online, so a park can be opened on any iPad. A park is known by two words from these lists and a number the database gives it.
   Only pack() decides what gets sent, and it's all numbers and the game's own words. The database refuses anything else (see _supabase/parks.sql).
   The order of the words matters, because parks are saved by their place in the list. Add new ones to neither list without changing the database too */
(function () {
  'use strict';
  var URL = 'https://jpbehlvbrbalrrvmxsnn.supabase.co', KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpwYmVobHZicmJhbHJydm14c25uIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE0ODUxNjAsImV4cCI6MjA5NzA2MTE2MH0.g5feQT5m9sQcKMK_R98nHxIpwMc5w27PdvCkx8PzvMg';
  var ONE = ['Thunder', 'Rainbow', 'Rocket', 'Dragon', 'Lucky', 'Wild', 'Cosmic', 'Golden', 'Giggle', 'Turbo', 'Jungle', 'Starlight', 'Mega', 'Marvel', 'Whirlwind', 'Sunshine'];
  var TWO = ['Park', 'World', 'Kingdom', 'Island', 'Valley', 'Mountain', 'City', 'Bay', 'Gardens', 'Falls', 'Land', 'Zone'];
  function call(name, args, last) {
    var ctl = window.AbortController && !last ? new AbortController() : null, t = ctl && setTimeout(function () { ctl.abort(); }, 9000);
    return fetch(URL + '/rest/v1/rpc/' + name, { method: 'POST', cache: 'no-store', keepalive: !!last, signal: ctl ? ctl.signal : undefined, headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY }, body: JSON.stringify(args) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (v) { clearTimeout(t); return v; }, function (e) { clearTimeout(t); throw e; });
  }
  function pack(g) { var o = {}; ['v', 'theme', 'have', 'cash', 'took', 'came', 'nid', 'got', 'paths', 'things', 'gates', 'count', 'sky'].forEach(function (k) { o[k] = g[k]; }); if (g.rep !== undefined) o.rep = Math.round(g.rep * 100) / 100; return o; }
  window.PARKNET = { ONE: ONE, TWO: TWO, call: call, pack: pack, name: function (a, b, n) { return ONE[a] + ' ' + TWO[b] + (n ? ' ' + n : ''); } };
})();
