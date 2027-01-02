// THE QUIET GOES. When there's nothing to fix, you can have a chat, somebody can get ahead, and people go to the toilet.
// A chat always has something in it that's worth writing down: a true thing, and the name of whoever said it. That's what saves somebody later on.
// Getting ahead is one extra go, kept back for when it's wanted. Nothing in here is ever strange, apart from the hand dryer.
import * as M from '../core/map.js';
import { PEOPLE, TEAM } from './people.js';
const HOME = { you: 'duty', graham: 'fleet', priya: 'crew', callum: 'info' }, night = g => g.s.night || 1;
// Nothing's wrong, nobody's frightened, and the lights are on.
export const quietNow = g => { const s = g.s; return !s.flags.early && !g.only && !g.boss && !s.over && (night(g) > 1 || s.chapter >= 2 && !s.todo.some(t => !t.done)) && ['main', 'half'].includes(s.power) && !s.relief.on && !s.phantoms.length && !(s.dawn >= 0.2) && !(s.board || []).some(i => i.state === 'open') && !s.atGate && !g.openIssue && !s.visitors.some(v => v.false) && !g.team().some(u => u.fading || u.lured); };

// [what you ask, then who says what]. Each of them's got one in them a night, and it's one of these two, so it isn't the same next time.
// Somebody else chipping in is left out if they aren't there.
const CHATS = {
  1: {
    graham: [['What did you have for your tea, Graham?', ['graham', 'Fish pie. I always have [[fish pie]] before a set of nights. I\u2019ve done it since I started.'], ['priya', 'What if there isn\u2019t any?', '~'], ['graham', 'Then I\u2019m not in.', '~']],
      ['Have you ever been late for a shift?', ['graham', 'Once. There was [[a horse]] in my garden.'], ['callum', 'Was it your horse?', '~'], ['graham', 'No.', '~']]],
    priya: [['Did you get any sleep today?', ['priya', 'About two hours. Next door are having their [[loft]] done. They\u2019ve got one drill, and they love it.'], ['graham', 'Earplugs.', '~'], ['priya', 'I had earplugs in, Graham. I could feel it in my teeth.']],
      ['What\u2019s that you\u2019re reading?', ['priya', 'It\u2019s a holiday brochure. I\u2019m not going. I just like looking at the [[swimming pools]].'], ['callum', 'Which one\u2019s the best?', '~'], ['priya', 'The one with nobody in it.', '~']]],
    callum: [['How did you end up in here, Callum?', ['callum', 'I wanted to be on the radio. I did the [[hospital radio]] for a bit, only I kept saying sorry in between the songs.'], ['priya', 'That\u2019s the most you thing I\u2019ve ever heard.', '~']],
      ['You keep looking under your desk. Are you all right?', ['callum', 'Yeah. I\u2019ve got [[odd socks]] on. I noticed on the bus, and now it\u2019s all I can think about.'], ['graham', 'Nobody\u2019s looking at your feet, lad.', '~'], ['priya', 'I am now.', '~']]],
  },
  2: {
    graham: [['Did you sleep?', ['graham', 'Not in the bed. I had an hour in the [[shed]]. There\u2019s a chair in there, and nobody ever looks.'], ['priya', 'Does your wife know?', '~'], ['graham', 'She put the chair in.', '~']],
      ['What\u2019ll you miss, when you go?', ['graham', 'The [[vending machine]] at Pell Street. It gave me two bars once. I\u2019ve never told anybody that.'], ['callum', 'Two? At the same time?', '~'], ['graham', 'Keep it to yourself.', '~']]],
    priya: [['How did you get into this, Priya?', ['priya', 'I went for a job at a [[travel agent]]. I got the wrong room, and I was too polite to say so.'], ['callum', 'Is that true?', '~'], ['priya', 'It\u2019s much too late to tell them now.', '~']],
      ['What have you done to your thumb?', ['priya', 'I was opening a tin of [[peaches]]. I don\u2019t even like peaches.'], ['graham', 'Then why\u2026', '~'], ['priya', 'I don\u2019t know, Graham. It was three in the afternoon, and I\u2019d just woken up.']]],
    callum: [['What does Tannoy get up to, when you\u2019re at work?', ['callum', 'She\u2019s worked out how to open the [[fridge]]. She doesn\u2019t eat anything. I think she just likes the light.'], ['priya', 'I do that.', '~']],
      ['What do you do when you\u2019re not here?', ['callum', 'I go [[bell ringing]]. There\u2019s only three of us, and one of them\u2019s scared of the bells.'], ['graham', 'Is it you?', '~'], ['callum', 'It\u2019s a bit me.', '~']]],
  },
  3: {
    graham: [['Will your house be all right in this wind?', ['graham', 'The house will. It\u2019s the [[fence]] I\u2019m thinking about. I\u2019ve been mending that fence since the day we moved in.'], ['priya', 'Have you thought about a new one?', '~'], ['graham', 'It is a new one.', '~']],
      ['What did you want to be, when you were little?', ['graham', 'A [[lighthouse keeper]]. I wrote off for it and everything. They\u2019d put a machine in.'], ['priya', 'So you came here instead, and sat in a box all night with a light on.'], ['graham', 'It was the nearest I could get.', '~']]],
    priya: [['Have you eaten anything?', ['priya', 'I had [[cold curry]], over the sink, with my coat on. It was the best bit of my day.'], ['callum', 'I\u2019ve got a banana, if you want it.', '~'], ['priya', 'Don\u2019t be nice to me, Callum. I\u2019ll cry.', '~']],
      ['Who keeps ringing you when you\u2019re trying to sleep?', ['priya', 'My [[sister]]. She rings me every day, at eleven in the morning, to ask if she\u2019s woken me up.'], ['graham', 'And has she?', '~'], ['priya', 'Every day, Graham.', '~']]],
    callum: [['You\u2019ve gone quiet, Callum.', ['callum', 'I\u2019m all right. I don\u2019t like [[wind]], that\u2019s all. I don\u2019t mind it being cold. It\u2019s the noise.'], ['graham', 'It\u2019s only air, lad.', '~'], ['callum', 'I know. There\u2019s just so much of it.', '~']],
      ['What\u2019s the worst announcement you\u2019ve ever done?', ['callum', 'I said good morning to four hundred people, and then I [[sneezed]]. It went on for ages. Somebody clapped.'], ['priya', 'I was on that platform.', '~'], ['callum', 'You weren\u2019t.', '~']]],
  },
  4: {
    graham: [['What was your first night like?', ['graham', 'I got [[locked in the toilet]]. The handle came off in my hand. Nobody noticed till four.'], ['callum', 'What did you do?', '~'], ['graham', 'I read the back of the bleach.', '~']],
      ['What\u2019ll you do with your mornings?', ['graham', 'I\u2019m going to have a [[boiled egg]], sat down, in daylight. I\u2019ve thought about it a lot.'], ['priya', 'What time?', '~'], ['graham', 'Whenever I like. That\u2019s the point of it.', '~']]],
    priya: [['Are you going to miss him?', ['priya', 'Don\u2019t. I\u2019ve already had to go and stand in the corridor and read the [[fire extinguisher]].'], ['graham', 'I am sat here, you know.', '~'], ['priya', 'I know you are. That\u2019s the problem.', '~']],
      ['What did Graham say to you on your first day?', ['priya', 'He said, \u201cDon\u2019t touch that.\u201d And then he gave me half his [[pork pie]].'], ['graham', 'It was the smaller half.', '~']]],
    callum: [['Did you sleep today?', ['callum', 'A bit. I dreamt I was doing the [[announcements]], and then I woke up, and I was doing them. Next door banged on the wall.'], ['priya', 'Were the trains on time?', '~'], ['callum', 'All of them.', '~']],
      ['What\u2019s the first thing Graham ever taught you?', ['callum', 'To hold the [[phone]] away from my [[ear]]. He said some of them have already started shouting before you say hello.'], ['graham', 'It\u2019s good advice, that.', '~']]],
  },
};
const left = (g, id) => !!CHATS[night(g)]?.[id] && !(g.s.chats ||= {})[id], sat = g => g.team().filter(u => g.here(u.id) && !u.job && !g.frozen(u) && u.trust >= 22 && g.roomOf(u) === 'control'), could = g => sat(g).filter(u => left(g, u.id));

