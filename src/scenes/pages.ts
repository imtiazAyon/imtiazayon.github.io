// Two hundred little application pages, one for each page of the ERP. A cursor opens them one after the other;
// point at one to open it yourself.
import { C, art, blit, box, disc, rect, type Pix } from '../art/pix.ts';
import { random, type Scene } from './scene.ts';

export const COLUMNS = 20;
export const ROWS = 10;
const CW = 8;
const CH = 9;
export const WIDTH = COLUMNS * CW + 9;
export const HEIGHT = ROWS * CH + 9;
const BARS = [C.orange, C.sky, C.yellow, C.pink, C.green, C.blue];

const cursor = art(`
K..........
KK.........
KWK........
KWWK.......
KWWWK......
KWWWWK.....
KWWWWWK....
KWWWWWWK...
KWWWWKKKK..
KWKWWK.....
KK.KWWK....
K..KWWK....
....KK.....`, { K: C.ink, W: C.white });

interface Page { kind: number; colour: number; seed: number }

/** Seven kinds of page: table, form, bar chart, list, dashboard, calendar, line chart. */
function paint(p: Pix, page: Page, x: number, y: number, w: number, h: number, t: number) {
  box(p, x, y, w, h, C.white);
  const big = w > 20;
  const top = big ? 5 : 1;
  rect(p, x + 1, y + 1, w - 2, top, page.colour);
  if (big) { rect(p, x + 1, y + 1 + top, w - 2, 1, C.ink); rect(p, x + 3, y + 3, 12, 1, C.ink); for (const i of [0, 1, 2]) rect(p, x + w - 5 - i * 4, y + 2, 2, 2, C.ink); }
  const r = random(page.seed + 1);
  const x0 = x + (big ? 4 : 2);
  const y0 = y + top + (big ? 5 : 2);
  const iw = w - (big ? 8 : 4);
  const ih = h - top - (big ? 9 : 3);
  const grey = C.steel2;
  if (page.kind === 0) {
    if (!big) { for (let j = 0; j < ih; j += 2) rect(p, x0, y0 + j, iw, 1, j ? grey : C.steel3); return; }
    for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) rect(p, x0 + i * 12, y0 + j * 5, 6 + Math.floor(r() * 5), j ? 1 : 2, j ? C.steel3 : C.ink);
    rect(p, x0, y0 + 3 + Math.floor((t * 2) % 5) * 5, iw, 1, page.colour);
  } else if (page.kind === 1) {
    if (!big) { rect(p, x0, y0, iw, 1, grey); rect(p, x0, y0 + 2, iw, 1, grey); rect(p, x0 + 2, y0 + 4, 2, 1, page.colour); return; }
    for (let j = 0; j < 3; j++) { rect(p, x0, y0 + 1 + j * 8, 10, 1, C.ink); box(p, x0 + 14, y0 - 1 + j * 8, 34, 6, C.white, C.steel3); const typed = Math.min(26, Math.max(0, Math.floor(t * 22 - j * 14))); rect(p, x0 + 16, y0 + 1 + j * 8, typed, 2, C.steel4); }
    box(p, x0 + 32, y0 + 24, 16, 7, page.colour);
  } else if (page.kind === 2) {
    const n = big ? 8 : 4;
    const bw = big ? 4 : 1;
    for (let i = 0; i < n; i++) { const full = 0.3 + r() * 0.7; const bh = Math.max(1, Math.round(full * ih * (big ? Math.min(1, t * 2.2) : 1))); rect(p, x0 + Math.floor((i * iw) / n), y0 + ih - bh, bw, bh, i % 2 ? page.colour : C.ink); }
  } else if (page.kind === 3) {
    if (!big) { for (let j = 0; j < 3; j++) { rect(p, x0, y0 + j * 2, 1, 1, page.colour); rect(p, x0 + 2, y0 + j * 2, iw - 2, 1, grey); } return; }
    for (let j = 0; j < 5; j++) { box(p, x0, y0 + j * 6, 5, 5, j < t * 4 ? page.colour : C.white); rect(p, x0 + 9, y0 + 2 + j * 6, 18 + Math.floor(r() * 20), 1, C.steel4); }
  } else if (page.kind === 4) {
    if (!big) { rect(p, x0, y0, 2, 2, page.colour); rect(p, x0 + 3, y0, 1, 2, C.ink); rect(p, x0, y0 + 3, iw, 2, grey); return; }
    for (let i = 0; i < 3; i++) { box(p, x0 + i * 17, y0, 14, 11, [page.colour, C.white, C.steel1][i]); rect(p, x0 + 3 + i * 17, y0 + 3, 8, 2, C.ink); rect(p, x0 + 3 + i * 17, y0 + 7, 5, 1, C.ink); }
    disc(p, x0 + 1, y0 + 14, 17, C.ink); disc(p, x0 + 2, y0 + 15, 15, page.colour); rect(p, x0 + 9, y0 + 15, 8, 8, C.white); rect(p, x0 + 9, y0 + 15, 1, 8, C.ink); rect(p, x0 + 9, y0 + 22, 7, 1, C.ink);
    for (let j = 0; j < 4; j++) rect(p, x0 + 23, y0 + 16 + j * 4, 12 + Math.floor(r() * 14), 1, C.steel4);
  } else if (page.kind === 5) {
    const n = big ? 7 : 2;
    const s = big ? 7 : 2;
    for (let j = 0; j < (big ? 4 : 2); j++) for (let i = 0; i < n; i++) rect(p, x0 + i * s, y0 + j * (big ? 7 : 3), s - 1 - (big ? 1 : 0), big ? 5 : 2, r() > 0.75 ? page.colour : grey);
  } else {
    const n = big ? Math.max(2, Math.min(iw, Math.floor(t * 70))) : iw;
    for (let i = 0; i < n; i++) { const v = 0.5 + 0.32 * Math.sin((i / iw) * 6 + page.seed) + 0.16 * Math.sin((i / iw) * 17); rect(p, x0 + i, y0 + Math.round((1 - v) * (ih - 1)), 1, big ? 2 : 1, page.colour); }
    if (big) { rect(p, x0 - 1, y0 - 1, 1, ih + 1, C.ink); rect(p, x0 - 1, y0 + ih, iw + 2, 1, C.ink); }
  }
}

