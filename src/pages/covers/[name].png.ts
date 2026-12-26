import type { APIRoute } from 'astro';
import { GAMES } from '../../games';
import { allDemos, allWriting } from '../../pieces';
import { cover, type Pattern } from '../../press/covers';
import { pressPng, type RGB } from '../../press/png';
import { noise, type Tone } from '../../press/tone';
import { SCHEMES } from '../../schemes';
import { subject } from '../../site';

type Job = { tone: Tone; size: [wide: number, high: number, dot: number]; inks: 'light' | 'dark' | RGB[]; paper?: boolean; strength?: number; only?: number };

const strata: Tone = (x, y, _w, h) => {
  const a = noise((x / h) * 1.5, (y / h) * 1.5, 21);
  return 0.2 + (y / h) * 2.6 + Math.sin((y / h + a) * 30) * 0.5 + (a - 0.5) * 2;
};

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
const edge: Tone = (x, y, w, h) => Math.max(0, 1 - x / w) ** 1.6 * (0.62 + 0.38 * Math.sin((y / h) * Math.PI * 2)) ;

export async function getStaticPaths() {
  const pieces: { id: string; title: string; pattern: Pattern }[] = [
    ...(await allWriting()).map((w) => ({ id: w.id, title: w.data.title, pattern: subject(w.data.subject).pattern })),
    ...(await allDemos()).map((d) => ({ id: d.id, title: d.data.title, pattern: d.data.pattern })),
    ...GAMES.map((g) => ({ id: g.id, title: g.title, pattern: g.pattern })),
  ];
  const twice = pieces.find((p, i) => pieces.findIndex((q) => q.id === p.id) !== i);
  if (twice) throw new Error(`Two pieces are both called "${twice.id}", so their covers would clash. Rename one.`);
  const path = (name: string, job: Job) => ({ params: { name }, props: job });
  return [
    path('icon', { tone: (_x, y) => y / 3.1, size: [12, 12, 8], inks: 'light', paper: true }),
    // Page edges: density falls away from the edge, and the wave repeats exactly once per tile.
    ...[{ end: '', inks: 'light' as const }, ...SCHEMES.map((s) => ({ end: `-${s.id}`, inks: [s.i1, s.i2[0], s.i3[0]].map(rgb) }))].flatMap(({ end, inks }) => [
      path(`edge-left${end}`, { tone: edge, size: [64, 320, 2], inks, strength: 30, only: 1 }),
      path(`edge-right${end}`, { tone: (x, y, w, h) => edge(w - 1 - x, y + h / 2, w, h), size: [64, 320, 2], inks, strength: 74 }),
    ]),
    path('site-link', { tone: strata, size: [200, 105, 6], inks: 'light', paper: true }),
    ...pieces.flatMap(({ id, title, pattern }) => {
      const tone = cover(title, pattern);
      return [
        path(`${id}-link`, { tone, size: [200, 105, 6], inks: 'light', paper: true }),
        ...(['light', 'dark'] as const).flatMap((inks) => [
          path(`${id}-card-${inks}`, { tone, size: [300, 150, 4], inks }),
          path(`${id}-banner-${inks}`, { tone, size: [512, 56, 5], inks }),
        ]),
      ];
    }),
  ];
}

export const GET: APIRoute<Job> = async ({ props }) => {
  const png = await pressPng(props.tone, ...props.size, props.inks, props.paper ? [244, 245, 240] : undefined, props.strength, props.only);
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
