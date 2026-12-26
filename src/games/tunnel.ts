import { Tunnel, TURN } from '../logic/tunnel';
import { inkAt } from '../press/tone';
import { Stage } from './stage';

/** How far in front of the eye the ship flies, in metres. */
const OWN = 4;

class TunnelGame extends Stage {
  protected game = new Tunnel(Math.random);
  /** For each dot, its angle from straight down (growing to the right) and its distance from the middle. */
  private angle = new Float32Array(0);
  private away = new Uint16Array(0);
  private lean = 0;
  protected fresh() { this.game = new Tunnel(Math.random); }
  protected fit() {
    const { w, h } = this;
    this.angle = new Float32Array(w * h); this.away = new Uint16Array(w * h);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const a = x - w / 2, b = y - h / 2;
      this.angle[i] = Math.atan2(a, b); this.away[i] = Math.hypot(a, b);
    }
  }
  protected step(dt: number) {
    const steer = this.finger ? (this.finger.x < 0.5 ? -1 : 1) : this.way;
    this.lean += (steer - this.lean) * Math.min(1, dt * 10);
    this.game.step(dt, steer);
  }
  protected stats() { return { points: this.game.points, speed: `${Math.round(this.game.speed)} m/s` }; }
  protected ending() { const n = this.game.passed; return `${n} ${n === 1 ? 'gate' : 'gates'}.`; }

  protected paint() {
    const { out, w, h, game: g } = this, ship = Math.min(w, h) * 0.38, scale = OWN * ship, reach = Math.ceil(Math.hypot(w, h) / 2) + 1;
    const gates = g.gates.map((q) => ({ ...q, d: q.z - g.z + OWN })).filter((q) => q.d > 0.7 && q.d < 95).map((q) => ({ ...q, rim: scale / q.d }));
    // Everything that depends only on the distance from the middle is worked out once for each distance.
    const base = new Float32Array(reach), ring = new Uint8Array(reach), hits: (typeof gates)[] = [];
    for (let r = 0; r < reach; r++) {
      const d = scale / Math.max(r, 0.5), z = g.z - OWN + d;
      base[r] = Math.min(3, 0.15 + (d / 34) ** 0.7 * 2.2);
      ring[r] = Math.floor(z / 7) & 1;
      hits.push(gates.filter((q) => r <= q.rim && r >= q.rim * 0.36));
    }
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const r = this.away[i], a = this.angle[i] + g.angle;
      let ink = -1;
      for (const q of hits[r]) {
        let off = Math.abs(a - q.open) % TURN;
        if (off > Math.PI) off = TURN - off;
        const over = off - q.width / 2;
        if (over < 0) continue;
        const edge = over * r < 2.2 || q.rim - r < 1.6 || r - q.rim * 0.36 < 1.6;
        ink = q.lit ? 1 : edge ? 3 : inkAt(1.75 + Math.min(1.1, q.d / 75), x, y);
        break;
      }
      if (ink < 0) ink = inkAt(base[r] + ((Math.floor(((a % TURN) + TURN) / (TURN / 16)) + ring[r]) & 1 ? 0.42 : 0), x, y);
      out[i] = ink;
    }
    // The ship: a dart that rolls into the turn.
    const size = Math.max(9, ship * 0.13), cx = w / 2, cy = h / 2 + ship, roll = this.lean * 0.5, cos = Math.cos(roll), sin = Math.sin(roll);
    for (let y = Math.floor(-size * 1.5); y <= size * 1.5; y++) for (let x = Math.floor(-size * 1.5); x <= size * 1.5; x++) {
      const u = (x * cos + y * sin) / size, v = (y * cos - x * sin) / size, half = (v + 1) * 0.52;
      if (v < -1 || v > 0.7 || Math.abs(u) > half || (v > 0.25 && Math.abs(u) < (v - 0.25) * 0.9)) continue;
      const X = Math.round(cx + x), Y = Math.round(cy + y);
      if (X >= 0 && X < w && Y >= 0 && Y < h) out[Y * w + X] = half - Math.abs(u) < 0.14 || v > 0.6 ? 3 : Math.abs(u) < 0.09 ? 1 : 2;
    }
  }
}
customElements.define('tunnel-game', TunnelGame);
