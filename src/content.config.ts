import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { SUBJECT_IDS } from './site';

const writing = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    opening: z.string(),
    published: z.coerce.date(),
    subject: z.enum(SUBJECT_IDS),
    topics: z.array(z.string()).default([]),
    /** Unpublished pieces show up in `npm run dev` only. */
    hidden: z.boolean().default(false),
  }),
});

const demos = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/demos' }),
  schema: z.object({
    title: z.string(),
    opening: z.string(),
    order: z.number(),
    kind: z.enum(['Machines', 'Systems', 'Pictures']),
    pattern: z.enum(['ripples', 'territories', 'folds', 'blocks', 'grid', 'spiral']),
    madeWith: z.array(z.string()),
    code: z.url().optional(),
  }),
});

export const collections = { writing, demos };
