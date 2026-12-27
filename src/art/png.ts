// Turns a picture into a PNG data address while the site is built. Uses Node, so never import it in the browser.
import { crc32, deflateSync } from 'node:zlib';
import { CLEAR, type Pix } from './pix.ts';

function chunk(type: string, data: Buffer) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
}

export function png(p: Pix): Buffer {
  const colours = [...new Set(p.d)].sort((a, b) => a - b);
  if (colours.length > 256) throw new Error(`Too many colours: ${colours.length}`);
  const index = new Map(colours.map((c, i) => [c, i]));
  const bits = colours.length <= 2 ? 1 : colours.length <= 4 ? 2 : colours.length <= 16 ? 4 : 8;
  const stride = Math.ceil((p.w * bits) / 8) + 1;
  const raw = Buffer.alloc(stride * p.h);
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++) {
      const at = x * bits;
      raw[y * stride + 1 + (at >> 3)] |= index.get(p.d[y * p.w + x])! << (8 - bits - (at & 7));
    }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(p.w, 0);
  head.writeUInt32BE(p.h, 4);
  head.set([bits, 3, 0, 0, 0], 8);
  const palette = Buffer.from(colours.flatMap((c) => (c === CLEAR ? [0, 0, 0] : [c >> 16, (c >> 8) & 255, c & 255])));
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', head),
    chunk('PLTE', palette),
    ...(colours[0] === CLEAR ? [chunk('tRNS', Buffer.from([0]))] : []),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

export const dataUri = (p: Pix) => `data:image/png;base64,${png(p).toString('base64')}`;
