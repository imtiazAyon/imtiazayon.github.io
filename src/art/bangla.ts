// Bangla words as pixels, made once from Hind Siliguri Bold at 26px. Each row is one hexadecimal number, one bit per pixel.
// The word forms are what the grammar itself produces for বই (book).
import { dot, pix, type Pix } from './pix.ts';

export type Part = 'stem' | 'form' | 'case';

export interface Word {
  english: string;
  bangla: string;
  width: number;
  /** The parts of the word, and the pixel where each one starts. */
  parts: { text: string; is: Part; x: number }[];
  rows: string;
}

export const WORD_HEIGHT = 24;

export const words: Word[] = [
  {
    english: 'book', bangla: 'বই', width: 28,
    parts: [{ text: 'বই', is: 'stem', x: 0 }],
    rows: '0001ff0 0001ff8 0001ffc 000073c 000003c 7fffffe fffffff fffffff 007f000 00381e0 01f87f8 07f8ff8 0ff8ffc 3ff8f3c 3f38f3c 3c3803c 3e3807c 3f38ff8 1ff8ff0 07f8fc0 03f87e0 00f83f8 00780fc 0000000',
  },
  {
    english: 'a book', bangla: 'একটা বই', width: 92,
    parts: [{ text: 'একটা', is: 'form', x: 0 }, { text: 'বই', is: 'stem', x: 65 }],
    rows: '00000000037f00000000ff0 0000000003ffc0000000ff8 0000000003ffc0000000ffc 0000000001e3c780000073c 000000000001c780000001c 01f8ffffffffffe07ffffff 03fcffffffffffe07ffffff 07feffffffffffe07ffffff 0ffe007c0fe01f80003f000 1f1e007c01c00780003c1e0 1e1e01ff81c0078000fc7f8 1e1e07ffc1cf878007fcffc 1e1e1fffe1cfc7800ffcffc 1fde3ffbf1cfc7801ffcf3c 0fde3e78f1c3e7803f3cf1c 0fde3c78f1c1e7803c3c03c 71de3c78f1c1e7803e3c07c 701e3f79f1c1e7803f3cff8 f81e1ff9f1e3e7801ffcff0 7ffe0ff9e1e7c78007fcfc0 7ffe03f9c1ff878003fc7e0 3ffe01f800ff078000fc1f8 1f1e0078007e0780007c0fc 00000000000000000000000',
  },
  {
    english: 'the book', bangla: 'বইটা', width: 49,
    parts: [{ text: 'বই', is: 'stem', x: 0 }, { text: 'টা', is: 'form', x: 27 }],
    rows: '0001ff0dfc000 0001ff8fff000 0001ffcfff000 000073c78f0e0 000003c0071e0 7fffffffffff8 ffffffffffff8 ffffffffffff8 007f003f807f0 00381e07001e0 01f87f87001e0 07f8ff873e1e0 0ff8ffc73f1e0 3ff8f3c73f1e0 3f38f3c70f9e0 3c3803c7079e0 3e3807c7079e0 3f38ff87079e0 1ff8ff078f9e0 07f8fc079f1e0 03f87e07fe1e0 00f83f83fc1e0 00780fc1f81e0 0000000000000',
  },
  {
    english: 'of the book', bangla: 'বইটার', width: 63,
    parts: [{ text: 'বই', is: 'stem', x: 0 }, { text: 'টা', is: 'form', x: 27 }, { text: 'র', is: 'case', x: 49 }],
    rows: '0001ff0dfc000000 0001ff8fff000000 0001ffcfff000000 000073c78f0e0000 000003c0071e0000 7ffffffffffffffe fffffffffffffffe fffffffffffffffe 007f003f807fc07c 00381e07001e0078 01f87f87001e01f8 07f8ff873e1e07f8 0ff8ffc73f1e1ff8 3ff8f3c73f1e3ff8 3f38f3c70f9e3f78 3c3803c7079e3c78 3e3807c7079e3c78 3f38ff87079e3f78 1ff8ff078f9e1ff8 07f8fc079f1e0ff8 03f87e07fe1e33f8 00f83f83fc1e79f8 00780fc1f81e7878 0000000000007800',
  },
  {
    english: 'the books', bangla: 'বইগুলো', width: 82,
    parts: [{ text: 'বই', is: 'stem', x: 0 }, { text: 'গুলো', is: 'form', x: 27 }],
    rows: '0001ff000000000000000 0001ff800000000000000 0001ffc00000000000000 000073c000000000000f0 000003c000000000000f0 7fffffe1f1c3ffffffffc fffffff3fbe3ffffffffc fffffff7fff3ffffffffc 007f000f9ff8ff000fff0 00381e0f8f78f000078f0 01f87f8fef78f01c378f0 07f8ff8fe078f07f7f8f0 0ff8ffc1e0f8f0ffff8f0 3ff8f3c0e3f0e0ffff8f0 3f38f3cfe3e0e1f3c78f0 3c3803cfc3f0e1e3c78f0 3e3807cf83f8e0f0078f0 3f38ff800078f0fc078f0 1ff8ff078078f0fc078f0 07f8fc07c078f87c078f0 03f87e03fff87c0c078f0 00f83f81fff07c00078f0 00780fc0ffe03c00078f0 000000001f80000000000',
  },
  {
    english: 'of the books', bangla: 'বইগুলোর', width: 96,
    parts: [{ text: 'বই', is: 'stem', x: 0 }, { text: 'গুলো', is: 'form', x: 27 }, { text: 'র', is: 'case', x: 81 }],
    rows: '0001ff000000000000000000 0001ff800000000000000000 0001ffc00000000000000000 000073c000000000000f0000 000003c000000000000f0000 7fffffe1f1c3ffffffffffff fffffff3fbe3ffffffffffff fffffff7fff3ffffffffffff 007f000f9ff8ff000fffc03c 00381e0f8f78f000078f003c 01f87f8fef78f01c378f00fc 07f8ff8fe078f07f7f8f07fc 0ff8ffc1e0f8f0ffff8f0ffc 3ff8f3c0e3f0e0ffff8f1ffc 3f38f3cfe3e0e1f3c78f3f3c 3c3803cfc3f0e1e3c78f3c3c 3e3807cf83f8e0f0078f3e3c 3f38ff800078f0fc078f3f3c 1ff8ff078078f0fc078f1ffc 07f8fc07c078f87c078f07fc 03f87e03fff87c0c078f1bfc 00f83f81fff07c00078f38fc 00780fc0ffe03c00078f3c7c 000000001f80000000003800',
  },
  {
    english: 'in the books', bangla: 'বইগুলোতে', width: 107,
    parts: [{ text: 'বই', is: 'stem', x: 0 }, { text: 'গুলো', is: 'form', x: 27 }, { text: 'তে', is: 'case', x: 81 }],
    rows: '0001ff000000000000000000000 0001ff800000000000000000000 0001ffc00000000000000000000 000073c000000000000f0000000 000003c000000000000f0000000 7fffffe1f1c3ffffffffffffffe fffffff3fbe3ffffffffffffffe fffffff7fff3ffffffffffffffe 007f000f9ff8ff000fffdfc0000 00381e0f8f78f000078f1e001c0 01f87f8fef78f01c378f1e007f0 07f8ff8fe078f07f7f8f1c3cff8 0ff8ffc1e0f8f0ffff8f3c3cffc 3ff8f3c0e3f0e0ffff8f3c3cf3c 3f38f3cfe3e0e1f3c78f3c3cf3c 3c3803cfc3f0e1e3c78f3c3cf3c 3e3807cf83f8e0f0078f3c3e03c 3f38ff800078f0fc078f3c1e07c 1ff8ff078078f0fc078f1e1f8f8 07f8fc07c078f87c078f1f0fff8 03f87e03fff87c0c078f1f87ff0 00f83f81fff07c00078f0f81fc0 00780fc0ffe03c00078f0780000 000000001f80000000000000000',
  },
];

