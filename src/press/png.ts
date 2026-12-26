import sharp from 'sharp';
import { inkAt, type Tone } from './tone.ts';

export type RGB = [number, number, number];
/** Keep these in step with --i1, --i2 and --i3 in src/styles/site.css. */
export const INKS: Record<'light' | 'dark', RGB[]> = {
  light: [[168, 223, 226], [255, 8, 132], [34, 4, 46]],
  dark: [[168, 223, 226], [255, 43, 149], [74, 17, 99]],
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
