import { getCollection } from 'astro:content';

export const allWriting = async () =>
  (await getCollection('writing', ({ data }) => import.meta.env.DEV || !data.hidden)).sort(
    (a, b) => b.data.published.valueOf() - a.data.published.valueOf(),
  );
export const allDemos = async () => (await getCollection('demos')).sort((a, b) => a.data.order - b.data.order);