// ---------- getting ahead ----------
const PREP = {
  graham: ['Get the spares out', ['I\u2019ll get the spare breakers out, then. They\u2019re no good in the cupboard.', 'I\u2019ll put the torch where I can find it. That\u2019s half the job.', 'I\u2019ll count the fuses. Somebody\u2019s got to, and it\u2019s always me.', 'I\u2019ll go through the fault book while it\u2019s quiet. It\u2019s a good read. Nobody comes out of it well.', 'I\u2019ll get my tools out from under Callum\u2019s coat.'], ['That\u2019s what I got the spares out for. Hang on.', 'I\u2019ve got that ready. Give me a second.', 'Already done it. You\u2019re welcome.', 'I had a feeling about that one. It\u2019s done.'], ['The spares are all out already, so I\u2019ve got a minute.', 'I did my bit earlier. What else?', 'I\u2019m ahead of myself. It won\u2019t last.']],
  priya: ['Ring round early', ['I\u2019ll ring round now, while they\u2019re all still speaking to me.', 'I\u2019m going to find out who\u2019s awake, so that I don\u2019t have to do it in a panic.', 'I\u2019ll ring a few people now, and be lovely. Then I\u2019ve got something to lose later.', 'I\u2019ll see who\u2019s on their days off and pretending not to hear the phone.', 'I\u2019m making a list of who owes me. It\u2019s two pages.'], ['I rang them earlier. They\u2019re sat there waiting for me.', 'I\u2019ve already asked about that. See? I do plan things.', 'That\u2019s done. I did it while you were all looking at the kettle.', 'I\u2019ve got somebody for that. They\u2019ve had their shoes on for an hour.'], ['I did all my ringing round earlier, so I can do this as well.', 'I\u2019m ahead, for once in my life. Go on.', 'I\u2019ve got time for that. I know. I\u2019m as surprised as you are.']],
  callum: ['Write some announcements', ['I\u2019ll write some announcements out. I\u2019m better when I\u2019ve got them written down.', 'I\u2019ll do the sorry ones first. We always need the sorry ones.', 'I\u2019ll write a few now. I\u2019ve only used \u201cunfortunately\u201d once tonight.', 'I\u2019ll do some nice ones, in case we get to say something nice.', 'I\u2019ll have a go at one without \u201csorry\u201d in it. I don\u2019t think I can.'], ['I\u2019ve already written that one. I\u2019ve got it here.', 'I did that one earlier. I\u2019ve only got to press the button.', 'I\u2019ve got one for that! I\u2019ve actually got one for that.', 'It\u2019s written. It\u2019s got a \u201csorry\u201d in it. I did try.'], ['I\u2019ve got all my announcements written, so I can do something else as well.', 'I\u2019m not behind! I\u2019m never not behind. What do you need?', 'I\u2019ve done mine. I can do another one.']],
};
const prep = id => ({ name: PREP[id][0], min: 2, text: 'Gets ahead while it\u2019s quiet. It\u2019s one extra go, and you can use it whenever you like.', why: () => '',
  async run(g, u) { u.set = true; (g.stats.prep ||= 0, g.stats.prep++); g.trust(u, 1); await g.say(id, g.vary('prep' + id, PREP[id][1])); g.io.hint?.('ahead'); } });
