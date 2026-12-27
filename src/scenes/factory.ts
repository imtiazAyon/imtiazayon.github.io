// The hall under the name: seven ERP modules as stations on one line. An order comes in on the left as a
// quotation and leaves on the right as a finished steel frame with its bill.
// Nothing here touches the page: tick() moves things, draw() paints them into a picture.
import { C, blit, box, disc, dot, line, mix, outlined, pix, poly, rect, type Pix } from '../art/pix.ts';
import { clerk, worker } from '../art/people.ts';
import { digits } from '../art/glyphs.ts';
import { dither } from './scene.ts';

export const HEIGHT = 104;
export const STATIONS = 7;
const BELT = 76; // where the goods stand
const FLOOR = 95;
const RAIL = 5;
const SPEED = 38; // pixels per second
/** Seconds of work at each station. */
const WORK = [1.6, 1.9, 1.9, 1.5, 2.4, 2.4, 1.9];

interface Order { x: number; at: number; left: number; form: number; hop: number }
interface Bit { x: number; y: number; vx: number; vy: number; life: number; c: number; g: number }

export interface Factory {
  w: number;
  gap: number;
  t: number;
  orders: Order[];
  waiting: number;
  pause: number;
  billed: number;
  crane: { x: number; drop: number; aim: number; load: boolean };
  bits: Bit[];
  shake: number;
  /** The station each order is being worked on, for lighting up the labels. */
  busy: boolean[];
  wall?: { key: string; art: Pix };
}

const centre = (f: Factory, i: number) => Math.round(f.gap * (i + 0.5));

export function create(w: number): Factory {
  const f: Factory = {
    w, gap: w / STATIONS, t: 0, orders: [], waiting: 0, pause: 1, billed: 0,
    crane: { x: 0, drop: 6, aim: 0, load: false }, bits: [], shake: 0, busy: Array(STATIONS).fill(false),
  };
  f.crane.x = f.crane.aim = centre(f, 4);
  // Start with the line already running.
  for (const [at, done] of [[5, 0.35], [3, 0.1], [1, 0.4]]) f.orders.push({ x: centre(f, at), at, left: WORK[at] * (1 - done), form: at, hop: 0 });
  return f;
}

export function resize(f: Factory, w: number) {
  const scale = w / f.w;
  f.orders.forEach((o) => (o.x *= scale));
  f.crane.x *= scale;
  f.crane.aim *= scale;
  f.w = w;
  f.gap = w / STATIONS;
}

const burst = (f: Factory, n: number, x: number, y: number, colours: number[], speed: number, up: number, g = 120) => {
  for (let i = 0; i < n; i++)
    f.bits.push({ x, y, vx: (Math.random() - 0.5) * speed, vy: -Math.random() * up, life: 0.25 + Math.random() * 0.45, c: colours[i % colours.length], g });
};

