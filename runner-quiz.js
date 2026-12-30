/* The questions pupils answer before Runner opens, shared with Mr White's board so both show the same words.
   ok is the right option. why explains each wrong one and lines up with a. */
window.RUNNER_ROOM = 'K7RNR';
window.RUNNER_LIVE = (function () {
  'use strict';
  var URL = 'https://jpbehlvbrbalrrvmxsnn.supabase.co', KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpwYmVobHZicmJhbHJydm14c25uIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE0ODUxNjAsImV4cCI6MjA5NzA2MTE2MH0.g5feQT5m9sQcKMK_R98nHxIpwMc5w27PdvCkx8PzvMg';
  return function (name, args) {
    var ctl = window.AbortController ? new AbortController() : null, t = ctl ? setTimeout(function () { ctl.abort(); }, 8000) : 0;
    return fetch(URL + '/rest/v1/rpc/' + name, { method: 'POST', cache: 'no-store', signal: ctl ? ctl.signal : undefined, headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY }, body: JSON.stringify(args) })
      .then(function (r) { clearTimeout(t); if (!r.ok) throw new Error(r.status); return r.json(); }, function (e) { clearTimeout(t); throw e; });
  };
})();
window.RUNNER_QUIZ = [
  { q: 'What is a variable?', short: 'What a variable is', ok: 0,
    a: ['A place with a name that stores a value', 'A line of code that runs again and again', 'A button that starts the game', 'A mistake that stops the code'],
    why: ['', 'Code that runs again and again is a loop.', 'A button can change a variable, but it isn’t one.', 'A mistake in the code is called a bug.'] },
  { q: 'What is the name of this variable?', short: 'Its name', code: ['lives = 3'], ok: 0, mono: true,
    a: ['lives', '3', '=', 'lives = 3'],
    why: ['', '3 is the value it stores.', 'The = puts the value into the variable.', 'That’s the whole line, and the name is only part of it.'] },
  { q: 'What number is stored in score after all three lines have run?', short: 'Value after 3 lines', code: ['score = 0', 'score = score + 10', 'score = score + 10'], ok: 0, mono: true,
    a: ['20', '10', '0', '30'],
    why: ['', '10 is added twice, so read the last line again.', 'It starts at 0, but the next two lines change it.', 'Only two of the lines add 10.'] },
  { q: 'Which of these changes during a football game, so the game has to store it in a variable?', short: 'What changes', ok: 0,
    a: ['The number of goals scored', 'The number of teams playing', 'The colour of the goalposts', 'The shape of the pitch'],
    why: ['', 'There are two teams from start to finish.', 'The goalposts stay the same colour for the whole game.', 'The pitch stays the same shape for the whole game.'] },
  { q: 'Why do games use variables?', short: 'Why games use variables', write: true }
];
