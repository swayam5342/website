import { PATTERNS, cover, type Pattern } from '../press/covers';
import { press, redrawWith } from '../press/paint';

class PressedCover extends HTMLElement {
  connectedCallback() {
    let pattern = this.dataset.pattern as Pattern, title = this.dataset.title!, turn = 0;
    const draw = () => press(this.querySelector('canvas')!, cover(title, pattern));
    this.querySelector('button')?.addEventListener('click', () => {
      turn++;
      pattern = PATTERNS[turn % PATTERNS.length];
      title = `${this.dataset.title} ${turn}`;
      draw();
    });
    redrawWith(this, draw);
  }
}
customElements.define('pressed-cover', PressedCover);
