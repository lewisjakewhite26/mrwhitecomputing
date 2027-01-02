/* One evening: the story. Who's in it, every message, what each child is thinking, and what happens when somebody does something different.
   Times are minutes after midnight. Names are written {sam}, so they can be changed on the page. */
(function (W) {
  'use strict';
  var T = function (h, m) { return h * 60 + m; };
  var STOPS = [T(18, 30), T(19, 5), T(20, 40), T(21, 30), T(22, 15)];
  var LABEL = ['6:30', '7:05', '8:40', '9:30', '10:15'];
  var KIDS = ['sam', 'reece', 'toby', 'maya'];
  var NAMES = { sam: 'Sam', reece: 'Reece', toby: 'Toby', maya: 'Maya', ella: 'Ella', kai: 'Kai', jess: 'Jess' };

  /* a = it's about Sam and it reaches his phone, so it's counted. k: 'photo', 'laugh' or 'note' (the chat saying what happened) */
  var CHAT = [
    { t: T(18, 11), by: 'toby', x: 'that match was SO close' },
    { t: T(18, 13), by: 'maya', x: 'we nearly had them' },
    { t: T(18, 14), by: 'sam', x: 'cant believe i missed that pen' },
    { t: T(18, 15), by: 'toby', x: 'mate it happens to everyone' },
    { t: T(18, 22), by: 'ella', x: 'is the maths due tomorrow' },
    { t: T(18, 23), by: 'maya', x: 'friday' },
    { t: T(18, 24), by: 'sam', x: 'phew' },
    { t: T(19, 2), by: 'reece', k: 'photo', x: 'crybaby {sam_}', a: 1 },
    { t: T(19, 3), by: 'toby', k: 'laugh', a: 1 },
    { t: T(19, 3), by: 'ella', x: 'LOL', a: 1 },
    { t: T(19, 4), by: 'kai', x: 'that is so good', a: 1 },
    { t: T(19, 5), by: 'reece', x: 'took me 2 mins', a: 1 },
    { t: T(19, 11), by: 'kai', x: 'do another one', a: 1 },
    { t: T(19, 14), by: 'ella', x: 'im actually crying', a: 1 },
    { t: T(19, 20), by: 'reece', x: 'so is {sam_}', a: 1 },
    { t: T(19, 26), by: 'kai', k: 'laugh', a: 1 },
    { t: T(19, 41), k: 'note', x: '{reece} changed the name of the chat to “Crybaby {sam}”', re: 1 },
    { t: T(19, 42), by: 'ella', x: 'STOP haha', a: 1 },
    { t: T(19, 58), by: 'sam', x: 'can you delete it please' },
    { t: T(19, 59), by: 'kai', x: 'aww is baby sad', a: 1 },
    { t: T(20, 0), by: 'reece', x: 'its just a joke', a: 1 },
    { t: T(20, 4), by: 'kai', x: 'wah wah wah', a: 1 },
    { t: T(20, 10), by: 'ella', x: 'sent it to my cousin in the other class', a: 1 },
    { t: T(20, 12), by: 'ella', x: 'she says its hilarious', a: 1 },
    { t: T(20, 33), by: 'kai', x: 'who wants it as a sticker', a: 1 },
    { t: T(20, 34), by: 'reece', x: 'me', a: 1 },
    { t: T(20, 52), k: 'note', x: '{sam} left the chat', re: 1 },
    { t: T(20, 53), k: 'note', x: '{reece} added {sam}', re: 1 },
    { t: T(20, 54), by: 'reece', x: 'you cant leave its your group', a: 1 },
    { t: T(20, 55), by: 'kai', k: 'laugh', a: 1 },
    { t: T(21, 2), by: 'kai', x: 'everyone bring a bib tomorrow', a: 1 },
    { t: T(21, 3), by: 'ella', x: 'haha yes', a: 1 },
    { t: T(21, 11), by: 'reece', x: '{sam_}s mam can bring him one', a: 1 },
    { t: T(21, 24), by: 'kai', x: 'why is he not answering', a: 1 },
    { t: T(21, 25), by: 'reece', x: 'crying probably', a: 1 },
    { t: T(21, 40), k: 'note', x: '{ella} added {jess}', re: 1 },
    { t: T(21, 41), by: 'jess', x: 'who is this kid lol', a: 1 },
    { t: T(21, 44), by: 'jess', x: 'he looks like a right baby', a: 1 },
    { t: T(21, 58), by: 'ella', x: 'night everyone' },
    { t: T(21, 59), by: 'kai', x: 'night baby {sam_}', a: 1 },
    { t: T(22, 6), by: 'jess', x: 'just showed my brother', a: 1 },
    { t: T(22, 12), by: 'jess', x: 'is he coming in tomorrow', a: 1 }
  ];

  /* [how they feel, weather inside their head 0 to 4, thoughts: [short, the rest when you press it]] for each time on the clock */
  var MIND = {
    sam: [
      ['Happy', 0, [['Fish and chips for tea', 'It’s my favourite, and Dad got extra scraps.'], ['I wish I’d scored that penalty', 'I was upset after the match, but {toby} said it happens to everyone.']]],
      ['Embarrassed', 1, [['Everyone’s laughing at me', 'I can see three of them laughing already, and I don’t know who else has seen it.'], ['{toby}’s laughing too', 'He told me it happens to everyone. I thought he was on my side.'], ['Maybe I should laugh as well', 'They might stop if I act like I’m not bothered.']]],
      ['Upset', 2, [['I asked him to delete it', 'I even said please, and it just made them worse.'], ['They’ve named the chat after me', 'It says my name every time my phone buzzes.'], ['The other class have got it', 'People I’ve never spoken to are laughing at me.'], ['I’m not looking at it again', 'I’ve said that four times now and I keep looking.']]],
      ['Trapped', 3, [['They won’t let me leave', 'I left the chat and {reece} put me straight back in.'], ['They’re all bringing bibs', 'They’ll be waiting for me in the morning.'], ['Nobody’s sticking up for me', 'Loads of people can see this and not one of them has told him to stop.'], ['Mam might take my phone off me', 'That’s why I don’t want to tell her.'], ['My stomach hurts', 'It’s been hurting since about eight o’clock.']]],
      ['Scared and on his own', 4, [['I can’t go in tomorrow', 'I could say I’m poorly.'], ['What did I do wrong?', 'I keep going over it. All I did was miss a penalty.'], ['It’s followed me home', 'I can walk away from people at school. This is in my bedroom.'], ['Everyone’s seen it', 'I don’t even know how many people have got that photo now.'], ['Mam’s only downstairs', 'She’s got no idea. I want to tell her but I don’t know how to start.'], ['I can’t sleep', 'It keeps buzzing, and I check it every time.']]]
    ],
    reece: [
      ['Bored', 1, [['There’s nothing to do', 'Mam’s working and I’ve finished my game.'], ['This app swaps faces', 'I could put {sam}’s head on a baby. He was crying after the match, so everyone’ll laugh.']]],
      ['Pleased with himself', 0, [['They love it', 'I’ve had three replies already.'], ['{sam} will find it funny', 'We’re mates. He knows I’m only messing about.']]],
      ['Having a laugh', 0, [['He’s asked me to delete it', 'I’d look stupid in front of everyone if I took it down now.'], ['It’s just a joke', 'Nobody else has said they don’t like it.']]],
      ['Showing off', 0, [['{kai}’s getting more laughs than me', 'I need to think of something funnier.'], ['{sam}’s gone quiet', 'He’s probably just gone to bed.']]],
      ['Fast asleep', 0, [['Zzz', 'He’s been asleep since ten o’clock. He isn’t thinking about {sam} at all.']]]
    ],
    toby: [
      ['Happy', 0, [['One more level', 'I’ve nearly finished it.'], ['{sam} looked gutted after the match', 'I told him it happens to everyone.']]],
      ['Laughing', 0, [['That’s quite funny', 'I sent a laughing face and went back to my game. It took me two seconds.']]],
      ['Not thinking about it', 0, [['I’m nearly there', 'My phone kept buzzing, so I put it on silent.']]],
      ['Uneasy', 1, [['There’s loads of messages', 'I’ve just scrolled through them and they’re all about {sam}.'], ['I only sent one laugh', 'It’s not like I started it.']]],
      ['Guilty', 2, [['{sam} will have seen my laugh', 'I’m supposed to be his mate, and I was the first one to laugh.'], ['I could’ve said something', 'They might have listened to me.']]]
    ],
    maya: [
      ['Calm', 0, [['I’m drawing a dragon', 'The wings are really hard to get right.']]],
      ['Uncomfortable', 1, [['That’s horrible', 'He was really upset today. Why would {reece} do that?'], ['Somebody will say something', 'There are loads of people in the chat.']]],
      ['Worried', 2, [['I typed it, then I didn’t send it', 'I wrote “this isnt funny” and I’ve been looking at it for ten minutes.'], ['What if they start on me?', '{reece} could do a photo of me next.']]],
      ['Guilty', 2, [['Nobody else has said it’s wrong', 'They might all be thinking the same as me.'], ['Dad’s just downstairs', 'I could tell him, but I don’t want to get anyone into trouble.']]],
      ['Guilty', 3, [['I should’ve said something', 'I had all night to do it.'], ['I hope he’s all right', 'I keep thinking about him reading all that.']]]
    ]
  };

  /* what the grown-ups (and Sam's sister) say if you press them */
  var HOME = {
    sam: ['Shove up, it’s starting!', '{sam}’s gone up early. He must be tired after the match.', 'It’s quiet up there. He’s probably on his game.', 'He didn’t want any supper, which isn’t like him.', 'I’ll not wake him. He’ll be fast asleep by now.'],
    reece: ['I’ve just got to finish this, love. Find something to do.', 'I can hear him laughing up there.', 'He’s having a nice time with his friends.', 'Time to come off your phone, {reece}!', 'He went to bed when I asked him. Good lad.'],
    toby: ['Tea’s in ten minutes, {toby}!', 'What’s so funny?', 'You’ve been on that game for hours.', 'Teeth, {toby}!', 'Night night, pet.'],
    maya: ['How’s the dragon coming along?', 'She’s gone quiet.', 'Do you want a hot chocolate, {maya}?', 'You all right up there?', 'Something’s bothering her. I’ll ask her in the morning.']
  };
  var HOMEAFTER = { told: 'I’m glad he told me. We’ll sort it out together.', rang: 'I’m glad {maya}’s dad rang. I’d never have known.', dad: 'You did the right thing telling me.' };

  /* ---------- doing something different ---------- */
  function add(list, t, by, x, o) { var m = { t: t, by: by, x: x }; for (var k in (o || {})) m[k] = o[k]; list.push(m); }
  var later = function (i) { return i >= 2; };
  var ACTS = {
    never: { who: 'reece', label: 'Doesn’t post it', only: 1,
      chat: function (c) { return c.filter(function (m) { return m.t < T(19, 2); }); },
      say: function () { return '{sam} never gets the photo. He has a normal evening, and so does everyone else.'; },
      minds: { sam: ['Happy', 0, [['Training’s on Thursday', 'I’m going to practise penalties.']]], reece: ['Calm', 0, [['I nearly posted it', 'I’d made it and everything. Then I thought about how he looked after the match.']]], toby: ['Happy', 0, [['I finished the level', 'I’ll tell {sam} tomorrow.']]], maya: ['Calm', 0, [['The dragon’s finished', 'I’m taking it in to show everyone.']]] }, sam: 'fine' },
    sorry: { who: 'reece', label: 'Deletes it and says sorry',
      chat: function (c, t) { c = c.filter(function (m) { return m.t <= t; }); c.gone = t + 1; add(c, t + 1, 'reece', 'ive deleted it. sorry {sam_} that was out of order'); add(c, t + 2, 'toby', 'yeah sorry {sam_}'); add(c, t + 4, 'sam', 'ok thanks'); return c; },
      say: function (i) { return 'The messages stop. ' + (later(i) ? '{ella} had already sent the photo to somebody else, though, so deleting it doesn’t get rid of every copy.' : 'The others had already seen it, and {reece} can’t undo that.'); },
      minds: { sam: ['Still a bit hurt', 1, [['He said sorry', 'He said it in the chat where everyone could see it.'], ['I hope that’s the end of it', 'I’m still a bit worried about tomorrow.']]], reece: ['Ashamed', 2, [['I didn’t think it’d bother him', 'Then I looked at it again and imagined it was me.']]], toby: ['Relieved', 1, [['I shouldn’t have laughed', 'I’ll talk to him at school.']]], maya: ['Relieved', 0, [['I’m glad that’s stopped', 'I nearly said something myself.']]] }, sam: 'ok' },
    stop: { who: 'toby', label: 'Writes “take it down, it’s not funny”',
      chat: function (c, t) { c = c.filter(function (m) { return m.t <= t; }); add(c, t + 1, 'toby', 'take it down its not funny'); add(c, t + 2, 'reece', 'its just a joke', { a: 1 }); add(c, t + 3, 'maya', '{toby_}s right, hes upset'); add(c, t + 4, 'ella', 'yeah it is a bit mean tbh'); add(c, t + 6, 'reece', 'ok fine its gone'); c.gone = t + 6; return c; },
      say: function () { return 'One person said it, and then {maya} and {ella} agreed with him. {reece} took it down. It won’t always work this well, so {toby} should still tell an adult.'; },
      minds: { sam: ['Relieved', 1, [['{toby} stuck up for me', 'The others stopped as soon as he said it.'], ['It wasn’t everyone', '{maya} thought it was mean as well.']]], reece: ['Embarrassed', 2, [['They didn’t think it was funny', 'I thought everyone was laughing.']]], toby: ['Nervous but glad', 1, [['I thought they’d turn on me', 'They didn’t. It turns out {maya} was thinking the same thing.']]], maya: ['Relieved', 0, [['I’m glad {toby} said it', 'It was easier to speak up once somebody else had.']]] }, sam: 'ok' },
    leave: { who: 'toby', label: 'Leaves the chat',
      chat: function (c, t) { c = c.filter(function (m) { return !(m.t > t && m.by === 'toby'); }); c.push({ t: t + 1, k: 'note', x: '{toby} left the chat' }); return c; },
      say: function () { return '{toby} doesn’t have to see it any more, but {sam} does. Leaving without saying anything didn’t change {sam}’s evening.'; },
      minds: { toby: ['Uneasy', 1, [['I don’t want to be in that chat', 'I left, but I bet it’s still going on.']]] }, sam: '' },
    dad: { who: 'maya', label: 'Tells her dad',
      chat: function (c, t) { c = c.filter(function (m) { return m.t <= t + 20; }); c.off = t + 10; return c; },
      say: function () { return '{maya}’s dad rings {sam}’s mam, and she goes straight upstairs. They save the messages, and school will know about it in the morning. {reece}’s mam knows now as well.'; },
      minds: { sam: ['Looked after', 1, [['Mam came up', '{maya}’s dad had rung her, so I didn’t have to work out how to start.'], ['I’m not in trouble', 'She said none of it’s my fault.']]], reece: ['Worried', 2, [['Mam’s seen it', 'She asked me how I’d feel, and I didn’t have an answer.']]], toby: ['Uneasy', 1, [['I hope {sam}’s all right', 'I shouldn’t have laughed at it.']]], maya: ['Glad she told him', 0, [['Dad knew what to do', 'I was worried I’d get people into trouble, but he said I’d looked after {sam}.']]] }, sam: 'mam', dadup: 1, home: 'rang' },
    msg: { who: 'maya', label: 'Messages {sam} to see if he’s OK',
      chat: function (c) { return c.slice(); },
      priv: function (t) { return [{ t: t + 1, by: 'maya', x: 'are you ok?' }, { t: t + 2, by: 'maya', x: 'thats not right what theyre doing' }, { t: t + 4, by: 'sam', x: 'not really' }, { t: t + 5, by: 'maya', x: 'tell your mam. ill tell my dad too' }]; },
      say: function () { return 'The messages don’t stop, but {sam} knows somebody’s on his side. He still needs an adult to help him end it.'; },
      minds: { sam: ['Upset, but not on his own', 2, [['{maya} thinks it’s wrong too', 'I thought they were all laughing.'], ['She said to tell Mam', 'She’s right. I think I’m going to.']]], maya: ['Still worried', 1, [['I’m glad I messaged him', 'I’m going to tell Dad as well.']]] }, sam: 'sad' },
    mam: { who: 'sam', label: 'Tells his mam',
      chat: function (c, t) { c = c.slice(); c.off = t + 3; return c; },
      say: function () { return 'His mam isn’t cross. They save the messages together, then block and report. The phone stays downstairs tonight, and she’s ringing school in the morning. The others kept sending messages, but {sam} didn’t have to read them.'; },
      minds: { sam: ['Tired, but safer', 1, [['I told Mam', 'I didn’t know how to start, so I just showed her my phone.'], ['She wasn’t cross', 'She said it isn’t my fault and she’s going to help me sort it out.']]] }, sam: 'mam', home: 'told' },
    nasty: { who: 'sam', label: 'Sends something nasty back',
      chat: function (c, t) { c = c.slice(); add(c, t + 1, 'sam', 'shut up {reece_} nobody even likes you'); add(c, t + 2, 'kai', 'ooooh', { a: 1 }); add(c, t + 2, 'ella', 'thats well harsh', { a: 1 }); add(c, t + 3, 'reece', 'baby is ANGRY', { a: 1 }); add(c, t + 4, 'kai', 'baby needs his dummy', { a: 1 }); add(c, t + 6, 'reece', 'screenshotted that', { a: 1 }); add(c, t + 7, 'kai', 'youre gonna be in so much trouble', { a: 1 }); return c; },
      say: function () { return 'It gives them something new to laugh at, so he gets more messages. Now {reece} has a screenshot of something nasty {sam} said.'; },
      minds: { sam: ['Angry and scared', 4, [['That made it worse', 'I thought it’d shut them up.'], ['Now I’ll be in trouble too', '{reece} took a screenshot of what I wrote.'], ['I can’t go in tomorrow', 'I could say I’m poorly.']]] }, sam: '' }
  };
  var ORDER = { reece: ['never', 'sorry'], toby: ['stop', 'leave'], maya: ['dad', 'msg'], sam: ['mam', 'nasty'] };

  /* the evening as it stands: c is null, or { act, at } where at is a place on the clock (1, 2 or 3) */
  function evening(c) {
    var A = c && ACTS[c.act], t = c ? STOPS[c.at] : 0, chat = A ? A.chat(CHAT.slice(), t) : CHAT.slice(), off = chat.off || 1e9, gone = chat.gone || 1e9;
    var list = chat.slice().sort(function (p, q) { return p.t - q.t; });
    function on(i) { return c && i >= c.at; }
    return {
      change: c, off: off, gone: gone,
      messages: function (i) { return list.filter(function (m) { return m.t <= (c && i === c.at ? t + 8 : STOPS[i]); }); },
      count: function (i) { return countTo(c && i === c.at ? t + 8 : STOPS[i]); },
      countAt: countTo,
      priv: A && A.priv ? A.priv(t) : null,
      mind: function (who, i) { return on(i) && A.minds[who] ? A.minds[who] : MIND[who][i]; },
      home: function (who, i) { if (on(i)) { if (who === 'sam' && A.home) return HOMEAFTER[A.home]; if (who === 'maya' && c.act === 'dad') return HOMEAFTER.dad; } return HOME[who][i]; },
      /* how Sam's doing: '' is the evening as it happened, or fine, ok, mam, sad */
      sam: function (i) { return on(i) ? A.sam : ''; },
      calm: function (i) { return !!(on(i) && (A === ACTS.never)); },
      say: A ? A.say(c.at) : ''
    };
    function countTo(x) { return list.filter(function (m) { return m.a && m.t <= x && m.t <= off; }).length; }
  }
  W.EVENING = { STOPS: STOPS, LABEL: LABEL, KIDS: KIDS, NAMES: NAMES, ACTS: ACTS, ORDER: ORDER, evening: evening };
})(typeof window === 'undefined' ? global : window);
