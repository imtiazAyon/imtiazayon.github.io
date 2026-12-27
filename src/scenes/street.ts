// The street behind the contact details: a painted wall, a tea stall, wires with crows, and the traffic.
// Everything stands on the bottom edge, so the wall simply gets taller with the text in front of it.
import { C, CLEAR, at as colourAt, blit, box, disc, dot, line, mix, pix, poly, rect, type Pix } from '../art/pix.ts';
import { noPosters } from '../art/bangla.ts';
import { crow, walker } from '../art/people.ts';
import { brick } from '../art/steel.ts';
import { bus, cng, rickshaw, teaStall, truck } from '../art/traffic.ts';
import { dither, random, type Scene } from './scene.ts';

const ROAD = 40; // height of the road
const PATH = 9; // height of the footpath
const TOP = 34; // where the wall begins; the sky and the wires are above it

interface Vehicle { art: Pix[]; x: number; v: number; near: boolean; horn: number; stop: number }
interface Bird { x: number; y: number; hx: number; vx: number; vy: number; away: number; flip: boolean }
interface Walker { look: Pix[]; x: number; v: number }

export function street(): Scene {
  let w = 0;
  let h = 0;
  let t = 0;
  let traffic: Vehicle[] = [];
  let people: Walker[] = [];
  let birds: Bird[] = [];
  let back: { night: boolean; art: Pix } | undefined;
  const pole = () => Math.round(w > 260 ? w * 0.6 : w * 0.16);
  const stall = () => w - 66 - Math.round(Math.max(6, (w - 400) / 2));
  const wire = (x: number, i: number) => {
    // Two spans of sagging cable, left and right of the pole.
    const from = x < pole() ? pole() - 230 : pole();
    const u = (x - from) / 230;
    const s = ((u % 1) + 1) % 1;
    return 9 + i * 3 + 4 * (i % 2 ? 9 : 7) * s * (1 - s);
  };

  function backdrop(night: boolean) {
    const p = pix(w, h);
    const r = random(11);
    const road = h - ROAD;
    const foot = road - PATH;
    const sky = night ? [0x10174a, 0x27307c] : [C.sky, C.skyLight];
    for (let y = 0; y < TOP + 2; y++) for (let x = 0; x < w; x++) p.d[y * w + x] = dither(x, y, y / TOP, sky[0], sky[1]);
    if (night) for (let i = 0; i < w / 9; i++) dot(p, Math.floor(r() * w), Math.floor(r() * TOP), C.white);
    // Trees looking over the wall.
    for (let x = -6; x < w; x += 58) for (let k = 0; k < 4; k++) { const d = 16 + Math.floor(r() * 9); disc(p, x + k * 9, TOP + 3 - d + Math.floor(r() * 6), d, night ? 0x0f3f3a : k % 2 ? C.green : C.greenDark); }

    const paint = night ? 0x2f7f78 : C.greenLight;
    rect(p, 0, TOP, w, foot - TOP, paint);
    rect(p, 0, foot - 16, w, 16, night ? 0x1c5752 : C.green);
    rect(p, 0, foot - 17, w, 1, C.ink);
    // Where the paint has come off.
    const bricks = pix(w, h);
    for (let y = TOP; y < foot; y += brick.h) for (let x = 0; x < w; x += brick.w) blit(bricks, brick, x, y);
    const patch = (x: number, y: number, pw: number, ph: number) => {
      const shape = pix(w, h);
      const outline = [[0, 0.3], [0.12, 0.05], [0.4, 0.15], [0.62, 0], [0.9, 0.12], [1, 0.45], [0.88, 0.8], [0.6, 0.85], [0.42, 1], [0.15, 0.85], [0.05, 0.6]];
      poly(shape, outline.map(([a, b]) => [x + a * pw, y + b * ph]), C.ink);
      const inside = (a: number, b: number) => colourAt(shape, a, b) !== CLEAR;
      for (let b = y - 1; b <= y + ph; b++) for (let a = x - 1; a <= x + pw; a++) {
        if (inside(a, b)) dot(p, a, b, night ? mix(colourAt(bricks, a, b), 0x10174a, 0.45) : colourAt(bricks, a, b));
        else if (inside(a - 1, b) || inside(a + 1, b) || inside(a, b - 1) || inside(a, b + 1)) dot(p, a, b, night ? 0x1c5752 : C.white);
      }
    };
    patch(-8, foot - 46, 40, 27);
    patch(Math.round(w * 0.47), TOP + 9, 34, 20);
    patch(w - 32, foot - 58, 44, 26);
    // The notice, and the posters.
    if (w > 340) {
      const sign = noPosters(night ? 0xff8a7a : C.red);
      const x = pole() + 8;
      blit(p, sign, Math.min(x, w - sign.w - 4), TOP + 9);
    }
    const poster = (x: number, y: number, c: number, kind: number) => {
      box(p, x, y, 17, 22, night ? mix(c, 0x10174a, 0.4) : c);
      if (kind === 0) { disc(p, x + 4, y + 3, 9, C.ink); disc(p, x + 5, y + 5, 7, C.skin); rect(p, x + 3, y + 14, 11, 2, C.ink); rect(p, x + 5, y + 18, 7, 1, C.ink); }
      else { rect(p, x + 3, y + 3, 11, 3, C.ink); rect(p, x + 3, y + 8, 11, 6, kind === 1 ? C.white : C.yellow); rect(p, x + 3, y + 16, 8, 1, C.ink); rect(p, x + 3, y + 18, 10, 1, C.ink); }
    };
    const px = pole() + (w > 260 ? 10 : 14);
    for (let i = 0; i < 3 && px + i * 16 + 17 < stall() - 1; i++) poster(px + i * 16, foot - 36 + (i % 2) * 2, [C.yellow, C.pink, C.yellow][i], i === 1 ? 1 : 0);
    // Coping stones, footpath, kerb, road.
    box(p, -1, TOP - 3, w + 2, 6, night ? 0x59639f : C.steel2); for (let x = 22; x < w; x += 24) rect(p, x, TOP - 2, 1, 4, C.ink);
    rect(p, 0, foot, w, PATH, night ? 0x4a5490 : C.steel2); rect(p, 0, foot, w, 1, C.ink);
    for (let x = 6; x < w; x += 18) rect(p, x, foot + 1, 1, PATH - 4, night ? 0x3a4380 : C.steel3);
    for (let x = 0; x < w; x += 10) rect(p, x, road - 3, 5, 3, night ? 0xb5a04a : C.yellow); for (let x = 5; x < w; x += 10) rect(p, x, road - 3, 5, 3, C.ink);
    rect(p, 0, road - 4, w, 1, C.ink);
    rect(p, 0, road, w, ROAD, night ? 0x232a4d : C.steel4); rect(p, 0, road, w, 1, C.ink);
    for (let x = 4; x < w; x += 26) rect(p, x, road + 19, 14, 2, night ? 0x8a93cf : C.white);
    for (let i = 0; i < w / 7; i++) dot(p, Math.floor(r() * w), road + 2 + Math.floor(r() * (ROAD - 3)), night ? 0x343d6b : C.steel3);
    // The electric pole with everything that hangs on it.
    const x = pole();
    rect(p, x, 2, 5, foot + 2, C.ink); rect(p, x + 1, 2, 3, foot + 1, night ? 0x59639f : C.steel3); rect(p, x + 1, 2, 1, foot + 1, night ? 0x7b86d6 : C.steel1);
    box(p, x - 11, 7, 27, 4, C.brown); box(p, x - 8, 14, 21, 4, C.brown);
    for (const k of [-10, -4, 8, 13]) rect(p, x + k, 5, 2, 2, C.steel1);
    box(p, x + 5, 20, 11, 13, C.steel4); rect(p, x + 7, 22, 2, 9, C.steel3); rect(p, x + 11, 22, 2, 9, C.steel3);
    for (let i = 0; i < 5; i++) for (let k = 0; k < w; k++) dot(p, k, Math.round(wire(k, i)), C.ink);
    // A bundle of spare cable, as on every pole in the city.
    for (const d of [13, 9]) { disc(p, x - 11 + ((13 - d) >> 1), 19 + ((13 - d) >> 1), d, C.ink); disc(p, x - 10 + ((13 - d) >> 1), 20 + ((13 - d) >> 1), d - 2, d === 13 ? C.steel4 : night ? 0x27307c : paint); }
    // Street lamp.
    line(p, x + 4, 4, x + 18, 2, C.ink, 2); box(p, x + 17, 1, 11, 4, night ? C.yellowLight : C.steel1);
    if (night) for (let y = 6; y < road; y++) { const half = 4 + (y - 6) * 0.32; for (let k = Math.round(x + 22 - half); k < x + 22 + half; k++) if (k >= 0 && k < w && ((k + y) & 1)) p.d[y * w + k] = mix(p.d[y * w + k], C.yellow, 0.32); }
    return p;
  }

  const spawn = (v: Vehicle) => {
    // Everyone keeps left, so the near lane goes to the left.
    v.x = v.near ? w + 10 + Math.random() * 90 : -v.art[0].w - 10 - Math.random() * 90;
  };

  return {
    size(nw, nh) {
      const first = !w;
      const old = w;
      w = nw; h = nh; back = undefined;
      if (first) {
        traffic = ([[cng, 0.12, 30, false], [rickshaw, 0.42, 17, true], [truck, 0.6, 24, false], [bus, 0.95, 27, true], [cng, 0.72, 33, true], [rickshaw, 0.88, 15, false]] as const)
          .map(([art, x, v, near]) => ({ art, x: x * w, v, near, horn: 0, stop: 0 }));
        people = [
          { look: walker(C.pink, C.pinkDark, C.ink, true), x: 0.3 * w, v: 9 },
          { look: walker(C.white, C.steel5, C.steel3), x: 0.75 * w, v: -8 },
          { look: walker(C.orange, C.blueDark, C.ink), x: 0.5 * w, v: 12 },
        ];
      } else traffic.forEach((v) => (v.x *= w / old));
      birds = [-46, -31, 34, 49, 92].map((d, i) => { const x = pole() + d; return { x, y: 0, hx: x, vx: 0, vy: 0, away: 0, flip: i % 2 === 0 }; }).filter((b) => b.hx > 4 && b.hx < w - 18);
    },
    tick(dt) {
      t += dt;
      for (const v of traffic) {
        v.horn = Math.max(0, v.horn - dt);
        const dir = v.near ? -1 : 1;
        // Nobody drives through the one in front.
        const front = v.near ? v.x : v.x + v.art[0].w;
        const blocked = traffic.some((o) => { if (o === v || o.near !== v.near) return false; const tail = o.near ? o.x + o.art[0].w : o.x; const space = (tail - front) * dir; return space > -20 && space < 7; });
        if (blocked) { v.stop += dt; if (v.stop > 1.2) { v.horn = 0.7; v.stop = -2.5; } }
        else { v.x += dir * v.v * dt; v.stop = Math.min(0, v.stop + dt); }
        if (v.near ? v.x < -v.art[0].w - 4 : v.x > w + 4) spawn(v);
      }
      for (const p of people) { p.x += p.v * dt; if (p.x > w + 14) p.x = -14; if (p.x < -14) p.x = w + 14; }
      for (const b of birds) {
        if (!b.away) continue;
        b.away -= dt;
        if (b.away > 1.2) { b.x += b.vx * dt; b.y += b.vy * dt; }
        else { const u = Math.max(0, b.away / 1.2); b.x = b.hx + b.vx * u * 0.9; b.y = -44 * u; }
        if (b.away <= 0) { b.away = 0; b.x = b.hx; b.y = 0; }
      }
    },
    draw(p, night) {
      if (back?.night !== night) back = { night, art: backdrop(night) };
      p.d.set(back.art.d);
      const road = h - ROAD;
      for (const b of birds) {
        const flying = b.away > 0;
        const frame = crow[flying ? 2 + (Math.floor(t * 9) % 2) : Math.floor(t * 0.8 + b.hx) % 5 === 0 ? 1 : 0];
        blit(p, frame, Math.round(b.x), Math.round(wire(b.hx + 7, 0) + b.y) - 11, flying ? b.vx < 0 !== b.away < 1.2 : b.flip);
      }
      const s = stall();
      for (const q of people) if (q.v < 10) blit(p, q.look[Math.floor(t * 5 + q.x) & 1], Math.round(q.x), road - 24, q.v < 0);
      blit(p, teaStall[Math.floor(t * 1.5) % 2], s, road - 60);
      // A customer with a glass of tea.
      if (s > 40) { const look = walker(C.yellow, C.steel5, C.ink)[0]; blit(p, look, s - 15, road - 22); rect(p, s - 6, road - 15 - (Math.floor(t * 0.7) % 3 ? 0 : 3), 3, 4, C.ink); rect(p, s - 5, road - 14 - (Math.floor(t * 0.7) % 3 ? 0 : 3), 1, 2, C.brownLight); }
      for (const q of people) if (q.v >= 10) blit(p, q.look[Math.floor(t * 6 + q.x) & 1], Math.round(q.x), road - 22);
      for (const near of [false, true]) for (const v of traffic) {
        if (v.near !== near) continue;
        const a = v.art[Math.floor(Math.abs(v.x) / 3) % 2];
        const x = Math.round(v.x);
        const y = (near ? h - 3 : h - 21) - a.h;
        if (night && v.art !== rickshaw) {
          const lx = near ? x : x + a.w;
          for (let i = 0; i < 26; i++) for (let j = -2 - (i >> 2); j <= 2 + (i >> 2); j++) { const k = near ? lx - i : lx + i; const m = y + a.h - 12 + j; if (k >= 0 && k < w && m < h && ((k + m) & 1)) p.d[m * w + k] = mix(p.d[m * w + k], C.yellow, 0.45 - i * 0.012); }
        }
        blit(p, a, x, y, near);
        if (v.horn > 0) { const hx = near ? x - 8 : x + a.w + 3; const hy = y + a.h - 18; for (const [dy, len] of [[-4, 3], [0, 5], [4, 3]]) rect(p, near ? hx + 5 - len : hx, hy + dy, len, 2, night ? C.yellow : C.white); }
      }
    },
    point(at) {
      if (!at) return;
      for (const b of birds) if (!b.away && Math.abs(b.hx + 7 - at.x) < 14 && at.y < TOP) { b.away = 5; b.vx = at.x < b.hx + 7 ? 46 : -46; b.vy = -34; }
    },
    press(at) {
      for (const v of traffic) if (at.x > v.x && at.x < v.x + v.art[0].w && at.y > h - (v.near ? 3 : 21) - v.art[0].h) v.horn = 0.8;
    },
  };
}
