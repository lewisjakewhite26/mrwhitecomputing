/* The 3D shop for the full screen coffee shop game: the room, the Office, the floor squares and everybody in it.
   It never decides anything itself. Walking, making and selling only happen because a script in cafe-code.js says so. */
(function () {
  'use strict';
  var FOLK = window.FOLK, T = window.THREE, CO = window.PY_COFFEE, $ = function (i) { return document.getElementById(i); };
  var C = { ink: '#0d2b3e', navy: '#015481', teal: '#12938a', teal2: '#159f95', wood: '#b87a4b', wood2: '#a66a3e', dark: '#5e3322', sleeve: '#8f5d37', white: '#ffffff', steel: '#cfdae2', red: '#c8443a', yellow: '#ffd23f', green: '#3fa866', leaf: '#2f8f5b', leaf2: '#3aa76b', slate: '#dbe5ec', path: '#aebcc6', pot: '#e08a52' };
  var N = function (v) { return v && v.v !== undefined ? v.v : +v; }, scene, cam, gl, cv = $('c3'), V = T.Vector3, SAVE = null, W = null, on = false;
  try { gl = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { document.body.classList.add('no3d'); return; }
  scene = new T.Scene(); scene.background = new T.Color(C.slate); cam = new T.PerspectiveCamera(28, 1, 1, 90);
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.shadowMap.autoUpdate = false;

  /* ---------- shapes. Everything that never moves is melted into one mesh ---------- */
  function tint(g, col) { var c = new T.Color(col), n, a; if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); n = g.attributes.position.count; a = new Float32Array(n * 3); for (var i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; }
  function put(g, col, x, y, z, r) { if (r) { if (r[0]) g.rotateX(r[0]); if (r[2]) g.rotateZ(r[2]); if (r[1]) g.rotateY(r[1]); } g.translate(x, y, z); return tint(g, col); }
  function box(w, h, d, r, col, x, y, z, ro) { return put(r ? new T.RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d), col, x, y, z, ro); }
  function tube(a, b, h, n, col, x, y, z, ro) { return put(new T.CylinderGeometry(a, b, h, n), col, x, y, z, ro); }
  function ball(r, col, x, y, z, s) { var g = new T.SphereGeometry(r, r < .06 ? 8 : r < .13 ? 10 : 14, r < .06 ? 6 : r < .13 ? 7 : 10); if (s) g.scale(s[0], s[1], s[2]); return put(g, col, x, y, z); }
  var paint = new T.MeshLambertMaterial({ vertexColors: true });
  function melt(L, cast, take) { var m = new T.Mesh(T.mergeGeometries(L), paint); m.castShadow = cast !== false; m.receiveShadow = take !== false; return m; }
  function canvas(w, h, f) { var c = document.createElement('canvas'), t; c.width = w; c.height = h; f(c.getContext('2d'), w, h); t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.draw = function (f2) { var x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); f2(x, w, h); t.needsUpdate = true; }; return t; }
  function round(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  /* ---------- the room. x runs left to right, z runs towards you ---------- */
  var TITLE = '', price0 = 3, setTitle, setPrice;
  var FLOOR = { x0: -5, x1: 10.5, z0: -4, z1: 4.2 }, WALLH = 2.7, WX = 5.3, DOORZ = [-1.95, -.65];
  function boxes(L, x, z, k) { [[0, 0, .62, 0], [.62, .22, .46, .3], [.1, 0, .44, -.2]].slice(0, k).forEach(function (q, i) { var y = i === 2 ? .62 : 0, h = q[2]; L.push(box(h, h, h, .02, '#b98a5c', x + q[0], y + h / 2, z + q[1], [0, q[3], 0])); L.push(box(h * .2, h + .008, h + .008, 0, '#d9b98f', x + q[0], y + h / 2, z + q[1], [0, q[3], 0])); }); }
  function plant(L, x, z, s) { L.push(tube(.3 * s, .22 * s, .46 * s, 14, C.pot, x, .23 * s, z)); L.push(tube(.26 * s, .26 * s, .04, 14, C.dark, x, .45 * s, z)); for (var k = 0; k < 7; k++) { var a = k * .9, l = new T.SphereGeometry(.2 * s, 8, 6); l.scale(.55, 1.9, .3); l.translate(0, .36 * s, 0); l.rotateX(.62); l.rotateY(a); l.translate(x, .48 * s, z); L.push(tint(l, k % 2 ? C.leaf : C.leaf2)); } var u = new T.SphereGeometry(.2 * s, 8, 6); u.scale(.5, 2.1, .5); u.translate(x, .86 * s, z); L.push(tint(u, C.leaf2)); }
  var shutBoxes, desk, door;
  (function () {
    var L = [], i, j;
    L.push(box(90, .2, 80, 0, '#7cbf7a', 2, -.34, 0)); L.push(box(90, .06, 3.6, 0, C.path, 2, -.24, 6.3)); L.push(box(90, .07, .16, 0, C.steel, 2, -.23, 8.1)); L.push(box(90, .05, 5.4, 0, '#56707f', 2, -.245, 10.85)); for (i = -14; i < 16; i++) L.push(box(1.5, .06, .13, 0, '#e9f0f4', i * 2.9, -.235, 10.7)); L.push(box(16, .3, 8.7, .06, C.steel, 2.75, -.23, .1));
    L.push(box(10.3, .05, 8.2, 0, '#94603a', .15, -.045, .1)); var tone = ['#bd8050', '#b87a4b', '#c4885a', '#b47546'];
    for (i = 0; i < 17; i++) for (j = 0; j < 4; j++) { var pl = 2.7, z0 = -4 + j * pl - (i % 3) * .9, a = Math.max(-4, z0), b = Math.min(4.2, z0 + pl), w = i === 16 ? .28 : .607; if (b > a) L.push(box(w, .05, b - a - .02, 0, tone[(i * 5 + j * 3) % 4], (i === 16 ? -4.86 : -4.6875) + i * .625, -.025, (a + b) / 2)); }
    /* the Office floor is carpet tiles, and grass runs round the outside */
    L.push(box(5.1, .05, 4.8, 0, '#6d8696', 7.95, -.045, -1.6)); for (i = 0; i < 5; i++) for (j = 0; j < 5; j++) L.push(box(.99, .05, .93, 0, (i + j) % 2 ? '#8aa2b1' : '#819aa9', 5.92 + i * 1.01, -.025, -3.53 + j * .95));
    L.push(box(5.2, .06, 3.5, .03, '#7cbf7a', 8, -.05, 2.62));
    scene.add(melt(L, false, true)); L = [];
    L.push(box(10.5, WALLH, .22, 0, C.teal, .05, WALLH / 2, -4.11)); L.push(box(.22, WALLH, 8.2, 0, C.teal2, -5.11, WALLH / 2, 0));
    L.push(box(10.3, .9, .06, 0, '#e9f0f4', .1, .45, -3.98)); L.push(box(.06, .9, 8.2, 0, '#e9f0f4', -4.98, .45, 0)); L.push(box(10.2, .07, .12, .02, C.wood2, .1, .92, -3.95)); L.push(box(.12, .07, 8.2, .02, C.wood2, -4.95, .92, 0));
    L.push(box(10.5, .12, .34, .03, C.white, .05, WALLH + .04, -4.1)); L.push(box(.34, .12, 8.4, .03, C.white, -5.1, WALLH + .04, .05));
    /* the Office: a tall back wall like the shop's, and low walls everywhere else so that you can always see in */
    L.push(box(5.4, WALLH, .22, 0, '#2f6f95', 7.95, WALLH / 2, -4.11)); L.push(box(5.1, .1, .06, .02, C.white, 7.95, .06, -3.98)); L.push(box(5.4, .12, .34, .03, C.white, 7.95, WALLH + .04, -4.1));
    [[-4, DOORZ[0]], [DOORZ[1], 4.2]].forEach(function (q) { var len = q[1] - q[0], m = (q[0] + q[1]) / 2; L.push(box(.2, 1.1, len, 0, '#e9f0f4', WX, .55, m)); L.push(box(.3, .1, len + .04, .03, C.navy, WX, 1.14, m)); });
    DOORZ.forEach(function (z, k) { L.push(box(.3, 1.9, .14, .03, C.navy, WX, .95, z + (k ? .04 : -.04))); }); L.push(box(.32, .16, DOORZ[1] - DOORZ[0] + .32, .03, C.navy, WX, 1.95, (DOORZ[0] + DOORZ[1]) / 2));
    L.push(box(5.2, .55, .2, 0, '#e9f0f4', 7.95, .27, .82)); L.push(box(5.3, .1, .3, .03, C.navy, 7.95, .59, .82)); L.push(box(.2, .55, 4.9, 0, '#e9f0f4', 10.55, .27, -1.6)); L.push(box(.3, .1, 5, .03, C.navy, 10.55, .59, -1.6));
    // window on the left wall
    L.push(box(.1, 1.36, 2.3, .03, C.white, -4.97, 1.78, .9)); L.push(box(.06, 1.14, .98, 0, '#a9dcf2', -4.93, 1.78, .38)); L.push(box(.06, 1.14, .98, 0, '#a9dcf2', -4.93, 1.78, 1.42));
    // worktop along the back, with room for a second machine later
    L.push(box(4.7, .86, .95, .04, C.navy, -2.3, .43, -3.42)); for (i = 0; i < 4; i++) L.push(box(1.02, .62, .04, .02, '#0b6496', -4.02 + i * 1.15, .44, -2.93)); L.push(box(4.85, .1, 1.08, .04, C.wood, -2.3, .91, -3.4));
    // shelf with jars
    L.push(box(2, .07, .34, .02, C.wood, 3.6, 1.75, -3.8)); [C.red, C.yellow, C.white, C.pot].forEach(function (c, k) { L.push(tube(.13, .13, .3, 12, c, 2.9 + k * .45, 1.94, -3.8)); L.push(tube(.14, .14, .06, 12, C.dark, 2.9 + k * .45, 2.12, -3.8)); });
    // counter
    L.push(box(4.3, .92, .74, .05, C.white, -1.1, .46, .35)); for (i = 0; i < 9; i++) L.push(box(.4, .7, .04, .02, i % 2 ? C.teal : C.teal2, -2.98 + i * .47, .46, .725)); L.push(box(4.5, .1, .92, .04, C.wood, -1.1, .97, .35));
    L.push(box(.5, .3, .38, .05, C.ink, .62, 1.17, .37)); L.push(box(.42, .3, .05, .02, '#7cc6f5', .62, 1.42, .27, [-.35])); L.push(box(.3, .02, .16, 0, C.steel, .62, 1.33, .49));
    plant(L, -4.45, 3.5, 1); plant(L, 4.6, -3.35, 1.1);
    scene.add(melt(L));
    /* before the Office is bought: boxes and a shut door. Afterwards: a desk, and the door swings open */
    L = []; boxes(L, 6.5, -3.1, 3); boxes(L, 9.2, -2.9, 2); boxes(L, 7.6, -.6, 3); boxes(L, 9.5, -.3, 1); shutBoxes = melt(L); scene.add(shutBoxes);
    L = []; L.push(box(2.3, .1, 1, .04, C.wood, 8, .84, -2.75)); [-1, 1].forEach(function (x) { L.push(box(.5, .8, .84, .03, C.navy, 8 + x * .84, .4, -2.75)); });
    L.push(box(.86, .56, .06, .03, C.ink, 7.75, 1.32, -2.9)); L.push(box(.78, .47, .02, 0, '#7cc6f5', 7.75, 1.32, -2.865)); L.push(box(.1, .2, .06, 0, C.ink, 7.75, .97, -2.92)); L.push(box(.4, .03, .24, .01, C.ink, 7.75, .9, -2.92)); L.push(box(.62, .03, .2, .01, C.steel, 7.75, .9, -2.52)); L.push(tube(.09, .07, .2, 14, C.yellow, 8.6, .99, -2.55)); L.push(box(.42, .02, .3, 0, C.white, 8.55, .9, -2.95, [0, .2, 0]));
    L.push(box(1.7, .07, .32, .02, C.wood, 9.4, 1.55, -3.82)); [C.red, C.teal, C.yellow, C.navy, C.pot].forEach(function (c, k) { L.push(box(.16, .4, .24, .01, c, 8.8 + k * .19, 1.79, -3.82)); }); L.push(box(1.5, .95, .05, .02, C.wood2, 6.5, 1.7, -3.96)); L.push(box(1.36, .81, .02, 0, '#d9b98f', 6.5, 1.7, -3.93)); [[-.4, .16, C.white], [.05, -.1, C.yellow], [.42, .14, '#7cc6f5']].forEach(function (q) { L.push(box(.3, .34, .02, 0, q[2], 6.5 + q[0], 1.7 + q[1], -3.915)); }); plant(L, 9.95, -3.35, .95);
    desk = melt(L); desk.visible = false; scene.add(desk);
    door = new T.Group(); var dw = DOORZ[1] - DOORZ[0] - .06; door.add(melt([box(.1, 1.8, dw, .03, C.wood2, 0, .9, dw / 2), box(.13, .5, dw * .66, .02, C.wood, 0, 1.25, dw / 2), box(.13, .55, dw * .66, .02, C.wood, 0, .5, dw / 2), ball(.055, C.yellow, -.09, .92, dw - .16), ball(.055, C.yellow, .09, .92, dw - .16)])); door.position.set(WX, 0, DOORZ[0] + .03); scene.add(door);
    function sign(w, h, x, y, z, ry, f, px) { var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: canvas(px, Math.round(px * h / w), f), transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; }
    var name = function (c, w, h) { c.fillStyle = C.navy; round(c, 0, 0, w, h, 26); c.fill(); c.lineWidth = 8; c.strokeStyle = C.yellow; round(c, 13, 13, w - 26, h - 26, 17); c.stroke(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 88px "Atkinson Next", sans-serif'; var z = 88; do { c.font = '800 ' + z + 'px "Atkinson Next", sans-serif'; z -= 4; } while (c.measureText(TITLE).width > w - 80 && z > 28); c.fillText(TITLE, w / 2, h / 2 + 5); };
    var s1 = sign(3.5, .72, -2.3, 2.18, -3.98, 0, name, 768), menu = function (c, w, h) { var PRICE = price0; c.fillStyle = C.ink; round(c, 0, 0, w, h, 16); c.fill(); c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.font = '800 54px "Atkinson Next", sans-serif'; c.textAlign = 'left'; c.fillText('Coffee', 34, h / 2 + 3); c.textAlign = 'right'; c.fillStyle = C.yellow; c.fillText(PRICE ? '£' + PRICE : '£?', w - 34, h / 2 + 3); }, s2 = sign(1.5, .55, .95, 2.18, -3.98, 0, menu, 384);
    if (document.fonts && document.fonts.load) document.fonts.load('800 88px "Atkinson Next"').then(function () { s1.material.map.draw(name); s2.material.map.draw(menu); });
    setTitle = function (t) { if (t === TITLE) return; TITLE = t; s1.material.map.draw(name); }; setPrice = function (p) { if (p === price0) return; price0 = p; s2.material.map.draw(menu); };
  })();

  function machine(col) {
    var L = [box(1.15, .72, .62, .09, col || C.red, 0, .46, 0), box(1.2, .12, .68, .05, C.steel, 0, .06, .02), box(1.02, .1, .5, .04, C.steel, 0, .85, 0), box(.98, .2, .06, .03, C.ink, 0, .64, .31), tube(.05, .05, .05, 10, C.yellow, -.36, .64, .35, [Math.PI / 2]), tube(.05, .05, .05, 10, '#7cc6f5', -.2, .64, .35, [Math.PI / 2]), box(.92, .3, .04, .02, '#8c2d26', 0, .34, .31)];
    [-.22, .22].forEach(function (x) { L.push(tube(.09, .07, .1, 12, C.steel, x, .48, .36)); L.push(tube(.022, .022, .26, 6, C.ink, x, .47, .52, [Math.PI / 2])); }); return melt(L);
  }
  var M = [{ x: -3.75, on: 1 }, { x: -1.5, on: 0 }].map(function (d) { var g = new T.Group(); g.position.set(d.x, .96, -3.45); g.add(machine()); g.visible = !!d.on; scene.add(g); d.g = g; d.n = 0; d.t = 0; return d; });
  function shelf(m, i) { return new V(m.x + .86 + (i % 3) * .29, .96, -3.6 + Math.floor(i / 3) * .3); }

  /* ---------- light ---------- */
  scene.add(new T.HemisphereLight('#ffffff', '#9fb2c0', 1.75)); var sun = new T.DirectionalLight('#fff3dd', 2.1); sun.position.set(7.6, 11, 6.5); sun.target.position.set(2.6, 0, 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -10; sun.shadow.camera.right = 10; sun.shadow.camera.top = 9; sun.shadow.camera.bottom = -9; sun.shadow.camera.far = 30; sun.shadow.bias = -.0006; sun.shadow.normalBias = .025; scene.add(sun, sun.target);

  /* ---------- people ---------- */
  var SKIN = ['#f2c6a0', '#d99a6c', '#a86a43', '#7a4a2e'], limb = {};
  function piece(k, r, l) { if (!limb[k]) { limb[k] = new T.CapsuleGeometry(r, l, 3, 9); limb[k].translate(0, -l / 2 - r * .4, 0); } return limb[k]; }
  function cap(L, col, r, reach, tilt) { var h = new T.SphereGeometry(r, 18, 12, 0, 6.3, 0, reach); h.rotateX(tilt === undefined ? -.42 : tilt); L.push(put(h, col, 0, 1.3, -.015)); }
  /* one strand of hair, from the scalp down to its end. a = 0 is the back of the head and 3.14 is the front */
  function hang(L, col, a, y0, y1, o0, o1, r) { var p = new V(Math.sin(a) * o0, y0, -Math.cos(a) * o0 - .02), q = new V(Math.sin(a) * o1, y1, -Math.cos(a) * o1 - .02), d = q.clone().sub(p), g = new T.CapsuleGeometry(r, d.length(), 3, 8), m = new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), d.clone().normalize())); g.applyMatrix4(m); p.add(q).multiplyScalar(.5); g.translate(p.x, p.y, p.z); L.push(tint(g, col)); return q; }
  var CROWN = {
    bald: function () {}, buzz: function (L, c) { cap(L, c, .299, 1.32); },
    short: function (L, c) { cap(L, c, .315, 1.35); },
    side: function (L, c) { cap(L, c, .316, 1.38); L.push(ball(.19, c, -.07, 1.49, .13, [1.25, .55, .85])); L.push(ball(.12, c, .16, 1.47, .13, [.9, .6, .9])); },
    quiff: function (L, c) { cap(L, c, .304, 1.33); [[-.15, .13], [-.05, .18], [.06, .19], [.16, .14]].forEach(function (q, i) { L.push(ball(.115, c, q[0], 1.5 + (i % 3 ? .05 : 0), q[1], [.85, 1.05, 1.15])); }); L.push(ball(.2, c, 0, 1.5, .0, [1.15, .7, 1])); },
    curls: function (L, c) { cap(L, c, .3, 1.35); for (var i = 0; i < 34; i++) { var y = 1 - i / 33 * .95, q = Math.sqrt(1 - y * y), a = i * 2.4, v = new V(Math.cos(a) * q, y, Math.sin(a) * q).applyAxisAngle(new V(1, 0, 0), -.42); L.push(ball(.085, c, v.x * .3, 1.3 + v.y * .3, v.z * .3 - .015)); } },
    afro: function (L, c) { L.push(ball(.42, c, 0, 1.43, -.13, [1.06, .95, .84])); cap(L, c, .315, 1.35); },
    puffs: function (L, c) { cap(L, c, .304, 1.35); [-1, 1].forEach(function (s) { L.push(ball(.165, c, s * .25, 1.54, -.06)); L.push(ball(.06, C.yellow, s * .18, 1.47, -.04)); }); },
    bob: function (L, c) { cap(L, c, .325, 1.75, -.36); [-1, 1].forEach(function (s) { L.push(ball(.14, c, s * .22, 1.15, -.02, [.75, 1.25, 1.25])); }); L.push(ball(.24, c, 0, 1.17, -.14, [1.15, .9, .8])); },
    fringe: function (L, c) { cap(L, c, .322, 1.75, -.36); L.push(ball(.2, c, 0, 1.44, .17, [1.25, .42, .72])); L.push(ball(.22, c, 0, 1.0, -.2, [1.2, 1.35, .6])); },
    long: function (L, c) { cap(L, c, .318, 1.75); L.push(ball(.24, c, 0, 1.0, -.17, [1.3, 1.35, .6])); [-1, 1].forEach(function (x) { L.push(ball(.1, c, x * .25, 1.05, -.06, [.75, 2.1, 1])); }); },
    waves: function (L, c) { cap(L, c, .32, 1.7); for (var i = 0; i < 11; i++) { var a = -1.55 + i * .31; [0, 1, 2].forEach(function (k) { L.push(ball(.1 - k * .008, c, Math.sin(a + k * .12) * (.27 + k * .02), 1.18 - k * .14, -Math.cos(a) * .24 - .03)); }); } },
    pony: function (L, c) { cap(L, c, .312, 1.42); L.push(ball(.07, C.yellow, .1, 1.5, -.28)); [[.17, 1.5, -.37, .12], [.25, 1.38, -.42, .115], [.3, 1.24, -.42, .1], [.32, 1.12, -.39, .075]].forEach(function (q) { L.push(ball(q[3], c, q[0], q[1], q[2])); }); },
    bun: function (L, c) { cap(L, c, .312, 1.42); L.push(ball(.15, c, 0, 1.64, -.1)); },
    plaits: function (L, c) { cap(L, c, .315, 1.6); [-1, 1].forEach(function (s) { for (var k = 0; k < 5; k++) L.push(ball(.072 - k * .006, c, s * (.29 + k * .012), 1.16 - k * .095, .03)); L.push(ball(.045, C.yellow, s * .34, .72, .03)); }); },
    braids: function (L, c) { cap(L, c, .314, 1.5); for (var i = 0; i < 17; i++) { var a = -2.0 + i * .25, e = hang(L, c, a, 1.3, i % 2 ? .8 : .74, .3, .33, .036); L.push(ball(.046, i % 4 === 1 ? '#ffffff' : i % 2 ? C.yellow : c, e.x, e.y, e.z)); } },
    locs: function (L, c) { cap(L, c, .306, 1.4); for (var i = 0; i < 17; i++) hang(L, c, -2.16 + i * .27, 1.42, i % 2 ? 1.06 : 1.0, .255, .345, .043); for (i = 0; i < 7; i++) { var a = 2.25 + i * .3; hang(L, c, a, 1.6, 1.49, .12, .29, .043); } L.push(ball(.2, c, 0, 1.52, -.04, [1.1, .6, 1.1])); },
    hijab: function (L, c, o) { var k = o.cloth || C.teal, h = new T.SphereGeometry(.338, 24, 16, 0, 6.3, 0, 2.2); h.rotateX(-Math.PI / 2 + .12); L.push(put(h, k, 0, 1.285, -.03)); var e = new T.TorusGeometry(.262, .042, 10, 30); e.scale(1, 1.04, 1); e.rotateX(.1); L.push(put(e, k, 0, 1.27, .15)); L.push(ball(.3, k, 0, .99, .0, [1.08, .5, .95])); L.push(ball(.15, k, .06, .95, .17, [1.35, .6, .6])); },
    turban: function (L, c, o) { var k = o.cloth || C.navy, d = '#' + new T.Color(k).multiplyScalar(.82).getHexString(); cap(L, k, .322, 1.36, -.34); [[.283, 1.42, .3, 0], [.262, 1.5, .26, 1], [.215, 1.575, .2, 0]].forEach(function (q, i) { var e = new T.TorusGeometry(q[0], .07, 9, 28); e.rotateX(Math.PI / 2 - q[2]);  L.push(put(e, i % 2 ? d : k, 0, q[1], -.04)); }); L.push(ball(.19, k, 0, 1.6, -.07, [1.1, .55, 1.1])); },
    patka: function (L, c, o) { var k = o.cloth || C.navy; cap(L, k, .318, 1.42); L.push(ball(.1, k, 0, 1.63, .02)); L.push(ball(.05, '#ffffff', 0, 1.585, .055, [1.5, .5, 1.5])); },
  };
  function crown(L, o) {
    var s = o.style || (o.bun ? 'bun' : o.long ? 'long' : 'short'); CROWN[s](L, o.hair, o); var wrap = /hijab|turban|patka/.test(s); if (s !== 'hijab') [-1, 1].forEach(function (x) { L.push(ball(.052, o.skin, x * .283, 1.25, 0, [.6, 1, .8])); });
    if (o.glasses) { [-.105, .105].forEach(function (x) { L.push(put(new T.TorusGeometry(.079, .0135, 8, 22), C.ink, x, 1.28, .292)); }); L.push(box(.05, .02, .02, 0, C.ink, 0, 1.29, .298)); [-1, 1].forEach(function (x) { L.push(box(.02, .022, .27, 0, C.ink, x * .235, 1.29, .165, [0, x * -.33])); }); }
    if (o.aid) { [-1, 1].forEach(function (x) { var e = new T.TorusGeometry(.055, .02, 8, 16, 3.6); e.rotateZ(-.3); e.rotateY(Math.PI / 2); L.push(put(e, o.aid, x * .318, 1.27, -.01)); L.push(ball(.026, o.aid, x * .322, 1.225, .03)); }); }
    if (o.freckles) [[-.16, 1.2], [-.12, 1.215], [-.135, 1.18], [.16, 1.2], [.12, 1.215], [.135, 1.18]].forEach(function (q) { L.push(ball(.0115, '#a8623a', q[0], q[1], Math.sqrt(Math.max(0, .0785 - q[0] * q[0] - (q[1] - 1.27) * (q[1] - 1.27))) + .001)); });
  }
  function chair(g, o) { var L = [], k = o.chair; L.push(box(.52, .07, .46, .03, C.ink, 0, .37, 0)); L.push(box(.5, .46, .06, .03, C.ink, 0, .64, -.25)); L.push(box(.42, .04, .2, .02, C.steel, 0, .1, .42)); [-1, 1].forEach(function (x) { L.push(box(.03, .32, .03, 0, C.steel, x * .18, .24, .34, [.3])); L.push(tube(.06, .06, .05, 12, C.ink, x * .2, .06, .26, [0, 0, Math.PI / 2])); L.push(box(.05, .05, .16, .02, C.ink, x * .24, .86, -.33)); }); g.add(melt(L, false, false)); g.wheel = [-1, 1].map(function (x) { var W = [], e = new T.TorusGeometry(.3, .032, 8, 26); W.push(tint(e, C.ink)); e = new T.TorusGeometry(.262, .014, 6, 26); W.push(tint(e, k)); for (var i = 0; i < 6; i++) { var s = new T.BoxGeometry(.5, .014, .014); s.rotateZ(i * Math.PI / 6); W.push(tint(s, C.steel)); } W.push(ball(.045, k, 0, 0, 0)); var m = melt(W, false, false), h = new T.Group(); m.name = 'w'; h.add(m); h.rotation.y = Math.PI / 2; h.position.set(x * .33, .33, -.03); g.add(h); return m; }); }
  /* how somebody feels: '' is all right, then happy, cross, sad and bored. Only the eyebrows and the mouth change */
  var BROWS = { '': [1.374, -.13], happy: [1.392, -.2], cross: [1.35, .5], sad: [1.378, -.5], bored: [1.352, 0] };
  function mouth(k, col) {
    if (k === 'happy') { var h = new T.CircleGeometry(.074, 18, Math.PI, Math.PI); h.rotateX(-.3); return put(h, '#7d1f2b', 0, 1.196, .284); } if (k === 'bored') return box(.1, .02, .02, .008, col, 0, 1.135, .254, [.4, 0, .1]);
    var m = new T.TorusGeometry(k ? .056 : .066, k ? .0145 : .0135, 7, 16, 2.1); m.rotateZ(k ? .52 : Math.PI + .57); m.rotateX(k ? -.75 : .28); return put(m, col, 0, k ? 1.108 : 1.185, k ? .243 : .27);
  }
  function expression(k, brow, col) { var q = BROWS[k], L = [-.1, .1].map(function (x) { return box(k === 'cross' ? .092 : .075, k === 'cross' ? .024 : .017, .02, .006, brow, x * (k === 'cross' ? .9 : 1), q[0], .262, [-.3, 0, x > 0 ? q[1] : -q[1]]); }); L.push(mouth(k, col)); if (k === 'happy') L.push(put(new T.PlaneGeometry(.112, .02), '#ffffff', 0, 1.183, .289, [-.3])); return L; }
  function person(o) {
    var g = new T.Group(), up = new T.Group(), L = [], t = new T.CapsuleGeometry(.25, .3, 4, 14); t.scale(1, 1, .82); L.push(put(t, o.top, 0, .74, 0));
    L.push(ball(.29, o.skin, 0, 1.27, 0, [1, .97, .95]));
    var deep = '#' + new T.Color(o.skin).multiplyScalar(.36).getHexString(), brow = o.brow || (o.hair && !/turban|hijab|patka|bald/.test(o.style || '') ? o.hair : '#2b2320'); [-.1, .1].forEach(function (x) { L.push(ball(.052, '#ffffff', x, 1.28, .243, [.9, 1.12, .6])); L.push(ball(.036, C.ink, x, 1.278, .268, [.92, 1.15, .55])); L.push(ball(.011, '#ffffff', x + .012, 1.295, .289)); if (!o.moods) L.push(box(.075, .017, .02, .006, brow, x, 1.374, .258, [-.3, 0, x > 0 ? -.13 : .13])); }); L.push(ball(.034, o.skin, 0, 1.215, .283)); if (!o.moods) L.push(mouth('', deep));
    if (o.staff) { L.push(box(.4, .42, .05, .02, o.apron, 0, .7, .2)); L.push(box(.3, .16, .05, .02, o.apron, 0, .92, .185)); L.push(box(.5, .05, .43, .02, o.apron, 0, .6, 0)); }
    crown(L, o);
    up.add(melt(L, false, false)); g.add(up); g.up = up; if (o.moods) { var fm = {}, face3 = melt(expression('', brow, deep), false, false); fm[''] = face3.geometry; up.add(face3); g.mood = ''; g.feel = function (k) { if (g.mood === k) return; g.mood = k; g.felt = 0; g.bide = 0; face3.geometry = fm[k] = fm[k] || T.mergeGeometries(expression(k, brow, deep)); }; }
    function lim(k, r, l, col, x, y, par) { var m = new T.Mesh(piece(k, r, l), new T.MeshLambertMaterial({ color: col })); m.position.set(x, y, 0); par.add(m); return m; }
    g.lL = lim('leg', .1, .2, o.legs, -.125, .46, g); g.lR = lim('leg', .1, .2, o.legs, .125, .46, g); g.aL = lim('arm', .072, .26, o.top, -.29, .97, up); g.aR = lim('arm', .072, .26, o.top, .29, .97, up); g.aL.rotation.z = -.22; g.aR.rotation.z = .22; if (o.chair) { chair(g, o); g.seat = 1; }
    g.ph = 0; g.sp = 0; g.carry = 0; g.lean = new V(); g.vel = new V(); g.n = 0; g.landed = 0; g.no = 0; g.t = {}; scene.add(g); return g;
  }
  function pose(p, dt, t) {
    var k = Math.min(1, p.sp / 2.2); p.ph += p.sp * dt * 3.1; var s = Math.sin(p.ph) * k; p.lL.rotation.x = s * .95; p.lR.rotation.x = -s * .95; p.up.position.y = Math.abs(Math.cos(p.ph)) * .055 * k + Math.sin(t * 2.4 + p.no) * .008 * (1 - k); p.up.rotation.x = k * .09; p.up.rotation.z = Math.cos(p.ph) * .035 * k; if (p.seat) { p.lL.rotation.x = p.lR.rotation.x = -1.05; p.up.position.y = Math.sin(t * 2.4) * .006; p.up.rotation.z = 0; p.wheel.forEach(function (w) { w.rotation.z -= p.sp * dt * 3; }); }
    p.hold = (p.hold || 0) + ((p.carry ? 1 : 0) - (p.hold || 0)) * Math.min(1, dt * 14); p.aL.rotation.x = -s * .9 * (1 - p.hold) - 1.32 * p.hold; p.aR.rotation.x = s * .9 * (1 - p.hold) - 1.32 * p.hold;
    if (!p.feel) return; p.felt += dt; p.position.y = 0; p.lift = (p.lift || 0) + ((p.mood === 'happy' && p.has && p.felt > .75 && (p.felt - .75) % 1.9 < .95 ? 1 : 0) - (p.lift || 0)) * Math.min(1, dt * 11); p.aL.rotation.x -= p.lift * .62; p.aR.rotation.x -= p.lift * .62;
    if (p.mood === 'happy' && p.felt < .66) p.position.y = Math.abs(Math.sin(p.felt / .33 * Math.PI)) * (p.seat ? .04 : .15);
    if (p.mood === 'cross' && p.felt < 1.5) { var st = Math.sin(p.felt * 21); p.up.rotation.z += st * .05; p.aL.rotation.x = -.5 - Math.max(0, st) * .5; p.aR.rotation.x = -.5 - Math.max(0, -st) * .5; if (!p.seat) { p.lL.rotation.x = -Math.max(0, st) * .75; p.lR.rotation.x = -Math.max(0, -st) * .75; } } if (p.mood === 'sad') p.up.rotation.x += .13;
  }
  function turn(p, dx, dz, dt, q) { var a = Math.atan2(dx, dz), d = a - p.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); p.rotation.y += d * Math.min(1, dt * (q || 13)); }

  /* ---------- cups, notes, smudges and confetti: one draw each, however many there are ---------- */
  var CUPH = .3, dum = new T.Object3D(); function many(geo, mat, n) { var m = new T.InstancedMesh(geo, mat, n); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; scene.add(m); return m; }
  function cupShape(col) { return T.mergeGeometries([tube(.108, .08, .25, 14, col, 0, .125, 0), tube(.118, .118, .025, 14, C.steel, 0, .258, 0), tube(.09, .108, .035, 14, C.white, 0, .286, 0)]); } var sl = new T.CylinderGeometry(.1045, .0905, .12, 16, 1, true); sl.rotateY(Math.PI / 2); sl.translate(0, .135, 0);   // turned so a picture faces the front and the back
  function sleeveArt(k) { return function (c, w, h) { c.fillStyle = C.sleeve; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; var P = new Path2D(CO.PICS[k][1]), z = k ? .37 : .92; [0, .5].forEach(function (f) { c.save(); c.translate(w * (f + .25), h / 2); c.scale(z, z); c.translate(k ? -128 : -50, k ? -128 : -49); c.fill(P); c.restore(); }); }; }
  var sleeveT = canvas(512, 128, sleeveArt(0)), cups = many(cupShape(C.navy), paint, 110), sleeves = many(sl, new T.MeshLambertMaterial({ map: sleeveT }), 110), notes = many(T.mergeGeometries([box(.3, .035, .17, 0, C.green, 0, .018, 0), box(.1, .037, .172, 0, '#d8f0df', 0, .018, 0)]), paint, 160);
  var smudge = many(new T.CircleGeometry(.5, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: canvas(64, 64, function (c) { var g = c.createRadialGradient(32, 32, 6, 32, 32, 32); g.addColorStop(0, 'rgba(20,30,40,.42)'); g.addColorStop(1, 'rgba(20,30,40,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false }), 20);
  var bits = many(new T.BoxGeometry(.09, .02, .06), new T.MeshBasicMaterial(), 70), BIT = [], pal = [C.yellow, C.red, C.teal, '#7cc6f5', C.white].map(function (c) { return new T.Color(c); }); for (var bi = 0; bi < 70; bi++) bits.setColorAt(bi, pal[bi % 5]);
  var nCup, nNote, nSm; function show(m, i, x, y, z, ry, s, rx, rz) { dum.position.set(x, y, z); dum.rotation.set(rx || 0, ry || 0, rz || 0); dum.scale.setScalar(s === undefined ? 1 : s); dum.updateMatrix(); m.setMatrixAt(i, dum.matrix); }
  function cup(x, y, z, ry, s, rx, rz) { if (nCup > 109) return; show(cups, nCup, x, y, z, ry, s, rx, rz); sleeves.setMatrixAt(nCup, dum.matrix); nCup++; } function note(x, y, z, ry, s) { if (nNote < 160) show(notes, nNote++, x, y, z, ry, s); }
  /* things in the air. to() is read every frame, so they land on you even if you have walked on */
  var AIR = []; function hop(kind, from, to, time, high, land) { AIR.push({ k: kind, a: from.clone(), to: to, t: 0, d: time, h: high, end: land, r: Math.random() * 6 }); }

  /* ---------- marked squares on the floor ---------- */
  function mark(x, z, w, d, icon) { var tx = canvas(256, Math.round(256 * d / w), function (c, W, H) { ring(c, W, H, 'rgba(255,255,255,.95)', 'rgba(255,255,255,.2)'); if (icon) icon(c, W, H); }), m = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); m.position.set(x, .012, z); m.renderOrder = 1; scene.add(m); return { m: m, x: x, z: z, w: w, d: d, tx: tx, in: function (p) { return Math.abs(p.x - x) < w / 2 + .12 && Math.abs(p.z - z) < d / 2 + .12; } }; }
  function ring(c, W, H, line, fill) { c.lineWidth = 11; c.strokeStyle = line; c.fillStyle = fill; round(c, 9, 9, W - 18, H - 18, 34); c.fill(); c.stroke(); }
  var Z = { machine: mark(-2.8, -2.2, 1.9, 1), serve: mark(-1.7, -1.06, 1.9, .95), office: mark(3.75, -1.3, 1.9, 1.5), desk: mark(7.8, -1.45, 1.9, 1) }, open = {};
  /* a square you pay for. It fills up from the front as the money goes in */
  function pad(k, name, cost, paid) { open[k] = 1; var q = Math.min(1, paid / cost); Z[k].tx.draw(function (c, W2, H) { ring(c, W2, H, '#ffffff', 'rgba(13,43,62,.78)'); c.save(); round(c, 9, 9, W2 - 18, H - 18, 34); c.clip(); c.fillStyle = C.green; c.fillRect(0, H * (1 - q), W2, H * q); c.restore(); c.lineWidth = 11; c.strokeStyle = '#fff'; round(c, 9, 9, W2 - 18, H - 18, 34); c.stroke(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 42px "Atkinson Next", sans-serif'; c.fillText(name, W2 / 2, H * .31); c.font = '800 74px "Atkinson Next", sans-serif'; c.fillText('£' + (cost - paid), W2 / 2, H * .64); }); }
  var arrow = new T.Sprite(new T.SpriteMaterial({ map: canvas(128, 148, function (c) { c.beginPath(); [[64, 138], [10, 70], [42, 70], [42, 12], [86, 12], [86, 70], [118, 70]].forEach(function (q, i) { c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 14; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = C.yellow; c.fill(); }), depthTest: false })); arrow.center.set(.5, 0); arrow.renderOrder = 5; scene.add(arrow);
  /* points along the floor to wherever they should go next, when it is too far away to see */
  var guide = (function () { var m = new T.Mesh(new T.PlaneGeometry(.62, .72).rotateX(-Math.PI / 2).rotateY(Math.PI), new T.MeshBasicMaterial({ map: canvas(124, 144, function (c) { c.beginPath(); [[62, 8], [114, 84], [82, 78], [82, 136], [42, 136], [42, 78], [10, 84]].forEach(function (q, i) { c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = C.yellow; c.fill(); }), transparent: true, depthWrite: false })); m.renderOrder = 2; m.visible = false; scene.add(m); return m; })();

  /* ---------- who is here ---------- */
  var me = null, hp = null, gp = null, people = [], bump = 0, aw = 0, goal = null, dressing = null, shown = null, cupsAre = '', HOME = { staff: [.2, -1.7], street: [1.7, 2.3] };
  function staff(o, apron) { return Object.assign({}, o, { legs: C.ink, staff: 1, apron: apron, chair: o.chair ? apron : 0 }); }
  /* throw away somebody who has been replaced. Arms and legs share one shape each, so those stay */
  function bin(p) { scene.remove(p); p.traverse(function (m) { if (!m.isMesh) return; if (m.material !== paint) m.material.dispose(); if (m.geometry !== limb.leg && m.geometry !== limb.arm) m.geometry.dispose(); }); }
  /* build the player, and the cups, from what was picked on the cup screen */
  function wear() {
    var c = SAVE.cup, h = SAVE.hire, key = JSON.stringify([c.col, SAVE.me, h]); if (key === cupsAre) return; cupsAre = key; var ap = c.col, old = [me, hp, gp];
    me = person(staff(SAVE.me, ap)); hp = person(staff(h[0] || FOLK.spec(FOLK.LIST[3]), ap)); gp = person(staff(h[1] || FOLK.spec(FOLK.LIST[5]), ap)); hp.no = 7; gp.no = 9; hp.home = HOME.staff; gp.home = HOME.street; [me, hp, gp].forEach(function (p, i) { var o = old[i]; if (o) { p.position.copy(o.position); p.rotation.y = o.rotation.y; ['n', 'landed', 'at', 'to', 'name2', 'v', 'vt'].forEach(function (k) { p[k] = o[k]; }); if (dressing === o) dressing = p; if (shown === o) shown = p; bin(o); } else if (i) p.position.set(p.home[0], 0, p.home[1]); }); hp.visible = SAVE.on[0]; gp.visible = SAVE.on[1];
    cups.geometry.dispose(); cups.geometry = cupShape(c.col); sleeveT.draw(sleeveArt(c.pic)); bubArt(c.col);
  }
  var LOOK = [4, 5, 2, 13, 12, 7, 17, 8, 18, 14].map(function (k, i) { return Object.assign(FOLK.spec(FOLK.LIST[k]), { legs: i % 2 ? '#35495a' : '#5b4a44', moods: 1 }); }), free = LOOK.map(function (o, i) { var p = person(o); p.visible = false; p.no = i + 1; return p; });
  function bubDraw(n, col) { return function (c) { c.fillStyle = '#fff'; round(c, 6, 6, 148, 92, 24); c.fill(); c.beginPath(); c.moveTo(62, 94); c.lineTo(98, 94); c.lineTo(80, 122); c.fill(); c.fillStyle = col === '#ffffff' ? C.steel : col; c.beginPath(); c.moveTo(27, 34); c.lineTo(67, 34); c.lineTo(62, 82); c.lineTo(32, 82); c.fill(); c.fillStyle = C.sleeve; c.fillRect(29, 47, 36, 20); c.fillStyle = C.steel; round(c, 23, 24, 48, 12, 4); c.fill(); c.fillStyle = C.ink; c.font = '800 56px "Atkinson Next", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 110, 56); }; }
  var bubT = [1, 2, 3].map(function (n) { return canvas(160, 128, bubDraw(n, C.navy)); }), bub = new T.Sprite(new T.SpriteMaterial({ map: bubT[0], depthTest: false })); function bubArt(col) { bubT.forEach(function (t, i) { t.draw(bubDraw(i + 1, col)); }); } bub.scale.set(.85, .68, 1); bub.renderOrder = 5; scene.add(bub);
  var solid = [[-4.75, -.02 - 3.92, .15, -2.87], [-3.35, -.11, 1.15, .81], [-4.8, 3.15, -4.1, 3.85], [4.2, -3.75, 5, -2.95], [WX - .1, -4.3, WX + .1, DOORZ[0] - .02], [WX - .1, DOORZ[1] + .02, WX + .1, 4.6], [WX, .7, 11, 4.6]], SHUT = [[WX - .1, DOORZ[0], WX + .1, DOORZ[1]]], OFFICE = [[6.8, -3.3, 9.2, -2.2], [9.6, -3.7, 10.3, -3]], rooms = {};   // x0, z0, x1, z1
  var CZ = .35;
  /* what a customer is thinking, when it is not just "one coffee please" */
  /* a face in a bubble, so that you can see how somebody feels from behind as well */
  var TINT = { happy: '#ffd23f', cross: '#f0604f', sad: '#8cc4ee', bored: '#f4a950' }, MOODT = {}; Object.keys(TINT).forEach(function (k) { MOODT[k] = canvas(144, 160, function (c) {
    c.fillStyle = '#fff'; round(c, 6, 6, 132, 124, 30); c.fill(); c.beginPath(); c.moveTo(54, 126); c.lineTo(90, 126); c.lineTo(72, 156); c.fill(); c.fillStyle = TINT[k]; c.beginPath(); c.arc(72, 68, 50, 0, 7); c.fill(); c.fillStyle = c.strokeStyle = C.ink; c.lineCap = 'round'; c.lineWidth = 7;
    function ln() { var a = arguments; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(a[2], a[3]); c.stroke(); } [54, 90].forEach(function (x) { c.beginPath(); c.ellipse(x, k === 'cross' ? 66 : 60, 6.5, k === 'bored' ? 5 : 8.5, 0, 0, 7); c.fill(); });
    if (k === 'cross') { ln(40, 46, 61, 56); ln(104, 46, 83, 56); } if (k === 'sad') { ln(42, 47, 58, 40); ln(102, 47, 86, 40); } if (k === 'bored') { ln(45, 49, 63, 49); ln(81, 49, 99, 49); }
    c.beginPath(); if (k === 'happy') { c.arc(72, 76, 25, .1, Math.PI - .1); c.closePath(); c.fill(); } else if (k === 'bored') { ln(58, 91, 86, 87); } else { c.arc(72, 104, 19, Math.PI + .45, -.45); c.stroke(); }
  }); });
  var faces = [0, 1, 2, 3, 4, 5].map(function () { var m = new T.Sprite(new T.SpriteMaterial({ map: MOODT.happy, depthTest: false })); m.renderOrder = 5; m.visible = false; scene.add(m); return m; });
  var maxS = new T.Sprite(new T.SpriteMaterial({ map: canvas(256, 112, function (c) { c.font = '800 84px "Atkinson Next", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = '#fff'; c.strokeText('MAX', 128, 58); c.fillStyle = C.red; c.fillText('MAX', 128, 58); }), depthTest: false })); maxS.scale.set(1.05, .46, 1); maxS.renderOrder = 6; maxS.visible = false; scene.add(maxS);
  var barB = new T.Sprite(new T.SpriteMaterial({ color: '#0d2b3e', depthTest: false })), barF = new T.Sprite(new T.SpriteMaterial({ color: '#ffd23f', depthTest: false })); [barB, barF].forEach(function (b, i) { b.renderOrder = 6 + i; b.center.set(0, .5); b.visible = false; scene.add(b); });
  var bar2 = barB.clone(), bar3 = barF.clone(); scene.add(bar2, bar3);
  function line(i) { return new V(-1.7, 0, .98 + .35 + i * .92); }
  function inArms(p, i) { var f = p.rotation.y, q = Math.pow(i, 1.35) * .5; return new V(p.position.x + Math.sin(f) * .43 + p.lean.x * q, .8 + p.up.position.y + i * CUPH, p.position.z + Math.cos(f) * .43 + p.lean.z * q); }
  function onTop(i) { return new V(-2.75 + (i % 4) * .29, 1.02 + Math.floor(i / 8) * CUPH, CZ - .14 + Math.floor(i % 8 / 4) * .29); }
  function onMat(i) { return new V(1.45 + (i % 2) * .34 + .12, .02 + Math.floor(i / 6) * .04, -.42 + Math.floor(i % 6 / 2) * .24); }

  /* the most that somebody will pay is a fresh throw of the dice for every customer. Most will pay £2, over half will pay £3, and now and then somebody will pay £5 */
  function spawn(inside) {
    if (!free.length) return false; var p = free.splice(Math.floor(Math.random() * free.length), 1)[0]; p.visible = true; if (inside) { var l = line(0); p.position.copy(l); p.rotation.y = Math.PI; p.way = []; } else { p.position.set(7.4, 0, 5.4); p.rotation.y = -1.6; p.way = null; } p.want = 1; var luck = Math.random(); p.most = luck < .1 ? 1 : luck < .4 ? 2 : luck < .75 ? 3 : luck < .94 ? 4 : 5; p.feel(''); p.lift = 0; p.position.y = 0; p.deal = null; p.going = 0; p.cool = 0; p.has = 0; p.carry = 0; p.out = 0; p.bide = 0; p.sp = 0; people.push(p); return true;
  }
  function walk(p, x, z, v, dt) { var dx = x - p.position.x, dz = z - p.position.z, d = Math.hypot(dx, dz), go = Math.min(v, d * 5); if (d < .04) { p.sp += (0 - p.sp) * Math.min(1, dt * 12); return true; } p.position.x += dx / d * Math.min(d, go * dt); p.position.z += dz / d * Math.min(d, go * dt); p.sp += (go - p.sp) * Math.min(1, dt * 10); if (d > .12) turn(p, dx, dz, dt, 9); return d < .12; }

  /* ---------- your thumb ---------- */
  var stick = { x: 0, y: 0, id: null, ox: 0, oy: 0 }, keys = {}, shop = $('stagewrap'), sk = $('stick');
  shop.addEventListener('pointerdown', function (e) { if (stick.id !== null || !on || window.SHOP.hold || demo || e.target.closest('button')) return; window.SHOP.touched = 1; stick.id = e.pointerId; try { shop.setPointerCapture(e.pointerId); } catch (z) {} var r = shop.getBoundingClientRect(); stick.ox = e.clientX - r.left; stick.oy = e.clientY - r.top; sk.hidden = false; sk.style.transform = 'translate(' + stick.ox + 'px,' + stick.oy + 'px)'; sk.firstChild.style.transform = ''; });
  shop.addEventListener('pointermove', function (e) { if (e.pointerId !== stick.id) return; var r = shop.getBoundingClientRect(), x = e.clientX - r.left - stick.ox, y = e.clientY - r.top - stick.oy, d = Math.hypot(x, y), m = 44; if (d > m * 1.7) { stick.ox += x * (1 - m * 1.7 / d); stick.oy += y * (1 - m * 1.7 / d); sk.style.transform = 'translate(' + stick.ox + 'px,' + stick.oy + 'px)'; } var k = Math.min(1, d / m); stick.x = d ? x / d * k : 0; stick.y = d ? y / d * k : 0; sk.firstChild.style.transform = 'translate(' + stick.x * m + 'px,' + stick.y * m + 'px)'; });
  function off(e) { if (e.pointerId !== stick.id) return; stick.id = null; stick.x = stick.y = 0; sk.hidden = true; } shop.addEventListener('pointerup', off); shop.addEventListener('pointercancel', off);
  window.addEventListener('keydown', function (e) { if (!/INPUT|TEXTAREA/.test(e.target.tagName)) keys[e.key] = 1; }); window.addEventListener('keyup', function (e) { keys[e.key] = 0; }); window.addEventListener('blur', function () { keys = {}; });

  function letGo() { stick.id = null; stick.x = stick.y = 0; keys = {}; sk.hidden = true; }
  /* ---------- the view ---------- */
  var DIR = new V(.36, 1.18, 1).normalize(), look = new V(-.6, 0, -.7), dist = 18, sharp = Math.min(2, window.devicePixelRatio || 1), RIGHT = new V(1, 0, -.36).normalize(), DOWN = new V(.36, 0, 1).normalize();
  var IN = new V(0, .62, 1).normalize(), zoom = 0, aim = new V(), far = 18, view = null, face = 0, demo = null;
  function size() { var w = shop.clientWidth, h = shop.clientHeight, a = w / h; if (!w || !h) return; gl.setPixelRatio(sharp); gl.setSize(w, h, false); cam.aspect = a; cam.updateProjectionMatrix(); dist = a > 1.05 ? 17.5 : Math.min(25, 7.4 / (2 * Math.tan(14 * Math.PI / 180) * a)); }
  if (window.ResizeObserver) new ResizeObserver(function () { size(); if (last && !window.SHOP.blind) gl.render(scene, cam); }).observe(shop); window.addEventListener('resize', size);

  /* ---------- furniture, from how many squares have been unlocked ---------- */
  var gold = machine('#e3a82b'), stand = []; gold.visible = false; M[0].g.add(gold);
  function furnish() { gold.visible = !!rooms.quick; M[0].g.children[0].visible = !rooms.quick; M[1].on = 0; M[1].g.visible = false; stand = solid.concat(rooms.office ? OFFICE : SHUT); shutBoxes.visible = !rooms.office; desk.visible = !!rooms.office; if (!rooms.office) door.rotation.y = 0; gl.shadowMap.needsUpdate = true; }
  function party(x, z) { for (var i = 0; i < 70; i++) { var a = Math.random() * 6.28, s = 1 + Math.random() * 2.6; BIT.push({ x: x, y: 1.2, z: z, vx: Math.cos(a) * s, vz: Math.sin(a) * s + .8, vy: 3 + Math.random() * 3.4, l: 1.5 + Math.random() * .9, r: a }); } }
  var pops = [];

  /* ---------- the state of the shop ---------- */
  var clock = 0, H = null, coming = 0, doors = false, fast = 0;      // H is the pupil's program
  function clear() { AIR = []; M[0].n = 4; M[0].fly = 0; [me, hp, gp].forEach(function (p) { p.at = p.to = null; if (p.home) p.position.set(p.home[0], 0, p.home[1]); p.n = p.landed = 0; p.carry = 0; p.vel.set(0, 0, 0); p.lean.set(0, 0, 0); p.ls = null; p.sp = 0; p.t = {}; p.fall = 0; }); me.position.set(1.6, 0, -1.6); me.rotation.y = .3; me.v = 0; me.vt = -9; letGo(); }
  function hand(p, n) { var f = p.rotation.y, u = p.lift || 0, o = .42 - u * .03; return new V(p.position.x + Math.sin(f) * o, .8 + p.position.y + p.up.position.y + n * CUPH + u * .24, p.position.z + Math.cos(f) * o); }
  function money(v) { return '£' + String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ','); }

  /* the cups in your arms are always the number in coffees */
  function arms(to, why) {
    var i; if (to > me.n) { for (i = me.n; i < Math.min(14, to); i++) (function (i) { var from = why === 'machine' ? shelf(M[0], Math.max(0, M[0].n - 1)) : new V(me.position.x, 2.2, me.position.z); hop('cup', from, function () { return inArms(me, i); }, .27, .6, function () { me.landed = Math.min(me.n, me.landed + 1); me.up.scale.y = .95; }); if (why === 'machine') M[0].n = Math.max(1, M[0].n - 1); })(i); me.n = Math.min(14, to); }
    else if (to < me.n) { to = Math.max(0, to); me.n = to; me.landed = Math.min(me.landed, to); }
    if (me.n > H.carry && !me.fall) me.fall = .6;
  }
  function serve(p) {
    var had = H.v.coffees, cash = H.v.cash, from = inArms(me, Math.max(0, me.landed - 1)); if (H.v.price > p.most) { p.feel('sad'); p.cool = 2; H.log.dear++; H.log.snub = (H.log.snub || 0) + 1; leave(p, 1.1); return; } if (p.mood === 'sad') p.feel(''); p.cool = .7; H.log.since.serve = (H.log.since.serve || 0) + 1;
    if (!H.event('serve')) return; if (H.busy('serve')) { p.deal = { had: had, cash: cash, from: from }; return; } settle(p, had, cash, from);
  }
  function settle(p, had, cash, from) {
    p.deal = null; var gave = had - H.v.coffees, paid = H.v.cash - cash; if (paid > 0) for (var i = 0; i < Math.min(6, paid); i++) hop('note', new V(p.position.x, 1.1, p.position.z), function () { return new V(me.position.x, .95, me.position.z); }, .42 + i * .07, 1, function () { bump = 1; });
    if (gave >= 1 && had >= 1) { hop('cup', from, function () { return hand(p, 0); }, .34, .5, function () { p.has = 1; p.carry = 1; p.feel('happy'); }); H.log.sold++; H.log.snub = 0; if (paid > 0) H.log.paid++; leave(p, 1); } else if (gave >= 1) { p.feel('cross'); H.log.air++; leave(p, 1.6); } else if (paid > 0) { p.feel('cross'); H.log.kept++; }
  }
  function leave(p, t) { p.going = t; }
  /* ---------- the people you hire ---------- */
  var SPOT = { machine: [-1.35, -2.42, 0, -1], counter: [-.3, -.56, -.6, 1], street: [1.1, 4.7, 1, .35] }, deal = null, brought = -9;
  function queued() { return people.filter(function (p) { return !p.out && !p.going; }).length; }
  function crewStep(p, dt) { var q = p.to; if (!q) { p.sp *= .8; return; } if (walk(p, q[0], q[1], Math.max(1.2, Math.abs(H.pace)) * 1.1, dt)) { turn(p, q[2], q[3], dt, 10); p.at = p.name2; } }
  function crewArms(p, to) { for (var i = p.n; i < to; i++) (function (i) { hop('cup', new V(M[1].x + .2, 1.2, -3.2), function () { return inArms(p, i); }, .27, .5, function () { p.landed = Math.min(p.n, p.landed + 1); }); })(i); p.n = to; p.landed = Math.min(p.landed, to); }
  function client() { return first && !first.going && !first.deal ? first : null; }
  /* half of a sale at a time: 'cup' hands one over and 'cash' takes the money, in whichever order the script does them */
  function sell(k, much) {
    if (!deal || deal.end || deal[k] || clock - deal.t > .3) { var c = client(); if (!c) return false; deal = { p: c, t: clock }; c.cool = 2; c.feel(''); } var p = deal.p; deal[k] = 1;
    if (k === 'cup') { hop('cup', inArms(hp, Math.max(0, hp.landed - 1)), function () { return hand(p, 0); }, .34, .5, function () { p.has = 1; p.carry = 1; p.feel('happy'); }); leave(p, 1); }
    else for (var i = 0; i < Math.min(5, much); i++) hop('note', new V(p.position.x, 1.1, p.position.z), function () { return new V(hp.position.x, .95, hp.position.z); }, .42 + i * .07, 1); return true;
  }
  function step(p, dt) {                                        // slide round anything solid
    p.position.x += p.vel.x * dt; p.position.z += p.vel.z * dt;
    stand.forEach(function (b) { var px = Math.max(b[0], Math.min(b[2], p.position.x)), pz = Math.max(b[1], Math.min(b[3], p.position.z)), dx = p.position.x - px, dz = p.position.z - pz, d = Math.hypot(dx, dz), R = .31; if (d >= R) return; if (d > 1e-4) { p.position.x = px + dx / d * R; p.position.z = pz + dz / d * R; } else { var o = [px - b[0], b[2] - px, pz - b[1], b[3] - pz], k = o.indexOf(Math.min.apply(null, o)); if (k === 0) p.position.x = b[0] - R; if (k === 1) p.position.x = b[2] + R; if (k === 2) p.position.z = b[1] - R; if (k === 3) p.position.z = b[3] + R; } });
    p.position.x = Math.max(FLOOR.x0 + .36, Math.min(FLOOR.x1 - .3, p.position.x)); p.position.z = Math.max(FLOOR.z0 + .4, Math.min(FLOOR.z1 - .25, p.position.z));
  }
  function sway(p, ox, oz, dt) { var L = p.lean, S = p.ls = p.ls || new V(); S.x += (-(p.vel.x - ox) / Math.max(dt, .008) * .011 - L.x * 95 - S.x * 9) * dt; S.z += (-(p.vel.z - oz) / Math.max(dt, .008) * .011 - L.z * 95 - S.z * 9) * dt; S.x -= p.vel.x * dt * 1.35; S.z -= p.vel.z * dt * 1.35; L.x += S.x * dt; L.z += S.z * dt; var m = p.n > 5 ? .2 : .12; L.x = Math.max(-m, Math.min(m, L.x)); L.z = Math.max(-m, Math.min(m, L.z)); if (p.n > 5) { L.x += Math.sin(clock * 9) * .006 * (p.n - 5); } }
  function topple(p) { for (var i = 0; i < p.landed; i++) (function (i) { var f = p.rotation.y + (Math.random() - .5) * 1.6, r = .7 + i * .16, q = new V(p.position.x + Math.sin(f) * r, -.1, p.position.z + Math.cos(f) * r); hop('spill', inArms(p, i), function () { return q; }, .5 + i * .03, .3); })(i); p.n = p.landed = 0; H.spill(); }

  /* speed 1 has to feel all right to play with, so the levels are closer together than the numbers */
  function pace(v) { var a = Math.abs(v); return a < .01 ? 0 : (v < 0 ? -1 : 1) * 1.45 * (a < 1 ? 3 * a : 2.05 + .95 * a); }
  function tick(dt, t) {
    clock += dt; var x = stick.x + (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), y = stick.y + (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0), m = Math.hypot(x, y), ox = me.vel.x, oz = me.vel.z, wx, wz, go; if (m > 1) { x /= m; y /= m; } if (m < .12) x = y = 0;
    if (x || y) { H.log.drag += dt; H.log.since.drag = (H.log.since.drag || 0) + dt; H.event('drag'); } go = clock - me.vt < .05 ? pace(me.v) : 0; if ((x || y) && !go) turn(me, RIGHT.x * x + DOWN.x * y, RIGHT.z * x + DOWN.z * y, dt, 8);
    wx = (RIGHT.x * x + DOWN.x * y) * go; wz = (RIGHT.z * x + DOWN.z * y) * go; var g = Math.min(1, dt * (x || y ? 13 : 17)), was2 = me.position.clone(); me.vel.x += (wx - me.vel.x) * g; me.vel.z += (wz - me.vel.z) * g; step(me, dt); H.log[go < 0 ? 'back' : 'moved'] += me.position.distanceTo(was2); me.sp = Math.hypot(me.vel.x, me.vel.z); if (me.sp > .25) turn(me, me.vel.x, me.vel.z, dt, 15); sway(me, ox, oz, dt);
        if (me.fall) { me.fall -= dt; if (me.fall <= 0) { me.fall = 0; topple(me); } }
    Object.keys(Z).forEach(function (k) { if (k !== 'serve') H.at(k, !!open[k] && Z[k].in(me.position) && !me.fall, dt); }); [hp, gp].forEach(function (p) { if (p.visible && dressing !== p) crewStep(p, dt); }); H.step(dt); if (deal && !deal.end && clock - deal.t > .3) { deal.end = 1; if (!deal.cup) { deal.p.feel('cross'); leave(deal.p, 1.6); } }
    M[0].t = (M[0].t || 0) + dt; if (M[0].n < 5 && M[0].t > .8) { M[0].t = 0; M[0].n++; } M[0].g.children[rooms.quick ? 1 : 0].position.y = H.busy('machine') ? Math.sin(t * 34) * .008 : 0; M[1].g.children[0].position.y = hp.at === 'machine' && H.busy('staff') ? Math.sin(t * 34) * .008 : 0;
    // customers: one coffee each, and there is always somebody on the way
    if (doors) { coming -= dt; if (coming <= 0) { coming = people.length ? 2.6 : .6; if (people.length < 4) spawn(!people.length && !H.log.sold); } }
    H.queue(people.filter(function (p) { return !p.out && !p.going; }).length); var q = 0; first = null;
    people.slice().forEach(function (p) {
      if (p.out) { var w = p.way[0]; if (walk(p, w[0], w[1], 2.6, dt)) p.way.shift(); if (!p.way.length) { p.visible = false; people.splice(people.indexOf(p), 1); free.push(p); } }
      else { var s = line(q), near; if (!p.way) p.way = [[-1.7, 5.2]]; if (p.way.length) { if (walk(p, p.way[0][0], p.way[0][1], 2.6, dt)) p.way.shift(); } else { near = walk(p, s.x, s.z, 2.3, dt); if (near) turn(p, 0, -1, dt, 8); if (near && q === 0) { first = p; if (p.going) { p.going -= dt; if (p.going <= 0) { p.going = 0; p.out = 1; p.way = [[-3.3, 1.7], [-3.4, 5.3], [-8.2, 5.5]]; first = null; } } else { p.cool = (p.cool || 0) - dt; p.bide = p.mood ? 0 : (p.bide || 0) + dt; if (p.bide > 16 && !p.deal) p.feel('bored'); if (p.deal) { if (!H.busy('serve')) settle(p, p.deal.had, p.deal.cash, p.deal.from); } else if (p.cool <= 0 && open.serve && Z.serve.in(me.position)) serve(p); } } } q++; }
    });
  }
  var first = null, kept = null;

  /* ---------- draw, whether the shop is open or not ---------- */
  function drawAll(dt, t) {
    Object.keys(open).forEach(function (k) { Z[k].m.visible = true; }); if (desk.pop < 1) { desk.pop = Math.min(1, (desk.pop || 0) + dt * 2.2); var dq = desk.pop - 1, ds = Math.max(.01, 1 + 2.6 * dq * dq * dq + 1.6 * dq * dq); desk.scale.set(1, ds, 1); gl.shadowMap.needsUpdate = true; } setTitle('Hartburn Coffee'); setPrice(H.v.price || 0);
    pops = pops.filter(function (g) { g.pop = Math.min(1, g.pop + dt * 2.4); var q = g.pop - 1; g.scale.setScalar(Math.max(.01, 1 + 2.6 * q * q * q + 1.6 * q * q)); if (g.pop < 1) return true; gl.shadowMap.needsUpdate = true; return false; });
    [me, hp, gp].concat(people).forEach(function (p) { if (p === me || p === hp || p === gp) p.carry = p.n || dressing === p ? 1 : 0; pose(p, dt, t); if (dressing === p) p.up.rotation.x = -.2; if (!on) p.sp *= .8; p.up.scale.y += (1 - p.up.scale.y) * Math.min(1, dt * 14); });
    var nF = 0; people.forEach(function (p) { var k = p.mood, f = k && p.felt < { happy: 3.2, cross: 99, sad: 99, bored: 99 }[k] && !(k === 'bored' && p.felt % 5 > 2.4) ? faces[nF] : null; p.shown = !!f; if (!f) return; nF++; f.visible = true; f.material.map = MOODT[k]; var u = Math.min(1, p.felt * 5) - 1, z2 = (1 + 2.6 * u * u * u + 1.6 * u * u) * .82; f.scale.set(z2 * .9, z2, 1); f.position.set(p.position.x + .15 + (k === 'cross' && p.felt < 1.5 ? Math.sin(p.felt * 34) * .04 : 0), 2.2 + Math.sin(t * 3 + p.no) * .03, p.position.z); }); for (; nF < 6; nF++) faces[nF].visible = false;
    bub.visible = !!first && !first.shown && !first.going && (!first.mood || first.mood === 'bored'); if (bub.visible) bub.position.set(first.position.x + .15, 2.12 + Math.sin(t * 3) * .03, first.position.z);
    var pr = H.busy('machine'); barB.visible = barF.visible = pr > 0; if (pr) { barB.position.set(-3.5, 2.05, -3); barB.scale.set(1.3, .24, 1); barF.position.set(-3.46, 2.05, -3); barF.scale.set(Math.max(.01, 1.22 * pr), .16, 1); }
    var p2 = hp.visible && hp.at === 'machine' ? H.busy('staff') : 0; bar2.visible = bar3.visible = p2 > 0; if (p2) { bar2.position.set(-1.65, 2.05, -3); bar2.scale.set(1.3, .24, 1); bar3.position.set(-1.61, 2.05, -3); bar3.scale.set(Math.max(.01, 1.22 * p2), .16, 1); }
    nCup = nNote = nSm = 0; M.forEach(function (k) { if (!k.on) return; for (var i = 0; i < k.n - (k.fly || 0); i++) { var p = shelf(k, i); cup(p.x, p.y, p.z, .5); } });
    [me, hp, gp].forEach(function (p) { if (!p.visible) return; for (var c = 0; c < (dressing === p ? 1 : p.landed); c++) { var v = inArms(p, c); if (dressing === p) { v.x += Math.sin(p.rotation.y) * .16; v.z += Math.cos(p.rotation.y) * .16; v.y -= .26; } cup(v.x, v.y, v.z, p.rotation.y, dressing === p ? 1.4 : 1, p.lean.z * c * .9, -p.lean.x * c * .9); } }); people.forEach(function (p) { for (var n = 0; n < p.has; n++) { var h = hand(p, n); cup(h.x, h.y, h.z, p.rotation.y, 1, -(p.lift || 0) * .55); } });
    for (var z = AIR.length - 1; z >= 0; z--) { var A = AIR[z], e, b; A.t += dt; e = Math.min(1, A.t / A.d); b = A.to(); var f = A.k === 'spill' ? e : e * e * (3 - 2 * e), X = A.a.x + (b.x - A.a.x) * f, Y = A.a.y + (b.y - A.a.y) * (A.k === 'spill' ? e * e : f) + Math.sin(e * Math.PI) * A.h, W2 = A.a.z + (b.z - A.a.z) * f; if (A.k === 'note') note(X, Y, W2, A.r + e * 7, 1); else cup(X, Y, W2, me.rotation.y * f, 1, A.k === 'spill' ? e * 5 : Math.sin(e * Math.PI) * .35); if (e >= 1) { AIR.splice(AIR.indexOf(A), 1); if (A.end) A.end(); } }
    [me].concat(hp.visible ? [hp] : [], gp.visible ? [gp] : [], people).forEach(function (p) { show(smudge, nSm++, p.position.x, .02, p.position.z, 0, .95); });
    cups.count = sleeves.count = nCup; notes.count = nNote; smudge.count = nSm; [cups, sleeves, notes, smudge].forEach(function (o) { o.instanceMatrix.needsUpdate = true; });
    if (BIT.length) { BIT = BIT.slice(-70); BIT.forEach(function (b, i) { b.vy -= 9 * dt; b.x += b.vx * dt; b.y = Math.max(.03, b.y + b.vy * dt); b.z += b.vz * dt; b.l -= dt; if (b.y <= .03) b.vx = b.vz = 0; show(bits, i, b.x, b.y, b.z, b.r + b.l * 5, Math.max(0, Math.min(1, b.l * 2)), b.l * 7); }); bits.count = BIT.length; bits.instanceMatrix.needsUpdate = true; BIT = BIT.filter(function (b) { return b.l > 0; }); if (!BIT.length) bits.count = 0; }
    var fullUp = on && !dressing && !demo && H.carry && me.n >= H.carry && me.landed; fullUp = fullUp && !(view && view.face); maxS.visible = !!fullUp; if (fullUp) maxS.position.set(me.position.x, 2.1 + Math.sin(t * 4) * .03, me.position.z);
    var dr = rooms.office ? -1.75 : 0; if (Math.abs(door.rotation.y - dr) > .004) { door.rotation.y += (dr - door.rotation.y) * Math.min(1, dt * 5); gl.shadowMap.needsUpdate = true; }
    var to = window.SHOP.point && Z[window.SHOP.point] && Z[window.SHOP.point].m.visible ? Z[window.SHOP.point] : null; if (to !== goal) { if (aw < .05 || !goal) { goal = to; aw = 0; } } var full = goal && goal === to && !goal.in(me.position) ? 1 : 0; aw += (full - aw) * Math.min(1, dt * 10); if (goal) arrow.position.set(goal.x, .5 + Math.sin(t * 5) * .11, goal.z); arrow.visible = aw > .02 && !demo; arrow.scale.set(Math.max(.001, .74 * aw), Math.max(.001, .86 * aw), 1);
    var gx = goal ? goal.x - me.position.x : 0, gz = goal ? goal.z - me.position.z : 0, gd = Math.hypot(gx, gz), gon = arrow.visible && gd > 2.6 && !window.SHOP.hold && !dressing; guide.visible = gon; if (gon) { var gr = 1.05 + Math.sin(t * 6) * .09; guide.position.set(me.position.x + gx / gd * gr, .03, me.position.z + gz / gd * gr); guide.rotation.y = Math.atan2(gx, gz); }
    Object.keys(Z).forEach(function (k) { var o = Z[k], w = on && o.in(me.position) ? 1.06 : 1; o.k = (o.k || 1) + (w - (o.k || 1)) * Math.min(1, dt * 14); o.m.scale.set(o.k, 1, o.k); });
    if (dressing) { shown = dressing; dressing.position.set(.4, 0, 2.3); dressing.rotation.y += (Math.atan2(cam.position.x - .4, cam.position.z - 2.3) - .12 + Math.sin(t * .8) * .2 - dressing.rotation.y) * Math.min(1, dt * 6); } var who = shown || me;
    /* three ways of looking: following you round the shop, close up on a face, and the little window on the code screen */
    zoom += ((dressing ? 1 : 0) - zoom) * Math.min(1, dt * 5); if (zoom < .002) { zoom = 0; if (!dressing) shown = null; }
    var r = Math.min(1, dt * 5), wideView = cam.aspect > 1.05; if (view && !view.face) { look.x += (view.x - look.x) * (view.now ? 1 : r); look.z += (view.z - look.z) * (view.now ? 1 : r); far += (view.d * Math.max(1, 1.25 / Math.max(.5, cam.aspect)) - far) * (view.now ? 1 : r); view.now = 0; } else if (!view) { look.x += (Math.max(wideView ? -1.6 : -2.6, Math.min(7.4, me.position.x)) - look.x) * r; look.z += (Math.max(-1.5, me.position.z - (wideView ? .5 : .9)) - look.z) * r; far += (dist - far) * r; }
    var close = Math.max(zoom, face); face += ((view && view.face ? 1 : 0) - face) * Math.min(1, dt * 6); if (face < .002) face = 0; if (view && view.face) turn(me, cam.position.x - me.position.x, cam.position.z - me.position.z, dt, 8);
    var fx = zoom && shown ? .4 : who.position.x, fz = zoom && shown ? 2.3 : who.position.z; aim.set(look.x + (fx - look.x) * close, .3 + close * .62, look.z + (fz - look.z) * close); var dd = far + ((cam.aspect > .8 ? 3.9 : 5.4) - far) * close, ex = DIR.x + (IN.x - DIR.x) * close, ey = DIR.y + (IN.y - DIR.y) * close, ez = DIR.z + (IN.z - DIR.z) * close; cam.position.set(aim.x + ex * dd, aim.y - .3 * (1 - close) + ey * dd, aim.z + ez * dd); cam.lookAt(aim);
  }

  /* ---------- keep it smooth ---------- */
  var last = 0, rate = [], slow = 0, tell = 0, low = 99, begun = 0, tellMe = /[?&]fps/.test(location.search); if (tellMe) $('fps').hidden = false;
  function frame(now, run) {
    if (run !== on) { on = run; if (!on) letGo(); document.body.classList.toggle('open3d', on); } if (!last) { last = now; begun = now; gl.shadowMap.needsUpdate = true; return; } var raw = now - last, dt = Math.min(.05, raw / 1000); last = now; if (raw <= 0) return;
    if (on && (!window.SHOP.hold || demo)) { tick(dt, now / 1000); if (demo) demo.step(dt); } drawAll(dt, now / 1000); if (!window.SHOP.blind) gl.render(scene, cam); if (raw > 400) return; rate.push(raw); tell += raw;
    if (tell > 1000) { var f = Math.round(rate.length * 1000 / rate.reduce(function (a, b) { return a + b; }, 0)); rate = []; tell = 0; if (now - begun > 4000) low = Math.min(low, f); if (tellMe) $('fps').textContent = f + ' frames a second' + (low < 99 ? ', lowest ' + low : ''); window.SHOP.fps = f; slow = f < 48 ? slow + 1 : 0; if (slow > 2 && sharp > 1) { sharp = Math.max(1, sharp - .25); slow = 0; low = 99; begun = now; size(); } }
  }
  document.addEventListener('visibilitychange', function () { last = 0; letGo(); });

  Object.keys(Z).forEach(function (k) { Z[k].m.visible = false; });
  /* a little portrait of anybody, drawn with the real model */
  var pic, ps, pc, seenP = {};
  function portrait(o, body) {
    var k = JSON.stringify([o, body]); if (seenP[k]) return seenP[k]; if (!pic) { pic = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); ps = new T.Scene(); ps.add(new T.HemisphereLight('#ffffff', '#b9c8d2', 2)); var d = new T.DirectionalLight('#fff3dd', 1.9); d.position.set(3, 5, 6); ps.add(d); pc = new T.PerspectiveCamera(24, 1, .1, 20); }
    pic.setSize(body ? 220 : 240, body ? 330 : 240); pc.aspect = body ? 220 / 330 : 1; pc.updateProjectionMatrix(); var p = person(Object.assign({ legs: C.ink }, o)); ps.add(p); p.rotation.y = -.32; if (p.seat) { p.lL.rotation.x = p.lR.rotation.x = -1.05; } pc.position.set(0, body ? 1.1 : 1.42, body ? 5.3 : 3); pc.lookAt(0, body ? .83 : 1.29, 0); pic.render(ps, pc); ps.remove(p); bin(p); return seenP[k] = pic.domElement.toDataURL('image/png');
  }
  window.SHOP = { portrait: portrait, unpose: function () { seenP = {}; },   // the little drawing screen is kept and used again, because old iPads only allow a few
     z: Z, stick: stick, point: null, me: function () { return me; }, people: function () { return people; }, info: function () { return { calls: gl.info.render.calls, tris: gl.info.render.triangles }; },
    start: function (program) { H = program; SAVE = SAVE || { me: FOLK.spec(FOLK.LIST[0]), cup: { col: C.navy, pic: 0 }, hire: [], on: [false, false] }; wear(); furnish(); clear(); (function loop(now) { requestAnimationFrame(loop); frame(now || 0, true); })(performance.now()); },
    run: function (n, dt) { for (var i = 0; i < n; i++) { tick(dt || 1 / 30, clock); AIR = AIR.filter(function (a) { a.t += dt || 1 / 30; if (a.t < a.d) return true; if (a.end) a.end(); return false; }); } },
    /* who everybody looks like, and which one is being chosen at the moment (0 you, 1 the barista, 2 the greeter) */
    dress: function (o, k) { SAVE = { me: o.me, cup: { col: o.col || C.navy, pic: 0 }, hire: (o.hire || []).slice(), on: [!!o.on && o.on > 0, !!o.on && o.on > 1] }; if (me) wear(); var d = [me, hp, gp][k]; if (dressing && dressing !== d) { var q = dressing.home || [1.6, -1.6]; dressing.position.set(q[0], 0, q[1]); } dressing = d || null; if (d) d.visible = true; M[1].on = SAVE.on[0] ? 1 : 0; M[1].g.visible = SAVE.on[0]; M[1].n = 0; gl.shadowMap.needsUpdate = true; },
    /* the people you hire. They only go where a script sends them */
    send: function (w, to) { var p = w === 'staff' ? hp : gp, q = SPOT[to]; p.at = null; p.to = q; p.name2 = to; }, at: function (w) { return (w === 'staff' ? hp : gp).at || ''; }, crew: function (w) { return w === 'staff' ? hp : gp; },
    tray: function (n) { crewArms(hp, n); }, can: function (k) { return deal && !deal.end && !deal[k] && clock - deal.t < .3 || !!client(); }, sell: sell, bring: function () { if (queued() >= 6) return 'full'; if (clock - brought < .25) return 'soon'; brought = clock; return spawn() ? '' : 'full'; }, empty: function () { people.forEach(function (p) { if (!p.out) { p.way = [[Math.max(-1.7, p.position.x), 5.3], [-8.2, 5.5]]; p.out = 1; p.going = 0; } }); },
    /* move the picture of the shop into another part of the page */
    into: function (el) { el.insertBefore(shop, el.firstChild); size(); },
    look: function (v) { view = v ? Object.assign({ now: 1 }, v) : null; if (view && view.face) view.now = 0; },
    /* a pretend bit of the shop for trying a script out in. Everything goes back to where it was afterwards */
    stage: function (o) { if (!kept) kept = { p: me.position.clone(), r: me.rotation.y, people: people, doors: doors, open: open, n: me.n }; else people.forEach(function (p) { p.visible = false; free.push(p); }); kept.people.forEach(function (p) { p.visible = false; }); people = []; doors = false; open = {}; (o.open || []).forEach(function (k) { open[k] = 1; }); Object.keys(Z).forEach(function (k) { Z[k].m.visible = !!open[k]; }); AIR = []; deal = null; first = null; me.position.set(o.me[0], 0, o.me[1]); me.rotation.y = o.me[2] || 0; me.vel.set(0, 0, 0); me.lean.set(0, 0, 0); me.fall = 0; me.sp = 0; me.n = me.landed = o.cups || 0; for (var i = 0; i < (o.guests || 0); i++) { spawn(true); var l = line(i), p = people[i]; p.position.copy(l); p.most = 9; p.cool = o.cool || .5; } demo = { step: o.step || function () {} }; M[0].n = 4; },
    unstage: function () { demo = null; stick.x = stick.y = 0; sk.hidden = true; if (!kept) return; people.forEach(function (p) { p.visible = false; free.push(p); }); people = kept.people; people.forEach(function (p) { p.visible = true; }); doors = kept.doors; open = kept.open; Object.keys(Z).forEach(function (k) { Z[k].m.visible = !!open[k]; }); me.position.copy(kept.p); me.rotation.y = kept.r; me.vel.set(0, 0, 0); me.n = me.landed = kept.n; AIR = []; deal = null; first = null; kept = null; },
    freeze: function () { demo = null; }, waiting: function () { return !!client(); },
    /* a thumb that drags by itself, so that they can watch their walking script work */
    drag: function (x, y) { stick.x = x; stick.y = y; var w = shop.clientWidth, h = shop.clientHeight; sk.hidden = !(x || y); sk.style.transform = 'translate(' + w * .8 + 'px,' + h * .7 + 'px)'; sk.firstChild.style.transform = 'translate(' + x * 44 + 'px,' + y * 44 + 'px)'; },
    pad: pad, spend: function (k) { var z = Z[k], i = Math.random(); hop('note', new V(me.position.x, 1.1, me.position.z), function () { return new V(z.x + (i - .5) * .8, .05, z.z); }, .3, .7); }, unlock: function (k) { rooms[k] = 1; furnish(); if (k === 'office') { desk.pop = 0; } }, quick: function (v) { if (!!rooms.quick === !!v) return; rooms.quick = v; furnish(); }, busyPeople: function () { return queued(); }, full: function (n) { me.n = me.landed = n; },
    walk: function (v) { me.v = v; me.vt = clock; }, arms: arms, show: function (k) { open[k] = 1; }, hide: function (k) { delete open[k]; Z[k].m.visible = false; }, customers: function (v) { doors = v; }, party: function () { party(me.position.x, me.position.z); }, reset: function () { rooms = window.SHOP.rooms = {}; view = null; furnish(); open = {}; Object.keys(Z).forEach(function (k) { Z[k].m.visible = false; }); people.slice().forEach(function (p) { p.visible = false; free.push(p); }); people = []; doors = false; deal = null; clear(); } };
})();
