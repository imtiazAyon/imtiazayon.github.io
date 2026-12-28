// Small still pictures. The six project icons have two frames each, which the CSS swaps.
import { C, art, box, disc, dot, drawn, line, mix, outlined, rect, type Pix } from './pix.ts';

const key = { K: C.ink, W: C.white, Y: C.yellow, O: C.orange, S: C.skyLight, B: C.blue, G: C.green, '3': C.steel3 };

export const sun = art(`
......K......
......K......
..K.......K..
...KKKKKKK...
..KKYYYYYKK..
...KYYYYYK...
KK.KYYYYYK.KK
...KYYYYYK...
..KKYYYYYKK..
...KKKKKKK...
..K.......K..
......K......
......K......`, key);

export const moon = art(`
....KKKKK....
..KKSSSK.....
.KSSSSK......
.KSSSK...K...
KSSSSK..KYK..
KSSSK....K...
KSSSK........
KSSSSK.......
KSSSSSK....K.
.KSSSSSKKKKK.
.KSSSSSSSSK..
..KKSSSSKK...
....KKKK.....`, key);

export const pause = art(`
KKKK...KKKK
KYYK...KYYK
KYYK...KYYK
KYYK...KYYK
KYYK...KYYK
KYYK...KYYK
KYYK...KYYK
KYYK...KYYK
KYYK...KYYK
KYYK...KYYK
KKKK...KKKK`, key);

export const play = art(`
KKK........
KGGKK......
KGGGGKK....
KGGGGGGKK..
KGGGGGGGGK.
KGGGGGGGGGK
KGGGGGGGGK.
KGGGGGGKK..
KGGGGKK....
KGGKK......
KKK........`, key);

export const envelope = art(`
KKKKKKKKKKKKK
KWKWWWWWWWKWK
KWWKWWWWWKWWK
KWWWKWWWKWWWK
KWWKWKWKWKWWK
KWKWWWKWWWKWK
KKWWWWWWWWWKK
KWWWWWWWWWWWK
KKKKKKKKKKKKK`, key);

/** A git branch, for GitHub. */
export const branch = art(`
.KKK.....KKK.
KOOOK...KYYYK
KOOOK...KYYYK
KOOOK...KYYYK
.KKK.....KKK.
..K.......K..
..K.......K..
..KKKKKKKKK..
..K..........
.KKK.........
KOOOK........
KOOOK........
KOOOK........
.KKK.........`, key);

/** A card with a face, for LinkedIn. */
export const card = art(`
KKKKKKKKKKKKKK
KWWWWWWWWWWWWK
KWWKKKWWWWWWWK
KWKBBBKWKKKKWK
KWKBBBKWWWWWWK
KWWKKKWWKKKKWK
KWKBBBKWWWWWWK
KKBBBBBKKKKWWK
KKBBBBBKWWWWWK
KKKKKKKKKKKKKK`, key);

export const paper = drawn(40, 46, (p) => {
  box(p, 0, 0, 36, 44, C.white);
  rect(p, 36, 3, 2, 42, C.ink);
  rect(p, 3, 44, 35, 1, C.ink);
  rect(p, 5, 5, 26, 2, C.ink);
  rect(p, 5, 9, 18, 2, C.ink);
  for (const y of [15, 18, 21]) rect(p, 5, y, 26, 1, C.steel3);
  // Faces with and without a mask, which is what the paper is about.
  [6, 20].forEach((x, i) => {
    disc(p, x, 25, 11, C.ink);
    disc(p, x + 1, 26, 9, i ? C.skin : C.brownLight);
    rect(p, x + 2, 26, 7, 2, C.ink);
    dot(p, x + 3, 30, C.ink);
    dot(p, x + 7, 30, C.ink);
    if (i) rect(p, x + 4, 33, 3, 1, C.ink);
    else { rect(p, x + 1, 31, 9, 4, C.skyLight); rect(p, x + 1, 31, 9, 1, C.blue); }
    rect(p, x + 3, 38, 6, 2, i ? C.red : C.green);
  });
});

