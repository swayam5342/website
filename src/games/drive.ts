import { Drive, TOP } from '../logic/drive';
import { inkAt, speck } from '../press/tone';
import { Stage } from './stage';

/** Metres from the eye to the bottom edge of the picture, and from the eye to the player's car. */
const NEAR = 6, OWN = 7;

class DriveGame extends Stage {
  protected game = new Drive(Math.random);
  private lean = 0;
  protected fresh() { this.game = new Drive(Math.random); }
  protected step(dt: number) {
    const steer = this.finger ? Math.max(-1, Math.min(1, (this.finger.x - 0.5) * 4)) : this.way;
    this.lean += (steer - this.lean) * Math.min(1, dt * 9);
    this.game.step(dt, steer, this.down('ArrowDown', 's', ' '));
  }
  protected stats() { const g = this.game; return { points: g.points, speed: `${Math.round(g.speed * 3.6)} km/h`, time: Math.ceil(g.time), stage: g.stage }; }
  protected ending() { const g = this.game; return `${(g.z / 1000).toFixed(1)} km and ${g.passed} ${g.passed === 1 ? 'car' : 'cars'} passed.`; }

  private box(x0: number, y0: number, x1: number, y1: number, ink: number) {
    const { out, w, h } = this;
    for (let y = Math.max(0, Math.round(y0)); y < Math.min(h, Math.round(y1)); y++) out.fill(ink, y * w + Math.max(0, Math.min(w, Math.round(x0))), y * w + Math.max(0, Math.min(w, Math.round(x1))));
  }

  private car(x: number, y: number, wide: number, body: number, trim: number, lean = 0) {
    const s = wide / 20, at = (a: number, b: number, c: number, d: number, ink: number, k = 0) => this.box(x + (a + lean * k) * s, y + b * s, x + (c + lean * k) * s, y + d * s, ink);
    at(-10, -4, -6, 0, 0); at(6, -4, 10, 0, 0);
    at(-9, -3, -6.5, -0.4, 3); at(6.5, -3, 9, -0.4, 3);
    at(-10, -9, 10, -2.4, body, 0.4);
    at(-7.4, -14, 7.4, -9, body, 1.4); at(-6.2, -13, 6.2, -9.6, 3, 1.4);
    at(-9, -7.6, -5, -5.4, trim, 0.4); at(5, -7.6, 9, -5.4, trim, 0.4);
    at(-3.4, -5.6, 3.4, -3.6, 0, 0.4);
  }

