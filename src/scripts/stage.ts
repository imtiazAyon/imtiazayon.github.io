// Puts the scenes on the page. A scene is drawn small, one canvas pixel for each art pixel, and CSS scales it up.
import { pix, type Pix } from '../art/pix.ts';
import type { Scene } from '../scenes/scene.ts';

interface Stage {
  canvas: HTMLCanvasElement;
  scene: Scene;
  /** Size of one art pixel in CSS pixels. */
  unit: number;
  picture: Pix;
  image: ImageData;
  visible: boolean;
}

const STEP = 1 / 30;
const root = document.documentElement;
const dark = matchMedia('(prefers-color-scheme: dark)');
const stages: Stage[] = [];
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
let last = 0;
let rest = 0;

export const isNight = () => (root.dataset.theme ?? (dark.matches ? 'dark' : 'light')) === 'dark';
export const isPaused = () => paused;

function paint(s: Stage) {
  s.scene.draw(s.picture, isNight());
  const from = s.picture.d;
  const to = new Uint32Array(s.image.data.buffer);
  for (let i = 0; i < from.length; i++) {
    const c = from[i];
    to[i] = c < 0 ? 0 : 0xff000000 | ((c & 255) << 16) | (c & 0xff00) | (c >> 16);
  }
  s.canvas.getContext('2d')!.putImageData(s.image, 0, 0);
}

function fit(s: Stage) {
  const frame = s.canvas.parentElement!;
  s.unit = parseFloat(getComputedStyle(frame).getPropertyValue('--px'));
  const w = Math.max(1, Math.ceil(frame.clientWidth / s.unit - 0.01));
  const h = Math.max(1, Math.ceil(frame.clientHeight / s.unit - 0.01));
  s.canvas.style.width = `${w * s.unit}px`;
  s.canvas.style.height = `${h * s.unit}px`;
  if (w === s.picture.w && h === s.picture.h) return;
  s.canvas.width = w;
  s.canvas.height = h;
  s.picture = pix(w, h);
  s.image = new ImageData(w, h);
  s.scene.size(w, h);
  paint(s);
}

function frame(now: number) {
  if (paused) return;
  requestAnimationFrame(frame);
  // After a pause or in a slow tab, carry on instead of catching up.
  rest += Math.min(0.1, (now - last) / 1000);
  last = now;
  if (rest < STEP) return;
  const steps = Math.floor(rest / STEP);
  rest -= steps * STEP;
  for (const s of stages) {
    if (!s.visible) continue;
    for (let i = 0; i < steps; i++) s.scene.tick(STEP);
    paint(s);
  }
}

export function setPaused(on: boolean) {
  const start = paused && !on;
  paused = on;
  root.classList.toggle('paused', on);
  if (start) {
    last = performance.now();
    requestAnimationFrame(frame);
  }
}

export const repaint = () => stages.forEach(paint);
dark.addEventListener('change', repaint);
addEventListener('resize', () => stages.forEach(fit));

const watch = new IntersectionObserver((entries) => {
  for (const e of entries) stages.find((s) => s.canvas.parentElement === e.target)!.visible = e.isIntersecting;
}, { rootMargin: '60px' });
const resize = new ResizeObserver((entries) => {
  for (const e of entries) fit(stages.find((s) => s.canvas.parentElement === e.target)!);
});

/** Runs a scene on the canvas with this name. warm: seconds to play ahead, for people who prefer a still picture. */
export function stage(name: string, scene: Scene, warm = 0) {
  const canvas = document.querySelector<HTMLCanvasElement>(`canvas[data-scene="${name}"]`)!;
  const s: Stage = { canvas, scene, unit: 1, picture: pix(1, 1), image: new ImageData(1, 1), visible: false };
  stages.push(s);
  fit(s);
  if (paused) { for (let t = 0; t < warm; t += STEP) scene.tick(STEP); paint(s); }
  watch.observe(canvas.parentElement!);
  resize.observe(canvas.parentElement!);

  const at = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / s.unit, y: (e.clientY - r.top) / s.unit };
  };
  const react = () => { if (paused) paint(s); };
  canvas.addEventListener('pointermove', (e) => { scene.point?.(at(e)); react(); });
  canvas.addEventListener('pointerleave', () => { scene.point?.(null); react(); });
  canvas.addEventListener('pointerdown', (e) => { scene.press?.(at(e)); react(); });
}

export function start() {
  root.classList.toggle('paused', paused);
  if (paused) return;
  last = performance.now();
  requestAnimationFrame(frame);
}
