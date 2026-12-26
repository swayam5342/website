/** The rules of Worm. The network wraps round at the edges, so only firewalls and the worm itself can stop it. */
export const ACROSS = 24, DOWN = 18;
export type Way = 'up' | 'down' | 'left' | 'right';
const STEPS: Record<Way, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const at = (x: number, y: number) => ((y + DOWN) % DOWN) * ACROSS + ((x + ACROSS) % ACROSS);

export class Worm {
  /** Cell numbers, head first. */
  body = [at(8, 9), at(7, 9), at(6, 9)];
  walls: number[] = [];
  host = -1;
  taken = 0;
  over = false;
  private way: Way = 'right';
  private turns: Way[] = [];
  private random: () => number;

  constructor(random: () => number) { this.random = random; this.host = this.pick(this.free()); }

  /** Seconds between moves. */
  get pace() { return Math.max(0.07, 0.15 - this.taken * 0.003); }
  get points() { return this.taken * 10; }

  private free() { return Array.from({ length: ACROSS * DOWN }, (_, i) => i).filter((i) => i !== this.host && !this.body.includes(i) && !this.walls.includes(i)); }
  private pick(cells: number[]) { return cells.length ? cells[Math.floor(this.random() * cells.length)] : -1; }

  /** Two quick turns are both remembered. Turning straight back is ignored. */
  turn(way: Way) {
    const [x, y] = STEPS[this.turns.at(-1) ?? this.way], [X, Y] = STEPS[way];
    if (x * X + y * Y === 0 && this.turns.length < 2) this.turns.push(way);
  }

  step() {
    if (this.over) return;
    this.way = this.turns.shift() ?? this.way;
    const [x, y] = STEPS[this.way], head = at((this.body[0] % ACROSS) + x, Math.floor(this.body[0] / ACROSS) + y), ate = head === this.host;
    if (!ate) this.body.pop();
    if (this.walls.includes(head) || this.body.includes(head)) { this.over = true; return; }
    this.body.unshift(head);
    if (!ate) return;
    this.taken++;
    this.host = this.pick(this.free());
    if (this.host < 0) this.over = true;
    else if (this.taken % 3 === 0) this.wall();
  }

  /** Firewalls never touch, even at corners, so they can't close off a host. None appears near the head. */
  private wall() {
    const apart = (a: number, b: number) => {
      const x = Math.abs((a % ACROSS) - (b % ACROSS)), y = Math.abs(Math.floor(a / ACROSS) - Math.floor(b / ACROSS));
      return Math.max(Math.min(x, ACROSS - x), Math.min(y, DOWN - y));
    };
    const spot = this.pick(this.free().filter((i) => apart(i, this.body[0]) > 4 && this.walls.every((w) => apart(i, w) > 1)));
    if (spot >= 0) this.walls.push(spot);
  }
}