export function tick(f: Factory, dt: number) {
  f.t += dt;
  f.shake = Math.max(0, f.shake - dt);
  const taken = (i: number, me?: Order) => f.orders.some((o) => o !== me && o.at === i);

  // New orders: the ones asked for first, otherwise enough to keep the line busy.
  f.pause -= dt;
  if (!taken(0) && (f.waiting > 0 || (f.pause <= 0 && f.orders.length < 3))) {
    if (f.waiting > 0) f.waiting--;
    f.orders.push({ x: -10, at: 0, left: -1, form: 0, hop: 0 });
    f.pause = 2.5;
  }

  f.busy.fill(false);
  for (const o of f.orders) {
    o.hop = Math.max(0, o.hop - dt * 5);
    const goal = o.at < STATIONS ? centre(f, o.at) : f.w + 30;
    if (o.x < goal) {
      o.x = Math.min(goal, o.x + SPEED * dt);
      if (o.x === goal && o.at < STATIONS) o.left = WORK[o.at];
      continue;
    }
    if (o.at >= STATIONS) continue;
    f.busy[o.at] = true;
    // The crane has to arrive before procurement can start.
    if (o.at === 4) {
      f.crane.aim = goal;
      if (Math.abs(f.crane.x - goal) > 1 && o.left > WORK[4] * 0.99) continue;
    }
    const before = 1 - o.left / WORK[o.at];
    o.left -= dt;
    const now = 1 - o.left / WORK[o.at];
    const passed = (p: number) => before < p && now >= p;
    if (o.at === 3 && (passed(0.22) || passed(0.68))) {
      f.shake = 0.12;
      burst(f, 10, goal, BELT - 2, [C.white, C.steel2, C.steel3], 90, 40);
      o.form = 4;
    }
    if (o.at === 4) {
      f.crane.load = now < 0.5;
      f.crane.drop = now < 0.5 ? 6 + Math.round((now / 0.5) * 42) : 6 + Math.round(((1 - now) / 0.5) * 42);
      if (passed(0.5)) { o.form = 5; o.hop = 0.6; f.shake = 0.08; }
    }
    if (o.at === 5 && now < 0.92) {
      const tip = weldTip(f, now);
      if (Math.random() < 0.75) burst(f, 2, tip[0], tip[1], [C.white, C.yellow, C.orangeLight, C.yellowLight], 110, 70, 220);
      if (passed(0.5)) o.form = 6;
    }
    if (o.left <= 0 && !taken(o.at + 1, o)) {
      if (o.form <= o.at) o.form = o.at + 1;
      if (o.at === 6) { f.billed++; o.form = 7; burst(f, 14, goal + 20, BELT - 46, [C.yellow, C.orange, C.white], 80, 60); }
      if (o.at === 4) f.crane.drop = 6;
      f.busy[o.at] = false;
      o.at++;
      o.left = -1;
      o.hop = 1;
    }
  }
  f.orders = f.orders.filter((o) => o.x < f.w + 24);

  const goal = f.busy[4] ? centre(f, 4) : f.crane.aim;
  f.crane.x += Math.max(-150 * dt, Math.min(150 * dt, goal - f.crane.x));
  if (!f.busy[4]) f.crane.load = false;

  for (const b of f.bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += b.g * dt; b.life -= dt; }
  f.bits = f.bits.filter((b) => b.life > 0 && b.y < FLOOR);
}

const weldTip = (f: Factory, p: number): [number, number] => [centre(f, 5) - 9 + Math.round(p * 20), BELT - 13 + Math.round(Math.sin(p * 20) * 2)];

// ---- goods on the line, by how far the order has come ----

const sheet = (draw?: (p: Pix) => void) => {
  const p = pix(12, 14, C.white);
  rect(p, 9, 0, 3, 3, C.steel2);
  for (const y of [3, 5, 7, 9, 11]) rect(p, 2, y, y === 3 ? 5 : 8, 1, C.steel3);
  draw?.(p);
  return outlined(p);
};
const beam = (p: Pix, x: number, y: number, w: number) => {
  rect(p, x, y, w, 8, C.orange);
  rect(p, x, y, w, 1, C.orangeLight);
  rect(p, x, y + 2, w, 4, C.orangeDark);
  rect(p, x, y + 7, w, 1, C.orangeDark);
  for (let i = x + 3; i < x + w - 1; i += 6) dot(p, i, y + 3, C.orangeLight);
};
const list = (p: Pix) => [3, 5, 7, 9, 11].forEach((y, i) => rect(p, 1, y, 2, 1, [C.orange, C.blue, C.green, C.orange, C.blue][i]));
const priced = (p: Pix) => { list(p); rect(p, 4, 5, 8, 9, C.yellow); digits(p, '৳', 5, 8, C.ink); };
const card = (stamped: boolean) => sheet((p) => {
  rect(p, 0, 0, 12, 14, C.blue);
  rect(p, 2, 2, 8, 1, C.white); rect(p, 2, 2, 1, 7, C.white); rect(p, 9, 2, 1, 7, C.white); rect(p, 2, 6, 8, 1, C.white);
  if (stamped) { rect(p, 3, 8, 7, 5, C.red); [[4, 10], [5, 11], [6, 10], [7, 9]].forEach(([a, b]) => { dot(p, a, b, C.white); dot(p, a + 1, b, C.white); }); }
});
const raw = () => {
  const p = pix(34, 17);
  beam(p, 0, 9, 34);
  rect(p, 3, 1, 8, 8, C.blue); rect(p, 4, 2, 6, 1, C.white); rect(p, 4, 4, 6, 1, C.white);
  return outlined(p);
};
/** A small steel building: columns, sloping rafters, a brace. */
const frame = (billed: boolean) => {
  const p = pix(38, 27);
  for (const x of [1, 33]) { rect(p, x, 9, 4, 18, C.orange); rect(p, x + 3, 9, 1, 18, C.orangeDark); }
  poly(p, [[0, 10], [19, 1], [38, 10], [38, 14], [19, 5], [0, 14]], C.orange);
  line(p, 0, 9, 18, 1, C.orangeLight); line(p, 19, 1, 37, 9, C.orangeLight);
  line(p, 5, 26, 32, 14, C.steel3); line(p, 5, 14, 32, 26, C.steel3);
  rect(p, 0, 25, 6, 2, C.steel4); rect(p, 32, 25, 6, 2, C.steel4);
  const o = outlined(p);
  if (billed) { box(o, 13, 11, 13, 14, C.white); digits(o, '৳', 17, 15, C.ink); rect(o, 16, 22, 7, 1, C.steel3); }
  return o;
};
const GOODS: Pix[] = [sheet(), sheet(list), sheet(priced), card(false), card(true), raw(), frame(false), frame(true)];

