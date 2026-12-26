import type { APIContext } from 'astro';
import { GAMES } from '../games';
import { allDemos, allWriting } from '../pieces';

export async function GET({ site }: APIContext) {
  const paths = [
    '/', '/about/', '/writing/', '/projects/', '/resume/', '/demos/', '/arcade/',
    ...(await allWriting()).map((w) => `/writing/${w.id}/`),
    ...(await allDemos()).map((d) => `/demos/${d.id}/`),
    ...GAMES.map((g) => `/arcade/${g.id}/`),
  ];
  const urls = paths.map((p) => `<url><loc>${new URL(p, site)}</loc></url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
}
