// What drives past in Dhaka. Everything faces right; the frame turns the wheels.
import { C, box, disc, dot, drawn, line, poly, rect, type Pix } from './pix.ts';

function wheel(p: Pix, x: number, y: number, d: number, f: number, hub: number = C.steel2) {
  disc(p, x, y, d, C.ink);
  disc(p, x + 2, y + 2, d - 4, C.steel4);
  const m = x + (d >> 1);
  const n = y + (d >> 1);
  rect(p, m - (d % 2 ? 0 : 1), n - (d % 2 ? 0 : 1), d % 2 ? 1 : 2, d % 2 ? 1 : 2, hub);
  if (f) { dot(p, m - 1, n - 1, hub); dot(p, m + 1, n + 1, hub); } else { dot(p, m + 1, n - 1, hub); dot(p, m - 1, n + 1, hub); }
}

/** A bicycle-like wheel with spokes. */
function spokes(p: Pix, x: number, y: number, d: number, f: number, fill: number) {
  disc(p, x, y, d, C.ink);
  disc(p, x + 1, y + 1, d - 2, fill);
  const r = d >> 1;
  const m = x + r;
  const n = y + r;
  const k = Math.round(r * 0.6);
  if (f) { line(p, m - k, n - k, m + k, n + k, C.ink); line(p, m + k, n - k, m - k, n + k, C.ink); }
  else { line(p, m, y, m, y + d - 1, C.ink); line(p, x, n, x + d - 1, n, C.ink); }
  rect(p, m - 1, n - 1, 3, 3, C.ink);
}

/** The green three-wheeler everyone calls a CNG. */
export const cng = [0, 1].map((f) => drawn(44, 33, (p) => {
  // Body and roof.
  poly(p, [[3, 27], [3, 7], [7, 2], [30, 2], [39, 15], [42, 17], [42, 27]], C.ink);
  poly(p, [[4, 26], [4, 8], [7.5, 3], [29.5, 3], [38, 15], [41, 18], [41, 26]], C.green);
  poly(p, [[4, 8], [7.5, 3], [29.5, 3], [32, 7], [32, 8]], C.greenDark);
  rect(p, 5, 6, 26, 1, C.greenLight);
  // The cage doors and the driver behind the windscreen.
  box(p, 6, 9, 12, 11, C.steel5);
  for (let x = 8; x < 17; x += 2) rect(p, x, 10, 1, 9, C.steel3);
  rect(p, 7, 14, 10, 1, C.steel3);
  box(p, 19, 9, 11, 16, C.skyLight);
  rect(p, 21, 12, 5, 6, C.skin); rect(p, 21, 11, 5, 3, C.ink); rect(p, 20, 18, 8, 6, C.blue); rect(p, 26, 19, 4, 2, C.skin);
  poly(p, [[31, 9], [32, 9], [36.5, 16], [31, 16]], C.white);
  rect(p, 4, 22, 14, 2, C.yellow);
  box(p, 38, 18, 5, 4, C.yellow);
  rect(p, 2, 23, 2, 3, C.red);
  rect(p, 1, 26, 42, 2, C.ink);
  wheel(p, 6, 22, 10, f); wheel(p, 31, 22, 10, f);
}));

