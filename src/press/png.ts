import sharp from 'sharp';
import { BASE } from '../schemes.ts';
import { inkAt, type Tone } from './tone.ts';

export type RGB = [number, number, number];
export const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
const INKS: Record<'light' | 'dark', RGB[]> = {
  light: [BASE.i1, BASE.i2[0], BASE.i3[0]].map(rgb),
  dark: [BASE.i1, BASE.i2[1], BASE.i3[1]].map(rgb),
};

/** Presses a tone into a PNG, `dot` pixels per dot. Paper is left transparent unless `paper` is given. */
export async function pressPng(tone: Tone, wide: number, high: number, dot: number, inks: 'light' | 'dark' | RGB[], paper?: RGB, strength = 255, shift = 0) {
  const set = typeof inks === 'string' ? INKS[inks] : inks;
  const px = Buffer.alloc(wide * high * 4);
  for (let y = 0, k = 0; y < high; y++)
    for (let x = 0; x < wide; x++, k += 4) {
      const n = inkAt(tone(x, y, wide, high), x, y);
      const c = n ? set[Math.min(2, n - 1 + shift)] : paper;
      if (c) px.set([...c, strength], k);
    }
  return sharp(px, { raw: { width: wide, height: high, channels: 4 } })
    .resize(wide * dot, high * dot, { kernel: 'nearest' })
    .png({ palette: true, colours: 5, dither: 0, compressionLevel: 9 })
    .toBuffer();
}
