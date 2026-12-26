import { cover, type Pattern } from '../press/covers';
import { press, redrawWith } from '../press/paint';

class CoverPress extends HTMLElement {
  connectedCallback() {
    const value = (n: string) => this.querySelector<HTMLInputElement | HTMLSelectElement>(`[name=${n}]`)!.value;
    const draw = () => press(this.querySelector('canvas')!, cover(value('title'), value('pattern') as Pattern), +value('size'));
    this.addEventListener('input', draw);
    redrawWith(this, draw);
  }
}
customElements.define('cover-press', CoverPress);
