// A tiny software canvas. Every picture on the site is drawn pixel by pixel with these helpers:
// the still ones when the site is built (see png.ts), the moving ones in the browser (see scripts/stage.ts).

export interface Pix {
  w: number;
  h: number;
  /** One colour (0xrrggbb) per pixel, CLEAR where there is nothing. */
  d: Int32Array;
}

export const CLEAR = -1;

/** The one palette of the site. The CSS uses the same yellow, orange, sky and ink. */
export const C = {
  ink: 0x14121a,
  white: 0xffffff,
  cream: 0xfff3d1,
  steel1: 0xe6edf3,
  steel2: 0xbfccd7,
  steel3: 0x8b9cab,
  steel4: 0x566573,
  steel5: 0x323c48,
  yellow: 0xffd21e,
  yellowDark: 0xeaa400,
  yellowLight: 0xffeb99,
  orange: 0xff5a26,
  orangeDark: 0xc63a10,
  orangeLight: 0xff9d70,
  sky: 0x62c8ff,
  skyLight: 0xb9e8ff,
  blue: 0x2f86e8,
  blueDark: 0x1c479f,
  green: 0x1aa85e,
  greenDark: 0x0b6c3b,
  greenLight: 0x79dc9e,
  pink: 0xff74b5,
  pinkDark: 0xd43786,
  red: 0xe23232,
  brown: 0x8c4d2b,
  brownDark: 0x5a311e,
  brownLight: 0xc9884f,
  skin: 0xa9683f,
  skinDark: 0x7d4729,
} as const;

export const pix = (w: number, h: number, c = CLEAR): Pix => ({ w, h, d: new Int32Array(w * h).fill(c) });

export function dot(p: Pix, x: number, y: number, c: number) {
  if (x >= 0 && y >= 0 && x < p.w && y < p.h) p.d[y * p.w + x] = c;
}

export const at = (p: Pix, x: number, y: number) =>
  x >= 0 && y >= 0 && x < p.w && y < p.h ? p.d[y * p.w + x] : CLEAR;

export function rect(p: Pix, x: number, y: number, w: number, h: number, c: number) {
  const x0 = Math.max(0, x);
  const x1 = Math.min(p.w, x + w);
  if (x1 <= x0) return;
  for (let r = Math.max(0, y); r < Math.min(p.h, y + h); r++) p.d.fill(c, r * p.w + x0, r * p.w + x1);
}

/** A filled rectangle with a one-pixel line around it. */
export function box(p: Pix, x: number, y: number, w: number, h: number, fill: number, edge: number = C.ink) {
  rect(p, x, y, w, h, edge);
  rect(p, x + 1, y + 1, w - 2, h - 2, fill);
}

export function line(p: Pix, x0: number, y0: number, x1: number, y1: number, c: number, thick = 1) {
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let e = dx + dy;
  for (;;) {
    if (thick === 1) dot(p, x0, y0, c);
    else rect(p, x0, y0, thick, thick, c);
    if (x0 === x1 && y0 === y1) return;
    const e2 = 2 * e;
    if (e2 >= dy) { e += dy; x0 += sx; }
    if (e2 <= dx) { e += dx; y0 += sy; }
  }
}

/** A filled circle of diameter d with its top left corner at x, y. */
export function disc(p: Pix, x: number, y: number, d: number, c: number) {
  const m = (d - 1) / 2;
  for (let j = 0; j < d; j++)
    for (let i = 0; i < d; i++) if ((i - m) ** 2 + (j - m) ** 2 < (d / 2) ** 2) dot(p, x + i, y + j, c);
}

/** A filled polygon; points are pixel corners. */
export function poly(p: Pix, points: [number, number][], c: number) {
  for (let y = 0; y < p.h; y++) {
    const hits: number[] = [];
    points.forEach(([ax, ay], i) => {
      const [bx, by] = points[(i + 1) % points.length];
      if (ay > y + 0.5 !== by > y + 0.5) hits.push(ax + ((y + 0.5 - ay) / (by - ay)) * (bx - ax));
    });
    hits.sort((a, b) => a - b);
    for (let i = 0; i + 1 < hits.length; i += 2) {
      const x0 = Math.ceil(hits[i] - 0.5);
      rect(p, x0, y, Math.ceil(hits[i + 1] - 0.5) - x0, 1, c);
    }
  }
}

export function blit(to: Pix, from: Pix, x: number, y: number, flip = false) {
  for (let j = 0; j < from.h; j++) {
    const ty = y + j;
    if (ty < 0 || ty >= to.h) continue;
    for (let i = 0; i < from.w; i++) {
      const c = from.d[j * from.w + (flip ? from.w - 1 - i : i)];
      const tx = x + i;
      if (c !== CLEAR && tx >= 0 && tx < to.w) to.d[ty * to.w + tx] = c;
    }
  }
}

/** A picture typed out as text, one character per pixel. */
export function art(text: string, key: Record<string, number>): Pix {
  const rows = text.replace(/^\n|\n\s*$/g, '').split('\n').map((r) => r.trim());
  const p = pix(Math.max(...rows.map((r) => r.length)), rows.length);
  rows.forEach((r, y) => [...r].forEach((ch, x) => key[ch] !== undefined && dot(p, x, y, key[ch])));
  return p;
}

/** The picture with a one-pixel line around everything in it; one pixel larger on each side. */
export function outlined(p: Pix, c: number = C.ink): Pix {
  const o = pix(p.w + 2, p.h + 2);
  for (let y = 0; y < o.h; y++)
    for (let x = 0; x < o.w; x++) {
      const here = at(p, x - 1, y - 1);
      const near = at(p, x, y - 1) !== CLEAR || at(p, x - 2, y - 1) !== CLEAR || at(p, x - 1, y) !== CLEAR || at(p, x - 1, y - 2) !== CLEAR;
      o.d[y * o.w + x] = here !== CLEAR ? here : near ? c : CLEAR;
    }
  return o;
}

export const recolour = (p: Pix, change: (c: number) => number): Pix => ({
  ...p,
  d: p.d.map((c) => (c === CLEAR ? c : change(c))),
});

/** Mixes two colours; t = 0 gives a, t = 1 gives b. */
export function mix(a: number, b: number, t: number) {
  const part = (s: number) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t) << s;
  return part(16) | part(8) | part(0);
}

/** Frames side by side, for CSS steps() animations. */
export function strip(frames: Pix[]): Pix {
  const p = pix(frames[0].w * frames.length, frames[0].h);
  frames.forEach((f, i) => blit(p, f, i * frames[0].w, 0));
  return p;
}

export const drawn = (w: number, h: number, draw: (p: Pix) => void): Pix => {
  const p = pix(w, h);
  draw(p);
  return p;
};
