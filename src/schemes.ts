/**
 * The site's own colours (BASE, the same as in src/styles/site.css) and the others a visitor can pick in the header.
 * Pairs are [light, dark]. Inks run from lightest to deepest.
 */
type Pair = [light: string, dark: string];
export interface Scheme { id: string; name: string; paper: Pair; i1: string; i2: Pair; i3: Pair; act: Pair }

/** An empty id: these colours apply when no scheme is picked. */
export const BASE: Scheme = { id: '', name: 'Cobalt', paper: ['#f3f5f8', '#080c16'], i1: '#a9dcf5', i2: ['#4a80ff', '#5588ff'], i3: ['#070b33', '#1a2a78'], act: ['#1d4fd8', '#86aaff'] };

export const SCHEMES: Scheme[] = [
  { id: 'magenta', name: 'Magenta', paper: ['#f4f5f0', '#100915'], i1: '#a8dfe2', i2: ['#ff0884', '#ff2b95'], i3: ['#22042e', '#4a1163'], act: ['#c4086c', '#ff62b0'] },
  { id: 'ember', name: 'Ember', paper: ['#f7f3ea', '#120b08'], i1: '#f6cf8b', i2: ['#f2541b', '#ff6a2b'], i3: ['#2b0a08', '#5e1a10'], act: ['#b03306', '#ff8a55'] },
  { id: 'riso', name: 'Riso', paper: ['#f6f4ef', '#0a0d18'], i1: '#ffc2b3', i2: ['#ff5a47', '#ff6452'], i3: ['#0c1a4a', '#20358a'], act: ['#bd2a18', '#ff8f80'] },
  { id: 'gold', name: 'Gold', paper: ['#f7f5ec', '#0e0d0a'], i1: '#f3e3a1', i2: ['#f2b200', '#ffc21a'], i3: ['#1c1710', '#4a3a12'], act: ['#7d5800', '#ffcb45'] },
  { id: 'moss', name: 'Moss', paper: ['#f3f5ec', '#0a100b'], i1: '#d3e08a', i2: ['#26a65b', '#35b96a'], i3: ['#06231a', '#124a35'], act: ['#0d6e3a', '#6fdc97'] },
  { id: 'lagoon', name: 'Lagoon', paper: ['#f2f5f3', '#071013'], i1: '#ffc9a3', i2: ['#00a89e', '#14b8ad'], i3: ['#04222b', '#0d4553'], act: ['#006f68', '#4fd8cd'] },
  { id: 'ultraviolet', name: 'Ultraviolet', paper: ['#f5f4f8', '#0c0915'], i1: '#d9f26b', i2: ['#9474ff', '#9a7bff'], i3: ['#150736', '#35207a'], act: ['#5b34d6', '#b9a2ff'] },
  { id: 'mono', name: 'Mono', paper: ['#f5f5f2', '#0d0d0d'], i1: '#cfd0cc', i2: ['#8c8d8a', '#949592'], i3: ['#141414', '#3a3a3a'], act: ['#17161a', '#f2f2f0'] },
];

/** One rule per scheme, for src/pages/schemes.css.ts. The greys are mixed from the paper and the deepest ink. */
export function rule(s: Scheme): string {
  const pair = (light: string, dark: string) => `light-dark(${light}, ${dark})`, [paper, night] = s.paper;
  const ink = [`color-mix(in srgb, #17161a 85%, ${s.i3[0]})`, '#f3f1ef'];
  const light = (n: number) => `color-mix(in srgb, ${ink[0]} ${n}%, ${paper})`, dark = (n: number) => `color-mix(in srgb, ${ink[1]} ${n}%, ${night})`;
  const values = {
    bg: pair(paper, night), raise: pair('#fff', dark(6)), ink: pair(ink[0], ink[1]), soft: pair(light(66), dark(66)), line: pair(light(20), dark(20)), wash: pair(light(7), dark(7)),
    act: pair(...s.act), i1: s.i1, i2: pair(...s.i2), i3: pair(...s.i3), night: dark(4), 'night-act': s.act[1], 'night-line': dark(20),
    'edge-left': `url('/covers/edge-left-${s.id}.png')`, 'edge-right': `url('/covers/edge-right-${s.id}.png')`,
  };
  return `:root[data-scheme='${s.id}'] { ${Object.entries(values).map(([k, v]) => `--${k}: ${v};`).join(' ')} }`;
}
