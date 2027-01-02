/* Passes work between the iPads and Mr White's laptop. Supabase only hands messages on, and it can't read them, because they're locked with a key that's in the QR code and nowhere else.
   These are public channels, which Supabase never stores. Each iPad listens to its own channel, so a class of 30 doesn't send 30 copies of everything. */
(function () {
  'use strict';
  var HOST = 'jpbehlvbrbalrrvmxsnn.supabase.co', KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpwYmVobHZicmJhbHJydm14c25uIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE0ODUxNjAsImV4cCI6MjA5NzA2MTE2MH0.g5feQT5m9sQcKMK_R98nHxIpwMc5w27PdvCkx8PzvMg';
  var S = window.crypto && crypto.subtle, enc = new TextEncoder(), dec = new TextDecoder();
  function b64(b) { var s = '', i; b = new Uint8Array(b); for (i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(s); }
  function un64(t) { var s = atob(t), b = new Uint8Array(s.length), i; for (i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
  function hex(b) { return [].map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function rand(n) { var b = crypto.getRandomValues(new Uint8Array(n)); return b64(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''); }
  /* the secret makes two things: the name of the channel, and the key that locks what's sent on it */
  function pass(secret) {
    return Promise.all([S.digest('SHA-256', enc.encode('room ' + secret)), S.digest('SHA-256', enc.encode('lock ' + secret))]).then(function (d) { var room = 'hb-' + hex(d[0]).slice(0, 28); return S.importKey('raw', d[1], 'AES-GCM', false, ['encrypt', 'decrypt']).then(function (k) { return { k: k, inbox: room + '-in', all: room + '-all', dev: function (id) { return room + '-' + id; } }; }); });
  }
  function seal(p, o) { var iv = crypto.getRandomValues(new Uint8Array(12)); return S.encrypt({ name: 'AES-GCM', iv: iv }, p.k, enc.encode(JSON.stringify(o))).then(function (c) { return b64(iv) + '.' + b64(c); }); }
  function open(p, t) { var q = String(t).split('.'); return S.decrypt({ name: 'AES-GCM', iv: un64(q[0]) }, p.k, un64(q[1])).then(function (b) { return JSON.parse(dec.decode(b)); }); }
  function post(p, topic, o) {
    return seal(p, o).then(function (x) {
      var ctl = window.AbortController ? new AbortController() : null, t = ctl ? setTimeout(function () { ctl.abort(); }, 9000) : 0;
      return fetch('https://' + HOST + '/realtime/v1/api/broadcast', { method: 'POST', cache: 'no-store', signal: ctl ? ctl.signal : undefined, headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY }, body: JSON.stringify({ messages: [{ topic: topic, event: 'm', payload: { x: x } }] }) }).then(function (r) { clearTimeout(t); if (!r.ok) throw new Error('send ' + r.status); }, function (e) { clearTimeout(t); throw e; });
    });
  }
  /* a clock that keeps going when the page is behind another tab. Ordinary timers slow right down there, and the connection would drop */
  function clock(ms, f) {
    try { var w = new Worker(URL.createObjectURL(new Blob(['setInterval(function(){postMessage(0)},' + ms + ')'], { type: 'text/javascript' }))); w.onmessage = f; return function () { w.terminate(); }; } catch (e) { var t = setInterval(f, ms); return function () { clearInterval(t); }; }
  }
  /* rooms is a list of [pass, topic]. got(pass, message) is called for each message that opens, and state(true) when every room is joined */
  function listen(rooms, got, state) {
    var ws = null, ref = 1, joined = {}, last = 0, shut = false, slow = 800, on = false, due = 0;
    function set(v) { if (v !== on) { on = v; state(v); } }
    function send(topic, event, payload, jr) { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ topic: topic, event: event, payload: payload, ref: String(ref++), join_ref: jr })); }
    function connect() {
      if (shut) return; due = 0; joined = {}; var me; try { me = ws = new WebSocket('wss://' + HOST + '/realtime/v1/websocket?apikey=' + KEY + '&vsn=1.0.0'); } catch (e) { later(); return; } last = Date.now();
      me.onopen = function () { rooms.forEach(function (r, i) { send('realtime:' + r[1], 'phx_join', { config: { broadcast: { ack: false, self: false }, presence: { enabled: false }, private: false } }, 'j' + i); }); };
      me.onmessage = function (e) {
        if (me !== ws) return; last = Date.now(); var m; try { m = JSON.parse(e.data); } catch (x) { return; }
        var r = rooms.filter(function (q) { return m.topic === 'realtime:' + q[1]; })[0];
        if (m.event === 'phx_reply' && r && !joined[r[1]]) { if (m.payload && m.payload.status === 'ok') { joined[r[1]] = 1; if (Object.keys(joined).length === rooms.length) { slow = 800; set(true); } } else { try { me.close(); } catch (x) {} } return; }
        if ((m.event === 'phx_error' || m.event === 'phx_close') && r) { try { me.close(); } catch (x) {} return; }
        if (m.event === 'broadcast' && r && m.payload && m.payload.payload && m.payload.payload.x) open(r[0], m.payload.payload.x).then(function (o) { got(r[0], o); }, function () {});
      };
      me.onclose = me.onerror = function () { if (me === ws) { ws = null; later(); } };
    }
    function later() { set(false); if (shut || due) return; due = Date.now() + slow + Math.random() * 600; slow = Math.min(slow * 1.8, 15000); }
    function tick() { var n = Date.now(); if (shut) return; if (!ws) { if (due && n >= due) connect(); return; } if (n - last > 40000) { var o = ws; ws = null; try { o.close(); } catch (e) {} later(); return; } if (n - beat > 15000) { beat = n; send('phoenix', 'heartbeat', {}); } }
    var beat = 0, stop = clock(1000, tick); function wake() { if (!document.hidden && !ws) { due = 1; slow = 800; } } document.addEventListener('visibilitychange', wake); addEventListener('online', wake); connect();
    return { close: function () { shut = true; stop(); document.removeEventListener('visibilitychange', wake); removeEventListener('online', wake); if (ws) try { ws.close(); } catch (e) {} ws = null; } };
  }
  window.SAVENET = { able: !!S && !!window.WebSocket, rand: rand, pass: pass, post: post, listen: listen, clock: clock };
})();
