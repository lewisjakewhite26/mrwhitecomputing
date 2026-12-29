/* The save code. Four characters that describe a shop, so nothing has to be stored or sent anywhere.
   It holds the job, the coffee price, the cup colour and the sleeve picture. The first three characters are
   the description and the last one checks them: any one wrong character, or any two swapped, is always caught.
   Changing the order or number of jobs, cup colours or pictures changes what old codes mean. */
(function () {
  'use strict';
  var A = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', P = 31, ALL = P * P * P, JOBS = 15, PRICES = 5, CUPS = 10, PICS = 12, SPARE = 3, K = 7919, ADD = 4242, INV = 0;   // no 0, 1, I, L or O
  for (var z = 1; z < ALL; z++) if (z * K % ALL === 1) { INV = z; break; }
  function build(n, v) {
    var x = ((n * SPARE + v) * K + ADD) % ALL, s = [Math.floor(x / P / P), Math.floor(x / P) % P, x % P], c = 0;
    while ((s[0] + 2 * s[1] + 3 * s[2] + 4 * c) % P) c++; s.push(c); return s.map(function (i) { return A[i]; }).join('');
  }
  /* every shop has three codes, so one that could read as a word can be passed over */
  function wordy(t) { return (t.match(/[AEUY]/g) || []).length * 2 + (t.match(/[34]/g) || []).length + (/F[CK4A]|[S5]H?[T7]|[S5]H|CNT|D[CK]K|W[T7F]|KKK|TWT|BCH|P[RS]N|[ 8BC]UM|UM$|GUN|[5S]{2}|[4A][SGN]|NA|N4|P[4A]/.test(t) ? 9 : 0); }
  function make(o) { var n = ((o.job * PRICES + o.price - 1) * CUPS + o.cup) * PICS + o.pic, best = ''; for (var v = 0; v < SPARE; v++) { var t = build(n, v); if (!best || wordy(t) < wordy(best)) best = t; } return best; }
  function read(t) {
    var s = String(t).toUpperCase().split('').map(function (x) { return A.indexOf(x); }), x; if (s.length !== 4 || s.indexOf(-1) >= 0 || (s[0] + 2 * s[1] + 3 * s[2] + 4 * s[3]) % P) return null;
    x = (((s[0] * P + s[1]) * P + s[2] - ADD + ALL) % ALL) * INV % ALL; if (x >= JOBS * PRICES * CUPS * PICS * SPARE) return null;
    var n = Math.floor(x / SPARE), o = { pic: n % PICS }; n = Math.floor(n / PICS); o.cup = n % CUPS; n = Math.floor(n / CUPS); o.price = n % PRICES + 1; o.job = Math.floor(n / PRICES); return o.job ? o : null;   // job 1 has no code: there is nothing to come back to yet
  }
  window.PY_CODE = { make: make, read: read, keys: A };
})();
