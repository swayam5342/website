import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { allWriting } from '../pieces';
import { SITE } from '../site';

export async function GET({ site }: APIContext) {
  return rss({
    title: SITE.name, description: SITE.description, site: site!, trailingSlash: false,
    items: (await allWriting()).map((w) => ({ title: w.data.title, description: w.data.opening, pubDate: w.data.published, link: `/writing/${w.id}`, categories: w.data.topics })),
  });
}