// Using it. On Night Three that's the next job they pick up, done in half the time.
export async function useIt(g, u, quiet) { u.set = false; g.stats.ahead = (g.stats.ahead || 0) + 1; if (!quiet) await g.say(u.id, g.vary('more' + u.id, PREP[u.id][3]), { auto: 'quip' }); }
export const gotIt = (g, u) => g.vary('set' + u.id, PREP[u.id][2]);

// ---------- the toilet ----------
// They walk out, and they walk back in. The clock runs on in between, and whoever's left can talk about them.
export async function nip(g, id, mins = 4, between) {
  const u = g.unit(id); if (!g.here(id) || g.frozen(u) || u.fading || g.roomOf(u) !== 'control') return false; await g.walkTo(id, 'landing'); g.io.goDown?.(id); u.outside = true; u.active = false; u.nipped = true;
  await between?.(g); await g.pass(g.s.t + mins); u.outside = u.nipped = false; u.active = true; u.pos = [...M.SPOTS.landing]; g.io.sync(g); await g.io.climb?.(id); await g.walkTo(id, HOME[id]); u.face = [0, -1]; g.io.sync(g); return true;
}
const DOWN = ['the hand dryer\u2019s already warm. nobody else has been down here', 'the light\u2019s on a sensor. it goes off before you\u2019ve finished, and you have to wave at it', 'somebody\u2019s left a tap running. you turn it off. it\u2019s a long way back up', 'it\u2019s the quietest room in the building. you stay a minute longer than you need to'];
const BACK = { priya: ['Did you wash your hands?', 'I thought you\u2019d gone home.', 'Is there any paper left?'], callum: ['I was starting to think that we\u2019d have to send somebody.', 'Nobody rang. I did watch the phone, though.', 'Was the light working?'], graham: ['Better?', 'You want to go before you need to. That\u2019s what I do.', 'You\u2019ve missed nothing.'] };