export function pages(): Scene {
  const r = random(41);
  const all: Page[] = Array.from({ length: COLUMNS * ROWS }, (_, i) => ({ kind: Math.floor(r() * 7), colour: BARS[Math.floor(r() * BARS.length)], seed: i * 31 }));
  let w = WIDTH;
  let left = 0;
  let top = 0;
  let t = 0;
  let open = -1;
  let since = 0;
  let mine = false;
  const hand = { x: 20, y: 60, tx: 60, ty: 40 };
  let next = 47;
  const place = (i: number) => [left + (i % COLUMNS) * CW, top + Math.floor(i / COLUMNS) * CH] as const;
  const scene: Scene = {
    size(nw, nh) {
      w = nw;
      left = Math.max(0, (w - COLUMNS * CW - 1) >> 1);
      top = Math.max(0, (nh - ROWS * CH - 1) >> 1);
    },
    tick(dt) {
      t += dt;
      since += dt;
      if (mine || t < 2.6) return;
      const [x, y] = place(next);
      hand.tx = x + 4;
      hand.ty = y + 5;
      hand.x += (hand.tx - hand.x) * Math.min(1, dt * 5);
      hand.y += (hand.ty - hand.y) * Math.min(1, dt * 5);
      if (open !== next && Math.abs(hand.x - hand.tx) + Math.abs(hand.y - hand.ty) < 1.5) { open = next; since = 0; }
      if (open === next && since > 2.2) { open = -1; next = Math.floor(Math.random() * all.length); }
    },
    draw(p, night) {
      p.d.fill(night ? 0x232c72 : C.sky);
      const shown = Math.min(all.length, Math.floor(t * 90));
      for (let i = 0; i < shown; i++) {
        const [x, y] = place(i);
        paint(p, all[i], x, y - (i > shown - 12 && shown < all.length ? 2 : 0), CW + 1, CH + 1, 0);
      }
      if (open >= 0) {
        const [x, y] = place(open);
        rect(p, x, y, CW + 1, CH + 1, C.ink);
        const pw = 58;
        const ph = 44;
        const px = Math.max(1, Math.min(w - pw - 3, x - pw / 2 + 4));
        const py = y > p.h / 2 ? y - ph - 2 : y + CH + 3;
        rect(p, px + 2, py + 2, pw, ph, C.ink);
        paint(p, all[open], px, py, pw, ph, since);
      }
      if (!mine && t > 2.6) blit(p, cursor, Math.round(hand.x), Math.round(hand.y));
    },
    point(at) {
      mine = !!at;
      if (!at) { open = -1; return; }
      const i = Math.floor((at.x - left) / CW);
      const j = Math.floor((at.y - top) / CH);
      const hit = i >= 0 && i < COLUMNS && j >= 0 && j < ROWS ? j * COLUMNS + i : -1;
      if (hit !== open) since = 0;
      open = hit;
    },
  };
  return scene;
}
