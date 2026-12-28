// A school in the morning. Staff check in on their phone, which only works inside the marked area around the building.
import { C, CLEAR, blit, box, disc, dot, line, mix, pix, poly, rect, type Pix } from '../art/pix.ts';
import { person } from '../art/people.ts';
import { random, type Scene } from './scene.ts';

export const HEIGHT = 84;
const GROUND = 72;

const SPEED = 12; // everyone walks at the same speed, so nobody walks through anybody
const STRIDE = 2.6; // pixels for each half of a step

interface Person { x: number; look: Pix[]; staff: boolean }

// In the order they arrive. Staff have a phone instead of a school bag.
const LOOKS = [
  { staff: false, look: person({ top: C.white, trim: C.red, legs: C.blueDark, bag: [C.orange, C.orangeDark] }) },
  { staff: false, look: person({ top: C.blue, trim: C.white, legs: C.white, braids: true, bag: [C.pink, C.pinkDark] }) },
  { staff: true, look: person({ top: C.skyLight, trim: C.blueDark, legs: C.steel5, tall: true }) },
  { staff: false, look: person({ top: C.white, trim: C.red, legs: C.blueDark, hair: C.brownDark, bag: [C.green, C.greenDark] }) },
  { staff: false, look: person({ top: C.blue, trim: C.white, legs: C.white, braids: true, bag: [C.yellow, C.yellowDark] }) },
  { staff: true, look: person({ top: C.pink, trim: C.yellow, legs: C.pinkDark, braids: true, tall: true }) },
];

