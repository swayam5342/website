import { Fragment, HIGH, SIZES } from '../logic/fragment';
import { between } from '../logic/tunnel';
import { inkAt, noise, speck } from '../press/tone';
import { Stage } from './stage';

class FragmentGame extends Stage {
  protected game = new Fragment(Math.random, 160);
  private sky = new Uint8Array(0);
  private clock = 0;
  private burning = false;
  private get scale() { return this.h / HIGH; }
  protected fresh() { this.game = new Fragment(Math.random, this.w / this.scale); }
  protected fit() {
    this.game.wide = this.w / this.scale;
    this.sky = Uint8Array.from({ length: this.w * this.h }, (_, i) => {
      const x = i % this.w, y = Math.floor(i / this.w);
      return speck(x, y, 4) > 0.9988 ? 2 : inkAt(noise(x / 90, y / 90, 12, 3) ** 3 * 0.55, x, y);
    });
  }
  protected step(dt: number) {
    const g = this.game, f = this.finger;
    this.clock += dt;
    if (f) {
      const x = f.x * g.wide - g.x, y = f.y * HIGH - g.y;
      this.burning = Math.hypot(x, y) > 26;
      g.step(dt, Math.max(-1, Math.min(1, between(g.aim, Math.atan2(y, x)) * 5)), this.burning, true);
    } else { this.burning = this.down('ArrowUp', 'w'); g.step(dt, this.way, this.burning, this.down(' ')); }
  }
  protected stats() { const g = this.game; return { points: g.points, lives: g.lives, wave: g.wave }; }
  protected ending() { return `${this.game.points} points, wave ${this.game.wave}.`; }

  /** Calls `ink` for each dot within `reach` of a place, on both sides of an edge when it is near one. -1 leaves the dot alone. */
  private stamp(x: number, y: number, reach: number, ink: (x: number, y: number, X: number, Y: number) => number) {
    const { out, w, h, scale: s } = this, cx = x * s, cy = y * s, r = Math.ceil(reach * s);
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
      const X = (Math.round(cx) + a + w * 2) % w, Y = (Math.round(cy) + b + h * 2) % h, v = ink(a / s, b / s, X, Y);
      if (v >= 0) out[Y * w + X] = v;
    }
  }

  protected paint() {
    const g = this.game, dot = 1 / this.scale;
    this.out.set(this.sky);
    for (const p of g.packets) {
      const R = SIZES[p.size], turn = p.spin * this.clock;
      this.stamp(p.x, p.y, R * 1.15, (x, y, X, Y) => {
        const a = Math.atan2(y, x) + turn, d = Math.hypot(x, y), edge = R * (0.93 + 0.1 * Math.sin(a * 3 + p.seed) + 0.07 * Math.sin(a * 7 + p.seed * 2));
        if (d > edge) return -1;
        if (edge - d < Math.max(dot * 1.5, 0.45)) return 3;
        const u = Math.cos(a) * d, v = Math.sin(a) * d;
        return inkAt(1.25 + (x + y) / R * 0.55 + (noise(u / 3 + p.seed, v / 3 + 50, 6, 2) - 0.5) * 1.8, X, Y);
      });
    }
    for (const s of g.shots) this.stamp(s.x, s.y, 0.75, (x, y) => (Math.hypot(x, y) < 0.75 ? 2 : -1));
    for (const b of g.bits) this.stamp(b.x, b.y, 0.4, () => 2);
    if (g.lives && (!g.safe || Math.floor(g.safe * 8) % 2 === 0)) {
      const cos = Math.cos(g.aim), sin = Math.sin(g.aim);
      this.stamp(g.x, g.y, 6, (x, y) => {
        const u = x * cos + y * sin, v = Math.abs(y * cos - x * sin), half = (3.6 - u) * 0.42;
        if (this.burning && u < -1.8 && v < (u + 5.4) * 0.4 * (0.7 + 0.3 * Math.sin(this.clock * 50))) return 1;
        if (u > 3.6 || u < -2.6 || v > half || (u < -1.4 && v < (-1.4 - u) * 1.3)) return -1;
        return half - v < Math.max(dot * 1.4, 0.55) ? 3 : 2;
      });
    }
  }
}
customElements.define('fragment-game', FragmentGame);
