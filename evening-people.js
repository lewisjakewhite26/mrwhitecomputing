/* One evening: the people and the houses. Everything is built from rounded shapes and joined together, so there isn't much to draw. */
(function () {
  'use strict';
  var T = window.THREE, M4 = new T.Matrix4(), QU = new T.Quaternion(), EU = new T.Euler(), P = new T.Vector3(), ONE = new T.Vector3(1, 1, 1);
  var VC = new T.MeshStandardMaterial({ vertexColors: true, roughness: .42 });
  function paint(g, c, x, y, z, rx, ry, rz) { if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); M4.compose(P.set(x || 0, y || 0, z || 0), QU.setFromEuler(EU.set(rx || 0, ry || 0, rz || 0)), ONE); g.applyMatrix4(M4); return tint(g, c); }
  function tint(g, c) { var k = new T.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (var i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; }
  function pile() {
    var l = [], o = {
      B: function (w, h, d, c, x, y, z, r, rx, ry, rz) { l.push(paint(new T.RoundedBoxGeometry(w, h, d, 3, Math.min(r === undefined ? .06 : r, w / 2.02, h / 2.02, d / 2.02)), c, x, y, z, rx, ry, rz)); return o; },
      S: function (r, c, x, y, z, sx, sy, sz) { var g = new T.SphereGeometry(r, 22, 16); g.scale(sx || 1, sy || sx || 1, sz || sx || 1); l.push(paint(g, c, x, y, z)); return o; },
      C: function (a, b, h, c, x, y, z, rx, ry, rz, n) { l.push(paint(new T.CylinderGeometry(a, b, h, n || 24), c, x, y, z, rx, ry, rz)); return o; },
      G: function (g, c, x, y, z, rx, ry, rz) { l.push(paint(g, c, x, y, z, rx, ry, rz)); return o; },
      /* a rounded rod from one place to another: arms, legs, lamp arms */
      R: function (a, b, r, c) { var d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = d.length(), g = new T.CapsuleGeometry(r, n, 6, 14); g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); M4.compose(P.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()), ONE); g.applyMatrix4(M4); l.push(tint(g, c)); return o; },
      mesh: function (cast) { var m = new T.Mesh(T.mergeGeometries(l), VC); l.forEach(function (g) { g.dispose(); }); l = []; m.castShadow = cast !== false; m.receiveShadow = true; return m; }
    }; return o;
  }
  function glow(c) { return new T.MeshBasicMaterial({ color: c }); }

  /* ---------- people ---------- */
  var LOOK = {
    sam: { skin: '#f0c29b', hair: '#5a3620', cut: 'short', top: '#ffc21a', legs: '#2b4a78' },
    reece: { skin: '#f3cba8', hair: '#c99a4e', cut: 'swept', top: '#f4523b', legs: '#33415c' },
    toby: { skin: '#7a4a2c', hair: '#1d1512', cut: 'curly', top: '#14b87c', legs: '#39435a' },
    maya: { skin: '#b97a4f', hair: '#1e1614', cut: 'long', top: '#7d5cff', legs: '#3a4468' },
    sammam: { skin: '#f0c29b', hair: '#6b3f22', cut: 'long', top: '#2f9e8f', legs: '#3b4a66', big: 1 },
    samdad: { skin: '#e9b88f', hair: '#4a3222', cut: 'short', top: '#5b7fc7', legs: '#4a4f5f', big: 1 },
    samsis: { skin: '#f0c29b', hair: '#6b3f22', cut: 'bunches', top: '#ff8db4', legs: '#7d5cff', small: 1 },
    reecemam: { skin: '#f3cba8', hair: '#b98a45', cut: 'bun', top: '#8a5bd6', legs: '#3b4660', big: 1 },
    tobygran: { skin: '#8a5836', hair: '#c9c6c2', cut: 'curly', top: '#d9668f', legs: '#5a5468', big: 1, glasses: 1 },
    mayadad: { skin: '#b97a4f', hair: '#1e1614', cut: 'short', top: '#3fa35a', legs: '#4b4a5c', big: 1, beard: 1 }
  };
  function head(k, mood) {
    var h = pile(), s = k.skin;
    h.B(.92, .84, .8, s, 0, .42, 0, .3); h.S(.09, s, -.47, .4, 0); h.S(.09, s, .47, .4, 0);
    var cut = k.cut, c = k.hair;
    if (cut === 'curly') { for (var a = 0; a < 15; a++) { var q = a * 2.4, r = .36 - (a % 3) * .11; h.S(.2, c, Math.cos(q) * r * 1.15, .84 + (a % 3) * .07, Math.sin(q) * r - .06); } h.S(.2, c, -.4, .66, -.12); h.S(.2, c, .4, .66, -.12); h.S(.3, c, 0, .6, -.27); }
    else {
      h.B(1, .34, .88, c, 0, .78, -.03, .17); h.B(1, .62, .34, c, 0, .6, -.3, .16);
      if (cut === 'short') h.B(.5, .24, .24, c, -.22, .78, .34, .11, 0, 0, .12).B(.5, .22, .24, c, .2, .8, .34, .11, 0, 0, -.1);
      if (cut === 'swept') { h.B(.62, .24, .22, c, -.14, .8, .37, .11, 0, 0, .18); h.B(.4, .2, .2, c, .28, .84, .33, .1, 0, 0, -.25); }
      if (cut === 'long' || cut === 'bun' || cut === 'bunches') { h.B(.46, .22, .18, c, -.24, .78, .37, .09, 0, 0, .3); h.B(.46, .22, .18, c, .24, .78, .37, .09, 0, 0, -.3); }
      if (cut === 'long') { h.B(.98, .9, .3, c, 0, .3, -.33, .15); h.B(.17, .74, .4, c, -.46, .36, -.14, .08); h.B(.17, .74, .4, c, .46, .36, -.14, .08); }
      if (cut === 'bun') h.S(.24, c, 0, 1.06, -.16);
      if (cut === 'bunches') { h.S(.2, c, -.56, .62, -.1); h.S(.2, c, .56, .62, -.1); h.S(.15, c, -.64, .42, -.1); h.S(.15, c, .64, .42, -.1); }
    }
    if (k.beard) { h.B(.74, .26, .2, c, 0, .13, .33, .1); }
    var ink = '#2a1a14', z = .405, ey = .46;
    if (mood === 'asleep') { h.B(.17, .035, .04, ink, -.2, ey - .03, z, .015); h.B(.17, .035, .04, ink, .2, ey - .03, z, .015); }
    else { h.S(.062, ink, -.2, ey, z - .02, 1, 1.35, .6); h.S(.062, ink, .2, ey, z - .02, 1, 1.35, .6); h.S(.02, '#ffffff', -.18, ey + .035, z + .018); h.S(.02, '#ffffff', .22, ey + .035, z + .018); }
    var bt = mood === 'sad' ? .38 : mood === 'worried' ? .25 : 0, by = mood === 'happy' || mood === 'laugh' ? .63 : .605;
    h.B(.19, .04, .04, c === '#c9c6c2' ? '#8d8a86' : c, -.2, by, z, .015, 0, 0, bt); h.B(.19, .04, .04, c === '#c9c6c2' ? '#8d8a86' : c, .2, by, z, .015, 0, 0, -bt);
    var mz = k.beard ? z + .03 : z - .005;
    if (mood === 'laugh') { h.S(.13, '#8a2f2a', 0, .25, z - .05, 1, .62, .55); h.B(.17, .045, .05, '#ffffff', 0, .305, z + .005, .02); }
    else if (mood === 'happy') h.G(new T.TorusGeometry(.13, .023, 8, 20, Math.PI), ink, 0, .32, mz, 0, 0, Math.PI);
    else if (mood === 'sad' || mood === 'worried') h.G(new T.TorusGeometry(.1, .022, 8, 20, Math.PI), ink, 0, .19, mz, 0, 0, 0);
    else h.B(.17, .035, .04, ink, 0, .25, mz, .015);
    if (k.glasses) { [-.2, .2].forEach(function (x) { h.G(new T.TorusGeometry(.13, .018, 8, 24), '#3a3f4d', x, ey, z + .05); }); h.B(.14, .03, .03, '#3a3f4d', 0, ey, z + .05, .01); }
    return h.mesh();
  }
  /* pose: stand, sofa (sitting on a seat), bed (legs out), hunch (knees up), desk. s is how high the seat is. hold: 'phone', 'pad', 'pen' or '' */
  function person(id, pose, mood, o) {
    o = o || {}; var k = LOOK[id], g = new T.Group(), b = pile(), seat = o.seat === undefined ? .5 : o.seat, sk = k.skin, tp = k.top, lg = k.legs, hx = .17;
    var hipY = pose === 'stand' ? .78 : seat + .16, J;
    if (pose === 'stand') J = { knee: [0, .42, .03], foot: [0, .1, .04], lean: 0 };
    else if (pose === 'bed') J = { knee: [0, seat + .19, .6], foot: [0, seat + .16, 1.15], lean: -.08 };
    else if (pose === 'hunch') J = { knee: [0, seat + .72, .5], foot: [0, seat + .12, .78], lean: .2 };
    else J = { knee: [0, seat + .17, .58], foot: [0, Math.max(.1, seat - .42), .62], lean: 0 };
    [-1, 1].forEach(function (s) { var x = hx * s; b.R([x, hipY, 0], [x * 1.1, J.knee[1], J.knee[2]], .15, lg); b.R([x * 1.1, J.knee[1], J.knee[2]], [x * 1.1, J.foot[1], J.foot[2]], .135, lg); b.B(.24, .18, .36, pose === 'bed' || pose === 'hunch' ? '#f2f2f2' : '#e9edf2', x * 1.1, J.foot[1], J.foot[2] + .07, .09); });
    b.B(.78, .84, .52, tp, 0, hipY + .42, J.lean * .6, .22, J.lean);
    var sy = hipY + .66, sz = J.lean * 1.1, hand;
    if (o.hold) hand = pose === 'hunch' ? [.14, hipY + .78, .5] : [.14, hipY + .5, .56];
    [-1, 1].forEach(function (s) {
      var sh = [.4 * s, sy, sz], el, ha;
      if (o.hold) { el = [.47 * s, hipY + .36, .3]; ha = [hand[0] * s, hand[1], hand[2]]; }
      else if (pose === 'stand') { el = [.5 * s, hipY + .32, .04]; ha = [.48 * s, hipY + .02, .12]; }
      else { el = [.5 * s, hipY + .32, .08]; ha = [.3 * s, hipY + .14, .38]; }
      if (o.hug && s === o.hug) { el = [.72 * s, hipY + .55, .12]; ha = [1.05 * s, hipY + .62, .1]; }
      b.R(sh, el, .125, tp); b.R(el, ha, .105, tp); b.S(.125, sk, ha[0], ha[1], ha[2]);
    });
    b.C(.13, .13, .2, sk, 0, hipY + .9, sz * .9);
    g.add(b.mesh());
    var hd = head(k, mood); hd.position.set(0, hipY + .9, sz + (pose === 'hunch' ? .1 : 0)); hd.rotation.set(o.nod === undefined ? (o.hold ? .2 : 0) : o.nod, o.turn || 0, 0, 'YXZ'); g.add(hd); g.head = hd;
    if (o.hold === 'phone') { var ph = new T.Group(), pc = pile(); pc.B(.3, .5, .05, '#141c2b', 0, 0, 0, .03); ph.add(pc.mesh()); var sc = new T.Mesh(new T.PlaneGeometry(.25, .43), glow('#bfe3ff')); sc.position.z = -.03; sc.rotation.y = Math.PI; ph.add(sc); var bk = new T.Mesh(new T.PlaneGeometry(.26, .45), glow('#22304a')); bk.position.z = .027; ph.add(bk); ph.position.set(0, hand[1] + .16, hand[2] + .08); ph.rotation.x = -.35; g.add(ph); g.phone = ph; }
    if (o.hold === 'pad') { var pd = pile(); pd.B(.5, .2, .16, '#e9eef5', 0, hand[1] + .03, hand[2] + .05, .08).S(.04, '#f4523b', .15, hand[1] + .14, hand[2] + .05); g.add(pd.mesh()); }
    if (o.hold === 'laptop') { var lt = pile(); lt.B(.8, .05, .5, '#aab6c6', 0, hand[1] - .1, hand[2] + .1, .02).B(.8, .5, .04, '#aab6c6', 0, hand[1] + .14, hand[2] + .36, .02, .2); g.add(lt.mesh()); }
    if (k.big) hd.scale.setScalar(.86); g.scale.setScalar(k.big ? 1.1 : k.small ? .74 : 1);
    return g;
  }
  /* somebody in bed with the covers up, head at the origin end, feet towards +x */
  function inBed(id, mood, o) {
    o = o || {}; var k = LOOK[id], g = new T.Group(), b = pile();
    b.B(1.95, .42, 1.08, o.cover || '#2b57e6', 1.85, .2, 0, .2).B(.34, .46, 1.1, '#f4f7fa', 1, .21, 0, .14).B(.6, .3, .72, k.top, .86, .22, .02, .14);
    if (o.phone) { b.R([.95, .36, .38], [1.12, .72, .62], .11, k.top).R([.95, .36, -.2], [1.14, .74, .3], .11, k.top); b.S(.12, k.skin, 1.12, .84, .62).S(.12, k.skin, 1.14, .84, .36); }
    g.add(b.mesh());
    /* on his back with his face turned towards us */
    var hd = head(k, mood); hd.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(.357, .618, -.7), new T.Vector3(-.866, .5, 0), new T.Vector3(.35, .606, .714))); hd.position.set(.66, .26, .12); g.add(hd); g.head = hd;
    if (o.phone) { var ph = new T.Group(), pc = pile(); pc.B(.05, .5, .3, '#141c2b', 0, 0, 0, .03); ph.add(pc.mesh()); var sc = new T.Mesh(new T.PlaneGeometry(.25, .43), glow('#d9efff')); sc.position.x = -.03; sc.rotation.y = -Math.PI / 2; ph.add(sc); ph.position.set(1.1, 1.04, .5); ph.rotation.set(0, -.5, .3); g.add(ph); g.phone = ph; }
    return g;
  }

  /* ---------- houses ---------- */
  var HOUSE = {
    sam: { wall: '#f4f1ee', trim: '#c9d3dd', roof: '#c9503d', door: '#1f6fb5', up: '#a9cdea', down: '#f2d9a6', floor: '#a8703f', carpet: '#6d93bd', sofa: '#d0574a', cover: '#2b57e6', rug: '#f4f1ee' },
    reece: { wall: '#c9785a', trim: '#f3ece6', roof: '#4d5768', door: '#f2b632', up: '#8d97a8', down: '#d9e3ea', floor: '#8a6b55', carpet: '#4f5b6e', sofa: '#4e7d9e', cover: '#f4523b', rug: '#f2b632' },
    toby: { wall: '#8fb7a4', trim: '#f7faf8', roof: '#57463f', door: '#d9483b', up: '#9fd6bd', down: '#f4c9b3', floor: '#b98552', carpet: '#3f8f72', sofa: '#d98a3d', cover: '#14b87c', rug: '#7a4a9c' },
    maya: { wall: '#e6c35c', trim: '#fffdf5', roof: '#3f6ea8', door: '#6a3fb0', up: '#cdbcf2', down: '#bfe0e6', floor: '#a97a4e', carpet: '#8f79c9', sofa: '#5b9c8d', cover: '#7d5cff', rug: '#ff9fc0' }
  };
  var W = 7, D = 4.6, H = 3.1, G0 = .2;
  function house(id) {
    var h = HOUSE[id], g = new T.Group(), s = pile(), x0 = W / 2, z0 = D / 2, top = G0 + H * 2;
    /* floors, walls, roof. The inside faces get their own thin skins, so every room has a colour */
    s.B(W + .5, .3, D + .5, '#8f9aa6', 0, .05, 0, .05);
    s.B(W, .2, D, h.floor, 0, G0 - .05, 0, .02); s.B(W, .22, D, h.trim, 0, G0 + H, 0, .02); s.B(W - .3, .05, D - .2, h.carpet, 0, G0 + H + .13, 0, .01);
    s.B(.2, H * 2, D, h.wall, -x0, G0 + H, 0, .02); s.B(.2, H * 2, D, h.wall, x0, G0 + H, 0, .02); s.B(W, H * 2, .2, h.wall, 0, G0 + H, -z0, .02);
    [[h.down, G0 + H / 2], [h.up, G0 + H * 1.5 + .05]].forEach(function (r) { s.B(.04, H - .2, D - .1, r[0], -x0 + .12, r[1], 0, .01); s.B(.04, H - .2, D - .1, r[0], x0 - .12, r[1], 0, .01); s.B(W - .2, H - .2, .04, r[0], 0, r[1], -z0 + .12, .01); });
    s.B(W - .2, .14, .06, h.trim, 0, G0 + .14, -z0 + .15, .02); s.B(W - .2, .14, .06, h.trim, 0, G0 + H + .22, -z0 + .15, .02);
    s.B(W + .1, .2, D + .1, h.trim, 0, top, 0, .02);
    var sh = new T.Shape(), e = .45; sh.moveTo(-z0 - e, 0); sh.lineTo(z0 + e, 0); sh.lineTo(0, 2.1); sh.closePath(); var rf = new T.ExtrudeGeometry(sh, { depth: W + .7, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 2 }); rf.translate(0, 0, -(W + .7) / 2); rf.rotateY(Math.PI / 2); s.G(rf, h.roof, 0, top + .12, 0);
    s.B(.75, 1.6, .75, h.wall, x0 - 1.3, top + 1.75, -.5, .05); s.B(.9, .18, .9, h.trim, x0 - 1.3, top + 2.55, -.5, .05); s.C(.15, .18, .4, '#b5654a', x0 - 1.3, top + 2.8, -.5);
    furnish(id, h, s, x0, z0);
    g.add(s.mesh());
    /* the front: two halves that swing open like a doll's house */
    g.doors = []; g.glass = { up: glow('#ffd98a'), down: glow('#ffd98a') };
    [-1, 1].forEach(function (side) {
      var p = new T.Group(), f = pile(), w = W / 2 + .1, cx = -side * w / 2; p.position.set(side * (x0 + .1), 0, z0 + .12);
      f.B(w, H * 2 + .1, .2, h.wall, cx, G0 + H, 0, .03); f.B(w, .16, .26, h.trim, cx, G0 + H, .02, .03);
      function win(x, y, ww, hh, mat) { f.B(ww + .3, hh + .3, .1, h.trim, x, y, .12, .04); var m = new T.Mesh(new T.PlaneGeometry(ww, hh), mat); m.position.set(x, y, .185); p.add(m); f.B(.07, hh, .05, h.trim, x, y, .2, .01); f.B(ww, .07, .05, h.trim, x, y, .2, .01); f.B(ww + .44, .1, .24, h.trim, x, y - hh / 2 - .18, .18, .03); }
      win(cx, G0 + H * 1.5 + .1, 1.55, 1.35, g.glass.up);
      if (side === -1) { f.B(1.3, 2.35, .12, h.trim, cx, G0 + 1.16, .1, .04); f.B(1.06, 2.16, .14, h.door, cx, G0 + 1.09, .13, .05); f.B(.7, .5, .06, '#ffe2a6', cx, G0 + 1.68, .2, .04); f.S(.07, '#f2d27a', cx + .38, G0 + 1.02, .24); f.B(1.7, .14, .8, h.trim, cx, G0 + 2.45, .4, .04); }
      else win(cx, G0 + 1.5, 1.75, 1.45, g.glass.down);
      /* the back of the front, papered like the rooms */
      f.B(w - .1, H - .2, .03, h.up, cx, G0 + H * 1.5, -.11, .01); f.B(w - .1, H - .2, .03, h.down, cx, G0 + H / 2, -.11, .01);
      p.add(f.mesh()); p.side = side; g.add(p); g.doors.push(p);
    });
    /* telly, lamps */
    var tvg = new T.Group(), tc = pile(); tc.B(1.5, .95, .1, '#171d29', 0, 0, 0, .05); tvg.add(tc.mesh()); g.tv = new T.Mesh(new T.PlaneGeometry(1.36, .81), glow('#6fb7ff')); g.tv.position.z = .056; tvg.add(g.tv);
    tvg.position.set(x0 - 1.25, G0 + 1.5, -z0 + .85); tvg.rotation.y = -.75; g.add(tvg);
    /* a dark bedroom: a shade across the front with a hole where the phone lights things up */
    var cn = document.createElement('canvas'), q = cn.getContext('2d'); cn.width = 256; cn.height = 112; g.shade = new T.Mesh(new T.PlaneGeometry(W - .22, H - .16), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cn), transparent: true, depthWrite: false, opacity: 0 })); g.shade.position.set(0, G0 + H * 1.5 + .07, z0 - .04); g.shade.visible = false; g.shade.renderOrder = 5; g.add(g.shade);
    g.dim = function (hole) { q.clearRect(0, 0, 256, 112); if (hole) { var r = q.createRadialGradient(58, 70, 6, 58, 70, 74); r.addColorStop(0, 'rgba(10,16,44,0)'); r.addColorStop(.4, 'rgba(10,16,44,.12)'); r.addColorStop(1, 'rgba(10,16,44,.8)'); q.fillStyle = r; } else q.fillStyle = 'rgba(10,16,44,.62)'; q.fillRect(0, 0, 256, 112); g.shade.material.map.needsUpdate = true; };
    g.bulb = new T.Mesh(new T.SphereGeometry(.2, 18, 14), glow('#ffe6b0')); g.bulb.position.set(-x0 + .42, G0 + H + 1.37, -z0 + .55); g.add(g.bulb);
    g.bed = new T.Vector3(-x0 + 1.02, G0 + H + .78, -.75); g.sofaAt = new T.Vector3(-1.5, G0, -.62); g.fu = G0 + H + .15; g.fd = G0 + .05; g.hue = h;
    return g;
  }
  function furnish(id, h, s, x0, z0) {
    var d = G0 + .05, u = G0 + H + .15, back = -z0 + .14;
    /* downstairs: sofa on the left, telly on the right */
    s.C(1.5, 1.5, .05, h.rug, .2, d + .02, .35, 0, 0, 0, 40);
    (function () { var m = new T.Group(); /* the sofa is turned towards the telly */ var ry = .62, cx = -1.5, cz = -.62, c = Math.cos(ry), n = Math.sin(ry); function B(w, hh, dd, col, x, y, z) { s.B(w, hh, dd, col, cx + x * c + z * n, y, cz - x * n + z * c, .14, 0, ry, 0); }
      B(3.1, .42, 1.1, h.sofa, 0, d + .32, 0); B(3.1, .9, .34, h.sofa, 0, d + .68, -.5); B(.3, .68, 1.15, h.sofa, -1.55, d + .42, 0); B(.3, .68, 1.15, h.sofa, 1.55, d + .42, 0); })();
    s.B(1.7, .5, .6, '#8d6543', x0 - 1.25, d + .28, -z0 + .8, .05, 0, -.75); s.B(.8, .07, .55, '#8d6543', .25, d + .5, .55, .03).C(.05, .05, .45, '#6e4e33', .25, d + .25, .55).C(.09, .08, .18, '#ffffff', .1, d + .63, .5).C(.09, .08, .18, h.sofa, .42, d + .63, .62);
    s.B(1, .8, .06, '#ffffff', .75, d + 2.1, back, .03).B(.84, .64, .04, h.sofa, .75, d + 2.1, back + .03, .02).S(.16, '#ffe08a', .9, d + 2.2, back + .03, 1, 1, .2);
    s.C(.2, .15, .35, '#c9764f', -x0 + .42, d + .2, 1.5); for (var i = 0; i < 6; i++) s.S(.2, '#3f9a5c', -x0 + .42 + Math.cos(i) * .14, d + .62 + (i % 3) * .2, 1.5 + Math.sin(i) * .14, 1, 1.5, 1);
    /* upstairs: the bed is along the back wall with its head on the left */
    s.B(3, .34, 1.35, '#8a5f3c', -x0 + 1.75, u + .24, -.75, .06).B(.14, 1.15, 1.4, '#8a5f3c', -x0 + .25, u + .62, -.75, .06); s.B(2.85, .26, 1.24, '#ffffff', -x0 + 1.75, u + .46, -.75, .1); s.B(.55, .24, .95, '#eef3f8', -x0 + .62, u + .68, -.75, .11);
    s.C(.05, .05, .7, '#8d99a8', -x0 + .42, u + .35, -z0 + .55).C(.3, .3, .06, h.trim, -x0 + .42, u + .74, -z0 + .55).C(.07, .1, .3, h.cover, -x0 + .42, u + .92, -z0 + .55);
    /* desk and chair */
    s.B(1.7, .09, .8, '#b98552', x0 - 1.25, u + .98, -z0 + .62, .03); [-.75, .75].forEach(function (x) { s.B(.09, .95, .7, '#a3713f', x0 - 1.25 + x, u + .5, -z0 + .62, .02); });
    s.B(.75, 1.5, .05, '#ffffff', 1.05, u + 1.9, back, .02);
    var px = -.55, py = u + 1.95;
    if (id === 'sam') { s.B(.63, 1.38, .03, '#2f8f4e', 1.05, u + 1.9, back + .03, .01).S(.17, '#ffffff', 1.05, u + 1.65, back + .04, 1, 1, .25).B(.4, .3, .03, '#ffc21a', 1.05, u + 2.25, back + .05, .02); s.B(1.1, .05, .2, '#8a5f3c', px, py - .15, back + .08, .02).C(.1, .07, .3, '#f2c542', px - .3, py + .05, back + .1).C(.1, .07, .22, '#f2c542', px + .1, py, back + .1); s.S(.24, '#ffffff', x0 - .6, u + .25, .9).S(.09, '#1b2333', x0 - .6, u + .36, 1.1); s.B(.5, .36, .05, '#ffffff', x0 - 1.4, u + 1.05, -z0 + .6, .01, -1.5); s.C(.05, .05, .22, '#f4523b', x0 - .75, u + 1.13, -z0 + .7); }
    if (id === 'reece') { s.B(.63, 1.38, .03, '#f4523b', 1.05, u + 1.9, back + .03, .01).B(.2, .8, .03, '#ffffff', 1.05, u + 1.9, back + .05, .02, 0, 0, .3); s.B(.9, .6, .05, '#1b2333', px, py, back + .02, .03); s.B(.95, .6, .08, '#151b27', x0 - 1.25, u + 1.42, -z0 + .5, .03).B(.3, .1, .2, '#151b27', x0 - 1.25, u + 1.06, -z0 + .5, .03); s.B(.55, .18, .8, '#f2b632', x0 - .8, u + .12, 1, .08, 0, .4); }
    if (id === 'toby') { s.B(.63, 1.38, .03, '#2f6bff', 1.05, u + 1.9, back + .03, .01).C(.2, .2, .03, '#ffc21a', 1.05, u + 2.1, back + .06, Math.PI / 2); s.B(1.25, .8, .1, '#151b27', px + .1, py, back + .05, .04); s.S(.68, '#f4523b', .9, u + .26, .35, 1.1, .62, 1.1); s.C(.28, .24, .5, '#57a98b', x0 - 1.6, u + 1.25, -z0 + .55); for (var j = 0; j < 5; j++) s.S(.17, '#3f9a5c', x0 - 1.6 + Math.cos(j * 1.3) * .17, u + 1.62 + (j % 2) * .16, -z0 + .55, 1, 1.5, 1); }
    if (id === 'maya') { s.B(.63, 1.38, .03, '#ffe08a', 1.05, u + 1.9, back + .03, .01).S(.2, '#ff7f6b', 1.05, u + 2.05, back + .04, 1, 1, .2).B(.45, .3, .03, '#4cc0ff', 1.05, u + 1.45, back + .04, .02); for (var q = 0; q < 9; q++) s.S(.06, ['#ffd75e', '#ff9fc0', '#8fe0c0'][q % 3], -1.35 + q * .22, u + 2.5 - Math.sin(q / 8 * Math.PI) * .28, back + .05); s.B(.55, .04, .42, '#ffffff', x0 - 1.3, u + 1.04, -z0 + .72, .01, 0, .12); ['#f4523b', '#2f6bff', '#14b87c', '#ffc21a'].forEach(function (c, n) { s.C(.03, .03, .3, c, x0 - .78 + n * .07, u + 1.18, -z0 + .55, .1, 0, (n - 1.5) * .15); }); s.S(.26, '#e8964a', x0 - .7, u + .24, .95, 1.25, .8, 1).S(.17, '#e8964a', x0 - .98, u + .42, 1.02).C(0, .06, .12, '#e8964a', x0 - 1.06, u + .6, 1.02).C(0, .06, .12, '#e8964a', x0 - .9, u + .6, 1.02); }
  }
  window.EV = { pile: pile, glow: glow, person: person, inBed: inBed, house: house, head: head, LOOK: LOOK, HOUSE: HOUSE, VC: VC, W: W, D: D, H: H };
})();
