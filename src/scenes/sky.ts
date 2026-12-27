// Behind the name: the sky over Dhaka, kites, the metro, and the chimney of the factory below.
import { C, blit, box, disc, dot, line, mix, pix, poly, rect, recolour, type Pix } from '../art/pix.ts';
import { skyline } from '../art/places.ts';
import { metro } from '../art/traffic.ts';
import { dither, random, type Scene } from './scene.ts';

const CARS = 5;

function cloud(w: number): Pix {
  const h = Math.round(w * 0.42);
  const p = pix(w, h);
  const bumps: [number, number, number][] = [[0, 0.45, 0.38], [0.18, 0.1, 0.42], [0.45, 0, 0.36], [0.62, 0.35, 0.38]];
  const shape = (c: number, dy: number) => {
    bumps.forEach(([x, y, d]) => disc(p, Math.round(x * w), Math.round(y * h) + dy, Math.round(d * w), c));
    rect(p, Math.round(w * 0.12), Math.round(h * 0.7) + dy, Math.round(w * 0.74), h, c);
  };
  shape(C.steel1, 0);
  shape(C.white, -2);
  return p;
}

const nightTrain = recolour(metro, (c) => (c === C.ink ? C.yellowLight : mix(c, 0x18215e, 0.45)));

export function sky(): Scene & { chimney: number } {
  let w = 0;
  let h = 0;
  let t = 0;
  let train = -CARS * 34;
  let wait = 1.5;
  let puffs: { x: number; y: number; r: number; age: number }[] = [];
  let back: { night: boolean; art: Pix } | undefined;
  const clouds = [[0.05, 0.1, 44, 2.2], [0.42, 0.32, 30, 1.4], [0.7, 0.06, 52, 2.8], [0.9, 0.42, 34, 1.7]].map(([x, y, size, v]) => ({ x, y, v, art: cloud(size) }));

  function backdrop(night: boolean): Pix {
    const p = pix(w, h);
    const bands = night ? [0x10174a, 0x182160, 0x27307c, 0x453f93] : [C.sky, 0x86d5ff, C.skyLight, C.cream];
    for (let y = 0; y < h; y++) {
      const at = Math.min(2.999, (y / h) * 3.2);
      const i = Math.floor(at);
      const share = Math.max(0, (at - i - 0.35) / 0.65);
      for (let x = 0; x < w; x++) p.d[y * w + x] = dither(x, y, share, bands[i], bands[i + 1]);
    }
    const r = random(7);
    if (night) for (let i = 0; i < w / 4; i++) dot(p, Math.floor(r() * w), Math.floor(r() * h * 0.7), i % 5 ? 0x8f9be0 : C.white);
    const sx = Math.round(w * 0.47);
    if (night) { disc(p, sx, 5, 24, C.cream); disc(p, sx + 8, 2, 22, bands[0]); }
    else { disc(p, sx, 4, 28, C.yellowLight); disc(p, sx + 3, 7, 22, C.yellow); }

    // Two rows of the city, the far one paler.
    const far = night ? 0x202a72 : 0x9adcfb;
    const near = night ? 0x141b52 : 0x6fc3ef;
    const lit = night ? C.yellow : 0xc9efff;
    for (let x = -6; x < w; x += 20 + Math.floor(r() * 12)) skyline.block(p, x, h - 16, 14 + Math.floor(r() * 12), 26 + Math.floor(r() * 34), far, night ? 0x4a54a8 : 0xb9e8ff, r() > 0.4);
    let x = 4;
    const row = ['block', 'parliament', 'block', 'mosque', 'block', 'mast', 'block', 'block'] as const;
    for (let i = 0; x < w; i++) {
      const what = row[i % row.length];
      if (what === 'parliament') { skyline.parliament(p, x, h - 14, near, far); x += 74; }
      else if (what === 'mosque') { skyline.mosque(p, x + 3, h - 14, near, lit); x += 42; }
      else if (what === 'mast') { skyline.mast(p, x, h - 14, 46, near); x += 14; }
      else { const bw = 18 + Math.floor(r() * 10); skyline.block(p, x, h - 14, bw, 22 + Math.floor(r() * 26), near, lit, r() > 0.5); x += bw + 5; }
    }
    // Trees along the bottom, behind the viaduct.
    const leaf = night ? 0x0f3a4a : C.green;
    for (let i = -4; i < w; i += 9) { const d = 11 + Math.floor(r() * 6); disc(p, i, h - 8 - (d >> 1), d, i % 2 ? leaf : mix(leaf, C.ink, 0.18)); }
    rect(p, 0, h - 5, w, 5, mix(leaf, C.ink, 0.3));
    // The viaduct of the metro.
    const concrete = night ? 0x59639f : C.steel2;
    for (let i = 12; i < w; i += 46) { rect(p, i - 1, h - 13, 8, 13, C.ink); rect(p, i, h - 13, 6, 13, concrete); rect(p, i - 5, h - 14, 16, 3, C.ink); }
    rect(p, 0, h - 18, w, 6, C.ink); rect(p, 0, h - 17, w, 4, concrete); rect(p, 0, h - 17, w, 1, night ? 0x8a93cf : C.white);
    return p;
  }

  const scene: Scene & { chimney: number } = {
    /** Where the chimney stands; it has to fit between the name and the text. */
    chimney: -100,
    size(nw, nh) { w = nw; h = nh; back = undefined; },
    tick(dt) {
      t += dt;
      clouds.forEach((c) => { c.x += (c.v * dt) / w; if (c.x > 1.05) c.x = -60 / w; });
      if (wait > 0) wait -= dt;
      else { train += 60 * dt; if (train > w + 10) { train = -CARS * 34; wait = 5; } }
      puffs.forEach((p) => { p.age += dt; p.x += (3 + p.age * 3) * dt; p.y -= 11 * dt; p.r += 1.6 * dt; });
      puffs = puffs.filter((p) => p.age < 6);
      if (!puffs.length || puffs[puffs.length - 1].age > 0.75) puffs.push({ x: scene.chimney + 7, y: h - 76, r: 3, age: 0 });
    },
    draw(p, night) {
      if (back?.night !== night) back = { night, art: backdrop(night) };
      p.d.set(back.art.d);
      clouds.forEach((c) => {
        const x = Math.round(c.x * w);
        const y = Math.round(c.y * h);
        if (!night) blit(p, c.art, x, y);
        else blit(p, recolour(c.art, (v) => (v === C.white ? 0x3b459c : 0x2b3482)), x, y);
      });
      // Kites on their strings.
      [[0.443, 0.15, C.pink, C.yellow], [0.572, 0.24, C.orange, C.white], [0.022, 0.42, C.green, C.red]].forEach(([kx, ky, a, b], i) => {
        const x = Math.round(kx * w + Math.sin(t * 0.7 + i * 2) * 5);
        const y = Math.round(ky * h + Math.sin(t * 1.1 + i) * 4);
        line(p, x, y + 6, x + 16, h - 30, night ? 0x6f79c4 : C.white);
        poly(p, [[x - 6, y], [x + 0.5, y - 7], [x + 7, y], [x + 0.5, y + 7]], C.ink);
        poly(p, [[x - 4.5, y], [x + 0.5, y - 5.5], [x + 5.5, y], [x + 0.5, y + 5.5]], a);
        rect(p, x, y - 5, 1, 11, b); rect(p, x - 4, y, 9, 1, b);
        for (let k = 0; k < 4; k++) rect(p, x + Math.round(Math.sin(t * 5 + k) * 1.5), y + 8 + k * 2, 2, 1, k % 2 ? a : b);
      });
      if (train > -CARS * 34 && train < w) for (let i = 0; i < CARS; i++) blit(p, night ? nightTrain : metro, Math.round(train) + i * 34, h - 29);
      // The chimney and its smoke.
      const x = scene.chimney;
      puffs.forEach((s) => { const d = Math.round(s.r * 2); disc(p, Math.round(s.x - s.r) + 1, Math.round(s.y - s.r) + 1, d, night ? 0x3a4392 : C.steel2); disc(p, Math.round(s.x - s.r), Math.round(s.y - s.r), d, night ? 0x4c56a8 : C.white); });
      box(p, x + 1, h - 70, 12, 71, C.orange);
      rect(p, x + 2, h - 69, 2, 69, C.orangeLight); rect(p, x + 10, h - 69, 2, 69, C.orangeDark);
      for (const y of [h - 62, h - 48, h - 34]) { rect(p, x + 1, y, 12, 7, C.ink); rect(p, x + 2, y + 1, 10, 5, C.white); rect(p, x + 10, y + 1, 2, 5, C.steel2); }
      box(p, x - 1, h - 74, 16, 5, C.steel3); rect(p, x, h - 73, 14, 1, C.steel1);
    },
  };
  return scene;
}
