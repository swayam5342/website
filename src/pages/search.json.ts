import { GAMES } from '../games';
import { allDemos, allWriting } from '../pieces';
import { ALSO, PROJECTS } from '../projects';
import { SITE, subject } from '../site';

/** Every distinct word of a text, so the index stays small. */
const words = (t: string) => [...new Set(t.toLowerCase().match(/[a-z0-9][a-z0-9.+#_-]{1,24}/g) ?? [])].join(' ');

export async function GET() {
  const entries = [
    ...(await allWriting()).map((w) => ({ title: w.data.title, kind: `Article, ${subject(w.data.subject).name}`, href: `/writing/${w.id}/`, text: words(`${w.data.opening} ${w.data.topics.join(' ')} ${w.body ?? ''}`) })),
    ...PROJECTS.map((p) => ({ title: p.name, kind: `Project, ${subject(p.subject).name}`, href: `/projects/#${p.id}`, text: words(`${p.what} ${p.points.join(' ')} ${p.madeWith.join(' ')}`) })),
    ...(await allDemos()).map((d) => ({ title: d.data.title, kind: 'Demo', href: `/demos/${d.id}/`, text: words(`${d.data.opening} ${d.body ?? ''}`) })),
    ...GAMES.map((g) => ({ title: g.title, kind: 'Game', href: `/arcade/${g.id}/`, text: words(g.what) })),
    ...ALSO.map((a) => ({ title: a.name, kind: 'On GitHub', href: `${SITE.github}/${a.repo}`, text: words(a.what) })),
    { title: 'About', kind: 'Page', href: '/about/', text: 'contact email linkedin github who' },
    { title: 'Résumé', kind: 'Page', href: '/resume/', text: 'resume cv education skills certificates pdf vit iit' },
  ];
  return new Response(JSON.stringify(entries), { headers: { 'Content-Type': 'application/json' } });
}
