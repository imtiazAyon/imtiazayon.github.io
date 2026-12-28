import * as line from '../scenes/factory.ts';
import { map } from '../scenes/map.ts';
import { pages } from '../scenes/pages.ts';
import { query } from '../scenes/query.ts';
import { school } from '../scenes/school.ts';
import { sky } from '../scenes/sky.ts';
import { street } from '../scenes/street.ts';
import { isNight, isPaused, repaint, setPaused, stage, start } from './stage.ts';

const root = document.documentElement;
const one = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T & Element>(selector)!;
const all = <T extends Element = HTMLElement>(selector: string) => [...document.querySelectorAll<T & Element>(selector)];

// ---- the pictures ----

const factory = line.create(480);
stage('factory', {
  size: (w) => line.resize(factory, w),
  tick: (dt) => line.tick(factory, dt),
  draw: (p, night) => line.draw(factory, p, night),
  point: (at) => { if (at) factory.crane.aim = Math.max(12, Math.min(factory.w - 12, at.x)); },
}, 7);

const roof = sky();
const sign = one('.sign');
const placeChimney = () => {
  const px = parseFloat(getComputedStyle(root).getPropertyValue('--px'));
  const box = sign.getBoundingClientRect();
  const text = one('.intro').getBoundingClientRect();
  // Between the name and the text when they stand next to each other, otherwise out of sight.
  roof.chimney = text.left > box.right ? Math.round((box.right + text.left) / 2 / px) - 7 : -100;
};
placeChimney();
addEventListener('resize', placeChimney);
stage('sky', roof, 6);
stage('pages', pages(), 7);
stage('map', map(), 5);
stage('query', query(), 6);
stage('school', school(), 12);
stage('street', street(), 3);
start();

const pause = one<HTMLButtonElement>('#pause');
const showPause = () => pause.setAttribute('aria-label', isPaused() ? 'Play the animations' : 'Pause the animations');
showPause();
pause.addEventListener('click', () => { setPaused(!isPaused()); showPause(); });

// ---- day and night ----

const theme = one<HTMLButtonElement>('#theme');
const showTheme = () => theme.setAttribute('aria-label', isNight() ? 'Switch to day' : 'Switch to night');
showTheme();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', showTheme);
theme.addEventListener('click', () => {
  root.dataset.theme = isNight() ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch { /* private browsing */ }
  showTheme();
  repaint();
});

// ---- the crane trolley shows how far down the page you are; the tag of the current section lights up ----

const trolley = one('.trolley');
const follow = () => {
  const room = root.scrollHeight - innerHeight;
  trolley.style.setProperty('--at', String(room > 0 ? Math.min(1, scrollY / room) : 0));
};
follow();
addEventListener('scroll', () => requestAnimationFrame(follow), { passive: true });
addEventListener('resize', follow);

const tags = all<HTMLAnchorElement>('.top nav a');
const sections = tags.map((a) => one(a.hash));
const current = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const tag = tags[sections.indexOf(e.target as HTMLElement)];
    if (e.isIntersecting) tag.setAttribute('aria-current', 'true');
    else tag.removeAttribute('aria-current');
  }
}, { rootMargin: '-45% 0px -54% 0px' });
sections.forEach((s) => current.observe(s));

// ---- word forms ----

const forms = all<HTMLButtonElement>('.forms button');
const words = all('.word');
forms.forEach((b, i) => b.addEventListener('click', () => {
  forms.forEach((other, k) => other.setAttribute('aria-pressed', String(k === i)));
  words.forEach((w, k) => { w.hidden = k !== i; });
}));

// ---- the crow on the sign ----

const crow = one('.crow');
const perches = all('.letter.perch');
let seat = -1;
const sit = () => {
  if (seat < 0) return;
  const l = perches[seat];
  crow.style.left = `${l.offsetLeft + l.offsetWidth / 2}px`;
  crow.style.top = `${l.offsetTop}px`;
};
function fly(to?: number) {
  if (isPaused() || crow.classList.contains('flying')) return;
  const next = to ?? (seat + 1 + Math.floor(Math.random() * (perches.length - 1))) % perches.length;
  crow.classList.toggle('left', next < seat);
  crow.classList.add('flying');
  seat = next;
  sit();
  setTimeout(() => crow.classList.remove('flying'), 700);
}
// It arrives once the letters have landed.
if (isPaused()) { seat = 5; sit(); } else setTimeout(fly, 1400, 5);
addEventListener('resize', sit);
perches.forEach((l, i) => l.addEventListener('pointerenter', () => i === seat && fly()));
setInterval(() => { if (!document.hidden && seat >= 0) fly(); }, 5200);
