/* A small Python reader for pupils. Every program it accepts follows real Python rules,
   but it only knows the commands listed in python.html. Errors come back in plain English.
   No outside library. Works in the browser and in Node (for tests). */
(function (root) {
  'use strict';

  function PyErr(line, msg) { this.line = line; this.msg = msg; }
  function PF(v) { this.v = v; }                         // a decimal number, so 6 / 2 prints 3.0 like Python
  var KW = ['if', 'elif', 'else', 'while', 'for', 'in', 'and', 'or', 'not', 'True', 'False', 'break', 'continue', 'pass', 'def', 'return'];
  var LATER = ['class', 'import', 'from', 'try', 'except', 'with', 'lambda', 'global', 'input', 'list', 'open'];
  var COLOURS = { red: '#ff5a5f', orange: '#ff9f43', yellow: '#ffd23f', green: '#3fe0a0', blue: '#4aa8ff', purple: '#a98cff', pink: '#ff8fc7', white: '#ffffff' };
  var SKIES = { night: ['#0a1030', '#1b2a63'], purple: ['#1c0b3a', '#5b2a86'], sunset: ['#3a1450', '#f2764b'], green: ['#04261f', '#0f6b52'], blue: ['#08264d', '#2f7fd1'], pink: ['#3a0d33', '#c4538f'] };

  /* ---------- tokens ---------- */
  function tokens(text, line) {
    var out = [], i = 0, m;
    while (i < text.length) {
      var c = text[i];
      if (c === ' ' || c === '\t') { i++; continue; }
      if (c === '#') { out.push({ t: 'com', v: text.slice(i), s: i, e: text.length }); break; }
      if (c === '"' || c === "'") {
        var j = text.indexOf(c, i + 1);
        if (j < 0) { out.push({ t: 'bad', v: text.slice(i), s: i, e: text.length, why: 'This line needs a closing speech mark ' + c + '.' }); break; }
        out.push({ t: 'str', v: text.slice(i + 1, j), q: c, s: i, e: j + 1 }); i = j + 1; continue;
      }
      if ((m = /^\d+(\.\d+)?/.exec(text.slice(i)))) {
        if (/^[A-Za-z_]/.test(text.slice(i + m[0].length))) { var w = /^\w+/.exec(text.slice(i))[0]; out.push({ t: 'bad', v: w, s: i, e: i + w.length, why: 'A name cannot start with a number.' }); i += w.length; continue; }
        out.push({ t: 'num', v: m[0], s: i, e: i + m[0].length }); i += m[0].length; continue;
      }
      if ((m = /^_{2,}(?!\w)/.exec(text.slice(i)))) { out.push({ t: 'bad', gap: true, v: m[0], s: i, e: i + m[0].length, why: 'Fill in the gap on this line first.' }); i += m[0].length; continue; }
      if ((m = /^[A-Za-z_]\w*/.exec(text.slice(i)))) { out.push({ t: KW.indexOf(m[0]) > -1 ? 'kw' : 'name', v: m[0], s: i, e: i + m[0].length }); i += m[0].length; continue; }
      if ((m = /^(==|!=|<=|>=|\+=|-=|\*=|\/\/|\*\*|[-+*\/%<>=().,:\[\]])/.exec(text.slice(i)))) { out.push({ t: 'op', v: m[0], s: i, e: i + m[0].length }); i += m[0].length; continue; }
      out.push({ t: 'bad', v: c, s: i, e: i + 1, why: 'Python does not use ' + c + ' here.' }); i++;
    }
    return out;
  }

  /* ---------- parser ---------- */
  function parse(lines) {
    var rows = [];
    lines.forEach(function (tx, n) {
      var tk = tokens(tx, n).filter(function (t) { return t.t !== 'com'; });
      if (!tk.length) return;
      var bad = tk.filter(function (t) { return t.t === 'bad'; })[0]; if (bad) throw new PyErr(n, bad.why);
      var d = 0; tk.forEach(function (t) { if (t.v === '(' && t.t === 'op') d++; if (t.v === ')' && t.t === 'op') d--; if (d < 0) throw new PyErr(n, 'This line has an extra closing bracket.'); });
      if (d > 0) throw new PyErr(n, 'This line needs a closing bracket ).');
      var sqb = 0; tk.forEach(function (t) { if (t.t === 'op' && t.v === '[') sqb++; if (t.t === 'op' && t.v === ']') sqb--; if (sqb < 0) throw new PyErr(n, 'This line has an extra closing bracket ].'); }); if (sqb > 0) throw new PyErr(n, 'This line needs a closing bracket ].');
      rows.push({ ind: /^\s*/.exec(tx)[0].replace(/\t/g, '    ').length, tk: tk, line: n });
    });
    var p = 0, inDef = 0, HEAD = { 'if': 1, 'while': 1, 'for': 1, 'else': 1, 'elif': 1, 'def': 1 };

    function block(ind, up) {                                      // up: the depth of the line that owns this block, -1 for the program itself
      var out = [], first = rows[p];
      while (p < rows.length && rows[p].ind > up) {
        if (rows[p].ind < ind) throw new PyErr(first.line, 'This line is too far in, so move it out.');   // the first line set the wrong depth, so blame that one
        if (rows[p].ind > ind) throw new PyErr(rows[p].line, 'This line is too far in, so move it out.');
        out.push(stmt(ind));
      }
      return out;
    }
    function body(ind, line) {
      if (p >= rows.length || rows[p].ind <= ind) throw new PyErr(p < rows.length ? rows[p].line : line, p < rows.length ? 'This line belongs to the line above, so move it in.' : 'This line needs another line under it, moved in.');
      return block(rows[p].ind, ind);
    }
    function stmt(ind) {
      var r = rows[p++], c = cur(r), f = c.peek(), n = r.line;
      if (f.t === 'name' && HEAD[f.v.toLowerCase()] && c.at(1) && c.at(1).v !== '=') throw new PyErr(n, 'Python is fussy about capitals, so write ' + f.v.toLowerCase() + ', not ' + f.v + '.');
      if (f.t === 'name' && LATER.indexOf(f.v) > -1) throw new PyErr(n, 'Real Python has ' + f.v + ', but this tool does not use it.');
      if (f.t === 'kw') {
        if (f.v === 'else' || f.v === 'elif') throw new PyErr(n, f.v + ' has to come straight after an if.');
        if (f.v === 'if') return ifStmt(c, r, ind);
        if (f.v === 'while') { c.next(); var w = cond(c, n); colon(c, n); return { k: 'while', c: w, b: body(ind, n), line: n }; }
        if (f.v === 'for') {
          c.next(); var v = c.next(); if (!v || v.t !== 'name') throw new PyErr(n, 'After for, write a name such as side.');
          var i = c.next(); if (!i || i.v !== 'in') throw new PyErr(n, 'This line should say for ' + v.v + ' in range(4):');
          var it = expr(c, n, 0); colon(c, n); return { k: 'for', v: v.v, it: it, b: body(ind, n), line: n };
        }
        if (f.v === 'def') {
          c.next(); var nm = c.next(), ps = [], q; if (!nm || nm.t !== 'name') throw new PyErr(n, 'After def, write a name for your command, such as work.');
          q = c.next(); if (!q || q.v !== '(') throw new PyErr(n, nm.v + ' needs brackets after its name, like def ' + nm.v + '():');
          for (q = c.next(); q && q.v !== ')'; q = c.next()) { if (q.v === ',') continue; if (q.t !== 'name') throw new PyErr(n, 'Only names can go inside these brackets.'); if (ps.indexOf(q.v) > -1) throw new PyErr(n, q.v + ' is in these brackets twice.'); ps.push(q.v); }
          colon(c, n); inDef++; var db = body(ind, n); inDef--; return { k: 'def', n: nm.v, ps: ps, b: db, line: n };
        }
        if (f.v === 'return') { if (!inDef) throw new PyErr(n, 'return only works inside a def.'); c.next(); var rx = c.peek() ? expr(c, n, 0) : null; end(c, n); return { k: 'return', v: rx, line: n }; }
        if (f.v === 'break' || f.v === 'continue' || f.v === 'pass') { c.next(); end(c, n); return { k: f.v, line: n }; }
      }
      var a = expr(c, n, 0), o = c.peek();
      if (o && (o.v === '=' || o.v === '+=' || o.v === '-=' || o.v === '*=')) {
        c.next(); if (a.k !== 'name' && a.k !== 'attr') throw new PyErr(n, 'The left side of = has to be a name, such as score.');
        if (!c.peek()) throw new PyErr(n, 'Put a value after the =.');
        var val = expr(c, n, 0); end(c, n);
        if (o.v !== '=') val = { k: 'bin', o: o.v[0], a: a, b: val, line: n };
        return { k: 'set', to: a, v: val, line: n };
      }
      end(c, n);
      if (a.k !== 'call') throw new PyErr(n, a.k === 'attr' ? 'This command needs brackets () at the end.' : 'This line does not do anything yet, so check for a missing = or some brackets.');
      return { k: 'do', v: a, line: n };
    }
    function ifStmt(c, r, ind) {
      c.next(); var w = cond(c, r.line); colon(c, r.line);
      var s = { k: 'if', c: w, b: body(ind, r.line), e: null, line: r.line };
      if (p < rows.length && rows[p].ind === ind && rows[p].tk[0].t === 'kw') {
        var q = rows[p];
        if (q.tk[0].v === 'elif') { p++; s.e = [ifStmt(cur(q), q, ind)]; }
        else if (q.tk[0].v === 'else') { p++; var d = cur(q); d.next(); colon(d, q.line); s.e = body(ind, q.line); s.el = q.line; }
      }
      return s;
    }
    function cur(r) { var i = 0; return { peek: function () { return r.tk[i]; }, at: function (k) { return r.tk[i + k]; }, next: function () { return r.tk[i++]; } }; }
    function cond(c, n) {
      if (!c.peek() || c.peek().v === ':') throw new PyErr(n, 'This line needs a question, such as score < 5.');
      var x = expr(c, n, 0); if (c.peek() && c.peek().v === '=') throw new PyErr(n, 'Use == to compare two things, because one = puts a value in a variable.'); return x;
    }
    function colon(c, n) { var t = c.next(); if (!t) throw new PyErr(n, 'This line needs a colon : at the end.'); if (t.v !== ':') throw new PyErr(n, 'Python did not expect ' + t.v + ' here.'); end(c, n); }
    function end(c, n) { var t = c.peek(); if (t) throw new PyErr(n, t.t === 'str' || t.t === 'name' || t.t === 'num' ? 'Something is missing before ' + (t.t === 'str' ? '"' + t.v + '"' : t.v) + ', such as an =, a + or a bracket.' : 'Python did not expect ' + t.v + ' here.'); }

    var BP = { or: 1, and: 2, '==': 4, '!=': 4, '<': 4, '>': 4, '<=': 4, '>=': 4, '+': 5, '-': 5, '*': 6, '/': 6, '//': 6, '%': 6, '**': 8 };
    function expr(c, n, bp) {
      var t = c.next(), l; if (!t) throw new PyErr(n, 'This line stops too soon.');
      if (t.t === 'num') l = { k: 'num', v: t.v.indexOf('.') > -1 ? new PF(+t.v) : +t.v };
      else if (t.t === 'str') l = { k: 'str', v: t.v };
      else if (t.v === 'True' || t.v === 'False') l = { k: 'bool', v: t.v === 'True' };
      else if (t.v === 'not') l = { k: 'not', a: expr(c, n, 3) };
      else if (t.v === '-' && t.t === 'op') l = { k: 'neg', a: expr(c, n, 7) };
      else if (t.v === '(' && t.t === 'op') { l = expr(c, n, 0); if (!c.peek() || c.next().v !== ')') throw new PyErr(n, 'Check the brackets on this line.'); }
      else if (t.t === 'name') l = { k: 'name', v: t.v };
      else if (t.v === '[' && t.t === 'op') { var its = []; if (c.peek() && c.peek().v !== ']') for (;;) { its.push(expr(c, n, 0)); if (c.peek() && c.peek().v === ',') { c.next(); continue; } break; } var cb = c.next(); if (!cb || cb.v !== ']') throw new PyErr(n, 'Something is missing in this list, such as a comma.'); l = { k: 'list', a: its }; }
      else throw new PyErr(n, 'Python did not expect ' + t.v + ' here.');
      l.line = n;
      for (;;) {
        var o = c.peek(); if (!o) return l;
        if (o.t === 'op' && o.v === '.') { c.next(); var a = c.next(); if (!a || a.t !== 'name') throw new PyErr(n, 'Write a command after the dot, such as rocket.move(50).'); l = { k: 'attr', o: l, v: a.v, line: n }; continue; }
        if (o.t === 'op' && o.v === '[') { c.next(); var ix = expr(c, n, 0), ce = c.next(); if (!ce || ce.v !== ']') throw new PyErr(n, 'Check the brackets on this line.'); l = { k: 'at', o: l, i: ix, line: n }; continue; }
        if (o.t === 'op' && o.v === '(') {
          c.next(); var args = [];
          if (c.peek() && c.peek().v !== ')') for (;;) { args.push(expr(c, n, 0)); if (c.peek() && c.peek().v === ',') { c.next(); continue; } break; }
          var cl = c.next(); if (!cl || cl.v !== ')') throw new PyErr(n, cl && (cl.t === 'name' || cl.t === 'str' || cl.t === 'num') ? 'Something is missing inside the brackets, such as a +.' : 'Check the brackets on this line.');
          l = { k: 'call', f: l, a: args, line: n }; continue;
        }
        var b = (o.t === 'op' || o.t === 'kw') && BP[o.v]; if (!b || b <= bp) return l;
        c.next(); if (!c.peek()) throw new PyErr(n, 'Something is missing after ' + o.v + '.');
        l = { k: 'bin', o: o.v, a: l, b: expr(c, n, o.v === '**' ? b - 1 : b), line: n };
      }
    }
    if (rows.length && rows[0].ind > 0) throw new PyErr(rows[0].line, 'This line is too far in, so move it out.');
    return block(0, -1);
  }

  /* ---------- values ---------- */
  function isN(v) { return typeof v === 'number' || v instanceof PF; }
  function N(v) { return v instanceof PF ? v.v : +v; }
  function str(v) {
    if (v === null || v === undefined) return 'None';
    if (v === true) return 'True'; if (v === false) return 'False';
    if (v instanceof PF) return Number.isInteger(v.v) ? v.v + '.0' : String(v.v);
    if (v && v.sprite) return v.name; if (Array.isArray(v)) return '[' + v.map(function (x) { return typeof x === 'string' ? "'" + x + "'" : str(x); }).join(', ') + ']'; if (v.def) return v.n; return String(v);
  }
  function truthy(v) { return v instanceof PF ? v.v !== 0 : Array.isArray(v) ? v.length > 0 : !!v; }
  function near(word, list) {
    var best = null, bd = 3;
    list.forEach(function (w) {
      var a = word.toLowerCase(), b = w.toLowerCase(), d = []; for (var i = 0; i <= a.length; i++) { d[i] = [i]; for (var j = 1; j <= b.length; j++) d[i][j] = i ? Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : j; }
      var x = d[a.length][b.length]; if (x < bd && x < Math.max(2, w.length * .6)) { bd = x; best = w; }
    }); return best;
  }

  /* ---------- the stage world: 480 wide, 360 high, 0,0 in the middle ---------- */
  function World(setup, rnd) {
    this.rnd = rnd || Math.random; this.w = 480; this.h = 360; this.sky = 'night'; this.lines = []; this.out = []; this.tw = null; this.log = { catches: 0, misses: 0, moves: 0, turns: [], said: [] };
    var me = this; this.sprites = {};
    var base = { rocket: { x: -180, y: 0, dir: 90, size: 60, show: true }, star: { x: 0, y: 150, dir: 0, size: 50, show: false }, planet: { x: 150, y: 0, dir: 0, size: 90, show: false }, alien: { x: 120, y: -60, dir: 0, size: 80, show: false } };
    Object.keys(base).forEach(function (k) { me.sprites[k] = Object.assign({ sprite: true, name: k, colour: 'yellow', pen: false, say: '', miss: false }, base[k], (setup || {})[k] || {}); });
  }
  var METHODS = {
    move: [1, 'num', function (w, s, a) { var r = s.dir * Math.PI / 180, d = N(a[0]), x0 = s.x, y0 = s.y; s.x += Math.sin(r) * d; s.y += Math.cos(r) * d; if (s.pen) w.lines.push({ x0: x0, y0: y0, x1: s.x, y1: s.y, c: s.colour }); w.log.moves++; w.tw = { s: s, k: 'move', x0: x0, y0: y0, d: Math.min(900, 160 + Math.abs(d) * 1.7), ln: s.pen ? w.lines.length - 1 : -1 }; }],
    turn: [1, 'num', function (w, s, a) { var d0 = s.dir; s.dir += N(a[0]); w.log.turns.push(N(a[0])); w.tw = { s: s, k: 'turn', d0: d0, d: Math.min(500, 120 + Math.abs(N(a[0])) * 1.4) }; }],
    say: [1, 'any', function (w, s, a) { s.say = str(a[0]); w.log.said.push([s.name, s.say]); w.tw = { s: s, k: 'say', d: 700 }; }],
    go_to: [2, 'num', function (w, s, a) { var x0 = s.x, y0 = s.y; s.x = N(a[0]); s.y = N(a[1]); if (s.pen) w.lines.push({ x0: x0, y0: y0, x1: s.x, y1: s.y, c: s.colour }); w.tw = { s: s, k: 'move', x0: x0, y0: y0, d: 450, ln: s.pen ? w.lines.length - 1 : -1 }; }],
    pen_down: [0, '', function (w, s) { s.pen = true; }],
    pen_up: [0, '', function (w, s) { s.pen = false; }],
    show: [0, '', function (w, s) { s.show = true; }],
    hide: [0, '', function (w, s) { s.show = false; }],
    fall: [1, 'num', function (w, s, a) { if (s.miss || s.y < -178) top(w, s); s.y -= N(a[0]); if (s.y > 200) s.y = 200; s.miss = s.y < -172; if (s.miss) w.log.misses++; w.frame = true; }],
    go_to_top: [0, '', function (w, s) { top(w, s); w.log.tops = (w.log.tops || 0) + 1; }],
    touching: [1, 'sprite', function (w, s, a) { var o = a[0], t = s.show && o.show && Math.hypot(s.x - o.x, s.y - o.y) < (s.size + o.size) * .36; if (t) { if (!s.was) w.log.catches++; s.was = true; } else s.was = false; return t; }],
    missed: [0, '', function (w, s) { return !!s.miss; }]
  };
  function top(w, s) { s.y = 165; s.x = Math.round((w.rnd() * 2 - 1) * 200); s.miss = false; s.was = false; }
  var ATTR = { size: 'num', x: 'num', y: 'num', colour: 'colour' };

  function MM(o) { return o.M || METHODS; }
  function AA(o) { return o.A || ATTR; }

  /* ---------- runner: one yield for each line that runs ---------- */
  function Run(ast, world) {
    var env = {}, W = world, OBJ = Object.assign({}, W.custom ? {} : { stage: { stage: true } }, W.sprites);
    var FN = { print: 1, str: 1, int: 1, range: 1, randint: 1, wait: 1, round: 1, len: 1 };
    var top = env, deep = 0, has = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };   // env is where names live now. Inside a def it is a fresh one, and the main program's names can still be read
    this.env = env;
    function names() { return Object.keys(env).concat(env === top ? [] : Object.keys(top), Object.keys(OBJ), Object.keys(FN)); }
    function fail(n, m) { throw new PyErr(n, m); }
    function look(e) {
      if (has(env, e.v)) return env[e.v]; if (has(top, e.v)) return top[e.v];
      if (OBJ[e.v]) return OBJ[e.v];
      if (FN[e.v]) fail(e.line, e.v + ' needs brackets after it, like ' + e.v + '(...).');
      var g = near(e.v, names()); fail(e.line, 'Python cannot find ' + e.v + (g ? ', but it does know ' + g + '.' : ', so give it a value first, such as ' + e.v + ' = 0.'));
    }
    function ev(e) {
      switch (e.k) {
        case 'num': case 'str': case 'bool': return e.v;
        case 'name': return look(e);
        case 'neg': var z = ev(e.a); if (!isN(z)) fail(e.line, 'A minus sign only works with a number.'); return z instanceof PF ? new PF(-z.v) : -z;
        case 'not': return !truthy(ev(e.a));
        case 'attr': var o = ev(e.o); if (o && o.sprite && AA(o)[e.v]) return o[e.v]; if (o && o.sprite && MM(o)[e.v]) fail(e.line, e.v + ' needs brackets after it, like ' + o.name + '.' + e.v + '(...).'); return noAttr(o, e);
        case 'call': return call(e);
        case 'list': return e.a.map(ev);
        case 'at': var ar = ev(e.o), ai = ev(e.i); if (!Array.isArray(ar) && typeof ar !== 'string') fail(e.line, 'Only a list can use square brackets like this.'); if (typeof ai !== 'number') fail(e.line, 'The number in square brackets has to be a whole number.'); if (ai < 0) ai += ar.length; if (ai < 0 || ai >= ar.length) fail(e.line, ar.length ? 'This list only goes from 0 to ' + (ar.length - 1) + '.' : 'This list is empty, so there is nothing to look at.'); return ar[ai];
        case 'bin': return bin(e);
      }
    }
    function noAttr(o, e) {
      if (Array.isArray(o)) { var lg = near(e.v, ['append', 'pop']); fail(e.line, 'A list does not know ' + e.v + (lg ? ', but it does know ' + lg + '.' : '.')); }
      if (!o || !(o.sprite || o.stage)) fail(e.line, 'Only a sprite can use a dot, so check the word before it.');
      var l = o.stage ? ['sky'] : Object.keys(AA(o)).concat(Object.keys(MM(o))), g = /^colou?r$/i.test(e.v) ? 'colour' : near(e.v, l);
      fail(e.line, (o.stage ? 'The stage' : 'The ' + o.name) + ' does not know ' + e.v + (g ? ', but it does know ' + g + '.' : '.'));
    }
    function call(e) {
      var a;
      if (e.f.k === 'attr') {
        var o = ev(e.f.o); if (Array.isArray(o) && (e.f.v === 'append' || e.f.v === 'pop')) return onList(o, e); var M = o && o.sprite && MM(o)[e.f.v]; if (!M) { if (o && o.sprite && AA(o)[e.f.v]) fail(e.line, 'Use = with ' + e.f.v + ', like ' + o.name + '.' + e.f.v + ' = 80.'); noAttr(o, e.f); }
        a = e.a.map(ev);
        if (a.length !== M[0]) fail(e.line, e.f.v + (M[0] ? ' needs ' + (M[0] === 1 ? 'one thing' : M[0] === 3 ? 'three numbers' : 'two numbers') + ' inside the brackets.' : ' does not need anything inside the brackets.'));
        if (M[1] === 'num') a.forEach(function (v) { if (!isN(v)) fail(e.line, e.f.v + ' needs a number inside the brackets.'); });
        if (M[1] === 'sprite' && !(a[0] && a[0].sprite)) fail(e.line, M[3] || 'touching needs a sprite inside the brackets, such as rocket.');
        var rv = M[2](W, o, a); if (rv && rv.err) fail(e.line, rv.err); return rv;
      }
      if (e.f.k !== 'name') fail(e.line, 'Python cannot run this as a command.');
      var f = e.f.v, mine = has(env, f) ? env[f] : has(top, f) ? top[f] : null; if (mine && mine.def) { var g0 = enter(mine, e), r0, n0 = 0; for (;;) { r0 = g0.next(); if (r0.done) return r0.value; if (++n0 > 20000) fail(e.line, f + ' never finishes, so check its repeats.'); } }
      if (!FN[f] || has(env, f) || has(top, f)) {
        if (has(env, f) || has(top, f) || OBJ[f]) fail(e.line, f + ' is not a command, so it does not need brackets.');
        if (LATER.indexOf(f) > -1) fail(e.line, 'Real Python has ' + f + ', but this tool does not use it.');
        var g = near(f, Object.keys(FN).concat(names().filter(function (k) { var q = has(env, k) ? env[k] : top[k]; return q && q.def; }))); fail(e.line, 'Python does not know the command ' + f + (g ? ', but it does know ' + g + '.' : '.'));
      }
      a = e.a.map(ev);
      function need(n) { if (a.length !== n) fail(e.line, f + ' needs ' + (n === 1 ? 'one thing' : 'two numbers') + ' inside the brackets.'); }
      function nums() { a.forEach(function (v) { if (!isN(v)) fail(e.line, f + ' needs a number inside the brackets.'); }); }
      if (f === 'print') { W.out.push(a.map(str).join(' ')); return null; }
      if (f === 'str') { need(1); return str(a[0]); }
      if (f === 'int') { need(1); var i = isN(a[0]) ? N(a[0]) : (/^\s*-?\d+\s*$/.test(a[0]) ? +a[0] : NaN); if (isNaN(i)) fail(e.line, 'int can only turn digits into a number.'); return Math.trunc(i); }
      if (f === 'len') { need(1); if (typeof a[0] !== 'string' && !Array.isArray(a[0])) fail(e.line, 'len counts the things in a list, or the letters in some text.'); return a[0].length; }
      if (f === 'round') { need(1); nums(); return Math.round(N(a[0])); }
      if (f === 'wait') { need(1); nums(); W.tw = { k: 'wait', d: Math.max(0, Math.min(10, N(a[0]))) * 1000 }; return null; }
      if (f === 'randint') { need(2); nums(); var lo = N(a[0]), hi = N(a[1]); if (lo > hi) fail(e.line, 'Put the smaller number first in randint.'); return lo + Math.floor((W.rnd || Math.random).call(W) * (hi - lo + 1)); }
      if (f === 'range') { if (a.length < 1 || a.length > 2) fail(e.line, 'range needs a number inside the brackets.'); nums(); a.forEach(function (v) { if (v instanceof PF) fail(e.line, 'range needs a whole number.'); }); return { range: a.length === 1 ? [0, a[0]] : [a[0], a[1]] }; }
    }
    /* a def makes its own small set of names, runs its lines, then throws those names away */
    function* enter(d, e) {
      var a = e.a.map(ev), i; if (a.length !== d.ps.length) fail(e.line, d.n + ' needs ' + (d.ps.length ? d.ps.join(' and ') + ' inside the brackets.' : 'nothing inside the brackets.'));
      if (++deep > 40) fail(e.line, d.n + ' keeps calling itself and never stops.'); var was = env; env = {}; for (i = 0; i < a.length; i++) env[d.ps[i]] = a[i];
      try { var r = yield* block(d.b, true); return r && r.ret !== undefined ? r.ret : null; } finally { env = was; deep--; }
    }
    function onList(o, e) {
      var a = e.a.map(ev), v, m; if (e.f.v === 'append') { if (a.length !== 1) fail(e.line, 'append needs one thing inside the brackets.'); if (W.list && (m = W.list('append', o, a[0]))) fail(e.line, m); o.push(a[0]); if (o.length > 500) fail(e.line, 'This list has got too long.'); return null; }
      if (a.length) fail(e.line, 'pop does not need anything inside the brackets.'); if (!o.length) fail(e.line, 'This list is empty, so there is nothing to take off it.'); v = o.pop(); if (W.list) W.list('pop', o, v); return v;
    }
    function bin(e) {
      if (e.o === 'and') { var l = ev(e.a); return truthy(l) ? ev(e.b) : l; }
      if (e.o === 'or') { var m = ev(e.a); return truthy(m) ? m : ev(e.b); }
      var a = ev(e.a), b = ev(e.b), n = isN(a) && isN(b), fl = a instanceof PF || b instanceof PF, x, y;
      if (e.o === '==') return n ? N(a) === N(b) : a === b; if (e.o === '!=') return n ? N(a) !== N(b) : a !== b;
      var ts = typeof a === 'string', us = typeof b === 'string';
      if ('<><=>='.indexOf(e.o) > -1) { if (!n && !(ts && us)) fail(e.line, 'You can only compare a number with a number.'); x = n ? N(a) : a; y = n ? N(b) : b; return e.o === '<' ? x < y : e.o === '>' ? x > y : e.o === '<=' ? x <= y : x >= y; }
      if (e.o === '+' && ts && us) return a + b;
      if (e.o === '*' && ((ts && typeof b === 'number') || (us && typeof a === 'number'))) return (ts ? a : b).repeat(Math.max(0, Math.min(200, ts ? b : a)));
      if (!n) { if (e.o === '+' && (ts && isN(b) || us && isN(a))) fail(e.line, 'You cannot join words and a number, so put the number inside str( ).'); fail(e.line, 'This sum only works with numbers.'); }
      x = N(a); y = N(b); var r;
      if ((e.o === '/' || e.o === '//' || e.o === '%') && y === 0) fail(e.line, 'You cannot divide by 0.');
      switch (e.o) { case '+': r = x + y; break; case '-': r = x - y; break; case '*': r = x * y; break; case '/': return new PF(x / y); case '//': r = Math.floor(x / y); break; case '%': r = x - y * Math.floor(x / y); break; case '**': r = Math.pow(x, y); if (y < 0) fl = true; break; }
      return fl ? new PF(r) : r;
    }
    function step(s, kind, set) { var t = W.tw, f = W.frame; W.tw = null; W.frame = false; return { line: s.line, kind: kind, tw: t, frame: f, set: set || null }; }
    function* block(b, inner) {
      for (var i = 0; i < b.length; i++) {
        var s = b[i], r;
        if (s.k === 'set') {
          var v = ev(s.v);
          if (s.to.k === 'name') {
            if (OBJ[s.to.v]) fail(s.line, s.to.v + ' is already the name of ' + (s.to.v === 'stage' ? 'the stage' : 'a sprite') + ', so choose a different name.');
            if (FN[s.to.v]) fail(s.line, s.to.v + ' is already a command, so choose a different name.');
            if (v === null || v === undefined || v.range) fail(s.line, 'That does not give a value to store.');
            if (v.def) fail(s.line, 'That does not give a value to store.'); if (env !== top && !has(env, s.to.v) && has(top, s.to.v)) fail(s.line, s.to.v + ' belongs to the main program, so change it outside the def.');
            if (W.guard && env === top) { var gm = W.guard(s.to.v, env[s.to.v], v); if (gm) fail(s.line, gm); }
            env[s.to.v] = v; yield step(s, inner ? 'deep' : 'line', s.to.v);
          } else {
            var o = ev(s.to.o), at = s.to.v;
            if (o && o.stage && at === 'sky') { if (!SKIES[v]) fail(s.line, 'The sky can be ' + Object.keys(SKIES).join(', ') + '.'); W.sky = v; }
            else {
              var ty = o && o.sprite && AA(o)[at]; if (!ty) { if (o && o.sprite && MM(o)[at]) fail(s.line, at + ' is a command, so write ' + o.name + '.' + at + '(...).'); noAttr(o, s.to); }
              if (ty === 'text') o[at] = str(v);
              else if (ty === 'colour') { if (!COLOURS[v]) fail(s.line, 'The colours are ' + Object.keys(COLOURS).join(', ') + ', and the colour goes in speech marks.'); o.colour = v; }
              else { if (!isN(v)) fail(s.line, at + ' needs a number.'); o[at] = at === 'size' ? Math.max(5, Math.min(400, N(v))) : N(v); }
            }
            yield step(s, inner ? 'deep' : 'line');
          }
        } else if (s.k === 'def') { if (OBJ[s.n] || FN[s.n]) fail(s.line, s.n + ' is already a name that Python knows, so choose a different one.'); env[s.n] = { def: true, n: s.n, ps: s.ps, b: s.b }; yield step(s, inner ? 'deep' : 'line'); }
        else if (s.k === 'return') { var rt = s.v ? ev(s.v) : null; yield step(s, 'deep'); return { ret: rt }; }
        else if (s.k === 'do') { var ud = s.v.f.k === 'name' && (has(env, s.v.f.v) ? env[s.v.f.v] : top[s.v.f.v]); if (ud && ud.def) { yield step(s, 'line'); yield* enter(ud, s.v); } else ev(s.v); yield step(s, inner ? 'deep' : 'line'); }
        else if (s.k === 'if') { var c = truthy(ev(s.c)); yield step(s, 'head'); var bb = c ? s.b : s.e; if (bb) { r = yield* block(bb, true); if (r) return r; } }
        else if (s.k === 'while') { while (truthy(ev(s.c))) { yield step(s, 'head'); r = yield* block(s.b, false); if (r === 'break') break; if (r && r.ret !== undefined) return r; yield { line: s.line, kind: 'loop' }; } }
        else if (s.k === 'for') {
          var it = ev(s.it); if (Array.isArray(it)) { for (var qi = 0; qi < it.length; qi++) { env[s.v] = it[qi]; yield step(s, 'head', s.v); r = yield* block(s.b, false); if (r === 'break') break; if (r && r.ret !== undefined) return r; yield { line: s.line, kind: 'loop' }; } continue; } if (!it || !it.range) fail(s.line, 'Use range to say how many times, such as range(4).');
          for (var q = it.range[0]; q < it.range[1]; q++) { env[s.v] = q; yield step(s, 'head', s.v); r = yield* block(s.b, false); if (r === 'break') break; if (r && r.ret !== undefined) return r; yield { line: s.line, kind: 'loop' }; }
        } else if (s.k === 'break' || s.k === 'continue') { yield step(s, 'deep'); return s.k; }
        else yield step(s, 'line');
      }
    }
    this.go = block(ast, false);
  }

  /* ---------- the same line, written as a block ---------- */
  function words(e) {
    switch (e.k) {
      case 'num': return str(e.v); case 'str': return e.v; case 'bool': return e.v ? 'true' : 'false'; case 'name': return e.v; case 'neg': return '-' + words(e.a); case 'not': return 'not ' + words(e.a);
      case 'attr': return words(e.o) + ' ' + e.v; case 'list': return e.a.length ? 'list of ' + e.a.map(words).join(', ') : 'empty list'; case 'at': return 'item ' + words(e.i) + ' of ' + words(e.o);
      case 'bin': var O = { '==': '=', '!=': 'is not', '*': '×', '/': '÷', '//': '÷', '%': 'mod', '**': 'to the power of' }; if (e.o === '+' && (e.a.k === 'str' || e.b.k === 'str')) return 'join ' + words(e.a) + ' and ' + words(e.b); return words(e.a) + ' ' + (O[e.o] || e.o) + ' ' + words(e.b);
      case 'call': if (e.f.k === 'attr') { var w = words(e.f.o), a = e.a.map(words).join(' '); return { move: w + ': move ' + a + ' steps', turn: w + ': turn right ' + a + ' degrees', say: w + ': say ' + a, go_to: w + ': go to ' + e.a.map(words).join(', '), pen_down: w + ': pen down', pen_up: w + ': pen up', show: w + ': show', hide: w + ': hide', fall: w + ': fall by ' + a, go_to_top: w + ': go to the top', touching: w + ' touching ' + a, missed: w === 'star' ? w + ' at the bottom' : w + ' missed' }[e.f.v] || w + ': ' + e.f.v.replace(/_/g, ' ') + (a ? ' ' + a : ''); }
        var b = e.a.map(words); return { print: 'show ' + b.join(' '), str: b[0], int: b[0], range: b[b.length - 1], randint: 'pick random ' + b.join(' to '), wait: 'wait ' + b[0] + ' seconds', round: 'round ' + b[0], len: 'length of ' + b[0] }[e.f.v] || e.f.v + (b.length ? ' ' + b.join(', ') : '');
    }
  }
  function blocks(ast) {
    var out = {};
    (function walk(b) {
      b.forEach(function (s) {
        if (s.k === 'set') { var n = words(s.to), c = s.v.k === 'bin' && (s.v.o === '+' || s.v.o === '-') && words(s.v.a) === n && s.v.b.k !== 'str'; out[s.line] = { g: s.to.k === 'name' ? 'var' : 'look', t: c ? 'change ' + n + ' by ' + (s.v.o === '-' ? '-' : '') + words(s.v.b) : (s.to.k === 'name' ? 'set ' + n + ' to ' : n + ': ').replace(/^(\w+) (\w+): $/, '$1: set $2 to ') + words(s.v) }; }
        else if (s.k === 'do') { var f = s.v.f.v; out[s.line] = { g: /^(move|turn|go_to|fall|go_to_top)$/.test(f) ? 'move' : /^(say|show|hide|print)$/.test(f) ? 'look' : /^pen/.test(f) ? 'pen' : 'ctl', t: words(s.v) }; }
        else if (s.k === 'if') { out[s.line] = { g: 'ctl', t: 'if ' + words(s.c) + ' then' }; walk(s.b); if (s.e) { if (s.el !== undefined) out[s.el] = { g: 'ctl', t: 'else' }; walk(s.e); } }
        else if (s.k === 'def') { out[s.line] = { g: 'ctl', t: 'define ' + s.n + (s.ps.length ? ' (' + s.ps.join(', ') + ')' : '') }; walk(s.b); }
        else if (s.k === 'return') out[s.line] = { g: 'ctl', t: 'give back' + (s.v ? ' ' + words(s.v) : '') };
        else if (s.k === 'while') { out[s.line] = { g: 'ctl', t: s.c.k === 'bool' && s.c.v ? 'forever' : 'repeat while ' + words(s.c) }; walk(s.b); }
        else if (s.k === 'for') { out[s.line] = { g: 'ctl', t: 'repeat ' + words(s.it) + ' times' }; walk(s.b); }
        else out[s.line] = { g: 'ctl', t: s.k === 'break' ? 'stop repeating' : s.k };
      });
    })(ast); return out;
  }

  var api = { PyErr: PyErr, tokens: tokens, parse: parse, World: World, Run: Run, str: str, blocks: blocks, COLOURS: COLOURS, SKIES: SKIES, METHODS: METHODS, ATTR: ATTR };
  if (typeof module !== 'undefined') module.exports = api; else root.PyCore = api;
})(this);
