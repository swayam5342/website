import type { APIContext } from 'astro';

// search.json is only the data behind the search box.
export const GET = ({ site }: APIContext) =>
  new Response(`User-agent: *\nAllow: /\nDisallow: /search.json\n\nSitemap: ${new URL('/sitemap.xml', site)}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
