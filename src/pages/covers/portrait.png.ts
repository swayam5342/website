import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { toDots } from '../../logic/dots';

/** The photo on the About page, printed in three greys. Each dot passes its rounding error to its neighbours. */
export const GET: APIRoute = async () => {
  const w = 420, h = 560, shades = [[244, 245, 240], [168, 165, 171], [94, 91, 99], [24, 22, 28]];
  const { data } = await sharp('src/assets/profile.jpeg').extract({ left: 72, top: 0, width: 371, height: 495 })
    .resize(w, h).greyscale().normalise().clahe({ width: 140, height: 140, maxSlope: 2 }).sharpen().raw().toBuffer({ resolveWithObject: true });
  const tones = Float32Array.from({ length: w * h }, (_, i) => (1 - data[i] / 255) * 3);
  const { out } = toDots(tones, w, h, 3, 'passed-on', Math.random), px = Buffer.alloc(w * h * 3);
  out.forEach((n, i) => px.set(shades[n], i * 3));
  const png = await sharp(px, { raw: { width: w, height: h, channels: 3 } }).png({ palette: true, colours: 4, dither: 0 }).toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
