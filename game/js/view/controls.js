// The controls page: a keyboard, a mouse and a controller, drawn as plain shapes. Press something and it lights up.
const U = 54, G = 5; // one key, and the gap between keys
// What you want to do, and what does it. Point at one and its keys light up on the drawing.
const WHAT = [
  ['go', 'Talking and choosing', [['Next, or OK', ['Space', 'Enter'], 'Space Enter m0'], ['Choose an answer', ['1', '9'], [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => 'Digit' + n).join(' ') + ' m0', 'to'], ['Back', ['Esc'], 'Escape Backspace']]],
  ['open', 'Your desk', [['Notebook', ['N'], 'KeyN'], ['Switch map', ['Tab'], 'Tab'], ['CCTV', ['C'], 'KeyC'], ['What now?', ['H'], 'KeyH']]],
  ['move', 'Your team', [['Change person', ['\u2190', '\u2192'], 'ArrowLeft ArrowRight m0'], ['Move', ['M'], 'KeyM'], ['Menus and squares', ['Arrows'], 'ArrowLeft ArrowUp ArrowDown ArrowRight m0'], ['Carry on', ['0'], 'Digit0']]],
  ['look', 'Looking round', [['Turn', ['Q', 'E'], 'KeyQ KeyE m0', '', 'or drag'], ['Tilt', ['R', 'F'], 'KeyR KeyF m0', '', 'or drag'], ['Slide', ['W', 'A', 'S', 'D'], 'KeyW KeyA KeyS KeyD m2', '', 'or right-drag'], ['Zoom', ['Z', 'X'], 'KeyZ KeyX mw', '', 'or wheel']]],
];
// [code, printed on it, width, group, what it does]
const ROWS = [
  [['Escape', 'Esc', 1, 'go', 'back']],
  [['Backquote', '`', 1], ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => ['Digit' + n, String(n), 1, 'go', '']), ['Digit0', '0', 1, 'move', 'carry on'], ['Minus', '-', 1], ['Equal', '=', 1], ['Backspace', '\u27F5', 2, 'go', 'back']],
  [['Tab', 'Tab', 1.5, 'open', 'switch map'], ['KeyQ', 'Q', 1, 'look', 'turn'], ['KeyW', 'W', 1, 'look', 'slide'], ['KeyE', 'E', 1, 'look', 'turn'], ['KeyR', 'R', 1, 'look', 'tilt'], ...'TYUIOP'.split('').map(k => ['Key' + k, k, 1]), ['BracketLeft', '[', 1], ['BracketRight', ']', 1]],
  [['CapsLock', '', 1.75], ['KeyA', 'A', 1, 'look', 'slide'], ['KeyS', 'S', 1, 'look', 'slide'], ['KeyD', 'D', 1, 'look', 'slide'], ['KeyF', 'F', 1, 'look', 'tilt'], ['KeyG', 'G', 1], ['KeyH', 'H', 1, 'open', 'help'], ...'JKL'.split('').map(k => ['Key' + k, k, 1]), ['Semicolon', ';', 1], ['Quote', '\u2019', 1], ['Backslash', '#', 1]],
  [['ShiftLeft', '', 1.25], ['IntlBackslash', '\\', 1], ['KeyZ', 'Z', 1, 'look', 'closer'], ['KeyX', 'X', 1, 'look', 'further'], ['KeyC', 'C', 1, 'open', 'CCTV'], ['KeyV', 'V', 1], ['KeyB', 'B', 1], ['KeyN', 'N', 1, 'open', 'notes'], ['KeyM', 'M', 1, 'move', 'move'], ['Comma', ',', 1], ['Period', '.', 1], ['Slash', '/', 1], ['ShiftRight', '', 2.75]],
  [['ControlLeft', '', 1.25], ['MetaLeft', '', 1.25], ['AltLeft', '', 1.25], ['Space', 'Space', 6.25, 'go', 'next, OK'], ['AltRight', '', 1.25], ['MetaRight', '', 1.25], ['ContextMenu', '', 1.25], ['ControlRight', '', 1.25]],
];
function cap(x, y, [code, t, w, grp, does = '', h = 1]) {
  const W = w * U - G, H = h * U - G, cx = x + W / 2, big = t.length > 1 && !/[\u27F5]/.test(t), cy = does ? y + H * (h > 1 ? 0.42 : 0.44) : y + H / 2 + 6;
  return `<g class="cap ${grp || ''}" data-key="${code}"><rect class="side" x="${x}" y="${y + 3}" width="${W}" height="${H}" rx="7"/><rect class="top" x="${x}" y="${y}" width="${W}" height="${H - 3}" rx="7"/>${t ? `<text class="${big ? 'nm' : 'lt'}" x="${cx}" y="${cy}">${t.replace('<', '&lt;')}</text>` : ''}${does ? `<text class="do" x="${cx}" y="${y + H - 11 - (h > 1 ? 22 : 0)}">${does}</text>` : ''}</g>`;
}
const arrow = (code, x, y, d) => `<g class="cap move" data-key="${code}"><rect class="side" x="${x}" y="${y + 3}" width="${U - G}" height="${U - G}" rx="7"/><rect class="top" x="${x}" y="${y}" width="${U - G}" height="${U - G - 3}" rx="7"/><path class="ar" transform="translate(${x + (U - G) / 2} ${y + (U - G) / 2 - 1}) rotate(${d})" d="M-9 5L0-7L9 5Z"/></g>`;

