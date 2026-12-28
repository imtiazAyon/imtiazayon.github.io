// The ERP query assistant: a question is typed, the SQL is written and checked, and the rows come back.
// The questions, the queries and the numbers fit the sample data of the project.
import { C, box, line, rect, type Pix } from '../art/pix.ts';
import { write } from '../art/glyphs.ts';
import type { Scene } from './scene.ts';

export const HEIGHT = 108;
const WIDTH = 157;
const TALL = 98;

interface Ask { question: string; sql: string[]; rows: [string, number][] }

const ASKS: Ask[] = [
  {
    question: 'WHY ARE WORK ORDERS ON HOLD?',
    sql: ['SELECT HOLD_REASON, COUNT(*)', 'FROM WORK_ORDER', "WHERE STATUS = 'ON_HOLD'", 'GROUP BY HOLD_REASON'],
    rows: [['MATERIAL SHORTAGE', 8], ['MACHINE BREAKDOWN', 5], ['QUALITY ISSUE', 3]],
  },
  {
    question: 'HOW MANY CUSTOMERS PER SEGMENT?',
    sql: ['SELECT SEGMENT, COUNT(*)', 'FROM CUSTOMER', 'GROUP BY SEGMENT', 'ORDER BY COUNT(*) DESC'],
    rows: [['RETAILER', 23], ['FLEET', 7], ['DISTRIBUTOR', 6], ['ONLINE', 4]],
  },
  {
    question: 'TOP 3 CATEGORIES OF MATERIAL?',
    sql: ['SELECT CATEGORY, COUNT(*)', 'FROM MATERIAL GROUP BY CATEGORY', 'ORDER BY COUNT(*) DESC', 'LIMIT 3'],
    rows: [['FRAME', 10], ['FINISHING', 9], ['WHEEL', 7]],
  },
];
const KEYWORDS = new Set(['SELECT', 'FROM', 'WHERE', 'GROUP', 'BY', 'ORDER', 'DESC', 'LIMIT']);

export function query(): Scene {
  let w = WIDTH;
  let h = HEIGHT;
  let t = 0;
  let at = 0;
  // When each part of an answer starts, in seconds.
  const typed = (a: Ask) => 0.6 + a.question.length / 22;
  const written = (a: Ask) => typed(a) + 0.6 + a.sql.join('').length / 60;
  const shown = (a: Ask) => written(a) + 0.7;

  function sql(p: Pix, x: number, y: number, text: string, letters: number) {
    let cx = x;
    let left = letters;
    for (const word of text.split(' ')) {
      if (left <= 0) return;
      cx += write(p, word.slice(0, left), cx, y, KEYWORDS.has(word) ? C.sky : /^['\d]/.test(word) ? C.greenLight : C.white) + 4;
      left -= word.length + 1;
    }
  }

  return {
    size(nw, nh) { w = nw; h = nh; },
    tick(dt) {
      t += dt;
      if (t > shown(ASKS[at]) + 4.5) { t = 0; at = (at + 1) % ASKS.length; }
    },
    draw(p, night) {
      p.d.fill(night ? 0x14604a : C.green);
      // Table lines in the background.
      for (let y = 6; y < h; y += 12) rect(p, 0, y, w, 1, night ? 0x1c7a5c : 0x2fbd72);
      for (let x = 10; x < w; x += 24) rect(p, x, 0, 1, h, night ? 0x1c7a5c : 0x2fbd72);

      const a = ASKS[at];
      const x = Math.max(1, (w - WIDTH) >> 1);
      const y = Math.max(1, (h - TALL - 2) >> 1);
      rect(p, x + 2, y + 2, WIDTH, TALL, C.ink);
      box(p, x, y, WIDTH, TALL, C.white);
      rect(p, x + 1, y + 1, WIDTH - 2, 7, C.greenDark);
      rect(p, x + 1, y + 8, WIDTH - 2, 1, C.ink);
      for (const i of [0, 1, 2]) rect(p, x + 4 + i * 4, y + 3, 2, 2, C.greenLight);

      // The question.
      box(p, x + 4, y + 12, WIDTH - 8, 11, C.steel1);
      const letters = Math.max(0, Math.floor((t - 0.6) * 22));
      const end = write(p, a.question.slice(0, letters), x + 8, y + 15, C.ink);
      if (t < typed(a) && Math.floor(t * 4) % 2 === 0) rect(p, x + 8 + end, y + 14, 1, 7, C.orangeDark);

      // The SQL, and the mark once it has passed the check.
      box(p, x + 4, y + 26, WIDTH - 8, 33, C.steel5);
      let left = Math.floor((t - typed(a) - 0.3) * 60);
      a.sql.forEach((text, i) => { sql(p, x + 8, y + 29 + i * 7, text, left); left -= text.length; });
      if (t > written(a)) {
        const m = x + WIDTH - 19;
        box(p, m, y + 45, 12, 11, C.green);
        line(p, m + 3, y + 50, m + 4, y + 52, C.white, 2); line(p, m + 5, y + 51, m + 8, y + 48, C.white, 2);
      }

      // The rows.
      const since = t - shown(a);
      if (since <= 0) return;
      const most = Math.max(...a.rows.map((r) => r[1]));
      a.rows.forEach(([name, value], i) => {
        const grown = Math.min(1, Math.max(0, since * 2.5 - i * 0.35));
        if (!grown) return;
        const ry = y + 63 + i * 8;
        write(p, name, x + 8, ry, C.ink);
        rect(p, x + 86, ry, Math.max(1, Math.round((value / most) * 48 * grown)), 5, C.green);
        const n = String(value);
        write(p, n, x + WIDTH - 8 - n.length * 4 + 1, ry, C.ink);
      });
    },
  };
}
