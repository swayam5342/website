import { best, keep } from '../elements/score';
import { DRILL_Y, Drill, HIGH, WIDE } from '../logic/drill';
import { putInks, readInks } from '../press/paint';
import { inkAt, noise } from '../press/tone';

class CoreSample extends HTMLElement {
  connectedCallback() {
    const canvas = this.querySelector('canvas')!, cover = this.querySelector<HTMLElement>('.cover')!, note = this.querySelector('.note')!, start = this.querySelector('button')!;
    const put = (name: string, v: string | number) => { this.querySelector(`[data-${name}]`)!.textContent = String(v); };
    const held = new Set<string>();
    let game = new Drill(Math.random), playing = false, last = 0, aim: number | null = null, shake = 0;

    const draw = () => {
      const out = new Uint8Array(WIDE * HIGH), top = Math.floor(game.depth);
      for (let y = 0, i = 0; y < HIGH; y++)
        for (let x = 0; x < WIDE; x++, i++) {
          const Y = y + top, n = noise(x / 26, Y / 15, 7, 3);
          // Soft ground gets a little darker with depth. The dot grid is fixed to the rock so it scrolls cleanly.
          out[i] = inkAt(0.25 + n * 0.85 + Math.min(0.5, top / 6000), x, Y);
        }
      const dot = (x: number, y: number, ink: number) => { const X = Math.round(x), Y = Math.round(y - top); if (X >= 0 && X < WIDE && Y >= 0 && Y < HIGH) out[Y * WIDE + X] = ink; };
      for (const p of game.trail) for (let x = -2; x <= 2; x++) for (let y = -2; y <= 0; y++) dot(p.x + x, p.y + y, 0);
      for (const s of game.seams)
        for (let y = -3; y <= 3; y++) for (let x = 0; x < WIDE; x++) if (Math.abs(x - s.gap) > s.width / 2 + (speckEdge(x, s.y + y) - 0.5)) dot(x, s.y + y, 3);
      for (const r of game.rocks) for (let y = -r.r; y <= r.r; y++) for (let x = -r.r; x <= r.r; x++) if (x * x + y * y <= r.r * r.r) dot(r.x + x, r.y + y, 3);
      for (const g of game.gems) for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const d = Math.abs(x) + Math.abs(y); if (d <= 5) dot(g.x + x, g.y + y, d === 5 ? 3 : d >= 3 ? 2 : 0); }
      const Y = game.depth + DRILL_Y;
      for (let y = -9; y <= 3; y++) { const half = y > 0 ? 3 - y : y > -4 ? 3 : 1; for (let x = -half; x <= half; x++) dot(game.x + x, Y + y, y > -4 && (Math.abs(x) === half || y === 3 - Math.abs(x)) ? 3 : y > -4 ? 2 : 3); }
      putInks(canvas, out, WIDE, HIGH, readInks());
      canvas.style.transform = shake > 0 ? `translate(${(Math.random() - 0.5) * 8}px, ${(Math.random() - 0.5) * 8}px)` : '';
      put('points', game.points); put('depth', `${Math.floor(game.depth / 4)} m`); put('stones', game.cores);
    };
    const speckEdge = (x: number, y: number) => ((Math.imul(Math.round(x) * 7 + Math.round(y) * 13, 2654435761) >>> 24) / 255) * 1.4;

    const loop = (now: number) => {
      if (!playing) return;
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const keys = (held.has('ArrowRight') || held.has('d') ? 1 : 0) - (held.has('ArrowLeft') || held.has('a') ? 1 : 0);
      game.step(dt, aim === null ? keys : Math.max(-1, Math.min(1, (aim - game.x) / 3)));
      if (game.over) return end();
      draw();
      requestAnimationFrame(loop);
    };
    const end = () => {
      playing = false; aim = null; held.clear();
      const record = keep('core-sample', game.points);
      put('best', best('core-sample'));
      shake = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 8;
      const settle = () => { draw(); if (shake-- > 0) requestAnimationFrame(settle); };
      settle();
      note.textContent = `${game.points} points, ${Math.floor(game.depth / 4)} m down. ${record ? 'Your best yet.' : `Your best is ${best('core-sample')}.`}`;
      start.textContent = 'Drill again'; cover.hidden = false; start.focus({ preventScroll: true });
    };
    const begin = () => { game = new Drill(Math.random); playing = true; cover.hidden = true; last = performance.now(); this.focus({ preventScroll: true }); this.scrollIntoView({ block: 'nearest' }); requestAnimationFrame(loop); };

    start.addEventListener('click', begin);
    this.addEventListener('keydown', (e) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(k)) { held.add(k); aim = null; e.preventDefault(); }
    });
    this.addEventListener('keyup', (e) => held.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key));
    this.addEventListener('blur', () => held.clear());
    const point = (e: PointerEvent) => { const b = canvas.getBoundingClientRect(); aim = ((e.clientX - b.left) / b.width) * WIDE; };
    canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); point(e); });
    canvas.addEventListener('pointermove', (e) => { if (e.buttons) point(e); });
    canvas.addEventListener('pointerup', () => { aim = null; });
    document.addEventListener('visibilitychange', () => { last = performance.now(); });
    put('best', best('core-sample'));
    new ResizeObserver(() => { if (!playing) draw(); }).observe(this);
  }
}
customElements.define('core-sample', CoreSample);
