// What the tunnel shows, one for each bit of the story. shot is where you're looking and from how far off: [along, up, across, distance].
// want is how far the front of the line should have got. 0 is the front coach's door, and 84 is everybody up on the street.
export const TUNNEL = {
  train: { shot: [20, 1.4, 0.3, 28], want: -1, man: null, lights_: false, toward: 0, left: null, lost: false, empty: false, nolight: false, follow: false, ex: 31.2, ez: -1.2, ef: [-1, 0.4], exp: 2.35 },
  back: { shot: [8.5, 1.5, 0.3, 17], ex: 11.6, ez: -1.5, ef: [-1, 0.1] },
  light: { shot: [39, 1.5, 0, 24], lights_: true, ex: 31.6, ez: 0.6, ef: [1, -0.1], exp: 2.05 },
  toward: { lights_: true, toward: 0.5, order: 'first', follow: true, shot: [39, 1.5, 0, 23] },
  turned: { lights_: false, toward: 0, want: -1, follow: false, shot: [27, 1.4, 0, 19], ex: 31.2, ez: -1.2, ef: [-1, 0.2], exp: 2.35 },
  taken: { nolight: true, lights_: false, dark: true, exp: 0.5 },
  given: { nolight: true, lost: true, empty: true, lights_: false, exp: 1.2 },
  down: { shot: [22, 1.4, -0.4, 20], lights_: false, toward: 0, want: 13, pace: 1.5, ex: 31.2, ez: -1.3, ef: [-1, 0.2], follow: false, exp: 2.35 },
  coat: { shot: [5.8, 1.4, 0.8, 12.5], man: 'dark', want: 20, ex: 7.2, ez: -1.3, ef: [-1, 0.9] },
  lamp: { shot: [5.8, 1.4, 0.8, 12.5], man: 'lamp' },
  walk: { shot: [6, 1.5, -0.6, 21], want: 46, pace: 1.9, follow: true },
  quiet: { shot: [-8, 1.5, -0.6, 25], want: 50, pace: 0.8, follow: true },
  steps: { shot: [-25.5, 3.2, -4.4, 24], want: 62, pace: 2.0, follow: false },
  top: { shot: [-31, 5.0, -6.8, 24], want: 104, pace: 6, follow: false, exp: 1.7 },
  below: { shot: [20, 1.4, 0.3, 24], empty: true, want: 104, lost: true, left: [28.6, 1.75, 1.2], man: null, exp: 2.35 },
};
