import { hash, noise, sequence, speck, type Tone } from './tone.ts';

export type Pattern = 'ripples' | 'territories' | 'folds' | 'blocks' | 'grid' | 'spiral';
export const PATTERNS: Pattern[] = ['ripples', 'territories', 'folds', 'blocks', 'grid', 'spiral'];

/** The subject chooses the pattern. The title seeds every number in it, so a title always gets the same cover. */
export function cover(title: string, pattern: Pattern): Tone {
  const s = hash(title), r = sequence(s), a = r(), b = r(), c = r(), d = r();
  switch (pattern) {
    // Two sets of ripples meeting.
    case 'ripples':
      return (x, y, _w, h) => {
        const u = x / h, v = y / h;
        const p = Math.hypot(u - a * 1.2, v - b), q = Math.hypot(u - 0.6 - c, v - d);
        return 1.2 + 1.1 * Math.sin(p * (26 + c * 20)) + Math.sin(q * (30 + a * 18));
      };
    // Territories around scattered points, repeated sideways so wide covers fill up.
    case 'territories': {
      const pts = Array.from({ length: 11 }, () => [r() * 2, r()]);
      return (x, y, _w, h) => {
        const u = (x / h) % 2, v = y / h;
        let near = 9, next = 9;
        for (const [X, Y] of pts) {
          const dx = Math.abs(u - X), e = Math.hypot(Math.min(dx, 2 - dx), v - Y);
          if (e < near) { next = near; near = e; } else if (e < next) next = e;
        }
        return next - near < 0.022 || near < 0.035 ? 3 : near * 6.2 - 0.25;
      };
    }
    // Folded bands.
    case 'folds':
      return (x, y, _w, h) => {
        const v = y / h, f = noise((x / h) * (1.6 + a), v * 1.7, s & 255);
        return 1.3 + 1.7 * Math.sin((v * 2.2 + f * (2.2 + b)) * 9) * (0.55 + f * 0.8);
      };
    // Rows of blocks of different lengths.
    case 'blocks':
      return (x, y, _w, h) => {
        const n = 7 + ((a * 4) | 0), row = (y / h) * n, k = Math.floor(row);
        if (row - k < 0.13) return 0;
        let p = -speck(k, 1, s & 1023) * 0.3, i = 0;
        while (p < x / h) p += 0.07 + 0.34 * speck(k, ++i + 6, s & 1023);
        return [0.25, 1.05, 1.9, 2.9, 1.5][(speck(k, i + 39, s & 1023) * 5) | 0];
      };
    // Column numbers combined with row numbers.
    case 'grid':
      return (x, y, _w, h) => {
        const z = h / (26 + ((a * 4) | 0) * 4), X = Math.floor(x / z) + ((b * 64) | 0), Y = Math.floor(y / z) + ((c * 64) | 0);
        return (((X ^ Y) & 15) / 15) * 3.05 - 0.05;
      };
    // Logarithmic spiral.
    case 'spiral':
      return (x, y, _w, h) => {
        const u = x / h - (0.55 + a * 0.6), v = y / h - (0.3 + b * 0.4), p = Math.hypot(u, v) + 0.001;
        return 1.5 + 1.6 * Math.sin(Math.log(p) * (9 + c * 6) + Math.atan2(v, u) * (2 + ((d * 4) | 0))) - Math.min(p, 1.6) * 0.35;
      };
  }
}
