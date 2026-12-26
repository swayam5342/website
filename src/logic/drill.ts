/** The rules of Core Sample, with no drawing in them. Distances are in dots, y grows downwards. */
export const WIDE = 96, HIGH = 132, DRILL_Y = 34, DRILL_R = 2.5;
export interface Seam { y: number; gap: number; width: number; core: boolean; taken: boolean }
export interface Rock { x: number; y: number; r: number }
export interface Core { x: number; y: number; taken: boolean }
const STEP = 34;

export class Drill {
  x = WIDE / 2;
  depth = 0;
  cores = 0;
  over = false;
  seams: Seam[] = [];
  rocks: Rock[] = [];
  gems: Core[] = [];
  trail: { x: number; y: number }[] = [];
  private next = 90;
  private last = WIDE / 2;

  private random: () => number;

  constructor(random: () => number) { this.random = random; this.grow(); }

  get speed() { return Math.min(78, 34 + this.depth / 60); }
  get points() { return Math.floor(this.depth / 4) + this.cores * 25; }

  private grow() {
    while (this.next < this.depth + HIGH + STEP) {
      const width = Math.max(17, 34 - this.next / 220);
      // Only ask for a sideways move the drill can really make in the time between two seams.
      const speed = Math.min(78, 34 + this.next / 60), reach = (STEP / speed) * 70 * 0.62;
      const low = Math.max(width / 2 + 3, this.last - reach), high = Math.min(WIDE - width / 2 - 3, this.last + reach);
      const gap = low + this.random() * (high - low), before = this.last, middle = this.next - STEP / 2;
      this.seams.push({ y: this.next, gap, width, core: false, taken: false });
      const path = (before + gap) / 2, r = 3 + this.random() * 4, x = this.random() * WIDE;
      if (this.next > 160 && Math.abs(x - path) > r + 10 + Math.abs(gap - before) / 2) this.rocks.push({ x, y: middle, r });
      if (this.random() < 0.55) this.gems.push({ x: Math.min(WIDE - 5, Math.max(5, path + (this.random() - 0.5) * 16)), y: middle, taken: false });
      this.last = gap;
      this.next += STEP;
    }
  }

  /** Moves the game on by `dt` seconds. `steer` is -1 for left, 1 for right. */
  step(dt: number, steer: number) {
    if (this.over) return;
    this.depth += this.speed * dt;
    this.x = Math.min(WIDE - DRILL_R, Math.max(DRILL_R, this.x + steer * 70 * dt));
    const y = this.depth + DRILL_Y;
    this.trail.push({ x: this.x, y });
    while (this.trail.length && this.trail[0].y < this.depth - 4) this.trail.shift();
    for (const s of this.seams) if (Math.abs(s.y - y) < 3 + DRILL_R * 0.6 && Math.abs(this.x - s.gap) > s.width / 2 - DRILL_R * 0.6) this.over = true;
    for (const r of this.rocks) if (Math.hypot(r.x - this.x, r.y - y) < r.r + DRILL_R * 0.7) this.over = true;
    for (const g of this.gems) if (!g.taken && Math.hypot(g.x - this.x, g.y - y) < 6.5) { g.taken = true; this.cores++; }
    const gone = this.depth - 12;
    this.seams = this.seams.filter((s) => s.y > gone);
    this.rocks = this.rocks.filter((r) => r.y > gone);
    this.gems = this.gems.filter((g) => g.y > gone && !g.taken);
    this.grow();
  }
}
