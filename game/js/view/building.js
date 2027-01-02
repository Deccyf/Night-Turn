// The noises an old building makes at night. None of them mean anything, nobody mentions them, and there's never a caption,
// because a caption is for something you need to know. They only get a bit less ordinary as a night goes on.
// Never footsteps, and never a voice: those belong to somebody, and people listen out for them.
const AT = { kitchen: [12, 10], corridor: [8, 7], equip: [7, 10], stairs: [3, 8], wall: [24, 2], floor: [20, 11], roof: [12, 3], desk: [23, 5] };
const ORDINARY = [
  ['kitchen', S => S.pipe(2)], ['kitchen', S => S.drip(3 + Math.floor(Math.random() * 3))], ['wall', S => S.radiator()], ['equip', S => S.relay()], ['roof', S => S.settle()], ['corridor', S => S.pipe(1)], ['kitchen', S => S.fridge()],
];
const ODD = [ // the same noises, and something about each of them that isn't quite right
  ['wall', (S, far) => { S.pipe(3, 0.42); far('kitchen', 2100, () => S.pipe(3, 0.42)); }], // three knocks, and three back
  ['kitchen', S => { S.drip(4, 0.9); S.over(5.2, 0.5); }],
  ['desk', S => S.ting()], // a phone that changes its mind
  ['equip', S => { S.relay(); S.over(4, 0.06); }], // everything stops, and then it carries on
  ['stairs', S => S.settle(0.8)], ['roof', S => S.scrape()],
];
const WRONG = [
  ['floor', S => { S.over(4.5, 0.08); S.pipe(3, 0.62); }], ['corridor', (S, far) => { S.pipe(2, 0.5); far('equip', 1500, () => S.pipe(2, 0.5)); far('floor', 3100, () => S.pipe(2, 0.5)); }], // it's going round the room
  ['desk', S => { S.ting(); S.over(3, 0.1); }], ['stairs', S => S.scrape()], ['roof', S => { S.over(3.4, 0.05); S.settle(0.6); }],
];
export const Building = {
  // Every half a second. Most of the time it does nothing.
  buildingNoise(now) {
    const g = this.g, S = this.snd; if (!g || !S.on || this.titleOn || this.paused || g.s.over || document.hidden || this.sc.map !== 'room' || this.sc.place || g.boss) { this._bn = now + 9000; return; }
    if (now < (this._bn ?? (this._bn = now + 12000))) return;
    const s = g.s, early = s.flags.early, on = s.relief.on && s.power !== 'main', lvl = early || s.chapter >= 6 ? 0 : on ? 2 : s.chapter >= 3 || s.night > 1 && s.chapter >= 2 ? 1 : 0;
    this._bn = now + (lvl === 2 ? 11000 : 17000) + Math.random() * 21000;
    const list = lvl && Math.random() < (lvl === 2 ? 0.7 : 0.45) ? (lvl === 2 ? WRONG : ODD) : ORDINARY, pick = list.filter(x => x !== this._bl), one = this._bl = pick[Math.floor(Math.random() * pick.length)];
    S.from(AT[one[0]], () => one[1](S, (where, ms, f) => setTimeout(() => S.from(AT[where], f), ms)));
  },
};
