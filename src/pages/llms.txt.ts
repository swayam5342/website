import type { APIContext } from 'astro';
import { GAMES } from '../games';
import { allDemos, allWriting } from '../pieces';
import { PROJECTS } from '../projects';
import { SITE } from '../site';

/** A map of the site for language models, in the format described at llmstxt.org. */
export async function GET({ site }: APIContext) {
  const link = (name: string, to: string, note: string) => `- [${name}](${new URL(to, site)}): ${note}`;
  const sections: [string, string[]][] = [
    ['Pages', [
      link('About', '/about', 'Who Swayam is, what they study and how to get in touch'),
      link('Résumé', '/resume', 'Education, projects and skills'),
      link('Projects', '/projects', 'Every project, including smaller public repos'),
    ]],
    ['Projects', PROJECTS.map((p) => link(p.name, p.site ?? p.code ?? '/projects', p.what))],
    ['Writing', (await allWriting()).map((w) => link(w.data.title, `/writing/${w.id}`, w.data.opening))],
    ['Demos', (await allDemos()).map((d) => link(d.data.title, `/demos/${d.id}`, d.data.opening))],
    ['Source', PROJECTS.flatMap((p) => (p.code ? [link(p.name, p.code, `Source code, ${p.madeWith.join(', ')}`)] : []))],
    ['Optional', [
      link('Happy New Year 2027', '/2027', 'A new year card with fireworks'),
      ...GAMES.map((g) => link(g.title, `/arcade/${g.id}`, `Browser game. ${g.what}`)),
      link('RSS feed', '/feed.xml', 'New articles'),
      link('Blog', SITE.blog, 'A separate blog: articles and tools about how computers work'),
      link('GitHub', SITE.github, 'All public code'),
      link('LinkedIn', SITE.linkedin, 'The quickest way to get in touch'),
    ]],
  ];
  const text = `# ${SITE.name}\n\n> ${SITE.description}\n\n${sections.map(([name, links]) => `## ${name}\n\n${links.join('\n')}\n`).join('\n')}`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
