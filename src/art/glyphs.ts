// Tiny lettering for the displays inside the pictures.
import { C, dot, type Pix } from './pix.ts';

const GLYPHS: Record<string, string> = {
  '0': '111 101 101 101 111', '1': '010 110 010 010 111', '2': '111 001 111 100 111', '3': '111 001 011 001 111',
  '4': '101 101 111 001 001', '5': '111 100 111 001 111', '6': '111 100 111 101 111', '7': '111 001 001 010 010',
  '8': '111 101 111 101 111', '9': '111 101 111 001 111', ' ': '000 000 000 000 000', '.': '0 0 0 0 1',
  '৳': '110000 010000 111110 010001 010001 010001 001110',
};

/** Writes digits (3 x 5) and the taka sign (6 x 7, the extra two rows above); returns the width used. */
export function digits(p: Pix, text: string, x: number, y: number, c: number = C.yellow) {
  let cx = x;
  for (const ch of text) {
    const rows = GLYPHS[ch].split(' ');
    const dy = 5 - rows.length;
    rows.forEach((r, j) => [...r].forEach((b, i) => b === '1' && dot(p, cx + i, y + j + dy, c)));
    cx += rows[0].length + 1;
  }
  return cx - x;
}