/** A cycle rickshaw with a painted hood. */
export const rickshaw = [0, 1].map((f) => drawn(62, 40, (p) => {
  // Hood: folding ribs, flowers along the edge.
  poly(p, [[3, 25], [3, 14], [8, 6], [16, 3], [26, 4], [27, 8], [20, 10], [15, 15], [14, 25]], C.ink);
  poly(p, [[4, 24], [4, 14.5], [8.5, 7], [16, 4], [25, 5], [26, 7], [19.5, 9], [14, 14.5], [13, 24]], C.pink);
  line(p, 5, 17, 13, 17, C.pinkDark); line(p, 7, 10, 15, 13, C.pinkDark); line(p, 15, 5, 19, 9, C.pinkDark);
  for (const [x, y] of [[8, 20], [9, 14], [13, 8], [21, 6]]) { disc(p, x - 1, y - 1, 4, C.yellow); dot(p, x, y, C.red); dot(p, x + 1, y + 1, C.red); }
  // Passenger with an umbrella-bright sari.
  rect(p, 17, 11, 6, 6, C.skin); rect(p, 16, 10, 6, 3, C.ink); rect(p, 16, 12, 2, 6, C.ink); dot(p, 21, 14, C.ink);
  rect(p, 15, 17, 9, 8, C.green); line(p, 16, 17, 22, 23, C.yellow, 2);
  rect(p, 21, 23, 8, 3, C.green); rect(p, 27, 25, 3, 5, C.green);
  // Seat box with its painted panel.
  box(p, 5, 24, 25, 9, C.blue);
  rect(p, 7, 26, 21, 5, C.yellow);
  for (let i = 0; i < 4; i++) { rect(p, 8 + i * 5, 27, 3, 3, i % 2 ? C.orange : C.green); dot(p, 9 + i * 5, 28, C.white); }
  spokes(p, 8, 23, 17, f, C.steel1);
  // The bicycle and the driver.
  spokes(p, 45, 24, 16, f, C.steel1);
  line(p, 28, 31, 40, 31, C.ink, 2); line(p, 40, 31, 50, 18, C.ink, 2); line(p, 36, 19, 40, 31, C.ink, 2); line(p, 37, 20, 49, 20, C.ink, 2);
  line(p, 53, 31, 50, 17, C.ink, 2); rect(p, 47, 15, 7, 2, C.ink); rect(p, 33, 18, 8, 2, C.ink);
  const knee = f ? 25 : 23;
  line(p, 37, 18, 43, knee, C.ink, 5); line(p, 43, knee, 41, 31, C.ink, 4);
  line(p, 37, 18, 42, knee, C.blueDark, 4); line(p, 42, knee + 1, 41, 30, C.skin, 2);
  rect(p, 39, f ? 33 : 31, 5, 2, C.ink);
  poly(p, [[33, 19], [36, 7], [44, 7], [43, 19]], C.ink); poly(p, [[34.5, 18], [37, 8], [43, 8], [42, 18]], C.white);
  line(p, 42, 9, 49, 14, C.ink, 3); line(p, 43, 10, 49, 14, C.skin, 1);
  rect(p, 38, 0, 8, 8, C.ink); rect(p, 39, 1, 6, 6, C.skin); rect(p, 39, 0, 6, 2, C.red); rect(p, 38, 2, 2, 2, C.red); dot(p, 43, 4, C.ink);
}));

/** A painted truck with steel on the back. */
export const truck = [0, 1].map((f) => drawn(92, 48, (p) => {
  // Load.
  for (let r = 0; r < 3; r++) {
    const y = 12 - r * 5;
    box(p, 4 + r * 4, y, 54 - r * 6, 6, C.orange);
    rect(p, 5 + r * 4, y + 1, 52 - r * 6, 1, C.orangeLight);
    rect(p, 5 + r * 4, y + 3, 52 - r * 6, 1, C.orangeDark);
  }
  for (const x of [16, 44]) rect(p, x, 1, 2, 17, C.ink);
  // The painted side.
  box(p, 1, 17, 62, 20, C.yellow);
  rect(p, 2, 18, 60, 1, C.yellowLight);
  box(p, 4, 20, 56, 11, C.blue);
  for (let i = 0; i < 5; i++) {
    const m = 11 + i * 11;
    poly(p, [[m - 5, 25.5], [m + 0.5, 20.5], [m + 6, 25.5], [m + 0.5, 30.5]], i % 2 ? C.pink : C.white);
    disc(p, m - 2, 23, 5, i % 2 ? C.white : C.orange); dot(p, m, 25, C.red);
  }
  for (let i = 0; i < 15; i++) rect(p, 3 + i * 4, 33, 2, 2, [C.red, C.green, C.blue][i % 3]);
  // The cab, with a crown over the windscreen.
  poly(p, [[63, 40], [63, 10], [82, 10], [86, 23], [91, 25], [91, 40]], C.ink);
  poly(p, [[64, 39], [64, 11], [81, 11], [85, 24], [90, 26], [90, 39]], C.yellow);
  poly(p, [[62, 11], [63, 3], [80, 3], [86, 11]], C.ink); poly(p, [[63.5, 10], [64, 4], [79.5, 4], [84, 10]], C.pink);
  for (let x = 66; x < 80; x += 4) rect(p, x, 6, 2, 2, C.yellow);
  poly(p, [[72, 23], [72, 13], [81, 13], [84, 23]], C.ink); poly(p, [[73, 22], [73, 14], [80, 14], [82.5, 22]], C.skyLight);
  rect(p, 74, 16, 4, 5, C.skin); rect(p, 74, 15, 4, 2, C.ink);
  rect(p, 65, 25, 20, 2, C.red); rect(p, 65, 28, 20, 2, C.green); rect(p, 66, 14, 4, 8, C.orange); rect(p, 66, 17, 4, 2, C.white);
  box(p, 86, 28, 6, 5, C.white); rect(p, 84, 35, 8, 3, C.steel2);
  rect(p, 1, 37, 90, 3, C.ink);
  wheel(p, 10, 34, 14, f, C.yellow); wheel(p, 26, 34, 14, f, C.yellow); wheel(p, 70, 34, 14, f, C.yellow);
}));

