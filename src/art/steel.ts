// Repeating strips for the page itself: the crane jib in the header, the I-beams between sections, the wall.
import { C, box, dot, drawn, line, rect, type Pix } from './pix.ts';

/** One bay of the tower crane's jib; repeats sideways. */
export const jib: Pix = drawn(16, 14, (p) => {
  rect(p, 0, 0, 16, 14, C.ink);
  line(p, -1, 11, 7, 3, C.yellowDark, 2);
  line(p, 7, 3, 15, 11, C.yellow, 2);
  rect(p, 0, 0, 16, 3, C.yellow);
  rect(p, 0, 0, 16, 1, C.yellowLight);
  rect(p, 0, 3, 16, 1, C.ink);
  rect(p, 0, 10, 16, 1, C.ink);
  rect(p, 0, 11, 16, 2, C.yellow);
  rect(p, 0, 12, 16, 1, C.yellowDark);
  rect(p, 0, 13, 16, 1, C.ink);
});

/** A riveted I-beam; repeats sideways. */
export const beam: Pix = drawn(40, 13, (p) => {
  rect(p, 0, 0, 40, 13, C.ink);
  rect(p, 0, 1, 40, 2, C.orange);
  rect(p, 0, 1, 40, 1, C.orangeLight);
  rect(p, 0, 4, 40, 5, C.orangeDark);
  rect(p, 0, 10, 40, 2, C.orange);
  rect(p, 0, 11, 40, 1, C.orangeDark);
  // A stiffener with rivets on both sides.
  rect(p, 17, 3, 6, 7, C.ink);
  rect(p, 18, 3, 4, 7, C.orange);
  rect(p, 18, 3, 1, 7, C.orangeLight);
  for (const x of [2, 8, 14, 25, 31, 37]) {
    dot(p, x, 6, C.orangeLight);
    dot(p, x, 7, C.ink);
  }
});

/** Old brick, where the paint has come off the wall; repeats both ways. */
export const brick: Pix = drawn(16, 10, (p) => {
  rect(p, 0, 0, 16, 10, C.brownDark);
  rect(p, 0, 0, 15, 4, C.orangeDark);
  rect(p, 0, 0, 15, 1, C.orange);
  rect(p, 0, 5, 7, 4, C.orangeDark);
  rect(p, 8, 5, 8, 4, C.orangeDark);
  rect(p, 0, 5, 7, 1, C.orange);
  rect(p, 8, 5, 8, 1, C.orange);
});

/** The trolley that runs along the jib as the page scrolls. */
export const trolley: Pix = drawn(23, 25, (p) => {
  rect(p, 11, 12, 1, 8, C.ink);
  box(p, 0, 8, 23, 6, C.steel2);
  rect(p, 1, 9, 21, 1, C.white);
  for (const x of [3, 16]) {
    rect(p, x, 6, 4, 4, C.ink);
    rect(p, x + 1, 7, 2, 2, C.steel1);
  }
  box(p, 8, 17, 7, 4, C.red);
  rect(p, 11, 21, 1, 2, C.ink);
  rect(p, 11, 22, 3, 1, C.ink);
  rect(p, 13, 21, 1, 2, C.ink);
  rect(p, 11, 24, 2, 1, C.ink);
  dot(p, 13, 23, C.ink);
});

/** Diagonal stripes for the modules that were built together; repeats both ways. */
export const hatch: Pix = drawn(8, 8, (p) => {
  rect(p, 0, 0, 8, 8, C.white);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 8 < 3) dot(p, x, y, C.steel2);
});
