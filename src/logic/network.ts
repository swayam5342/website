/** The rules of Least Privilege: a network, and the fewest links to cut so that root can't be reached. */
export interface Node { name: string; x: number; y: number }
export interface Link { from: number; to: number }
export interface Network { nodes: Node[]; links: Link[]; fewest: number }

/** A route from the first node to the last that avoids every cut link, as a list of link numbers. */
export function routeLeft(net: Pick<Network, 'nodes' | 'links'>, cut: ReadonlySet<number>): number[] | null {
  const came = new Map<number, number>([[0, -1]]), line = [0], end = net.nodes.length - 1;
  while (line.length) {
    const at = line.shift()!;
    if (at === end) {
      const route: number[] = [];
      for (let n = end; n !== 0;) { const l = came.get(n)!; route.unshift(l); n = net.links[l].from; }
      return route;
    }
    net.links.forEach((l, i) => { if (l.from === at && !cut.has(i) && !came.has(l.to)) { came.set(l.to, i); line.push(l.to); } });
  }
  return null;
}

/** By Menger's theorem the fewest cuts equals the most routes that share no link, found by augmenting paths. */
export function fewestCuts(net: Pick<Network, 'nodes' | 'links'>): number {
  const used = net.links.map(() => false), end = net.nodes.length - 1;
  for (let found = 0; ; found++) {
    const came = new Map<number, { link: number; back: boolean }>(), seen = new Set([0]), line = [0];
    while (line.length && !seen.has(end)) {
      const at = line.shift()!;
      net.links.forEach((l, i) => {
        const to = l.from === at && !used[i] ? l.to : l.to === at && used[i] ? l.from : -1;
        if (to >= 0 && !seen.has(to)) { seen.add(to); came.set(to, { link: i, back: to === l.from }); line.push(to); }
      });
    }
    if (!seen.has(end)) return found;
    for (let n = end; n !== 0;) { const c = came.get(n)!; used[c.link] = !c.back; n = c.back ? net.links[c.link].to : net.links[c.link].from; }
  }
}

const NAMES = ['web', 'cron', 'backup', 'deploy', 'ci', 'logs', 'docker', 'database', 'ssh key', 'sudo rule', 'mail', 'proxy', 'vault', 'monitor', 'build', 'cache'];

export function network(level: number, random: () => number): Network {
  const columns = Math.min(5, 2 + Math.floor(level / 3)), narrow = Math.min(4, 2 + Math.floor((level + 1) / 4));
  const names = [...NAMES].sort(() => random() - 0.5), some = (n: number) => Math.floor(random() * n);
  for (;;) {
    const nodes: Node[] = [{ name: 'intern', x: 0, y: 0.5 }], groups: number[][] = [[0]];
    for (let c = 1; c <= columns; c++) {
      const n = narrow + 1 + (columns * (narrow + 2) <= NAMES.length ? some(2) : 0), group: number[] = [];
      for (let i = 0; i < n; i++) { group.push(nodes.length); nodes.push({ name: names[(nodes.length - 1) % names.length], x: c / (columns + 1), y: (i + 0.5) / n + (random() - 0.5) * 0.06 }); }
      groups.push(group);
    }
    groups.push([nodes.length]); nodes.push({ name: 'root', x: 1, y: 0.5 });
    const links: Link[] = [], add = (from: number, to: number) => { if (!links.some((l) => l.from === from && l.to === to)) links.push({ from, to }); };
    // One gap between columns is crossed by only a few links. Finding it is the puzzle.
    const neck = 1 + some(columns - 1);
    for (let g = 0; g + 1 < groups.length; g++) {
      const a = groups[g], b = groups[g + 1];
      const beside = (k: number) => Math.min(b.length - 1, Math.max(0, Math.round(((k + 0.5) / a.length) * b.length - 0.5 + (random() - 0.5) * 1.6)));
      if (a.length === 1 || b.length === 1) for (const i of a) for (const j of b) add(i, j);
      else if (g === neck) for (let k = 0; k < narrow; k++) { const from = Math.floor(((k + random()) / narrow) * a.length); add(a[from], b[beside(from)]); }
      else a.forEach((i, k) => { add(i, b[beside(k)]); add(i, b[beside(k)]); if (random() < 0.4) add(i, b[beside(k)]); });
    }
    const fewest = fewestCuts({ nodes, links });
    // Skip puzzles that are solved by cutting everything beside the intern or beside root.
    if (fewest >= 2 && fewest < groups[1].length && fewest < groups.at(-2)!.length) return { nodes, links, fewest };
  }
}