export function keyboard() {
  let s = '', y = 4; ROWS.forEach((r, i) => { let x = 2; for (const k of r) { s += cap(x, y, k); x += k[2] * U; } y += i ? U : U + 10; });
  { const x0 = 2 + 13.5 * U, x1 = 2 + 13.75 * U, x2 = 2 + 15 * U - G, y0 = 4 + U * 2 + 10, y1 = y0 + U - G, y2 = y0 + U * 2 - G, L = d => `M${x0 + 7} ${y0 + d}H${x2 - 7}q7 0 7 7V${y2 + d - 10}q0 7-7 7H${x1 + 7}q-7 0-7-7V${y1 + d + 1}q0-4-4-4H${x0 + 7}q-7 0-7-7V${y0 + d + 7}q0-7 7-7Z`; // a British Enter key is an L
    s += `<g class="cap go" data-key="Enter"><path class="side" d="${L(6)}"/><path class="top" d="${L(0)}"/><text class="nm" x="${(x1 + x2) / 2}" y="${y0 + 46}">Enter</text><text class="do" x="${(x1 + x2) / 2}" y="${y0 + 66}">next, OK</text></g>`; }
  const ax = 15 * U + 24, ay = 4 + U * 4 + 10;
  s += arrow('ArrowUp', ax + U, ay, 0) + arrow('ArrowLeft', ax, ay + U, -90) + arrow('ArrowDown', ax + U, ay + U, 180) + arrow('ArrowRight', ax + U * 2, ay + U, 90);
  s += `<g class="mouse" transform="translate(${ax + 22} 44) scale(1.24)"><path class="body" d="M46 0C76 0 90 22 90 52V76C90 104 72 120 46 120S2 104 2 76V52C2 22 16 0 46 0Z"/><path class="btn look" data-key="m0" d="M44 2C18 3 4 22 4 50V54H44Z"/><path class="btn look" data-key="m2" d="M48 2C74 3 88 22 88 50V54H48Z"/><rect class="whl look" data-key="mw" x="40" y="16" width="12" height="28" rx="6"/></g>`;
  return `<svg class="kb" viewBox="0 0 ${ax + U * 3} ${y + 4}" role="img" aria-label="A keyboard and a mouse. The list underneath says what each key does.">${s}</svg><div class="what">${WHAT.map(([g, h, l]) => `<div class="${g}"><h3>${h}</h3><ul>${l.map(([t, k, lit, to, or]) => `<li data-lit="${lit}"><span>${t}</span><em>${k.map(x => `<kbd>${x}</kbd>`).join(to ? ` ${to} ` : '')}${or ? `<small>${or}</small>` : ''}</em></li>`).join('')}</ul></div>`).join('')}</div>`;
}

