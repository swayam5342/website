import type { APIRoute } from 'astro';
import sharp from 'sharp';

/** The same crop in colour, shown when the portrait is hovered, focused or tapped. */
export const GET: APIRoute = async () => {
  const jpg = await sharp('src/assets/profile.jpeg').extract({ left: 72, top: 0, width: 371, height: 495 }).resize(630, 840).jpeg({ quality: 84 }).toBuffer();
  return new Response(new Uint8Array(jpg), { headers: { 'Content-Type': 'image/jpeg' } });
};
