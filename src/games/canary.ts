import { best, keep } from '../elements/score';
import { ROUNDS, round, score, written, type Round } from '../logic/buffer';

class CanaryGame extends HTMLElement {
  connectedCallback() {
    const bytes = this.querySelector('.bytes')!, cover = this.querySelector<HTMLElement>('.cover')!, note = this.querySelector('.note')!, say = this.querySelector('.say')!;
    const start = this.querySelector<HTMLButtonElement>('[data-start]')!, hold = this.querySelector<HTMLButtonElement>('[data-hold]')!;
    const put = (name: string, v: string | number) => { this.querySelector(`[data-${name}]`)!.textContent = String(v); };
    let n = 0, points = 0, now: Round = round(0, Math.random), began = 0, state: 'off' | 'ready' | 'writing' | 'shown' = 'off', cells: HTMLElement[] = [];

    const lay = () => {
      bytes.innerHTML = '<i></i>'.repeat(now.size) + '<i class="bird">canary</i><i class="back">return address</i>';
      cells = [...bytes.children] as HTMLElement[];
      put('round', `${n + 1} of ${ROUNDS}`);
    };
    const paint = (done: number) => { for (let i = 0; i < Math.min(done, now.size); i++) cells[i].classList.add('on'); };
    const next = () => { now = round(n, Math.random); lay(); state = 'ready'; hold.disabled = false; };
    const finish = (text: string) => {
      state = 'off'; hold.disabled = true;
      const record = keep('canary', points);
      put('best', best('canary'));
      note.textContent = `${text} ${points} points. ${record ? 'Your best yet.' : `Your best is ${best('canary')}.`}`;
      start.textContent = 'Play again'; cover.hidden = false; start.focus({ preventScroll: true });
    };
    const crash = () => {
      state = 'shown'; hold.disabled = true;
      cells[now.size].classList.add('dead');
      say.textContent = 'Stack smashing detected. The program was stopped.';
      setTimeout(() => finish('The canary caught you.'), 900);
    };
    const loop = (t: number) => {
      if (state !== 'writing') return;
      const done = written(now, (t - began) / 1000);
      paint(done);
      if (done > now.size) return crash();
      requestAnimationFrame(loop);
    };
    const press = () => { if (state !== 'ready') return; state = 'writing'; began = performance.now(); hold.classList.add('main'); say.textContent = 'Writing…'; requestAnimationFrame(loop); };
    const release = () => {
      if (state !== 'writing') return;
      const done = written(now, (performance.now() - began) / 1000);
      paint(done);
      if (done > now.size) return crash();
      state = 'shown'; hold.disabled = true;
      const got = score(now, done), left = now.size - done;
      points += got; put('points', points);
      say.textContent = left === 0 ? 'A full buffer. 150 points.' : `${left} ${left === 1 ? 'byte' : 'bytes'} short. ${got} points.`;
      n++;
      setTimeout(() => (n === ROUNDS ? finish('All ten written.') : next()), 1100);
    };

    start.addEventListener('click', () => { n = 0; points = 0; put('points', 0); cover.hidden = true; say.textContent = 'Hold to write. Let go to stop.'; next(); this.focus({ preventScroll: true }); });
    hold.addEventListener('pointerdown', (e) => { hold.setPointerCapture(e.pointerId); press(); });
    hold.addEventListener('pointerup', release);
    hold.addEventListener('pointercancel', release);
    hold.addEventListener('contextmenu', (e) => e.preventDefault());
    this.addEventListener('keydown', (e) => { if (e.key === ' ' && state !== 'off') { e.preventDefault(); if (!e.repeat) press(); } });
    this.addEventListener('keyup', (e) => { if (e.key === ' ' && state !== 'off') { e.preventDefault(); release(); } });
    this.addEventListener('focusout', () => { if (state === 'writing') release(); });
    put('best', best('canary'));
    lay();
  }
}
customElements.define('canary-game', CanaryGame);