/** What each part adds, for the captions. */
export const meaning: Record<string, string> = { বই: 'book', একটা: 'a', টা: 'the', গুলো: 'the, plural', র: 'of', তে: 'in' };

/** Unpacks a bitmap; colour gets the column of each pixel. */
function bitmap(rows: string, width: number, colour: (x: number) => number): Pix {
  const lines = rows.split(' ');
  const p = pix(width, lines.length);
  lines.forEach((row, y) => {
    const bits = [...row].map((h) => parseInt(h, 16).toString(2).padStart(4, '0')).join('');
    for (let x = 0; x < width; x++) if (bits[x] === '1') dot(p, x, y, colour(x));
  });
  return p;
}

export const word = (w: Word, colours: Record<Part, number>) =>
  bitmap(w.rows, w.width, (x) => colours[w.parts.findLast((part) => part.x <= x)!.is]);

/** পোস্টার লাগাবেন না, "do not put up posters", as painted on walls all over Dhaka. */
export const noPosters = (c: number) =>
  bitmap('0000000780000000000000000000000000000 0000003fe0000000000000000000000000000 0000003fe0000000000000000000000000000 00039c00e70000000038038c0000000000018 0873fffffffff87ffffc7bfffffffff87fffe 3dfffffffffff87ffffcfffffffffff87fffe 7dfffffffffff87ffffdfffffffffff87fffe f3c79c1ce700e0000e39c79c700e007000738 e3879cfee703e00e3e39c39c703e007000738 e3cf9cffe70fe01ffe39f39c70fe007000738 e1ff9ce7c71fe03ffe39fb9c71fe1e701f738 e0ff9c1f073ee039ce383b9c63ee3ff03ff38 e1f39c3f0738e039ce387b9c63ce7ff03ff38 e3c39c39e73ee03c0e3bfb9c73ee71f038f38 e3039c39e71fe01e0e3bf39c71fe70f038f38 f8039c38e707e00e0e38839c787e00f000738 78039c3fe73be0000e38039c3c3e00f000738 38039c1fe739e0000e38039c1c0e00f000738 0000000780380000000000000000000000000', 147, () => c);