export const QUIET = {
  natter: { name: 'Have a chat', min: 2, text: 'Talk to one of them about nothing much. They\u2019ll tell you something true. Write down who said it, and what.', why: () => '',
    async run(g, u, cmd) {
      const l = could(g), id = cmd?.target || (l.length > 1 ? await g.io.pickPerson(l.map(x => x.id), 'Who do you want to talk to?', g) : l[0]?.id); if (!id || !left(g, id)) return false;
      const [q, ...a] = g.pick(CHATS[night(g)][id]); g.s.chats[id] = true; await g.say('you', q, { auto: true });
      for (const [who, t, o] of a) if (who === id || g.here(who) && g.roomOf(g.unit(who)) === 'control') await g.say(who, t, o === '~' ? { auto: 'quip' } : undefined); else if (o === '~') break; // nobody to chip in, so there's nothing to answer either
      g.trust(id, 4); g.fear(id, -10); g.conf(1.5); g.stats.chats = (g.stats.chats || 0) + 1;
    } },
  spares: prep('graham'), ringround: prep('priya'), scripts: prep('callum'),
  loo: { name: 'Nip to the toilet', min: 4, text: 'It\u2019s at the bottom of the stairs. Everybody can manage without you for four minutes.', why: g => g.s.relief.on && g.s.relief.room !== 'roof' ? 'Not with that out there' : '',
    async run(g, u) {
      const s = g.s, n = s.loos = (s.loos || 0) + 1; s.looAt = s.cups || 0; await g.walkTo('you', 'landing'); g.io.goDown?.('you'); await g.io.wait(1500); g.io.caption(g.vary('loo', DOWN), n % 4 === 1 ? 'dark' : 'soft'); await g.io.wait(3000);
      u.pos = [...M.SPOTS.landing]; await g.io.climb?.('you'); await g.walkTo('you', 'duty'); u.face = [0, -1]; g.io.sync(g); g.conf(3); const w = sat(g)[0]; if (w) await g.say(w.id, g.vary('looback' + w.id, BACK[w.id]), { auto: 'quip' });
    } },
};
export const needsIt = g => (g.s.cups || 0) - (g.s.looAt || 0) >= 2;
// One go with nothing in it, for the parts of a night that are mostly people talking. Have a chat, have a coffee, or get ahead.
export async function rest(g) {
  const s = g.s, n = g.stats.turns; if (s.over || !quietNow(g)) return; for (const u of Object.values(s.units)) if (u.active && !u.job) u.ready = s.t; g.io.hint?.('rest'); await g.phase({ until: s.t + 9, done: g => g.stats.turns > n, quiet: true, rest: true });
}
// What goes on the end of somebody's list.
export function quietList(g, u) {
  const q = quietNow(g); if (u.id === 'you') return [...(q && could(g).length ? ['natter'] : []), ...(!g.boss && !g.s.flags.early && !g.s.atGate && needsIt(g) && g.roomOf(u) === 'control' ? ['loo'] : [])];
  return q && !u.set ? [{ graham: 'spares', priya: 'ringround', callum: 'scripts' }[u.id]] : [];
}