  protected paint() {
    const { out, w, h, game: g } = this, skyline = Math.floor(h * 0.44 + Math.sin(g.z / 260) * h * 0.025), ground = h - skyline, half = Math.max(w * 0.42, h * 0.42);
    const slide = g.heading * w * 0.55, sunX = w / 2 - slide * 0.35, sun = h * 0.2, sunY = skyline - sun * 0.62;
    for (let y = 0; y < skyline; y++) {
      const tone = 3.02 - 1.35 * (y / skyline) ** 1.5, deep = (y - sunY) / sun, cut = deep > 0 && Math.floor(deep * 9) % 2 === 1 && (deep * 9) % 1 < 0.25 + deep * 0.6;
      const reach = Math.abs(deep) < 1 && !cut ? Math.sqrt(1 - deep * deep) * sun : -1;
      for (let x = 0, i = y * w; x < w; x++, i++) out[i] = Math.abs(x - sunX) < reach ? 1 : inkAt(tone, x, y);
    }
    // Two rows of buildings, the nearer one sliding faster.
    for (const [pace, size, tall, ink] of [[0.6, 0.045, 0.13, 2], [1, 0.06, 0.09, 3]]) {
      const wide = Math.max(6, Math.round(h * size)), shift = Math.round(slide * pace);
      for (let x = 0; x < w; x++) {
        const n = Math.floor((x + shift) / wide), inside = (((x + shift) % wide) + wide) % wide, top = skyline - Math.round(h * tall * (0.25 + speck(n, 3, ink)));
        for (let y = top; y < skyline; y++) out[y * w + x] = ink === 3 && inside % 4 === 2 && (y - top) % 5 === 2 && speck(n * 31 + inside, y - top, 5) > 0.55 ? 1 : ink;
      }
    }

    // The road, from the bottom of the picture up, adding up the bend as it goes.
    const middle = new Float32Array(h + 1), view = g.x * 0.82;
    let turn = 0, side = 0, from = NEAR;
    for (let y = h - 1; y > skyline; y--) {
      const p = (y - skyline) / ground, d = NEAR / p, far = Math.min(d, 700), gap = far - from;
      turn += g.curve(g.z + far) * gap; side += turn * gap; from = far;
      const r = half * p, cx = (middle[y] = w / 2 + (side / 6 - view) * r), at = g.z - OWN + d, band = d > 260 ? 0 : Math.floor(at / 14) & 1;
      const dash = d < 260 && ((at % 14) + 14) % 14 < 6, line = Math.max(0.5, r * 0.013), kerb = r * 1.09;
      const grass = 1 + (band ? 0.34 : 0.08) + Math.max(0, 0.5 - p * 5);
      for (let x = 0, i = y * w; x < w; x++, i++) {
        const o = Math.abs(x - cx);
        out[i] = o < r ? (dash && Math.abs(o - r * 0.31) < line ? 1 : 3) : o < kerb ? (band ? 2 : 0) : inkAt(grass, x, y);
      }
    }
    middle[skyline] = middle[skyline + 1];

    const place = (ahead: number, x: number) => {
      const p = NEAR / (ahead + OWN), y = skyline + ground * p, r = half * p, row = Math.max(skyline + 1, Math.min(h - 1, Math.round(y)));
      return { x: middle[row] + x * r, y, r };
    };
    const things: { ahead: number; draw: () => void }[] = [];
    for (let n = Math.ceil((g.z - 4) / 26); n * 26 < g.z + 420; n++) for (const s of [-1, 1]) {
      const ahead = n * 26 - g.z, kind = speck(n, s, 8);
      things.push({ ahead, draw: () => {
        const { x, y, r } = place(ahead, s * (1.32 + kind * 0.5));
        if (kind < 0.45) { // a lamp, leaning over the road
          this.box(x - r * 0.014 - 0.5, y - r * 0.95, x + r * 0.014 + 0.5, y, 3);
          this.box(Math.min(x, x - s * r * 0.24), y - r * 0.98, Math.max(x, x - s * r * 0.24), y - r * 0.94 + 0.5, 3);
          this.box(x - s * r * 0.2 - r * 0.05, y - r * 0.94, x - s * r * 0.2 + r * 0.05, y - r * 0.89 + 0.5, 2);
        } else { // a pine
          const tall = r * (0.45 + kind * 0.4);
          this.box(x - r * 0.02 - 0.5, y - tall * 0.2, x + r * 0.02 + 0.5, y, 3);
          for (let t = Math.floor(tall * 0.85); t >= 0; t--) { const wide = ((t % (tall * 0.3)) * 0.35 + t * 0.22); this.box(x - wide, y - tall + t, x + wide + 1, y - tall + t + 1, t % 3 === 0 ? 2 : 3); }
        }
      } });
    }
    for (const c of g.cars) {
      const ahead = c.z - g.z;
      if (ahead > -4 && ahead < 420) things.push({ ahead, draw: () => { const { x, y, r } = place(ahead, c.x); this.car(x, y, r * 0.36, c.kind === 1 ? 2 : 1, c.kind === 1 ? 1 : 2); } });
    }
    if (!g.shaken || Math.floor(g.shaken * 12) % 2 === 0) things.push({ ahead: 0, draw: () => { const { x, y, r } = place(0, g.x); this.car(x, y - (g.speed / TOP) * (Math.floor(g.z) & 1), r * 0.38, 2, 1, this.lean * 2.2); } });
    things.sort((a, b) => b.ahead - a.ahead).forEach((t) => t.draw());
  }
}
customElements.define('drive-game', DriveGame);
