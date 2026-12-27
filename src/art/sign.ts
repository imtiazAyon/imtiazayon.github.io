// The name as a rooftop sign: steel letters on a scaffold. The letter I is an I-beam.
import { C, CLEAR, at, blit, box, dot, line, outlined, pix, rect, type Pix } from './pix.ts';

const LETTERS: Record<string, string> = {
  M: '##....## ###..### ######## ######## ##.##.## ##....## ##....## ##....##',
  O: '.#####. ####### ##...## ##...## ##...## ##...## ####### .#####.',
  H: '##...## ##...## ##...## ####### ####### ##...## ##...## ##...##',
  A: '..###.. .#####. ###.### ##...## ####### ####### ##...## ##...##',
  D: '#####.. ######. ##..### ##...## ##...## ##..### ######. #####..',
  R: '######. ####### ##...## ##..### ######. #####.. ##.###. ##..###',
  K: '##..### ##.###. #####.. ####... ####... #####.. ##.###. ##..###',
  I: '###### ###### ..##.. ..##.. ..##.. ..##.. ###### ######',
  B: '######. ####### ##...## ######. ######. ##...## ####### ######.',
  T: '######## ######## ...##... ...##... ...##... ...##... ...##... ...##...',
  Z: '####### ####### ...###. ..###.. .###... ###.... ####### #######',
};

/** Pixels per cell of the letter shapes above, and how far the letters stick out. */
const CELL = 3;
const DEPTH = 4;

export function letter(ch: string, face: number, shade: number, light: number): Pix {
  const rows = LETTERS[ch].split(' ');
  const w = rows[0].length * CELL;
  const h = rows.length * CELL;
  const flat = pix(w, h);
  rows.forEach((r, y) => [...r].forEach((c, x) => c === '#' && rect(flat, x * CELL, y * CELL, CELL, CELL, face)));
  // Light from the top left: a bright edge there, a dark one at the bottom right.
  const lit = pix(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (at(flat, x, y) === CLEAR) continue;
      const top = at(flat, x, y - 1) === CLEAR || at(flat, x - 1, y) === CLEAR;
      const bottom = at(flat, x, y + 1) === CLEAR || at(flat, x + 1, y) === CLEAR;
      dot(lit, x, y, bottom ? shade : top ? light : face);
    }
  const face2 = outlined(lit);
  const p = pix(face2.w + DEPTH, face2.h + DEPTH);
  for (let i = DEPTH; i > 0; i--)
    for (let j = 0; j < face2.d.length; j++) if (face2.d[j] !== CLEAR) dot(p, (j % face2.w) + i, Math.floor(j / face2.w) + i, C.ink);
  blit(p, face2, 0, 0);
  return p;
}

export interface Placed { ch: string; x: number; y: number; row: number; art: Pix }

/** Every letter of the sign with its place, and the scaffold behind them. */
export function sign(words: string[], colours: [number, number, number][]) {
  const rowHeight = 8 * CELL + 2 + DEPTH + 5;
  const letters: Placed[] = [];
  let width = 0;
  words.forEach((word, row) => {
    let x = 6;
    [...word].forEach((ch) => {
      const art = letter(ch, ...colours[row]);
      letters.push({ ch, x, y: row * rowHeight, row, art });
      x += art.w - DEPTH + 1;
    });
    width = Math.max(width, x + DEPTH + 5);
  });
  const height = words.length * rowHeight;
  const back = pix(width, height);
  const posts = 6;
  const postX = Array.from({ length: posts }, (_, i) => Math.round(3 + (i * (width - 9)) / (posts - 1)));
  words.forEach((_, row) => {
    const y0 = row * rowHeight + 9;
    const y1 = (row + 1) * rowHeight - 4;
    postX.slice(1).forEach((x, i) => {
      line(back, postX[i] + 1, y1, x + 1, y0, C.steel4);
      line(back, postX[i] + 1, y0, x + 1, y1, C.steel4);
    });
  });
  postX.forEach((x) => box(back, x, 5, 3, height - 5, C.steel3));
  words.forEach((_, row) => box(back, 0, (row + 1) * rowHeight - 5, width, 4, C.steel2));
  return { width, height, letters, back };
}
