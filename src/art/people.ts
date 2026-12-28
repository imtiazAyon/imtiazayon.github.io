import { C, art, dot, line, outlined, pix, rect, type Pix } from './pix.ts';

const key = {
  K: C.ink, W: C.white, Y: C.yellow, J: C.yellowDark, O: C.orange, o: C.orangeDark, h: C.skin, d: C.skinDark,
  B: C.blue, b: C.blueDark, G: C.green, g: C.greenDark, '1': C.steel1, '2': C.steel2, '3': C.steel3, '4': C.steel4, '5': C.steel5,
  P: C.pink, p: C.pinkDark, N: C.brown, n: C.brownDark,
};

const hat = `
...YYYYYY...
..YYWYYYYY..
.YYYYYYYYYY.
.JJJJJJJJJJ.
..dhhhhhhh..
..dhhhKhKh..
..dhhhhhhh..
...dhhhhh...`;

const legs = [`
..bbbbbbbb..
..bbb..bbb..
..bbb..bbb..
..555..555..`, `
..bbbbbbbb..
..bbb..bbb..
...bb.bbb...
...55.555...`];

/** A steel worker with a hard hat, facing right. Two frames. */
export const worker: Pix[] = [
  `
..OOYOOYOO..
.OOOYOOYOOO.
.hOOYYYYOOh.
.hOOYOOYOOh.
..oooooooo..`,
  `
..OOYOOYOOhh
.OOOYOOYOOO.
.hOOYYYYOO..
.hOOYOOYOO..
..oooooooo..`,
].map((body, i) => outlined(art(hat + body + legs[i], key)));

const short = `
.....HHHHHH...
....HHHHHHHH..
....HHHHhhhH..
....HHhhhhhh..
....dhhhKhKh..
....dhhhhhhh..
.....dhhhhh...`;
const braids = `
.....HHHHHH...
....HHHHHHHH..
...HHHHHhhhH..
...HHHHhhhhh..
...HdhhhKhKh..
..RRdhhhhhhh..
..HHHdhhhhh...`;

/** t is the tie, the sash or the scarf. The second frame swings the front arm. */
const shirts = [`
....TTTTttTT..
...TTTTTttTTT.
...hTTTTtTTTh.
...hTTTTTTTTh.`, `
....TTTTttTThh
...TTTTTttTTT.
...hTTTTtTTT..
...hTTTTTTTT..`];
const shirtsWithBag = [`
.AAKTTTTttTT..
AAAKTTTTttTTT.
AaaKTTTTtTTTh.
AAAKTTTTTTTTh.`, `
.AAKTTTTttTThh
AAAKTTTTttTTT.
AaaKTTTTtTTT..
AAAKTTTTTTTT..`];
const trousers = [`
....LLLLLLLL..
....LLL..LLL..
....LLL..LLL..
....SSS..SSS..`, `
....LLLLLLLL..
...LLLL..LLL..
..LLL.....LLL.
..SSS.....SSS.`];

interface Look { top: number; trim: number; legs: number; hair?: number; braids?: boolean; bag?: [number, number]; tall?: boolean }

/** Someone on the way to school, facing right, built like the steel worker. Two frames, one for each half of a step. */
export const person = (l: Look): Pix[] => [0, 1].map((f) => {
  const shirt = (l.bag ? shirtsWithBag : shirts)[f];
  const waist = l.tall ? '\n....TTTTTTTT..' : '';
  return outlined(art((l.braids ? braids : short) + shirt + waist + trousers[f], {
    K: C.ink, h: C.skin, d: C.skinDark, S: C.steel5, R: C.red,
    H: l.hair ?? C.ink, T: l.top, t: l.trim, L: l.legs, A: l.bag?.[0] ?? C.ink, a: l.bag?.[1] ?? C.ink,
  }));
});

const crowKey = { K: C.ink, '5': C.steel5, '3': C.steel3, W: C.white };
/** A house crow. 0 and 1 stand, 2 and 3 fly. */
export const crow: Pix[] = [
  `
.........555...
........55W5KK.
........5555KKK
.....33333355..
5...5533333....
5555555533.....
.5555555555....
...55555555....
.....5555......
......K.K......
......K.K......`,
  `
...............
.........555...
........55W5KK.
.....3333555KKK
5...55333333...
5555555533.....
.5555555555....
...55555555....
.....5555......
......K.K......
......K.K......`,
  `
....55.........
....555........
....5555.555...
.....555555W5KK
.....33333555KK
55..5533333....
5555555533.....
.555555555.....
....55555......
...............
...............`,
  `
...............
...............
.........555...
........55W5KK.
.....33333555KK
55..5533333....
5555555533.....
.555555555.....
...555555......
...5555........
...55..........`,
].map((p) => outlined(art(p, crowKey)));

/** Someone walking along the street: 0 and 1 are the two steps. */
export function walker(top: number, bottom: number, hair: number, scarf = false): Pix[] {
  return [0, 1].map((f) => {
    const p = pix(9, 19);
    rect(p, 2, 0, 5, 3, hair);
    rect(p, 2, 2, 5, 4, C.skin);
    rect(p, 2, 1, 2, 4, hair);
    dot(p, 6, 3, C.ink);
    rect(p, 1, 6, 6, 7, top);
    if (scarf) line(p, 2, 6, 6, 11, C.yellow, 2);
    rect(p, f ? 1 : 3, 7, 2, 5, C.skinDark);
    rect(p, 2, 13, 5, 2, bottom);
    if (f) { rect(p, 1, 15, 2, 3, bottom); rect(p, 5, 15, 2, 3, bottom); rect(p, 1, 18, 2, 1, C.ink); rect(p, 6, 18, 2, 1, C.ink); }
    else { rect(p, 3, 15, 3, 3, bottom); rect(p, 3, 18, 4, 1, C.ink); }
    return outlined(p);
  });
}
