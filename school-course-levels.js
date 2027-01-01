/* Every course in the game, and the working out that goes with them: where a block takes you, and the fewest blocks that get to the star.
   There are seven sets, one for each lesson from 2 to 8, and some lessons share a room. at says which room to draw.
   S is the start, E is the star, k is a key and o is something to stand on. The top row is the furthest away.
   d is the way the character faces at the start: 0 away from us, 1 right, 2 towards us, 3 left.
   F is forwards, B is backwards, L and R are turns. A repeat is written rep(3, 'F').
   code is a program with a mistake in it. fit is the shortest way with a repeat, for the courses that need one.
   guess is a list of programs to choose a square for. If they get one wrong, they're given the next one. two means they have to find two different ways */
window.COURSE_LEVELS = (function () {
  'use strict';
  function rep(n, l) { return { n: n, l: l.split('') }; }
  function all(l) { return l.split(' '); } var TAP = 'Tap the square where you’ll land.', TWO = 'Find two ways to the star.', FIX = 'Fix the code.';
  var ROOMS = [
    { k: 'pe', at: 'pe', name: 'PE hall', pad: 'FB', list: [
      { d: 0, r: ['E', 'o', 'S'], say: 'Get to the star.' }, { d: 0, r: ['S', 'o', 'E'] }, { d: 1, r: ['SooE'] }, { d: 1, r: ['EooS'] }, { d: 1, r: ['ooSoo'], guess: all('FF BB F B') }, { d: 2, r: ['S', 'o', 'o', 'E'] },
      { d: 3, r: ['SoooE'] }, { d: 0, r: ['o', 'o', 'S', 'o', 'o'], guess: all('B FF BB F') }, { d: 0, r: ['E', 'o', 'S', 'k'], say: 'Get the key first.' }, { d: 3, r: ['ooSoo'], guess: all('F BB FF B') }, { d: 1, r: ['koSoE'] }, { d: 3, r: ['kooSoE'] }] },
    { k: 'pe2', at: 'pe', name: 'PE hall 2', pad: 'FB', list: [
      { d: 1, r: ['koSE'], say: 'Get the key first.' }, { d: 1, r: ['ooSoo'], guess: all('FFB BBF BFF FBBB') }, { d: 0, r: ['k', 'o', 'S', 'E'] }, { d: 1, r: ['kSkoE'], say: 'Get both keys first.' }, { d: 0, r: ['o', 'o', 'S', 'o', 'o'], guess: all('FFBB BBFFF FBBB BFFF') }, { d: 3, r: ['EokSk'] },
      { d: 2, r: ['k', 'S', 'k', 'E'] }, { d: 1, r: ['ooSooo'], guess: all('FFFBB BBFFFF FFBBB BFFFB') }, { d: 1, r: ['koSkE'] }, { d: 2, r: ['E', 'k', 'S', 'o', 'k'] }, { d: 3, r: ['oooSoo'], guess: all('FFFBBBB BBFFFFF FFBBBBF BFFFFBB') }, { d: 1, r: ['EkoSok'] }] },
    { k: 'dinner', at: 'dinner', name: 'Dinner hall', pad: 'FLR', list: [
      { d: 0, r: ['oE', 'S.'] }, { d: 0, r: ['Eo', '.S'] }, { d: 0, r: ['ooo', 'ooo', '.S.'], guess: all('FR FLF L FRF') }, { d: 0, r: ['ooE', 'o..', 'S..'] }, { d: 0, r: ['Eoo', '..o', '..S'] }, { d: 2, r: ['S.', 'o.', 'oE'] },
      { d: 0, r: ['ooo', 'ooo', 'oSo'], guess: all('FFRF FLFRF RFLF LFRFF') }, { d: 0, r: ['.oE', 'oo.', 'S..'] }, { d: 2, r: ['.S.', 'ooo', 'ooo'], guess: all('FLF FRF FFRF FL') }, { d: 0, r: ['..E', '..o', 'ooo', 'o..', 'S..'] }, { d: 0, r: ['ooo..', 'o.ooE', 'o...o', 'Soooo'] }, { d: 0, r: ['..ooE', 'ooo..', 'o....', 'S....'] }] },
    { k: 'library', at: 'library', name: 'Library', pad: 'FBLR', list: [
      { d: 0, r: ['koE', 'o..', 'S..'], say: 'Get the key first.' }, { d: 0, r: ['E.', 'Sk'] }, { d: 0, r: ['ooo', 'oSo', 'ooo'], guess: all('FRB BLF RBL LFRF') }, { d: 0, r: ['k..', 'ooE', 'S..'] }, { d: 0, r: ['E.', 'ok', 'S.'] }, { d: 0, r: ['Eok', 'o..', 'S..'] },
      { d: 2, r: ['ooo', 'oSo', 'ooo'], guess: all('FLB BRF LBRF RFLB') }, { d: 1, r: ['..k.', 'SooE'] }, { d: 0, r: ['k.E', 'ook', 'S..'], say: 'Get both keys first.' }, { d: 2, r: ['S.k', 'ooo', '..E'] }, { d: 1, r: ['k.k', 'SoE'] }, { d: 0, r: ['k.oE', 'ooo.', 'S...'] }] },
    { k: 'lab', at: 'lab', name: 'Science lab', pad: 'FBLR', list: [
      { d: 0, r: ['E', 'o', 'o', 'S'], code: ['F', 'F'], say: FIX }, { d: 0, r: ['ooE', 'o..', 'S..'], code: all('F F L F F') }, { d: 1, r: ['..E', '..o', 'Soo'], code: all('F F L F F F') }, { d: 1, r: ['EooS'], code: all('B F B') }, { d: 1, r: ['SoooE'], code: [rep(3, 'F')], pad: 'FLRP' }, { d: 0, r: ['.ooE', '.o..', 'So..'], code: all('R F L F R F F') },
      { d: 2, r: ['S..', 'o..', 'ooE'], code: all('F F R F F') }, { d: 0, r: ['oooE', 'o...', 'o...', 'S...'], code: [rep(3, 'F'), 'L', rep(3, 'F')], pad: 'FLRP' }, { d: 0, r: ['E', 'o', 'S', 'k'], code: all('B F F') }, { d: 0, r: ['..oE', 'ooo.', 'S...'], code: all('F F R F F L F R F') }, { d: 0, r: ['..E', '.oo', 'So.'], code: [rep(2, 'RFLL')], pad: 'FLRP' }, { d: 1, r: ['..k.', 'SooE'], code: all('F F L F F R F') }] },
    { k: 'pool', at: 'pool', name: 'Swimming pool', pad: 'FLR', list: [
      { d: 0, r: ['ooE', 'o.o', 'Soo'] }, { d: 0, r: ['oooE', 'o.o.', 'Soo.'] }, { d: 1, r: ['SooooE'], say: 'Use a repeat.', fit: [rep(5, 'F')] }, { d: 0, r: ['oooE', 'o...', 'o...', 'S...'], fit: [rep(3, 'F'), 'R', rep(3, 'F')] },
      { d: 1, r: ['Sooo', 'oooo'], guess: [[rep(3, 'F')], [rep(2, 'F'), 'R', 'F'], ['R', 'F', 'L', rep(3, 'F')], [rep(2, 'F')]] }, { d: 0, r: ['ooooE', 'o...o', 'o...o', 'Soooo'], fit: [rep(3, 'F'), 'R', rep(4, 'F')] }, { d: 0, r: ['ooE', 'o.o', 'Soo'], two: true }, { d: 0, r: ['..E', '.oo', 'So.'], fit: [rep(2, 'RFLF')] },
      { d: 0, r: ['oooo', 'oooo', 'Sooo'], guess: [[rep(2, 'F'), 'R', rep(3, 'F')], ['R', rep(3, 'F'), 'L', 'F'], ['F', 'R', rep(2, 'F')], [rep(2, 'FR')]] }, { d: 3, r: ['ooo', 'o.o', 'S.E'], fit: [rep(3, 'RFF')] }, { d: 1, r: ['ooo.', 'o.oE', 'Soo.'], two: true }, { d: 0, r: ['...E', '..oo', '.oo.', 'So..'], fit: [rep(3, 'RFLF')] }] },
    { k: 'lab2', at: 'lab', name: 'Science lab 2', pad: 'FLR', list: [
      { d: 0, r: ['oE', 'So'], two: true, say: TWO }, { d: 0, r: ['Eoo', '..o', '..S'], code: all('F F R F F'), say: FIX }, { d: 1, r: ['ooo', 'S.E', 'ooo'], two: true, say: TWO }, { d: 0, r: ['.oE', 'oo.', 'S..'], code: all('F R F L F L F'), say: FIX }, { d: 0, r: ['ooo', 'ooo', 'oSo'], guess: all('FLFRF RFLFF LFRF FRFLF') }, { d: 0, r: ['ooE', 'o.o', 'Soo'], two: true, say: TWO },
      { d: 1, r: ['Soo', '..o', 'Eoo'], code: all('F F R F F L F F'), say: FIX }, { d: 2, r: ['Soo', 'o.o', 'ooE'], two: true, say: TWO }, { d: 1, r: ['SoooE'], code: [rep(5, 'F')], pad: 'FLRP', say: FIX }, { d: 3, r: ['Eooo', 'o..o', 'oooS'], two: true, say: TWO }, { d: 2, r: ['S...', 'oo..', '.oo.', '..oE'], code: all('F L F R F F L F R F L F'), say: FIX }, { d: 0, r: ['oooE', 'o.o.', 'Soo.'], two: true, say: TWO }] }
  ];
  var DC = [0, 1, 0, -1], DR = [1, 0, -1, 0];
  function copy(l) { return JSON.parse(JSON.stringify(l)); }
  function parse(q) { var m = {}, o = { d: q.d, rows: q.r, cells: [], m: m, keys: [], code: q.code ? copy(q.code) : null, say: q.say, fit: q.fit, two: q.two, pad: q.pad, room: q.room, n: q.n, guess: q.guess ? q.guess.map(function (g) { return typeof g === 'string' ? g.split('') : copy(g); }) : null }; q.r.forEach(function (s, i) { s.split('').forEach(function (k, c) { if (k === '.') return; var r = q.r.length - 1 - i; o.cells.push([c, r, k]); m[c + ',' + r] = k; if (k === 'S') o.s = [c, r]; if (k === 'E') o.e = [c, r]; if (k === 'k') o.keys.push(c + ',' + r); }); }); o.key = o.keys.length > 0; if (o.guess && !o.say) o.say = TAP; if (o.two && !o.say) o.say = TWO; return o; }
  function step(p, k) { if (k === 'L' || k === 'R') return { c: p.c, r: p.r, d: (p.d + (k === 'R' ? 1 : 3)) % 4 }; var s = k === 'B' ? -1 : 1; return { c: p.c + DC[p.d] * s, r: p.r + DR[p.d] * s, d: p.d }; }
  /* the fewest blocks that get there, without any repeats. goal 'k' lets the map maker check that the key can be reached on its own */
  function best(o, pad, goal) {
    if (!o.e && goal !== 'k') return null; var all = (1 << o.keys.length) - 1, q = [[{ c: o.s[0], r: o.s[1], d: o.d }, '', 0]], seen = {}, i = 0, ks = (pad || o.pad || 'FLR').replace('P', '').split(''); while (i < q.length) { var a = q[i++], p = a[0], at = o.m[p.c + ',' + p.r]; if (goal === 'k' ? a[2] === all : at === 'E' && a[2] === all) return a[1]; for (var j = 0; j < ks.length; j++) { var n = step(p, ks[j]), id = n.c + ',' + n.r, k = o.m[id], g = k === 'k' ? a[2] | 1 << o.keys.indexOf(id) : a[2], sid = id + ',' + n.d + ',' + g; if (!k || seen[sid]) continue; seen[sid] = 1; q.push([n, a[1] + ks[j], g]); } } return null;
  }
  /* what happens when a program runs: where it ends, which squares it touches, and the step it falls in or first gets to the star with every key */
  function play(o, prog) { var p = { c: o.s[0], r: o.s[1], d: o.d }, l = flat(prog), got = 0, all = (1 << o.keys.length) - 1, z = { l: l, fell: -1, star: -1, path: [o.s.join()] }; for (var i = 0; i < l.length; i++) { var n = step(p, l[i].k), id = n.c + ',' + n.r, k = o.m[id]; if (!k) { z.fell = i; break; } if (id !== p.c + ',' + p.r) z.path.push(id); if (k === 'k') got |= 1 << o.keys.indexOf(id); if (k === 'E' && got === all && z.star < 0) z.star = i; p = n; } z.p = p; z.got = got === all; z.win = z.star > -1 && z.star === l.length - 1; return z; }
  /* which blocks to light up after a wrong go. If changing or taking out one block would put it right, it's that one. Otherwise it's the one that went wrong */
  function wrong(o, prog, pad) {
    var z = play(o, prog), out = [], ks = pad.replace('P', '').split(''), i, j, a, b; if (z.star > -1) { for (i = z.star + 1; i < z.l.length; i++) { a = [z.l[i].i, z.l[i].j]; if (!out.some(function (q) { return q[0] === a[0] && q[1] === a[1]; }) && !(a[1] > -1 && z.l[z.star].i === a[0])) out.push(a); } if (out.length) return out; }
    var last = z.fell > -1 ? z.l[z.fell].i : prog.length - 1; function ok(c) { return V(c).length && play(o, c).win; } function V(c) { return flat(c); }
    for (i = last; i >= 0; i--) { b = prog[i]; if (typeof b === 'string') { for (j = 0; j < ks.length; j++) if (ks[j] !== b) { a = copy(prog); a[i] = ks[j]; if (ok(a)) return [[i, -1]]; } a = copy(prog); a.splice(i, 1); if (ok(a)) return [[i, -1]]; continue; } for (j = 2; j < 7; j++) if (j !== b.n) { a = copy(prog); a[i].n = j; if (ok(a)) return [[i, 'n']]; } for (j = b.l.length - 1; j >= 0; j--) { for (var k = 0; k < ks.length; k++) if (ks[k] !== b.l[j]) { a = copy(prog); a[i].l[j] = ks[k]; if (ok(a)) return [[i, j]]; } a = copy(prog); a[i].l.splice(j, 1); if (ok(a)) return [[i, j]]; } }
    return z.fell > -1 ? [[z.l[z.fell].i, z.l[z.fell].j]] : [];
  }
  /* a program with its repeats written out. Each step remembers which block it came from */
  function flat(prog) { var l = []; prog.forEach(function (b, i) { if (typeof b === 'string') { l.push({ k: b, i: i, j: -1 }); return; } for (var t = 0; t < b.n; t++) b.l.forEach(function (k, j) { l.push({ k: k, i: i, j: j, t: t }); }); }); return l; }
  function size(prog) { return prog.reduce(function (a, b) { return a + (typeof b === 'string' ? 1 : 1 + b.l.length); }, 0); }
  return { rooms: ROOMS, parse: parse, step: step, best: best, flat: flat, size: size, rep: rep, play: play, wrong: wrong, copy: copy };
})();
