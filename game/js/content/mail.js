// EMAILS. When you're awake, you read what's there. When you're not, you read what isn't.
// Fairness: the word you've got wrong won't keep still, and you can always read it again. It costs a minute.
import { woozy } from './awake.js';
const on = (g, id) => g.unit(id)?.active && !g.unit(id).outside && !g.unit(id).fading, someone = (g, l) => Object.keys(l).find(id => on(g, id));
const back = async (g, l, o) => { const id = someone(g, l); if (id) await g.say(id, l[id], o); };
// t: earliest minute past 22:00. swap: [what it says, what you see]
export const MAIL = {
  2: [
    { id: 'bag', t: 128, from: 'Lost Property, Pell Street', subj: 'Something of yours', text: 'We\u2019ve got a bag here with your name on it. It\u2019s been very quiet. Can you collect it by Friday?', swap: ['bag', 'bear'], ask: 'How do you answer that?', right: 'Thanks. I\u2019ll pick it up on Friday.', wrong: 'Keep it away from the public. Somebody will be with you shortly.',
      bad: async g => { await back(g, { callum: 'Lost Property have just rung. They want to know why it has to be kept away from the public. It\u2019s a bag.', priya: 'Why have you told Lost Property that somebody\u2019s coming? It\u2019s a bag. Read it again. It\u2019s a bag.', graham: 'Lost Property rang. It\u2019s a bag. B, A, G.' }); g.conf(-3); g.trustAll(-1); } },
    { id: 'kettle', t: 236, from: 'Facilities', subj: 'Your kettle', text: 'The kettle on your floor is due a safety test next week. Please don\u2019t throw it away.', swap: ['don\u2019t', 'do'], ask: 'What do you do about the kettle?', right: 'Leave it where it is.', wrong: 'Put it in the bin.',
      bad: async g => { g.s.flags.kettle = 'bin'; await back(g, { priya: 'Who\u2019s put the kettle in the bin? The kettle that works? The only kettle?', graham: 'Somebody\u2019s binned the kettle. We\u2019ll be doing it in a saucepan, then.', callum: 'The kettle\u2019s in the bin. I got it out, but the plug\u2019s come off. I can do it in the microwave. It takes longer.' }, { mood: 'cold' }); g.trustAll(-4); } }],
  3: [
    { id: 'fine', t: 48, need: 'callum', from: 'The roster desk', subj: 'Callum Reeve', text: 'Callum has asked for Friday off. There\u2019s cover, so please tell him that he\u2019s fine.', swap: ['fine', 'fired'], ask: 'What do you tell him?', right: 'Callum, you can have Friday off.', wrong: 'Callum. I\u2019m really sorry. It says you\u2019re fired.',
      good: g => g.say('callum', 'Can I? Oh, brilliant. It\u2019s my nan\u2019s birthday. She\u2019s doing a buffet.'), bad: async g => { g.trust('callum', -9); g.fear('callum', 14); await g.say('callum', 'Am I? Oh. All right. Should I finish the shift, or should I go now?', { mood: 'scared' }); await back(g, { priya: 'Give me that. It says \u201cfine\u201d. It says he\u2019s fine. When did you last have a coffee?', graham: 'It says \u201cfine\u201d. Sit down, Callum. Somebody get this one a coffee.' }); } },
    { id: 'chair', t: 152, from: 'Stores', subj: 'Your new chair', text: 'Your new chair has been sent. It should be with you by the weekend.', swap: ['sent', 'sat in'], ask: 'Anything to say to that?', right: 'Thanks. The old one squeaks.', wrong: 'Who by?',
      bad: async g => { await back(g, { graham: 'Stores say nobody\u2019s sat in it. They say it\u2019s in a box.', callum: 'I\u2019ve had a reply for you. It just says \u201cthe van driver\u201d, with a question mark.', priya: 'What have you sent to Stores? \u201cWho by?\u201d Who by what?' }); g.conf(-3); g.fearAll(2); } }],
  4: [
    { id: 'alarm', t: 176, from: 'Facilities', subj: 'Fire alarm test', text: 'The fire alarm will be tested at eleven this morning. Nobody needs to leave the building.', swap: ['needs', 'gets'], ask: 'What do you tell everybody?', right: 'It\u2019s only a test, and it\u2019s after we\u2019ve gone.', wrong: 'Nobody gets to leave the building.',
      bad: async g => { await back(g, { graham: 'Says who?', priya: 'What do you mean, nobody? Give me that. It says \u201cneeds\u201d. Nobody needs to. Don\u2019t do that to me tonight.', callum: 'Not ever? Oh. It says \u201cneeds\u201d. I think it says \u201cneeds\u201d. Can you look again?' }, { mood: 'scared' }); g.fearAll(8); g.trustAll(-3); } },
    { id: 'thanks', t: 300, from: 'Verity Marl', subj: 'This week', text: 'Thank you for this week. I\u2019ve read all your logs, and I\u2019m very glad to have you here.', swap: ['glad', 'sad'], ask: 'How do you answer the director?', right: 'Thank you, Verity. It\u2019s been a long one.', wrong: 'I understand. I\u2019ll clear my desk at six.',
      bad: async g => { await g.say('verity', 'Why have you just sent me your notice? I was being nice. I don\u2019t do it often. Go and get yourself a coffee.', { style: 'phone' }); g.conf(-4); } }],
};
export async function mail(g) {
  const s = g.s, f = s.flags; if (f.early || g.only || s.over || !s.phones || s.power === 'off' || s.atGate || s.relief.on && ['control', 'desk'].includes(s.relief.room) || g.roomOf(g.you) !== 'control' || g.team().some(u => u.fading) || s.dawn > 0.2) return;
  if (!g.lull) return;
  const m = (MAIL[s.night] || []).find(m => !(s.mail ||= []).includes(m.id)); if (!m || s.t < m.t) return; if (m.need && !on(g, m.need)) { s.mail.push(m.id); return; } s.mail.push(m.id);
  let wrong = woozy(g) > 0.02 && g.rnd() < 0.55 + woozy(g) * 0.45; const show = () => g.io.mail?.({ ...m, text: wrong ? m.text.replace(m.swap[0], '\u0001' + m.swap[1] + '\u0002') : m.text }, g); g.stats.mail = (g.stats.mail || 0) + 1; g.io.fx('mail'); await show(); let r, n = 0;
  do { r = await g.decide({ id: 'mail_' + m.id, pure: true, prompt: m.ask, options: [{ id: wrong ? 'wrong' : 'right', s: wrong ? m.wrong : m.right }, ...(n ? [] : [{ id: 'again', s: 'Read it again.' }]), { id: 'leave', s: 'Leave it until the morning.' }] }); if (r === 'again') { n++; await g.pass(s.t + 1); if (wrong) g.conf(2); wrong = false; await show(); } } while (r === 'again');
  await g.io.mail?.(null, g); if (r === 'wrong') { g.stats.misread = (g.stats.misread || 0) + 1; await m.bad(g); } else if (r === 'right') { g.conf(1); await m.good?.(g); } return true;
}
