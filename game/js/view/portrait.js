// Placeholder portraits, drawn in code. Painted ones replace these at step 3.
import { PEOPLE } from '../content/people.js';
const HAIR = {
  you: 'M22 40 Q22 14 50 14 Q78 14 78 40 L74 32 Q60 22 40 26 Q28 28 26 38Z', graham: 'M24 44 Q20 30 27 24 L30 34 Q29 40 28 48Z M76 44 Q80 30 73 24 L70 34 Q71 40 72 48Z M34 19 Q50 11 66 19 Q50 17 34 19Z',
  priya: 'M18 74 Q14 12 50 12 Q86 12 82 74 L74 74 Q80 40 66 30 Q50 34 34 30 Q20 42 26 74Z', callum: 'M22 38 Q18 20 34 16 Q36 8 50 12 Q66 6 72 18 Q82 24 78 40 L72 30 Q62 32 56 25 Q44 33 28 30Z',
  maureen: 'M18 56 Q8 40 20 26 Q26 8 50 10 Q74 8 80 26 Q92 40 82 56 Q78 44 74 34 Q50 24 26 34 Q22 44 18 56Z', wendy: 'M22 42 Q20 14 50 14 Q80 14 78 42 L75 34 Q50 24 25 34Z M58 12 a9 9 0 1 1 .1 0Z', dez: 'M24 34 Q24 12 50 12 Q76 12 76 34 L82 34 L82 37 L22 37 L22 34Z', ellen: 'M22 60 Q18 14 50 14 Q82 14 78 60 L73 38 Q52 34 44 24 Q36 34 27 38Z',
};
export function portrait(id, mood = 'calm', o = {}) {
  if (id === 'relief' || !PEOPLE[id]) return `<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#0b0a0d"/><path d="M50 18c14 0 20 12 20 26 0 12-6 20-10 24 18 4 28 14 30 32H10c2-18 12-28 30-32-4-4-10-12-10-24 0-14 6-26 20-26Z" fill="#000"/></svg>`;
  if (o.hidden) return `<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#1b1920"/><text x="50" y="62" text-anchor="middle" font-size="34" fill="#6b6570" font-family="Georgia">?</text></svg>`;
  const p = PEOPLE[id], w = o.wrong, m = { steady: [0, -1, 0], calm: [0, 0, 1], unsure: [2, 1, -1], shaken: [5, 3, -3], scared: [5, 3, -4], cold: [-3, -1, -2] }[mood] || [0, 0, 0];
  const [brow, lid, mouth] = m, eo = mood === 'shaken' || mood === 'scared' ? 5.4 : 4.2, ey = 50, look = o.look || 0, shade = mood === 'shaken' || mood === 'scared' ? 0.28 : 0.1;
  const mth = w ? 'M38 71 Q50 71 62 71' : `M42 ${71 - mouth * 0.4} Q50 ${71 + mouth * 1.5} 58 ${71 - mouth * 0.4}`;
  const eye = (x, s) => w ? `<ellipse cx="${x}" cy="${ey + s}" rx="5" ry="4.6" fill="#0c0a0c"/>` : `<ellipse cx="${x}" cy="${ey}" rx="5" ry="${eo * 0.72}" fill="#efe8dc"/><circle cx="${x + look}" cy="${ey + 0.4}" r="2.5" fill="#2a211f"/>`;
  return `<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="${w ? '#23202a' : '#4a4650'}"/><path d="M0 100V70Q50 40 100 70V100Z" fill="#000" opacity=".12"/>
  <path d="M10 100Q12 82 36 78L64 78Q88 82 90 100Z" fill="${p.colour}"/><path d="M40 66H60V82Q50 90 40 82Z" fill="${p.skin}"/><path d="M40 70H60V76Q50 82 40 76Z" fill="#000" opacity=".18"/>
  <path d="M26 44Q26 18 50 18Q74 18 74 44Q74 66 60 76Q50 82 40 76Q26 66 26 44Z" fill="${p.skin}"/><path d="M50 18Q74 18 74 44Q74 66 60 76Q54 80 50 80Q66 60 62 40Q58 24 50 18Z" fill="#000" opacity="${shade}"/>
  ${eye(39, 0)}${eye(61, w ? 3 : 0)}<path d="M32 ${43 + brow * -0.2 + lid * 0.2} Q39 ${40 - Math.abs(brow) * 0.3} 45 ${43 - brow * 0.7}" stroke="${p.hair}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M68 ${43 + brow * -0.2 + lid * 0.2} Q61 ${40 - Math.abs(brow) * 0.3} 55 ${43 - brow * 0.7}" stroke="${p.hair}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path d="M50 52 Q53 60 48.5 62" stroke="#000" stroke-opacity=".28" stroke-width="1.6" fill="none"/><path d="${mth}" stroke="#5b2f2a" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="${HAIR[id] || HAIR.you}" fill="${p.hair}"/>${mood === 'shaken' ? '<path d="M31 57q3 3 7 1M62 58q4 2 7-1" stroke="#000" stroke-opacity=".25" stroke-width="1.6" fill="none"/>' : ''}</svg>`;
}
