import * as line from '../scenes/factory.ts';
import { map } from '../scenes/map.ts';
import { pages } from '../scenes/pages.ts';
import { school } from '../scenes/school.ts';
import { sky } from '../scenes/sky.ts';
import { street } from '../scenes/street.ts';
import { isNight, isPaused, repaint, setPaused, stage, start } from './stage.ts';

const root = document.documentElement;
const one = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T & Element>(selector)!;
const all = <T extends Element = HTMLElement>(selector: string) => [...document.querySelectorAll<T & Element>(selector)];

// ---- the order line, its buttons and the text on the desk ----

const factory = line.create(480);
const stations = all<HTMLButtonElement>('.stations button');
const text = one('#station-text');
const intro = text.innerHTML;
const billed = one('#billed');
const waiting = one('#waiting');
let chosen = -1;

const show = (to: HTMLElement, value: string) => { if (to.textContent !== value) to.textContent = value; };

function choose(i: number) {
  chosen = i === chosen ? -1 : i;
  stations.forEach((b, k) => b.setAttribute('aria-pressed', String(k === chosen)));
  if (chosen < 0) text.innerHTML = intro;
  else {
    const name = document.createElement('strong');
    name.textContent = stations[chosen].dataset.name!;
    text.replaceChildren(name, ` ${stations[chosen].dataset.about}`);
  }
}
stations.forEach((b, i) => {
  b.addEventListener('click', () => choose(i));
  // On small screens the line is wider than the window.
  b.addEventListener('focus', () => b.scrollIntoView({ block: 'nearest', inline: 'center' }));
});

stage('factory', {
  size: (w) => line.resize(factory, w),
  tick(dt) {
    line.tick(factory, dt);
    stations.forEach((b, i) => b.classList.toggle('busy', factory.busy[i]));
    show(billed, String(factory.billed).padStart(3, '0'));
    show(waiting, String(factory.waiting));
  },
  draw: (p, night) => line.draw(factory, p, night),
  point: (at) => { if (at) factory.crane.aim = Math.max(12, Math.min(factory.w - 12, at.x)); },
  press: (at) => choose(Math.min(line.STATIONS - 1, Math.floor(at.x / factory.gap))),
}, 7);

const pause = one<HTMLButtonElement>('#pause');
const showPause = () => { pause.textContent = isPaused() ? 'Play' : 'Pause'; };
pause.addEventListener('click', () => { setPaused(!isPaused()); showPause(); });
one('#new-order').addEventListener('click', () => {
  factory.waiting = Math.min(9, factory.waiting + 1);
  show(waiting, String(factory.waiting));
  if (isPaused()) { setPaused(false); showPause(); }
});

// ---- the other pictures ----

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
stage('school', school(), 8.2);
stage('street', street(), 3);
showPause();
start();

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
