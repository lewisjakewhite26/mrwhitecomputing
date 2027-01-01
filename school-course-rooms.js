/* The five rooms for the school courses. Each one has its walls, what's on the floor, what they jump on, the giant things lying about and somebody watching.
   k is the box of shapes from school-course-world.js */
window.COURSE_ROOMS = function (k) {
  'use strict';
  var T = window.THREE, W = '#ffffff', NAVY = '#16213d', GREY = '#9fb2c4', rnd = k.rnd, pile = k.pile;
  function each(n, f) { for (var i = 0; i < n; i++) f(i); }
  /* a desk or counter to stand behind */
  function counter(p, w, c, top) { p.B(w, 3.1, 1.6, c, 0, 1.55, 0).B(w + .4, .3, 2, top, 0, 3.2, .1); }
  function ring(p, r, t, c, x, y, z, rx, ry) { p.G(new T.TorusGeometry(r, t, 12, 30), c, x, y, z, rx || 0, ry || 0); }
  return {
    pe: {
      name: 'PE hall', goo: 'lava', colour: '#f23c00', dark: '#9c1400', light: '#ff8a00', glow: '#a82000', low: ['#27b36a', '#1f9d5b'], high: ['#f4f8fc', '#e6eef6'], windows: [[-19.4, 17], [-9, 9]],
      /* wall bars, a basketball hoop, and the PE teacher on a stack of boxes */
      back: function (p) { [-9.4, 9.4].forEach(function (x) { [-2.4, 0, 2.4].forEach(function (d) { p.B(.34, 8.4, .5, '#c98a4b', x + d, 4.6, -.3, .1); }); each(9, function (i) { p.B(5, .24, .24, '#e8b070', x, 1.2 + i * .92, .05, .1); }); }); p.B(4.6, 3, .3, W, 0, 9.8, -.4, .12).B(1.9, 1.4, .1, '#ff5147', 0, 9.5, -.2, .06).B(1.5, 1, .1, W, 0, 9.5, -.15, .05); ring(p, .78, .1, '#ff8a1f', 0, 8.7, .75, Math.PI / 2); each(8, function (i) { var a = i * .785; p.C(.03, .03, 1, W, Math.cos(a) * .58, 8.15, .75 + Math.sin(a) * .58, 0, 0, 0, 6); }); p.B(3.6, 1.1, 1.7, '#c98a4b', 0, .55, .2, .12).B(3.2, 1, 1.6, '#e8b070', 0, 1.6, .2, .12).B(2.9, .5, 1.6, '#f4f0ea', 0, 2.35, .2, .2); },
      who: [{ s: 5, h: 0, c: 0, t: 5 }, { hat: 'sweatband', neck: 'medal' }], stand: 2.62,
      tile: function (p, x, z, c) { p.B(3.72, .8, 3.72, c, x, -.4, z, .26).B(3.2, .1, 3.2, k.mix(c), x, .02, z, .05).B(3.3, .9, 3.3, '#31425e', x, -1.2, z, .1); },
      props: {
        football: function () { var p = pile(); p.S(1.5, W, 0, 1.2, 0); [[0, 1, 0], [.9, .2, .5], [-.8, .3, .6], [.1, -.1, 1], [.5, .3, -.9], [-.6, .2, -.8]].forEach(function (q) { var l = Math.hypot(q[0], q[1], q[2]); p.S(.42, NAVY, q[0] / l * 1.18, 1.2 + q[1] / l * 1.18, q[2] / l * 1.18); }); return p; },
        cones: function () { var p = pile(); [[-.9, .3], [.9, .6], [0, -.9]].forEach(function (q) { p.B(1.3, .2, 1.3, '#ff8a1f', q[0], .2, q[1], .06).C(.1, .5, 1.7, '#ff8a1f', q[0], 1.1, q[1]).C(.25, .35, .4, W, q[0], 1.2, q[1]); }); return p; },
        hoops: function () { var p = pile(); ring(p, 1.5, .16, '#ffd21f', 0, 1.3, 0, .35, .4); ring(p, 1.5, .16, '#2f8cff', .9, 1.1, -.8, .2, -.5); return p; },
        bell: function () { return pile().C(.26, .26, 3.2, '#c9d3dd', 0, 1.1, 0, 0, 0, 1.571).B(.9, 2, 2, NAVY, -1.6, 1.1, 0, .2).B(.9, 2, 2, NAVY, 1.6, 1.1, 0, .2).B(.5, 1.5, 1.5, '#ff5147', -2.1, 1.1, 0, .16).B(.5, 1.5, 1.5, '#ff5147', 2.1, 1.1, 0, .16); },
        basket: function () { var p = pile(); p.S(1.5, '#f27d2a', 0, 1.2, 0); ring(p, 1.5, .05, NAVY, 0, 1.2, 0, 0, 0); ring(p, 1.5, .05, NAVY, 0, 1.2, 0, 0, 1.571); ring(p, 1.5, .05, NAVY, 0, 1.2, 0, 1.571, 0); return p; },
        skittles: function () { var p = pile(); [[-.8, .4], [.5, .7], [.3, -.8]].forEach(function (q, i) { p.C(.3, .55, 1.7, ['#9a4dff', '#1db954', '#ff3f6b'][i], q[0], .9, q[1]).S(.42, ['#9a4dff', '#1db954', '#ff3f6b'][i], q[0], 2, q[1]).C(.36, .4, .24, W, q[0], 1.5, q[1]); }); return p; }
      }
    },
    dinner: {
      name: 'Dinner hall', goo: 'custard', colour: '#ffc60a', dark: '#ffbe04', light: '#ffca12', low: ['#1f93c9', '#2aa3d8'], high: ['#f4f8fc', '#e6eef6'], windows: [[-19.4, -10.6, 9.4, 17], [-9, 0, 9]],
      back: function (p) { counter(p, 8.4, '#e9eff5', GREY); each(7, function (i) { p.B(1.22, .24, 2.1, i % 2 ? W : '#ff5a4d', -3.66 + i * 1.22, 7.1, .75, .08, .42); }); p.B(.35, 4.1, .35, GREY, -4.1, 5.2, .2).B(.35, 4.1, .35, GREY, 4.1, 5.2, .2).B(8, 3.6, .2, '#31425e', 0, 5.1, -.42); [['#ff8a2b', -2.9], ['#42c463', 2.9]].forEach(function (q) { p.B(1.9, .36, 1.3, '#7f93a8', q[1], 3.5, .2); each(7, function (i) { p.B(.42, .42, .42, q[0], q[1] - .6 + (i % 4) * .4, 3.72 + (i > 3 ? .2 : 0), .05 + (i % 2) * .4, .07, rnd(), rnd()); }); }); },
      who: [{ s: 4, h: 6, c: 1, t: 4 }, { hat: 'chef' }], stand: 1.95,
      tile: function (p, x, z, c) { p.B(3.72, .62, 3.72, c, x, -.31, z, .14).B(3.16, .1, 3.16, k.mix(c), x, .02, z, .05); [-1, 1].forEach(function (s) { [-1, 1].forEach(function (t) { p.B(.5, 1.5, .5, '#eef3f8', x + s * 1.45, -1.2, z + t * 1.45, .08); }); }); },
      props: {
        broc: function () { var p = pile(); p.B(.9, 2.1, .9, '#8fd15a', 0, 1, 0, .16); [[0, 2.9, 0, 1.7], [-1, 2.4, .2, 1.25], [1, 2.5, -.1, 1.25], [.1, 2.4, .95, 1.2], [0, 2.5, -1, 1.2], [-.55, 3.5, .3, 1], [.6, 3.5, .2, .95]].forEach(function (q, i) { p.B(q[3], q[3] * .9, q[3], '#2fa84a', q[0], q[1], q[2], .26, 0, i); }); return p; },
        fingers: function () { var p = pile(); [[0, .5, 0, 0, 0], [.2, 1.5, -.1, .28, .5]].forEach(function (q) { p.B(4, 1, 1.35, '#e9922e', q[0], q[1], q[2], .22, 0, q[4], q[3]); }); each(18, function (i) { var u = -1.6 + rnd() * 3.2, w = -.5 + rnd(); p.B(.17, .12, .17, i % 2 ? '#f7b455' : '#c97418', .2 + Math.cos(.5) * u + Math.sin(.5) * w, 2.02 + u * .27, -.1 - Math.sin(.5) * u + Math.cos(.5) * w, .03, 0, i); }); return p; },
        peas: function () { return pile().S(.85, '#5ccf4a', -.7, .55, .3).S(.85, '#5ccf4a', .75, .55, .4).S(.85, '#5ccf4a', .05, .6, -.8); },
        spoon: function () { var p = pile(), g = new T.SphereGeometry(1.2, 24, 16); g.scale(1.35, .35, 1); return p.G(g, '#c9d3dd', -1, .35, 0).B(5, .28, .5, '#c9d3dd', 2.3, 1.3, 0, .1, 0, 0, .34); },
        sprout: function () { var p = pile(); p.S(1.25, '#7bc043', 0, .8, 0); each(4, function (i) { p.B(1.5, 1.3, .3, '#5da832', Math.sin(i * 1.57) * 1.05, .75, Math.cos(i * 1.57) * 1.05, .14, -.25 * Math.cos(i * 1.57), i * 1.57, 0); }); return p; },
        carrot: function () { return pile().C(.95, .25, 3.1, '#ff8a1f', 0, 1, 0, 0, 0, .35, 12).B(.3, 1.2, .3, '#36c26a', -.75, 3, 0, .1, 0, 0, .6).B(.3, 1.3, .3, '#36c26a', -.55, 3.1, .2, .1, .3).B(.3, 1.1, .3, '#36c26a', -.4, 3, -.2, .1, -.3, 0, -.2); }
      }
    },
    library: {
      name: 'Library', goo: 'ink', colour: '#3a2fc4', dark: '#2a1fa0', light: '#4f46e0', low: ['#f2a53a', '#e8962a'], high: ['#fdf6ea', '#f6ecd9'], windows: [[-19.4, 17], [-9, 9]],
      back: function (p) { [-9, 9].forEach(function (x) { p.B(7, 9.6, 1.1, '#a5642f', x, 4.8, -.2, .12); each(4, function (r) { p.B(6.3, 1.9, .2, '#6e3f1b', x, 1.5 + r * 2.25, .32, .05); each(11, function (i) { var h = 1.25 + (i * 7 + r * 3) % 4 * .13; p.B(.46, h, .7, ['#ff5147', '#2f8cff', '#ffd21f', '#1db954', '#9a4dff', '#19bfc4'][(i * 5 + r) % 6], x - 2.75 + i * .55, .58 + r * 2.25 + h / 2, .5, .06); }); }); }); counter(p, 6.4, '#a5642f', '#c98a4b'); p.B(1.1, .3, .9, '#ff5147', -2, 3.5, .2, .06).B(1, .3, .8, '#2f8cff', -1.95, 3.8, .2, .06, 0, .2).B(1.05, .3, .85, '#1db954', -2, 4.1, .2, .06, 0, -.15).B(.9, .7, .1, W, 1.9, 3.75, .3, .04, -.3); },
      who: [{ s: 1, h: 7, c: 6, t: 6 }, { face: 'specs' }], stand: 1.95,
      /* giant books, lying flat */
      tile: function (p, x, z, c) { p.B(3.72, .24, 3.72, c, x, -.1, z, .1).B(3.72, .24, 3.72, c, x, -1.3, z, .1).B(.34, 1.44, 3.72, c, x - 1.72, -.7, z, .12).B(3.3, 1, 3.5, '#fffaf0', x + .06, -.7, z, .05); [-.95, -.7, -.45].forEach(function (y) { p.B(3.34, .05, 3.54, '#dcd0b8', x + .06, y, z, .02); }); p.B(2.7, .08, 2.7, k.mix(c), x + .15, .03, z, .04); },
      props: {
        pencil: function () { var p = pile(); return p.C(.55, .55, 4, '#ffd21f', 0, 1.3, 0, 0, 0, 1.2, 6).C(.18, .55, 1, '#f3cfa0', -2.33, 2.2, 0, 0, 0, 1.2, 6).C(.03, .18, .36, NAVY, -2.96, 2.45, 0, 0, 0, 1.2, 6).C(.58, .58, .5, '#ff8fb0', 2.1, .485, 0, 0, 0, 1.2, 6); },
        openbook: function () { return pile().B(2.5, .3, 3.1, '#2f8cff', -1.2, .9, 0, .08, 0, 0, .3).B(2.5, .3, 3.1, '#2f8cff', 1.2, .9, 0, .08, 0, 0, -.3).B(2.3, .3, 2.8, W, -1.15, 1.15, 0, .08, 0, 0, .3).B(2.3, .3, 2.8, W, 1.15, 1.15, 0, .08, 0, 0, -.3); },
        stack: function () { var p = pile(); ['#ff5147', '#1db954', '#9a4dff', '#ff8a1f'].forEach(function (c, i) { p.B(3 - i * .2, .6, 2.3, c, 0, .4 + i * .64, 0, .1, 0, i * .35 - .4).B(2.9 - i * .2, .4, 2.34, W, .1, .4 + i * .64, 0, .05, 0, i * .35 - .4); }); return p; },
        inkpot: function () { return pile().B(2.3, 1.9, 2.3, '#8fdcff', 0, .95, 0, .3).B(2, .9, 2, '#3a2fc4', 0, .7, 0, .2).C(.7, .7, .6, NAVY, 0, 2.1, 0); },
        rubber: function () { return pile().B(3.2, 1.2, 1.8, W, 0, .7, 0, .2, 0, .3).B(1.5, 1.26, 1.86, '#ff5fa8', -.85, .7, .26, .2, 0, .3); },
        glass: function () { var p = pile(); p.G(new T.TorusGeometry(1.15, .22, 12, 30), '#ff5147', -.5, 1.9, 0, 0, .3).C(1.1, 1.1, .1, '#cdeeff', -.5, 1.9, 0, 1.571, 0, .0).B(.4, 2, .4, '#a5642f', .75, .6, -.35, .14, 0, 0, .7); return p; }
      }
    },
    lab: {
      name: 'Science lab', goo: 'slime', colour: '#6fdc1f', dark: '#55c312', light: '#8cf03a', low: ['#7a52e0', '#6b44d0'], high: ['#f4f8fc', '#e6eef6'], windows: [[-19.4, 17], [-9, 0, 9]],
      back: function (p) { counter(p, 9, '#eef3f8', '#31425e'); [[-3.2, '#ff5147'], [-2.1, '#2f8cff'], [2.2, '#ffd21f'], [3.3, '#ff5fa8']].forEach(function (q, i) { if (i % 2) p.C(.16, .16, .7, '#d6efff', q[0], 4.4, .2).S(.46, q[1], q[0], 3.8, .2); else p.C(.14, .5, 1.1, q[1], q[0], 3.9, .2).C(.16, .16, .5, '#d6efff', q[0], 4.6, .2); }); [-9.6, 9.6].forEach(function (x, s) { p.B(5.6, .3, 1, '#31425e', x, 4.8, .1, .08).B(5.6, .3, 1, '#31425e', x, 7.4, .1, .08); each(5, function (i) { var c = ['#ff8a1f', '#1db954', '#2f8cff', '#ff5fa8', '#9a4dff'][(i + s * 2) % 5]; p.C(.4, .4, 1.1 + i % 2 * .3, c, x - 2.1 + i * 1.05, 5.5 + i % 2 * .15, .1).C(.3, .44, 1.2, c, x - 2.1 + i * 1.05, 8.15, .1); }); }); p.B(5.4, 2.6, .3, '#1f6b4a', 0, 8.3, -.3, .1).B(5.7, .2, .4, '#c98a4b', 0, 6.95, -.2, .05).B(.14, 1.2, .1, W, -1.7, 8.3, -.1, .03, 0, 0, .5).B(.14, 1.2, .1, W, -1.1, 8.3, -.1, .03, 0, 0, -.5).B(.8, .12, .1, W, -1.4, 8.1, -.1, .03); ring(p, .55, .06, W, 1, 8.3, -.12); ring(p, .3, .05, W, 1, 8.3, -.12); },
      who: [{ s: 2, h: 5, c: 4, t: 3 }, { face: 'goggles', top: 'labcoat' }], stand: 1.95,
      /* metal benches with a stripe round the edge */
      tile: function (p, x, z, c) { p.B(3.72, .62, 3.72, '#dfe6ee', x, -.31, z, .14); [-1, 1].forEach(function (s) { p.B(3.3, .2, .12, c, x, -.3, z + s * 1.84, .04).B(.12, .2, 3.3, c, x + s * 1.84, -.3, z, .04); }); p.B(3.16, .1, 3.16, k.mix(c), x, .02, z, .05).C(.6, .9, 1.4, '#7f93a8', x, -1.2, z); },
      props: {
        flask: function () { return pile().C(.35, 1.6, 2.2, '#ff5fa8', 0, 1.1, 0).C(.42, .42, 1, '#d6efff', 0, 2.6, 0).C(.6, .6, .2, W, 0, 3.1, 0); },
        tubes: function () { var p = pile(); p.B(3.6, .3, 1.3, '#c98a4b', 0, .9, 0, .1).B(3.6, .3, 1.3, '#c98a4b', 0, 2.1, 0, .1); ['#ff5147', '#2f8cff', '#ffd21f'].forEach(function (c, i) { p.C(.4, .4, 2.4, c, -1.1 + i * 1.1, 1.6, 0).C(.42, .42, .8, '#d6efff', -1.1 + i * 1.1, 3.1, 0); }); return p; },
        magnet: function () { var p = pile(), g = new T.TorusGeometry(1.2, .42, 12, 20, Math.PI); return p.G(g, '#ff5147', 0, 1.7, 0, 0, .3).B(.84, .8, .84, W, -1.15, 1.35, .35, .1, 0, .3).B(.84, .8, .84, W, 1.15, 1.35, -.35, .1, 0, .3); },
        atom: function () { var p = pile(); p.S(.7, '#ff8a1f', 0, 1.7, 0); [0, 1.05, 2.1].forEach(function (a, i) { p.G(new T.TorusGeometry(1.7, .09, 8, 36), ['#2f8cff', '#1db954', '#9a4dff'][i], 0, 1.7, 0, 1.2, a, 0); }); p.S(.28, '#2f8cff', 1.5, 2, .6).S(.28, '#1db954', -1.3, 1.3, .9).S(.28, '#9a4dff', .3, 2.9, -.9); return p; },
        battery: function () { return pile().C(1, 1, 2.6, '#16213d', 0, 1.2, 0).C(1.02, 1.02, .9, '#ffd21f', 0, 2, 0).C(.4, .4, .4, '#c9d3dd', 0, 2.7, 0); },
        bulb: function () { return pile().S(1.25, '#ffe66b', 0, 2.3, 0).C(.7, .95, .6, '#ffe66b', 0, 1.25, 0).C(.66, .66, .9, '#9fb2c4', 0, .6, 0).C(.72, .72, .14, '#7f93a8', 0, .5, 0).C(.72, .72, .14, '#7f93a8', 0, .8, 0); }
      }
    },
    pool: {
      name: 'Swimming pool', goo: 'water', colour: '#1fb4f0', dark: '#0f96dc', light: '#4fd0ff', low: ['#ff7f5c', '#ff7048'], high: ['#f4f8fc', '#e2f2fa'], windows: [[-19.4, 17], [-9, 0, 9]],
      /* a lifeguard's chair, a slide and lane ropes */
      back: function (p) { [-1.3, 1.3].forEach(function (x) { p.B(.34, 4.2, .34, '#ff5147', x, 2.1, .8, .08, .12).B(.34, 4.2, .34, '#ff5147', x, 2.1, -.6, .08, -.12); }); each(4, function (i) { p.B(2.6, .2, .24, W, 0, .8 + i * .9, .95 - i * .11, .06); }); p.B(3.1, .34, 2, W, 0, 4.2, .1, .1).B(3.1, 2.2, .3, W, 0, 5.3, -.75, .1); p.B(3, .3, 2.6, '#ffd21f', -10.5, 6.4, 0, .1); [-1.3, 1.3].forEach(function (x) { p.B(.3, 6.6, .3, '#ffd21f', -10.5 + x, 3.2, -1, .08).B(.3, 6.6, .3, '#ffd21f', -10.5 + x, 3.2, 1, .08); }); p.B(8.8, .3, 2.2, '#2f8cff', -6, 3.3, .2, .1, 0, 0, -.72).B(8.8, .8, .24, '#1b62c4', -6, 3.6, 1.3, .1, 0, 0, -.72).B(8.8, .8, .24, '#1b62c4', -6, 3.6, -.9, .1, 0, 0, -.72); p.B(5, 1.9, .2, W, 9.6, 6.9, 0, .1); each(3, function (i) { p.B(1.2, 1.3, .1, ['#1db954', '#2f8cff', '#ffd21f'][i], 8.1 + i * 1.5, 6.9, .14, .06); }); },
      who: [{ s: 6, h: 4, c: 0, t: 2 }, { hat: 'sunhat' }], stand: 4.38,
      /* foam floats, with no legs */
      tile: function (p, x, z, c) { p.B(3.72, .9, 3.72, c, x, -.45, z, .4).B(3.72, .5, 3.72, W, x, -1.1, z, .24).B(3.1, .1, 3.1, k.mix(c), x, .02, z, .05); },
      props: {
        ring: function () { var p = pile(); p.G(new T.TorusGeometry(1.5, .6, 14, 30), '#ff5147', 0, .4, 0, 1.571); each(4, function (i) { var g = new T.TorusGeometry(1.5, .615, 14, 8, .6); g.rotateZ(i * 1.571); p.G(g, W, 0, .4, 0, 1.571); }); return p; },
        beach: function () { var p = pile(); each(6, function (i) { var g = new T.SphereGeometry(1.5, 8, 16, i * 1.0472, 1.0472); p.G(g, ['#ff5147', W, '#2f8cff', W, '#ffd21f', W][i], 0, 1.1, 0, .3, 0, .3); }); return p; },
        duck: function () { return pile().B(2.6, 1.5, 1.8, '#ffd21f', 0, .7, 0, .6).S(.95, '#ffd21f', .9, 2.1, 0).B(.7, .3, .7, '#ff8a1f', 1.9, 2, 0, .12).S(.15, NAVY, 1.45, 2.5, .6).S(.15, NAVY, 1.45, 2.5, -.6).B(.8, .5, .6, '#ffd21f', -1.4, 1.4, 0, .2, 0, 0, -.5); },
        lilo: function () { var p = pile(); each(5, function (i) { p.B(4, .55, .68, i % 2 ? W : '#ff5fa8', 0, .35, -1.3 + i * .65, .26); }); p.B(.9, .7, 3.2, '#ff5fa8', -1.7, .7, 0, .3); return p; },
        noodles: function () { return pile().C(.34, .34, 4.4, '#1db954', 0, .4, -.5, 0, .3, 1.571).C(.34, .34, 4.4, '#ff8a1f', .2, .4, .5, 0, -.2, 1.571).C(.34, .34, 4, '#9a4dff', 0, .9, 0, 0, .9, 1.571); },
        bucket: function () { var p = pile(); p.C(1.2, .85, 1.9, '#ff5147', 0, 1, 0).C(1.28, 1.28, .2, '#ff8a80', 0, 1.9, 0); p.G(new T.TorusGeometry(1.15, .1, 8, 20, Math.PI), W, 0, 1.95, 0, .5); return p.B(.3, 2.2, .3, '#ffd21f', 1.8, 1, .3, .1, 0, 0, -.3).B(.9, .9, .25, '#ffd21f', 2.15, 2.2, .3, .16, 0, 0, -.3); }
      }
    }
  };
};
