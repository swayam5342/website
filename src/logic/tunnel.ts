/** The rules of Tunnel. You slide round the wall of a pipe, and each gate has to be passed through its opening. */
export const TURN = Math.PI * 2, SPIN = 3.4, SHIP = 0.13;
export interface Gate { z: number; open: number; width: number; lit: boolean }

export const around = (a: number) => ((a % TURN) + TURN) % TURN;
/** The shortest way from one angle to another, negative or positive. */
export const between = (from: number, to: number) => around(to - from + Math.PI) - Math.PI;

export class Tunnel {
  z = 0;
  angle = 0;
  passed = 0;
  gates: Gate[] = [];
  over = false;
  private random: () => number;

  constructor(random: () => number) { this.random = random; this.fill(); }

  get speed() { return Math.min(46, 17 + this.passed * 0.45); }
  get points() { return this.passed; }

  /** An opening is never further round than there is time to reach. */
  private fill() {
    while (!this.gates.length || this.gates.at(-1)!.z < this.z + 160) {
      const last = this.gates.at(-1), n = this.passed + this.gates.length, far = Math.max(17, 30 - n * 0.2);
      const width = Math.max(0.95, 2.6 - n * 0.045), reach = Math.min(Math.PI, (far / Math.min(46, 17 + n * 0.45)) * SPIN * 0.62);
      this.gates.push({ z: last ? last.z + far : 60, open: around((last?.open ?? 0) + (this.random() * 2 - 1) * reach), width, lit: false });
    }
  }

  step(dt: number, steer: number) {
    if (this.over) return;
    this.angle = around(this.angle + steer * SPIN * dt);
    this.z += this.speed * dt;
    for (const g of this.gates) {
      if (g.lit || g.z > this.z) continue;
      if (Math.abs(between(this.angle, g.open)) > g.width / 2 - SHIP) { this.over = true; return; }
      g.lit = true;
      this.passed++;
    }
    this.gates = this.gates.filter((g) => g.z > this.z - 4);
    this.fill();
  }
}
