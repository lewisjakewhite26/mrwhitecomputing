/* Level and lesson data for the shared coding tool. */
window.CE_CONFIGS = {
  robot: {
    mode: 'maze', skin: 'light', hub: 'index.html#/t/s1/y12/p',
    icons: { back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>' },
    lessons: {
      4: { tool: true, no: 5, title: 'Robot puzzles', levels: [
        { t: 'Forwards', s: 'Get to the star.', hint: 'Tap Forwards, then press Go.', start: [2, 3, 0], goal: [2, 1], tools: 'F', max: 4 },
        { t: 'A longer way', s: 'How many squares away is the star?', hint: 'Count the squares first.', start: [2, 4, 0], goal: [2, 1], tools: 'F', max: 5 },
        { t: 'Backwards', s: 'The star is behind the robot.', start: [2, 1, 0], goal: [2, 3], tools: 'FB', max: 4 },
        { t: 'Both', predict: true, s: 'Use Forwards and Backwards.', start: [2, 3, 0], goal: [2, 1], tools: 'FB', max: 4, need: 'FB' },
        { t: 'Turn right', predict: true, s: 'Turn first.', start: [0, 3, 0], goal: [2, 3], tools: 'FBLR', max: 5 },
        { t: 'Turn left', predict: true, s: 'Turn first.', start: [4, 3, 0], goal: [1, 3], tools: 'FBLR', max: 6 },
        { t: 'Robot facing down', predict: true, s: 'Which way must the robot turn?', hint: 'Stand like the robot, then turn.', start: [2, 1, 2], goal: [4, 1], tools: 'FBLR', max: 5 },
        { t: 'Robot facing left', predict: true, s: 'Which way must the robot turn?', start: [3, 3, 3], goal: [3, 1], tools: 'FBLR', max: 5 }
      ] },
      5: { tool: true, no: 7, title: 'Plan a route', levels: [
        { t: 'Plan with two buttons', s: 'Draw your plan, then build it.', hint: 'One arrow for each command.', start: [2, 4, 0], goal: [2, 1], tools: 'FB', max: 5 },
        { t: 'Plan to go back', s: 'Draw your plan, then build it.', hint: 'Which way will your arrows point?', start: [2, 0, 0], goal: [2, 3], tools: 'FB', max: 5 },
        { t: 'Plan with both buttons', s: 'Use Forwards and Backwards.', hint: 'The robot can go past the star and come back.', start: [1, 3, 0], goal: [1, 1], tools: 'FB', max: 6, need: 'FB' },
        { t: 'Plan first', predict: true, s: 'How many commands will you need?', hint: 'Draw your plan first.', start: [0, 4, 0], goal: [3, 2], tools: 'FBLR', max: 8 },
        { t: 'Round the wall', s: 'Go round the wall.', start: [0, 4, 0], goal: [4, 4], walls: [[1, 4], [2, 4], [3, 4]], tools: 'FBLR', max: 10 },
        { t: 'Zigzag', predict: true, s: 'Plan it carefully.', start: [0, 0, 1], goal: [4, 4], walls: [[1, 1], [1, 2], [3, 2], [3, 3]], tools: 'FBLR', max: 12 },
        { t: 'Fewer blocks', s: 'Use Repeat.', hint: 'Look for commands that happen again.', start: [0, 0, 1], goal: [4, 4], tools: 'FLRP', max: 6 },
        { t: 'Fewest blocks', s: 'Use as few blocks as you can.', start: [0, 4, 0], goal: [4, 0], walls: [[2, 1], [2, 2], [2, 3]], tools: 'FBLRP', max: 8 }
      ] },
      6: { tool: true, no: 8, title: 'Bugs and routes', levels: [
        { t: 'First bug', s: 'This program has a bug. Fix it.', hint: 'Press Go and watch. Tap the cross to remove a block.', start: [2, 3, 0], goal: [2, 0], tools: 'FB', max: 4, prefill: 'FFB' },
        { t: 'Too far', s: 'The robot goes too far. Fix it.', hint: 'Press Go and count the squares.', start: [2, 4, 0], goal: [2, 2], tools: 'FB', max: 4, prefill: 'FFF' },
        { t: 'Wrong way', s: 'Find the bug and fix it.', hint: 'Which block sends the robot the wrong way?', start: [2, 1, 0], goal: [2, 4], tools: 'FB', max: 4, prefill: 'BFB' },
        { t: 'Find the bug', s: 'This program has a bug. Fix it.', hint: 'Press Go and watch.', start: [2, 4, 0], goal: [4, 2], tools: 'FBLR', max: 7, prefill: 'FFLFF' },
        { t: 'Another bug', s: 'Something is missing. Fix it.', start: [0, 4, 0], goal: [3, 2], tools: 'FBLR', max: 8, prefill: 'FFRFF' },
        { t: 'Two routes', s: 'Find two ways to the star.', hint: 'Get there once, then find another way.', start: [0, 4, 0], goal: [2, 2], tools: 'FBLR', max: 6, routes: 2 },
        { t: 'Two more routes', s: 'Find two ways round the wall.', start: [0, 4, 0], goal: [3, 3], walls: [[1, 3]], tools: 'FBLR', max: 8, routes: 2 },
        { t: 'Shortest', s: 'Find two ways. Which uses fewer blocks?', start: [0, 4, 0], goal: [4, 0], tools: 'FLRP', max: 8, routes: 2, compare: true }
      ] },
      7: { tool: true, no: 9, title: 'Design a level', designer: true, levels: [{ t: 'Design', s: 'Make a puzzle for a friend.', start: [2, 4, 0], goal: [2, 0], tools: 'FBLR', max: 12 }] }
    }
  }
,
  scene: {
    mode: 'stage', skin: 'dusk', hub: 'index.html#/t/s1/y34/p',
    icons: { back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>' },
    lessons: {
      3: { tool: true, title: 'First scene', task: 'Make the rocket move and say hello',
        hint: 'Start with the yellow flag block.',
        backdrops: ['night'], blocks: ['s_flag', 's_move', 's_turn', 's_say', 's_wait'],
        sprites: [{ id: 'rocket', name: 'Rocket', art: 'rocket', x: -150, y: 0, dir: 90, size: 70 }],
        checks: [{ label: 'The rocket moves', test: 'moves', id: 'rocket', n: 1, no: 'The rocket stayed where it was. Add a move block under the flag.' }, { label: 'The rocket speaks', test: 'speaks', id: 'rocket', no: 'The rocket didn’t say anything. Add a say block.' }] },
      4: { tool: true, title: 'Fix the order', task: 'Fix the order in both scripts',
        hint: 'Say what will go wrong, then press Green flag.',
        backdrops: ['moon'], blocks: ['s_flag', 's_move', 's_say', 's_wait'],
        sprites: [
          { id: 'rocket', name: 'Rocket', art: 'rocket', x: -170, y: -40, dir: 90, size: 70, prefill: [[{ type: 's_flag' }, { type: 's_say', T: 'We made it.', S: 2 }, { type: 's_move', N: 200 }]] },
          { id: 'alien', name: 'Alien', art: 'alien', x: 150, y: -40, dir: 0, size: 70, prefill: [[{ type: 's_flag' }, { type: 's_say', T: 'Welcome.', S: 2 }, { type: 's_wait', S: 2 }]] }],
        checks: [{ label: 'The rocket lands, then speaks', test: 'movesThenSpeaks', id: 'rocket', no: 'The rocket spoke before it landed.' }, { label: 'The alien waits for the rocket', test: 'speaksAfter', id: 'alien', who: 'rocket', no: 'The alien spoke before the rocket landed.' }] },
      5: { tool: true, title: 'Change the look', task: 'Make the alien dance',
        hint: 'Put next costume and wait inside a repeat block.',
        backdrops: ['moon', 'night'], blocks: ['s_flag', 's_costume', 's_backdrop', 's_wait', 's_repeat', 's_say'],
        sprites: [{ id: 'alien', name: 'Alien', art: 'alien', x: 0, y: -40, dir: 0, size: 100 }],
        checks: [{ label: 'A repeat makes it dance', test: 'dances', id: 'alien', n: 4, no: 'Put next costume inside a repeat block, so it changes at least 4 times.' }, { label: 'The backdrop changes', test: 'backdrop', no: 'The backdrop stayed the same.' }] },
      6: { tool: true, title: 'Space visit', task: 'A rocket flies to a planet and an alien says hello. Something looks different at the end.',
        hint: 'Build the rocket’s script first.',
        backdrops: ['night', 'moon'], blocks: ['s_flag', 's_move', 's_turn', 's_say', 's_wait', 's_costume', 's_backdrop', 's_repeat', 's_goto'],
        sprites: [{ id: 'rocket', name: 'Rocket', art: 'rocket', x: -190, y: 40, dir: 90, size: 70 }, { id: 'alien', name: 'Alien', art: 'alien', x: 150, y: -60, dir: 0, size: 70 }, { id: 'planet', name: 'Planet', art: 'planet', x: 170, y: 70, dir: 0, size: 90 }],
        checks: [{ label: 'The rocket gets to the planet', test: 'reaches', id: 'rocket', to: 'planet', near: 110, no: 'The rocket didn’t finish at the planet. Change how far it moves.' }, { label: 'The alien greets it', test: 'greets', id: 'alien', who: 'rocket', to: 'planet', near: 110, no: 'The alien has to speak after the rocket arrives.' }, { label: 'It looks different at the end', test: 'looksNew', backdrops: 2, costumes: { rocket: 2, alien: 2 }, no: 'The scene looks the same at the end as it did at the start.' }] }
    }
  },
  game: {
    mode: 'stage', skin: 'dusk', hub: 'index.html#/t/s1/y56/p',
    icons: { back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>' },
    lessons: (function () {
      var T = { space: { backdrop: 'night', art: { bot: 'rocket', star: 'star' } }, sea: { backdrop: 'sea', art: { bot: 'crab', star: 'fish' } }, football: { backdrop: 'court', art: { bot: 'bot', star: 'ball' } } };
      var IFWIN = { type: 's_ifvar', V: 'score', OP: '=', N: 5, do: [{ type: 's_end', R: 'win' }] };
      var player = [[{ type: 's_key', K: 'left' }, { type: 's_chx', N: -25 }], [{ type: 's_key', K: 'right' }, { type: 's_chx', N: 25 }]];
      /* the star's script: o.set goes before forever, o.low runs when a star is missed, o.hit when it's caught, and o.end at the end of each loop */
      function star(o) { o = o || {}; return [[{ type: 's_flag' }].concat(o.set || [], [{ type: 's_top' }, { type: 's_forever', do: [{ type: 's_chy', N: -8 }, { type: 's_edge', do: (o.low || []).concat([{ type: 's_top' }]) }, { type: 's_if', T: 'bot', do: (o.hit || []).concat([{ type: 's_top' }]) }].concat(o.end || [IFWIN]) }])]; }
      var SCORE = { set: [{ type: 's_set', V: 'score', N: 0 }], hit: [{ type: 's_change', V: 'score', N: 1 }] };
      var LIVES = { set: SCORE.set.concat([{ type: 's_set', V: 'lives', N: 3 }]), hit: SCORE.hit, low: [{ type: 's_change', V: 'lives', N: -1 }], end: [IFWIN, { type: 's_ifvar', V: 'lives', OP: '=', N: 0, do: [{ type: 's_end', R: 'lose' }] }] };
      var spr = function () { return [{ id: 'bot', name: 'Player', art: 'bot', x: 0, y: -130, dir: 0, size: 70, prefill: player }, { id: 'star', name: 'Star', art: 'star', x: 0, y: 150, dir: 0, size: 56, prefill: star() }]; };
      var tr = function () { return { tool: true, carry: 'game', keys: true, open: 'star', themes: T, backdrops: ['night'], sprites: spr(), blocks: ['s_set', 's_change', 's_ifvar', 's_end'] }; };
      var catches = { label: 'Each star you catch adds 1', test: 'catchAdds', v: 'score', n: 1, no: 'Catching a star should add exactly 1 to score.' };
      var L3 = tr(); L3.no = 2; L3.title = 'Add a score'; L3.task = 'Count the stars you catch'; L3.vars = ['score'];
      L3.hint = 'The blocks that end the game are already there. Add set score and change score.';
      L3.checks = [{ label: 'Score starts at 0', test: 'startsAt', v: 'score', n: 0, no: 'Set score to 0 once, before the forever block.' }, catches, { label: 'You win when score is 5', test: 'winsAt', n: 5, no: 'The game should end with a win when score is 5.' }];
      var L4 = tr(); L4.no = 3; L4.title = 'Add lives'; L4.task = 'Lose a life when you miss a star'; L4.vars = ['score', 'lives'];
      L4.hint = 'Use the score blocks to help you. Lives need the same three kinds of block.';
      L4.ready = { star: star(SCORE), need: ['startsAt', 'catchAdds'], say: 'a game with the score finished' };
      L4.checks = [{ label: 'Lives start at 3', test: 'startsAt', v: 'lives', n: 3, no: 'Set lives to 3 once, before the forever block.' }, { label: 'Missing a star takes 1 life', test: 'missTakes', v: 'lives', n: 1, no: 'Missing a star should take away exactly 1 life.' }, { label: 'It’s game over at 0 lives', test: 'losesAt', n: 1, no: 'The game should end when lives is 0.' }];
      var L5 = tr(); L5.title = 'Design your game'; L5.task = 'Change the blocks to match your design'; L5.vars = ['score', 'lives']; L5.themes = T; L5.design = true;
      L5.hint = 'Find the block for each choice and change its number.';
      L5.ready = { star: star(LIVES), need: ['wins', 'losesAt'], say: 'a finished game with score and lives' };
      L5.checks = [{ label: 'You win at $win', test: 'winsAt', n: '$win', no: 'The game doesn’t end with a win at $win yet.' }, { label: 'Lives start at $lives', test: 'startsAt', v: 'lives', n: '$lives', no: 'Lives should be set to $lives once, at the start.' }, { label: 'Stars fall at your speed', test: 'fallsAt', n: '$speed', no: 'Change y by -$speed to match the speed you chose.' }];
      var L6 = tr(); L6.title = 'Test and improve'; L6.task = 'Test your game, then make it better'; L6.vars = ['score', 'lives'];
      L6.hint = 'Play it once to win and once to lose.'; L6.blocks = ['s_set', 's_change', 's_ifvar', 's_end', 's_flag', 's_key', 's_chx', 's_chy', 's_top', 's_edge', 's_if', 's_forever'];
      L6.ready = L5.ready;
      L6.ask = [{ q: 'Why does the game need a score variable?', opts: ['To make the stars fall', 'To remember how many stars were caught', 'To change the backdrop'], ok: 1 }, { q: 'What does set lives to 3 do?', opts: ['Counts 3 stars', 'Takes 3 lives away', 'Gives the player 3 lives at the start'], ok: 2 }];
      L6.checks = [{ label: 'You can win', test: 'wins', no: 'Nobody can win this game yet. Check what happens to score.' }, { label: 'You can lose', test: 'losesAt', n: 1, no: 'Nobody can lose this game yet. Check what happens to lives.' }, { label: 'I made one change and tested it', manual: true }, { label: 'I answered the questions', asked: true }];
      /* lesson 4 starts with nothing. There's no tick list for children, but the checks still run, so Mr White can see how far they got */
      var L7 = { tool: true, no: 4, title: 'Build it from nothing', task: 'Build your own star and bomb game', taps: true, make: ['score', 'lives', 'time', 'coins', 'level', 'speed'], vars: [], backdrops: ['night'], hint: 'Tap Make a variable first.',
        sprites: [{ id: 'star', name: 'Star', art: 'star', x: -100, y: 20, dir: 0, size: 84 }, { id: 'bomb', name: 'Bomb', art: 'bomb', x: 110, y: -30, dir: 0, size: 84 }],
        blocks: ['s_flag', 's_tap', 's_set', 's_change', 's_ifvar', 's_end', 's_forever', 's_wait', 's_rand', 's_say'], quiet: true,
        checks: [{ label: 'Score starts at 0', test: 'tapSets', v: 'score', n: 0 }, { label: 'Lives start at 3', test: 'tapSets', v: 'lives', n: 3 }, { label: 'The star adds 1 to score', test: 'tapAdds', run: 'stars', v: 'score', n: 1 }, { label: 'The bomb takes 1 life', test: 'tapAdds', run: 'bombs', v: 'lives', n: -1 }, { label: 'It ends at 0 lives', test: 'tapEnds' }] };
      return { 3: L3, 4: L4, 5: L5, 6: L6, 7: L7 };
    })()
  }
};
