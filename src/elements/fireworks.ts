import { press } from '../press/paint';
import { sequence } from '../press/tone';
import { FireSound } from './firesound';
import { whileSeen } from './later';

const SLOTS = 6, EVERY = 4.8, RISE = 0.9, DOT = 3;
/** The numbers as thick lines, each in a box 96 wide and 140 tall. */
const TWO = 'M13 50C13 26 28 13 49 13C70 13 84 26 84 46C84 84 16 88 16 145M3 127H93', NOUGHT = 'M11 70A37 57 0 1 1 85 70A37 57 0 1 1 11 70Z', SEVEN = 'M3 13H93M79 20C57 52 41 92 38 145';
const YEAR = [TWO, NOUGHT, TWO, SEVEN], THICK = 26, STEP = 114, WIDE = STEP * 3 + 96, TALL = 140;

/** Fireworks over the year, printed in the site's inks. Each burst lights the numbers near it. */
class FireWorks extends HTMLElement {
  private wide = 0;
  private mask = new Uint8Array();
  private on = false;
  /** The last firework each slot made a noise for, on its way up and as it burst. */
  private risen: number[] = [];
  private burst: number[] = [];

  connectedCallback() {
    const canvas = this.querySelector('canvas')!, button = document.querySelector<HTMLButtonElement>('[data-sound]')!;
    const waiting = new AbortController();
    const sound = new FireSound(() => {
      if (sound.running) waiting.abort();
      button.textContent = sound.running ? 'Turn sound off' : 'Play music and sound';
    });
    const play = (on: boolean) => { this.on = on; void sound.play(on); };
    play(true);
    // Browsers that block sound at first allow it from the first click or key press, anywhere but on the button, which has its own.
    for (const kind of ['pointerup', 'keydown']) document.addEventListener(kind, (e) => { if (!button.contains(e.target as Node)) play(true); }, { signal: waiting.signal });
    button.addEventListener('click', () => { waiting.abort(); play(!sound.running); });
    document.addEventListener('visibilitychange', () => void sound.play(this.on && !document.hidden));
    whileSeen(this, (time) => {
      const box = canvas.getBoundingClientRect(), w = Math.ceil(box.width / DOT), h = Math.ceil(box.height / DOT);
      if (w < 2 || h < 2) return;
      if (this.wide !== w || this.mask.length !== w * h) this.cut(w, h);
      const sparks = new Float32Array(w * h), lights: { x: number; y: number; bright: number }[] = [];
      const put = (x: number, y: number, tone: number) => {
        const X = Math.round(x), Y = Math.round(y);
        if (X >= 0 && X < w && Y >= 0 && Y < h) sparks[Y * w + X] = Math.max(sparks[Y * w + X], tone);
      };
      for (let slot = 0; slot < SLOTS; slot++) {
        const at = time / 1000 / EVERY + 9 + slot / SLOTS, turn = Math.floor(at), age = (at - turn) * EVERY - RISE;
        const random = sequence(turn * 97 + slot * 13);
        // Slots take turns across the width, so bursts don't pile up in one place.
        const x = w * (((slot * 5) % SLOTS) + 0.2 + random() * 0.6) / SLOTS, y = h * (0.14 + random() * 0.32), reach = Math.min(h * 0.36, w * 0.3) * (0.65 + random() * 0.35);
        const side = (x / w) * 1.6 - 0.8, heard = sound.running ? sound : undefined;
        if (age < 0) {
          if (this.risen[slot] !== turn) { this.risen[slot] = turn; heard?.rise(side, -age); }
          const up = 1 - (age / RISE) ** 2;
          for (let k = 0; k < 14; k++) put(x + Math.sin(k + time / 60) * 0.6, h + (y - h) * up + k, 2 - k / 9);
          continue;
        }
        if (this.burst[slot] !== turn) { this.burst[slot] = turn; if (age < 0.2) heard?.bang(side); }
        const life = age / (EVERY - RISE), rays = 34 + Math.floor(random() * 26);
        lights.push({ x, y, bright: 2 * Math.exp(-age * 1.3) });
        for (let ray = 0; ray < rays; ray++) {
          const turned = (ray / rays) * Math.PI * 2 + random() * 0.12, far = reach * (ray % 3 ? 0.82 + random() * 0.18 : 0.5);
          for (let k = 0; k < 26; k++) {
            const then = age - k * 0.022;
            if (then < 0) break;
            const out = far * (1 - Math.exp(-then * 2.4)), px = x + Math.cos(turned) * out, py = y + Math.sin(turned) * out + h * 0.016 * then * then;
            const tone = (2.3 - k / 16) * Math.min(1, (1 - life) * 1.7);
            put(px, py, tone);
            if (k < 2) { put(px + 1, py, tone); put(px, py + 1, tone); put(px + 1, py + 1, tone); }
          }
        }
      }
      press(canvas, (x, y) => {
        const i = y * w + x;
        if (sparks[i] > 0.15) return sparks[i];
        if (!this.mask[i]) return 0;
        let lit = 0;
        for (const l of lights) lit += l.bright / (1 + ((x - l.x) ** 2 + (y - l.y) ** 2) / (h * h * 0.12));
        return Math.max(1.2, 2.85 - lit);
      }, DOT);
    });
  }

  /** Marks the dots inside the numbers. It asks about the shapes, because Firefox can scramble pixels read back from a canvas. */
  private cut(w: number, h: number) {
    this.wide = w; this.mask = new Uint8Array(w * h);
    const g = document.createElement('canvas').getContext('2d')!, shapes = YEAR.map((d) => new Path2D(d));
    g.lineWidth = THICK;
    const size = Math.min((w * 0.94) / WIDE, (h * 0.58) / TALL), left = (w - WIDE * size) / 2, top = h * 0.97 - TALL * size;
    for (let y = Math.ceil(top); y < top + TALL * size; y++) for (let x = Math.ceil(left); x < left + WIDE * size; x++) {
      const X = (x - left) / size, n = Math.min(3, Math.floor(X / STEP));
      if (g.isPointInStroke(shapes[n], X - n * STEP, (y - top) / size)) this.mask[y * w + x] = 1;
    }
  }
}
customElements.define('fire-works', FireWorks);
