import { best, keep } from '../elements/score';
import { board, flip } from '../logic/parity';

const LIVES = 3;

class ParityGame extends HTMLElement {
  connectedCallback() {
    const grid = this.querySelector<HTMLElement>('.bits')!, cover = this.querySelector<HTMLElement>('.cover')!, note = this.querySelector('.note')!, say = this.querySelector('.say')!, start = this.querySelector<HTMLButtonElement>('[data-start]')!;
    const put = (name: string, v: string | number) => { this.querySelector(`[data-${name}]`)!.textContent = String(v); };
    let level = 0, missed = 0, now = board(0, Math.random), bits = now.bits, left = now.flips, open = false;

    const paint = () => {
      [...grid.children].forEach((c, i) => {
        c.textContent = String(bits[i]);
        c.classList.toggle('on', bits[i] === 1);
        c.setAttribute('aria-label', `Row ${Math.floor(i / now.side) + 1}, column ${(i % now.side) + 1}: ${bits[i]}`);
      });
      put('points', level); put('flips', left); put('lives', `${missed} of ${LIVES}`);
    };
    const lay = () => {
      bits = now.bits; left = now.flips; open = true;
      grid.style.setProperty('--side', String(now.side));
      if (grid.children.length !== bits.length) grid.innerHTML = '<button type="button"></button>'.repeat(bits.length);
      paint();
    };
    const end = () => {
      const record = keep('parity', level);
      put('best', best('parity'));
      note.textContent = `${level} ${level === 1 ? 'board' : 'boards'} cleared. ${record ? 'Your best yet.' : `Your best is ${best('parity')}.`}`;
      start.textContent = 'Play again'; cover.hidden = false; start.focus({ preventScroll: true });
    };

    grid.addEventListener('click', (e) => {
      const i = [...grid.children].indexOf(e.target as Element);
      if (!open || i < 0) return;
      bits = flip(bits, now.side, i); left--;
      if (!bits.includes(1)) {
        open = false; level++; say.textContent = 'All zeros. Here comes the next one.';
        setTimeout(() => { now = board(level, Math.random); lay(); (grid.children[0] as HTMLElement).focus({ preventScroll: true }); }, 900);
      } else if (left === 0) {
        open = false; missed++;
        say.textContent = missed < LIVES ? 'Out of flips. The same board again.' : 'Out of flips.';
        setTimeout(missed < LIVES ? lay : end, 1000);
      }
      paint();
    });
    start.addEventListener('click', () => { level = 0; missed = 0; now = board(0, Math.random); say.textContent = 'Turn every bit to 0.'; lay(); cover.hidden = true; (grid.children[0] as HTMLElement).focus({ preventScroll: true }); });
    put('best', best('parity'));
    lay(); open = false;
  }
}
customElements.define('parity-game', ParityGame);
