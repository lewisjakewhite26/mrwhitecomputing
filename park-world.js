/* Draws the park, the track and the train. window.PARK.ride() runs the train, and the screen code is told what happens */
(function () {
  'use strict';
  var T = window.THREE, K = window.TRACK, cv = document.getElementById('cv'), box = document.getElementById('view'), gl;
  try { gl = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { document.body.classList.add('no3d'); window.PARK = null; return; }
  var sharp = Math.min(2, window.devicePixelRatio || 1); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.shadowMap.autoUpdate = false; gl.outputColorSpace = T.SRGBColorSpace;
  var scene = new T.Scene(), AIR = '#bfe3f5'; scene.background = new T.Color(AIR); scene.fog = new T.Fog(AIR, 110, 430);
  var cam = new T.PerspectiveCamera(50, 1, .1, 900); scene.add(new T.HemisphereLight('#ffffff', '#7fa06a', 1.9)); var sun = new T.DirectionalLight('#fff1d6', 2.3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0012; sun.shadow.normalBias = .08; scene.add(sun); scene.add(sun.target);
  /* HUB is set by the full game. The coaster test doesn't have it, so there the park is all built from the start */
  var HUB = window.PARK_HUB, ground, hills, clouds, trackG = new T.Group(); scene.add(trackG);
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function lam(c, o) { return new T.MeshLambertMaterial(Object.assign({ color: c }, o || {})); }
  function mesh(g, m, x, y, z, cast) { var q = new T.Mesh(g, m); q.position.set(x || 0, y || 0, z || 0); q.castShadow = cast !== false; q.receiveShadow = true; return q; }
  /* one shape with a colour on every corner, so a whole object is a single thing to draw */
  function tint(g, c) { var n = g.attributes.position.count, a = new Float32Array(n * 3), k = new T.Color(c); for (var i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; } if (g.index) g = g.toNonIndexed(); n = g.attributes.position.count; a = new Float32Array(n * 3); for (i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; } g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; }
  function bit(g, c, x, y, z, rx, ry, rz) { if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); g.translate(x || 0, y || 0, z || 0); return tint(g, c); }
  function join(l) { var g = T.mergeGeometries(l); return g; } var VC = lam('#ffffff', { vertexColors: true });

  /* ---------- the ground, sky and everything far away ---------- */
  (function () {
    var c = document.createElement('canvas'); c.width = c.height = 256; var x = c.getContext('2d'); x.fillStyle = '#7cc05a'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#74b853'; x.fillRect(0, 0, 128, 128); x.fillRect(128, 128, 128, 128); for (var i = 0; i < 260; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(30,90,20,.06)'; x.fillRect(Math.random() * 256, Math.random() * 256, 5, 5); }
    var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = 1000; t.repeat.set(75, 75); t.anisotropy = 8; t.colorSpace = T.SRGBColorSpace; var g = mesh(new T.PlaneGeometry(1500, 1500), new T.MeshLambertMaterial({ map: t }), 0, 0, 0, false); ground = { c: c, x: x, t: t }; g.rotation.x = -Math.PI / 2; scene.add(g);
    var h = []; for (i = 0; i < 26; i++) { var a = i / 26 * 6.283 + rnd() * .2, d = 330 + rnd() * 90, s = 60 + rnd() * 60, q = new T.SphereGeometry(1, 14, 8); q.scale(s * 1.5, s * (.32 + rnd() * .3), s * 1.2); h.push(bit(q, ['#6fae57', '#7fbb63', '#5f9f52'][i % 3], Math.cos(a) * d, -6, Math.sin(a) * d)); } var hm = mesh(join(h), lam('#ffffff', { vertexColors: true }), 0, 0, 0, false); hills = hm; hm.receiveShadow = false; scene.add(hm);
    var cl = []; for (i = 0; i < 24; i++) { a = i / 24 * 6.283 + rnd() * .3; d = 230 + rnd() * 160; var cy = 85 + rnd() * 70; for (var j = 0; j < 4; j++) { q = new T.SphereGeometry(8 + rnd() * 9, 9, 7); q.scale(1.5, .7, 1); cl.push(bit(q, '#ffffff', Math.cos(a) * d + j * 13 - 20, cy + rnd() * 5, Math.sin(a) * d + rnd() * 10)); } } clouds = new T.Mesh(join(cl), new T.MeshBasicMaterial({ color: '#ffffff', fog: false, transparent: true, opacity: .92 })); scene.add(clouds);
  })();
  /* a big wheel, a helter skelter and striped tents, so it feels like a park and not a field */
  var wheel = new T.Group(), MARKS = [], LANDMARK = HUB ? [] : [[-62, 58, 24], [58, 30, 9], [-48, -24, 9], [46, 92, 9], [70, -30, 9], [-86, 10, 10], [-40, 108, 9]], WX = HUB ? 49 : -62, WZ = HUB ? -34 : 58, WA = HUB ? .35 : .9, HX = HUB ? -40 : -86, HZ = HUB ? -33 : 10;
  (function () {
    var l = [], i, a; [-2.2, 2.2].forEach(function (z) { l.push(bit(new T.TorusGeometry(17, .32, 6, 40), '#ffffff', 0, 0, z)); for (i = 0; i < 6; i++) l.push(bit(new T.BoxGeometry(34, .28, .28), '#ffd23f', 0, 0, z, 0, 0, i * Math.PI / 6)); }); wheel.add(mesh(join(l), VC));
    for (i = 0; i < 12; i++) { a = i / 12 * 6.283; var pod = mesh(join([bit(new T.CylinderGeometry(1.5, 1.2, 1.7, 8), ['#ff5d5d', '#2f9fe0', '#ffd23f', '#9b6ee8'][i % 4], 0, -1.9, 0), bit(new T.ConeGeometry(1.9, 1.1, 8), '#ffffff', 0, .3, 0), bit(new T.CylinderGeometry(.1, .1, 1.6, 5), '#ffffff', 0, -.6, 0)]), VC); pod.position.set(Math.cos(a) * 17, Math.sin(a) * 17, 0); wheel.add(pod); }
    wheel.position.set(WX, 21, WZ); wheel.rotation.y = WA; var legs = []; [-3.4, 3.4].forEach(function (z) { [-1, 1].forEach(function (s) { legs.push(bit(new T.CylinderGeometry(.45, .6, 22.5, 7), '#2f6fc0', s * 4.4, -10.4, z, 0, 0, s * .4)); }); }); var lg = mesh(join(legs), VC); lg.position.copy(wheel.position); lg.rotation.y = WA; scene.add(wheel, lg); MARKS.push([[wheel, lg], WX, WZ, 12, 'wheel']);
    function tent(x, z, c, s) { var g = [], n = 12; for (var i = 0; i < n; i++) { var w = i % 2 ? '#ffffff' : c; g.push(bit(new T.CylinderGeometry(5, 5, 4, 1, 1, false, i / n * 6.283, 6.283 / n), w, 0, 2, 0)); g.push(bit(new T.ConeGeometry(6, 4.4, 1, 1, true, i / n * 6.283, 6.283 / n), w, 0, 6.2, 0)); } g.push(bit(new T.CylinderGeometry(.1, .1, 2.6, 5), '#ffffff', 0, 9.4, 0)); g.push(bit(new T.BoxGeometry(1.7, .9, .06), c, .9, 10.2, 0)); var m = mesh(join(g), lam('#fff', { vertexColors: true, side: 2 }), x, 0, z); m.scale.setScalar(s || 1); scene.add(m); MARKS.push([[m], x, z, 11, 'tents']); }
    if (HUB) { tent(43, -70, '#ff5d5d', 1.15); tent(-50, -72, '#2f9fe0'); tent(-54, -54, '#9b6ee8', .9); } else { tent(58, 30, '#ff5d5d'); tent(-48, -24, '#2f9fe0'); tent(46, 92, '#9b6ee8', 1.1); tent(70, -30, '#ff9f43', 1.1); tent(-40, 108, '#ff5d5d'); }
    var hs = [bit(new T.CylinderGeometry(2.4, 4.4, 20, 14), '#ffd23f', 0, 10, 0), bit(new T.ConeGeometry(3.6, 4, 14), '#ff5d5d', 0, 22, 0)]; for (i = 0; i < 60; i++) { var u = i / 60, r = 3 + 2.4 * u; a = u * 6.283 * 3.2; hs.push(bit(new T.BoxGeometry(2, .3, 1.6), i % 2 ? '#ffffff' : '#ff5d5d', r * Math.cos(a), 18 - u * 17.4, r * Math.sin(a), 0, -a, 0)); } var hk = mesh(join(hs), VC, HX, 0, HZ); scene.add(hk); MARKS.push([[hk], HX, HZ, 10, 'helter']);
  })();

  /* ---------- trees, bushes and people that keep out of the track's way ---------- */
  var M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3();
  function many(g, n, m) { var q = new T.InstancedMesh(g, m || VC, n); q.castShadow = true; q.receiveShadow = false; q.frustumCulled = false; (HUB && m ? trackG : scene).add(q); return q; }
  var pine = join([bit(new T.CylinderGeometry(.35, .45, 2, 6), '#8a5a35', 0, 1, 0), bit(new T.ConeGeometry(2.5, 4, 7), '#2f8f4e', 0, 3.6, 0), bit(new T.ConeGeometry(1.9, 3.4, 7), '#38a058', 0, 5.6, 0), bit(new T.ConeGeometry(1.2, 2.6, 7), '#46b066', 0, 7.4, 0)]), round = join([bit(new T.CylinderGeometry(.35, .45, 2.6, 6), '#8a5a35', 0, 1.3, 0), bit(new T.SphereGeometry(2.3, 8, 6), '#58b04a', 0, 4.4, 0), bit(new T.SphereGeometry(1.5, 7, 5), '#6cc25a', 1, 5.7, .5)]), bush = join([bit(new T.SphereGeometry(1, 7, 5), '#3f9a50', 0, .5, 0), bit(new T.SphereGeometry(.25, 5, 4), '#ff7fb0', .5, 1.3, .3), bit(new T.SphereGeometry(.25, 5, 4), '#ffd23f', -.4, 1.35, -.2), bit(new T.SphereGeometry(.25, 5, 4), '#ffffff', 0, 1.2, .75)]);
  var WOOD = [[pine, 260], [round, 220], [bush, 260]].map(function (w) { var spots = []; for (var i = 0; i < w[1]; i++) { var a = rnd() * 6.283, d = 12 + Math.pow(rnd(), .7) * 205; spots.push([Math.cos(a) * d, Math.sin(a) * d + 25, .7 + rnd() * .7, rnd() * 6.283]); } spots = spots.filter(function (s) { return !LANDMARK.some(function (l) { return Math.hypot(s[0] - l[0], s[1] - l[1]) < l[2]; }); }); return { m: many(w[0], spots.length), s: spots }; });
  function person(shirt) { return [bit(new T.CapsuleGeometry(.3, .55, 3, 8), shirt, 0, .95, 0), bit(new T.SphereGeometry(.28, 9, 7), '#f0bf95', 0, 1.75, 0), bit(new T.SphereGeometry(.3, 9, 6, 0, 6.283, 0, 1.5), '#4a2f22', 0, 1.8, -.03), bit(new T.CylinderGeometry(.12, .12, .6, 6), '#2c4a66', -.15, .3, 0), bit(new T.CylinderGeometry(.12, .12, .6, 6), '#2c4a66', .15, .3, 0)]; }
  var CROWD = ['#ff5d5d', '#2f9fe0', '#ffd23f', '#9b6ee8', '#ff9f43'].map(function (c) { var sp = []; for (var i = 0; i < 22; i++) { var side = rnd() < .5 ? -1 : 1; sp.push(i < 6 ? [side * (5.2 + rnd() * 5), -18 + rnd() * 20, 1, rnd() * 6.283] : [side * (10 + rnd() * 50), -30 + rnd() * 120, 1, rnd() * 6.283]); } sp = sp.filter(function (s) { return !WOOD.some(function (w) { return w.s.some(function (t) { return Math.hypot(s[0] - t[0], s[1] - t[1]) < 2.6; }); }) && !LANDMARK.some(function (l) { return Math.hypot(s[0] - l[0], s[1] - l[1]) < Math.min(l[2], 8); }); }); return { m: many(join(person(c)), sp.length), s: sp }; });
  var flagG = join([bit(new T.CylinderGeometry(.08, .1, 5, 5), '#ffffff', 0, 2.5, 0), bit(new T.BoxGeometry(.06, 1.2, 2), '#ffffff', 0, 4.3, 1.05)]), FLAGS = many(flagG, 160, lam('#fff'));
  function clear(x, z, r) { var p = tr.pts, rr = r * r; for (var i = 0; i < p.length; i += 4) { var dx = p[i].x - x, dz = p[i].z - z; if (dx * dx + dz * dz < rr) return false; } return true; }
  var has = {}; function hub(x, z) { return HUB && Math.abs(x) < 46 && z > -100 && z < -20 || HUB && Math.abs(x) < 9 && z < -90; }      /* the land they build on */
  function plant() {
    MARKS.forEach(function (m) { var ok = clear(m[1], m[2], m[3]) && (!HUB || !!has[m[4]]); m[0].forEach(function (o) { o.visible = ok; }); });
    WOOD.concat(CROWD).forEach(function (w, wi) { w.s.forEach(function (s, i) { var ok = clear(s[0], s[1], wi > 2 ? 4 : wi === 2 ? 3.6 : 6.4) && !(Math.abs(s[0]) < 5 && s[1] > -20 && s[1] < 4) && !hub(s[0], s[1]) && !(HUB && wi > 2); E.set(0, s[3], 0); Q.setFromEuler(E); M.compose(P.set(s[0], 0, s[1]), Q, S.setScalar(ok ? s[2] : 0)); w.m.setMatrixAt(i, M); }); w.m.instanceMatrix.needsUpdate = true; });
    var n = 0, cs = ['#ff5d5d', '#ffd23f', '#2f9fe0', '#9b6ee8', '#ff9f43'], col = new T.Color(); for (var i = 0; i < tr.pts.length && n < 160; i += 18) { var p = tr.pts[i], d = (n % 2 ? 1 : -1) * 5, x = p.x + p.tz * d, z = p.z - p.tx * d; if (p.y > 9 || p.k === 'loop' || p.k === 'station' || p.k === 'finish' || !clear(x, z, 3.6)) continue; E.set(0, Math.atan2(p.tx, p.tz), 0); Q.setFromEuler(E); M.compose(P.set(x, 0, z), Q, S.setScalar(1)); FLAGS.setMatrixAt(n, M); FLAGS.setColorAt(n, col.set(cs[n % 5])); n++; }
    FLAGS.count = n; FLAGS.instanceMatrix.needsUpdate = true; if (FLAGS.instanceColor) FLAGS.instanceColor.needsUpdate = true;
  }

  /* ---------- the track ---------- */
  var tr = K.build([]), line = new T.Group(), RAIL = lam('#f4f7fa', { vertexColors: true }), legs = null; trackG.add(line);
  var COL = { station: '#e8edf2', climb: '#ff9f43', drop: '#ff5d5d', turn: '#2f9fe0', loop: '#9b6ee8', finish: '#e8edf2', brakes: '#ffd23f' };
  /* a tube that follows the track, a little to one side and below the middle */
  function tube(side, down, r, sides, colour) {
    var p = tr.pts, n = p.length, pos = new Float32Array(n * sides * 3), nor = new Float32Array(n * sides * 3), col = new Float32Array(n * sides * 3), idx = [], c = new T.Color(); for (var i = 0; i < n; i++) {
      var q = p[i], rx = q.uy * q.tz - q.uz * q.ty, ry = q.uz * q.tx - q.ux * q.tz, rz = q.ux * q.ty - q.uy * q.tx; c.set(colour || COL[q.k]);
      for (var j = 0; j < sides; j++) { var a = j / sides * 6.2832, ca = Math.cos(a), sa = Math.sin(a), k = (i * sides + j) * 3, nx = rx * ca + q.ux * sa, ny = ry * ca + q.uy * sa, nz = rz * ca + q.uz * sa; pos[k] = q.x + rx * side - q.ux * down + nx * r; pos[k + 1] = q.y + ry * side - q.uy * down + ny * r; pos[k + 2] = q.z + rz * side - q.uz * down + nz * r; nor[k] = nx; nor[k + 1] = ny; nor[k + 2] = nz; col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b; if (i) { var b = (i - 1) * sides, d = i * sides, e = (j + 1) % sides; idx.push(b + j, b + e, d + j, b + e, d + e, d + j); } }
    }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(new T.BufferAttribute(new Uint32Array(idx), 1)); return g;
  }
  var tieG = new T.BoxGeometry(1.5, .12, .22), ringM = lam('#ffffff', { side: 2 }), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3();
  function basis(p) { Z.set(p.tx, p.ty, p.tz); Y.set(p.ux, p.uy, p.uz); X.crossVectors(Y, Z).normalize(); Y.crossVectors(Z, X); M.makeBasis(X, Y, Z); return M; }
  function lay(next) {
    tr = next; while (line.children.length) { var o = line.children[0]; line.remove(o); if (o.isInstancedMesh) o.dispose(); if (o.geometry !== tieG) o.geometry.dispose(); }
    [[-.62, 0, .13, 6, '#ffffff'], [.62, 0, .13, 6, '#ffffff'], [0, .55, .3, 8, null]].forEach(function (d) { var m = new T.Mesh(tube.apply(null, d), RAIL); m.castShadow = true; m.receiveShadow = true; line.add(m); });
    var n = Math.floor(tr.pts.length / 3), ties = new T.InstancedMesh(tieG, VC2, n), c = new T.Color(); for (var i = 0; i < n; i++) { var p = tr.pts[i * 3]; basis(p); M.setPosition(p.x - p.ux * .22, p.y - p.uy * .22, p.z - p.uz * .22); ties.setMatrixAt(i, M); ties.setColorAt(i, c.set(COL[p.k])); } ties.castShadow = true; ties.frustumCulled = false; line.add(ties);
    var posts = []; for (i = 6; i < tr.pts.length; i += 14) { p = tr.pts[i]; if (p.uy < .55) continue; var foot = true; for (var j = 0; j < tr.pts.length; j += 3) { var q = tr.pts[j]; if (Math.abs(j - i) > 8 && q.y < p.y - 2 && Math.hypot(q.x - p.x, q.z - p.z) < 2.6) { foot = false; break; } } if (foot) posts.push([p.x - p.ux * .8, p.y - p.uy * .8, p.z - p.uz * .8]); }
    var post = new T.CylinderGeometry(.24, .32, 1, 7); post.translate(0, .5, 0); var im = new T.InstancedMesh(post, lam('#ffffff'), Math.max(1, posts.length)); im.count = posts.length; posts.forEach(function (s, i) { M.compose(P.set(s[0], 0, s[2]), Q.set(0, 0, 0, 1), S.set(1, Math.max(.1, s[1]), 1)); im.setMatrixAt(i, M); }); im.castShadow = true; im.frustumCulled = false; line.add(im);
    /* the end platform sits wherever the track stops, on legs if that's up in the air */
    var f = tr.pts[tr.pts.length - 1]; end.visible = f.k === 'finish'; if (end.visible) { end.position.set(f.x - f.tx * 8, f.y - 1.2, f.z - f.tz * 8); end.rotation.y = Math.atan2(f.tx, f.tz); endLegs.visible = f.y > 3; endLegs.scale.y = Math.max(.01, f.y - 1.2); }
    plant(); bounds(); gl.shadowMap.needsUpdate = true;
  }
  var VC2 = lam('#ffffff');
  function platform(roof, trim) {
    var l = []; [-1, 1].forEach(function (s) { l.push(bit(new T.BoxGeometry(3.4, .9, 15), '#d9c3a0', s * 3.2, .65, 0)); l.push(bit(new T.BoxGeometry(.3, .5, 15), trim, s * 1.62, .95, 0)); [-6.6, 0, 6.6].forEach(function (z) { l.push(bit(new T.CylinderGeometry(.14, .14, 4.4, 6), '#ffffff', s * 4.4, 3.2, z)); }); });
    for (var i = 0; i < 10; i++) [-1, 1].forEach(function (s) { l.push(bit(new T.BoxGeometry(5.6, .16, 1.56), i % 2 ? '#ffffff' : roof, s * 2.55, 6.1, -7 + i * 1.556, 0, 0, -s * .36)); }); return mesh(join(l), VC);
  }
  var st = platform('#ff5d5d', '#ffd23f'); st.position.set(0, 0, -K.STATION / 2 - .5); trackG.add(st);
  var end = new T.Group(), endLegs; end.add(platform('#2f9fe0', '#ffd23f')); endLegs = mesh(join([[-4, -6], [4, -6], [-4, 6], [4, 6], [-4, 0], [4, 0]].map(function (q) { return bit(new T.CylinderGeometry(.28, .34, 1, 7), '#ffffff', q[0], -.5, q[1]); })), VC); end.add(endLegs); end.add(mesh(join([bit(new T.BoxGeometry(2.4, 1.5, .5), '#ff5d5d', 0, 1.6, 8.2), bit(new T.BoxGeometry(2.5, .35, .56), '#ffffff', 0, 1.6, 8.2)]), VC)); trackG.add(end);

  /* ---------- the train ---------- */
  var cars = []; for (var ci = 0; ci < K.CARS; ci++) (function (i) {
    var g = new T.Group(), body = i % 2 ? '#ffd23f' : '#ff3f4f', trim = i % 2 ? '#ff3f4f' : '#ffd23f', l = [bit(new T.RoundedBoxGeometry(1.7, .7, 2.35, 3, .2), body, 0, .62, 0), bit(new T.BoxGeometry(1.76, .14, 2.2), trim, 0, .55, 0), bit(new T.RoundedBoxGeometry(1.5, .95, .3, 2, .12), '#28384a', 0, 1.35, -.72), bit(new T.BoxGeometry(1.3, .3, 1.1), '#28384a', 0, .95, -.1)];
    if (i === 0) { var nose = new T.SphereGeometry(.85, 14, 10); nose.scale(1, .55, 1.05); l.push(bit(nose, body, 0, .62, 1.1)); l.push(bit(new T.SphereGeometry(.17, 8, 6), '#fff7cf', -.45, .72, 1.78)); l.push(bit(new T.SphereGeometry(.17, 8, 6), '#fff7cf', .45, .72, 1.78)); } else l.push(bit(new T.BoxGeometry(.3, .2, .7), '#28384a', 0, .3, 1.4));
    l.push(bit(new T.TorusGeometry(.34, .06, 5, 10, 3.1416), '#c9d3dc', -.4, 1.15, .42)); l.push(bit(new T.TorusGeometry(.34, .06, 5, 10, 3.1416), '#c9d3dc', .4, 1.15, .42)); g.add(mesh(join(l), VC)); g.arms = [];
    [-.4, .4].forEach(function (x, n) { var shirt = ['#2f9fe0', '#9b6ee8', '#3fa866', '#ff9f43', '#e8559a', '#2f9fe0', '#ffd23f', '#3fa866'][i * 2 + n], skin = ['#f2c39a', '#8d5a3a', '#e0a878', '#c98d62'][(i + n * 2) % 4], hair = ['#3b2519', '#1d1410', '#c98b3a', '#5a2d1a'][(i * 2 + n) % 4], r = new T.Group(); r.add(mesh(join([bit(new T.CapsuleGeometry(.24, .35, 3, 8), shirt, 0, 1.45, -.25), bit(new T.SphereGeometry(.25, 10, 8), skin, 0, 2.02, -.25), bit(new T.SphereGeometry(.275, 10, 7, 0, 6.283, 0, 1.75), hair, 0, 2.06, -.29)]), VC)); r.position.x = x;
      [-1, 1].forEach(function (s) { var a = new T.Group(); a.position.set(s * .25, 1.66, -.22); a.add(mesh(join([bit(new T.CapsuleGeometry(.075, .42, 3, 6), shirt, 0, .24, 0), bit(new T.SphereGeometry(.1, 7, 6), skin, 0, .56, 0)]), VC)); a.side = s; r.add(a); g.arms.push(a); }); g.add(r); g.me = g.me || []; g.me.push(r); });
    /* your own hands, for when you sit at the front */
    if (i === 0) { g.hands = new T.Group(); [-1, 1].forEach(function (s) { var a = new T.Group(); a.position.set(s * .44, 1.5, .4); a.add(mesh(join([bit(new T.CapsuleGeometry(.07, .5, 4, 10), '#2f9fe0', 0, .22, 0), bit(new T.CylinderGeometry(.05, .055, .12, 9), '#d9a173', 0, .57, 0), bit(new T.RoundedBoxGeometry(.15, .15, .07, 3, .03), '#d9a173', 0, .69, 0)].concat([-.054, -.018, .018, .054].map(function (x, n) { return bit(new T.CapsuleGeometry(.017, .09, 3, 6), '#d9a173', x, .8 + (n === 1 || n === 2 ? .015 : 0), 0); }), [bit(new T.CapsuleGeometry(.018, .07, 3, 6), '#d9a173', -s * .09, .71, 0, 0, 0, s * .6)])), VC)); a.side = s; g.hands.add(a); }); g.add(g.hands); }
    trackG.add(g); cars.push(g);
  })(0 + ci);
  var fun = 0; function pose(s, t, dt) {
    for (var i = 0; i < cars.length; i++) { var p = K.at(tr, s - 1.35 - i * K.GAP); basis(p); cars[i].quaternion.setFromRotationMatrix(M); cars[i].position.set(p.x, p.y, p.z); if (i === 0) var f = p; }
    var go = on || amb, want = go && (f.ty < -.25 || f.k === 'loop' && Math.abs(go.v) > 8) ? 1 : 0; fun += (want - fun) * Math.min(1, (dt || 0) * 6); cars.forEach(function (g, i) { g.arms.forEach(function (a, n) { var wob = Math.sin(t / 70 + i * 2 + n) * .13 * fun; a.rotation.x = 1.25 * (1 - fun) + wob; a.rotation.z = -a.side * (.1 + .16 * fun) + wob; }); }); cars[0].hands.children.forEach(function (a, n) { var wob = Math.sin(t / 75 + n * 2) * .1 * fun; a.rotation.x = 1.5 - .95 * fun + wob; a.rotation.z = -a.side * (.05 + .3 * fun) + wob; a.position.y = 1.32 + .18 * fun; });
  }

  /* ---------- the cameras ---------- */
  var C = new T.Vector3(0, 6, 10), want = { r: 60, a: -2.2, b: .42 }, eye = { r: 60, a: -2.2, b: .42, c: new T.Vector3(0, 6, 10) }, W = 1, H = 1, pad = { l: 0, b: 0 }, inside = true, front = true, on = null, tell = null, seat = 0, sat = 0, roll = new T.Vector3(0, 1, 0), look = new T.Vector3(), from = new T.Vector3(), moved = false;
  /* how far back the camera has to be to get all of the track in the part of the screen that the blocks don't cover */
  function fit(a, b) {
    var half = Math.tan(25 * Math.PI / 180), mx = half * Math.max(.3, (W - pad.l) / H) * .88, my = half * Math.max(.3, (H - pad.b) / H) * .8, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b), r = 26;
    for (var i = 0; i < tr.pts.length; i += 8) { var p = tr.pts[i], x = p.x - C.x, y = p.y - C.y, z = p.z - C.z, side = Math.abs(x * ca - z * sa) + 4, deep = x * sa * cb + y * sb + z * ca * cb, up = Math.abs(-x * sa * sb + y * cb - z * ca * sb) + 4; r = Math.max(r, deep + side / mx, deep + up / my); } return r;
  }
  var home = -2.2, focus = null;
  function light(x, z, d) { sun.position.set(x + 60, 95, z - 45); sun.target.position.set(x, 0, z); sun.target.updateMatrixWorld(); var sc = sun.shadow.camera; sc.left = -d; sc.right = d; sc.top = d; sc.bottom = -d; sc.near = 1; sc.far = 330; sc.updateProjectionMatrix(); gl.shadowMap.needsUpdate = true; }
  function bounds() {
    if (focus) { C.set(focus.x, focus.y, focus.z); var asp = (W - pad.l) / Math.max(1, H - pad.b), tall = (H - pad.b) / H; want.r = focus.r * Math.min(1.75, Math.max(1, (focus.w || 1.15) / asp)) / (.35 + .65 * tall); if (!moved) { home = want.a = focus.a; want.b = focus.b; } light(focus.x, focus.z, Math.max(26, focus.r * .95)); return; }
    var a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; tr.pts.forEach(function (p) { a[0] = Math.min(a[0], p.x); b[0] = Math.max(b[0], p.x); a[1] = Math.min(a[1], 0); b[1] = Math.max(b[1], p.y); a[2] = Math.min(a[2], p.z); b[2] = Math.max(b[2], p.z); });
    C.set((a[0] + b[0]) / 2, b[1] * .42, (a[2] + b[2]) / 2); var R = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2 + 5; if (!moved) { var keep = fit(home, want.b), best = keep * .84, now = home; for (var i = 0; i < 16; i++) { var ang = -2.2 + i * .3927, f = fit(ang, want.b); if (f < best * .97) { best = f; now = ang; } } if (now === home) best = keep; home = now; want.a = home; want.r = best; }
    var d = Math.max(60, R * 1.15); sun.position.set(C.x + 60, 95, C.z - 45); sun.target.position.set(C.x, 0, C.z); sun.target.updateMatrixWorld(); var sc = sun.shadow.camera; sc.left = -d; sc.right = d; sc.top = d; sc.bottom = -d; sc.near = 1; sc.far = 330; sc.updateProjectionMatrix();
  }
  function size() { W = box.clientWidth; H = box.clientHeight; if (!W || !H) return; gl.setPixelRatio(sharp); gl.setSize(W, H, false); cam.aspect = W / H; view(); }
  function view() { var l = on ? 0 : pad.l, b = on ? 0 : pad.b; if (l || b) cam.setViewOffset(W + l, H + b, 0, 0, W, H), cam.setViewOffset(W, H, -l / 2, b / 2, W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix(); bounds(); }
  var touch = {}, pinch = 0; cv.addEventListener('pointerdown', function (e) { touch[e.pointerId] = [e.clientX, e.clientY, e.clientX, e.clientY]; pinch = 0; try { cv.setPointerCapture(e.pointerId); } catch (z) {} });
  cv.addEventListener('pointermove', function (e) { var q = touch[e.pointerId]; if (!q) return; var ids = Object.keys(touch), dx = e.clientX - q[0], dy = e.clientY - q[1]; q[0] = e.clientX; q[1] = e.clientY; if (on && inside || PARK.hold) return; if (Math.hypot(e.clientX - q[2], e.clientY - q[3]) > 9 || ids.length > 1) moved = true; if (ids.length > 1) { var a = touch[ids[0]], b = touch[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) want.r = Math.max(18, Math.min(260, want.r * pinch / d)); pinch = d; return; } want.a -= dx * .006; want.b = Math.max(.08, Math.min(1.35, want.b + dy * .005)); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { cv.addEventListener(n, function (e) { delete touch[e.pointerId]; pinch = 0; }); }); cv.addEventListener('wheel', function (e) { e.preventDefault(); want.r = Math.max(18, Math.min(260, want.r * (1 + e.deltaY * .001))); }, { passive: false });

  /* ---------- running it ---------- */
  var amb = null, ticks = [], last = 0, slow = 0, nth = 0, blockNow = null, rest = K.start().s;
  function frame(now) {
    requestAnimationFrame(frame); if (!W || document.hidden) { last = now; return; } var dt = Math.min(.05, (now - last) / 1000); if (!last || dt <= 0) { last = now; return; } last = now;
    /* an older iPad gets a slightly softer picture rather than a jerky ride */
    slow += dt; if (++nth === 50) { if (slow / nth > .027 && sharp > 1) { sharp = Math.max(1, sharp - .3); gl.setPixelRatio(sharp); gl.setSize(W, H, false); } nth = slow = 0; }
    wheel.rotation.z += dt * .12; for (var i = 1; i < wheel.children.length; i++) wheel.children[i].rotation.z = -wheel.rotation.z;
    if (on) { if (on.wait > 0) on.wait -= dt; else for (i = 0; i < 4; i++) K.move(tr, on, dt / 4); var p = K.at(tr, on.s - 1.35); if (p.b !== blockNow) { blockNow = p.b; tell('block', p.b >= 0 && p.b < tr.n ? p.b : -1); } tell('speed', on); if (on.done && !on.over) { on.over = 1; tell('end', on); } }
    if (amb && !on) { if (amb.wait > 0) { amb.wait -= dt; if (amb.wait <= 0 && amb.done) { amb = K.start(); amb.wait = 2; } } else { for (i = 0; i < 2; i++) K.move(tr, amb, dt / 2); if (amb.done) amb.wait = 2.5; } }
    for (i = 0; i < ticks.length; i++) ticks[i](dt, now);
    pose(on ? on.s : amb ? amb.s : rest, now, dt); var riding = on && inside; seat += ((riding ? 1 : 0) - seat) * Math.min(1, dt * 3.2); if (seat < .002) seat = 0; if (seat > .998) seat = 1; cars[1].me.forEach(function (r) { r.visible = seat < .55 || front; }); cars[0].me.forEach(function (r) { r.visible = seat < .55 || !front; }); cars[0].hands.visible = seat >= .55 && front; sat += ((front ? 0 : 1) - sat) * Math.min(1, dt * 4);
    if (!moved && !on) want.a = home + Math.sin(now / 5200) * (focus ? focus.still ? 0 : .05 : .1); var ez = Math.min(1, dt * 5); eye.r += (want.r - eye.r) * ez; eye.a += (want.a - eye.a) * ez; eye.b += (want.b - eye.b) * ez; var aim = C; if (on && !inside) { P.copy(cars[1].position); aim = P; } eye.c.lerp(aim, Math.min(1, dt * (on ? 4 : 5)));
    var rr = on && !inside ? Math.min(eye.r, 46) : eye.r; from.set(eye.c.x + Math.sin(eye.a) * Math.cos(eye.b) * rr, Math.max(2, eye.c.y + Math.sin(eye.b) * rr), eye.c.z + Math.cos(eye.a) * Math.cos(eye.b) * rr); cam.up.set(0, 1, 0); cam.position.copy(from); look.copy(eye.c); var fov = 50;
    if (seat) {
      var s = on ? on.s : amb ? amb.s : rest, here = K.at(tr, s - 1.62 - (K.GAP - .12) * sat), far = K.at(tr, Math.min(tr.len - .1, s + 4.5)), v = on ? Math.abs(on.v) : 0, tall = W < H ? 1 : 0, u = 2.08 + .27 * sat + tall * .3 * sat, sh = Math.max(0, v - 9) * .0016; X.set(here.x + here.ux * u + (Math.random() - .5) * sh, here.y + here.uy * u + (Math.random() - .5) * sh, here.z + here.uz * u); var lk = 1.35 + .15 * sat + tall * 1.5 * sat; Y.set(far.x + far.ux * lk, far.y + far.uy * lk, far.z + far.uz * lk); Z.set(here.ux, here.uy, here.uz); if (here.k === 'turn') Z.multiplyScalar(.6).add(P.set(0, .4, 0)); if (s + 4.5 > tr.len) Y.set(X.x + here.tx * 9, X.y + here.ty * 9 - .8, X.z + here.tz * 9);
      var k = seat * seat * (3 - 2 * seat); cam.position.lerp(X, k); look.lerp(Y, k); cam.up.lerp(Z, k).normalize(); fov = 50 + (W > H ? 18 + Math.min(26, v * .9) : 28 + Math.min(24, v * .8)) * k;
    }
    if (Math.abs(cam.fov - fov) > .05) { cam.fov += (fov - cam.fov) * Math.min(1, dt * 6); cam.updateProjectionMatrix(); } var away = cam.position.distanceTo(eye.c) * (1 - seat); scene.fog.near = 110 + away; scene.fog.far = 430 + away * 1.3; cam.lookAt(look); gl.render(scene, cam);
  }
  if (window.ResizeObserver) new ResizeObserver(size).observe(box); window.addEventListener('resize', size); size(); lay(tr); eye.r = want.r * 1.35; eye.a = want.a; requestAnimationFrame(frame);
  window.PARK = {
    lay: function (t) { lay(t); }, track: function () { return tr; }, pad: function (l, b) { pad.l = l; pad.b = b; view(); },
    ride: function (cb) { on = K.start(); on.wait = 1.1; blockNow = null; tell = cb; fun = 0; view(); }, stop: function () { on = null; view(); }, seat: function (v) { inside = v !== 'outside'; if (inside) front = v === 'front'; }, state: function () { return on; },
    scene: scene, cam: cam, ticks: ticks, tools: { bit: bit, join: join, mesh: mesh, lam: lam, VC: VC, person: person, many: many, tint: tint }, shadow: function () { gl.shadowMap.needsUpdate = true; }, size: function () { return [W, H]; },
    focus: function (f) { focus = f; moved = false; bounds(); }, coaster: function (v) { trackG.visible = v; gl.shadowMap.needsUpdate = true; }, loop: function (v) { amb = v ? K.start() : null; if (amb) amb.wait = 1; }, own: function (k) { has[k] = 1; plant(); gl.shadowMap.needsUpdate = true; }, marks: MARKS, wood: WOOD, ground: ground, hills: hills, clouds: clouds, moved: function () { return moved; }, info: function () { return gl.info.render; }
  };
})();
