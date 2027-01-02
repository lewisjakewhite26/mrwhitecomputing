/* One evening: the street, going into a house, and the inside of somebody's head. evening-people.js builds the pieces and evening.js runs the page. */
(function () {
  'use strict';
  var T = window.THREE, E = window.EV, cv = document.getElementById('cv'), gl;
  try { gl = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: /[?&]shoot/.test(location.search), alpha: true }); } catch (e) { document.body.classList.add('no3d'); return; }
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.shadowMap.autoUpdate = false; gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 1;
  var ENV = new T.PMREMGenerator(gl).fromScene(new T.RoomEnvironment(), .04).texture;
  var scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .5, 400), W = 1, H = 1, IDS = ['reece', 'sam', 'toby', 'maya'];
  scene.environment = ENV; scene.environmentIntensity = .2; scene.background = new T.Color('#2a3566'); scene.fog = new T.Fog('#2a3566', 70, 150);
  var hemi = new T.HemisphereLight('#a9b9ff', '#4a4a6a', 1.1), moon = new T.DirectionalLight('#c3d0ff', 1.5); moon.position.set(-18, 30, 34); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -28, right: 28, top: 22, bottom: -14, near: 1, far: 100 }); moon.shadow.bias = -.0006; moon.shadow.normalBias = .05; scene.add(hemi, moon);
  /* three lights for whichever house you're in: the bedroom lamp, downstairs, and the phone */
  var lUp = new T.PointLight('#ffd9a0', 0, 9, 1.6), lDown = new T.PointLight('#ffe0b0', 0, 10, 1.5), lPhone = new T.PointLight('#9fd4ff', 0, 4, 1.8), lTv = new T.PointLight('#7fb6ff', 0, 7, 1.7); scene.add(lUp, lDown, lPhone, lTv);

  /* ---------- the street ---------- */
  (function () {
    var s = E.pile(); s.B(120, .4, 60, '#4f8a5b', 0, -.2, -16, .05); s.B(120, .24, 4, '#a9b3c1', 0, 0, 6.2, .05); s.B(120, .3, 9, '#434b5c', 0, -.13, 12.6, .05); s.B(120, .24, 14, '#a9b3c1', 0, 0, 24, .05);
    for (var i = -9; i < 10; i++) s.B(2.6, .04, .22, '#e7ecf2', i * 6, .04, 12.6, .02);
    for (i = -14; i < 15; i++) s.B(.05, .04, 4, '#8d98a8', i * 4, .12, 6.2, .01);
    [-19.3, -9.5, 0, 9.5, 19.3].forEach(function (x, n) { s.B(.22, 1, 9, '#f0f3f7', x, .5, 0, .05); if (n && n < 4) { s.C(.17, .24, 1.6, '#7b5336', x, .8, -5.6); s.S(1.5, n % 2 ? '#2f7d57' : '#3b8f5c', x, 3.1, -5.6, 1, 1.15, 1).S(1, '#3f9a63', x + .8, 2.5, -5.2); } });
    for (i = 0; i < 9; i++) { var tx = -32 + i * 8; s.C(.25, .35, 3, '#6d4b33', tx, 1.5, -17); s.S(2.3, i % 2 ? '#2b6b52' : '#2f7558', tx, 4.6, -17, 1, 1.25, 1); }
    function car(x, z, c) { s.B(4, .9, 1.9, c, x, .85, z, .3).B(2.3, .8, 1.65, c, x - .1, 1.55, z, .3).B(2.1, .5, 1.7, '#22304a', x - .1, 1.6, z, .1); [[-1.2, .85], [1.2, .85], [-1.2, -.85], [1.2, -.85]].forEach(function (w) { s.C(.42, .42, .3, '#1a202c', x + w[0], .45, z + w[1], Math.PI / 2); }); s.B(.08, .22, .4, '#fff2c4', x + 2, .9, z + .6, .03).B(.08, .22, .4, '#fff2c4', x + 2, .9, z - .6, .03); }
    car(-23.5, 10.4, '#4cc0ff'); car(23.5, 10.4, '#ffc21a');
    [-19.8, 19.8].forEach(function (x) { s.C(.1, .14, 6, '#39455c', x, 3, 7.4); s.B(.14, .14, 1.3, '#39455c', x, 5.95, 8, .05); });
    scene.add(s.mesh());
    [-19.8, 19.8].forEach(function (x) { var b = new T.Mesh(new T.SphereGeometry(.3, 18, 12), E.glow('#fff0c0')); b.position.set(x, 5.8, 8.5); scene.add(b); });
    var m = new T.Mesh(new T.CircleGeometry(3.2, 48), new T.MeshBasicMaterial({ color: '#fdf6dc', fog: false })); m.position.set(28, 27, -70); scene.add(m);
    var st = new T.BufferGeometry(), a = new Float32Array(420 * 3), r = 9; function rnd() { r = r * 16807 % 2147483647; return r / 2147483647; } for (i = 0; i < 420; i++) { a[i * 3] = (rnd() - .5) * 190; a[i * 3 + 1] = 9 + rnd() * 60; a[i * 3 + 2] = -85 - rnd() * 20; } st.setAttribute('position', new T.BufferAttribute(a, 3)); var sp = new T.Points(st, new T.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: .8 })); scene.add(sp);
  })();

  var HS = {}, PICK = [], hid = new T.MeshBasicMaterial();
  IDS.forEach(function (id, n) {
    var h = E.house(id), x = -14.1 + n * 9.4; h.position.set(x, 0, Math.abs(x) * .07); h.rotation.y = -x * .012; scene.add(h); HS[id] = h; h.people = new T.Group(); h.add(h.people); h.open = 0; h.want = 0;
    var b = new T.Mesh(new T.RoundedBoxGeometry(7.6, 9, 5.2, 1, .1), hid); b.position.y = 4.4; b.visible = false; b.userData = { kind: 'house', id: id }; h.add(b); PICK.push(b); h.spots = {};
  });

  /* ---------- who's where, at each time ---------- */
  function seat(h, p, x) { var r = .62; p.position.set(h.sofaAt.x + x * Math.cos(r) + .1 * Math.sin(r), h.fd, h.sofaAt.z - x * Math.sin(r) + .1 * Math.cos(r)); p.rotation.y = r; h.people.add(p); return p; }
  function onBed(h, p) { p.position.set(h.bed.x - .35, h.fu, h.bed.z + .05); p.rotation.y = Math.PI / 2 - .12; h.people.add(p); return p; }
  function stool(h, x, z, c) { var s = E.pile(); s.C(.36, .36, .14, c, x, h.fu + .52, z).C(.07, .07, .5, '#8d99a8', x, h.fu + .26, z).C(.3, .34, .07, '#8d99a8', x, h.fu + .04, z); h.people.add(s.mesh()); }
  function at(h, p, x, z, ry, up) { p.position.set(x, up ? h.fu : h.fd, z); p.rotation.y = ry; h.people.add(p); return p; }
  function dress(id, i, ev) {
    var h = HS[id], c, dark = false, st, sofa = { seat: .46 }, bd = .52; h.people.children.slice().forEach(function (o) { h.people.remove(o); o.traverse(function (m) { if (m.geometry) m.geometry.dispose(); }); });
    function bed(pose, mood) { return onBed(h, E.person(id, pose, mood, { seat: bd, hold: 'phone', turn: -.55 })); }
    function sleep(mood, phone) { dark = true; c = E.inBed(id, mood, { cover: h.hue.cover, phone: phone }); c.position.set(h.bed.x - .55, h.bed.y - .2, h.bed.z); h.people.add(c); return c; }
    function fam(list) { var n = list.length, w = n > 3 ? .74 : .92; list.forEach(function (f, k) { seat(h, f, (k - (n - 1) / 2) * w); }); }
    var moods = { asleep: 1 };
    if (id === 'sam') {
      st = ev.sam(i); var late = i > 2, mam = E.person('sammam', 'sofa', i ? 'flat' : 'happy', sofa), dad = E.person('samdad', 'sofa', i ? 'happy' : 'laugh', sofa), sis = E.person('samsis', 'sofa', 'happy', { seat: .62 });
      if ((i === 0 || st === 'fine') && i < 4) { c = E.person('sam', 'sofa', i ? 'happy' : 'laugh', sofa); fam([dad, c, sis, mam]); }
      else {
        if (st === 'mam') { fam(late ? [dad] : [sis, dad]); mam = E.person('sammam', 'sofa', 'happy', { seat: .42, hug: -1, turn: .3 }); mam.position.set(h.bed.x + 1.05, h.fu, h.bed.z + .5); mam.rotation.y = .1; h.people.add(mam); c = E.person('sam', 'sofa', i === 4 ? 'flat' : 'flat', { seat: bd, turn: .25 }); c.position.set(h.bed.x + .1, h.fu, h.bed.z + .45); c.rotation.y = .25; h.people.add(c); h.mamUp = mam; }
        else { fam(late ? [dad, mam] : [dad, sis, mam]); if (st === 'fine') c = sleep('asleep'); else if (st === 'ok') c = i === 4 ? sleep('flat') : bed('bed', 'flat'); else if (i === 1) c = bed('bed', 'worried'); else if (i < 4) c = bed('hunch', st === 'sad' ? 'worried' : 'sad'); else c = sleep(st === 'sad' ? 'worried' : 'sad', true); }
      }
    }
    if (id === 'reece') { fam([E.person('reecemam', 'sofa', i > 2 ? 'happy' : 'flat', { seat: .46, hold: i < 3 ? 'laptop' : '', turn: 0 })]); var told = ev.change && i >= ev.change.at && ['sorry', 'stop', 'dad'].indexOf(ev.change.act) > -1; if (i === 0) { stool(h, 1.55, .2, h.hue.cover); c = at(h, E.person('reece', 'desk', 'flat', { seat: .5, hold: 'phone', turn: .2 }), 1.55, .2, -.35, 1); } else if (i === 4) c = sleep('asleep'); else if (told) c = bed('hunch', 'worried'); else c = bed(i === 3 ? 'hunch' : 'bed', ev.calm(i) ? 'happy' : 'laugh'); }
    if (id === 'toby') { fam([E.person('tobygran', 'sofa', i === 4 ? 'asleep' : 'happy', { seat: .46 })]); if (i < 3) c = at(h, E.person('toby', 'sofa', i === 1 && !ev.calm(i) ? 'laugh' : 'happy', { seat: .42, hold: i === 1 ? 'phone' : 'pad' }), .9, .5, -.2, 1); else if (i === 3) c = bed('bed', ev.calm(i) || (ev.change && ev.change.act === 'stop') ? 'happy' : 'worried'); else c = sleep(ev.change && /never|stop|sorry/.test(ev.change.act) ? 'asleep' : 'worried'); }
    if (id === 'maya') { var good = ev.change && i >= ev.change.at && /never|stop|sorry|dad/.test(ev.change.act); fam([E.person('mayadad', 'sofa', 'happy', { seat: .46 })]); if (i < 2 || (good && i < 3)) { stool(h, 1.6, .15, h.hue.cover); c = at(h, E.person('maya', 'desk', i === 0 || good ? 'happy' : 'worried', { seat: .5, hold: i === 0 ? '' : 'phone', turn: .15 }), 1.6, .15, -.3, 1); } else if (i === 4) c = sleep(good ? 'asleep' : 'sad'); else c = bed(i === 3 ? 'hunch' : 'bed', good ? 'happy' : i === 3 ? 'sad' : 'worried'); }
    h.kid = c; h.dark = dark; h.glass.up.color.set(dark ? '#33406b' : '#ffd98a'); h.bulb.material.color.set(dark ? '#59627f' : '#ffe6b0');
    h.hasPhone = !!c.phone; h.shade.visible = dark; if (dark) h.dim(!!c.phone); h.updateMatrixWorld(true);
    /* where the buttons go, and something easy to press around each */
    var hd = new T.Vector3(0, .45, 0); c.head.localToWorld(hd); h.spots.head = hd;
    var ph = new T.Vector3(); if (c.phone) c.phone.getWorldPosition(ph); else { ph.set(.35, h.fd + .62, .62); h.localToWorld(ph); } h.spots.phone = ph;
    var fm = new T.Vector3(h.sofaAt.x + .3, h.fd + 2.5, h.sofaAt.z); h.localToWorld(fm); h.spots.home = fm;
    if (!c.phone) { var t = E.pile(); t.B(.28, .04, .48, '#141c2b', .35, h.fd + .57, .62, .02, 0, .3); var mm = t.mesh(); if (id === 'sam') h.people.add(mm); else { mm.geometry.dispose(); var bt = E.pile(); bt.B(.28, .04, .48, '#141c2b', -3.5 + .42, h.fu + .8, -2.3 + .8, .02); h.people.add(bt.mesh()); ph.set(-3.08, h.fu + .85, -1.5); h.localToWorld(ph); } }
  }

  /* ---------- inside somebody's head ---------- */
  var mind = new T.Scene(), mcam = new T.PerspectiveCamera(30, 1, .1, 200), sky = new T.Color(), skyTo = new T.Color(), SKY = ['#7cc9f5', '#93b9dd', '#6f86a8', '#46587c', '#242c49'], mkid = null, clouds = [], drops, bolts, sunny, isle;
  mind.environment = ENV; mind.environmentIntensity = .45; mind.background = sky; var mh = new T.HemisphereLight('#ffffff', '#8aa0c0', 1.5), ms = new T.DirectionalLight('#fff3dd', 2); ms.position.set(-6, 12, 9); mind.add(mh, ms);
  (function () {
    var s = E.pile(); s.C(3.1, 2.7, .5, '#57b36a', 0, -.25, 0, 0, 0, 0, 48).C(2.75, 1.7, 1.3, '#9a7350', 0, -1.1, 0, 0, 0, 0, 40).C(1.7, .5, 1.3, '#86623f', 0, -2.3, 0, 0, 0, 0, 32); s.S(.32, '#8fd18f', -2.2, .1, .9).S(.24, '#8fd18f', 2.3, .05, .5).S(.3, '#a9b3c1', 1.9, .08, -1.2); isle = s.mesh(false); mind.add(isle);
    var su = E.pile(); su.S(1.05, '#ffd23f', 0, 0, 0); sunny = su.mesh(false); sunny.material = E.glow('#ffd84d'); sunny.position.set(-6.4, 6.3, -7); mind.add(sunny);
    var spots = [[4.8, 6, -5, 1.15], [-4.6, 5.6, -4, 1], [0, 6.5, -5, 1.35], [-2.6, 5.9, -2, 1.1], [2.5, 5.7, -2.4, 1.05], [-6.6, 4.6, -5, 1.1], [6.8, 4.8, -5, 1.1]];
    spots.forEach(function (p, n) { var c = E.pile(); c.S(.8, '#ffffff', 0, 0, 0, 1.2, .9, 1).S(.62, '#ffffff', -.9, -.12, 0).S(.66, '#ffffff', .95, -.1, 0).S(.55, '#ffffff', .35, .42, 0).S(.5, '#ffffff', -.42, .38, 0); var m = c.mesh(false); m.material = new T.MeshStandardMaterial({ color: '#ffffff', roughness: .9 }); m.position.set(p[0], p[1], p[2]); m.userData = { x: p[0], s: p[3], n: n, k: 0 }; m.scale.setScalar(.001); clouds.push(m); mind.add(m); });
    drops = new T.InstancedMesh(new T.CapsuleGeometry(.022, .34, 3, 6), new T.MeshBasicMaterial({ color: '#a9d2ff', transparent: true, opacity: .75 }), 260); drops.pos = []; for (var i = 0; i < 260; i++) drops.pos.push([(Math.random() - .5) * 15, Math.random() * 8 - 1.5, (Math.random() - .5) * 7 - 1, .11 + Math.random() * .06]); drops.frustumCulled = false; mind.add(drops);
    var b = E.pile(), sh = new T.Shape(); [[.2, 1.1], [-.45, -.1], [0, -.1], [-.25, -1.1], [.5, .2], [.05, .2], [.55, 1.1]].forEach(function (q, k) { k ? sh.lineTo(q[0], q[1]) : sh.moveTo(q[0], q[1]); }); var bg = new T.ExtrudeGeometry(sh, { depth: .15, bevelEnabled: true, bevelSize: .05, bevelThickness: .05 }); b.G(bg, '#ffd23f', -2.7, 3.5, -3.5, 0, 0, .1).G(bg.clone(), '#ffd23f', 4.9, 4.2, -4, 0, 0, -.1); bolts = b.mesh(false); bolts.material = E.glow('#ffe066'); mind.add(bolts);
  })();
  var wx = 0; var CC = ['#ffffff', '#f1f5fa', '#b9c6d6', '#8494ab', '#5a6682'].map(function (c) { return new T.Color(c); }), MOOD = ['happy', 'flat', 'worried', 'sad', 'sad'];
  function think(who, weather, asleep, now) { if (mkid) { mind.remove(mkid); mkid.traverse(function (m) { if (m.geometry) m.geometry.dispose(); }); } wx = weather; mkid = weather > 2 ? E.person(who, 'hunch', MOOD[weather], { seat: 0, nod: weather > 3 ? .5 : .25 }) : E.person(who, 'stand', asleep ? 'asleep' : MOOD[weather], {}); mkid.scale.setScalar(1.35); if (weather > 2) mkid.position.set(0, -.05, -.2); mind.add(mkid); skyTo.set(asleep ? '#2b3566' : SKY[weather]); if (now) sky.copy(skyTo); bolts.visible = weather > 3; drops.visible = weather > 2; sunny.visible = weather < 2 && !asleep; mh.intensity = [1.6, 1.5, 1.3, 1.1, .95][weather]; ms.intensity = [2.2, 1.8, 1.1, .8, .6][weather]; }

  /* ---------- camera ---------- */
  var mode = 'street', home = null, from = null, to = null, k = 1, dur = 1, done = null, look = new T.Vector3(), pos = new T.Vector3(), SMOOTH = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  function still() { return document.documentElement.classList.contains('rm') || matchMedia('(prefers-reduced-motion:reduce)').matches; }
  function shot(v) {
    var a = W / H, t = Math.tan(cam.fov * Math.PI / 360);
    if (v === 'street') { var d = Math.max(38.5 / 2 / (t * a), 15 / 2 / t) + 3; return { p: new T.Vector3(0, 8 + d * .05, d + 1), l: new T.Vector3(0, 5.1 - Math.min(0, a - 1.78) * 2, 0) }; }
    var h = HS[v.id], p, l;
    if (v.close) { l = h.spots[v.close].clone(); var n = new T.Vector3(0, 0, 1).applyQuaternion(h.quaternion); p = l.clone().addScaledVector(n, 2.1); p.y += .25; return { p: p, l: l }; }
    var dd = Math.max(8.3 / 2 / t, 9.6 / 2 / (t * a)); l = new T.Vector3(0, 3.5, 0); p = new T.Vector3(0, 4.7, dd + 2.3); h.localToWorld(l); h.localToWorld(p); return { p: p, l: l };
  }
  function fly(v, secs, cb) { from = { p: pos.clone(), l: look.clone() }; to = shot(v); k = 0; dur = still() ? .01 : secs; done = cb || null; }
  function set(v) { var s = shot(v); pos.copy(s.p); look.copy(s.l); k = 1; }
  function size() { W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight; gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, W > 1700 ? 1.25 : 1.75)); gl.setSize(W, H, false); cam.aspect = mcam.aspect = W / H; cam.updateProjectionMatrix(); mcam.updateProjectionMatrix(); if (mode !== 'mind') set(home ? { id: home } : 'street'); }
  addEventListener('resize', size);

  var HEMI = [1.1, 1, .8, .62, .42], MOON = [1.5, 1.3, 1, .8, .55], SKYT = ['#5b5a94', '#434a86', '#2a3468', '#1f2853', '#161e42'].map(function (c) { return new T.Color(c); }), now = 0, want = SKYT[0].clone(), ev = null;
  function time(i, e) { now = i; ev = e; want = SKYT[i]; IDS.forEach(function (id) { dress(id, i, e); }); IDS.forEach(function (id) { HS[id].glass.down.color.set('#ffd98a'); }); gl.shadowMap.needsUpdate = true; lit(); }
  function lit() { var h = home && HS[home]; if (!h) { lUp.intensity = lDown.intensity = lPhone.intensity = lTv.intensity = 0; return; } var v = new T.Vector3(); h.localToWorld(lUp.position.copy(v.set(-1.4, h.fu + 2.3, .6))); h.localToWorld(lDown.position.copy(v.set(-.2, h.fd + 2.5, .9))); h.localToWorld(lTv.position.copy(v.set(1.3, h.fd + 1.5, -.5))); lPhone.position.copy(h.spots.phone); lPhone.position.y += .1; var n = new T.Vector3(0, 0, .35).applyQuaternion(h.quaternion); lPhone.position.add(n); }

  /* ---------- every frame ---------- */
  var last = performance.now(), clock = 0, tmp = new T.Matrix4(), q0 = new T.Quaternion(), one = new T.Vector3(1, 1, 1), v3 = new T.Vector3(), onFrame = null, buzz = 0, rest = false;
  function frame(t) {
    requestAnimationFrame(frame); if (document.hidden || rest) { last = t; return; } step(Math.min(.05, (t - last) / 1000)); last = t;
  }
  function step(dt) {
    clock += dt;
    if (mode === 'mind') {
      sky.lerp(skyTo, Math.min(1, dt * 3)); var a = W / H, narrow = a < 1.1; mcam.position.set(0, 3.1, narrow ? 24 : 16.5); mcam.lookAt(0, narrow ? 2.4 : 1.75, 0); var amt = [1, 3, 5, 7, 7][wx];
      clouds.forEach(function (c) { var u = c.userData, goal = u.n < amt ? u.s * (wx > 2 ? 1.25 : 1) : 0; u.k += (goal - u.k) * Math.min(1, dt * 3); c.scale.setScalar(Math.max(.001, u.k)); c.position.x = u.x + Math.sin(clock * .25 + u.n * 1.7) * .35; c.material.color.lerp(CC[wx], Math.min(1, dt * 3)); });
      if (drops.visible) { drops.pos.forEach(function (p, i) { p[1] -= p[3] * dt * 60 * (wx > 3 ? 1.35 : 1); if (p[1] < -2) p[1] = 6.4; tmp.compose(v3.set(p[0], p[1], p[2]), q0, one); drops.setMatrixAt(i, tmp); }); drops.instanceMatrix.needsUpdate = true; }
      if (mkid && !still()) mkid.rotation.y = Math.sin(clock * .6) * .07; gl.render(mind, mcam); if (onFrame) onFrame(); return;
    }
    if (k < 1) { k = Math.min(1, k + dt / dur); var e = SMOOTH(k); pos.lerpVectors(from.p, to.p, e); look.lerpVectors(from.l, to.l, e); if (k === 1 && done) { var d = done; done = null; d(); } }
    hemi.intensity += (HEMI[now] - hemi.intensity) * Math.min(1, dt * 2); moon.intensity += (MOON[now] - moon.intensity) * Math.min(1, dt * 2); scene.environmentIntensity = hemi.intensity * .18; cam.position.copy(pos); cam.lookAt(look); scene.background.lerp(want, Math.min(1, dt * 2)); scene.fog.color.copy(scene.background);
    IDS.forEach(function (id) { var h = HS[id], g = id === home ? 1 : 0; if (h.open !== g) { h.open += Math.sign(g - h.open) * dt * (still() ? 99 : 1.25); h.open = Math.max(0, Math.min(1, h.open)); var o = SMOOTH(h.open) * 2.15; h.doors.forEach(function (p) { p.rotation.y = p.side * o; }); gl.shadowMap.needsUpdate = true; } });
    if (home) { var h = HS[home], on = SMOOTH(h.open); h.shade.material.opacity = on; lUp.intensity = on * (h.dark ? .8 : 13); lUp.color.set(h.dark ? '#7f95d8' : '#ffd9a0'); lDown.intensity = on * 11; lPhone.intensity = on * (h.hasPhone ? (h.dark ? 7 : 2) : 0); var f = .75 + .25 * Math.sin(clock * 3.1) * Math.sin(clock * 1.7); lTv.intensity = on * 5 * f; h.tv.material.color.setHSL(.57 + .05 * Math.sin(clock * .9), .75, .58 + .1 * f);
      if (buzz > 0 && h.kid.phone) { buzz -= dt; h.kid.phone.rotation.z = Math.sin(clock * 70) * .07 * Math.min(1, buzz * 4); } }
    gl.render(scene, cam); if (onFrame) onFrame();
  }
  function screen(v) { v3.copy(v).project(cam); return { x: (v3.x * .5 + .5) * W, y: (-v3.y * .5 + .5) * H }; }
  var ray = new T.Raycaster(), pt = new T.Vector2();
  function pick(x, y) { var r = cv.getBoundingClientRect(); pt.set((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1); ray.setFromCamera(pt, cam); if (!home) { var i = ray.intersectObjects(PICK, false)[0]; return i ? i.object.userData : null; } var h = HS[home], s = h.spots, hit = null, m = 1e9; [['head', .62], ['phone', .42]].forEach(function (a) { var d = ray.ray.distanceToPoint(s[a[0]]); if (d < a[1] && d / a[1] < m) { m = d / a[1]; hit = { kind: a[0], id: home }; } }); if (!hit) { var c = s.home.clone(); c.y -= 1.2; if (ray.ray.distanceToPoint(c) < 1.35) hit = { kind: 'home', id: home }; } if (!hit && !ray.intersectObject(PICK[IDS.indexOf(home)], false).length) hit = { kind: 'out' }; return hit; }

  /* pictures for the page and the sheet: shoot('sam') is a head, shoot('photo') is the photo Reece made */
  function shoot(what, n, bg) {
    var s = new T.Scene(), c = new T.PerspectiveCamera(22, 1, .1, 50), g; s.environment = ENV; s.environmentIntensity = .55; var l = new T.DirectionalLight('#fff3e2', 2.2); l.position.set(-4, 7, 8); s.add(l, new T.HemisphereLight('#ffffff', '#c8d4e4', 1)); if (bg) s.background = new T.Color(bg);
    if (what === 'photo') { g = E.pile(); var sk = E.LOOK.sam.skin; g.B(1.5, .16, 1.1, '#ffffff', 0, .55, .25, .08).B(1.5, 1.9, .3, '#8fd0f5', 0, .95, -.55, .14); [-.62, .62].forEach(function (x) { g.R([x, .5, .3], [x * 1.35, -1.1, .55], .07, '#dfe7ef'); g.R([.24 * Math.sign(x), .1, .3], [.3 * Math.sign(x), -.38, .62], .19, '#b9a6f2'); g.S(.21, '#ffffff', .3 * Math.sign(x), -.48, .68, .9, .8, 1.3); g.R([.42 * Math.sign(x), 1.05, 0], [.72 * Math.sign(x), 1.32, .32], .15, '#b9a6f2'); g.S(.15, sk, .74 * Math.sign(x), 1.42, .36); }); g.B(1, 1.25, .74, '#b9a6f2', 0, .68, 0, .34).B(.74, .62, .1, '#ffe08a', 0, .98, .36, .12, -.08).S(.07, '#f4523b', -.14, 1.02, .42).S(.07, '#2f6bff', .14, .92, .42); var m = new T.Group(); m.add(g.mesh()); var h = E.head(E.LOOK.sam, 'sad'); h.position.set(0, 1.28, .05); h.scale.setScalar(1.32); m.add(h); var x = E.pile(); x.B(.34, .24, .1, '#7fd0ff', 0, 1.6, .64, .08).G(new T.TorusGeometry(.1, .025, 8, 24), '#ffffff', 0, 1.55, .72); [-1, 1].forEach(function (q) { x.S(.075, '#6fc4ff', .3 * q, 1.67, .58, 1, 1.5, .7).S(.06, '#6fc4ff', .34 * q, 1.48, .57, 1, 1.5, .7); }); m.add(x.mesh()); m.rotation.y = -.12; s.add(m); c.position.set(0, 1.35, 10.6); c.lookAt(0, .98, 0); }
    else { g = new T.Group(); g.add(E.head(E.LOOK[what], what === 'sam' ? 'flat' : 'happy')); g.rotation.y = -.3; s.add(g); c.position.set(0, .75, 4); c.lookAt(0, .5, 0); }
    gl.setPixelRatio(1); gl.setSize(n, n, false); gl.render(s, c); var u = cv.toDataURL('image/png'); size(); return u;
  }

  window.EVW = {
    size: size, start: function (e) { scene.background.copy(SKYT[0]); time(0, e); size(); set('street'); requestAnimationFrame(frame); },
    time: time, mode: function () { return mode; }, home: function () { return home; }, spots: function () { return home && HS[home].spots; }, hasPhone: function () { return home && HS[home].hasPhone; }, screen: screen, pick: pick, step: step, shoot: shoot,
    frame: function (f) { onFrame = f; }, rest: function (v) { rest = v; }, info: function () { return gl.info.render; }, buzz: function () { buzz = .5; }, busy: function () { return k < 1; },
    houseAt: function (id) { var v = new T.Vector3(0, 9.9, 0); HS[id].localToWorld(v); return screen(v); },
    street: function (cb) { mode = 'street'; home = null; lit(); fly('street', 1.5, cb); },
    enter: function (id, cb) { mode = 'street'; var was = home; home = id; lit(); fly({ id: id }, was ? 1.5 : 1.9, cb); },
    close: function (w, cb) { fly({ id: home, close: w }, 1, cb); }, back: function (cb) { mode = 'street'; fly({ id: home }, .9, cb); },
    think: function (who, weather, asleep) { think(who, weather, asleep, mode !== 'mind'); mode = 'mind'; }, jump: function () { k = 1; if (to) { pos.copy(to.p); look.copy(to.l); } IDS.forEach(function (i) { HS[i].open = i === home ? .999 : .001; }); if (done) { var d = done; done = null; d(); } }
  };
})();