// ---- the six machine learning projects, two frames each ----

const W = 42;
const H = 34;
const frames = (draw: (p: Pix, f: number) => void) => [0, 1].map((f) => drawn(W, H, (p) => draw(p, f)));

/** Three ways of tuning, as three sliders. */
const sliders = frames((p, f) => {
  box(p, 1, 1, 40, 32, C.steel4);
  rect(p, 2, 2, 38, 1, C.steel3);
  [0, 1, 2].forEach((i) => {
    const x = 5 + i * 12;
    const y = [[8, 17, 12], [15, 7, 19]][f][i];
    rect(p, x + 3, 5, 3, 21, C.ink);
    for (let t = 6; t < 26; t += 4) rect(p, x + 7, t, 2, 1, C.steel2);
    box(p, x, y, 9, 6, [C.yellow, C.orange, C.sky][i]);
    rect(p, x + 1, y + 2, 7, 1, C.white);
    rect(p, x + 3, 28, 3, 3, (i + f) % 2 ? C.greenLight : C.greenDark);
  });
});

/** The right paper comes up out of the drawer, then the answer. */
const drawer = frames((p, f) => {
  for (let i = 0; i < 5; i++) box(p, 5 + i * 2, 13 - i, 25, 14, [C.steel2, C.white, C.steel1, C.white, C.steel1][i]);
  const y = f ? 0 : 6;
  box(p, 13, y, 22, 24, C.white);
  rect(p, 17, y + 3, 3, 8, C.red);
  rect(p, 15, y + 5, 7, 3, C.red);
  for (const l of [4, 6, 8]) rect(p, 24, y + l, 8, 1, C.steel3);
  if (f) { line(p, 23, 14, 25, 16, C.green, 2); line(p, 25, 16, 31, 10, C.green, 2); }
  box(p, 1, 19, 40, 14, C.blue);
  rect(p, 2, 20, 38, 1, C.sky);
  box(p, 14, 23, 14, 6, C.white);
  rect(p, 17, 25, 8, 1, C.ink);
});

/** A magnifying glass over a mole. */
const lens = frames((p, f) => {
  box(p, 1, 1, 40, 32, C.brownLight);
  for (const [x, y] of [[5, 6], [33, 5], [36, 21], [6, 25], [30, 28], [12, 4], [37, 12]]) dot(p, x, y, C.brown);
  rect(p, 13, 12, 6, 4, C.brownDark);
  const x = f ? 10 : 6;
  const y = f ? 3 : 5;
  line(p, x + 16, y + 16, x + 21, y + 21, C.ink, 5);
  line(p, x + 17, y + 17, x + 22, y + 22, C.orange, 3);
  disc(p, x, y, 21, C.ink);
  disc(p, x + 1, y + 1, 19, C.steel1);
  disc(p, x + 3, y + 3, 15, C.skyLight);
  disc(p, x + 6, y + 6, 9, C.brownDark);
  rect(p, x + 5, y + 8, 5, 4, C.brownDark);
  rect(p, x + 9, y + 9, 4, 3, C.brown);
  rect(p, x + 5, y + 5, 3, 1, C.white);
  rect(p, x + 5, y + 5, 1, 3, C.white);
});

/** Numbers go forward, gradients come back. */
const graph = frames((p, f) => {
  const nodes: [number, number, number][] = [[1, 2, C.sky], [1, 21, C.sky], [16, 11, C.yellow], [31, 11, C.orange]];
  const edge = (a: number, b: number) => {
    const [ax, ay] = nodes[a];
    const [bx, by] = nodes[b];
    line(p, ax + 4, ay + 4, bx + 4, by + 4, C.ink, 3);
    if (f) line(p, ax + 5, ay + 5, bx + 5, by + 5, C.red);
  };
  edge(0, 2); edge(1, 2); edge(2, 3);
  nodes.forEach(([x, y, c]) => { disc(p, x, y, 11, C.ink); disc(p, x + 1, y + 1, 9, c); });
  rect(p, 19, 16, 5, 1, C.ink); rect(p, 21, 14, 1, 5, C.ink);
  const at = f ? [27, 10] : [10, 13];
  rect(p, at[0], at[1], 3, 3, f ? C.red : C.white);
  rect(p, 34, 14, 5, 5, C.white); rect(p, 35, 15, 3, 3, f ? C.red : C.ink);
});

