import { toDots, type Method } from '../logic/dots';
import { live, putInks, redrawWith } from '../press/paint';
import { noise, sequence } from '../press/tone';

const NAMES = [[], ['the dark ink'], ['the light ink', 'the dark ink'], ['the light ink', 'the middle ink', 'the dark ink']];

/** How dark each picture is at a point, from 0 to 1. `u` runs along the width in units of the height. */
const PICTURES: Record<string, (u: number, v: number, wide: number) => number> = {
  ramp: (u, _v, wide) => u / wide,
  fold: (u, v) => { const a = noise(u * 1.6, v * 1.6, 21); return Math.min(1, Math.max(0, 0.5 + 0.5 * Math.sin((v + noise(u * 1.2 + a * 1.8, v * 1.6 + a, 55) * 1.6) * 11))); },
  ball: (u, v, wide) => {
    const x = (u - wide / 2) / 0.42, y = (v - 0.48) / 0.42, r = x * x + y * y;
    if (r < 1) return Math.min(1, Math.max(0.02, 1 - (-x * 0.5 - y * 0.62 + Math.sqrt(1 - r) * 0.6)));
    const s = ((u - wide / 2 - 0.16) / 0.55) ** 2 + ((v - 0.91) / 0.07) ** 2;
    return s < 1 ? 0.75 * (1 - s) + 0.1 : 0.06 + v * 0.1;
  },
};

class DotBench extends HTMLElement {
  private canvas!: HTMLCanvasElement;
  private at = { x: 0.5, y: 0.45 };
  private last?: { w: number; h: number; dot: number; inks: number; method: Method; tones: Float32Array } & ReturnType<typeof toDots>;

  private field<T extends HTMLElement>(name: string) { return this.querySelector<T>(`[name=${name}]`)!; }

  connectedCallback() {
    this.canvas = this.querySelector('canvas')!;
    this.addEventListener('input', () => this.draw());
    this.canvas.addEventListener('pointermove', (e) => {
      const b = this.canvas.getBoundingClientRect();
      this.at = { x: (e.clientX - b.left) / b.width, y: (e.clientY - b.top) / b.height };
      this.explain();
    });
    this.canvas.addEventListener('keydown', (e) => {
      const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!step || !this.last) return;
      e.preventDefault();
      const keep = (v: number) => Math.min(0.999, Math.max(0, v));
      this.at = { x: keep(this.at.x + step[0] / this.last.w), y: keep(this.at.y + step[1] / this.last.h) };
      this.explain();
    });
    redrawWith(this, () => this.draw());
  }

  private draw() {
    const inks = +this.field<HTMLInputElement>('inks').value, dot = +this.field<HTMLInputElement>('size').value;
    const method = this.field<HTMLSelectElement>('method').value as Method, picture = PICTURES[this.field<HTMLSelectElement>('picture').value];
    this.field<HTMLOutputElement>('inksOut').value = String(inks);
    this.field<HTMLOutputElement>('sizeOut').value = String(dot);
    const box = this.canvas.getBoundingClientRect(), w = Math.ceil(box.width / dot), h = Math.ceil(box.height / dot);
    if (w < 2) return;
    const tones = new Float32Array(w * h);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) tones[i] = picture((x + 0.5) / h, (y + 0.5) / h, w / h) * inks;
    this.last = { w, h, dot, inks, method, tones, ...toDots(tones, w, h, inks, method, sequence(11)) };
    // Ink numbers count from the lightest one in use; the darkest is always the dark one.
    const shift = inks === 1 ? [0, 3] : inks === 2 ? [0, 1, 3] : [0, 1, 2, 3];
    putInks(this.canvas, this.last.out.map((n) => shift[n]), w, h);
    this.explain();
  }

  private explain() {
    const k = this.last;
    if (!k) return;
    const x = Math.min(k.w - 1, Math.max(0, Math.floor(this.at.x * k.w))), y = Math.min(k.h - 1, Math.max(0, Math.floor(this.at.y * k.h))), i = y * k.w + x;
    const names = ['paper', ...NAMES[k.inks]], box = this.canvas.getBoundingClientRect();
    const mark = this.querySelector('i')!, bw = box.width / k.w, bh = box.height / k.h;
    Object.assign(mark.style, { left: `${x * bw - 2}px`, top: `${y * bh - 2}px`, width: `${bw + 4}px`, height: `${bh + 4}px` });
    const t = Math.min(k.inks, Math.max(0, k.wanted[i])), n = Math.min(k.inks - 1, Math.floor(t)), part = t - n, over = part > k.bar[i];
    const carried = k.method === 'passed-on' ? ` after its neighbours passed on ${(k.wanted[i] - k.tones[i]).toFixed(2)}` : '';
    this.querySelector('.why')!.textContent =
      `This dot wants a tone of ${t.toFixed(2)}${carried}, which is ${Math.round(part * 100)}% of the way from ${names[n]} to ${names[n + 1]}. ` +
      `The bar here is ${Math.round(k.bar[i] * 100)}%, so it prints ${over ? names[n + 1] : names[n]}.`;
    live(this, { tone: t.toFixed(2), bar: `${Math.round(k.bar[i] * 100)}%`, dot: over ? names[n + 1] : names[n] });
  }
}
customElements.define('dot-bench', DotBench);
