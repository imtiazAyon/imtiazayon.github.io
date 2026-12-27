// Buildings from the two cities on the page: Dhaka and Gothenburg.
import { C, blit, box, disc, dot, drawn, line, mix, poly, rect, type Pix } from './pix.ts';

/** Wide enough to fill its frame on any screen; the middle 112 pixels are the picture itself. */
const WIDE = 176;
const wide = (middle: (p: Pix) => void, behind: (p: Pix) => void, front: (p: Pix) => void): Pix =>
  drawn(WIDE, 62, (p) => {
    behind(p);
    blit(p, drawn(112, 62, middle), 32, 0);
    front(p);
  });

/** The National Parliament in Dhaka: plain concrete, white marble bands, huge circles and triangles cut out. */
export const parliament = wide((p) => {
  const wall = C.steel2;
  const dark = C.steel5;
  const block = (x: number, w: number, top: number, c: number = wall) => {
    box(p, x, top, w, 50 - top, c);
    rect(p, x + 1, top + 1, 1, 48 - top, C.white);
    for (let y = top + 5; y < 48; y += 6) rect(p, x + 1, y, w - 2, 1, C.white);
  };
  block(4, 18, 24); block(90, 18, 24);
  block(20, 20, 14, C.steel1); block(72, 20, 14, C.steel1);
  block(38, 36, 5);
  // The openings.
  const hole = (draw: (c: number, grow: number) => void) => { draw(C.ink, 1); draw(dark, 0); };
  for (const x of [23, 75]) hole((c, g) => disc(p, x - g, 21 - g, 14 + 2 * g, c));
  for (const x of [8, 94]) hole((c, g) => poly(p, [[x - g, 45 + g], [x + 5, 31 - g * 2], [x + 10 + g, 45 + g]], c));
  hole((c, g) => { disc(p, 48 - g, 12 - g, 16 + 2 * g, c); });
  hole((c, g) => rect(p, 52 - g, 34 - g, 8 + 2 * g, 15 + g, c));
  for (const x of [42, 67]) hole((c, g) => rect(p, x - g, 14 - g, 3 + 2 * g, 28 + 2 * g, c));
  rect(p, 55, 14, 2, 12, C.steel4);
  rect(p, 50, 19, 12, 2, C.steel4);
}, (p) => {
  // Trees along the lake; the brick steps down to the water.
  for (let i = 0; i < 9; i++) for (const x of [i * 9 - 8, WIDE - i * 9 - 8]) { const d = 13 + ((i * 5) % 7); disc(p, x, 50 - d, d, C.ink); disc(p, x + 1, 51 - d, d - 2, i % 2 ? C.green : C.greenDark); }
}, (p) => {
  rect(p, 0, 48, WIDE, 4, C.ink);
  rect(p, 0, 49, WIDE, 1, C.orange); rect(p, 0, 50, WIDE, 1, C.orangeDark);
  rect(p, 0, 52, WIDE, 10, C.blue);
  for (let i = 0; i < 34; i++) rect(p, (i * 37) % WIDE, 53 + (i * 3) % 8, 5 + (i % 3) * 3, 1, i % 2 ? C.sky : C.skyLight);
});