/** Swedish in, English out. */
const bubbles = frames((p, f) => {
  const write = (x: number, y: number, rows: string, c: number) =>
    rows.split(' ').forEach((r, j) => [...r].forEach((b, i) => b === '1' && rect(p, x + i * 2, y + j * 2, 2, 2, c)));
  box(p, 1, 1 + f, 27, 18, C.blue);
  rect(p, 5, 18 + f, 5, 1, C.blue); rect(p, 4, 19 + f, 5, 1, C.ink); rect(p, 5, 19 + f, 3, 1, C.blue); rect(p, 4, 20 + f, 3, 2, C.ink); rect(p, 5, 19 + f, 1, 2, C.blue);
  write(4, 5 + f, '1010111001 1010100001 1110110001 1010100101 1010111011', C.yellow);
  box(p, 18, 15 - f, 23, 15, C.white);
  rect(p, 32, 29 - f, 5, 1, C.white); rect(p, 33, 30 - f, 5, 1, C.ink); rect(p, 34, 30 - f, 3, 1, C.white); rect(p, 35, 31 - f, 3, 2, C.ink); rect(p, 36, 30 - f, 1, 2, C.white);
  write(23, 18 - f, '1010111 1010010 1110010 1010010 1010111', C.ink);
});

/** A log file with the bad lines marked, and a lock. */
const lock = frames((p, f) => {
  box(p, 1, 1, 40, 31, C.ink, C.ink);
  rect(p, 2, 2, 38, 5, C.steel2);
  [C.red, C.yellow, C.green].forEach((c, i) => rect(p, 4 + i * 4, 3, 2, 2, c));
  const widths = [14, 20, 11, 17, 9, 15, 19];
  for (let i = 0; i < 6; i++) {
    const bad = (i + f) % 3 === 1;
    rect(p, 5, 10 + i * 4, 2, 1, C.steel3);
    rect(p, 9, 10 + i * 4, widths[(i + f) % 7], 1, bad ? C.red : C.greenLight);
    if (bad) rect(p, 9, 11 + i * 4, widths[(i + f) % 7], 1, C.red);
  }
  rect(p, 26, 11, 11, 9, C.ink); rect(p, 27, 12, 9, 8, C.steel1); rect(p, 29, 14, 5, 6, C.ink);
  box(p, 23, 18, 17, 13, C.yellow);
  rect(p, 24, 19, 15, 1, C.yellowLight);
  rect(p, 30, 22, 3, 3, C.ink); rect(p, 31, 25, 1, 3, C.ink);
});

export const projects = { sliders, drawer, lens, graph, bubbles, lock };

/** A cat asleep; the second frame breathes in. */
export const cat = [0, 1].map((f) =>
  outlined(drawn(22, 11, (p) => {
    const c = C.orange;
    rect(p, 3, 4 - f, 13, 6 + f, c); rect(p, 5, 3 - f, 9, 1, c);
    rect(p, 1, 7, 3, 3, c); rect(p, 0, 9, 14, 1, c);
    rect(p, 13, 4, 8, 6, c); dot(p, 13, 3, c); dot(p, 14, 3, c); dot(p, 19, 3, c); dot(p, 20, 3, c);
    rect(p, 15, 7, 2, 1, C.ink); rect(p, 18, 7, 2, 1, C.ink); rect(p, 17, 8, 1, 1, C.pink);
    for (const x of [6, 9, 12]) rect(p, x, 4 - f, 1, 3, C.orangeDark);
    rect(p, 1, 8, 8, 1, mix(c, C.orangeDark, 0.6));
  })),
);