/** One of the red double-deckers. */
export const bus = [0, 1].map((f) => drawn(74, 50, (p) => {
  box(p, 1, 1, 72, 42, C.red);
  rect(p, 2, 2, 70, 1, C.orangeLight);
  rect(p, 2, 20, 70, 3, C.white);
  rect(p, 2, 36, 70, 6, 0xa81f28);
  for (const [y, h] of [[6, 11], [25, 10]]) {
    for (let i = 0; i < 6; i++) {
      if (y === 25 && i === 1) continue;
      const x = 4 + i * 10;
      box(p, x, y, 9, h, C.skyLight);
      if ((i + (y > 20 ? 1 : 0)) % 3 !== 1) { rect(p, x + 2, y + 4, 4, 4, [C.skin, C.skinDark, C.brownLight][i % 3]); rect(p, x + 2, y + 3, 4, 2, C.ink); rect(p, x + 1, y + 8, 6, h - 9, [C.yellow, C.green, C.pink, C.orange, C.blue, C.white][i]); }
    }
    box(p, 64, y, 9, h, C.skyLight);
  }
  box(p, 14, 24, 9, 18, C.steel4); rect(p, 18, 25, 1, 16, C.ink);
  box(p, 69, 37, 5, 3, C.yellow); box(p, 0, 37, 3, 3, C.orange);
  wheel(p, 26, 36, 13, f); wheel(p, 54, 36, 13, f);
}));

/** One car of the metro. */
export const metro = drawn(34, 12, (p) => {
  box(p, 0, 0, 33, 11, C.steel1);
  rect(p, 1, 1, 31, 1, C.white);
  rect(p, 1, 7, 31, 1, C.green); rect(p, 1, 8, 31, 1, C.red);
  for (let x = 3; x < 30; x += 7) rect(p, x, 3, 4, 3, C.ink);
  rect(p, 33, 4, 1, 4, C.ink);
});

/** The tea stall: glasses, a kettle, bananas and biscuit jars under a tin roof. */
export const teaStall = [0, 1].map((f) => drawn(66, 58, (p) => {
  rect(p, 5, 12, 3, 46, C.ink); rect(p, 57, 12, 3, 46, C.ink);
  rect(p, 8, 14, 49, 22, C.brownDark);
  // Hanging crisp packets and bananas.
  [C.red, C.green, C.yellow, C.blue, C.pink, C.orange].forEach((c, i) => { const y = 14 + (i % 2); box(p, 9 + i * 5, y, 5, 7, c); rect(p, 10 + i * 5, y + 2, 3, 1, C.white); });
  poly(p, [[42, 14], [54, 14], [53, 24], [47, 26], [42, 22]], C.ink); for (let i = 0; i < 4; i++) line(p, 44 + i * 2, 15, 44 + i * 2 + (i > 1 ? 1 : 0), 22, i % 2 ? C.yellowDark : C.yellow, 2);
  // The man who makes the tea.
  rect(p, 23, 21, 9, 3, C.ink); rect(p, 24, 23, 8, 7, C.skin); rect(p, 23, 23, 2, 4, C.ink); dot(p, 29, 26, C.ink); rect(p, 27, 28, 4, 1, C.ink);
  rect(p, 21, 30, 13, 8, C.white); rect(p, 26, 30, 3, 3, C.skin);
  line(p, 32, 32, 38, f ? 31 : 29, C.skin, 2);
  // Kettle on the stove.
  const y = f ? 27 : 25;
  box(p, 38, y, 10, 8, C.steel3); rect(p, 39, y + 1, 3, 2, C.white); rect(p, 41, y - 2, 4, 2, C.ink); line(p, 48, y + 2, 51, y - 1, C.ink, 2);
  // Counter.
  box(p, 2, 36, 62, 5, C.brownLight);
  box(p, 4, 40, 58, 18, C.blue);
  for (let i = 0; i < 5; i++) { box(p, 6 + i * 11, 43, 10, 12, i % 2 ? C.yellow : C.pink); disc(p, 8 + i * 11, 46, 6, i % 2 ? C.orange : C.white); }
  for (let i = 0; i < 3; i++) { box(p, 6 + i * 6, 31, 5, 6, C.skyLight); rect(p, 7 + i * 6, 33, 3, 3, C.brownLight); }
  for (const x of [50, 56]) { box(p, x, 29, 6, 8, C.white); rect(p, x + 1, 32, 4, 4, C.yellowDark); rect(p, x, 28, 6, 2, C.red); }
  // Roof.
  poly(p, [[0, 14], [5, 3], [61, 3], [66, 14]], C.ink); poly(p, [[2, 13], [6, 4], [60, 4], [64, 13]], C.steel3);
  for (let i = 0; i < 10; i++) line(p, 8 + i * 5.5 | 0, 4, 5 + i * 6 | 0, 12, C.steel1);
}));
