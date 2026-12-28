/* Level and lesson data for the shared coding tool. */
window.CE_CONFIGS = {
  robot: {
    mode: 'maze', skin: 'light', hub: 'index.html#/t/s1/y12/p',
    icons: { back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>' },
    lessons: {
      4: { tool: true, no: 5, title: 'Robot puzzles', levels: [
        { t: 'Forwards', s: 'Move the robot to the star. Use Forwards.', hint: 'Tap Forwards, then press Go.', start: [2, 3, 0], goal: [2, 1], tools: 'F', max: 4 },
        { t: 'A longer way', s: 'The star is further away. How many Forwards will you need?', hint: 'Count the squares first.', start: [2, 4, 0], goal: [2, 1], tools: 'F', max: 5 },
        { t: 'Backwards', s: 'The star is behind the robot. Use Backwards.', start: [2, 1, 0], goal: [2, 3], tools: 'FB', max: 4 },
        { t: 'Both', predict: true, s: 'Reach the star using Forwards and Backwards.', start: [2, 3, 0], goal: [2, 1], tools: 'FB', max: 4, need: 'FB' },
        { t: 'Turn right', predict: true, s: 'The star is to the right. Turn first.', start: [0, 3, 0], goal: [2, 3], tools: 'FBLR', max: 5 },
        { t: 'Turn left', predict: true, s: 'The star is to the left. Turn first.', start: [4, 3, 0], goal: [1, 3], tools: 'FBLR', max: 6 },
        { t: 'Robot facing down', predict: true, s: 'The robot faces down. The star is to the right of the screen. Which way must the robot turn?', hint: 'Left and right belong to the way the robot faces.', start: [2, 1, 2], goal: [4, 1], tools: 'FBLR', max: 5 },
        { t: 'Robot facing left', predict: true, s: 'The robot faces left. The star is above it.', start: [3, 3, 3], goal: [3, 1], tools: 'FBLR', max: 5 }
      ] },
      5: { tool: true, no: 7, title: 'Plan a route', levels: [
        { t: 'Plan with two buttons', s: 'Draw your plan on your whiteboard first. Then build it.', hint: 'One arrow for each command.', start: [2, 4, 0], goal: [2, 1], tools: 'FB', max: 5 },
        { t: 'Plan to go back', s: 'The star is behind the robot. Draw your plan, then build it.', hint: 'Which way will your arrows point?', start: [2, 0, 0], goal: [2, 3], tools: 'FB', max: 5 },
        { t: 'Plan with both buttons', s: 'Plan a program that uses Forwards and Backwards. End on the star.', hint: 'The robot can go past the star and come back.', start: [1, 3, 0], goal: [1, 1], tools: 'FB', max: 6, need: 'FB' },
        { t: 'Plan first', predict: true, s: 'Plan the route before you press anything. How many commands?', hint: 'Draw your plan on your whiteboard first, then build it.', start: [0, 4, 0], goal: [3, 2], tools: 'FBLR', max: 8 },
        { t: 'Round the wall', s: 'The wall is in the way. Plan a route round it.', start: [0, 4, 0], goal: [4, 4], walls: [[1, 4], [2, 4], [3, 4]], tools: 'FBLR', max: 10 },
        { t: 'Zigzag', predict: true, s: 'Four directions in one program. Plan it carefully.', start: [0, 0, 1], goal: [4, 4], walls: [[1, 1], [1, 2], [3, 2], [3, 3]], tools: 'FBLR', max: 12 },
        { t: 'Fewer blocks', s: 'Use repeat to reach the star with fewer blocks.', hint: 'A repeat block does the commands inside it again.', start: [0, 0, 1], goal: [4, 4], tools: 'FLRP', max: 6 },
        { t: 'Fewest blocks', s: 'Plan a route to the star with as few blocks as you can.', start: [0, 4, 0], goal: [4, 0], walls: [[2, 1], [2, 2], [2, 3]], tools: 'FBLRP', max: 8 }
      ] },
      6: { tool: true, no: 8, title: 'Bugs and routes', levels: [
        { t: 'First bug', s: 'This program has a bug. Fix it so the robot reaches the star.', hint: 'Press Go and watch. Then tap the cross on the block that is wrong.', start: [2, 3, 0], goal: [2, 0], tools: 'FB', max: 4, prefill: 'FFB' },
        { t: 'Too far', s: 'The robot goes past the star. Fix the program.', hint: 'Press Go and count the squares.', start: [2, 4, 0], goal: [2, 2], tools: 'FB', max: 4, prefill: 'FFF' },
        { t: 'Wrong way', s: 'The star is behind the robot. Find the bug and fix it.', hint: 'Which block sends the robot the wrong way?', start: [2, 1, 0], goal: [2, 4], tools: 'FB', max: 4, prefill: 'BFB' },
        { t: 'Find the bug', s: 'This program has a bug. Fix it so the robot reaches the star.', hint: 'Press Go and watch where the robot goes wrong.', start: [2, 4, 0], goal: [4, 2], tools: 'FBLR', max: 7, prefill: 'FFLFF' },
        { t: 'Another bug', s: 'Something is missing. Fix the program.', start: [0, 4, 0], goal: [3, 2], tools: 'FBLR', max: 8, prefill: 'FFRFF' },
        { t: 'Two routes', s: 'Find two different ways to reach the star.', hint: 'Both routes must reach the star. They must be different.', start: [0, 4, 0], goal: [2, 2], tools: 'FBLR', max: 6, routes: 2 },
        { t: 'Two more routes', s: 'Find two different routes round the wall.', start: [0, 4, 0], goal: [3, 3], walls: [[1, 3]], tools: 'FBLR', max: 8, routes: 2 },
        { t: 'Shortest', s: 'Find two routes to the star. Then see which one used fewer blocks.', start: [0, 4, 0], goal: [4, 0], tools: 'FLRP', max: 8, routes: 2, compare: true }
      ] },
      7: { tool: true, no: 9, title: 'Design a level', designer: true, levels: [{ t: 'Design', s: 'Make a puzzle for a friend.', start: [2, 4, 0], goal: [2, 0], tools: 'FBLR', max: 12 }] }
    }
  }
,
  scene: {
    mode: 'stage', skin: 'dusk', hub: 'index.html#/t/s1/y34/p',
    icons: { back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>' },
    lessons: {
      3: { tool: true, title: 'First scene', task: 'Task: a rocket says hello', brief: 'Make the rocket move across the sky and say hello.',
        backdrops: ['night'], blocks: ['s_flag', 's_move', 's_turn', 's_say', 's_wait', 's_costume'],
        sprites: [{ id: 'rocket', name: 'Rocket', art: 'rocket', x: -150, y: 0, dir: 90, size: 70 }],
        checks: [{ label: 'The program has a start block', any: ['s_flag'] }, { label: 'The rocket moves', any: ['s_move'] }, { label: 'The rocket says something', any: ['s_say'] }, { label: 'You pressed the green flag', ran: true }] },
      4: { tool: true, title: 'Fix the order', task: 'Task: the rocket arrives, then the alien says hello', brief: 'Both programs have their blocks in the wrong order. Fix them.',
        hint: 'Before you press the green flag, say what will go wrong. Then press it and check.',
        backdrops: ['moon'], blocks: ['s_flag', 's_move', 's_say', 's_wait', 's_turn'],
        sprites: [
          { id: 'rocket', name: 'Rocket', art: 'rocket', x: -170, y: -40, dir: 90, size: 70, prefill: [[{ type: 's_flag' }, { type: 's_say', T: 'We made it.', S: 2 }, { type: 's_move', N: 200 }]] },
          { id: 'alien', name: 'Alien', art: 'alien', x: 150, y: -40, dir: 0, size: 70, prefill: [[{ type: 's_flag' }, { type: 's_say', T: 'Welcome.', S: 2 }, { type: 's_wait', S: 2 }]] }],
        checks: [{ label: 'I said what would go wrong before I pressed the flag', manual: true }, { label: 'The rocket moves, then speaks', order: ['s_move', 's_say'] }, { label: 'The alien waits, then speaks', order: ['s_wait', 's_say'] }, { label: 'You pressed the green flag', ran: true }] },
      5: { tool: true, title: 'Change the look', task: 'Task: an alien dance on a changing backdrop', brief: 'Make the alien dance by changing its costume. Change the backdrop too.',
        backdrops: ['moon', 'night'], blocks: ['s_flag', 's_costume', 's_backdrop', 's_wait', 's_repeat', 's_say'],
        sprites: [{ id: 'alien', name: 'Alien', art: 'alien', x: 0, y: -40, dir: 0, size: 100 }],
        checks: [{ label: 'The program has a start block', any: ['s_flag'] }, { label: 'The costume changes', any: ['s_costume'] }, { label: 'The backdrop changes', any: ['s_backdrop'] }, { label: 'A repeat block does the dance', any: ['s_repeat'] }, { label: 'You pressed the green flag', ran: true }] },
      6: { tool: true, title: 'Space visit', task: 'Task: a rocket visits a planet', brief: 'Make a scene where a rocket flies to a planet and an alien says hello. The scene must look different at the end.',
        backdrops: ['night', 'moon'], blocks: ['s_flag', 's_move', 's_turn', 's_say', 's_wait', 's_costume', 's_backdrop', 's_repeat', 's_goto'],
        sprites: [{ id: 'rocket', name: 'Rocket', art: 'rocket', x: -190, y: 40, dir: 90, size: 70 }, { id: 'alien', name: 'Alien', art: 'alien', x: 150, y: -60, dir: 0, size: 70 }, { id: 'planet', name: 'Planet', art: 'planet', x: 170, y: 70, dir: 0, size: 90 }],
        checks: [{ label: 'Two sprites have a start block', any: ['s_flag'], n: 2 }, { label: 'The rocket moves', any: ['s_move'] }, { label: 'Something is said', any: ['s_say'] }, { label: 'The look changes (costume or backdrop)', any: ['s_costume', 's_backdrop'] }, { label: 'You pressed the green flag', ran: true }, { label: 'My scene matches the task', manual: true }] }
    }
  },
  game: {
    mode: 'stage', skin: 'dusk', hub: 'index.html#/t/s1/y56/p',
    icons: { back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>' },
    lessons: (function () {
      var T = { space: { backdrop: 'night', art: { bot: 'rocket', star: 'star' } }, sea: { backdrop: 'sea', art: { bot: 'crab', star: 'fish' } }, football: { backdrop: 'court', art: { bot: 'bot', star: 'ball' } } };
      var spr = function (pre) { return [{ id: 'bot', name: 'Player', art: 'bot', x: 0, y: -130, dir: 0, size: 70, prefill: [[{ type: 's_key', K: 'left' }, { type: 's_chx', N: -25 }], [{ type: 's_key', K: 'right' }, { type: 's_chx', N: 25 }]] },
        { id: 'star', name: 'Star', art: 'star', x: 0, y: 150, dir: 0, size: 56, prefill: [[{ type: 's_flag' }, { type: 's_top' }, { type: 's_forever', do: [{ type: 's_chy', N: -8 }, { type: 's_edge', do: [{ type: 's_top' }] }, { type: 's_if', T: 'bot', do: [{ type: 's_top' }] }] }]] }]; };
      var base = ['s_flag', 's_key', 's_chx', 's_chy', 's_top', 's_edge', 's_if', 's_forever', 's_set', 's_change', 's_ifvar', 's_end'];
      var tr = function () { return { tool: true, carry: 'game', keys: true, themes: T, backdrops: ['night'], sprites: spr(), blocks: base }; };
      var ran = { label: 'You pressed the green flag', ran: true };
      var L3 = tr(); L3.no = 2; L3.title = 'Add a score'; L3.task = 'Task: count the stars you catch'; L3.vars = ['score'];
      L3.brief = 'Add a score variable. It starts at 0 and goes up by 1 for each catch. The game is won at 5.'; L3.hint = 'Use the arrow buttons to move the player. Put your blocks in the Star script.';
      L3.checks = [{ label: 'The score is set to 0 at the start', match: { type: 's_set', fields: { V: 'score', N: 0 } } }, { label: 'The score goes up when a star is caught', match: { type: 's_change', fields: { V: 'score', N: 1 } } }, { label: 'The game is won at a score of 5', match: { type: 's_ifvar', fields: { V: 'score' } } }, { label: 'The game ends with a win', any: ['s_end'] }, ran];
      var L4 = tr(); L4.no = 3; L4.title = 'Add lives'; L4.task = 'Task: lose a life when a star is missed'; L4.vars = ['score', 'lives'];
      L4.brief = 'Add a lives variable. It starts at 3. Take 1 away each time a star reaches the bottom. At 0 lives the game is over.'; L4.hint = 'The star script already checks for the bottom of the screen.';
      L4.checks = [{ label: 'Lives are set at the start', match: { type: 's_set', fields: { V: 'lives', N: 3 } } }, { label: 'A life is lost when a star is missed', match: { type: 's_change', fields: { V: 'lives', N: -1 } } }, { label: 'The game is over when lives run out', match: { type: 's_ifvar', fields: { V: 'lives' } } }, ran];
      var L5 = tr(); L5.title = 'Design your game'; L5.task = 'Task: make the game your own'; L5.vars = ['score', 'lives']; L5.themes = T; L5.design = true;
      L5.brief = 'Choose your design. Then change your blocks so the game follows it.';
      L5.checks = [{ label: 'The game is won at my winning score', match: { type: 's_ifvar', fields: { V: 'score', N: '$win' } } }, { label: 'Lives start at my number', match: { type: 's_set', fields: { V: 'lives', N: '$lives' } } }, { label: 'The stars fall at my speed', match: { type: 's_chy', fields: { N: '$speed' } } }, ran];
      var L6 = tr(); L6.title = 'Test and improve'; L6.task = 'Task: test and improve your game'; L6.vars = ['score', 'lives'];
      L6.brief = 'Play your game. Find one bug or one thing to improve and fix it. Then answer the questions.';
      L6.ask = [{ q: 'Why does the game need a score variable?', opts: ['To remember how many stars were caught', 'To make the stars fall', 'To change the backdrop'], ok: 0 }, { q: 'What does set lives to 3 do?', opts: ['Gives the player 3 lives at the start', 'Takes 3 lives away', 'Counts 3 stars'], ok: 0 }];
      L6.checks = [{ label: 'My game works from start to finish', manual: true }, { label: 'I found and fixed a bug', manual: true }, { label: 'I can explain why I used my variables', asked: true }];
      return { 3: L3, 4: L4, 5: L5, 6: L6 };
    })()
  }
};