// ---- stations; x is the middle, everything is measured up from the belt ----

const hazard = (p: Pix, x: number, y: number, w: number, h: number, shift = 0) => {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(p, x + i, y + j, (((i + j + shift) % 8) + 8) % 8 < 4 ? C.yellow : C.ink);
};

function quotation(p: Pix, x: number, t: number, work: number) {
  box(p, x - 27, 28, 24, 20, C.white);
  digits(p, '৳', x - 23, 34, C.orange);
  [31, 34, 37, 40, 43].forEach((y, i) => rect(p, x - 17, y, [10, 7, 11, 8, 10][i], 1, C.steel3));
  blit(p, clerk[work >= 0 && Math.floor(t * 8) % 2 ? 1 : 0], x + 4, BELT - 25);
  box(p, x - 28, BELT - 11, 56, 20, C.brownLight); rect(p, x - 27, BELT - 8, 54, 16, C.brown);
  rect(p, x - 14, BELT - 13, 5, 3, C.ink);
  box(p, x - 22, BELT - 26, 21, 14, C.steel4); box(p, x - 20, BELT - 24, 17, 10, C.ink);
  const lines = work < 0 ? 3 : 1 + Math.floor(work * 4);
  for (let i = 0; i < lines; i++) rect(p, x - 18, BELT - 22 + i * 2, [9, 12, 6, 11][i], 1, [C.yellow, C.greenLight, C.greenLight, C.greenLight][i]);
  box(p, x + 17, BELT - 17, 11, 7, C.steel2); rect(p, x + 19, BELT - 14, 7, 1, C.ink);
}

function boq(p: Pix, x: number, t: number, work: number) {
  const step = work < 0 ? -1 : Math.floor(work * 15);
  for (const px of [x - 27, x + 7]) box(p, px, 28, 4, FLOOR - 28, C.blue);
  [42, 56, 70].forEach((y, row) => {
    for (let i = 0; i < 5; i++) {
      const ix = x - 22 + i * 6;
      const hot = step === row * 5 + i;
      if (row === 0) { disc(p, ix, y - 7, 6, C.ink); disc(p, ix + 1, y - 6, 4, hot ? C.white : C.steel2); rect(p, ix + 2, y - 5, 2, 2, C.ink); }
      if (row === 1 && i < 4) { const bx = x - 22 + i * 7; rect(p, bx, y - 8, 7, 8, C.ink); const c = step === 5 + i ? C.white : C.orange; rect(p, bx + 1, y - 7, 5, 2, c); rect(p, bx + 3, y - 5, 1, 2, c); rect(p, bx + 1, y - 3, 5, 2, c); }
      if (row === 2) { rect(p, x - 23, y - 2 - i * 2, 30, 1, step >= 10 && step - 10 === i ? C.white : i % 2 ? C.steel4 : C.steel2); rect(p, x - 23, y - 1 - i * 2, 30, 1, C.ink); }
    }
    box(p, x - 27, y, 38, 4, C.blue);
  });
  blit(p, worker[work >= 0 && Math.floor(t * 5) % 2 ? 1 : 0], x + 13, BELT - 16);
  box(p, x + 12, 34, 16, 9, C.ink);
  digits(p, String(work < 0 ? 0 : 4 + step * 3).padStart(3, '0'), x + 15, 36, C.orangeLight);
}

