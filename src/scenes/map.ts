// A city map with vehicles reporting their position, for the GPS tracking service.
import { C, box, disc, dot, mix, pix, poly, rect, type Pix } from '../art/pix.ts';
import { random, type Scene } from './scene.ts';

export const HEIGHT = 99;
const ROAD = 7;
const GAPX = 34;
const GAPY = 30;

interface Vehicle { x: number; y: number; dx: number; dy: number; c: number; trail: { x: number; y: number; age: number }[]; v: number }

export function map(): Scene {
  let w = 0;
  let h = 0;
  let t = 0;
  let picked = 0;
  let near = false;
  let back: { night: boolean; art: Pix } | undefined;
  let cars: Vehicle[] = [];
  const colours = [C.orange, C.blue, C.pink, C.yellow, C.green, C.white, C.red];
  const cols = () => Math.floor((w - 12) / GAPX) + 1;
  const rows = () => Math.floor((h - 12) / GAPY) + 1;
  const nx = (i: number) => 12 + i * GAPX;
  const ny = (j: number) => 14 + j * GAPY;

  function ground(night: boolean) {
    const p = pix(w, h, night ? 0x1a2260 : 0xd9f2c4);
    const r = random(5);
    const river = night ? 0x2f4fb0 : C.sky;
    const roof = night ? [0x2c3684, 0x35409a, 0x242d74] : [C.cream, C.white, C.yellowLight, C.orangeLight, C.steel1];
    for (let i = -1; i <= cols(); i++) for (let j = -1; j <= rows(); j++) {
      const x = nx(i) + 5;
      const y = ny(j) + 5;
      const bw = GAPX - 10;
      const bh = GAPY - 10;
      if ((i * 3 + j * 5 + 40) % 7 === 0) {
        rect(p, x, y, bw, bh, night ? 0x1c5a4c : C.greenLight);
        for (let k = 0; k < 7; k++) { const a = x + 1 + Math.floor(r() * (bw - 6)); const b = y + 1 + Math.floor(r() * (bh - 6)); disc(p, a, b, 5, night ? 0x0f3f3a : C.greenDark); disc(p, a, b, 4, C.green); }
        continue;
      }
      for (let a = x; a < x + bw - 5; ) { const hw = 6 + Math.floor(r() * 6); for (let b = y; b < y + bh - 5; ) { const hh = 6 + Math.floor(r() * 5); box(p, a, b, Math.min(hw, x + bw - a), Math.min(hh, y + bh - b), roof[Math.floor(r() * roof.length)], night ? 0x10174a : mix(C.ink, C.white, 0.35)); b += hh + 1; } a += hw + 1; }
    }
    const edge = night ? 0x10174a : C.ink;
    const rx = w * 0.62;
    poly(p, [[rx - 2, -1], [rx + 22, -1], [rx - 8, h * 0.5], [rx + 6, h + 1], [rx - 20, h + 1], [rx - 32, h * 0.5]], edge);
    poly(p, [[rx, -1], [rx + 20, -1], [rx - 10, h * 0.5], [rx + 4, h + 1], [rx - 18, h + 1], [rx - 30, h * 0.5]], river);
    for (let i = 0; i < 16; i++) { const y = Math.floor(r() * h); rect(p, Math.round(rx - 4 - y * 0.12 - r() * 10), y, 5, 1, night ? 0x4a6ed0 : C.white); }
    const road = night ? 0x4a55a6 : C.white;
    const half = ROAD >> 1;
    for (let i = 0; i < cols(); i++) rect(p, nx(i) - half - 1, 0, ROAD + 2, h, edge);
    for (let j = 0; j < rows(); j++) rect(p, 0, ny(j) - half - 1, w, ROAD + 2, edge);
    for (let i = 0; i < cols(); i++) rect(p, nx(i) - half, 0, ROAD, h, road);
    for (let j = 0; j < rows(); j++) rect(p, 0, ny(j) - half, w, ROAD, road);
    const dash = night ? 0x7b86d6 : C.steel2;
    for (let i = 0; i < cols(); i++) for (let y = 1; y < h; y += 5) if (Math.abs(((y - 14) % GAPY + GAPY) % GAPY) > 5) rect(p, nx(i), y, 1, 2, dash);
    for (let j = 0; j < rows(); j++) for (let x = 1; x < w; x += 5) if (Math.abs(((x - 12) % GAPX + GAPX) % GAPX) > 5) rect(p, x, ny(j), 2, 1, dash);
    return p;
  }

  const turn = (c: Vehicle) => {
    const ways = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => !(dx === -c.dx && dy === -c.dy) && c.x + dx * GAPX > 0 && c.x + dx * GAPX < w && c.y + dy * GAPY > 0 && c.y + dy * GAPY < h);
    const straight = ways.find(([dx, dy]) => dx === c.dx && dy === c.dy);
    const pick = straight && Math.random() < 0.45 ? straight : ways[Math.floor(Math.random() * ways.length)] ?? [-c.dx, -c.dy];
    [c.dx, c.dy] = pick;
  };

  const pin = (p: Pix, x: number, y: number, c: number) => {
    disc(p, x - 5, y - 15, 11, C.ink); disc(p, x - 4, y - 14, 9, c); disc(p, x - 2, y - 12, 5, C.white);
    rect(p, x - 2, y - 6, 5, 2, C.ink); rect(p, x - 1, y - 6, 3, 1, c); rect(p, x - 1, y - 4, 3, 2, C.ink); rect(p, x, y - 5, 1, 2, c); dot(p, x, y - 2, C.ink);
  };

  return {
    size(nw, nh) {
      w = nw; h = nh; back = undefined;
      cars = Array.from({ length: Math.max(6, Math.round(w / 20)) }, (_, i) => ({
        x: nx((i * 2 + 1) % cols()), y: ny(i % rows()), dx: i % 2 ? 1 : 0, dy: i % 2 ? 0 : 1, c: colours[i % colours.length], trail: [], v: 11 + ((i * 7) % 9),
      }));
      cars.forEach(turn);
      picked %= cars.length;
    },
    tick(dt) {
      t += dt;
      if (!near && t % 4 < dt) picked = (picked + 1) % cars.length;
      for (const c of cars) {
        const along = c.dx ? (c.x - 12) / GAPX : (c.y - 14) / GAPY;
        const step = (c.v * dt) / (c.dx ? GAPX : GAPY) * (c.dx + c.dy);
        const crossing = step > 0 ? Math.floor(along + 1e-6) + 1 : Math.ceil(along - 1e-6) - 1;
        if ((step > 0 && along + step >= crossing) || (step < 0 && along + step <= crossing)) {
          if (c.dx) c.x = nx(crossing); else c.y = ny(crossing);
          turn(c);
        } else { c.x += c.dx * c.v * dt; c.y += c.dy * c.v * dt; }
        c.trail.forEach((d) => (d.age += dt));
        const last = c.trail[c.trail.length - 1];
        if (!last || Math.hypot(last.x - c.x, last.y - c.y) > 4) c.trail.push({ x: c.x, y: c.y, age: 0 });
        c.trail = c.trail.filter((d) => d.age < 2.4);
      }
    },
    draw(p, night) {
      if (back?.night !== night) back = { night, art: ground(night) };
      p.d.set(back.art.d);
      const chosen = cars[picked];
      for (const d of chosen.trail) rect(p, Math.round(d.x) - 1, Math.round(d.y) - 1, 2, 2, chosen.c === C.white ? C.ink : chosen.c);
      for (const c of cars) {
        // They keep left, as in Bangladesh.
        const x = Math.round(c.x + c.dy * 2);
        const y = Math.round(c.y - c.dx * 2);
        const [cw, ch] = c.dx ? [7, 5] : [5, 7];
        box(p, x - (cw >> 1), y - (ch >> 1), cw, ch, c.c);
        rect(p, x + c.dx - (c.dx ? 0 : 1), y + c.dy - (c.dy ? 0 : 1), c.dx ? 1 : 3, c.dx ? 3 : 1, C.ink);
      }
      const x = Math.round(chosen.x + chosen.dy * 2);
      const y = Math.round(chosen.y - chosen.dx * 2);
      const ring = 5 + Math.floor((t * 12) % 12);
      for (let a = 0; a < 40; a++) { const q = (a / 40) * Math.PI * 2; dot(p, Math.round(x + Math.cos(q) * ring), Math.round(y + Math.sin(q) * ring), night ? C.yellow : C.ink); }
      pin(p, x, y - 3 - (Math.floor(t * 4) % 2), chosen.c === C.white ? C.orange : chosen.c);
    },
    point(at) {
      near = !!at;
      if (!at) return;
      let best = Infinity;
      cars.forEach((c, i) => { const d = Math.hypot(c.x - at.x, c.y - at.y); if (d < best) { best = d; picked = i; } });
    },
  };
}
