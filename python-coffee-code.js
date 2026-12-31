/* The save code. Four characters that describe a shop, so nothing has to be stored or sent anywhere.
   It holds the job, the coffee price, the cup colour and the sleeve picture. The first three characters are
   the description and the last one checks them: any one wrong character, or any two swapped, is always caught.
   Changing the order or number of jobs, cup colours or pictures changes what old codes mean. */
(function () {
  'use strict';
  var A = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', P = 31, ALL = P * P * P, K = 7919, ADD = 4242, INV = 0;   // no 0, 1, I, L or O
  for (var z = 1; z < ALL; z++) if (z * K % ALL === 1) { INV = z; break; }
  /* a shop has more than one code, so one that could read as a word can be passed over */
  function wordy(t) { return (t.match(/[AEUY]/g) || []).length * 2 + (t.match(/[34]/g) || []).length + (/F[CK4A]|[S5]H?[T7]|[S5]H|CNT|D[CK]K|W[T7F]|KKK|TWT|BCH|P[RS]N|[ 8BC]UM|UM$|GUN|[5S]{2}|[4A][SGN]|NA|N4|P[4A]/.test(t) ? 9 : 0); }
  /* parts: [name, how many choices, first value]. sum: what the check adds up to, which is different for each game,
     so a code from one can never open the other by mistake */
  function family(parts, SPARE, sum) {
    var size = parts.reduce(function (a, p) { return a * p[1]; }, 1);
    function build(n, v) {
      var x = ((n * SPARE + v) * K + ADD) % ALL, s = [Math.floor(x / P / P), Math.floor(x / P) % P, x % P], c = 0;
      while ((s[0] + 2 * s[1] + 3 * s[2] + 4 * c) % P !== sum) c++; s.push(c); return s.map(function (i) { return A[i]; }).join('');
    }
    return {
      keys: A,
      make: function (o) { var n = 0, best = ''; parts.forEach(function (p) { n = n * p[1] + (o[p[0]] || 0) - p[2]; }); for (var v = 0; v < SPARE; v++) { var t = build(n, v); if (!best || wordy(t) < wordy(best)) best = t; } return best; },
      read: function (t) {
        var s = String(t).toUpperCase().split('').map(function (x) { return A.indexOf(x); }), x; if (s.length !== 4 || s.indexOf(-1) >= 0 || (s[0] + 2 * s[1] + 3 * s[2] + 4 * s[3]) % P !== sum) return null;
        x = (((s[0] * P + s[1]) * P + s[2] - ADD + ALL) % ALL) * INV % ALL; if (x >= size * SPARE) return null;
        var n = Math.floor(x / SPARE), o = {}; parts.slice().reverse().forEach(function (p) { o[p[0]] = n % p[1] + p[2]; n = Math.floor(n / p[1]); }); return o.job ? o : null;   // job 1 has no code: there is nothing to come back to yet
      }
    };
  }
  window.PY_CODE = family([['job', 15, 0], ['price', 5, 1], ['cup', 10, 0], ['pic', 12, 0]], 3, 0);
  window.PY_CODE3D = family([['job', 14, 0], ['look', 8, 0], ['cup', 10, 0], ['pic', 12, 0]], 2, 11);
})();
