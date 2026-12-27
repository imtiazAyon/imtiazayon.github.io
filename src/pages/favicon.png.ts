// The first letter of the sign as the icon in the browser tab.
import { C, blit, drawn } from '../art/pix.ts';
import { png } from '../art/png.ts';
import { letter } from '../art/sign.ts';

export const GET = () =>
  new Response(new Uint8Array(png(drawn(32, 32, (p) => blit(p, letter('M', C.orange, C.orangeDark, C.orangeLight), 1, 1)))));