function cogs(p: Pix, x: number, t: number, work: number) {
  box(p, x - 20, 24, 34, FLOOR - 24, C.orangeDark); rect(p, x - 19, 25, 30, FLOOR - 28, C.orange); rect(p, x - 19, 25, 30, 1, C.orangeLight);
  box(p, x - 17, 28, 28, 13, C.ink);
  const sum = work < 0 ? 0 : Math.floor(work * 9000 + ((t * 977) % 97));
  digits(p, '৳', x - 15, 32, C.yellow); digits(p, String(sum).padStart(4, '0'), x - 7, 32, C.yellow);
  const lit = work < 0 ? -1 : Math.floor(t * 11 * 7) % 16;
  for (let i = 0; i < 16; i++) {
    const kx = x - 16 + (i % 4) * 7; const ky = 44 + (i >> 2) * 7;
    box(p, kx, ky + (lit === i ? 1 : 0), 6, 6, lit === i ? C.skyLight : i % 4 === 3 ? C.yellow : C.white);
  }
  const coins = work < 0 ? 2 : 2 + Math.floor(work * 9);
  for (let i = 0; i < coins; i++) { const cx = x + 17 + (i % 3 === 1 ? 1 : 0); box(p, cx, BELT - 4 - i * 3, 11, 5, C.yellow); rect(p, cx + 7, BELT - 3 - i * 3, 3, 3, C.yellowDark); }
}

const pressAt = (work: number) => {
  if (work < 0) return 0;
  const s = work < 0.46 ? work / 0.46 : (work - 0.46) / 0.54;
  return s < 0.36 ? 0 : s < 0.48 ? (s - 0.36) / 0.12 : s < 0.62 ? 1 : 1 - (s - 0.62) / 0.38;
};
function pressBack(p: Pix, x: number) {
  for (const px of [x - 24, x + 17]) { box(p, px, 34, 8, FLOOR - 34, C.steel3); rect(p, px + 2, 36, 2, FLOOR - 38, C.steel1); }
  rect(p, x - 16, BELT - 28, 33, 28, C.yellowDark);
}
function pressFront(p: Pix, x: number, work: number) {
  const down = Math.round(pressAt(work) * 15);
  rect(p, x - 4, 40, 9, 12 + down, C.ink); rect(p, x - 3, 40, 7, 12 + down, C.steel2); rect(p, x - 2, 40, 2, 12 + down, C.white);
  box(p, x - 13, 47 + down, 27, 9, C.red); rect(p, x - 12, 48 + down, 25, 1, C.orangeLight); rect(p, x - 12, 53 + down, 25, 2, C.ink);
  box(p, x - 28, 22, 57, 19, C.steel4); rect(p, x - 27, 23, 55, 1, C.steel2);
  hazard(p, x - 27, 34, 55, 6);
  disc(p, x + 14, 23, 11, C.ink); disc(p, x + 15, 24, 9, C.white);
  line(p, x + 19, 28, x + 19 + (work < 0 ? -3 : Math.round(pressAt(work) * 5) - 2), 25, C.red);
  box(p, x - 22, 25, 14, 6, C.ink); rect(p, x - 20, 27, 10, 2, work < 0 ? C.greenDark : C.greenLight);
}