const GL = { xbox: { f: ['A', 'B', 'X', 'Y'], s: ['LB', 'RB', 'LT', 'RT'] }, ps: { f: ['\u2715', '\u25CB', '\u25A1', '\u25B3'], s: ['L1', 'R1', 'L2', 'R2'] } };
export function controller(kind) {
  const L = GL[kind], F = [[612, 224], [640, 196], [584, 196], [612, 168]], grp = ['go', 'go', 'open', 'open'], word = ['Next, or OK', 'Back', 'Notebook', 'Switch map'];
  const face = F.map(([x, y], i) => `<g class="pb ${grp[i]}" data-pad="${i}"><circle cx="${x}" cy="${y}" r="15.5"/><text x="${x}" y="${y + 6}">${L.f[i]}</text></g>`).join('');
  const list = [3, 1, 0, 2].map((i, n) => `<g class="pb ${grp[i]}" data-pad="${i}"><circle cx="764" cy="${152 + n * 34}" r="13"/><text x="764" y="${157.5 + n * 34}">${L.f[i]}</text></g><text class="big s" x="788" y="${158 + n * 34}">${word[i]}</text>`).join('');
  const lead = (d, x, y, g) => `<path class="ln ${g}" d="${d}"/><circle class="dot ${g}" cx="${x}" cy="${y}" r="4"/>`;
  return `<svg class="gp" viewBox="0 0 1000 462" role="img" aria-label="A controller. ${L.f[0]}: next, or OK. ${L.f[1]}: back. ${L.f[2]}: notebook. ${L.f[3]}: switch map. Left stick or direction pad: move the marker, or move through menus. Right stick: turn and tilt the view. Press the right stick in: CCTV. ${L.s[0]} and ${L.s[1]}: turn the view. ${L.s[2]}: zoom out. ${L.s[3]}: zoom in. Menu button: settings. The small button on its left: what now?">
    <g class="tr look" data-pad="6"><path d="M352 92C352 58 372 44 398 44C424 44 432 60 434 92Z"/><text x="394" y="78">${L.s[2]}</text></g><g class="tr look" data-pad="7"><path d="M648 92C648 58 628 44 602 44C576 44 568 60 566 92Z"/><text x="606" y="78">${L.s[3]}</text></g>
    <g class="tr look" data-pad="4"><path d="M338 126C346 104 366 96 394 96H446C450 104 450 112 448 120L360 134Z"/><text x="396" y="111">${L.s[0]}</text></g><g class="tr look" data-pad="5"><path d="M662 126C654 104 634 96 606 96H554C550 104 550 112 552 120L640 134Z"/><text x="604" y="111">${L.s[1]}</text></g>
    <path class="body" d="M372 128C400 114 440 112 462 120H538C560 112 600 114 628 128C672 150 702 240 714 318C722 374 700 408 668 404C634 399 616 352 590 324C578 312 560 308 540 308H460C440 308 422 312 410 324C384 352 366 399 332 404C300 408 278 374 286 318C298 240 328 150 372 128Z"/>
    <circle class="well" cx="390" cy="196" r="40"/><g class="stk move" data-stick="l"><circle cx="390" cy="196" r="28"/><circle class="in" cx="390" cy="196" r="19"/></g>
    <circle class="well" cx="552" cy="262" r="40"/><g class="stk look" data-stick="r" data-pad="11"><circle cx="552" cy="262" r="28"/><circle class="in" cx="552" cy="262" r="19"/></g>
    <g class="dp move"><path d="M438 232h20v20h20v20h-20v20h-20v-20h-20v-20h20z"/>${[[12, 448, 242, 0], [13, 448, 282, 180], [14, 428, 262, -90], [15, 468, 262, 90]].map(([i, x, y, r]) => `<path class="ar" data-pad="${i}" transform="translate(${x} ${y}) rotate(${r}) scale(.6)" d="M-9 5L0-7L9 5Z"/>`).join('')}</g>
    <g class="mn open" data-pad="8"><rect x="462" y="176" width="22" height="12" rx="6"/></g><g class="mn go" data-pad="9"><rect x="516" y="176" width="22" height="12" rx="6"/></g>${face}
    ${lead('M372 62H268', 372, 62, 'look')}<text class="big e" x="258" y="68">Zoom out</text>${lead('M352 118H268', 352, 118, 'look')}<text class="big e" x="258" y="124">Turn the view</text>${lead('M366 196H268', 366, 196, 'move')}<text class="big e" x="258" y="194">Move the marker,</text><text class="big e" x="258" y="216">or through menus</text>${lead('M421 270H300L268 290', 421, 270, 'move')}<text class="big e" x="258" y="296">Same as the left stick</text>
    ${lead('M628 62H740', 628, 62, 'look')}<text class="big s" x="750" y="68">Zoom in</text>${lead('M648 118H740', 648, 118, 'look')}<text class="big s" x="750" y="124">Turn the view</text><path class="ln go" d="M664 196H724M740 146h-8q-8 0-8 8v44M740 260h-8q-8 0-8-8v-56"/>${list}
    ${lead('M473 174V34', 473, 182, 'open')}<text class="big m" x="462" y="24">What now?</text>${lead('M527 174V34', 527, 182, 'go')}<text class="big m" x="556" y="24">Settings</text>${lead('M552 288V402', 552, 281, 'look')}<text class="big m" x="552" y="426">Turn and tilt the view.</text><text class="big m" x="552" y="450">Press it in for CCTV.</text></svg>`;
}
export const looksLikePS = id => /054c|dualshock|dualsense|sony|playstation/i.test(id || '');
