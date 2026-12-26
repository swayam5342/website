import { best, keep } from '../elements/score';
import { putInks, readInks, redrawWith } from '../press/paint';

/** What the games that fill the screen share: the picture, the loop, the controls and the scores. */
export abstract class Stage extends HTMLElement {
  protected abstract game: { over: boolean; points: number };
  protected w = 0;
  protected h = 0;
  /** One ink, 0 to 3, for each dot of the picture. */
  protected out = new Uint8Array(0);
  /** Where a finger or the mouse is pressing, each from 0 to 1. */
  protected finger: { x: number; y: number } | null = null;
  private held = new Set<string>();
  private playing = false;
  private last = 0;

  protected abstract fresh(): void;
  protected abstract step(dt: number): void;
  protected abstract paint(): void;
  /** Numbers for the corner of the screen, by the name in their data attribute. */
  protected abstract stats(): Record<string, string | number>;
  protected abstract ending(): string;
  /** Called when the picture changes size. */
  protected fit() {}

  protected down(...keys: string[]) { return keys.some((k) => this.held.has(k)); }
  protected get way() { return (this.down('ArrowRight', 'd') ? 1 : 0) - (this.down('ArrowLeft', 'a') ? 1 : 0); }

  connectedCallback() {
    const canvas = this.querySelector('canvas')!, cover = this.querySelector<HTMLElement>('.cover')!, note = this.querySelector('.note')!, start = cover.querySelector('button')!, id = this.dataset.game!;
    let palette = readInks();
    const put = (name: string, v: string | number) => { this.querySelector(`[data-${name}]`)!.textContent = String(v); };
    const draw = () => {
      this.paint();
      putInks(canvas, this.out, this.w, this.h, palette);
      for (const [name, v] of Object.entries(this.stats())) put(name, v);
    };
    const loop = (now: number) => {
      if (!this.playing) return;
      this.step(Math.min(0.04, Math.max(0, now - this.last) / 1000));
      this.last = now;
      draw();
      if (this.game.over) end(); else requestAnimationFrame(loop);
    };
    const end = () => {
      this.playing = false; this.finger = null; this.held.clear();
      const record = keep(id, this.game.points);
      put('best', best(id));
      note.textContent = `${this.ending()} ${record ? 'Your best yet.' : `Your best is ${best(id)}.`}`;
      start.textContent = 'Play again'; cover.hidden = false; start.focus({ preventScroll: true });
    };
    start.addEventListener('click', () => {
      this.fresh(); this.playing = true; cover.hidden = true; this.last = performance.now();
      this.focus({ preventScroll: true }); this.scrollIntoView({ block: 'nearest' }); requestAnimationFrame(loop);
    });

    const name = (e: KeyboardEvent) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);
    this.addEventListener('keydown', (e) => {
      if (!this.playing || e.ctrlKey || e.metaKey || e.altKey || !(['w', 'a', 's', 'd', ' '].includes(name(e)) || e.key.startsWith('Arrow'))) return;
      this.held.add(name(e)); e.preventDefault();
    });
    this.addEventListener('keyup', (e) => this.held.delete(name(e)));
    this.addEventListener('blur', () => this.held.clear());
    const point = (e: PointerEvent) => { const b = canvas.getBoundingClientRect(); this.finger = { x: (e.clientX - b.left) / b.width, y: (e.clientY - b.top) / b.height }; };
    canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); point(e); });
    canvas.addEventListener('pointermove', (e) => { if (this.finger) point(e); });
    for (const done of ['pointerup', 'pointercancel']) canvas.addEventListener(done, () => { this.finger = null; });

    put('best', best(id));
    redrawWith(this, () => {
      // Dots are 2 CSS pixels wide, or more when the screen is so big that drawing would fall behind.
      const box = canvas.getBoundingClientRect(), dot = Math.max(2, Math.ceil(Math.sqrt((box.width * box.height) / 420_000)));
      const w = Math.max(80, Math.ceil(box.width / dot)), h = Math.max(80, Math.ceil(box.height / dot));
      palette = readInks();
      if (w !== this.w || h !== this.h) { this.w = w; this.h = h; this.out = new Uint8Array(w * h); this.fit(); }
      draw();
    });
  }
}