/** The painted back of a Bangladeshi truck. */
function truckBack(p: Pix, x: number, y: number) {
  for (let i = 0; i < 4; i++) { const bx = x + 3 + i * 8; box(p, bx, y - 7, 9, 9, C.orange); rect(p, bx + 1, y - 5, 2, 5, C.ink); rect(p, bx + 6, y - 5, 2, 5, C.ink); }
  box(p, x, y, 38, 26, C.yellow);
  box(p, x + 2, y + 2, 34, 13, C.pink);
  for (let i = 0; i < 4; i++) { const m = x + 7 + i * 8; poly(p, [[m - 3, y + 8.5], [m + 0.5, y + 4], [m + 4, y + 8.5], [m + 0.5, y + 13]], i % 2 ? C.yellow : C.skyLight); rect(p, m, y + 8, 1, 1, C.red); }
  for (let i = 0; i < 9; i++) rect(p, x + 2 + i * 4, y + 17, 2, 3, i % 2 ? C.green : C.blue);
  rect(p, x + 1, y + 21, 36, 4, C.greenDark);
  rect(p, x + 3, y + 22, 4, 2, C.red); rect(p, x + 31, y + 22, 4, 2, C.red);
  rect(p, x + 5, y + 26, 7, 6, C.ink); rect(p, x + 26, y + 26, 7, 6, C.ink);
}
function procurement(p: Pix, x: number, outside: number, road: number) {
  box(p, x - 28, 26, 56, FLOOR - 26, outside);
  rect(p, x - 27, 72, 54, FLOOR - 73, road);
  truckBack(p, x - 21, 50);
  rect(p, x - 27, 27, 54, 7, C.steel2);
  for (let i = 0; i < 3; i++) rect(p, x - 27, 28 + i * 2, 54, 1, C.steel3);
  rect(p, x - 27, 34, 54, 1, C.ink);
}

const gear = (p: Pix, cx: number, cy: number, r: number, teeth: number, turn: number, c: number) => {
  for (let i = 0; i < teeth; i++) {
    const a = turn + (i * 2 * Math.PI) / teeth;
    rect(p, Math.round(cx + Math.cos(a) * r) - 2, Math.round(cy + Math.sin(a) * r) - 2, 5, 5, C.ink);
  }
  disc(p, cx - r, cy - r, r * 2 + 1, C.ink);
  for (let i = 0; i < teeth; i++) {
    const a = turn + (i * 2 * Math.PI) / teeth;
    rect(p, Math.round(cx + Math.cos(a) * r) - 1, Math.round(cy + Math.sin(a) * r) - 1, 3, 3, c);
  }
  disc(p, cx - r + 1, cy - r + 1, r * 2 - 1, c);
  disc(p, cx - 2, cy - 2, 5, C.ink);
};
const limb = (p: Pix, x0: number, y0: number, x1: number, y1: number, c: number) => {
  line(p, x0 - 2, y0 - 2, x1 - 2, y1 - 2, C.ink, 6);
  line(p, x0 - 1, y0 - 1, x1 - 1, y1 - 1, c, 4);
};
function weld(p: Pix, x: number, t: number, work: number) {
  box(p, x - 28, 22, 56, FLOOR - 22, C.steel4);
  rect(p, x - 25, 25, 50, 2, C.steel3);
  box(p, x - 25, 29, 50, 42, C.steel5);
  const turn = work < 0 ? 0.2 : t * 3;
  gear(p, x + 11, 42, 8, 8, turn, C.steel3); gear(p, x - 5, 37, 5, 6, -turn * 1.5, C.yellowDark);
  if (work >= 0) { const glow = Math.floor(t * 20) % 2 ? C.orangeDark : C.brown; rect(p, x - 24, 62, 48, 8, glow); }
}
function weldArm(f: Factory, p: Pix, x: number, work: number) {
  const [tx, ty] = work < 0 ? [x - 6, BELT - 26] : weldTip(f, work);
  const ex = Math.round((x - 21 + tx) / 2) - 3; const ey = Math.min(BELT - 32, ty - 16);
  box(p, x - 28, BELT - 10, 14, 12, C.steel2);
  limb(p, x - 21, BELT - 11, ex, ey, C.orange); limb(p, ex, ey, tx - 2, ty - 5, C.orange);
  disc(p, x - 25, BELT - 15, 8, C.ink); disc(p, x - 24, BELT - 14, 6, C.yellow);
  disc(p, ex - 4, ey - 4, 8, C.ink); disc(p, ex - 3, ey - 3, 6, C.yellow);
  rect(p, tx - 3, ty - 6, 5, 6, C.ink); rect(p, tx - 1, ty - 3, 1, 3, C.steel2);
  if (work >= 0 && work < 0.92) { const r = 3 + (Math.floor(f.t * 24) % 3); rect(p, tx - r, ty, r * 2 + 1, 1, C.white); rect(p, tx, ty - r, 1, r * 2 + 1, C.white); disc(p, tx - 2, ty - 2, 5, C.yellowLight); }
}

