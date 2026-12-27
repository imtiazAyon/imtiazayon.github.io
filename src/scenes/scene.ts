import type { Pix } from '../art/pix.ts';

/** A moving picture. All sizes and positions are in art pixels; scripts/stage.ts puts it on the page. */
export interface Scene {
  /** Called before the first frame and whenever the picture changes size. */
  size(w: number, h: number): void;
  tick(dt: number): void;
  draw(p: Pix, night: boolean): void;
  /** The pointer moved over the picture, or left it (null). */
  point?(at: { x: number; y: number } | null): void;
  press?(at: { x: number; y: number }): void;
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Picks a or b so that a share t of the pixels gets b, in the classic checkered way. */
export const dither = (x: number, y: number, t: number, a: number, b: number) =>
  t * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? b : a;

/** The same random numbers every time, so a picture does not change when it is redrawn. */
export function random(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}
