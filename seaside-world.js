/* The seaside town for Years 1 and 2: draws the land, the sea, the streets, the buildings and the robot. seaside-game.js has the rules.
   The town is 7 squares across and 6 back, with row 0 next to the beach. Row -1 is the beach itself. The robot only drives on streets.
   d is the way the robot faces: 0 to the sea, 1 right, 2 to the front, 3 left */
(function () {
  'use strict';
  var T = window.THREE, cv = document.getElementById('cv'), view = document.getElementById('view'), gl;
  try { gl = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { document.body.classList.add('no3d'); window.SEA = null; return; }
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.shadowMap.autoUpdate = false; gl.outputColorSpace = T.SRGBColorSpace;
  var scene = new T.Scene(); scene.background = new T.Color('#c4e8f7'); scene.fog = new T.Fog('#c4e8f7', 90, 230);
  var cam = new T.PerspectiveCamera(36, 1, 1, 500); scene.add(new T.HemisphereLight('#ffffff', '#9ab98a', 2)); var sun = new T.DirectionalLight('#fff3d9', 2.2); sun.position.set(-22, 40, 26); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0012; sun.shadow.normalBias = .06; var sc = sun.shadow.camera; sc.left = -26; sc.right = 26; sc.top = 26; sc.bottom = -26; sc.near = 5; sc.far = 110; scene.add(sun);
  var CELL = 4, COLS = 7, ROWS = 6; function cx(c) { return (c - 3) * CELL; } function cz(r) { return (r - 2.5) * CELL; }

  /* ---------- shapes. Each object is one shape with colours on its corners, so it's a single thing to draw ---------- */
  function lam(c, o) { return new T.MeshLambertMaterial(Object.assign({ color: c }, o || {})); } var VC = lam('#ffffff', { vertexColors: true });
  function tint(g, c) { if (g.index) g = g.toNonIndexed(); var n = g.attributes.position.count, a = new Float32Array(n * 3), k = new T.Color(c); for (var i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; }
  function bit(g, c, x, y, z, rx, ry, rz) { if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); g.translate(x || 0, y || 0, z || 0); return tint(g, c); }
  function mesh(g, m, cast) { var q = new T.Mesh(Array.isArray(g) ? T.mergeGeometries(g) : g, m || VC); q.castShadow = cast !== false; q.receiveShadow = true; return q; }
  function box(w, h, d) { return new T.BoxGeometry(w, h, d); } function soft(w, h, d, r) { return new T.RoundedBoxGeometry(w, h, d, 3, r || .12); } function cyl(a, b, h, n) { return new T.CylinderGeometry(a, b, h, n || 14); } function ball(r, n) { return new T.SphereGeometry(r, n || 12, Math.max(6, (n || 12) - 3)); } function cone(r, h, n) { return new T.ConeGeometry(r, h, n || 12); }
  function roof(w, h, d) { var g = cyl(1, 1, 1, 3); g.rotateX(-Math.PI / 2); g.translate(0, .5, 0); g.scale(w / 1.732, h / 1.5, d); g = g.toNonIndexed(); g.computeVertexNormals(); return g; }
  function flatPic(w, h, sx, sz, basic) { var c = document.createElement('canvas'); c.width = w; c.height = h; var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; var m = new T.Mesh(new T.PlaneGeometry(sx, sz), new (basic ? T.MeshBasicMaterial : T.MeshLambertMaterial)({ map: t, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.receiveShadow = !basic; return { c: c, x: c.getContext('2d'), t: t, m: m }; }
  var seed = 11; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

  /* ---------- the land and the sea ---------- */
  var foam = [], boats = [], gulls = [], sea;
  (function () {
    var l = [bit(box(200, 2, 66), '#86cc6a', 0, -1.02, 21), bit(box(200, 1.6, 9), '#f5dc93', 0, -1.05, -16.4), bit(box(200, .5, 5), '#ecca78', 0, -1.1, -22.6)], i;
    var g = mesh(l, VC, false); scene.add(g);
    sea = new T.Mesh(new T.PlaneGeometry(420, 200), new T.MeshLambertMaterial({ color: '#35b3d9' })); sea.rotation.x = -Math.PI / 2; sea.position.set(0, -1, -120); scene.add(sea);
    [['#7ad3ea', -.98, 5], ['#ffffff', -.92, .9]].forEach(function (q, k) { var f = new T.Mesh(new T.PlaneGeometry(240, q[2]), new T.MeshLambertMaterial({ color: q[0], transparent: true, opacity: k ? .85 : .7 })); f.rotation.x = -Math.PI / 2; f.position.set(0, q[1] + .16, -24); f.k = k; foam.push(f); scene.add(f); });
    /* trees, bushes and rocks round the edge of the town */
    var w = []; for (i = 0; i < 46; i++) { var s = i % 2 ? 1 : -1, x = s * (17.5 + rnd() * 34), z = -9 + rnd() * 34, h = .8 + rnd() * .6; if (i % 3) { w.push(bit(cyl(.25 * h, .32 * h, 1.6 * h, 6), '#8a5a35', x, .8 * h, z)); w.push(bit(ball(1.5 * h, 9), ['#58b04a', '#4aa04a', '#6cbf55'][i % 3], x, 2.6 * h, z)); w.push(bit(ball(1.05 * h, 8), '#7ccb62', x + .8 * h, 2.1 * h, z + .5 * h)); } else w.push(bit(ball(1.1 * h, 8), '#4aa04a', x, .4, z)); }
    for (i = 0; i < 22; i++) { x = -30 + i * 2.9 + rnd(); if (Math.abs(x) > 1) w.push(bit(ball(.7 + rnd() * .5, 8), ['#58b04a', '#6cbf55'][i % 2], x, .2, 15.5 + rnd() * 2.5)); }
    for (i = 0; i < 16; i++) { s = i % 2 ? 1 : -1; w.push(bit(new T.SphereGeometry(1 + rnd() * 1.6, 6, 4), ['#94a3ae', '#a9b6bf', '#7f8e9a'][i % 3], s * (20 + rnd() * 26), -.7, -20 - rnd() * 6)); } scene.add(mesh(w));
    /* a promenade between the town and the beach, with railings, lamps and benches */
    var pr = [bit(box(120, .1, 1.7), '#d5dde4', 0, 0, -12.9), bit(box(120, .5, .3), '#f3f6f8', 0, -.1, -13.9)]; for (i = -14; i <= 14; i++) if (i) { pr.push(bit(cyl(.07, .07, 1.1, 6), '#ffffff', i * 2, .6, -13.8)); if (i % 4 === 2 || i % 4 === -2) { pr.push(bit(cyl(.08, .1, 3.4, 7), '#12384f', i * 2, 1.7, -12.4)); pr.push(bit(ball(.32, 9), '#fff3c4', i * 2, 3.5, -12.4)); } } [-15, 15].forEach(function (x) { [.75, 1.12].forEach(function (y) { pr.push(bit(box(26, .08, .08), '#ffffff', x, y, -13.8)); }); }); [-9, 9].forEach(function (x) { pr.push(bit(soft(2, .12, .6, .04), '#c08a55', x, .55, -12.7)); pr.push(bit(soft(2, .5, .1, .04), '#c08a55', x, .95, -12.42)); [-.8, .8].forEach(function (s) { pr.push(bit(box(.12, .55, .5), '#5b6d92', x + s, .28, -12.7)); }); }); scene.add(mesh(pr));
    /* a pier on the right */
    var p = [bit(box(3, .3, 26), '#c08a55', 21, .3, -30)]; for (i = 0; i < 7; i++) { p.push(bit(cyl(.16, .16, 2.4, 6), '#8a5a35', 19.8, -.6, -19 - i * 3.8)); p.push(bit(cyl(.16, .16, 2.4, 6), '#8a5a35', 22.2, -.6, -19 - i * 3.8)); p.push(bit(cyl(.09, .09, 1.2, 6), '#ffffff', 19.7, 1, -19 - i * 3.8)); p.push(bit(cyl(.09, .09, 1.2, 6), '#ffffff', 22.3, 1, -19 - i * 3.8)); } [19.7, 22.3].forEach(function (x) { p.push(bit(box(.12, .12, 24), '#ffffff', x, 1.6, -30.4)); }); p.push(bit(soft(4.4, 2.6, 4.4), '#ffffff', 21, 1.8, -42)); p.push(bit(cone(3.6, 2.4, 4), '#ef5a5a', 21, 4.3, -42, 0, Math.PI / 4)); scene.add(mesh(p));
    /* sailing boats and gulls */
    [[-17, -36, '#ef5a5a'], [4, -50, '#ffd23f'], [-34, -56, '#8460ee']].forEach(function (b) { var m = mesh([bit(ball(1.5, 10).scale(1.5, .55, .7), '#ffffff', 0, .1, 0), bit(cyl(.07, .07, 4.4, 6), '#8a5a35', 0, 2.4, 0), bit(cone(1.5, 3.4, 3).scale(1, 1, .1), b[2], .75, 2.7, 0)], VC, false); m.position.set(b[0], -.8, b[1]); boats.push(m); scene.add(m); });
    for (i = 0; i < 4; i++) { var b = new T.Group(), wg = [-1, 1].map(function (s) { var q = new T.Mesh(box(.9, .05, .3).translate(s * .45, 0, 0), lam('#ffffff')); b.add(q); return q; }); b.wings = wg; b.o = i * 1.7; gulls.push(b); scene.add(b); }
  })();

  /* ---------- streets ---------- */
  var streets = {}, PX = 96, ground = flatPic(COLS * PX, ROWS * PX, COLS * CELL, ROWS * CELL), marks = flatPic(COLS * PX, (ROWS + 1) * PX, COLS * CELL, (ROWS + 1) * CELL, true); ground.m.position.set(0, .02, 0); marks.m.position.set(0, .07, -CELL / 2); marks.m.renderOrder = 2; scene.add(ground.m, marks.m);
  function key(c, r) { return r * COLS + c; }
  function plan(n) { var s = {}, i; for (i = 0; i < ROWS; i++) s[key(3, i)] = 1; if (n > 1) for (i = 3; i < COLS; i++) s[key(i, 1)] = 1; if (n > 2) { for (i = 0; i < COLS; i++) { s[key(i, 1)] = 1; s[key(i, 4)] = 1; } [2, 3].forEach(function (r) { s[key(0, r)] = 1; s[key(6, r)] = 1; }); } return s; }
  function drawStreets() {
    var x = ground.x; x.clearRect(0, 0, COLS * PX, ROWS * PX);
    /* every other square of grass is lighter, so the places to build are easy to see */
    x.fillStyle = 'rgba(255,255,255,.13)'; for (var gc = 0; gc < COLS; gc++) for (var gr = 0; gr < ROWS; gr++) if ((gc + gr) % 2) { x.beginPath(); x.roundRect(gc * PX + 2, gr * PX + 2, PX - 4, PX - 4, 12); x.fill(); }
    [[4, '#a9b7c2', 20], [9, '#e3e9ee', 16]].forEach(function (q) { x.fillStyle = q[1]; for (var k in streets) { k = +k; var c = k % COLS, r = Math.floor(k / COLS), g = q[0], a = c * PX, b = r * PX; x.beginPath(); x.roundRect(a + g, b + g, PX - 2 * g, PX - 2 * g, q[2]); x.fill(); if (c < COLS - 1 && streets[key(c + 1, r)]) x.fillRect(a + PX / 2, b + g, PX, PX - 2 * g); if (streets[key(c, r + 1)]) x.fillRect(a + g, b + PX / 2, PX - 2 * g, PX); } });
    /* a line between squares, so they can be counted */
    x.fillStyle = '#b9c6d0'; for (var k in streets) { k = +k; var c = k % COLS, r = Math.floor(k / COLS); if (c < COLS - 1 && streets[key(c + 1, r)]) x.fillRect((c + 1) * PX - 2, r * PX + 14, 4, PX - 28); if (streets[key(c, r + 1)]) x.fillRect(c * PX + 14, (r + 1) * PX - 2, PX - 28, 4); } ground.t.needsUpdate = true;
  }
  function stage(n) { streets = plan(n); drawStreets(); }
  function glow(list, colour) { var x = marks.x; x.clearRect(0, 0, COLS * PX, (ROWS + 1) * PX); (list || []).forEach(function (q) { var a = q[0] * PX, b = (q[1] + 1) * PX; x.fillStyle = colour || 'rgba(255,210,63,.6)'; x.beginPath(); x.roundRect(a + 8, b + 8, PX - 16, PX - 16, 16); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 6; x.stroke(); }); marks.t.needsUpdate = true; }

  /* ---------- things in the town. The door is on the front, and gets turned to face the street ---------- */
  var HUT = ['#ef5a5a', '#2f9fe0', '#ffc62e', '#8460ee', '#1fb98a', '#f27d36'], MAKE = {
    hut: function (t) { var c = HUT[(t.col || 0) % 6], l = [bit(soft(2.7, .24, 2.7, .06), '#c08a55', 0, .12, 0)], i; for (i = 0; i < 7; i++) l.push(bit(box(.36, 1.8, 2.3), i % 2 ? '#ffffff' : c, -1.08 + i * .36, 1.12, 0)); for (i = 0; i < 7; i++) l.push(bit(box(2.56, 1.8, .33), i % 2 ? '#ffffff' : c, 0, 1.1, -1 + i * .33)); l.push(bit(roof(2.7, 1.15, 2.34), '#ffffff', 0, 1.98, 0)); [-1, 1].forEach(function (s) { l.push(bit(box(1.95, .16, 2.8), c, s * .74, 2.58, 0, 0, 0, -s * .72)); l.push(bit(box(1.95, .18, .16), '#ffffff', s * .74, 2.6, 1.4, 0, 0, -s * .72)); }); l.push(bit(box(.2, .18, 2.84), '#ffffff', 0, 3.2, 0)); l.push(bit(box(.8, 1.35, .1), '#12384f', 0, .9, 1.17)); l.push(bit(ball(.07, 6), '#ffd23f', .26, .88, 1.25)); return l; },
    ice: function () { var l = [bit(soft(2.7, 1.9, 2.3), '#ffb3cf', 0, .95, 0), bit(box(1.7, .8, .1), '#12384f', 0, 1.25, 1.14), bit(box(2.1, .14, .5), '#ffffff', 0, .84, 1.3)], i; for (i = 0; i < 6; i++) l.push(bit(box(.46, .09, 1), i % 2 ? '#ffffff' : '#ef5a5a', -1.15 + i * .46, 2, 1.45, .35)); l.push(bit(cone(.5, 1.3, 12), '#e0a35a', 0, 2.5, -.1, Math.PI)); l.push(bit(ball(.6), '#ffffff', 0, 3.3, -.1)); l.push(bit(ball(.44), '#ff8fb8', 0, 3.85, -.1)); l.push(bit(ball(.13, 7), '#ef5a5a', 0, 4.32, -.1)); return l; },
    fish: function () { var l = [bit(soft(2.8, 2.2, 2.4), '#3b8fe0', 0, 1.1, 0), bit(soft(3, .24, 2.6, .06), '#ffffff', 0, 2.3, 0), bit(box(.8, 1.4, .1), '#12384f', -.75, .75, 1.2), bit(box(1.1, .8, .1), '#d9f1fb', .55, 1.15, 1.2)]; l.push(bit(ball(.75).scale(1.35, .8, .5), '#ff9f43', -.1, 3.05, .3)); l.push(bit(cone(.55, .75, 4).scale(1, 1, .4), '#ff9f43', 1.05, 3.05, .3, 0, 0, Math.PI / 2)); l.push(bit(ball(.12, 7), '#12384f', -.65, 3.2, .64)); return l; },
    cafe: function () { var l = [bit(soft(3, 2.1, 2.1), '#ffffff', 0, 1.05, -.25), bit(soft(3.2, .26, 2.3, .06), '#1fb98a', 0, 2.2, -.25), bit(box(.8, 1.4, .1), '#12384f', 0, .75, .81), bit(box(.7, .7, .1), '#d9f1fb', -1, 1.2, .81), bit(box(.7, .7, .1), '#d9f1fb', 1, 1.2, .81)], i; for (i = 0; i < 6; i++) l.push(bit(box(.5, .09, .7), i % 2 ? '#ffffff' : '#1fb98a', -1.25 + i * .5, 1.86, 1.05, .35)); l.push(bit(cyl(.42, .34, .56, 14), '#ffffff', 0, 2.75, -.2)); l.push(bit(cyl(.36, .36, .06, 14), '#6b4129', 0, 3.03, -.2)); l.push(bit(new T.TorusGeometry(.2, .06, 6, 12), '#ffffff', .5, 2.76, -.2)); return l; },
    light: function () { var l = [bit(cyl(1.35, 1.6, .6), '#94a3ae', 0, .3, 0)], i; for (i = 0; i < 5; i++) l.push(bit(cyl(1.16 - i * .11, 1.27 - i * .11, 1), i % 2 ? '#ffffff' : '#ef5a5a', 0, 1.1 + i, 0)); l.push(bit(cyl(1.05, 1.05, .16), '#12384f', 0, 5.7, 0)); l.push(bit(cyl(.5, .5, .8), '#ffe37a', 0, 6.15, 0)); l.push(bit(cone(.8, .8), '#ef5a5a', 0, 6.95, 0)); l.push(bit(box(.7, 1.2, .1), '#12384f', 0, .95, 1.3)); return l; },
    shed: function () { return [bit(soft(2.9, 2, 2.9), '#eef4fb', 0, 1, 0), bit(roof(3.4, 1.3, 3.2), '#5b6d92', 0, 1.95, 0), bit(box(1.8, .5, .12), '#5fe3ff', 0, 1.45, 1.47), bit(box(1.8, 1.6, .1), '#12384f', 0, .8, 1.46), bit(box(1.8, .18, .16), '#2f6fc0', 0, 1.66, 1.48)]; },
    chair: function () { var l = [], i; for (i = 0; i < 5; i++) { l.push(bit(box(.28, .08, 1.1), i % 2 ? '#ffffff' : '#2f9fe0', -.56 + i * .28, .62, .42, .12)); l.push(bit(box(.28, 1.5, .08), i % 2 ? '#ffffff' : '#2f9fe0', -.56 + i * .28, 1.24, -.42, -.42)); } [-.76, .76].forEach(function (x) { l.push(bit(box(.12, 2.3, .12), '#a86f3c', x, 1, -.3, -.42)); l.push(bit(box(.12, .12, 1.5), '#a86f3c', x, .62, .35, .12)); l.push(bit(box(.12, .7, .12), '#a86f3c', x, .33, .95)); l.push(bit(box(.12, .8, .12), '#a86f3c', x, .36, -.55, .3)); }); return l; },
    sun: function () { var l = [bit(cyl(.07, .07, 2.8, 7), '#ffffff', 0, 1.4, 0)], i; for (i = 0; i < 8; i++) l.push(bit(new T.ConeGeometry(1.6, .8, 1, 1, true, i / 8 * 6.283, 6.283 / 8), i % 2 ? '#ffffff' : '#ef5a5a', 0, 2.7, 0)); l.push(bit(box(.9, .05, 1.8), '#ffd23f', 1, .06, .3)); return l; },
    tree: function () { return [bit(cyl(.2, .28, 1.4, 7), '#8a5a35', 0, .7, 0), bit(ball(1.15), '#58b04a', 0, 2.2, 0), bit(ball(.8), '#7ccb62', .6, 1.8, .4), bit(ball(.75), '#4aa04a', -.6, 1.9, -.2)]; },
    flowers: function () { var l = [bit(soft(2.2, .36, 1.5, .1), '#c08a55', 0, .18, 0), bit(soft(2, .2, 1.3, .06), '#4aa04a', 0, .4, 0)], i; for (i = 0; i < 9; i++) { var x = -.75 + (i % 5) * .38, z = i < 5 ? -.3 : .32; l.push(bit(ball(.19, 8), ['#ef5a5a', '#ffd23f', '#ffffff', '#8460ee'][i % 4], x + (i < 5 ? 0 : .19), .68, z)); } return l; },
    boat: function () { return [bit(ball(1).scale(.75, .5, 1.35), '#ef5a5a', 0, .36, 0), bit(ball(.9).scale(.72, .3, 1.32), '#c08a55', 0, .62, 0), bit(box(1.2, .1, .3), '#ffffff', 0, .82, .1), bit(cyl(.05, .05, 2.4, 6), '#8a5a35', .5, .9, .1, 1.35)]; },
    castle: function () { var l = [bit(soft(1.9, .8, 1.9, .1), '#eec76f', 0, .4, 0), bit(cyl(.42, .5, .8), '#f5d68a', 0, 1.2, 0), bit(cone(.5, .5), '#eec76f', 0, 1.85, 0), bit(cyl(.03, .03, .7, 5), '#8a5a35', 0, 2.3, 0), bit(box(.42, .26, .04), '#ef5a5a', .22, 2.5, 0)]; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { l.push(bit(cyl(.34, .4, 1.2), '#f5d68a', q[0] * .82, .6, q[1] * .82)); l.push(bit(cone(.4, .42), '#eec76f', q[0] * .82, 1.4, q[1] * .82)); }); return l; }
  }, FACES = { hut: 1, ice: 1, fish: 1, cafe: 1, light: 1, shed: 1 }, things = {}, pops = [];
  function add(t, quiet) { remove(t.id); var m = mesh(MAKE[t.k](t)); m.position.set(cx(t.c), t.r < 0 ? -.24 : 0, cz(t.r)); m.rotation.y = FACES[t.k] ? Math.atan2(t.dc - t.c, t.dr - t.r) : t.k === 'chair' ? .3 : 0; scene.add(m); things[t.id] = m; if (!quiet) { m.born = performance.now(); m.scale.setScalar(.01); pops.push(m); } shadow(); return m; }
  function remove(id) { var m = things[id]; if (!m) return; scene.remove(m); m.geometry.dispose(); delete things[id]; shadow(); }
  function clear() { Object.keys(things).forEach(remove); glow(); target(); guess(); }
  function shadow() { gl.shadowMap.needsUpdate = true; }

  /* ---------- the town's own flag, by the robot's shed ---------- */
  var pole = mesh([bit(cyl(.08, .1, 2.6, 8), '#ffffff', 0, 3.9, 0), bit(ball(.16, 8), '#ffd23f', 0, 5.25, 0)]), clothC = document.createElement('canvas'), clothT, cloth; clothC.width = 192; clothC.height = 128; clothT = new T.CanvasTexture(clothC); clothT.colorSpace = T.SRGBColorSpace; cloth = new T.Mesh(new T.PlaneGeometry(1.95, 1.3, 10, 1).translate(1.05, 0, 0), new T.MeshLambertMaterial({ map: clothT, side: 2 })); cloth.position.set(0, 4.5, 0); pole.add(cloth); pole.position.set(cx(4), 0, cz(3)); scene.add(pole);
  function flag(colour, path) { var x = clothC.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = colour; x.fillRect(0, 0, 192, 128); x.fillStyle = '#ffffff'; x.translate(48, 16); x.scale(.375, .375); x.fill(new Path2D(path)); clothT.needsUpdate = true; }

  /* ---------- the robot. The orange arrow on its head points the way it faces, the same as in the lessons ---------- */
  var bot = new T.Group(), body, load = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthTest: false })), blob; load.renderOrder = 6;
  (function () {
    var l = [bit(soft(1.7, 1.5, 1.6, .34), '#ffffff', 0, 1.1, 0), bit(soft(1.24, .78, .14, .06), '#14233f', 0, 1.2, -.8)]; [-1, 1].forEach(function (s) { l.push(bit(soft(.34, .9, 1.8, .16), '#5b6d92', s * .98, .46, 0)); l.push(bit(ball(.14, 8), '#5fe3ff', s * .28, 1.24, -.88)); }); l.push(bit(box(.9, .1, .1), '#9db8ee', 0, .62, .82));
    /* a flat arrow head */
    var g = new T.BufferGeometry(), v = [0, 0, -1.15, -.85, 0, .55, .85, 0, .55], h = .2, p = [], i, j; p.push(v[0], h, v[2], v[3], h, v[5], v[6], h, v[8]); for (i = 0; i < 3; i++) { j = (i + 1) % 3; var a = v.slice(i * 3, i * 3 + 3), b = v.slice(j * 3, j * 3 + 3); p.push(a[0], h, a[2], a[0], 0, a[2], b[0], 0, b[2], a[0], h, a[2], b[0], 0, b[2], b[0], h, b[2]); } g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.computeVertexNormals(); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); l.push(bit(g, '#ff6a3d', 0, 1.9, .1));
    body = mesh(l, lam('#ffffff', { vertexColors: true, side: 2 }), false); body.scale.setScalar(1.22); bot.add(body); load.scale.set(1.7, 1.7, 1); load.position.set(0, 3.2, 0); load.visible = false; bot.add(load);
    blob = new T.Mesh(new T.CircleGeometry(1.35, 24), new T.MeshBasicMaterial({ color: '#12384f', transparent: true, opacity: .22, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.position.y = .09; bot.add(blob); scene.add(bot);
  })();
  var at = { c: 3, r: 3, d: 0, a: 0 }, moves = [];
  function ease(u) { return u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; }
  function place(c, r, d) { at = { c: c, r: r, d: d, a: -d * Math.PI / 2 }; moves = []; bot.position.set(cx(c), 0, cz(r)); bot.rotation.y = at.a; body.position.set(0, 0, 0); body.rotation.z = 0; }
  /* c and r are where it ends up. With bump it only leans that way, then comes back */
  function go(c, r, d, bump) { return new Promise(function (done) { var a1 = at.a, dd = ((d - at.d + 5) % 4) - 1; moves.push({ t: 0, len: bump ? .45 : dd ? .5 : .55, x0: cx(at.c), z0: cz(at.r), x1: cx(c), z1: cz(r), a0: a1, a1: a1 - dd * Math.PI / 2, bump: bump, done: done }); at.a = a1 - dd * Math.PI / 2; at.d = d; if (!bump) { at.c = c; at.r = r; } }); }
  function hop() { body.hop = 0; }
  var PICS = {}; function pic(name, path, colour) { if (PICS[name]) return PICS[name]; var c = document.createElement('canvas'); c.width = c.height = 128; var x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); x.fillStyle = colour; x.translate(22, 22); x.scale(.328, .328); x.fill(new Path2D(path)); var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; PICS[name] = t; return t; }
  function carry(name, path, colour) { load.visible = !!name; if (name) { load.material.map = pic(name, path, colour); load.material.needsUpdate = true; } }

  /* ---------- the star the robot has to stop on, and the flag that shows where they think it will stop ---------- */
  var star = new T.Group(), guessM = mesh([bit(cyl(.07, .07, 2.6, 7), '#ffffff', 0, 1.3, 0), bit(cyl(.4, .5, .14), '#12384f', 0, .07, 0), bit(box(1.3, .85, .08), '#2f8bff', .68, 2.15, 0)], VC, false); star.visible = guessM.visible = false; scene.add(star, guessM);
  (function () { var p = [], i, r = function (k) { return k % 2 ? .62 : 1.42; }; for (i = 0; i < 10; i++) { var a = i / 10 * 6.283, b = (i + 1) / 10 * 6.283; p.push(0, 0, 0, -Math.sin(a) * r(i), 0, -Math.cos(a) * r(i), -Math.sin(b) * r(i + 1), 0, -Math.cos(b) * r(i + 1)); } var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); var m = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#ffb800', side: 2 })); m.position.y = .16; star.add(m); var rg = new T.Mesh(new T.TorusGeometry(1.64, .1, 5, 36), new T.MeshBasicMaterial({ color: '#ffb800', transparent: true, side: 2, depthWrite: false })); rg.rotation.x = -Math.PI / 2; rg.position.y = .13; star.add(rg); star.ring = rg; })();
  function target(c, r) { star.visible = c !== undefined; if (star.visible) star.position.set(cx(c), 0, cz(r)); }
  function guess(c, r) { guessM.visible = c !== undefined; if (guessM.visible) guessM.position.set(cx(c) - 1.1, 0, cz(r) + 1.1); }

  /* little things that fly up when a delivery is made */
  var bitsM = [], BC = ['#ffb800', '#ef5a5a', '#2f9fe0', '#1fb98a', '#8460ee'], bg = ball(.2, 7); function burst(c, r) { for (var i = 0; i < 26; i++) { var m = new T.Mesh(bg, new T.MeshBasicMaterial({ color: BC[i % 5] })); m.position.set(cx(c), 1.4, cz(r)); var a = Math.random() * 6.283, s = 2 + Math.random() * 4; m.v = [Math.cos(a) * s, 7 + Math.random() * 5, Math.sin(a) * s]; bitsM.push(m); scene.add(m); } }

  /* ---------- the camera. It fits a list of corners into the part of the screen that has nothing over it ---------- */
  var W = 1, HH = 1, now = null, want = null, V = new T.Vector3(), DIR = new T.Vector3(0, .8, 1).normalize(), sway = 0;
  function solve(pts, rect, dir) {
    var c = new T.Vector3(); pts.forEach(function (p) { c.add(V.set(p[0], p[1], p[2])); }); c.multiplyScalar(1 / pts.length); var right = new T.Vector3(0, 1, 0).cross(dir).normalize(), up = dir.clone().cross(right), tan = Math.tan(cam.fov * Math.PI / 360), dist, ox = 0, oy = 0;
    for (var k = 0; k < 4; k++) { var lo = 5, hi = 220; for (var i = 0; i < 26; i++) { dist = (lo + hi) / 2; var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; pts.forEach(function (p) { V.set(p[0], p[1], p[2]).sub(c); var z = dist - V.dot(dir), s = HH / 2 / tan / Math.max(.1, z), x = V.dot(right) * s, y = V.dot(up) * s; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }); if (x1 - x0 > rect[2] || y1 - y0 > rect[3]) lo = dist; else hi = dist; } ox = (x0 + x1) / 2; oy = (y0 + y1) / 2; }
    return { x: c.x, y: c.y, z: c.z, dist: dist, sx: rect[0] + rect[2] / 2 - W / 2 - ox, sy: rect[1] + rect[3] / 2 - HH / 2 + oy };
  }
  function frame(pts, rect, jump) { want = solve(pts, rect, DIR); if (jump || !now) now = Object.assign({}, want); }
  function size() { W = view.clientWidth; HH = view.clientHeight; gl.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); gl.setSize(W, HH, false); cam.aspect = W / HH; }
  function aim() { cam.position.set(now.x + DIR.x * now.dist, now.y + DIR.y * now.dist, now.z + DIR.z * now.dist); cam.lookAt(now.x, now.y, now.z); cam.setViewOffset(W, HH, -now.sx, -now.sy, W, HH); cam.updateMatrixWorld(); }
  function under(x, y) { V.set(x / W * 2 - 1, 1 - y / HH * 2, .5).unproject(cam).sub(cam.position); var t = -cam.position.y / V.y; if (t < 0) return null; return { c: Math.round((cam.position.x + V.x * t) / CELL + 3), r: Math.round((cam.position.z + V.z * t) / CELL + 2.5) }; }
  function spot(c, r, y) { V.set(cx(c), y, cz(r)).project(cam); return { x: (V.x + 1) / 2 * W, y: (1 - V.y) / 2 * HH }; }

  /* small pictures of things for the shop */
  var shots = {}; function thumb(k) {
    if (shots[k]) return shots[k]; var s = new T.Scene(), m = mesh(MAKE[k]({ col: 0 })), c = new T.PerspectiveCamera(28, 1, .1, 100), b, o = document.createElement('canvas'), pr = gl.getPixelRatio(); s.add(new T.HemisphereLight('#ffffff', '#b9c6d0', 2.2)); var l = new T.DirectionalLight('#ffffff', 2); l.position.set(-3, 6, 6); s.add(l, m); m.rotation.y = -.45; m.geometry.computeBoundingSphere(); b = m.geometry.boundingSphere; c.position.set(b.center.x, b.center.y + b.radius * 1.5, b.radius * 4.1); c.lookAt(b.center.x, b.center.y, 0);
    o.width = o.height = 220; gl.setPixelRatio(1); gl.setSize(220, 220, false); gl.setClearColor('#000000', 0); s.background = new T.Color('#eef4fb'); gl.render(s, c); o.getContext('2d').drawImage(cv, 0, 0); gl.setPixelRatio(pr); size(); shots[k] = o.toDataURL(); m.geometry.dispose(); return shots[k];
  }

  /* ---------- every frame ---------- */
  var last = 0, each = null; function loop(t) {
    requestAnimationFrame(loop); var dt = Math.min(.05, (t - last) / 1000 || 0), s = t / 1000, i; last = t; if (!now) return;
    if (want) { var k = 1 - Math.pow(.003, dt); Object.keys(want).forEach(function (q) { now[q] += (want[q] - now[q]) * k; }); } aim();
    var m = moves[0]; if (m) { m.t += dt / m.len; var u = Math.min(1, m.t), e = ease(u); if (m.bump) { var b = Math.sin(u * Math.PI) * .28; bot.position.x = m.x0 + (m.x1 - m.x0) * b; bot.position.z = m.z0 + (m.z1 - m.z0) * b; body.rotation.z = Math.sin(u * 18) * .06 * (1 - u); } else { bot.position.x = m.x0 + (m.x1 - m.x0) * e; bot.position.z = m.z0 + (m.z1 - m.z0) * e; bot.rotation.y = m.a0 + (m.a1 - m.a0) * e; body.position.y = Math.abs(Math.sin(u * Math.PI * 2)) * .06; } if (u >= 1) { moves.shift(); body.position.y = 0; m.done(); } }
    if (body.hop !== undefined) { body.hop += dt * 2.2; body.position.y = Math.abs(Math.sin(body.hop * Math.PI)) * .9; if (body.hop >= 2) { body.hop = undefined; body.position.y = 0; } }
    if (star.visible) { u = (s * .8) % 1; star.ring.scale.setScalar(.9 + u * .35); star.ring.material.opacity = 1 - u; star.children[0].rotation.y = Math.sin(s * 1.6) * .12; }
    pops = pops.filter(function (o) { var u = Math.min(1, (t - o.born) / 420), q = u - 1; o.scale.setScalar(Math.max(.01, 1 + 2.4 * q * q * q + 1.4 * q * q)); if (u >= 1) { o.scale.setScalar(1); shadow(); } return u < 1; });
    bitsM = bitsM.filter(function (o) { o.v[1] -= 18 * dt; o.position.x += o.v[0] * dt; o.position.y += o.v[1] * dt; o.position.z += o.v[2] * dt; if (o.position.y < 0) { scene.remove(o); o.material.dispose(); return false; } return true; });
    foam.forEach(function (f) { f.position.z = -23.6 + Math.sin(s * .7) * .8 + (f.k ? 1.9 : 0); }); boats.forEach(function (b, i) { b.position.y = -.75 + Math.sin(s * 1.1 + i) * .14; b.rotation.z = Math.sin(s * .9 + i * 2) * .05; b.position.x += dt * .25; if (b.position.x > 60) b.position.x = -60; });
    gulls.forEach(function (g) { var a = s * .22 + g.o; g.position.set(Math.cos(a) * 17 - 3, 7 + Math.sin(a * 2.1), -23 + Math.sin(a) * 6); g.rotation.y = -a - Math.PI; g.wings.forEach(function (w, i) { w.rotation.z = (i ? 1 : -1) * Math.sin(s * 7 + g.o) * .5; }); });
    var p = cloth.geometry.attributes.position; for (i = 0; i < p.count; i++) { var x = p.getX(i); p.setZ(i, Math.sin(x * 2.4 - s * 4) * .13 * (x - .1)); } p.needsUpdate = true; if (each) each(); gl.render(scene, cam);
  }
  size(); requestAnimationFrame(loop); shadow();
  window.SEA = { COLS: COLS, ROWS: ROWS, key: key, cx: cx, cz: cz, stage: stage, plan: plan, streets: function () { return streets; }, add: add, remove: remove, clear: clear, flag: flag, place: place, go: go, hop: hop, carry: carry, pose: function () { return at; }, target: target, guess: guess, glow: glow, burst: burst, frame: frame, size: size, under: under, spot: spot, thumb: thumb, each: function (f) { each = f; }, calls: function () { return gl.info.render.calls; } };
})();