function billing(p: Pix, x: number, t: number, work: number) {
  box(p, x - 25, 32, 38, FLOOR - 32, C.steel2); rect(p, x - 24, 33, 34, FLOOR - 35, C.white); rect(p, x - 24, 33, 34, 1, C.steel1);
  disc(p, x - 17, 21, 13, C.ink); disc(p, x - 16, 22, 11, C.white); disc(p, x - 12, 26, 3, C.ink); rect(p, x - 24, 32, 36, 1, C.ink);
  box(p, x - 21, 35, 19, 11, C.ink); digits(p, '৳', x - 19, 39, C.greenLight);
  if (work >= 0) for (let i = 0; i < Math.floor(work * 5); i++) rect(p, x - 11 + i * 2, 40, 1, 3, C.greenLight);
  box(p, x, 38, 8, 6, work >= 0 && Math.floor(t * 6) % 2 ? C.yellow : C.orange);
  rect(p, x - 21, 48, 28, 3, C.ink);
  const len = work < 0 ? 3 : 3 + Math.floor(work * 24);
  box(p, x - 18, 49, 22, len + 1, C.white); rect(p, x - 17, 49, 20, 1, C.steel3);
  for (let i = 3; i < len - 1; i += 3) rect(p, x - 15, 49 + len - i, i % 2 ? 15 : 11, 1, C.steel3);
  box(p, x + 16, 28, 11, FLOOR - 28, C.steel4); rect(p, x + 18, 30, 2, FLOOR - 33, C.steel3);
  box(p, x + 16, 20, 11, 9, work > 0.8 ? C.greenLight : C.greenDark); rect(p, x + 18, 22, 2, 3, work > 0.8 ? C.white : C.green);
}

// ---- the building ----

function wall(f: Factory, night: boolean): Pix {
  const p = pix(f.w, HEIGHT, C.yellowLight);
  for (let x = 2; x < f.w; x += 6) rect(p, x, 0, 1, FLOOR, 0xffe27a);
  rect(p, 0, 62, f.w, FLOOR - 62, C.yellow);
  for (let x = 2; x < f.w; x += 6) rect(p, x, 62, 1, FLOOR - 62, C.yellowDark);
  rect(p, 0, 61, f.w, 1, C.ink);
  const sky = night ? 0x18215e : C.sky;
  for (let i = 0; i < STATIONS; i++) {
    const x0 = Math.round(f.gap * i) + 6; const w = Math.round(f.gap) - 11;
    box(p, x0, 14, w, 16, sky);
    if (night) for (let s = 0; s < 4; s++) dot(p, x0 + 4 + ((s * 17 + i * 11) % (w - 8)), 17 + ((s * 5 + i * 3) % 9), C.yellowLight);
    else { rect(p, x0 + 5 + ((i * 13) % 20), 20, 11, 3, C.white); rect(p, x0 + 8 + ((i * 13) % 20), 18, 5, 2, C.white); }
    for (let m = 1; m < 4; m++) rect(p, x0 + Math.round((w * m) / 4), 14, 1, 16, C.ink);
    rect(p, x0, 21, w, 1, C.ink);
  }
  for (let i = 0; i <= STATIONS; i++) {
    const x = Math.round(f.gap * i) - 3;
    box(p, x, 0, 6, FLOOR, C.orange); rect(p, x + 1, 0, 1, FLOOR, C.orangeLight); rect(p, x + 4, 0, 1, FLOOR, C.orangeDark);
    poly(p, [[x - 5, 0], [x + 11, 0], [x + 6, 6], [x, 6]], C.ink);
  }
  rect(p, 0, FLOOR - 1, f.w, 1, C.ink);
  rect(p, 0, FLOOR, f.w, HEIGHT - FLOOR, C.steel3);
  rect(p, 0, FLOOR, f.w, 1, C.steel1);
  hazard(p, 0, HEIGHT - 6, f.w, 5);
  rect(p, 0, HEIGHT - 7, f.w, 1, C.ink); rect(p, 0, HEIGHT - 1, f.w, 1, C.ink);
  if (!night) return p;
  // At night one lamp lights the middle of each bay and the rest is dim.
  for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < f.w; x++) {
    const c = p.d[y * f.w + x];
    if (c === C.ink || c === sky) continue;
    const off = Math.abs(x - (Math.floor(x / f.gap) + 0.5) * f.gap) - (6 + y * 0.24);
    p.d[y * f.w + x] = dither(x, y, off / 5, c, mix(c, 0x141a52, y < FLOOR ? 0.62 : 0.4));
  }
  for (let i = 0; i < STATIONS; i++) { const x = centre(f, i); box(p, x - 9, 9, 19, 4, C.cream); rect(p, x - 9, 9, 19, 1, C.ink); }
  return p;
}

