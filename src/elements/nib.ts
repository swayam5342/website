import { press, redrawWith } from '../press/paint';

/** A pen nib and the line it has just written. It doesn't move. */
class PenNib extends HTMLElement {
  connectedCallback() {
    const canvas = this.querySelector('canvas')!;
    redrawWith(this, () => press(canvas, (x, y, w, h) => {
      const X = ((x - w / 2) / h) * 4.3, Y = (-(y - h / 2) / h) * 4.3;
      // Along the pen from its tip, and across it.
      const dx = X + 0.75, dy = Y + 1.35, along = dx * 0.64 + dy * 0.77, across = dx * 0.77 - dy * 0.64, off = Math.abs(across);
      const wide = along < 0 ? 0 : along < 1.7 ? 0.05 + 0.56 * Math.sin((along / 1.7) * 1.5) ** 1.3 : along < 2 ? 0.46 : 0.6;
      if (along >= 0 && off < wide) {
        if (along > 1.7) return along < 2 ? 2.9 : Math.min(2.8, Math.max(1.1, 1.8 + (across / wide) * 1.1));
        const hole = Math.hypot(along - 1.05, across);
        if (hole < 0.13 || (along < 1.05 && off < 0.035)) return 3;
        return Math.max(0.55, 1 + (across / wide) * 0.75);
      }
      const line = -1.42 + Math.sin((X + 0.75) * 5) * 0.16 * Math.min(1, (-0.75 - X) * 2);
      return X < -0.72 && X > -2.7 && Math.abs(Y - line) < 0.055 ? 2 : 0;
    }));
  }
}
customElements.define('pen-nib', PenNib);
