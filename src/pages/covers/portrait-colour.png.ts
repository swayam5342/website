import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { toDots } from '../../logic/dots';

/** The same crop in colour, shown when the portrait is hovered, focused or tapped. Just as grainy: red, green and blue are each printed in four steps. */
export const GET: APIRoute = async () => {
  const w = 420, h = 560;
  const data = await sharp('src/assets/profile.jpeg').extract({ left: 72, top: 0, width: 371, height: 495 })
    .resize(w, h).removeAlpha().normalise().modulate({ saturation: 1.25 }).sharpen().raw().toBuffer();
  const px = Buffer.alloc(w * h * 3);
  for (let c = 0; c < 3; c++)
    toDots(Float32Array.from({ length: w * h }, (_, i) => (data[i * 3 + c] / 255) * 3), w, h, 3, 'passed-on', Math.random).out.forEach((n, i) => { px[i * 3 + c] = n * 85; });
  const png = await sharp(px, { raw: { width: w, height: h, channels: 3 } }).png({ palette: true, colours: 64, dither: 0 }).toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