function belt(p: Pix, w: number, t: number) {
  for (let x = 10; x < w; x += 22) { rect(p, x, BELT + 8, 5, FLOOR - BELT - 7, C.ink); rect(p, x + 1, BELT + 8, 3, FLOOR - BELT - 8, C.steel4); }
  rect(p, 0, BELT, w, 9, C.ink);
  rect(p, 0, BELT + 1, w, 7, C.steel4);
  const spin = Math.floor(t * 10) % 4;
  for (let x = 1; x < w; x += 8) {
    disc(p, x, BELT + 1, 7, C.ink); disc(p, x + 1, BELT + 2, 5, C.steel1);
    const [dx, dy] = [[1, 0], [2, 1], [1, 2], [0, 1]][spin];
    dot(p, x + 2 + dx, BELT + 3 + dy, C.steel5);
  }
}

export function draw(f: Factory, p: Pix, night = false) {
  const key = `${f.w}${night}`;
  if (f.wall?.key !== key) f.wall = { key, art: wall(f, night) };
  p.d.set(f.wall.art.d);
  // How far each station is with its order, 0 to 1; -1 when it has none.
  const work = f.busy.map((busy, i) => {
    const o = f.orders.find((order) => order.at === i);
    return busy && o ? Math.min(1, 1 - Math.max(0, o.left) / WORK[i]) : -1;
  });
  const x = Array.from({ length: STATIONS }, (_, i) => centre(f, i));

  quotation(p, x[0], f.t, work[0]);
  boq(p, x[1], f.t, work[1]);
  cogs(p, x[2], f.t, work[2]);
  pressBack(p, x[3]);
  procurement(p, x[4], night ? 0x18215e : C.sky, night ? 0x2b3170 : C.steel3);
  weld(p, x[5], f.t, work[5]);
  billing(p, x[6], f.t, work[6]);

  // The travelling crane.
  const cx = Math.round(f.crane.x); const drop = f.crane.drop;
  rect(p, 0, RAIL - 1, f.w, 6, C.ink); rect(p, 0, RAIL, f.w, 4, C.steel2); rect(p, 0, RAIL + 2, f.w, 1, C.steel3);
  belt(p, f.w, f.t);
  for (const o of f.orders) {
    const g = GOODS[o.form];
    blit(p, g, Math.round(o.x - g.w / 2), BELT - g.h + 1 - Math.round(Math.sin(o.hop * Math.PI) * 4));
  }
  pressFront(p, x[3], work[3]);
  weldArm(f, p, x[5], work[5]);
  rect(p, cx - 1, 14, 3, drop + 2, C.ink);
  box(p, cx - 10, RAIL - 3, 21, 12, C.yellow); hazard(p, cx - 9, RAIL + 4, 19, 4); rect(p, cx - 9, RAIL - 2, 19, 1, C.yellowLight);
  box(p, cx - 8, 14 + drop, 17, 7, C.red); rect(p, cx - 7, 15 + drop, 15, 1, C.orangeLight); rect(p, cx - 7, 18 + drop, 4, 2, C.white); rect(p, cx + 4, 18 + drop, 4, 2, C.white);
  if (f.crane.load) { const b = pix(34, 8); beam(b, 0, 0, 34); blit(p, outlined(b), cx - 17, 20 + drop); }

  for (const b of f.bits) dot(p, Math.round(b.x), Math.round(b.y), b.c);
}
