/* Every course in the game, and the working out that goes with them: where a block takes you, and the fewest blocks that get to the star.
   S is the start, E is the star, k is the key and o is something to stand on. The top row is the furthest away.
   d is the way the character faces at the start: 0 away from us, 1 right, 2 towards us, 3 left.
   F is forwards, B is backwards, L and R are turns. A repeat is written {n: 3, l: ['F']}.
   code is a program with a mistake in it. fit is the shortest way with a repeat, for the courses that need one */
window.COURSE_LEVELS = (function () {
  'use strict';
  function rep(n, l) { return { n: n, l: l.split('') }; }
  var ROOMS = [
    { k: 'pe', name: 'PE hall', pad: 'FB', list: [
      { d: 0, r: ['E', 'o', 'S'], say: 'Get to the star.' }, { d: 0, r: ['S', 'o', 'E'] }, { d: 1, r: ['SooE'] }, { d: 1, r: ['EooS'] }, { d: 2, r: ['S', 'o', 'o', 'E'] }, { d: 3, r: ['SoooE'] },
      { d: 0, r: ['E', 'o', 'S', 'k'], say: 'Get the key first.' }, { d: 1, r: ['koSoE'] }] },
    { k: 'dinner', name: 'Dinner hall', pad: 'FLR', list: [
      { d: 0, r: ['E', 'o', 'o', 'S'] }, { d: 0, r: ['ooE', 'o..', 'S..'] }, { d: 0, r: ['Eoo', '..o', '..S'] }, { d: 0, r: ['..E', '..o', 'ooo', 'o..', 'S..'] }, { d: 0, r: ['..ooE', 'ooo..', 'o....', 'S....'] }, { d: 2, r: ['S...', 'o...', 'oooE'] }, { d: 0, r: ['ooo..', 'o.ooE', 'o...o', 'Soooo'] }, { d: 0, r: ['..ooo', 'E.o.S', 'ooo..'] }] },
    { k: 'library', name: 'Library', pad: 'FBLR', list: [
      { d: 0, r: ['koE', 'o..', 'S..'], say: 'Get the key first.' }, { d: 0, r: ['E.', 'Sk'] }, { d: 0, r: ['k..', 'ooE', 'S..'] }, { d: 0, r: ['E.', 'ok', 'S.'] }, { d: 0, r: ['Eok', 'o..', 'S..'] }, { d: 1, r: ['..k.', 'SooE'] }, { d: 2, r: ['S.k', 'ooo', '..E'] }, { d: 0, r: ['k.oE', 'ooo.', 'S...'] }] },
    { k: 'lab', name: 'Science lab', pad: 'FBLR', say: 'Fix the code.', list: [
      { d: 0, r: ['E', 'o', 'o', 'S'], code: 'FF' }, { d: 0, r: ['ooE', 'o..', 'S..'], code: 'FFLFF' }, { d: 1, r: ['..E', '..o', 'Soo'], code: 'FFLFFF' }, { d: 1, r: ['EooS'], code: 'BFB' }, { d: 0, r: ['.ooE', '.o..', 'So..'], code: 'RFLFRFF' }, { d: 2, r: ['S..', 'o..', 'ooE'], code: 'FFRFF' }, { d: 0, r: ['E', 'o', 'S', 'k'], code: 'BFF' }, { d: 0, r: ['..oE', 'ooo.', 'S...'], code: 'FFRFFLFRF' }] },
    { k: 'pool', name: 'Swimming pool', pad: 'FLR', list: [
      { d: 0, r: ['ooE', 'o.o', 'Soo'] }, { d: 0, r: ['oooE', 'o.o.', 'Soo.'] },
      { d: 1, r: ['SooooE'], say: 'Use a repeat.', fit: [rep(5, 'F')] }, { d: 0, r: ['oooE', 'o...', 'o...', 'S...'], fit: [rep(3, 'F'), 'R', rep(3, 'F')] }, { d: 0, r: ['ooooE', 'o...o', 'o...o', 'Soooo'], fit: [rep(3, 'F'), 'R', rep(4, 'F')] },
      { d: 0, r: ['..E', '.oo', 'So.'], fit: [rep(2, 'RFLF')] }, { d: 3, r: ['ooo', 'o.o', 'S.E'], fit: [rep(3, 'RFF')] }, { d: 0, r: ['...E', '..oo', '.oo.', 'So..'], fit: [rep(3, 'RFLF')] }] }
  ];
  var DC = [0, 1, 0, -1], DR = [1, 0, -1, 0];
  function parse(q) { var m = {}, o = { d: q.d, rows: q.r, cells: [], m: m, key: false, code: q.code ? q.code.split('') : null, say: q.say, fit: q.fit, pad: q.pad, room: q.room, n: q.n }; q.r.forEach(function (s, i) { s.split('').forEach(function (k, c) { if (k === '.') return; var r = q.r.length - 1 - i; o.cells.push([c, r, k]); m[c + ',' + r] = k; if (k === 'S') o.s = [c, r]; if (k === 'E') o.e = [c, r]; if (k === 'k') o.key = true; }); }); return o; }
  function step(p, k) { if (k === 'L' || k === 'R') return { c: p.c, r: p.r, d: (p.d + (k === 'R' ? 1 : 3)) % 4 }; var s = k === 'B' ? -1 : 1; return { c: p.c + DC[p.d] * s, r: p.r + DR[p.d] * s, d: p.d }; }
  /* the fewest blocks that get there, without any repeats. from lets the map maker check that the key can be reached on its own */
  function best(o, pad, goal) {
    var q = [[{ c: o.s[0], r: o.s[1], d: o.d }, '', o.key ? 0 : 1]], seen = {}, i = 0, ks = (pad || o.pad || 'FLR').split(''); while (i < q.length) { var a = q[i++], p = a[0], at = o.m[p.c + ',' + p.r]; if (goal === 'k' ? a[2] : at === 'E' && a[2]) return a[1]; for (var j = 0; j < ks.length; j++) { var n = step(p, ks[j]), k = o.m[n.c + ',' + n.r], g = a[2] || k === 'k' ? 1 : 0, id = n.c + ',' + n.r + ',' + n.d + ',' + g; if (!k || seen[id]) continue; seen[id] = 1; q.push([n, a[1] + ks[j], g]); } } return null;
  }
  /* a program with its repeats written out. Each step remembers which block it came from */
  function flat(prog) { var l = []; prog.forEach(function (b, i) { if (typeof b === 'string') { l.push({ k: b, i: i, j: -1 }); return; } for (var t = 0; t < b.n; t++) b.l.forEach(function (k, j) { l.push({ k: k, i: i, j: j, t: t }); }); }); return l; }
  function size(prog) { return prog.reduce(function (a, b) { return a + (typeof b === 'string' ? 1 : 1 + b.l.length); }, 0); }
  return { rooms: ROOMS, parse: parse, step: step, best: best, flat: flat, size: size, rep: rep };
})();
