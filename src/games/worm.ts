import { best, keep } from '../elements/score';
import { ACROSS, DOWN, Worm, type Way } from '../logic/worm';
import { putInks, redrawWith } from '../press/paint';
import { inkAt, noise } from '../press/tone';

const CELL = 8, WIDE = ACROSS * CELL, HIGH = DOWN * CELL;
const KEYS: Record<string, Way> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
const GROUND = Uint8Array.from({ length: WIDE * HIGH }, (_, i) => { const x = i % WIDE, y = Math.floor(i / WIDE); return inkAt(noise(x / 30, y / 30, 9, 3) * 0.55, x, y); });

class WormGame extends HTMLElement {
  connectedCallback() {
    const canvas = this.querySelector('canvas')!, cover = this.querySelector<HTMLElement>('.cover')!, note = this.querySelector('.note')!, start = this.querySelector('button')!;
    const put = (name: string, v: string | number) => { this.querySelector(`[data-${name}]`)!.textContent = String(v); };
    let game = new Worm(Math.random), playing = false, last = 0, due = 0, from: { x: number; y: number } | null = null;

    const draw = () => {
      const out = GROUND.slice();
      const block = (cell: number, ink: number, inset: number) => {
        const X = (cell % ACROSS) * CELL, Y = Math.floor(cell / ACROSS) * CELL;
        for (let y = inset; y < CELL - inset; y++) for (let x = inset; x < CELL - inset; x++) out[(Y + y) * WIDE + X + x] = ink;
      };
      for (const w of game.walls) { block(w, 1, 0); block(w, 3, 1); }
      if (game.host >= 0) { block(game.host, 0, 0); block(game.host, 1, 1); block(game.host, 3, 3); }
      game.body.forEach((b, i) => { block(b, 2, i ? 1 : 0); if (!i) block(b, 0, 3); });
      putInks(canvas, out, WIDE, HIGH);
      put('points', game.points); put('hosts', game.taken); put('walls', game.walls.length);
    };
    const end = () => {
      playing = false;
      const record = keep('worm', game.points);
      put('best', best('worm'));
      note.textContent = `${game.points} points from ${game.taken} ${game.taken === 1 ? 'host' : 'hosts'}. ${record ? 'Your best yet.' : `Your best is ${best('worm')}.`}`;
      start.textContent = 'Play again'; cover.hidden = false; start.focus({ preventScroll: true });
    };
    const loop = (now: number) => {
      if (!playing) return;
      due += Math.min(0.1, (now - last) / 1000);
      last = now;
      if (due >= game.pace) {
        due -= game.pace;
        game.step();
        draw();
        if (game.over) return end();
      }
      requestAnimationFrame(loop);
    };

    start.addEventListener('click', () => {
      game = new Worm(Math.random); playing = true; due = 0; last = performance.now(); cover.hidden = true;
      this.focus({ preventScroll: true }); this.scrollIntoView({ block: 'nearest' }); draw(); requestAnimationFrame(loop);
    });
    this.addEventListener('keydown', (e) => {
      const way = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (!playing || !way || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      if (!e.repeat) game.turn(way);
    });
    // Each short stretch of a drag is a turn, so one finger can keep steering without lifting.
    canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); from = { x: e.clientX, y: e.clientY }; });
    canvas.addEventListener('pointermove', (e) => {
      if (!from) return;
      const x = e.clientX - from.x, y = e.clientY - from.y;
      if (Math.max(Math.abs(x), Math.abs(y)) < 22) return;
      game.turn(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up');
      from = { x: e.clientX, y: e.clientY };
    });
    for (const done of ['pointerup', 'pointercancel']) canvas.addEventListener(done, () => { from = null; });
    put('best', best('worm'));
    redrawWith(this, draw);
  }
}
customElements.define('worm-game', WormGame);