export function school(): Scene {
  let w = 0;
  let h = HEIGHT;
  let t = 0;
  let next = 0.5;
  let count = 0;
  let people: Person[] = [];
  let back: { night: boolean; art: Pix } | undefined;
  const right = () => w - 6;
  const left = () => Math.max(44, w - 132);
  const gate = () => left() - 12;
  // The inside of the entrance, 16 pixels wide.
  const door = () => Math.round((left() + right()) / 2) - 8;

  function backdrop(night: boolean) {
    const p = pix(w, h, night ? 0x232c72 : C.skyLight);
    const r = random(3);
    if (night) for (let i = 0; i < 30; i++) dot(p, Math.floor(r() * w), Math.floor(r() * 40), C.white);
    else for (const [x, y] of [[0.12, 10], [0.62, 5]]) { const a = Math.round(x * w); rect(p, a, y + 3, 22, 5, C.white); rect(p, a + 4, y, 11, 4, C.white); }
    const g = h - HEIGHT + GROUND;
    // Trees behind.
    for (const [x, d] of [[2, 26], [18, 20], [left() - 18, 22]]) { rect(p, x + (d >> 1) - 1, g - 12, 4, 12, C.brownDark); disc(p, x, g - 10 - d, d, C.ink); disc(p, x + 1, g - 9 - d, d - 2, night ? 0x14604a : C.green); disc(p, x + 3, g - 7 - d, Math.round(d * 0.4), night ? 0x1c7a5c : C.greenLight); }
    // Two floors with open corridors.
    const x0 = left();
    const x1 = right();
    const bw = x1 - x0;
    const wall = night ? 0xc79a2a : C.yellow;
    box(p, x0, g - 50, bw, 50, wall);
    rect(p, x0 + 1, g - 49, bw - 2, 1, C.yellowLight);
    box(p, x0 - 3, g - 54, bw + 6, 6, C.orange); rect(p, x0 - 2, g - 53, bw + 4, 1, C.orangeLight);
    box(p, x0 - 1, g - 27, bw + 2, 4, C.white);
    const mid = Math.round((x0 + x1) / 2);
    for (const y of [g - 45, g - 21]) for (let x = x0 + 5; x < x1 - 14; x += 15) {
      if (y > g - 30 && Math.abs(x + 5 - mid) < 13) continue;
      box(p, x, y, 11, 12, night ? C.yellowLight : C.sky);
      rect(p, x + 5, y, 1, 12, C.ink); rect(p, x, y + 6, 11, 1, C.ink);
      rect(p, x - 1, y + 12, 13, 2, C.ink); rect(p, x, y + 12, 11, 1, C.white);
    }
    // The entrance with a book above it.
    box(p, mid - 13, g - 62, 26, 42, C.white);
    poly(p, [[mid - 15, g - 61], [mid, g - 71], [mid + 15, g - 61]], C.ink); poly(p, [[mid - 12, g - 62], [mid, g - 69.5], [mid + 12, g - 62]], C.orange);
    box(p, mid - 9, g - 57, 18, 12, C.blue); rect(p, mid - 7, g - 55, 6, 7, C.white); rect(p, mid + 1, g - 55, 6, 7, C.white);
    for (const i of [0, 1, 2]) { rect(p, mid - 6, g - 54 + i * 2, 4, 1, C.steel3); rect(p, mid + 2, g - 54 + i * 2, 4, 1, C.steel3); }
    for (const x of [mid - 11, mid + 1]) { box(p, x, g - 41, 10, 11, night ? C.yellowLight : C.sky); }
    box(p, mid - 13, g - 25, 26, 25, C.white); box(p, mid - 9, g - 20, 18, 20, C.brown); rect(p, mid, g - 19, 1, 19, C.ink); dot(p, mid - 2, g - 9, C.yellow); dot(p, mid + 2, g - 9, C.yellow);
    // Ground, with the area where checking in works painted on it.
    rect(p, 0, g, w, h - g, night ? 0x1c5a4c : C.greenLight);
    rect(p, 0, g, w, 1, C.ink);
    rect(p, gate(), g + 1, w - gate(), h - g - 1, night ? 0x9a7a2e : C.cream);
    for (let x = gate(); x < w; x += 6) rect(p, x, h - 3, 3, 1, C.orange);
    for (let y = g + 2; y < h - 2; y += 4) rect(p, gate(), y, 1, 2, C.orange);
    // Flag pole.
    rect(p, x0 - 9, g - 58, 3, 58, C.ink); rect(p, x0 - 8, g - 58, 1, 58, C.steel1);
    return p;
  }

  return {
    size(nw, nh) { w = nw; h = nh; back = undefined; },
    tick(dt) {
      t += dt;
      next -= dt;
      if (next <= 0) {
        people.push({ x: -16, ...LOOKS[count % LOOKS.length] });
        count++;
        next = 2.3 + ((count * 7) % 5) * 0.3;
      }
      for (const p of people) p.x += SPEED * dt;
      people = people.filter((p) => p.x < door() + 16);
    },
    draw(p, night) {
      if (back?.night !== night) back = { night, art: backdrop(night) };
      p.d.set(back.art.d);
      const g = h - HEIGHT + GROUND;
      // Flag of Bangladesh.
      const fx = left() - 7;
      for (let i = 0; i < 25; i++) {
        const y = g - 57 + Math.round(Math.sin(t * 5 - i * 0.45) * (i / 25) * 2);
        rect(p, fx + i, y - 1, 1, 17, C.ink);
        rect(p, fx + i, y, 1, 15, i === 24 ? C.ink : 0x0b6b4f);
        const half = Math.round(Math.sqrt(Math.max(0, 25 - (i - 11) ** 2)));
        if (half) rect(p, fx + i, y + 7 - half + 1, 1, half * 2 - 1, 0xf0384a);
      }
      const d = door();
      // The door is open while someone goes in; whoever is past the frame is behind the wall.
      if (people.some((q) => q.x > d - 16)) { rect(p, d, g - 19, 16, 19, C.brownDark); rect(p, d, g - 19, 2, 19, C.brown); rect(p, d + 14, g - 19, 2, 19, C.brown); }
      for (const q of people) {
        const frame = q.look[Math.floor(q.x / STRIDE) & 1];
        const x = Math.round(q.x);
        // Up from the path to the door step just before the entrance.
        const y = g + Math.max(0, Math.min(5, Math.ceil((d - x) / 2))) - frame.h;
        blit(p, x > d ? { ...frame, d: frame.d.map((c, i) => (x + (i % frame.w) < d + 16 ? c : CLEAR)) } : frame, x, y);
        // The phone, and what it answers once its owner is inside the area.
        if (!q.staff || x > d - 4) continue;
        box(p, x + 12, y + 8, 4, 6, C.white);
        const past = x + 8 - gate();
        if (past < -14 || past > 24) continue;
        const inside = past >= 0;
        box(p, x + 2, y - 13, 13, 11, inside ? C.green : C.white); rect(p, x + 7, y - 3, 3, 1, inside ? C.green : C.white); dot(p, x + 8, y - 2, C.ink);
        if (inside) { line(p, x + 5, y - 8, x + 7, y - 6, C.white, 2); line(p, x + 7, y - 6, x + 11, y - 10, C.white, 2); }
        else for (const k of [0, 1, 2]) rect(p, x + 5 + k * 3, y - 8, 2, 2, Math.floor(t * 5) % 3 === k ? C.ink : mix(C.ink, C.white, 0.6));
      }
    },
  };
}
