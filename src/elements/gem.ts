import { press } from '../press/paint';

type V = [number, number, number];
const G = (1 + Math.sqrt(5)) / 2;
const POINTS: V[] = [[-1, G, 0], [1, G, 0], [-1, -G, 0], [1, -G, 0], [0, -1, G], [0, 1, G], [0, -1, -G], [0, 1, -G], [G, 0, -1], [G, 0, 1], [-G, 0, -1], [-G, 0, 1]];
const FACES = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];

/** A turning twenty-sided stone, shaded with the same three inks as everything else. */
class CutGem extends HTMLElement {
  connectedCallback() {
    const canvas = this.querySelector('canvas')!, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seen = false, frame = 0, last = 0;
    const draw = (time: number) => {
      const a = time / 2600, b = time / 4100, [sa, ca, sb, cb] = [Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b)];
      const turned = POINTS.map(([x, y, z]): V => { const X = x * ca + z * sa, Z = z * ca - x * sa; return [X, y * cb - Z * sb, y * sb + Z * cb]; });
      const faces = FACES.map((f) => {
        const [p, q, r] = f.map((i) => turned[i]);
        const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
        const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], size = Math.hypot(...n);
        const light = (n[0] * -0.5 + n[1] * 0.7 + n[2] * 0.5) / size;
        return { p, q, r, front: n[2] > 0, tone: Math.min(3, Math.max(0.15, 1.55 - light * 1.6)) };
      }).filter((f) => f.front);
      const side = (a: V, b: V, x: number, y: number) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
      press(canvas, (x, y, w, h) => {
        const X = ((x - w / 2) / h) * 4.3, Y = (-(y - h / 2) / h) * 4.3;
        for (const f of faces) {
          const e = Math.min(side(f.p, f.q, X, Y), side(f.q, f.r, X, Y), side(f.r, f.p, X, Y));
          if (e >= 0) return e < 0.05 ? 3 : f.tone + (e < 0.6 ? 0.15 : 0);
        }
        return 0;
      });
    };
    const tick = (now: number) => {
      if (!seen) { frame = 0; return; }
      if (now - last > 45) { last = now; draw(now); }
      frame = requestAnimationFrame(tick);
    };
    new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen && still) draw(900);
      else if (seen && !frame) frame = requestAnimationFrame(tick);
    }).observe(this);
  }
}
customElements.define('cut-gem', CutGem);
