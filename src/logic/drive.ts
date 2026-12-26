/** The rules of Hot Path. Distances are in metres, x runs from -1 to 1 across the road. */
export const TOP = 75, STAGE = 1200, LANES = [-0.62, 0, 0.62];
const SLOW_OFF_ROAD = 24, CAR_LONG = 5, CAR_WIDE = 0.4;

export interface Car { z: number; x: number; speed: number; kind: number }

export class Drive {
  z = 0;
  x = 0;
  speed = 0;
  /** Seconds left. Each stage adds more, but less every time. */
  time = 35;
  stage = 1;
  passed = 0;
  /** How far the road has turned so far, to slide the skyline. */
  heading = 0;
  /** Counts down after a crash. The car can't be hit again until it reaches 0. */
  shaken = 0;
  cars: Car[] = [];
  over = false;
  private random: () => number;
  private next = 90;

  constructor(random: () => number) { this.random = random; this.fill(); }

  get points() { return Math.floor(this.z / 10) + this.passed * 25; }

  /** Bends in the road, in 1/metres. The first stretch is straight. */
  curve(z: number) {
    const bend = Math.sin(z / 170) * 0.6 + Math.sin(z / 97 + 1.3) * 0.4;
    return Math.min(1, Math.max(0, (z - 150) / 400)) * bend * Math.min(0.0045, 0.0026 + z * 1.5e-7);
  }

  /** Cars never come closer together than a gap you can steer through. */
  private fill() {
    while (this.next < this.z + 500) {
      this.cars.push({ z: this.next, x: LANES[Math.floor(this.random() * 3)], speed: 26 + this.random() * 12, kind: Math.floor(this.random() * 3) });
      this.next += Math.max(34, 78 - this.z / 250) * (0.8 + this.random() * 0.6);
    }
  }

  step(dt: number, steer: number, brake = false) {
    if (this.over) return;
    const off = Math.abs(this.x) > 1.05, limit = off ? SLOW_OFF_ROAD : TOP;
    if (brake) this.speed -= 60 * dt;
    else this.speed += (this.speed > limit ? -70 : 26 * (1.15 - this.speed / TOP)) * dt;
    this.speed = Math.min(TOP, Math.max(0, this.speed));
    const pace = this.speed / TOP, curve = this.curve(this.z);
    this.x += (steer * 1.75 * Math.min(1, pace * 1.6) - (curve / 0.0045) * 0.95 * pace * pace) * dt;
    this.x = Math.max(-1.9, Math.min(1.9, this.x));
    this.heading += curve * this.speed * dt;
    this.z += this.speed * dt;
    this.next += 30 * dt;
    this.shaken = Math.max(0, this.shaken - dt);

    for (const car of this.cars) {
      const before = car.z - this.z + this.speed * dt;
      car.z += car.speed * dt;
      const ahead = car.z - this.z;
      if (!this.shaken && ahead < CAR_LONG && before > -CAR_LONG && Math.abs(car.x - this.x) < CAR_WIDE) {
        this.speed = Math.min(this.speed, car.speed * 0.4);
        this.shaken = 1.4;
        this.x += this.x < car.x ? -0.12 : 0.12;
      }
    }
    const behind = this.cars.filter((c) => c.z < this.z - 12);
    this.passed += behind.length;
    this.cars = this.cars.filter((c) => c.z >= this.z - 12 && c.z < this.z + 900);
    this.fill();

    if (this.z >= this.stage * STAGE) { this.time += Math.max(14, 23 - this.stage); this.stage++; }
    this.time -= dt;
    if (this.time <= 0) { this.time = 0; this.over = true; }
  }
}