/** The old shipyard crane at Eriksberg in Gothenburg harbour. */
export const gantry = wide((p) => {
  // The far shore.
  const house = (x: number, w: number, h: number, c: number, roof: number) => {
    box(p, x, 49 - h, w, h + 1, c);
    poly(p, [[x - 1, 50 - h], [x + w / 2, 43 - h], [x + w + 1, 50 - h]], C.ink);
    poly(p, [[x + 1, 49 - h], [x + w / 2, 44 - h], [x + w - 1, 49 - h]], roof);
    for (let i = x + 3; i < x + w - 3; i += 4) for (let y = 52 - h; y < 47; y += 4) rect(p, i, y, 2, 2, C.ink);
  };
  house(33, 13, 9, C.yellow, C.orangeDark); house(46, 12, 12, C.white, C.steel4); house(58, 14, 8, C.red, C.steel5);
  const steel = (points: [number, number][]) => {
    points.slice(1).forEach(([x, y], i) => line(p, points[i][0] - 1, points[i][1] - 1, x - 1, y - 1, C.ink, 6));
    points.slice(1).forEach(([x, y], i) => line(p, points[i][0], points[i][1], x, y, C.orange, 4));
  };
  steel([[10, 47], [20, 14]]); steel([[30, 47], [20, 14]]);
  steel([[14, 34], [26, 34]]);
  steel([[90, 47], [90, 14]]);
  box(p, 4, 5, 104, 12, C.orange);
  rect(p, 5, 6, 102, 1, C.orangeLight);
  rect(p, 5, 14, 102, 2, C.orangeDark);
  for (let x = 12; x < 106; x += 8) { rect(p, x, 8, 1, 5, C.orangeDark); }
  box(p, 82, 0, 16, 6, C.steel2);
  rect(p, 84, 2, 5, 2, C.skyLight);
  // Trolley, hook and load.
  box(p, 48, 16, 14, 5, C.yellow);
  rect(p, 54, 21, 1, 9, C.ink);
  box(p, 47, 29, 16, 7, C.blue);
  rect(p, 50, 31, 1, 4, C.sky); rect(p, 54, 31, 1, 4, C.sky); rect(p, 58, 31, 1, 4, C.sky);
  for (const x of [5, 25, 85]) box(p, x, 47, 14, 5, C.steel4);
}, (p) => {
  // The rest of the shore.
  const shed = (x: number, w: number, h: number, c: number) => { box(p, x, 50 - h, w, h, c); rect(p, x, 49 - h, w, 2, C.ink); for (let i = x + 3; i < x + w - 3; i += 5) rect(p, i, 53 - h, 2, 3, C.ink); };
  shed(0, 16, 20, C.brownLight); shed(17, 14, 13, C.steel1); shed(141, 18, 16, C.yellow); shed(160, 18, 24, C.orangeDark);
}, (p) => {
  rect(p, 0, 50, WIDE, 3, C.ink); rect(p, 0, 51, WIDE, 1, C.steel3);
  rect(p, 0, 53, WIDE, 9, C.blueDark);
  for (let i = 0; i < 34; i++) rect(p, (i * 37) % WIDE, 53 + (i * 3) % 8, 5 + (i % 3) * 2, 1, i % 2 ? C.blue : C.sky);
  // A ferry, as they cross the river all day.
  poly(p, [[128, 53], [166, 53], [162, 60], [132, 60]], C.ink); poly(p, [[129.5, 54], [164.5, 54], [161, 59], [133, 59]], C.white);
  box(p, 134, 47, 24, 7, C.white); for (let x = 137; x < 156; x += 4) rect(p, x, 49, 2, 2, C.ink); box(p, 146, 42, 7, 6, C.blue);
});

/** Shapes on the horizon behind the name, all in one or two flat colours. Each is drawn up from the line y. */
export const skyline = {
  block(p: Pix, x: number, y: number, w: number, h: number, c: number, lit: number, tank = true) {
    rect(p, x, y - h, w, h, c);
    for (let j = y - h + 3; j < y - 3; j += 5) for (let i = x + 2; i < x + w - 2; i += 4) rect(p, i, j, 2, 2, (i * 7 + j * 13) % 5 ? mix(c, lit, 0.35) : lit);
    if (tank) { rect(p, x + 3, y - h - 5, 6, 4, c); rect(p, x + 4, y - h - 1, 1, 1, c); rect(p, x + 7, y - h - 1, 1, 1, c); }
    else rect(p, x + (w >> 1), y - h - 8, 1, 8, c);
  },
  parliament(p: Pix, x: number, y: number, c: number, hole: number) {
    rect(p, x, y - 18, 16, 18, c); rect(p, x + 50, y - 18, 16, 18, c);
    rect(p, x + 13, y - 27, 16, 27, c); rect(p, x + 37, y - 27, 16, 27, c);
    rect(p, x + 25, y - 35, 16, 35, c);
    disc(p, x + 15, y - 22, 11, hole); disc(p, x + 40, y - 22, 11, hole);
    poly(p, [[x + 3, y - 3], [x + 7.5, y - 13], [x + 12, y - 3]], hole); poly(p, [[x + 54, y - 3], [x + 58.5, y - 13], [x + 63, y - 3]], hole);
    disc(p, x + 28, y - 31, 10, hole); rect(p, x + 31, y - 16, 4, 16, hole);
  },
  mosque(p: Pix, x: number, y: number, c: number, lit: number) {
    rect(p, x, y - 12, 30, 12, c);
    disc(p, x + 8, y - 22, 14, c); rect(p, x + 14, y - 26, 2, 5, c);
    for (const m of [x - 3, x + 29]) { rect(p, m, y - 28, 4, 28, c); rect(p, m - 1, y - 21, 6, 1, c); rect(p, m + 1, y - 31, 2, 3, c); }
    for (const a of [x + 4, x + 13, x + 22]) rect(p, a, y - 8, 4, 8, lit);
  },
  mast(p: Pix, x: number, y: number, h: number, c: number) {
    line(p, x, y, x + 5, y - h, c); line(p, x + 10, y, x + 5, y - h, c);
    for (let i = 4; i < h - 6; i += 6) { const k = Math.round((i / h) * 5); rect(p, x + k, y - i, 11 - 2 * k, 1, c); }
    rect(p, x + 5, y - h - 5, 1, 6, c);
    dot(p, x + 5, y - h - 6, C.red);
  },
};
