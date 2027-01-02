/* The five questions pupils answer before a new theme park opens, shared with Mr White's board so both show the same words.
   ok is the right option. why explains each wrong one and lines up with a. shows is the end point each question checks.
   Blocks are [colour, words], and they match the blocks in the lesson slides. */
(function () {
  'use strict';
  var URL = 'https://jpbehlvbrbalrrvmxsnn.supabase.co', KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpwYmVobHZicmJhbHJydm14c25uIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE0ODUxNjAsImV4cCI6MjA5NzA2MTE2MH0.g5feQT5m9sQcKMK_R98nHxIpwMc5w27PdvCkx8PzvMg';
  var FLAG = ['start', 'when green flag clicked'], MOVE = ['go', 'move 100 steps'], HELLO = ['talk', 'say Hello for 2 seconds'], TURN = ['go', 'turn right 90 degrees'];
  function rpc(name, args) {
    var ctl = window.AbortController ? new AbortController() : null, t = ctl ? setTimeout(function () { ctl.abort(); }, 8000) : 0;
    return fetch(URL + '/rest/v1/rpc/' + name, { method: 'POST', cache: 'no-store', signal: ctl ? ctl.signal : undefined, headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY }, body: JSON.stringify(args) })
      .then(function (r) { clearTimeout(t); if (!r.ok) throw new Error(r.status); return r.json(); }, function (e) { clearTimeout(t); throw e; });
  }
  var ROOM = 'K7PRK', LEFT = 'park:unsent', busy = false;

  /* Answers wait on the iPad until they've sent, so a child can start building if the Wi-Fi drops. Nothing waits longer than three hours, so one class's answers can't turn up in another's */
  function waiting() { try { return (JSON.parse(localStorage.getItem(LEFT)) || []).filter(function (q) { return Date.now() - q.at < 108e5; }); } catch (e) { return []; } }
  function hold(l) { try { localStorage.setItem(LEFT, JSON.stringify(l)); } catch (e) {} }
  function flush() {
    var l = waiting(); if (busy || !l.length) return Promise.resolve(!l.length); busy = true;
    return rpc('live_submit_answer', { p_code: ROOM, p_kind: 'text', p_content: l[0].c }).then(function (id) { if (!id) throw new Error('no room'); hold(waiting().filter(function (q) { return q.c !== l[0].c; })); busy = false; return flush(); }).catch(function () { busy = false; return false; });
  }
  window.PARKQUIZ = {
    room: ROOM, rpc: rpc, flush: flush, send: function (d) { hold(waiting().concat({ at: Date.now(), c: JSON.stringify(d) })); return flush(); },
    q: [
      { q: 'What will the rocket do when this block runs?', shows: 'Commands have an outcome', code: [[TURN]], ok: 0,
        a: ['Turn to face a new way', 'Move 90 steps to the right', 'Turn round 90 times', 'Wait for you to click it'],
        why: ['', 'Turning changes the way it faces, but it stays in the same place.', '90 degrees is how far it turns, and it only turns once.', 'The block runs as soon as the program gets to it.'] },
      { q: 'What has to happen for this program to start?', shows: 'A program has a start', code: [[FLAG, MOVE, HELLO]], ok: 0,
        a: ['Somebody clicks the green flag', 'Somebody clicks the rocket', 'The rocket moves 100 steps', 'Nothing, because it starts on its own'],
        why: ['', 'Read the top block again. It says what has to be clicked.', 'That only happens after the program has started.', 'The top block is waiting for something to happen.'] },
      { q: 'What does the rocket do straight after it moves?', shows: 'Commands run in order', code: [[FLAG, ['talk', 'say Ready for 2 seconds'], MOVE, TURN, HELLO]], ok: 0,
        a: ['It turns right', 'It says Hello', 'It says Ready', 'It stops'],
        why: ['', 'It does say Hello, but another block runs first.', 'The block that says Ready is above the move block, so it has already run.', 'There are still more blocks under the move block.'] },
      { q: 'These two programs use the same blocks. What’s different when they run?', shows: 'Changing the order changes the outcome', code: [[FLAG, MOVE, HELLO], [FLAG, HELLO, MOVE]], ok: 0,
        a: ['One rocket moves first, and the other speaks first', 'One rocket moves further than the other', 'Only one of the rockets speaks', 'Nothing, because the blocks are the same'],
        why: ['', 'They both move 100 steps.', 'They both have a block that says Hello.', 'The blocks are the same, but look at which one comes first in each program.'] },
      { q: 'The rocket needs to count down, take off, then tell us it’s in space. Tap the blocks in the order they should run.', shows: 'Putting commands in order', order: [FLAG, ['talk', 'say 3, 2, 1 for 2 seconds'], ['go', 'move 200 steps'], ['talk', 'say I’m in space for 2 seconds']],
        why: ['The first block has to start the program.', 'The countdown has to come before the rocket takes off.', 'The rocket can’t say it’s in space until it has moved.', ''] }
    ]
  };
})();
