/** The rules of Fragment. The field is 100 high, as wide as the screen allows, and wraps round at every edge. */
export const HIGH = 100, SIZES = [2.6, 5, 9], WORTH = [100, 50, 20];
export interface Packet { x: number; y: number; vx: number; vy: number; size: number; spin: number; seed: number }
export interface Shot { x: number; y: number; vx: number; vy: number; life: number }

export class Fragment {
  wide: number;
  x: number;
  y = HIGH / 2;
  vx = 0;
  vy = 0;
  /** Which way the ship points. 0 is right, and it turns clockwise. */
  aim = -Math.PI / 2;
  lives = 3;
  wave = 0;
  points = 0;
  /** Seconds during which nothing can hit the ship. */
  safe = 0;
  packets: Packet[] = [];
  shots: Shot[] = [];
  bits: Shot[] = [];
  over = false;
  private wait = 0;
  private random: () => number;

  constructor(random: () => number, wide: number) { this.random = random; this.wide = wide; this.x = wide / 2; this.surge(); }

  /** The distance between two things, the short way round the edges. */
  apart(ax: number, ay: number, bx: number, by: number) {
    const x = Math.abs(ax - bx), y = Math.abs(ay - by);
    return Math.hypot(Math.min(x, this.wide - x), Math.min(y, HIGH - y));
  }

  private packet(x: number, y: number, size: number) {
    const way = this.random() * Math.PI * 2, speed = (6 + this.random() * 5 + this.wave * 0.7) * [2, 1.4, 1][size];
    this.packets.push({ x, y, vx: Math.cos(way) * speed, vy: Math.sin(way) * speed, size, spin: this.random() * 2 - 1, seed: Math.floor(this.random() * 1000) });
  }

  /** A new wave comes in from the edges, away from the ship. */
  private surge() {
    this.wave++;
    this.safe = Math.max(this.safe, 2);
    for (let n = 0; n < Math.min(9, 2 + this.wave); n++) {
      let x = 0, y = 0, tries = 0;
      do { x = this.random() * this.wide; y = this.random() * HIGH; } while (this.apart(x, y, this.x, this.y) < 32 && ++tries < 60);
      this.packet(x, y, 2);
    }
  }

  private burst(x: number, y: number, n: number) {
    for (let i = 0; i < n; i++) { const a = this.random() * Math.PI * 2, v = 8 + this.random() * 26; this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.3 + this.random() * 0.5 }); }
  }

  step(dt: number, turn: number, thrust: boolean, fire: boolean) {
    if (this.over) return;
    this.aim += turn * 4.4 * dt;
    if (thrust) { this.vx += Math.cos(this.aim) * 62 * dt; this.vy += Math.sin(this.aim) * 62 * dt; }
    const drag = Math.exp(-0.7 * dt);
    this.vx *= drag; this.vy *= drag;
    this.safe = Math.max(0, this.safe - dt);
    this.wait -= dt;
    if (fire && this.wait <= 0) {
      this.wait = 0.17;
      this.shots.push({ x: this.x + Math.cos(this.aim) * 4, y: this.y + Math.sin(this.aim) * 4, vx: this.vx + Math.cos(this.aim) * 95, vy: this.vy + Math.sin(this.aim) * 95, life: 0.75 });
    }
    for (const it of [this, ...this.packets, ...this.shots, ...this.bits]) {
      it.x = (it.x + it.vx * dt + this.wide) % this.wide;
      it.y = (it.y + it.vy * dt + HIGH) % HIGH;
    }
    for (const list of [this.shots, this.bits]) for (const s of list) s.life -= dt;

    for (const s of this.shots) {
      const hit = s.life > 0 && this.packets.find((p) => this.apart(s.x, s.y, p.x, p.y) < SIZES[p.size] + 0.6);
      if (!hit) continue;
      s.life = 0;
      this.points += WORTH[hit.size];
      this.packets.splice(this.packets.indexOf(hit), 1);
      this.burst(hit.x, hit.y, 6 + hit.size * 5);
      if (hit.size) for (let n = 0; n < 2; n++) this.packet(hit.x, hit.y, hit.size - 1);
    }
    this.shots = this.shots.filter((s) => s.life > 0);
    this.bits = this.bits.filter((s) => s.life > 0);

    if (!this.safe && this.packets.some((p) => this.apart(this.x, this.y, p.x, p.y) < SIZES[p.size] + 1.7)) {
      this.burst(this.x, this.y, 40);
      this.lives--;
      if (!this.lives) { this.over = true; return; }
      this.x = this.wide / 2; this.y = HIGH / 2; this.vx = this.vy = 0; this.safe = 2.5;
    }
    if (!this.packets.length) this.surge();
  }
}
